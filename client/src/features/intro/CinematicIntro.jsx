import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import forgeLogo from '../../assets/images/forge-logo.webp'
import IntroHeroContent from './IntroHeroContent.jsx'
import { buildCollapseTimeline, buildPreCtaTimeline, createIntroDirector } from './IntroTimeline.js'
import { detectQuality, LOGO_TIMINGS, supportsWebGL } from './introConfig.js'
import { markIntroCompleted } from './IntroStateManager.js'
import './CinematicIntro.css'

const IntroScene = lazy(() => import('./IntroScene.jsx'))

class StageLoadBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    this.props.onError?.(error)
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

function prefersReducedMotion() {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export default function CinematicIntro({ onEnter }) {
  const quality = useMemo(() => detectQuality(), [])
  const director = useMemo(() => createIntroDirector(), [])
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion)
  const [webglOk] = useState(supportsWebGL)
  const [stageFailed, setStageFailed] = useState(false)
  const [assetsReady, setAssetsReady] = useState(false)
  const [ctaEnabled, setCtaEnabled] = useState(false)
  const [transitioning, setTransitioning] = useState(false)

  const rootRef = useRef(null)
  const logoRef = useRef(null)
  const heroRef = useRef(null)
  const titleRef = useRef(null)
  const supportRef = useRef(null)
  const ctaRef = useRef(null)
  const blackoutRef = useRef(null)
  const logoInTlRef = useRef(null)
  const preTlRef = useRef(null)
  const collapseTlRef = useRef(null)
  const exitTweenRef = useRef(null)
  const transitionStartedRef = useRef(false)
  const finishedRef = useRef(false)
  const mountedAtRef = useRef(0)

  const staticMode = reducedMotion || !webglOk || stageFailed

  const finishEnter = useCallback(() => {
    if (finishedRef.current) return
    finishedRef.current = true
    onEnter?.()
  }, [onEnter])

  useEffect(() => {
    const root = document.documentElement
    root.classList.add('intro-lock')
    return () => root.classList.remove('intro-lock')
  }, [])

  useEffect(() => {
    mountedAtRef.current = performance.now()
  }, [])

  useEffect(() => {
    const frame = requestAnimationFrame(() => rootRef.current?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handleChange = (event) => setReducedMotion(event.matches)
    query.addEventListener?.('change', handleChange)
    return () => query.removeEventListener?.('change', handleChange)
  }, [])

  useEffect(() => {
    return () => {
      logoInTlRef.current?.kill()
      preTlRef.current?.kill()
      collapseTlRef.current?.kill()
      exitTweenRef.current?.kill()
    }
  }, [])

  useEffect(() => {
    if (staticMode) return undefined
    const logo = logoRef.current
    if (!logo) return undefined
    const timeline = gsap.timeline()
    timeline.fromTo(
      logo,
      { autoAlpha: 0, scale: 0.86, filter: 'blur(14px)' },
      { autoAlpha: 1, scale: 1, filter: 'blur(0px)', duration: LOGO_TIMINGS.inDuration, ease: 'power2.out' },
      LOGO_TIMINGS.in,
    )
    logoInTlRef.current = timeline
    return () => {
      timeline.kill()
      if (logoInTlRef.current === timeline) logoInTlRef.current = null
    }
  }, [staticMode])

  const handleStageReady = useCallback(() => {
    setAssetsReady(true)
  }, [])

  const handleStageError = useCallback(() => {
    setStageFailed(true)
    if (transitionStartedRef.current) finishEnter()
  }, [finishEnter])

  useEffect(() => {
    if (staticMode || assetsReady || stageFailed) return undefined
    const timer = window.setTimeout(() => {
      handleStageError()
    }, 22000)
    return () => window.clearTimeout(timer)
  }, [staticMode, assetsReady, stageFailed, handleStageError])

  useEffect(() => {
    if (staticMode || !assetsReady) return undefined
    let cancelled = false
    let timer = null
    const startTimeline = () => {
      if (cancelled) return
      logoInTlRef.current?.kill()
      logoInTlRef.current = null
      const timeline = buildPreCtaTimeline({
        director,
        refs: { logoRef, heroRef, titleRef, supportRef, ctaRef },
        onAwaiting: () => setCtaEnabled(true),
      })
      preTlRef.current = timeline
    }
    const elapsed = (performance.now() - mountedAtRef.current) / 1000
    const logoRevealEnd = LOGO_TIMINGS.in + LOGO_TIMINGS.inDuration
    const waitMs = Math.max(0, (logoRevealEnd - elapsed) * 1000)
    if (waitMs > 0) timer = window.setTimeout(startTimeline, waitMs)
    else startTimeline()
    return () => {
      cancelled = true
      if (timer) window.clearTimeout(timer)
      if (preTlRef.current) {
        preTlRef.current.kill()
        preTlRef.current = null
      }
    }
  }, [staticMode, assetsReady, director])

  useEffect(() => {
    if (!staticMode) return
    preTlRef.current?.kill()
    preTlRef.current = null
    const nodes = [
      logoRef.current,
      heroRef.current,
      titleRef.current,
      supportRef.current,
      ctaRef.current,
      ...(titleRef.current ? Array.from(titleRef.current.querySelectorAll('.intro-title-line')) : []),
    ].filter(Boolean)
    if (nodes.length > 0) gsap.set(nodes, { clearProps: 'all' })
    if (transitionStartedRef.current) finishEnter()
  }, [staticMode, finishEnter])

  const handleExplore = useCallback(() => {
    if (transitionStartedRef.current) return
    if (!staticMode && !ctaEnabled) return
    transitionStartedRef.current = true
    markIntroCompleted()
    setTransitioning(true)
    setCtaEnabled(false)

    if (staticMode) {
      const node = rootRef.current
      if (!node) {
        finishEnter()
        return
      }
      const tween = gsap.to(node, {
        autoAlpha: 0,
        duration: reducedMotion ? 0.01 : 0.38,
        ease: 'power2.inOut',
        onComplete: finishEnter,
      })
      exitTweenRef.current = tween
      return
    }

    const timeline = buildCollapseTimeline({
      director,
      refs: { heroRef, titleRef, supportRef, ctaRef, blackoutRef },
      onComplete: finishEnter,
    })
    collapseTlRef.current = timeline
  }, [staticMode, ctaEnabled, reducedMotion, director, finishEnter])

  const rootClassName = `intro-root${staticMode ? ' is-static' : ''}${transitioning ? ' is-transitioning' : ''}`
  const ctaDisabled = transitioning || (!staticMode && !ctaEnabled)

  return (
    <main
      className={rootClassName}
      ref={rootRef}
      aria-label="FORGE introduction"
      tabIndex={-1}
    >
      {!staticMode && (
        <div className="intro-stage" aria-hidden="true">
          <StageLoadBoundary onError={handleStageError}>
            <Suspense fallback={null}>
              <IntroScene
                director={director}
                quality={quality}
                onReady={handleStageReady}
                onError={handleStageError}
              />
            </Suspense>
          </StageLoadBoundary>
        </div>
      )}

      <div className="intro-vignette" aria-hidden="true" />

      <div className="intro-logo-wrap" aria-hidden="true">
        <div className="intro-logo" ref={logoRef}>
          <span className="intro-logo__glow" />
          <img className="intro-logo__mark" src={forgeLogo} alt="" draggable="false" />
          <span className="intro-logo__word">FORGE<span>.</span></span>
        </div>
      </div>

      <IntroHeroContent
        heroRef={heroRef}
        titleRef={titleRef}
        supportRef={supportRef}
        ctaRef={ctaRef}
        disabled={ctaDisabled}
        onExplore={handleExplore}
      />

      <div className="intro-blackout" ref={blackoutRef} aria-hidden="true" />
    </main>
  )
}
