import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { BUILD_SLOTS, categoryToSlot, checkBuild, getSlotForPart } from '@shared/buildEngine.js'
import { getPartsSync } from '../services/catalog.js'

const STORAGE_KEY = 'forge.build.v1'
const BuildContext = createContext(null)

const partsById = new Map(getPartsSync().map((part) => [part.id, part]))

function normalizeSelected(input) {
  const result = {}
  if (!input || typeof input !== 'object') return result
  for (const [slotKey, value] of Object.entries(input)) {
    const part = typeof value === 'string' ? partsById.get(value) : value
    if (!part) continue
    const slot = getSlotForPart(part)
    if (slot && slot === slotKey) result[slot] = part
  }
  return result
}

function readStoredBuild() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return normalizeSelected(parsed)
  } catch {
    return {}
  }
}

export function BuildProvider({ children }) {
  const [selected, setSelected] = useState(readStoredBuild)

  useEffect(() => {
    try {
      const ids = Object.fromEntries(Object.entries(selected).map(([slot, part]) => [slot, part.id]))
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
    } catch {
      // Local storage can be unavailable in private or restricted browser contexts.
    }
  }, [selected])

  const setSlot = useCallback((slotKey, part) => {
    if (!part) {
      setSelected((current) => {
        const next = { ...current }
        delete next[slotKey]
        return next
      })
      return
    }
    const slot = getSlotForPart(part)
    if (!slot) return
    setSelected((current) => ({ ...current, [slot]: part }))
  }, [])

  const addPart = useCallback((part) => {
    const slot = getSlotForPart(part)
    if (!slot) return null
    setSelected((current) => ({ ...current, [slot]: part }))
    return slot
  }, [])

  const removeSlot = useCallback((slotKey) => {
    setSelected((current) => {
      const next = { ...current }
      delete next[slotKey]
      return next
    })
  }, [])

  const clearBuild = useCallback(() => setSelected({}), [])

  const loadBuild = useCallback((input) => {
    setSelected(normalizeSelected(input))
  }, [])

  const loadFromArray = useCallback((parts = []) => {
    const next = {}
    for (const part of parts) {
      const slot = getSlotForPart(part)
      if (slot) next[slot] = part
    }
    setSelected(next)
  }, [])

  const selectedParts = useMemo(
    () => BUILD_SLOTS.map((slot) => selected[slot.key]).filter(Boolean),
    [selected],
  )

  const evaluation = useMemo(() => checkBuild(selected), [selected])

  const value = useMemo(() => ({
    selected,
    selectedParts,
    evaluation,
    setSlot,
    addPart,
    removeSlot,
    clearBuild,
    loadBuild,
    loadFromArray,
    isSelected: (partId) => selectedParts.some((part) => part.id === partId),
  }), [selected, selectedParts, evaluation, setSlot, addPart, removeSlot, clearBuild, loadBuild, loadFromArray])

  return <BuildContext.Provider value={value}>{children}</BuildContext.Provider>
}

export function useBuild() {
  const context = useContext(BuildContext)
  if (!context) throw new Error('useBuild must be used inside BuildProvider')
  return context
}

export { categoryToSlot }
