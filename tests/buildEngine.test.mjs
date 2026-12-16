import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  BUILD_SLOTS,
  RECOMMENDATION_USE_CASES,
  checkBuild,
  evaluateSuitability,
  extractFormFactor,
  extractSockets,
  formatCapacity,
  formatUSD,
  generateRecommendations,
  getRelatedGroups,
  isSocketMatch,
  parsePart,
  parsePrice,
  socketsMatch,
} from '../shared/buildEngine.js'

const PARTS = JSON.parse(readFileSync(new URL('../client/src/data/parts.json', import.meta.url), 'utf8'))
const PROFILES = JSON.parse(readFileSync(new URL('../client/src/data/games.json', import.meta.url), 'utf8'))
const byId = new Map(PARTS.map((part) => [part.id, part]))
const part = (id) => byId.get(id)

function compatibleBuild(overrides = {}) {
  return {
    cpu: part('cpu-02'),
    motherboard: part('motherboard-02'),
    cooler: part('cooler-02'),
    memory: part('memory-01'),
    gpu: part('gpu-02'),
    storage: part('storage-02'),
    psu: part('psu-02'),
    case: part('case-02'),
    ...overrides,
  }
}

test('catalog contains 8 categories with 10 parts each and 10 demo profiles', () => {
  const counts = {}
  for (const item of PARTS) counts[item.category] = (counts[item.category] ?? 0) + 1
  assert.equal(PARTS.length, 80)
  assert.equal(Object.keys(counts).length, 8)
  assert.ok(Object.values(counts).every((count) => count === 10))
  assert.equal(PROFILES.length, 10)
  assert.deepEqual(BUILD_SLOTS.map((slot) => slot.key), ['cpu', 'motherboard', 'cooler', 'memory', 'gpu', 'storage', 'psu', 'case'])
})

test('parser and low-level helpers extract demo attributes', () => {
  const cpu = parsePart(part('cpu-03'))
  assert.equal(cpu.slot, 'cpu')
  assert.equal(cpu.socket, 'AM5')
  assert.equal(cpu.cpuCores, 8)

  const board = parsePart(part('motherboard-08'))
  assert.equal(board.formFactor, 'E-ATX')
  assert.equal(board.memoryType, 'DDR5')

  const pcCase = parsePart(part('case-09'))
  assert.equal(pcCase.formFactor, 'E-ATX')
  assert.deepEqual(pcCase.supportedFormFactors, ['E-ATX', 'ATX', 'Micro-ATX', 'Mini-ITX'])
  assert.equal(pcCase.radiatorMaxMM, 420)

  const cooler = parsePart(part('cooler-06'))
  assert.equal(cooler.radiatorMM, 240)
  assert.deepEqual(cooler.sockets, ['AM5', 'LGA'])

  const storage = parsePart(part('storage-02'))
  assert.equal(storage.storageGB, 1024)
  assert.equal(parsePrice('$1,299'), 1299)
  assert.equal(parsePrice('$1,299.50'), 1299.5)
  assert.equal(formatUSD(1299), '$1,299')
  assert.equal(formatCapacity(1024), '1 TB')
  assert.equal(formatCapacity(512), '512 GB')
  assert.equal(extractFormFactor('Micro-ATX tower'), 'Micro-ATX')
  assert.deepEqual(extractSockets('AM5 & LGA1700 demo mounting'), ['AM5', 'LGA1700'])
  assert.equal(isSocketMatch('LGA', 'LGA1700'), true)
  assert.equal(isSocketMatch('AM5', 'LGA'), false)
  assert.equal(socketsMatch('AM5', ['AM5', 'LGA']), true)
  assert.equal(socketsMatch('LGA1700', ['AM5']), false)
})

test('checkBuild reports empty, complete compatible, and totals', () => {
  const empty = checkBuild({})
  assert.equal(empty.complete, false)
  assert.equal(empty.compatible, true)
  assert.equal(empty.missingSlots.length, 8)
  assert.equal(empty.warnings[0].code, 'missing-parts')
  assert.equal(empty.total, 0)

  const build = checkBuild(compatibleBuild())
  assert.equal(build.complete, true)
  assert.equal(build.compatible, true)
  assert.deepEqual(build.errors, [])
  assert.deepEqual(build.warnings, [])
  assert.equal(build.infos[0].code, 'data-limits')
  assert.equal(build.total, 762)
  assert.equal(formatUSD(build.total), '$762')
  assert.deepEqual(build.metrics, { cpuCores: 6, gpuVramGB: 8, ramGB: 16, storageGB: 1024, psuWatts: 650 })
})

