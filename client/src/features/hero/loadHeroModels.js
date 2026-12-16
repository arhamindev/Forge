import { LoadingManager } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { HERO_MODEL_URLS } from './heroConfig.js'

let cachedPromise = null

function loadModels() {
  const entries = Object.entries(HERO_MODEL_URLS)
  const manager = new LoadingManager()
  const loader = new GLTFLoader(manager)

  return Promise.all(
    entries.map(
      ([key, url]) =>
        new Promise((resolve, reject) => {
          loader.load(
            url,
            (gltf) => resolve([key, gltf.scene]),
            undefined,
            (error) => reject(error),
          )
        }),
    ),
  ).then((results) => Object.fromEntries(results))
}

export function loadHeroModels() {
  if (!cachedPromise) {
    cachedPromise = loadModels().catch((error) => {
      cachedPromise = null
      throw error
    })
  }
  return cachedPromise
}
