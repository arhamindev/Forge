import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Pause, Play } from 'lucide-react'
import gamingImage from '../assets/images/use-gaming.webp'
import designImage from '../assets/images/use-design.webp'
import videoEditingImage from '../assets/images/use-video-editing.webp'
import streamingImage from '../assets/images/use-streaming.webp'
import modelingImage from '../assets/images/use-3d-modeling.webp'
import everydayImage from '../assets/images/use-everyday.webp'
import './UseCaseSlider.css'

const useCases = [
  {
    title: 'Gaming',
    description: 'High frame rates, fast response, and room for the games ahead.',
    performance: 'Powerful GPU · High refresh',
    image: gamingImage,
    alt: 'A vivid gaming setup with a monitor and RGB-lit PC',
    to: '/budget?budget=1200&use=gaming',
    cta: 'Plan a gaming PC',
  },
  {
    title: 'Graphic Design',
    description: 'Accurate color and smooth creative apps for every detail.',
    performance: 'Color-accurate · Responsive',
    image: designImage,
    alt: 'Colorful design work displayed on a creative workspace',
    to: '/budget?budget=1300&use=graphic-design',
    cta: 'Plan a design PC',
  },
  {
    title: 'Video Editing',
    description: 'Fast timelines and exports, even with high-resolution footage.',
    performance: 'Many cores · Fast storage',
    image: videoEditingImage,
    alt: 'Video editing timeline and preview on a desktop monitor',
    to: '/budget?budget=1800&use=video-editing',
    cta: 'Plan an editing PC',
  },
  {
    title: 'YouTube & Streaming',
    description: 'Play, record, and stream together without dropping a beat.',
    performance: 'Strong CPU · Clear capture',
    image: streamingImage,
    alt: 'A streaming desk with microphone, camera, and lighting',
    to: '/budget?budget=1400&use=video-editing',
    cta: 'Plan a streaming PC',
  },
  {
    title: '3D Modeling',
    description: 'Plenty of memory and graphics power for complex scenes.',
    performance: 'GPU acceleration · More RAM',
    image: modelingImage,
    alt: 'A detailed three-dimensional digital model on screen',
    to: '/budget?budget=2000&use=3d-modeling',
    cta: 'Plan a 3D workstation',
  },
  {
    title: 'Everyday Use',
    description: 'Quiet, reliable speed for work, study, and everything else.',
    performance: 'Efficient · Dependable',
    image: everydayImage,
    alt: 'A clean everyday work desk with a computer',
    to: '/budget?budget=700&use=general',
    cta: 'Plan an everyday PC',
  },
]

const MARQUEE_SPEED = 28
const AUTOPLAY_RESUME_DELAY = 4500
const MOBILE_QUERY = '(max-width: 900px)'
const MOBILE_GAP = 12

function matchesQuery(query) {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(query).matches
    : false
}

function slideIndexFromTime(time, geometry) {
  if (!geometry.cardWidth || !geometry.groupWidth || !geometry.duration) return 0
  const progress = (((time % geometry.duration) + geometry.duration) % geometry.duration) / geometry.duration
  const offset = progress * geometry.groupWidth
  const step = geometry.cardWidth + geometry.gap
  return Math.min(useCases.length - 1, Math.max(0, Math.round(offset / step)))
}

