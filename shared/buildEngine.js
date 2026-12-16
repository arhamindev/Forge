export const BUILD_SLOTS = [
  { key: 'cpu', label: 'Processor', shortLabel: 'CPU', category: 'Processor', required: true },
  { key: 'motherboard', label: 'Motherboard', shortLabel: 'Motherboard', category: 'Motherboard', required: true },
  { key: 'cooler', label: 'CPU Cooler', shortLabel: 'Cooler', category: 'CPU Cooler', required: true },
  { key: 'memory', label: 'Memory', shortLabel: 'RAM', category: 'Memory', required: true },
  { key: 'gpu', label: 'Graphics Card', shortLabel: 'GPU', category: 'Graphics card', required: true },
  { key: 'storage', label: 'Storage', shortLabel: 'Storage', category: 'Storage', required: true },
  { key: 'psu', label: 'Power Supply', shortLabel: 'PSU', category: 'Power supply', required: true },
  { key: 'case', label: 'Case', shortLabel: 'Case', category: 'Computer case', required: true },
]

export const SLOT_BY_KEY = Object.fromEntries(BUILD_SLOTS.map((slot) => [slot.key, slot]))

const CATEGORY_TO_SLOT = {
  processor: 'cpu',
  'graphics card': 'gpu',
  motherboard: 'motherboard',
  memory: 'memory',
  storage: 'storage',
  'power supply': 'psu',
  'computer case': 'case',
  'cpu cooler': 'cooler',
}

export const RECOMMENDATION_USE_CASES = [
  {
    id: 'gaming',
    label: 'Gaming',
    description: 'Favors graphics memory, then processor and memory headroom for smooth play.',
    priority: ['gpu', 'cpu', 'memory', 'storage', 'psu', 'cooler', 'case', 'motherboard'],
    weights: { gpu: 0.38, cpu: 0.18, memory: 0.08, storage: 0.09, psu: 0.08, cooler: 0.06, case: 0.06, motherboard: 0.07 },
  },
  {
    id: 'video-editing',
    label: 'Video editing',
    description: 'Prioritizes processor cores, fast storage, and graphics acceleration for timelines and exports.',
    priority: ['cpu', 'gpu', 'storage', 'memory', 'psu', 'cooler', 'case', 'motherboard'],
    weights: { cpu: 0.23, gpu: 0.20, memory: 0.13, storage: 0.18, cooler: 0.06, psu: 0.07, case: 0.05, motherboard: 0.08 },
  },
  {
    id: 'motion-graphics',
    label: 'Motion graphics & animation',
    description: 'Balances processor threads, graphics acceleration, memory, and project storage for animation work.',
    priority: ['cpu', 'gpu', 'memory', 'storage', 'psu', 'cooler', 'case', 'motherboard'],
    weights: { cpu: 0.22, gpu: 0.24, memory: 0.14, storage: 0.14, psu: 0.07, cooler: 0.06, case: 0.05, motherboard: 0.08 },
  },
  {
    id: 'graphic-design',
    label: 'Graphic design & photo',
    description: 'Favors a responsive processor, memory headroom, fast storage, and a capable display GPU.',
    priority: ['cpu', 'memory', 'storage', 'gpu', 'motherboard', 'psu', 'cooler', 'case'],
    weights: { cpu: 0.20, gpu: 0.18, memory: 0.13, storage: 0.15, psu: 0.08, cooler: 0.06, case: 0.07, motherboard: 0.13 },
  },
  {
    id: '3d-modeling',
    label: '3D modeling & CAD',
    description: 'Prioritizes graphics memory and processor cores, then generous memory and fast project storage.',
    priority: ['gpu', 'cpu', 'memory', 'storage', 'motherboard', 'psu', 'cooler', 'case'],
    weights: { cpu: 0.20, gpu: 0.26, memory: 0.16, storage: 0.10, psu: 0.08, cooler: 0.05, case: 0.05, motherboard: 0.10 },
  },
  {
    id: 'audio-production',
    label: 'Audio production',
    description: 'Focuses on processor threads, memory, quiet cooling, and fast storage for large sessions and sample libraries.',
    priority: ['cpu', 'memory', 'storage', 'cooler', 'gpu', 'psu', 'case', 'motherboard'],
    weights: { cpu: 0.27, gpu: 0.08, memory: 0.16, storage: 0.19, psu: 0.08, cooler: 0.09, case: 0.06, motherboard: 0.07 },
  },
  {
    id: 'software-development',
    label: 'Software development',
    description: 'Balances processor threads with generous memory and storage for tooling and virtual machines.',
    priority: ['cpu', 'memory', 'storage', 'gpu', 'psu', 'cooler', 'case', 'motherboard'],
    weights: { cpu: 0.24, memory: 0.14, storage: 0.18, gpu: 0.12, psu: 0.08, cooler: 0.06, case: 0.08, motherboard: 0.10 },
  },
  {
    id: 'general',
    label: 'Everyday & office',
    description: 'Starts with responsive storage and memory, then balances the rest of the platform.',
    priority: ['storage', 'memory', 'cpu', 'gpu', 'psu', 'cooler', 'case', 'motherboard'],
    weights: { storage: 0.18, memory: 0.13, cpu: 0.17, gpu: 0.17, psu: 0.09, cooler: 0.08, case: 0.09, motherboard: 0.09 },
  },
]

