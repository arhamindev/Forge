export const HERO_MODEL_URLS = {
  pcCase: new URL('../../assets/models/pc-case.glb', import.meta.url).href,
  motherboard: new URL('../../assets/models/motherboard.glb', import.meta.url).href,
  graphicsCard: new URL('../../assets/models/graphics-card.glb', import.meta.url).href,
  ramKit: new URL('../../assets/models/ram-kit.glb', import.meta.url).href,
}

export const HERO_COLORS = {
  background: '#05060B',
  surface: '#0E1120',
  raised: '#161B2E',
  text: '#F2F5FF',
  muted: '#A8B0C8',
  blue: '#5673FF',
  accent: '#8F9DFF',
  accentHover: '#AAB5FF',
  violet: '#B08CFF',
  ice: '#D8E4FF',
}

export const HERO_TIMELINE = {
  caseReveal: 1.15,
  settle: 2.5,
  componentDelay: {
    gpu: 1.05,
    ram: 1.25,
    cooler: 1.45,
  },
  componentDuration: 1.25,
  lightDelay: {
    case: 0.8,
    motherboard: 1.0,
    ram: 1.22,
    gpu: 1.4,
    cooler: 1.58,
  },
  lightFade: 0.48,
  sweepDelay: 1.45,
  sweepDuration: 1.8,
  labelDelay: 2.25,
}

export const HERO_CAMERA = {
  position: [-1.14, 0.54, 0.99],
  target: [0, 0.225, 0.012],
  fov: 30,
  near: 0.05,
  far: 12,
}

export const HERO_LAYOUT = {
  desktop: {
    id: 'desktop',
    cameraScale: 0.98,
    target: [0, 0.225, 0.012],
    fov: 30,
  },
  tablet: {
    id: 'tablet',
    cameraScale: 0.96,
    target: [0, 0.228, 0.012],
    fov: 31,
  },
  mobile: {
    id: 'mobile',
    cameraScale: 0.72,
    target: [0, 0.222, 0.016],
    fov: 31,
  },
}

export function getHeroLayout(width, height) {
  const aspect = width / Math.max(height, 1)
  if (aspect > 1.22) return HERO_LAYOUT.mobile
  if (aspect < 0.82) return HERO_LAYOUT.tablet
  return HERO_LAYOUT.desktop
}

export function detectHeroQuality(width = typeof window !== 'undefined' ? window.innerWidth : 1440) {
  if (typeof window === 'undefined') {
    return { tier: 'high', maxDpr: 1.75, antialias: true, envResolution: 128, interactive: true }
  }
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const memory = navigator.deviceMemory || 4
  const lite = width < 700 || (coarse && width < 1100) || memory <= 2
  if (lite) {
    return { tier: 'lite', maxDpr: 1.2, antialias: false, envResolution: 64, interactive: false }
  }
  if (width < 1100 || coarse) {
    return { tier: 'balanced', maxDpr: 1.4, antialias: true, envResolution: 96, interactive: true }
  }
  return { tier: 'high', maxDpr: 1.7, antialias: true, envResolution: 128, interactive: true }
}

export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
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

export const HERO_LABELS = [
  { key: 'gpu', tag: 'GPU', detail: 'Graphics Performance' },
  { key: 'cpu', tag: 'CPU', detail: 'Processing Power' },
  { key: 'ram', tag: 'RAM', detail: 'System Memory' },
  { key: 'cooling', tag: 'COOLING', detail: 'Thermal Control' },
]

export function getHeroLabelOffsets(width, height) {
  if (width < 480) {
    return {
      gpu: { x: -width * 0.27, y: height * 0.235 },
      cpu: { x: -width * 0.25, y: -height * 0.22 },
      ram: { x: width * 0.23, y: -height * 0.2 },
      cooling: { x: width * 0.24, y: height * 0.22 },
    }
  }
  if (width < 760) {
    return {
      gpu: { x: -width * 0.27, y: height * 0.17 },
      cpu: { x: -width * 0.24, y: -height * 0.2 },
      ram: { x: width * 0.21, y: -height * 0.18 },
      cooling: { x: width * 0.25, y: height * 0.16 },
    }
  }
  return {
    gpu: { x: -width * 0.39, y: height * 0.205 },
    cpu: { x: -width * 0.2, y: -height * 0.16 },
    ram: { x: width * 0.17, y: -height * 0.15 },
    cooling: { x: width * 0.19, y: height * 0.14 },
  }
}
