import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import gamingImage from '../assets/use-gaming.webp'
import designImage from '../assets/use-design.webp'
import videoEditingImage from '../assets/use-video-editing.webp'
import streamingImage from '../assets/use-streaming.webp'
import modelingImage from '../assets/use-3d-modeling.webp'
import everydayImage from '../assets/use-everyday.webp'
import './UseCaseSlider.css'

const useCases = [
  {
    title: 'Gaming',
    description: 'High frame rates, fast response, and room for the games ahead.',
    performance: 'Powerful GPU · High refresh',
    image: gamingImage,
    alt: 'A vivid gaming setup with a monitor and RGB-lit PC',
  },
  {
    title: 'Graphic Design',
    description: 'Accurate color and smooth creative apps for every detail.',
    performance: 'Color-accurate · Responsive',
    image: designImage,
    alt: 'Colorful design work displayed on a creative workspace',
  },
  {
    title: 'Video Editing',
    description: 'Fast timelines and exports, even with high-resolution footage.',
    performance: 'Many cores · Fast storage',
    image: videoEditingImage,
    alt: 'Video editing timeline and preview on a desktop monitor',
  },
  {
    title: 'YouTube & Streaming',
    description: 'Play, record, and stream together without dropping a beat.',
    performance: 'Strong CPU · Clear capture',
    image: streamingImage,
    alt: 'A streaming desk with microphone, camera, and lighting',
  },
  {
    title: '3D Modeling',
    description: 'Plenty of memory and graphics power for complex scenes.',
    performance: 'GPU acceleration · More RAM',
    image: modelingImage,
    alt: 'A detailed three-dimensional digital model on screen',
  },
  {
    title: 'Everyday Use',
    description: 'Quiet, reliable speed for work, study, and everything else.',
    performance: 'Efficient · Dependable',
    image: everydayImage,
    alt: 'A clean everyday work desk with a computer',
  },
]

export default function UseCaseSlider() {
  const viewportRef = useRef(null)
  const trackRef = useRef(null)
  const touchStartRef = useRef(null)
  const [geometry, setGeometry] = useState({ width: 0, cardWidth: 0, groupWidth: 0, gap: 20, duration: 90000 })

  const measure = useCallback(() => {
    const element = viewportRef.current
    if (!element) return
    const width = element.clientWidth
    const count = width <= 560 ? 1 : width <= 900 ? 2 : 3
    const gap = width <= 560 ? 14 : 20
    const cardWidth = (width - gap * (count - 1)) / count
    const groupWidth = cardWidth * useCases.length + gap * (useCases.length - 1)
    const duration = (groupWidth / 28) * 1000
    setGeometry((current) => (
      current.width === width && current.gap === gap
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

  function handleKeyDown(event) {
    if (event.key === 'ArrowRight') shiftByCard(1, event)
    if (event.key === 'ArrowLeft') shiftByCard(-1, event)
  }

  function shiftByCard(direction, event) {
    if (event) event.preventDefault()
    const animation = trackRef.current?.getAnimations()[0]
    if (!animation || !geometry.duration) return
    const cardStep = geometry.cardWidth + geometry.gap
    animation.currentTime = Number(animation.currentTime || 0) + direction * (cardStep / 28) * 1000
  }

  function handleTouchStart(event) {
    touchStartRef.current = event.touches[0].clientX
  }

  function handleTouchEnd(event) {
    if (touchStartRef.current == null) return
    const distance = event.changedTouches[0].clientX - touchStartRef.current
    if (Math.abs(distance) > 45) shiftByCard(distance < 0 ? 1 : -1)
    touchStartRef.current = null
  }

  return (
    <section className="use-cases" aria-labelledby="use-cases-title">
      <div className="use-cases__inner">
        <div className="use-cases__heading-row">
          <div>
            <p className="use-cases__eyebrow">Start with what matters</p>
            <h2 className="use-cases__title" id="use-cases-title">What are you building for?</h2>
            <p className="use-cases__intro">Choose your focus. We’ll help you find the right balance of performance.</p>
          </div>
        </div>

        <div
          className="use-cases__viewport"
          ref={viewportRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="PC use cases"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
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
                    <Link className="use-case__link" to="/builds" tabIndex={isDuplicate ? -1 : 0} aria-label={`${item.title}: ${item.description} Browse ready-made builds`}>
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

      </div>
    </section>
  )
}