const USE_CASE_ALIASES = {
  content: 'video-editing',
  development: 'software-development',
  everyday: 'general',
  'everyday-office': 'general',
  photo: 'graphic-design',
  'photo-editing': 'graphic-design',
  '3d-cad': '3d-modeling',
  '3d': '3d-modeling',
  editing: 'video-editing',
  motion: 'motion-graphics',
  audio: 'audio-production',
}

export function resolveRecommendationUseCase(useCase) {
  const id = USE_CASE_ALIASES[useCase] ?? useCase
  return RECOMMENDATION_USE_CASES.find((item) => item.id === id)
    ?? RECOMMENDATION_USE_CASES[RECOMMENDATION_USE_CASES.length - 1]
}

const FORM_FACTOR_SUPPORT = {
  'E-ATX': ['E-ATX', 'ATX', 'Micro-ATX', 'Mini-ITX'],
  ATX: ['ATX', 'Micro-ATX', 'Mini-ITX'],
  'Micro-ATX': ['Micro-ATX', 'Mini-ITX'],
  'Mini-ITX': ['Mini-ITX'],
}

const SEVERITY_ORDER = { error: 0, warning: 1, info: 2 }
const parsedCache = new WeakMap()

export function parsePrice(price) {
  return Number(String(price).replace(/[^\d.]/g, '')) || 0
}

export function formatUSD(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)
}

export function formatCapacity(gb) {
  if (!gb) return 'N/A'
  if (gb >= 1024) {
    const tb = gb / 1024
    return `${Number.isInteger(tb) ? tb : tb.toFixed(1)} TB`
  }
  return `${gb} GB`
}

export function categoryToSlot(category) {
  return CATEGORY_TO_SLOT[String(category || '').toLowerCase()] ?? null
}

export function extractSockets(text) {
  const matches = String(text || '').match(/\bAM5\b|\bLGA(?:\s?\d{3,4})?\b/gi) ?? []
  return [...new Set(matches.map((match) => match.replace(/\s+/g, '').toUpperCase()))]
}

export function isSocketMatch(left, right) {
  if (!left || !right) return false
  if (left === right) return true
  const leftLga = left.startsWith('LGA')
  const rightLga = right.startsWith('LGA')
  return (left === 'LGA' && rightLga) || (right === 'LGA' && leftLga)
}

export function socketsMatch(cpuSocket, supportedSockets = []) {
  return supportedSockets.some((socket) => isSocketMatch(cpuSocket, socket))
}

export function extractFormFactor(text) {
  const upper = String(text || '').toUpperCase()
  if (upper.includes('E-ATX')) return 'E-ATX'
  if (upper.includes('MICRO-ATX')) return 'Micro-ATX'
  if (upper.includes('MINI-ITX')) return 'Mini-ITX'
  if (upper.includes('ATX')) return 'ATX'
  return null
}

function numberFrom(text, pattern) {
  const match = String(text || '').match(pattern)
  return match ? Number(match[1].replace(/,/g, '')) : null
}

