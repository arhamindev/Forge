const API_BASE = (import.meta.env.VITE_AGENT_API_URL || '').replace(/\/$/, '')

export class AgentServiceError extends Error {
  constructor(message, code = 'server', status = 0) {
    super(message)
    this.name = 'AgentServiceError'
    this.code = code
    this.status = status
  }
}

async function parseResponse(response) {
  try {
    return await response.json()
  } catch {
    return null
  }
}

export async function fetchAgentStatus(signal) {
  let response
  try {
    response = await fetch(`${API_BASE}/api/agent/status`, { signal })
  } catch (error) {
    if (error?.name === 'AbortError') throw error
    throw new AgentServiceError('The assistant service is not reachable right now.', 'offline')
  }
  const data = await parseResponse(response)
  if (!response.ok) {
    throw new AgentServiceError(data?.error || 'The assistant status could not be loaded.', 'server', response.status)
  }
  return data
}

export async function requestAgentReply(payload) {
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 45000)
  let response
  try {
    response = await fetch(`${API_BASE}/api/agent/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new AgentServiceError('The assistant took too long to respond. Please try again.', 'timeout')
    }
    throw new AgentServiceError('I could not reach the FORGE assistant service. Make sure the API server is running, then try again.', 'offline')
  } finally {
    window.clearTimeout(timeout)
  }

  const data = await parseResponse(response)
  if (!response.ok) {
    throw new AgentServiceError(data?.error || 'The assistant could not complete that request.', 'server', response.status)
  }
  if (!data || typeof data.reply !== 'string') {
    throw new AgentServiceError('The assistant returned an unexpected response.', 'server', response.status)
  }
  return data
}
