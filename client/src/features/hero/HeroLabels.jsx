import { useEffect, useRef } from 'react'
import { HERO_LABELS, getHeroLabelOffsets } from './heroConfig.js'

const STATIC_ANCHORS = {
  desktop: {
    gpu: { x: 0.5692, y: 0.5387 },
    cpu: { x: 0.5133, y: 0.2977 },
    ram: { x: 0.5417, y: 0.318 },
    cooling: { x: 0.6725, y: 0.3593 },
  },
  tall: {
    gpu: { x: 0.5891, y: 0.5332 },
    cpu: { x: 0.5147, y: 0.3577 },
    ram: { x: 0.5527, y: 0.3742 },
    cooling: { x: 0.7249, y: 0.4052 },
  },
  mobile: {
    gpu: { x: 0.5599, y: 0.5427 },
    cpu: { x: 0.5093, y: 0.2235 },
    ram: { x: 0.5347, y: 0.2457 },
    cooling: { x: 0.6548, y: 0.2974 },
  },
}

const STATIC_ASPECTS = {
  desktop: 1410 / 1394,
  tall: 688 / 1260,
  mobile: 531 / 351,
}

function getStaticProfile() {
  if (window.innerWidth <= 680) return 'mobile'
  if (window.innerWidth <= 1100) return 'tall'
  return 'desktop'
}

export function HeroLabels({ labelRefs, staticMode }) {
  const containerRef = useRef(null)

  useEffect(() => {
    if (!staticMode) return undefined
    const container = containerRef.current
    if (!container) return undefined

    const place = () => {
      const rect = container.getBoundingClientRect()
      const width = rect.width
      const height = rect.height
      if (!width || !height) return
      const offsets = getHeroLabelOffsets(width, height)
      const marginX = width < 480 ? 74 : 80
      const marginY = height < 360 ? 18 : 24
      const profile = getStaticProfile()
      const imageAspect = STATIC_ASPECTS[profile]
      let drawWidth = width
      let drawHeight = width / imageAspect
      if (drawHeight > height) {
        drawHeight = height
        drawWidth = height * imageAspect
      }
      const originX = (width - drawWidth) / 2
      const originY = (height - drawHeight) / 2
      for (const { key } of HERO_LABELS) {
        const entry = labelRefs.current[key]
        const anchor = STATIC_ANCHORS[profile][key]
        if (!entry?.label || !anchor) continue
        const ax = originX + anchor.x * drawWidth
        const ay = originY + anchor.y * drawHeight
        const offset = offsets[key]
        const lx = Math.min(width - marginX, Math.max(marginX, ax + offset.x))
        const ly = Math.min(height - marginY, Math.max(marginY, ay + offset.y))
        entry.label.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0) translate(-50%, -50%)`
        if (entry.line) {
          entry.line.setAttribute('x1', ax.toFixed(1))
          entry.line.setAttribute('y1', ay.toFixed(1))
          entry.line.setAttribute('x2', lx.toFixed(1))
          entry.line.setAttribute('y2', ly.toFixed(1))
        }
        if (entry.dot) {
          entry.dot.setAttribute('cx', ax.toFixed(1))
          entry.dot.setAttribute('cy', ay.toFixed(1))
        }
      }
    }

    place()
    const observer = new ResizeObserver(place)
    observer.observe(container)
    window.addEventListener('resize', place)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', place)
    }
  }, [staticMode, labelRefs])

  const bind = (key, field) => (element) => {
    if (!labelRefs.current[key]) labelRefs.current[key] = {}
    labelRefs.current[key][field] = element
  }

  return (
    <div className="hero-pc__annotations" ref={containerRef} aria-hidden="true">
      <svg className="hero-pc__lines" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="heroPcLineGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7b90ff" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#b08cff" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        {HERO_LABELS.map(({ key }) => (
          <g key={key} className={`hero-pc__anchor hero-pc__anchor--${key}`}>
            <line
              ref={bind(key, 'line')}
              stroke="url(#heroPcLineGradient)"
              strokeWidth="1"
              strokeLinecap="round"
            />
            <circle
              ref={bind(key, 'dot')}
              r="2.2"
              fill="#c6d2ff"
              stroke="rgba(143, 157, 255, 0.3)"
              strokeWidth="4"
            />
          </g>
        ))}
      </svg>
      {HERO_LABELS.map((label) => (
        <div
          key={label.key}
          ref={bind(label.key, 'label')}
          className={`hero-pc-label hero-pc-label--${label.key}`}
          style={{ transform: 'translate3d(-999px, -999px, 0)' }}
        >
          <span className="hero-pc-label__tag">{label.tag}</span>
          <span className="hero-pc-label__detail">{label.detail}</span>
        </div>
      ))}
    </div>
  )
}
