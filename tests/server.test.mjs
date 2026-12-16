import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createForgeServer } from '../server/src/server.js'

const savedApiKey = process.env.AI_API_KEY
delete process.env.AI_API_KEY
after(() => {
  if (savedApiKey !== undefined) process.env.AI_API_KEY = savedApiKey
})

async function startServer(options = {}) {
  const server = createForgeServer(options)
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const { port } = server.address()
  return {
    server,
    base: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  }
}

test('API endpoints answer health, status, and local chat requests', async () => {
  const { base, close } = await startServer({ env: {} })
  try {
    const health = await fetch(`${base}/api/health`)
    assert.equal(health.status, 200)
    const healthBody = await health.json()
    assert.equal(healthBody.status, 'ok')
    assert.equal(healthBody.service, 'forge-api')
    assert.equal(typeof healthBody.timestamp, 'string')

    const status = await fetch(`${base}/api/agent/status`)
    assert.equal(status.status, 200)
    const statusBody = await status.json()
    assert.equal(statusBody.mode, 'local')
    assert.equal(statusBody.aiConfigured, false)
    assert.equal(statusBody.model, null)
    assert.match(statusBody.disclaimer, /local data-driven guide/i)
    assert.equal(JSON.stringify(statusBody).includes('apiKey'), false)

    const chat = await fetch(`${base}/api/agent/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'Review my current build' }],
        context: {
          page: { page: 'builder', pageLabel: 'PC Builder' },
          build: { items: [], total: 0, complete: false, compatible: true, missingSlots: ['cpu', 'motherboard'], metrics: {}, issues: [] },
        },
      }),
    })
    assert.equal(chat.status, 200)
    const chatBody = await chat.json()
    assert.equal(chatBody.mode, 'local')
    assert.match(chatBody.reply, /empty/i)
    assert.ok(chatBody.actions.some((action) => action.to === '/builder'))
    assert.ok(Array.isArray(chatBody.suggestions))

    const budgetChat = await fetch(`${base}/api/agent/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'What can I build with a $1,200 gaming PC?' }] }),
    })
    assert.equal(budgetChat.status, 200)
    const budgetBody = await budgetChat.json()
    assert.match(budgetBody.reply, /Budget plans for \$1,200 · Gaming/)
  } finally {
    await close()
  }
})

