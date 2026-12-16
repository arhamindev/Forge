import { useRef } from 'react'
import fallbackDesktop from '../../assets/images/hero-pc-fallback.webp'
import fallbackTall from '../../assets/images/hero-pc-fallback-tall.webp'
import fallbackMobile from '../../assets/images/hero-pc-fallback-mobile.webp'
import { HeroLabels } from './HeroLabels.jsx'
import './HeroPCVisual.css'

export default function HeroPCVisual() {
  const labelRefs = useRef({})

  return (
    <div className="hero-pc">
      <picture>
        <source media="(max-width: 680px)" srcSet={fallbackMobile} type="image/webp" />
        <source media="(max-width: 1100px)" srcSet={fallbackTall} type="image/webp" />
        <img
          className="hero-pc__fallback"
          src={fallbackDesktop}
          alt=""
          draggable="false"
          decoding="async"
          fetchPriority="high"
        />
      </picture>
      <div className="hero-pc__floor" aria-hidden="true" />
      <HeroLabels labelRefs={labelRefs} />
    </div>
  )
}
