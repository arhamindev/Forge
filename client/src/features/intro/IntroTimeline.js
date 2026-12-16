import gsap from 'gsap'
import {
  COLLAPSE_TIMINGS,
  HARDWARE_PIECES,
  INTRO_TIMINGS,
  LOGO_TIMINGS,
} from './introConfig.js'

export function createIntroDirector() {
  return {
    elapsed: 0,
    orbitPhase: 0,
    orbitSpeed: 0.24,
    sequenceStarted: false,
    shake: 0,
    camera: { approach: 0 },
    bh: { lens: 0, horizon: 0, disk: 0, particles: 0, pull: 0, time: 0 },
    pieces: HARDWARE_PIECES.map(() => ({ entrance: 0, collapse: 0 })),
  }
}

export function resetPreCtaRuntime(director) {
  director.orbitSpeed = 0.24
  director.sequenceStarted = false
  director.shake = 0
  director.camera.approach = 0
  director.bh.lens = 0
  director.bh.horizon = 0
  director.bh.disk = 0
  director.bh.particles = 0
  director.bh.pull = 0
  director.pieces.forEach((piece) => {
    piece.entrance = 0
    piece.collapse = 0
  })
}

export function buildPreCtaTimeline({ director, refs, onAwaiting }) {
  const { logoRef, heroRef, titleRef, supportRef, ctaRef } = refs
  resetPreCtaRuntime(director)

  const logo = logoRef.current
  const hero = heroRef.current
  const support = supportRef.current
  const cta = ctaRef.current
  const lines = titleRef.current ? Array.from(titleRef.current.querySelectorAll('.intro-title-line')) : []

  gsap.set([hero, support, cta, ...lines].filter(Boolean), { autoAlpha: 0 })

  const timeline = gsap.timeline({
    defaults: { overwrite: 'auto' },
    onComplete: () => onAwaiting?.(),
  })

  if (logo) {
    timeline.to(
      logo,
      {
        autoAlpha: 0,
        scale: 1.07,
        filter: 'blur(8px)',
        duration: LOGO_TIMINGS.outDuration,
        ease: 'power2.in',
      },
      LOGO_TIMINGS.outDelay,
    )
  }

  timeline.to(
    director.camera,
    { approach: 1, duration: INTRO_TIMINGS.approachDuration, ease: 'power2.inOut' },
    INTRO_TIMINGS.approachStart,
  )
  timeline.to(
    director,
    { orbitSpeed: 1, duration: INTRO_TIMINGS.orbitRamp, ease: 'sine.inOut' },
    INTRO_TIMINGS.orbitStart,
  )

  timeline.set(director, { sequenceStarted: true }, INTRO_TIMINGS.entranceBase - 0.02)

  HARDWARE_PIECES.forEach((piece, index) => {
    const at = INTRO_TIMINGS.entranceBase + piece.entrance.delay
    timeline.to(
      director.pieces[index],
      {
        entrance: 1,
        duration: piece.entrance.duration,
        ease: piece.entrance.ease || 'power3.out',
      },
      at,
    )
    timeline.call(
      () => {
        director.shake = Math.max(director.shake, piece.entrance.shake ?? 0.6)
      },
      [],
      at,
    )
  })

  const heroAt = INTRO_TIMINGS.heroStart
  if (hero) timeline.to(hero, { autoAlpha: 1, duration: 0.01 }, heroAt)

  const titleTargets = lines.length > 0 ? lines : [titleRef.current].filter(Boolean)
  if (titleTargets.length > 0) {
    timeline.fromTo(
      titleTargets,
      { y: 38, autoAlpha: 0, filter: 'blur(10px)' },
      {
        y: 0,
        autoAlpha: 1,
        filter: 'blur(0px)',
        duration: INTRO_TIMINGS.heroItemDuration,
        ease: 'power3.out',
        stagger: INTRO_TIMINGS.heroLineGap,
      },
      heroAt,
    )
  }

  if (support) {
    timeline.fromTo(
      support,
      { y: 24, autoAlpha: 0, filter: 'blur(8px)' },
      { y: 0, autoAlpha: 1, filter: 'blur(0px)', duration: 0.85, ease: 'power3.out' },
      heroAt + INTRO_TIMINGS.heroSupportDelay,
    )
  }

  if (cta) {
    timeline.fromTo(
      cta,
      { y: 18, autoAlpha: 0, filter: 'blur(8px)', scale: 0.96 },
      { y: 0, autoAlpha: 1, filter: 'blur(0px)', scale: 1, duration: 0.8, ease: 'power3.out' },
      heroAt + INTRO_TIMINGS.heroCtaDelay,
    )
  }

  return timeline
}

