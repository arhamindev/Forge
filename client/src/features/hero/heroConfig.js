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
