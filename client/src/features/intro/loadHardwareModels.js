import { LoadingManager } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { HARDWARE_MODEL_URLS } from './models.js'

export async function loadHardwareModels(onProgress) {
  const entries = Object.entries(HARDWARE_MODEL_URLS)
  const totalFiles = entries.length
  const tracker = new Map()
  let completed = 0

  const report = (value) => {
    onProgress?.(Math.max(0, Math.min(1, value)))
  }

  const manager = new LoadingManager()
  manager.onProgress = (url, loadedBytes, totalBytes) => {
    tracker.set(url, {
      loaded: loadedBytes,
      total: totalBytes > 0 ? totalBytes : Math.max(loadedBytes, 1),
    })
    let loadedSum = 0
    let totalSum = 0
    tracker.forEach((item) => {
      loadedSum += item.loaded
      totalSum += Math.max(item.total, 1)
    })
    const byteProgress = totalSum > 0 ? loadedSum / totalSum : 0
    report(Math.min(0.985, Math.max(completed / totalFiles, byteProgress * 0.9)))
  }

  const loader = new GLTFLoader(manager)
  const results = await Promise.allSettled(
    entries.map(
      ([key, url]) =>
        new Promise((resolve, reject) => {
          loader.load(
            url,
            (gltf) => {
              completed += 1
              report(Math.min(0.992, completed / totalFiles))
              resolve({ key, scene: gltf.scene })
            },
            undefined,
            (error) => reject(error),
          )
        }),
    ),
  )

  const scenes = {}
  const failed = []
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      scenes[result.value.key] = result.value.scene
    } else {
      failed.push(entries[index][0])
    }
  })

  report(1)
  return { scenes, failed }
}