export function buildCollapseTimeline({ director, refs, onComplete }) {
  const { heroRef, titleRef, supportRef, ctaRef, blackoutRef } = refs
  const hero = heroRef.current
  const support = supportRef.current
  const cta = ctaRef.current
  const blackout = blackoutRef.current
  const lines = titleRef.current ? Array.from(titleRef.current.querySelectorAll('.intro-title-line')) : []

  const timeline = gsap.timeline({
    defaults: { overwrite: 'auto' },
    onComplete: () => onComplete?.(),
  })

  timeline.to(director.bh, { lens: 1, duration: COLLAPSE_TIMINGS.lens.duration, ease: 'power2.out' }, COLLAPSE_TIMINGS.lens.at)
  timeline.to(director.bh, { horizon: 1, duration: COLLAPSE_TIMINGS.horizon.duration, ease: 'power2.inOut' }, COLLAPSE_TIMINGS.horizon.at)
  timeline.to(director.bh, { disk: 1, duration: COLLAPSE_TIMINGS.disk.duration, ease: 'power2.inOut' }, COLLAPSE_TIMINGS.disk.at)
  timeline.to(director.bh, { particles: 1, duration: COLLAPSE_TIMINGS.particles.duration, ease: 'power2.out' }, COLLAPSE_TIMINGS.particles.at)
  timeline.to(
    director,
    { orbitSpeed: 0.42, duration: COLLAPSE_TIMINGS.orbitSlowDuration, ease: 'power1.out' },
    COLLAPSE_TIMINGS.orbitSlowAt,
  )

  HARDWARE_PIECES.forEach((piece, index) => {
    timeline.to(
      director.pieces[index],
      {
        collapse: 1,
        duration: piece.collapse.duration,
        ease: piece.collapse.ease || 'power2.in',
      },
      COLLAPSE_TIMINGS.collapseBase + piece.collapse.delay,
    )
  })

  if (support) {
    timeline.to(
      support,
      { autoAlpha: 0, y: 18, scale: 0.86, filter: 'blur(10px)', duration: 0.9, ease: 'power2.in' },
      COLLAPSE_TIMINGS.supportOut,
    )
  }
  if (cta) {
    timeline.to(
      cta,
      { autoAlpha: 0, y: 10, scale: 0.72, filter: 'blur(8px)', duration: 0.8, ease: 'power2.in' },
      COLLAPSE_TIMINGS.ctaOut,
    )
  }
  if (hero) {
    timeline.to(hero, { scale: 0.62, duration: COLLAPSE_TIMINGS.heroDriftDuration, ease: 'power2.in' }, COLLAPSE_TIMINGS.heroDrift)
  }

  if (lines.length > 0) {
    timeline.to(
      lines,
      {
        autoAlpha: 0,
        y: (index) => (index === 0 ? 28 : -28),
        scale: 0.9,
        filter: 'blur(18px)',
        duration: COLLAPSE_TIMINGS.titleOutDuration,
        ease: 'power2.in',
        stagger: 0.12,
      },
      COLLAPSE_TIMINGS.titleOut,
    )
  } else if (titleRef.current) {
    timeline.to(
      titleRef.current,
      { autoAlpha: 0, filter: 'blur(18px)', duration: COLLAPSE_TIMINGS.titleOutDuration, ease: 'power2.in' },
      COLLAPSE_TIMINGS.titleOut,
    )
  }

  if (hero) {
    timeline.to(
      hero,
      { scale: 0.08, autoAlpha: 0, filter: 'blur(12px)', duration: COLLAPSE_TIMINGS.heroVanishDuration, ease: 'power3.in' },
      COLLAPSE_TIMINGS.heroVanish,
    )
  }

  timeline.to(
    director.bh,
    { pull: 1, duration: COLLAPSE_TIMINGS.pull.duration, ease: 'power3.in' },
    COLLAPSE_TIMINGS.pull.at,
  )

  if (blackout) {
    timeline.to(
      blackout,
      { opacity: 1, duration: COLLAPSE_TIMINGS.blackoutDuration, ease: 'power2.inOut' },
      COLLAPSE_TIMINGS.blackoutAt,
    )
  }

  return timeline
}