export function parsePart(part) {
  if (!part) return null
  if (parsedCache.has(part)) return parsedCache.get(part)

  const specs = String(part.specs || '')
  const slot = categoryToSlot(part.category)
  const sockets = extractSockets(specs)
  const attributes = {
    slot,
    sockets,
    socket: sockets[0] ?? null,
    formFactor: extractFormFactor(specs),
    supportedFormFactors: [],
    memoryType: null,
    cpuCores: null,
    vramGB: null,
    ramGB: null,
    storageGB: null,
    watts: null,
    radiatorMM: null,
    coolerHeightMM: null,
    radiatorMaxMM: null,
  }

  const ddr = specs.match(/\bDDR([45])\b/i)
  if (slot === 'memory') {
    attributes.ramGB = numberFrom(specs, /(\d+)\s*GB\s*kit/i)
    attributes.memoryType = ddr ? `DDR${ddr[1]}` : null
  }
  if (slot === 'motherboard') {
    attributes.memoryType = ddr ? `DDR${ddr[1]}` : attributes.socket === 'AM5' ? 'DDR5' : null
  }
  if (slot === 'cpu') {
    attributes.cpuCores = numberFrom(specs, /(\d+)\s*-?\s*core/i)
  }
  if (slot === 'gpu') {
    attributes.vramGB = numberFrom(specs, /(\d+)\s*GB\s*(?:demo\s*)?VRAM/i)
  }
  if (slot === 'storage') {
    const match = specs.match(/(\d+(?:\.\d+)?)\s*(TB|GB)\b/i)
    if (match) {
      const amount = Number(match[1])
      attributes.storageGB = match[2].toUpperCase() === 'TB' ? Math.round(amount * 1024) : amount
    }
  }
  if (slot === 'psu') {
    attributes.watts = numberFrom(specs, /([\d,]+)\s*W\b/i)
  }
  if (slot === 'case') {
    attributes.supportedFormFactors = FORM_FACTOR_SUPPORT[attributes.formFactor] ?? []
    attributes.radiatorMaxMM = numberFrom(specs, /(\d{3})\s*mm\s*radiator/i)
  }
  if (slot === 'cooler') {
    attributes.radiatorMM = numberFrom(specs, /(\d{2,3})\s*mm\s*(?:demo\s*)?radiator/i)
    attributes.coolerHeightMM = numberFrom(specs, /(\d{2,3})\s*mm\s*(?:demo\s*)?height/i)
  }

  parsedCache.set(part, attributes)
  return attributes
}

function makeIssue(severity, code, title, detail, slots = []) {
  return { severity, code, title, detail, slots }
}