test('checkBuild catches socket, cooler, form-factor, and memory errors', () => {
  const socketMismatch = checkBuild(compatibleBuild({ cpu: part('cpu-01'), motherboard: part('motherboard-09') }))
  assert.equal(socketMismatch.complete, true)
  assert.equal(socketMismatch.compatible, false)
  assert.ok(socketMismatch.errors.some((issue) => issue.code === 'cpu-motherboard-socket'))

  const coolerMismatch = checkBuild(compatibleBuild({ cooler: part('cooler-08') }))
  assert.equal(coolerMismatch.compatible, false)
  assert.ok(coolerMismatch.errors.some((issue) => issue.code === 'cooler-socket'))

  const formFactor = checkBuild(compatibleBuild({ motherboard: part('motherboard-08'), case: part('case-01') }))
  assert.equal(formFactor.compatible, false)
  assert.ok(formFactor.errors.some((issue) => issue.code === 'motherboard-case-form-factor'))

  const ddr4Memory = { id: 'synthetic-ddr4', name: 'Synthetic DDR4 Kit', category: 'Memory', price: '$50', specs: '16 GB kit / DDR4-3200 demo' }
  const memoryMismatch = checkBuild(compatibleBuild({ memory: ddr4Memory }))
  assert.equal(memoryMismatch.compatible, false)
  assert.ok(memoryMismatch.errors.some((issue) => issue.code === 'memory-type'))

  const unknownBoard = { id: 'synthetic-board', name: 'Unknown Board', category: 'Motherboard', price: '$90', specs: 'ATX / four DIMM slots' }
  const unknownMemory = checkBuild(compatibleBuild({ motherboard: unknownBoard, memory: ddr4Memory }))
  assert.ok(unknownMemory.warnings.some((issue) => issue.code === 'memory-type-unknown'))
})

test('checkBuild warns on unlisted radiator clearance and discloses unchecked factors', () => {
  const liquidInSmallCase = checkBuild(compatibleBuild({ cooler: part('cooler-06'), case: part('case-01') }))
  assert.equal(liquidInSmallCase.compatible, true)
  assert.ok(liquidInSmallCase.warnings.some((issue) => issue.code === 'radiator-clearance'))
  assert.ok(liquidInSmallCase.infos.some((issue) => issue.code === 'data-limits' && /GPU length/i.test(issue.detail)))

  const liquidInListedCase = checkBuild(compatibleBuild({ cooler: part('cooler-06'), case: part('case-09') }))
  assert.equal(liquidInListedCase.warnings.some((issue) => issue.code === 'radiator-clearance'), false)

  const issueOrder = liquidInSmallCase.issues.map((issue) => issue.severity)
  const sorted = [...issueOrder].sort((left, right) => ({ error: 0, warning: 1, info: 2 })[left] - ({ error: 0, warning: 1, info: 2 })[right])
  assert.deepEqual(issueOrder, sorted)
})

test('recommendations respect budget, compatibility, uniqueness, and minimums', () => {
  const tooSmall = generateRecommendations(PARTS, { budget: 0, useCase: 'gaming' })
  assert.equal(tooSmall.minimumBudget, 562)
  assert.deepEqual(tooSmall.builds, [])
  assert.match(tooSmall.message, /\$562/)

  const underMinimum = generateRecommendations(PARTS, { budget: 500, useCase: 'gaming' })
  assert.equal(underMinimum.builds.length, 0)
  assert.equal(underMinimum.minimumBudget, 562)
  assert.match(underMinimum.message, /starts at about \$562/)

  for (const useCase of RECOMMENDATION_USE_CASES) {
    const result = generateRecommendations(PARTS, { budget: 1200, useCase: useCase.id })
    assert.ok(result.builds.length >= 1, `expected plans for ${useCase.id}`)
    assert.ok(result.builds.length <= 3)
    const signatures = new Set()
    let previousTotal = Infinity
    for (const build of result.builds) {
      assert.equal(build.evaluation.complete, true)
      assert.equal(build.evaluation.compatible, true)
      assert.equal(build.useCaseId, useCase.id)
      assert.ok(build.total <= 1200)
      assert.equal(build.remaining, 1200 - build.total)
      assert.equal(build.slotItems.length, 8)
      assert.equal(build.reasons.length, 8)
      assert.equal(build.items.cpu.category, 'Processor')
      assert.ok(build.total <= previousTotal, 'builds sorted from highest to lowest total')
      previousTotal = build.total
      assert.equal(signatures.has(build.signature), false, 'signatures must be unique')
      signatures.add(build.signature)
    }
  }

  const large = generateRecommendations(PARTS, { budget: 20000, useCase: 'motion-graphics' })
  assert.ok(large.builds.length >= 1)
  assert.ok(large.builds.every((build) => build.evaluation.complete && build.evaluation.compatible && build.total <= 20000))

  const fallbackUse = generateRecommendations(PARTS, { budget: 1000, useCase: 'not-a-use-case' })
  assert.equal(fallbackUse.useCase.id, 'general')

  const aliasUse = generateRecommendations(PARTS, { budget: 1200, useCase: 'content' })
  assert.equal(aliasUse.useCase.id, 'video-editing')
})