test('API validates payloads, methods, routes, CORS, and body size', async () => {
  const { base, close } = await startServer({ env: {} })
  try {
    const getChat = await fetch(`${base}/api/agent/chat`)
    assert.equal(getChat.status, 405)
    assert.equal(getChat.headers.get('allow'), 'POST')
    assert.equal((await getChat.json()).error.code, 'method_not_allowed')

    const postHealth = await fetch(`${base}/api/health`, { method: 'POST' })
    assert.equal(postHealth.status, 405)
    assert.equal(postHealth.headers.get('allow'), 'GET')

    const unknown = await fetch(`${base}/api/does-not-exist`)
    assert.equal(unknown.status, 404)
    assert.equal((await unknown.json()).error.code, 'not_found')

    const badJson = await fetch(`${base}/api/agent/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{not valid json',
    })
    assert.equal(badJson.status, 400)
    assert.equal((await badJson.json()).error.code, 'invalid_json')

    const emptyMessages = await fetch(`${base}/api/agent/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [] }),
    })
    assert.equal(emptyMessages.status, 400)
    assert.equal((await emptyMessages.json()).error.code, 'invalid_messages')

    const assistantLast = await fetch(`${base}/api/agent/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'assistant', content: 'hello' }] }),
    })
    assert.equal(assistantLast.status, 400)
    assert.equal((await assistantLast.json()).error.code, 'invalid_messages')

    const arrayBody = await fetch(`${base}/api/agent/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify([{ role: 'user', content: 'hi' }]),
    })
    assert.equal(arrayBody.status, 400)
    assert.equal((await arrayBody.json()).error.code, 'invalid_body')

    const tooLarge = await fetch(`${base}/api/agent/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'x'.repeat(70000) }] }),
    })
    assert.equal(tooLarge.status, 413)
    assert.equal((await tooLarge.json()).error.code, 'payload_too_large')

    const preflight = await fetch(`${base}/api/agent/chat`, {
      method: 'OPTIONS',
      headers: { Origin: 'http://localhost:5173', 'Access-Control-Request-Method': 'POST' },
    })
    assert.equal(preflight.status, 204)
    assert.equal(preflight.headers.get('access-control-allow-origin'), 'http://localhost:5173')

    const deniedOrigin = await fetch(`${base}/api/health`, { headers: { Origin: 'https://evil.example' } })
    assert.equal(deniedOrigin.status, 200)
    assert.equal(deniedOrigin.headers.get('access-control-allow-origin'), null)
  } finally {
    await close()
  }
})

test('CORS_ORIGIN can replace the default dev allowlist', async () => {
  const { base, close } = await startServer({ env: { CORS_ORIGIN: 'https://allowed.example' } })
  try {
    const allowed = await fetch(`${base}/api/health`, { headers: { Origin: 'https://allowed.example' } })
    assert.equal(allowed.headers.get('access-control-allow-origin'), 'https://allowed.example')
    const denied = await fetch(`${base}/api/health`, { headers: { Origin: 'http://localhost:5173' } })
    assert.equal(denied.headers.get('access-control-allow-origin'), null)
  } finally {
    await close()
  }
})

test('production server serves built SPA files with fallback and safe caching', async () => {
  const distDir = mkdtempSync(join(tmpdir(), 'forge-dist-'))
  mkdirSync(join(distDir, 'assets'))
  writeFileSync(join(distDir, 'index.html'), '<!doctype html><html><body><div id="root"></div><script type="module" src="/assets/app.js"></script></body></html>')
  writeFileSync(join(distDir, 'assets', 'app.js'), 'console.log("forge")')
  const { base, close } = await startServer({ env: {}, distDir })
  try {
    const root = await fetch(`${base}/`)
    assert.equal(root.status, 200)
    assert.match(root.headers.get('content-type'), /text\/html/)
    assert.equal(root.headers.get('cache-control'), 'no-cache')
    assert.match(await root.text(), /id="root"/)

    const spaRoute = await fetch(`${base}/products/category/processors`)
    assert.equal(spaRoute.status, 200)
    assert.match(await spaRoute.text(), /id="root"/)

    const head = await fetch(`${base}/`, { method: 'HEAD' })
    assert.equal(head.status, 200)
    assert.ok(Number(head.headers.get('content-length')) > 0)
    assert.equal(await head.text(), '')

    const asset = await fetch(`${base}/assets/app.js`)
    assert.equal(asset.status, 200)
    assert.match(asset.headers.get('content-type'), /javascript/)
    assert.match(asset.headers.get('cache-control'), /immutable/)
    assert.equal(await asset.text(), 'console.log("forge")')

    const missingAsset = await fetch(`${base}/assets/missing.css`)
    assert.equal(missingAsset.status, 404)

    const postStatic = await fetch(`${base}/`, { method: 'POST' })
    assert.equal(postStatic.status, 405)

    const traversal = await fetch(`${base}/%2e%2e/%2e%2e/package.json`)
    assert.equal(traversal.status, 404)
    assert.equal((await traversal.text()).includes('"name"'), false)

    const badUri = await fetch(`${base}/%E0%A4%A`)
    assert.equal(badUri.status, 400)
  } finally {
    await close()
    rmSync(distDir, { recursive: true, force: true })
  }
})

test('server explains how to build when client/dist is missing', async () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'forge-missing-dist-'))
  const { base, close } = await startServer({ env: {}, distDir: join(tempRoot, 'dist') })
  try {
    const response = await fetch(`${base}/`)
    assert.equal(response.status, 503)
    assert.match(await response.text(), /npm run build/)
  } finally {
    await close()
    rmSync(tempRoot, { recursive: true, force: true })
  }
})