export function checkBuild(selected = {}) {
  const items = {}
  const parsed = {}
  for (const slot of BUILD_SLOTS) {
    items[slot.key] = selected?.[slot.key] ?? null
    parsed[slot.key] = items[slot.key] ? parsePart(items[slot.key]) : null
  }

  const errors = []
  const warnings = []
  const infos = []
  const missingSlots = BUILD_SLOTS.filter((slot) => slot.required && !items[slot.key]).map((slot) => slot.key)

  if (missingSlots.length) {
    const labels = missingSlots.map((key) => SLOT_BY_KEY[key].label)
    warnings.push(makeIssue(
      'warning',
      'missing-parts',
      'Build is not complete yet',
      `Still needed: ${labels.join(', ')}.`,
      missingSlots,
    ))
  }

  const cpu = parsed.cpu
  const motherboard = parsed.motherboard
  const cooler = parsed.cooler
  const memory = parsed.memory
  const pcCase = parsed.case

  if (cpu?.socket && motherboard?.socket && !isSocketMatch(cpu.socket, motherboard.socket)) {
    errors.push(makeIssue(
      'error',
      'cpu-motherboard-socket',
      'Processor and motherboard sockets do not match',
      `${items.cpu.name} lists a ${cpu.socket} socket, while ${items.motherboard.name} lists ${motherboard.socket}.`,
      ['cpu', 'motherboard'],
    ))
  }

  if (motherboard?.formFactor && pcCase && !pcCase.supportedFormFactors.includes(motherboard.formFactor)) {
    errors.push(makeIssue(
      'error',
      'motherboard-case-form-factor',
      'Motherboard does not fit this case',
      `${items.motherboard.name} is ${motherboard.formFactor}, but ${items.case.name} supports ${pcCase.supportedFormFactors.join(', ') || 'an unspecified form factor'}.`,
      ['motherboard', 'case'],
    ))
  }

  if (cpu?.socket && cooler) {
    if (!cooler.sockets.length) {
      warnings.push(makeIssue(
        'warning',
        'cooler-socket-unknown',
        'Cooler socket support is not listed',
        `${items.cooler.name} does not list supported CPU sockets in the demo data.`,
        ['cpu', 'cooler'],
      ))
    } else if (!socketsMatch(cpu.socket, cooler.sockets)) {
      errors.push(makeIssue(
        'error',
        'cooler-socket',
        'CPU cooler does not support this processor socket',
        `${items.cooler.name} lists ${cooler.sockets.join(', ')}, while ${items.cpu.name} uses ${cpu.socket}.`,
        ['cpu', 'cooler'],
      ))
    }
  }

  if (memory?.memoryType && motherboard) {
    if (motherboard.memoryType && memory.memoryType !== motherboard.memoryType) {
      errors.push(makeIssue(
        'error',
        'memory-type',
        'Memory generation does not match the motherboard',
        `${items.memory.name} is ${memory.memoryType}, while ${items.motherboard.name} uses ${motherboard.memoryType}.`,
        ['memory', 'motherboard'],
      ))
    } else if (!motherboard.memoryType) {
      warnings.push(makeIssue(
        'warning',
        'memory-type-unknown',
        'Memory generation is not confirmed for this motherboard',
        `The demo specs for ${items.motherboard.name} do not list a DDR generation. Check the board's supported memory before buying.`,
        ['memory', 'motherboard'],
      ))
    }
  }

  if (cooler?.radiatorMM && pcCase && !pcCase.radiatorMaxMM) {
    warnings.push(makeIssue(
      'warning',
      'radiator-clearance',
      'Radiator clearance is not confirmed',
      `${items.cooler.name} uses a ${cooler.radiatorMM} mm radiator, but ${items.case.name} does not list radiator support in the demo data.`,
      ['cooler', 'case'],
    ))
  }

  if (Object.values(items).some(Boolean)) {
    infos.push(makeIssue(
      'info',
      'data-limits',
      'Some checks are outside the demo data',
      'GPU length, air-cooler height, case fan support, and component power draw are not listed, so those physical and wattage checks are not calculated.',
    ))
  }

  const issues = [...errors, ...warnings, ...infos].sort(
    (left, right) => SEVERITY_ORDER[left.severity] - SEVERITY_ORDER[right.severity],
  )

  const total = BUILD_SLOTS.reduce((sum, slot) => sum + (items[slot.key] ? parsePrice(items[slot.key].price) : 0), 0)
  const metrics = {
    cpuCores: cpu?.cpuCores ?? 0,
    gpuVramGB: parsed.gpu?.vramGB ?? 0,
    ramGB: memory?.ramGB ?? 0,
    storageGB: parsed.storage?.storageGB ?? 0,
    psuWatts: parsed.psu?.watts ?? 0,
  }

  return {
    items,
    parsed,
    issues,
    errors,
    warnings,
    infos,
    missingSlots,
    complete: missingSlots.length === 0,
    compatible: errors.length === 0,
    total,
    metrics,
  }
}

function isCandidateCompatible(slotKey, candidate, selected) {
  return checkBuild({ ...selected, [slotKey]: candidate }).errors.length === 0
}

function cheapestCompatiblePool(parts) {
  const bySlot = Object.fromEntries(BUILD_SLOTS.map((slot) => [slot.key, []]))
  for (const part of parts) {
    const slot = categoryToSlot(part.category)
    if (slot) bySlot[slot].push(part)
  }
  for (const slot of BUILD_SLOTS) {
    bySlot[slot.key].sort((left, right) => parsePrice(left.price) - parsePrice(right.price))
  }
  return bySlot
}

