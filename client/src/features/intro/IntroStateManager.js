export const INTRO_STORAGE_KEY = 'forge_intro_completed'

const DEV_SESSION_KEY = 'forge_intro_dev_session'
const devSession = typeof globalThis.__FORGE_DEV_SESSION__ === 'string' ? globalThis.__FORGE_DEV_SESSION__ : ''

export function isIntroCompleted() {
  try {
    if (window.localStorage.getItem(INTRO_STORAGE_KEY) !== 'true') return false
    if (devSession && window.localStorage.getItem(DEV_SESSION_KEY) !== devSession) return false
    return true
  } catch {
    return false
  }
}

export function markIntroCompleted() {
  try {
    window.localStorage.setItem(INTRO_STORAGE_KEY, 'true')
    if (devSession) window.localStorage.setItem(DEV_SESSION_KEY, devSession)
    return true
  } catch {
    return false
  }
}

export function resetIntroCompleted() {
  try {
    window.localStorage.removeItem(INTRO_STORAGE_KEY)
    if (devSession) window.localStorage.removeItem(DEV_SESSION_KEY)
    return true
  } catch {
    return false
  }
}
