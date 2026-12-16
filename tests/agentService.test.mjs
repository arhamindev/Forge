import test from 'node:test'
import assert from 'node:assert/strict'
import { generateAgentReply, getAgentStatus } from '../server/src/services/agentService.js'

function payload(text = 'Review my current build', context = { page: { page: 'builder', pageLabel: 'PC Builder' }, build: { items: [] } }) {
  return { messages: [{ role: 'user', content: text }], context }
}

test('status reports local mode without a key and AI mode without exposing secrets', () => {
  const local = getAgentStatus({})
  assert.equal(local.mode, 'local')
  assert.equal(local.aiConfigured, false)
  assert.equal(local.model, null)
  assert.match(local.disclaimer, /local data-driven guide/i)

  const ai = getAgentStatus({ AI_API_KEY: 'sk-secret-test-key', AI_MODEL: 'demo-model', AI_BASE_URL: 'https://ai.example.test/v1/' })
  assert.equal(ai.mode, 'ai')
  assert.equal(ai.aiConfigured, true)
  assert.equal(ai.model, 'demo-model')
  assert.equal(JSON.stringify(ai).includes('sk-secret-test-key'), false)
  assert.equal('apiKey' in ai, false)
})

test('local mode replies without calling fetch', async () => {
  let calls = 0
  const result = await generateAgentReply(payload('What can I build with a $1,200 gaming PC?'), {
    env: {},
    fetchImpl: () => {
      calls += 1
      throw new Error('should not be called')
    },
  })
  assert.equal(calls, 0)
  assert.equal(result.mode, 'local')
  assert.match(result.reply, /Budget plans for \$1,200 · Gaming/)
})

test('AI mode calls the OpenAI-compatible endpoint server-side and validates JSON actions', async () => {
  const calls = []
  const fetchImpl = async (url, options) => {
    calls.push({ url, options })
    return new Response(JSON.stringify({
      choices: [{
        message: {
          content: JSON.stringify({
            reply: 'AI answer from configured provider.',
            actions: [
              { label: 'Open builder', to: '/builder' },
              { label: 'External', to: 'https://example.com/evil' },
            ],
            suggestions: ['Review my build', 42, '  '],
          }),
        },
      }],
    }), { status: 200, headers: { 'Content-Type': 'application/json' } })
  }

  const result = await generateAgentReply(payload(), {
    env: {
      AI_API_KEY: 'sk-server-only-secret',
      AI_BASE_URL: 'https://ai.example.test/v1/',
      AI_MODEL: 'demo-model',
      AI_TIMEOUT_MS: '5000',
    },
    fetchImpl,
  })

  assert.equal(calls.length, 1)
  assert.equal(calls[0].url, 'https://ai.example.test/v1/chat/completions')
  assert.equal(calls[0].options.method, 'POST')
  assert.equal(calls[0].options.headers.Authorization, 'Bearer sk-server-only-secret')
  const body = JSON.parse(calls[0].options.body)
  assert.equal(body.model, 'demo-model')
  assert.equal(body.messages[0].role, 'system')
  assert.match(body.messages[0].content, /Current saved build context/)
  assert.match(body.messages[0].content, /PC Builder/)
  assert.match(body.messages[0].content, /Ember 8-Core 8300/)
  assert.match(body.messages[0].content, /Video Editing Workstation/)
  assert.deepEqual(body.messages.at(-1), { role: 'user', content: 'Review my current build' })

  assert.equal(result.mode, 'ai')
  assert.equal(result.reply, 'AI answer from configured provider.')
  assert.deepEqual(result.actions, [{ label: 'Open builder', to: '/builder' }])
  assert.deepEqual(result.suggestions, ['Review my build'])
  assert.equal(JSON.stringify(result).includes('sk-server-only-secret'), false)
})

test('AI plain-text replies are preserved and use local action fallbacks', async () => {
  const fetchImpl = async () => new Response(JSON.stringify({
    choices: [{ message: { content: 'Plain text answer without JSON.' } }],
  }), { status: 200, headers: { 'Content-Type': 'application/json' } })
  const result = await generateAgentReply(payload('Review my current build'), {
    env: { AI_API_KEY: 'sk-test', AI_BASE_URL: 'https://ai.example.test/v1', AI_MODEL: 'demo' },
    fetchImpl,
  })
  assert.equal(result.mode, 'ai')
  assert.equal(result.reply, 'Plain text answer without JSON.')
  assert.ok(result.actions.some((action) => action.to === '/builder'))
  assert.ok(result.suggestions.length > 0)
})

test('AI provider failures fall back to a clearly labeled local reply', async () => {
  const failingFetch = async () => new Response('provider down', { status: 502 })
  const failed = await generateAgentReply(payload('Review my current build'), {
    env: { AI_API_KEY: 'sk-test', AI_BASE_URL: 'https://ai.example.test/v1', AI_MODEL: 'demo' },
    fetchImpl: failingFetch,
  })
  assert.equal(failed.mode, 'local')
  assert.match(failed.reply, /configured AI provider was unavailable/i)
  assert.match(failed.reply, /local FORGE guide/i)
  assert.match(failed.reply, /local FORGE guide[\s\S]*empty|empty/i)
  assert.ok(failed.actions.some((action) => action.to === '/builder'))

  const networkError = async () => { throw new Error('connect ECONNREFUSED') }
  const errored = await generateAgentReply(payload('What is the cheapest compatible build?'), {
    env: { AI_API_KEY: 'sk-test', AI_BASE_URL: 'https://ai.example.test/v1', AI_MODEL: 'demo' },
    fetchImpl: networkError,
  })
  assert.equal(errored.mode, 'local')
  assert.match(errored.reply, /\$562/)
  assert.match(errored.reply, /local FORGE guide/i)
  assert.equal(JSON.stringify(errored).includes('sk-test'), false)

  const unusable = async () => new Response(JSON.stringify({
    choices: [{ message: { content: JSON.stringify({ nope: true }) } }],
  }), { status: 200, headers: { 'Content-Type': 'application/json' } })
  const fallback = await generateAgentReply(payload('What is the cheapest compatible build?'), {
    env: { AI_API_KEY: 'sk-test', AI_BASE_URL: 'https://ai.example.test/v1', AI_MODEL: 'demo' },
    fetchImpl: unusable,
  })
  assert.equal(fallback.mode, 'local')
  assert.match(fallback.reply, /unusable response/i)
})
