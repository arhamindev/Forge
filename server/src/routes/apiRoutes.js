import { handleAgentChat, handleAgentStatus, handleHealth } from '../controllers/agentController.js'
import {
  handleForgotPassword,
  handleLogin,
  handleLogout,
  handleMe,
  handleRegister,
  handleUpdateProfile,
} from '../controllers/authController.js'
import { handleCreateOrder, handleListOrders } from '../controllers/orderController.js'

const routes = [
  { method: 'GET', path: '/api/health', handler: handleHealth },
  { method: 'GET', path: '/api/agent/status', handler: handleAgentStatus },
  { method: 'POST', path: '/api/agent/chat', handler: handleAgentChat },
  { method: 'POST', path: '/api/auth/register', handler: handleRegister },
  { method: 'POST', path: '/api/auth/login', handler: handleLogin },
  { method: 'POST', path: '/api/auth/logout', handler: handleLogout },
  { method: 'GET', path: '/api/auth/me', handler: handleMe },
  { method: 'PUT', path: '/api/auth/profile', handler: handleUpdateProfile },
  { method: 'POST', path: '/api/auth/forgot-password', handler: handleForgotPassword },
  { method: 'GET', path: '/api/orders', handler: handleListOrders },
  { method: 'POST', path: '/api/orders', handler: handleCreateOrder },
]

export function resolveApiRoute(method, pathname) {
  const normalized = method === 'HEAD' ? 'GET' : method
  const matches = routes.filter((entry) => entry.path === pathname)
  if (!matches.length) return { status: 'not-found' }
  const route = matches.find((entry) => entry.method === normalized)
  if (!route) return { status: 'method-not-allowed', allowed: matches.map((entry) => entry.method) }
  return { status: 'found', handler: route.handler }
}