function buildBaseOptions(bySlot) {
  const { cpu, motherboard, cooler, memory, storage, gpu, psu, case: cases } = bySlot
  if (![cpu, motherboard, cooler, memory, storage, gpu, psu, cases].every((list) => list.length)) return []

  const cheapestMemory = memory[0]
  const cheapestStorage = storage[0]
  const cheapestGpu = gpu[0]
  const cheapestPsu = psu[0]
  const fixedParts = [cheapestMemory, cheapestStorage, cheapestGpu, cheapestPsu]
  const fixedTotal = fixedParts.reduce((sum, part) => sum + parsePrice(part.price), 0)
  const options = []

  for (const cpuPart of cpu) {
    const cpuAttrs = parsePart(cpuPart)
    for (const boardPart of motherboard) {
      const boardAttrs = parsePart(boardPart)
      if (!isSocketMatch(cpuAttrs.socket, boardAttrs.socket)) continue
      for (const coolerPart of cooler) {
        const coolerAttrs = parsePart(coolerPart)
        if (!socketsMatch(cpuAttrs.socket, coolerAttrs.sockets)) continue
        for (const casePart of cases) {
          const caseAttrs = parsePart(casePart)
          if (!boardAttrs.formFactor || !caseAttrs.supportedFormFactors.includes(boardAttrs.formFactor)) continue
          const selected = {
            cpu: cpuPart,
            motherboard: boardPart,
            cooler: coolerPart,
            case: casePart,
            memory: cheapestMemory,
            storage: cheapestStorage,
            gpu: cheapestGpu,
            psu: cheapestPsu,
          }
          const total = fixedTotal + [cpuPart, boardPart, coolerPart, casePart].reduce((sum, part) => sum + parsePrice(part.price), 0)
          options.push({ selected, total })
        }
      }
    }
  }

  return options.sort((left, right) => left.total - right.total)
}

function reasonForSlot(slotKey, part, useCase) {
  const attrs = parsePart(part)
  switch (slotKey) {
    case 'cpu':
      return `${attrs.cpuCores ?? 'Multi'}-core demo processor for ${useCase.label.toLowerCase()} workloads.`
    case 'gpu':
      return `${attrs.vramGB ?? 'N/A'} GB demo VRAM to cover the graphics target of this plan.`
    case 'memory':
      return `${attrs.ramGB ?? 'N/A'} GB ${attrs.memoryType ?? ''} kit for multitasking headroom.`.replace(/\s+/g, ' ').trim()
    case 'storage':
      return `${formatCapacity(attrs.storageGB)} of demo storage capacity for apps and projects.`
    case 'motherboard':
      return `${attrs.formFactor ?? 'Compatible'} board matched to the selected ${attrs.socket ?? 'CPU'} socket.`
    case 'cooler':
      return `Listed mounting support for ${attrs.sockets.join(', ') || 'the selected CPU socket'}.`
    case 'psu':
      return `${attrs.watts ?? 'N/A'} W unit; compare it with real component power requirements before buying.`
    case 'case':
      return `${attrs.formFactor ?? 'Compatible'} case supporting ${attrs.supportedFormFactors.join(', ')}.`
    default:
      return 'Selected to fit this planning budget.'
  }
}

function buildReasons(selected, useCase) {
  return BUILD_SLOTS.map((slot) => ({
    slot: slot.key,
    label: slot.label,
    partId: selected[slot.key]?.id,
    partName: selected[slot.key]?.name,
    reason: reasonForSlot(slot.key, selected[slot.key], useCase),
  }))
}

function uniquePriority(list) {
  return [...new Set(list)]
}

function normalizeWeights(weights) {
  const entries = Object.entries(weights).map(([key, value]) => [key, Math.max(0.04, value)])
  const total = entries.reduce((sum, [, value]) => sum + value, 0)
  return Object.fromEntries(entries.map(([key, value]) => [key, value / total]))
}

function futureWeights(baseWeights) {
  return normalizeWeights({
    ...baseWeights,
    memory: baseWeights.memory + 0.10,
    storage: baseWeights.storage + 0.08,
    psu: baseWeights.psu + 0.06,
    cooler: baseWeights.cooler + 0.03,
    gpu: baseWeights.gpu - 0.14,
    cpu: baseWeights.cpu - 0.08,
    case: baseWeights.case - 0.02,
    motherboard: baseWeights.motherboard - 0.03,
  })
}

function bestUpgradeWithin(slotKey, selected, allowance, bySlot) {
  const current = selected[slotKey]
  const currentPrice = parsePrice(current.price)
  const limit = currentPrice + allowance
  const candidates = (bySlot[slotKey] ?? [])
    .filter((part) => {
      const price = parsePrice(part.price)
      return price > currentPrice && price <= limit
    })
    .sort((left, right) => parsePrice(right.price) - parsePrice(left.price))
  return candidates.find((candidate) => isCandidateCompatible(slotKey, candidate, selected)) ?? null
}

