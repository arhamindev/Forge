import { handleAgentChat, handleAgentStatus, handleHealth } from '../controllers/agentController.js'

const routes = [
  { method: 'GET', path: '/api/health', handler: handleHealth },
  { method: 'GET', path: '/api/agent/status', handler: handleAgentStatus },
  { method: 'POST', path: '/api/agent/chat', handler: handleAgentChat },
]

export function resolveApiRoute(method, pathname) {
  const normalized = method === 'HEAD' ? 'GET' : method
  const route = routes.find((entry) => entry.path === pathname)
  if (!route) return { status: 'not-found' }
  if (route.method !== normalized) {
    return { status: 'method-not-allowed', allowed: routes.filter((entry) => entry.path === pathname).map((entry) => entry.method) }
  }
  return { status: 'found', handler: route.handler }
}
