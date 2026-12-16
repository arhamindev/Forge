import partsData from '../data/parts.json'
import gamesData from '../data/games.json'
import prebuiltsData from '../data/prebuilts.json'

export async function getDemoParts() {
  return partsData
}

export function getPartsSync() {
  return partsData
}

export async function getDemoProfiles() {
  return gamesData
}

export function getProfilesSync() {
  return gamesData
}

export function getPrebuiltsSync() {
  return prebuiltsData
}
