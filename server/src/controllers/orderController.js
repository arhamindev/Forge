import { randomBytes, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { HttpError, readJsonBody, sendJson } from '../middleware/http.js'
import { publicUser, validateDelivery } from '../services/authService.js'
import { requireUser } from './authController.js'
import { BUILD_SLOTS, checkBuild, getSlotForPart, parsePrice } from '../../../shared/buildEngine.js'

const CATALOG_PATH = fileURLToPath(new URL('../../../client/src/data/parts.json', import.meta.url))
const MAX_LINES = 40
const MAX_QTY = 10
const PAYMENT_METHODS = ['pay_on_delivery']

let catalogCache = null
function loadCatalog() {
  if (!catalogCache) {
    const parsed = JSON.parse(readFileSync(CATALOG_PATH, 'utf8'))
    const parts = Array.isArray(parsed) ? parsed : parsed?.parts ?? []
    catalogCache = new Map(parts.map((part) => [part.id, part]))
  }
  return catalogCache
}

function textOr(value, fallback, maxLength) {
  const text = typeof value === 'string' ? value.trim() : ''
  return text ? text.slice(0, maxLength) : fallback
}

function resolvePartLine(raw, catalog) {
  const part = catalog.get(raw?.partId)
  if (!part) throw new HttpError(400, 'invalid_cart', 'One of the items in your cart is no longer in the catalog. Remove it and try again.')
  const qty = Number(raw?.qty)
  if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) {
    throw new HttpError(400, 'invalid_cart', `Quantities must be whole numbers between 1 and ${MAX_QTY}.`)
  }
  const unitPrice = parsePrice(part.price)
  return {
    kind: 'part',
    partId: part.id,
    name: part.name,
    category: part.category,
    specs: part.specs,
    unitPrice,
    qty,
    total: unitPrice * qty,
  }
}

function resolveBuildLine(raw, catalog) {
  if (!Array.isArray(raw?.partIds) || raw.partIds.length !== BUILD_SLOTS.length) {
    throw new HttpError(400, 'invalid_build', 'A complete PC build in your cart is missing parts. Return to the PC Builder, fix it, and add it again.')
  }
  const selected = {}
  for (const partId of raw.partIds) {
    const part = catalog.get(partId)
    if (!part) throw new HttpError(400, 'invalid_build', 'A part in one of your PC builds is no longer in the catalog. Return to the PC Builder and add the build again.')
    selected[getSlotForPart(part)] = part
  }
  const result = checkBuild(selected)
  if (!result.complete || !result.compatible) {
    throw new HttpError(400, 'invalid_build', 'A complete PC build in your cart has missing or incompatible parts. Return to the PC Builder, fix it, and add it again.')
  }
  const parts = BUILD_SLOTS.map((slot) => {
    const part = selected[slot.key]
    return { id: part.id, name: part.name, category: part.category, price: parsePrice(part.price) }
  })
  return {
    kind: 'build',
    name: textOr(raw?.name, 'Complete PC build', 120),
    useCaseLabel: textOr(raw?.useCaseLabel, 'Custom', 60),
    strategyName: textOr(raw?.strategyName, 'Balanced', 60),
    parts,
    qty: 1,
    total: parts.reduce((sum, part) => sum + part.price, 0),
  }
}

function resolveItems(rawItems, catalog) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new HttpError(400, 'empty_cart', 'Your cart is empty. Add a component or a complete build before checking out.')
  }
  if (rawItems.length > MAX_LINES) {
    throw new HttpError(400, 'invalid_cart', 'Your cart has too many separate lines for one order.')
  }
  const items = rawItems.map((raw) => {
    if (raw?.kind === 'build') return resolveBuildLine(raw, catalog)
    if (raw?.kind === 'part') return resolvePartLine(raw, catalog)
    throw new HttpError(400, 'invalid_cart', 'Your cart contains an unrecognized item. Remove it and try again.')
  })
  const itemCount = items.reduce((sum, item) => sum + (item.kind === 'build' ? 1 : item.qty), 0)
  const subtotal = items.reduce((sum, item) => sum + item.total, 0)
  return { items, itemCount, subtotal }
}

function createOrderRef() {
  return `FRG-${randomBytes(4).toString('hex').toUpperCase()}`
}

export function publicOrder(order) {
  return {
    id: order.id,
    ref: order.ref,
    items: order.items,
    itemCount: order.itemCount,
    subtotal: order.subtotal,
    delivery: order.delivery,
    paymentMethod: order.paymentMethod,
    status: order.status,
    createdAt: order.createdAt,
  }
}

export async function handleCreateOrder(req, res, { store }) {
  const { user } = requireUser(req, store)
  const body = await readJsonBody(req)
  const paymentMethod = body?.paymentMethod === undefined ? 'pay_on_delivery' : body.paymentMethod
  if (!PAYMENT_METHODS.includes(paymentMethod)) {
    throw new HttpError(400, 'invalid_payment_method', 'Choose an available payment method.')
  }
  const delivery = validateDelivery(body?.delivery)
  const { items, itemCount, subtotal } = resolveItems(body?.items, loadCatalog())

  const order = {
    id: randomUUID(),
    ref: createOrderRef(),
    userId: user.id,
    items,
    itemCount,
    subtotal,
    delivery,
    paymentMethod,
    status: 'recorded',
    createdAt: new Date().toISOString(),
  }
  store.createOrder(order)

  // Gift orders keep their own delivery snapshot; the saved account address changes only on explicit opt-in.
  let accountUser = user
  if (body?.saveToProfile === true) {
    accountUser = store.updateUser(user.id, {
      fullName: delivery.recipientName,
      phone: delivery.phone,
      country: delivery.country,
      city: delivery.city,
      areaCode: delivery.areaCode,
      address: delivery.address,
    })
  }

  sendJson(res, 201, { order: publicOrder(order), user: publicUser(accountUser) })
}

export async function handleListOrders(req, res, { store }) {
  const { user } = requireUser(req, store)
  const orders = store
    .listOrdersByUser(user.id)
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map(publicOrder)
  sendJson(res, 200, { orders })
}