export function generateRecommendations(parts, { budget, useCase } = {}) {
  const numericBudget = Math.floor(Number(budget) || 0)
  const selectedUseCase = resolveRecommendationUseCase(useCase)
  const bySlot = cheapestCompatiblePool(parts)
  const baseOptions = buildBaseOptions(bySlot)

  if (!baseOptions.length) {
    return {
      builds: [],
      minimumBudget: null,
      message: 'The demo catalog is missing a compatible base configuration. Check that all component categories are loaded.',
    }
  }

  const minimumBudget = baseOptions[0].total
  if (numericBudget < minimumBudget) {
    return {
      builds: [],
      minimumBudget,
      message: `A complete compatible build from the demo catalog starts at about ${formatUSD(minimumBudget)}. Increase the budget to see plans.`,
    }
  }

  const strategies = [
    {
      id: 'value',
      name: 'Best value',
      spendRatio: 0.9,
      priority: selectedUseCase.priority,
      weights: normalizeWeights(selectedUseCase.weights),
      summary: 'Balances upgrades for your use case while keeping a small reserve.',
    },
    {
      id: 'balanced',
      name: 'Balanced plan',
      spendRatio: 1,
      priority: selectedUseCase.priority,
      weights: normalizeWeights(selectedUseCase.weights),
      summary: 'Spreads the available budget across the parts that matter most for your use case.',
    },
    {
      id: 'future',
      name: 'Future-room plan',
      spendRatio: 1,
      priority: uniquePriority(['memory', 'storage', 'psu', 'cooler', ...selectedUseCase.priority]),
      weights: futureWeights(selectedUseCase.weights),
      summary: 'Upgrades memory, storage, and power headroom earlier for later expansion.',
    },
  ]

  const seen = new Set()
  const builds = []

  for (const strategy of strategies) {
    const spendCap = Math.floor(numericBudget * strategy.spendRatio)
    const base = baseOptions.find((option) => option.total <= spendCap)
    if (!base) continue

    const selected = { ...base.selected }
    let remainingForUpgrades = spendCap - base.total
    const discretionary = remainingForUpgrades

    for (const slotKey of strategy.priority) {
      const allowance = discretionary * (strategy.weights[slotKey] ?? 0)
      const next = bestUpgradeWithin(slotKey, selected, allowance, bySlot)
      if (next) {
        remainingForUpgrades -= parsePrice(next.price) - parsePrice(selected[slotKey].price)
        selected[slotKey] = next
      }
    }

    for (const slotKey of strategy.priority) {
      const next = bestUpgradeWithin(slotKey, selected, remainingForUpgrades, bySlot)
      if (next) {
        remainingForUpgrades -= parsePrice(next.price) - parsePrice(selected[slotKey].price)
        selected[slotKey] = next
      }
    }

    const evaluation = checkBuild(selected)
    const signature = BUILD_SLOTS.map((slot) => selected[slot.key].id).join('|')
    if (seen.has(signature)) continue
    seen.add(signature)

    builds.push({
      id: `${selectedUseCase.id}-${strategy.id}`,
      strategyId: strategy.id,
      strategyName: strategy.name,
      useCaseId: selectedUseCase.id,
      useCaseLabel: selectedUseCase.label,
      name: strategy.name,
      summary: strategy.summary,
      budget: numericBudget,
      total: evaluation.total,
      remaining: numericBudget - evaluation.total,
      items: selected,
      slotItems: BUILD_SLOTS.map((slot) => ({ slot: slot.key, label: slot.label, part: selected[slot.key] })),
      reasons: buildReasons(selected, selectedUseCase),
      evaluation,
      metrics: evaluation.metrics,
      signature,
    })
  }

  builds.sort((left, right) => right.total - left.total)

  return {
    builds,
    minimumBudget,
    useCase: selectedUseCase,
    message: builds.length ? null : `No complete plan fits that budget. A compatible demo build starts at about ${formatUSD(minimumBudget)}.`,
  }
}

const SUITABILITY_DIMENSIONS = [
  { key: 'cpuCores', label: 'Processor cores', unit: 'cores' },
  { key: 'gpuVramGB', label: 'Graphics memory', unit: 'GB VRAM' },
  { key: 'ramGB', label: 'Memory', unit: 'GB' },
  { key: 'storageGB', label: 'Storage', unit: 'GB' },
]