test('suitability compares demo metrics and distinguishes illustrative profiles', () => {
  const video = PROFILES.find((profile) => profile.id === 'video-editing')
  const shooter = PROFILES.find((profile) => profile.id === 'competitive-shooter')

  assert.equal(evaluateSuitability({}, null).overall, 'no-profile')
  assert.equal(evaluateSuitability({}, video).overall, 'no-build')
  assert.equal(evaluateSuitability({ cpu: part('cpu-03') }, video).overall, 'incomplete')

  const lowBuild = compatibleBuild({ cpu: part('cpu-01'), gpu: part('gpu-01'), memory: part('memory-01'), storage: part('storage-02') })
  const low = evaluateSuitability(lowBuild, video)
  assert.equal(low.overall, 'below-minimum')
  const lowRows = Object.fromEntries(low.rows.map((row) => [row.key, row.status]))
  assert.equal(lowRows.cpuCores, 'below-minimum')
  assert.equal(lowRows.gpuVramGB, 'below-minimum')
  assert.equal(lowRows.ramGB, 'below-minimum')
  assert.equal(lowRows.storageGB, 'meets-recommended')

  const midBuild = compatibleBuild({ cpu: part('cpu-03'), gpu: part('gpu-04'), memory: part('memory-03'), storage: part('storage-03') })
  const mid = evaluateSuitability(midBuild, video)
  assert.equal(mid.overall, 'meets-minimum')
  const midRows = Object.fromEntries(mid.rows.map((row) => [row.key, row.status]))
  assert.equal(midRows.cpuCores, 'meets-minimum')
  assert.equal(midRows.gpuVramGB, 'meets-recommended')
  assert.equal(midRows.ramGB, 'meets-minimum')
  assert.equal(midRows.storageGB, 'meets-recommended')

  const strong = evaluateSuitability(compatibleBuild(), shooter)
  assert.equal(strong.overall, 'meets-recommended')
  assert.ok(strong.rows.every((row) => row.status === 'meets-recommended'))
  assert.match(video.notes, /not a real/i)
})

test('related groups use socket, form factor, memory, and category rules', () => {
  const cpuGroups = getRelatedGroups(part('cpu-03'), PARTS)
  const boards = cpuGroups.find((group) => group.title === 'Compatible motherboards')
  const coolers = cpuGroups.find((group) => group.title === 'Compatible CPU coolers')
  assert.ok(boards.items.length > 0)
  assert.ok(boards.items.every((board) => parsePart(board).socket === 'AM5'))
  assert.ok(boards.items.length <= 4)
  assert.ok(coolers.items.every((cooler) => parsePart(cooler).sockets.includes('AM5')))
  assert.equal(coolers.items.some((cooler) => cooler.id === 'cooler-08'), false)

  const boardGroups = getRelatedGroups(part('motherboard-08'), PARTS)
  const cases = boardGroups.find((group) => group.title === 'Cases that fit this board')
  assert.deepEqual(cases.items.map((item) => item.id).sort(), ['case-06', 'case-09'])

  const memoryGroups = getRelatedGroups(part('memory-03'), PARTS)
  const memoryBoards = memoryGroups.find((group) => group.title === 'Motherboards with matching memory support')
  assert.ok(memoryBoards.items.every((board) => parsePart(board).memoryType === 'DDR5'))
})
