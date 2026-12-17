import fallbackDesktop from '../../assets/images/hero-pc-fallback.webp'
import './HeroPCVisual.css'

export default function HeroPCVisual() {
  return (
    <div className="hero-pc">
      <img
        className="hero-pc__image"
        src={fallbackDesktop}
        alt=""
        draggable="false"
        decoding="async"
        fetchPriority="high"
      />
      <div className="hero-pc__floor" aria-hidden="true" />
    </div>
  )
}
