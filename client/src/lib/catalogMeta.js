import { CircuitBoard, Cpu, Fan, HardDrive, MemoryStick, Monitor, Package, Zap } from 'lucide-react'

export const CATALOG_CATEGORIES = [
  {
    name: 'Processors',
    slug: 'processors',
    category: 'Processor',
    icon: 'cpu',
    Icon: Cpu,
    short: 'CPUs',
    blurb: 'Cores, threads, and socket platforms for every workload.',
  },
  {
    name: 'Graphics Cards',
    slug: 'graphics-cards',
    category: 'Graphics card',
    icon: 'gpu',
    Icon: Monitor,
    short: 'GPUs',
    blurb: 'Demo VRAM tiers and cooling designs for visual workloads.',
  },
  {
    name: 'Motherboards',
    slug: 'motherboards',
    category: 'Motherboard',
    icon: 'motherboard',
    Icon: CircuitBoard,
    short: 'Boards',
    blurb: 'Sockets, form factors, and expansion features that anchor a build.',
  },
  {
    name: 'Memory',
    slug: 'memory',
    category: 'Memory',
    icon: 'memory',
    Icon: MemoryStick,
    short: 'RAM',
    blurb: 'DDR5 kits by capacity and demo speed rating.',
  },
  {
    name: 'Storage',
    slug: 'storage',
    category: 'Storage',
    icon: 'storage',
    Icon: HardDrive,
    short: 'Storage',
    blurb: 'NVMe, SATA SSD, and hard drive capacity options.',
  },
  {
    name: 'Power Supplies',
    slug: 'power-supplies',
    category: 'Power supply',
    icon: 'psu',
    Icon: Zap,
    short: 'PSUs',
    blurb: 'Wattage and efficiency tiers for planning power capacity.',
  },
  {
    name: 'Cases',
    slug: 'cases',
    category: 'Computer case',
    icon: 'case',
    Icon: Package,
    short: 'Cases',
    blurb: 'Sizes and form factors that determine what fits inside.',
  },
  {
    name: 'CPU Coolers',
    slug: 'cpu-coolers',
    category: 'CPU Cooler',
    icon: 'cooler',
    Icon: Fan,
    short: 'Coolers',
    blurb: 'Air and liquid cooling with demo socket mounting support.',
  },
]

export const CATEGORY_ICON_MAP = Object.fromEntries(CATALOG_CATEGORIES.map((item) => [item.icon, item.Icon]))

export function metaForCategoryName(categoryName) {
  return CATALOG_CATEGORIES.find((item) => item.category === categoryName || item.name === categoryName) ?? null
}

export function metaForSlug(slug) {
  return CATALOG_CATEGORIES.find((item) => item.slug === slug) ?? null
}

export function belongsToCategory(product, categoryName) {
  if (!categoryName || categoryName === 'all' || categoryName === 'All components') return true
  const meta = metaForCategoryName(categoryName) ?? CATALOG_CATEGORIES.find((item) => item.name === categoryName)
  if (!meta) return true
  return String(product.category).toLowerCase() === meta.category.toLowerCase()
}

export function categorySlugForProduct(product) {
  const meta = CATALOG_CATEGORIES.find((item) => item.category.toLowerCase() === String(product.category).toLowerCase())
  return meta?.slug ?? null
}

export function categoryNameForSlug(slug) {
  return metaForSlug(slug)?.category ?? null
}

export function manufacturerOf(product) {
  return product?.manufacturer || product?.brand || ''
}
