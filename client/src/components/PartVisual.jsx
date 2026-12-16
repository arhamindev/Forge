import { CircuitBoard } from 'lucide-react'
import { metaForCategoryName } from '../lib/catalogMeta.js'
import './PartVisual.css'

export default function PartVisual({ product, size = 'md' }) {
  const meta = metaForCategoryName(product.category)
  const Icon = meta?.Icon ?? CircuitBoard
  return (
    <div
      className={`parts-art parts-art--${size}`}
      role="img"
      aria-label={`Illustrative placeholder artwork for ${product.name}; product photo not supplied`}
    >
      <span className="parts-art__ring" aria-hidden="true" />
      <span className="parts-art__chip" aria-hidden="true"><Icon size={42} strokeWidth={1.25} /></span>
      <span className="parts-art__label" aria-hidden="true">FORGE / {String(product.category).toUpperCase()}</span>
      <span className="parts-art__trace parts-art__trace--one" aria-hidden="true" />
      <span className="parts-art__trace parts-art__trace--two" aria-hidden="true" />
    </div>
  )
}