export default function UseCaseSlider() {
  const viewportRef = useRef(null)
  const trackRef = useRef(null)
  const touchStartRef = useRef(null)
  const suspendTimerRef = useRef(null)
  const [isMobile, setIsMobile] = useState(() => matchesQuery(MOBILE_QUERY))
  const [geometry, setGeometry] = useState({ width: 0, cardWidth: 0, groupWidth: 0, gap: 20, duration: 90000 })
  const [activeIndex, setActiveIndex] = useState(0)
  const [userPaused, setUserPaused] = useState(false)
  const [autoSuspended, setAutoSuspended] = useState(false)
  const [touchActive, setTouchActive] = useState(false)

  const measure = useCallback(() => {
    const element = viewportRef.current
    if (!element) return
    const width = element.clientWidth
    const mobile = matchesQuery(MOBILE_QUERY)
    let cardWidth
    let gap

    if (mobile) {
      const styles = window.getComputedStyle(element)
      const padding = (parseFloat(styles.paddingLeft) || 0) + (parseFloat(styles.paddingRight) || 0)
      const available = Math.max(0, width - padding)
      gap = MOBILE_GAP
      cardWidth = Math.min(260, Math.max(196, Math.round(available * 0.76)))
    } else {
      const count = 3
      gap = 20
      cardWidth = (width - gap * (count - 1)) / count
    }

    const groupWidth = cardWidth * useCases.length + gap * (useCases.length - 1)
    const duration = (groupWidth / MARQUEE_SPEED) * 1000
    setGeometry((current) => (
      current.width === width && current.gap === gap && current.cardWidth === cardWidth
        ? current
        : { width, cardWidth, groupWidth, gap, duration }
    ))
  }, [])

  useEffect(() => {
    measure()
    const observer = new ResizeObserver(measure)
    if (viewportRef.current) observer.observe(viewportRef.current)
    return () => observer.disconnect()
  }, [measure])

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
    const media = window.matchMedia(MOBILE_QUERY)
    const handleChange = (event) => setIsMobile(event.matches)
    setIsMobile(media.matches)
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [])

  useEffect(() => {
    if (!isMobile) return
    const viewport = viewportRef.current
    if (viewport) viewport.scrollTo({ left: 0 })
    setActiveIndex(0)
    setTouchActive(false)
    setAutoSuspended(false)
    window.clearTimeout(suspendTimerRef.current)
  }, [isMobile])

  useEffect(() => () => window.clearTimeout(suspendTimerRef.current), [])

  const getAnimation = useCallback(() => {
    const animations = trackRef.current?.getAnimations?.() ?? []
    return animations.find((entry) => entry.animationName === 'use-cases-marquee') ?? animations[0] ?? null
  }, [])

  useEffect(() => {
    if (isMobile || !geometry.cardWidth || userPaused || touchActive || autoSuspended) return undefined
    const id = window.setInterval(() => {
      const animation = getAnimation()
      if (!animation) return
      const time = Number(animation.currentTime || 0)
      if (!Number.isFinite(time)) return
      const next = slideIndexFromTime(time, geometry)
      setActiveIndex((prev) => (prev === next ? prev : next))
    }, 300)
    return () => window.clearInterval(id)
  }, [isMobile, geometry, userPaused, touchActive, autoSuspended, getAnimation])

  const suspendAutoplay = useCallback(() => {
    setAutoSuspended(true)
    window.clearTimeout(suspendTimerRef.current)
    suspendTimerRef.current = window.setTimeout(() => {
      setAutoSuspended(false)
      suspendTimerRef.current = null
    }, AUTOPLAY_RESUME_DELAY)
  }, [])

  const scrollToPosition = useCallback((left) => {
    const viewport = viewportRef.current
    if (!viewport) return
    const reduceMotion = matchesQuery('(prefers-reduced-motion: reduce)')
    viewport.scrollTo({ left, behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [])

  const shiftByCard = useCallback((direction, event) => {
    if (event) event.preventDefault()
    const step = geometry.cardWidth + geometry.gap
    if (!step) return
    const animation = isMobile ? null : getAnimation()
    if (animation && geometry.duration) {
      const stepMs = (step / MARQUEE_SPEED) * 1000
      const current = Number(animation.currentTime || 0)
      const nextTime = (((current + direction * stepMs) % geometry.duration) + geometry.duration) % geometry.duration
      animation.currentTime = nextTime
      setActiveIndex(slideIndexFromTime(nextTime, geometry))
    } else {
      const viewport = viewportRef.current
      if (!viewport) return
      const reduceMotion = matchesQuery('(prefers-reduced-motion: reduce)')
      viewport.scrollBy({ left: direction * step, behavior: reduceMotion ? 'auto' : 'smooth' })
    }
    suspendAutoplay()
  }, [geometry, getAnimation, isMobile, suspendAutoplay])

  const goToSlide = useCallback((index) => {
    const step = geometry.cardWidth + geometry.gap
    if (!step) return
    const animation = isMobile ? null : getAnimation()
    if (animation && geometry.duration) {
      animation.currentTime = (index * step / MARQUEE_SPEED) * 1000
      setActiveIndex(index)
    } else {
      scrollToPosition(index * step)
      setActiveIndex(index)
    }
    suspendAutoplay()
  }, [geometry, getAnimation, isMobile, scrollToPosition, suspendAutoplay])

  function handleToggleAutoplay() {
    if (userPaused) {
      setUserPaused(false)
      setAutoSuspended(false)
      window.clearTimeout(suspendTimerRef.current)
    } else {
      setUserPaused(true)
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowRight') shiftByCard(1, event)
    if (event.key === 'ArrowLeft') shiftByCard(-1, event)
  }

  function handleTouchStart(event) {
    if (isMobile) return
    const touch = event.touches[0]
    touchStartRef.current = { x: touch.clientX, y: touch.clientY }
    setTouchActive(true)
    window.clearTimeout(suspendTimerRef.current)
  }

  function handleTouchEnd(event) {
    if (isMobile) return
    const start = touchStartRef.current
    touchStartRef.current = null
    setTouchActive(false)
    suspendAutoplay()
    if (!start) return
    const touch = event.changedTouches[0]
    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) shiftByCard(dx < 0 ? 1 : -1)
  }

  function handleTouchCancel() {
    if (isMobile) return
    touchStartRef.current = null
    setTouchActive(false)
    suspendAutoplay()
  }

  function handleScroll() {
    const animation = isMobile ? null : getAnimation()
    if (animation) return
    const viewport = viewportRef.current
    const step = geometry.cardWidth + geometry.gap
    if (!viewport || !step) return
    const index = Math.min(useCases.length - 1, Math.max(0, Math.round(viewport.scrollLeft / step)))
    setActiveIndex((prev) => (prev === index ? prev : index))
  }

  const isPaused = userPaused || touchActive || autoSuspended

  return (
    <section className="use-cases" aria-labelledby="use-cases-title">
      <div className="use-cases__inner">
        <div className="use-cases__heading-row">
          <div>
            <p className="use-cases__eyebrow">Start with what matters</p>
            <h2 className="use-cases__title" id="use-cases-title">What are you building for?</h2>
            <p className="use-cases__intro">Choose your focus and jump into an interactive budget plan for that workload.</p>
          </div>
        </div>

        <div
          className={`use-cases__viewport${isPaused ? ' is-paused' : ''}`}
          ref={viewportRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="PC use cases"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchCancel}
          onScroll={handleScroll}
          style={{
            '--carousel-width': `${geometry.width}px`,
            '--card-width': `${geometry.cardWidth}px`,
            '--group-width': `${geometry.groupWidth}px`,
            '--marquee-gap': `${geometry.gap}px`,
            '--marquee-duration': `${geometry.duration}ms`,
          }}
        >
          <div className="use-cases__track" ref={trackRef}>
            {[false, true].map((isDuplicate) => (
              <div className="use-cases__group" key={isDuplicate ? 'duplicate' : 'primary'} aria-hidden={isDuplicate}>
                {useCases.map((item, itemIndex) => (
                  <article className="use-case" key={item.title} role="group" aria-roledescription="slide" aria-label={`${item.title}, ${itemIndex + 1} of ${useCases.length}`}>
                    <Link className="use-case__link" to={item.to} tabIndex={isDuplicate ? -1 : 0} aria-label={`${item.title}: ${item.description} ${item.cta}`}>
                      <div className="use-case__image-wrap">
                        <img className="use-case__image" src={item.image} alt={item.alt} loading="lazy" />
                        <span className="use-case__number">0{itemIndex + 1}</span>
                        <span className="use-case__image-arrow" aria-hidden="true"><ArrowUpRight size={19} /></span>
                      </div>
                      <div className="use-case__body">
                        <h3>{item.title}</h3>
                        <p>{item.description}</p>
                        <span className="use-case__performance">{item.performance}</span>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="use-cases__controls">
          <div className="use-cases__dots" role="group" aria-label="Slide navigation">
            {useCases.map((item, index) => (
              <button
                key={item.title}
                type="button"
                className={`use-case-dot${index === activeIndex ? ' is-active' : ''}`}
                onClick={() => goToSlide(index)}
                aria-label={`Show ${item.title} slide`}
                aria-current={index === activeIndex ? 'true' : undefined}
              />
            ))}
          </div>
          {!isMobile && (
            <button
              type="button"
              className="use-cases__toggle"
              onClick={handleToggleAutoplay}
              aria-label={userPaused ? 'Resume automatic slide rotation' : 'Pause automatic slide rotation'}
            >
              {userPaused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
              <span>{userPaused ? 'Play' : 'Pause'}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
