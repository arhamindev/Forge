export const BASE_ORBIT_RATE = 0.16

export const LOGO_TIMINGS = {
  in: 0.1,
  inDuration: 1.35,
  outDelay: 0.12,
  outDuration: 0.45,
}

export const INTRO_TIMINGS = {
  approachStart: 0.2,
  approachDuration: 2.9,
  orbitStart: 0.3,
  orbitRamp: 2.9,
  entranceBase: 0.28,
  heroStart: 3.35,
  heroLineGap: 0.16,
  heroSupportDelay: 0.3,
  heroCtaDelay: 0.48,
  heroItemDuration: 0.9,
}

export const COLLAPSE_TIMINGS = {
  lens: { at: 0, duration: 1.5 },
  horizon: { at: 0.22, duration: 2.1 },
  disk: { at: 0.5, duration: 2.15 },
  particles: { at: 0.7, duration: 2.05 },
  collapseBase: 0.95,
  pull: { at: 1.3, duration: 3.25 },
  supportOut: 0.62,
  ctaOut: 0.74,
  heroDrift: 0.96,
  heroDriftDuration: 1.55,
  titleOut: 1.18,
  titleOutDuration: 1.75,
  heroVanish: 2.65,
  heroVanishDuration: 1.3,
  orbitSlowAt: 0.35,
  orbitSlowDuration: 3.6,
  blackoutAt: 4.0,
  blackoutDuration: 0.55,
}

export const HARDWARE_PIECES = [
  {
    id: 'pc-case',
    model: 'pcCase',
    label: 'PC case',
    size: 1.76,
    orbit: { angle: 3.37, radiusX: 5.7, radiusZ: 3.3, factor: 1.0, height: 0.32, bob: 0.16, bobPhase: 0.3, speed: 1.0 },
    orientation: [0.03, 0.95, 0.02],
    idleSpin: 0.05,
    entrance: {
      delay: 0,
      duration: 1.7,
      ease: 'power2.inOut',
      start: [-7.4, 8.4, 2.6],
      arc: [1.5, -1.3, -2.2],
      spin: [-0.9, 2.4, 0.6],
      shake: 1.0,
    },
    collapse: { delay: 0.35, duration: 2.0, ease: 'power2.in', turns: 1.05, spin: [1.8, 3.2, 1.1] },
  },
  {
    id: 'graphics-card',
    model: 'graphicsCard',
    label: 'Graphics card',
    size: 1.64,
    orbit: { angle: 4.26, radiusX: 5.7, radiusZ: 3.3, factor: 1.05, height: -0.24, bob: 0.13, bobPhase: 1.4, speed: 1.08 },
    orientation: [-0.06, 0.32, 0.05],
    idleSpin: -0.06,
    entrance: {
      delay: 0.28,
      duration: 1.6,
      ease: 'power2.inOut',
      start: [14.6, -11.7, 1.6],
      arc: [1.4, 1.3, -2.0],
      spin: [0.7, -2.1, -1.0],
      shake: 0.88,
    },
    collapse: { delay: 0.72, duration: 1.8, ease: 'power2.in', turns: -0.95, spin: [-1.4, -2.8, 1.2] },
  },
  {
    id: 'motherboard',
    model: 'motherboard',
    label: 'Motherboard',
    size: 1.6,
    orbit: { angle: 2.47, radiusX: 5.7, radiusZ: 3.3, factor: 1.02, height: 0.3, bob: 0.14, bobPhase: 2.5, speed: 0.95 },
    orientation: [1.16, -0.18, 0.04],
    idleSpin: 0.045,
    entrance: {
      delay: 0.56,
      duration: 1.7,
      ease: 'power2.inOut',
      start: [10.4, 6.0, -1.2],
      arc: [-1.5, -1.3, -1.6],
      spin: [0.8, 2.4, -0.7],
      shake: 0.85,
    },
    collapse: { delay: 0.2, duration: 2.15, ease: 'power2.in', turns: 1.2, spin: [1.2, 3.6, -1.4] },
  },
  {
    id: 'ram-kit',
    model: 'ramKit',
    label: 'Memory kit',
    size: 1.28,
    orbit: { angle: 5.16, radiusX: 5.7, radiusZ: 3.3, factor: 0.98, height: -0.12, bob: 0.15, bobPhase: 3.6, speed: 1.04 },
    orientation: [1.14, 0.32, 0.06],
    idleSpin: -0.05,
    entrance: {
      delay: 0.84,
      duration: 1.55,
      ease: 'power2.inOut',
      start: [-15.6, -10.0, 0.8],
      arc: [-1.2, 1.4, -1.8],
      spin: [-0.8, -2.6, 0.8],
      shake: 0.66,
    },
    collapse: { delay: 0.88, duration: 1.7, ease: 'power2.in', turns: -1.1, spin: [-2.0, -3.0, 1.4] },
  },
  {
    id: 'nvme-ssd',
    model: 'nvmeSsd',
    label: 'NVMe SSD',
    size: 1.14,
    orbit: { angle: 0.67, radiusX: 5.7, radiusZ: 3.3, factor: 0.95, height: 0.26, bob: 0.12, bobPhase: 4.7, speed: 1.0 },
    orientation: [1.08, -0.35, 0.1],
    idleSpin: 0.07,
    entrance: {
      delay: 1.12,
      duration: 1.5,
      ease: 'power2.inOut',
      start: [-9.4, 6.4, -2.6],
      arc: [1.3, -1.5, -1.4],
      spin: [0.8, 2.2, -0.8],
      shake: 0.58,
    },
    collapse: { delay: 0.55, duration: 1.75, ease: 'power2.in', turns: 1.35, spin: [2.2, 2.6, -1.0] },
  },
  {
    id: 'desktop-processor',
    model: 'desktopProcessor',
    label: 'Desktop processor',
    size: 0.9,
    orbit: { angle: 1.57, radiusX: 5.7, radiusZ: 3.3, factor: 0.9, height: -0.2, bob: 0.14, bobPhase: 5.5, speed: 1.05 },
    orientation: [1.08, 0.25, -0.05],
    idleSpin: -0.065,
    entrance: {
      delay: 1.4,
      duration: 1.5,
      ease: 'power2.inOut',
      start: [10.6, -7.7, 2.4],
      arc: [1.2, 1.4, -1.6],
      spin: [0.7, -2.2, -0.9],
      shake: 0.62,
    },
    collapse: { delay: 1.0, duration: 1.55, ease: 'power2.in', turns: -1.25, spin: [2.4, -3.4, 1.0] },
  },
  {
    id: 'power-supply',
    model: 'powerSupply',
    label: 'Power supply',
    size: 1.32,
    orbit: { angle: 6.06, radiusX: 5.7, radiusZ: 3.3, factor: 1.0, height: 0.12, bob: 0.11, bobPhase: 6.3, speed: 0.97 },
    orientation: [0.12, 0.5, -0.04],
    idleSpin: 0.04,
    entrance: {
      delay: 1.68,
      duration: 1.65,
      ease: 'power2.inOut',
      start: [6.9, 5.4, 1.4],
      arc: [-1.3, -1.4, -1.8],
      spin: [-0.6, -2.2, 0.5],
      shake: 0.78,
    },
    collapse: { delay: 0.45, duration: 2.05, ease: 'power2.in', turns: 0.9, spin: [1.2, 2.8, 1.5] },
  },
]

