export const INTRO_STORAGE_KEY = 'forge_intro_completed'

export function isIntroCompleted() {
  try {
    return window.localStorage.getItem(INTRO_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

export function markIntroCompleted() {
  try {
    window.localStorage.setItem(INTRO_STORAGE_KEY, 'true')
    return true
  } catch {
    return false
  }
}

export function resetIntroCompleted() {
  try {
    window.localStorage.removeItem(INTRO_STORAGE_KEY)
    return true
  } catch {
    return false
  }
}