export function evaluateSuitability(selected = {}, profile) {
  if (!profile) {
    return { overall: 'no-profile', rows: [], summary: 'No profile selected.', selectedCount: 0 }
  }
  const evaluation = checkBuild(selected)
  const selectedCount = Object.values(evaluation.items).filter(Boolean).length
  const rows = SUITABILITY_DIMENSIONS.map((dimension) => {
    const buildValue = evaluation.metrics[dimension.key] ?? 0
    const minimum = profile.minimum?.[dimension.key] ?? 0
    const recommended = profile.recommended?.[dimension.key] ?? 0
    let status = 'meets-recommended'
    if (!buildValue) status = 'missing'
    else if (buildValue < minimum) status = 'below-minimum'
    else if (buildValue < recommended) status = 'meets-minimum'
    return { ...dimension, buildValue, minimum, recommended, status }
  })

  let overall = 'meets-recommended'
  if (!selectedCount) overall = 'no-build'
  else if (rows.some((row) => row.status === 'missing')) overall = 'incomplete'
  else if (rows.some((row) => row.status === 'below-minimum')) overall = 'below-minimum'
  else if (rows.some((row) => row.status === 'meets-minimum')) overall = 'meets-minimum'

  const summaries = {
    'no-build': 'Start a build in the PC Builder to compare your parts with this profile.',
    incomplete: 'Your build is missing one or more parts needed for this comparison.',
    'below-minimum': 'At least one selected part falls below the profile minimum in the demo data.',
    'meets-minimum': 'Your build meets the minimum targets, with room to improve toward the recommended tier.',
    'meets-recommended': 'Your build meets or exceeds every recommended target in this demo profile.',
  }

  return { overall, rows, summary: summaries[overall], selectedCount, evaluation }
}

export function getRelatedGroups(part, parts) {
  if (!part) return []
  const attrs = parsePart(part)
  const slot = categoryToSlot(part.category)
  const sameCategory = parts
    .filter((item) => item.category === part.category && item.id !== part.id)
    .sort((left, right) => parsePrice(left.price) - parsePrice(right.price))
  const groups = []
  const pushGroup = (title, reason, items) => {
    if (items.length) groups.push({ title, reason, items: items.slice(0, 4) })
  }

  const inCategory = (category) => parts.filter((item) => item.category === category)

  if (slot === 'cpu') {
    pushGroup(
      'Compatible motherboards',
      `Boards listing the ${attrs.socket ?? 'same'} socket.`,
      inCategory('Motherboard').filter((board) => isSocketMatch(attrs.socket, parsePart(board).socket)),
    )
    pushGroup(
      'Compatible CPU coolers',
      `Coolers listing ${attrs.socket ?? 'matching'} mounting support.`,
      inCategory('CPU Cooler').filter((cooler) => socketsMatch(attrs.socket, parsePart(cooler).sockets)),
    )
  }
  if (slot === 'motherboard') {
    pushGroup(
      'Compatible processors',
      `CPUs sharing the ${attrs.socket ?? 'same'} socket.`,
      inCategory('Processor').filter((cpu) => isSocketMatch(attrs.socket, parsePart(cpu).socket)),
    )
    pushGroup(
      'Cases that fit this board',
      `Cases supporting the ${attrs.formFactor ?? 'same'} form factor.`,
      inCategory('Computer case').filter((pcCase) => parsePart(pcCase).supportedFormFactors.includes(attrs.formFactor)),
    )
  }
  if (slot === 'cooler') {
    pushGroup(
      'Processors this cooler supports',
      `CPUs matching ${attrs.sockets.join(', ') || 'the listed sockets'}.`,
      inCategory('Processor').filter((cpu) => socketsMatch(parsePart(cpu).socket, attrs.sockets)),
    )
  }
  if (slot === 'case') {
    pushGroup(
      'Motherboards that fit',
      `Boards using ${attrs.supportedFormFactors.join(', ') || 'supported form factors'}.`,
      inCategory('Motherboard').filter((board) => attrs.supportedFormFactors.includes(parsePart(board).formFactor)),
    )
  }
  if (slot === 'memory') {
    pushGroup(
      'Motherboards with matching memory support',
      `${attrs.memoryType ?? 'Matching'} boards in the demo catalog.`,
      inCategory('Motherboard').filter((board) => parsePart(board).memoryType === attrs.memoryType),
    )
  }

  pushGroup(`More ${part.category.toLowerCase()} options`, 'Other demo parts in the same category.', sameCategory)
  return groups
}

export function getSlotForPart(part) {
  return categoryToSlot(part?.category)
}

export function getSlotLabel(slotKey) {
  return SLOT_BY_KEY[slotKey]?.label ?? slotKey
}