export function getViewportLayout(width, height) {
  const aspect = width / Math.max(height, 1)
  if (aspect < 0.78) {
    return {
      aspect,
      portrait: true,
      orbitXScale: 0.42,
      orbitZScale: 1.38,
      pieceScale: 0.58,
      entranceScale: [0.68, 2.0, 0.7],
      ringTilt: [0.96, 0.02, 0.05],
      cameraZ: 18,
      cameraY: 1.15,
      fov: 38,
    }
  }
  if (aspect < 1.15) {
    return {
      aspect,
      portrait: false,
      orbitXScale: 0.68,
      orbitZScale: 1.2,
      pieceScale: 0.72,
      entranceScale: [0.74, 1.65, 0.78],
      ringTilt: [0.7, 0.02, 0.06],
      cameraZ: 15.6,
      cameraY: 1.3,
      fov: 38,
    }
  }
  return {
    aspect,
    portrait: false,
    orbitXScale: 1,
    orbitZScale: 1,
    pieceScale: 1,
    entranceScale: [1, 1, 1],
    ringTilt: [0.46, 0.02, 0.06],
    cameraZ: 12.6,
    cameraY: 1.55,
    fov: 38,
  }
}

export function detectQuality() {
  if (typeof window === 'undefined') {
    return { tier: 'high', maxDpr: 1.75, antialias: true, shadows: true, shadowMapSize: 1024, particles: 900, diskSegments: 160, envResolution: 128 }
  }
  const width = window.innerWidth
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const memory = navigator.deviceMemory || 4
  const mobile = width < 700 || (coarse && width < 1100) || memory <= 2
  if (mobile) {
    return { tier: 'lite', maxDpr: 1.25, antialias: false, shadows: false, shadowMapSize: 512, particles: 260, diskSegments: 84, envResolution: 64 }
  }
  if (width < 1100 || coarse) {
    return { tier: 'balanced', maxDpr: 1.5, antialias: true, shadows: true, shadowMapSize: 512, particles: 520, diskSegments: 116, envResolution: 96 }
  }
  return { tier: 'high', maxDpr: 1.75, antialias: true, shadows: true, shadowMapSize: 1024, particles: 900, diskSegments: 160, envResolution: 128 }
}

export function supportsWebGL() {
  if (typeof window === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
    if (!context) return false
    const lose = context.getExtension('WEBGL_lose_context')
    lose?.loseContext()
    return true
  } catch {
    return false
  }
}
