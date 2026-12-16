import { existsSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createForgeServer } from './server.js'
import { getAgentStatus } from './services/agentService.js'

export { createForgeServer }

const envFile = fileURLToPath(new URL('../../.env', import.meta.url))
if (existsSync(envFile) && typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile(envFile)
  } catch (error) {
    console.warn(`Could not load .env file: ${error?.message || 'unknown error'}`)
  }
}

export function startServer({ env = process.env, distDir } = {}) {
  const port = Number(env.PORT) || 3001
  const host = env.HOST || '127.0.0.1'
  const server = createForgeServer({ env, ...(distDir ? { distDir } : {}) })
  server.listen(port, host, () => {
    const address = server.address()
    const status = getAgentStatus(env)
    console.log(`FORGE server listening on http://${host}:${typeof address === 'object' && address ? address.port : port}`)
    console.log(`Agent mode: ${status.mode}${status.model ? ` (${status.model})` : ''}`)
  })
  return server
}

const isMain = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href
if (isMain) {
  const server = startServer()
  const shutdown = () => {
    server.close(() => process.exit(0))
    setTimeout(() => process.exit(0), 3000).unref()
  }
  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}
