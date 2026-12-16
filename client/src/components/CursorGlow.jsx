import { useEffect, useRef } from 'react'
import './CursorGlow.css'

const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)'

export default function CursorGlow() {
  const dotRef = useRef(null)
  const ambientRef = useRef(null)

  useEffect(() => {
    const media = window.matchMedia(FINE_POINTER_QUERY)
    const root = document.documentElement
    let active = false
    let rafId = 0
    let pointerX = -200
    let pointerY = -200

    const setVisible = (visible) => {
      dotRef.current?.classList.toggle('is-visible', visible)
      ambientRef.current?.classList.toggle('is-visible', visible)
    }

    const render = () => {
      rafId = 0
      const transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`
      if (dotRef.current) dotRef.current.style.transform = `${transform} translate(-50%, -50%)`
      if (ambientRef.current) ambientRef.current.style.transform = transform
    }

    const handleMove = (event) => {
      if (!active) return
      pointerX = event.clientX
      pointerY = event.clientY
      if (!dotRef.current?.classList.contains('is-visible')) setVisible(true)
      if (!rafId) rafId = window.requestAnimationFrame(render)
    }

    const handleHide = () => setVisible(false)

    const enable = () => {
      active = true
      root.classList.add('has-custom-cursor')
      window.addEventListener('pointermove', handleMove, { passive: true })
      window.addEventListener('blur', handleHide)
      root.addEventListener('pointerleave', handleHide)
    }

    const disable = () => {
      active = false
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
      root.classList.remove('has-custom-cursor')
      setVisible(false)
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('blur', handleHide)
      root.removeEventListener('pointerleave', handleHide)
    }

    const syncPreference = () => {
      if (media.matches) enable()
      else disable()
    }

    syncPreference()
    media.addEventListener('change', syncPreference)
    return () => {
      media.removeEventListener('change', syncPreference)
      if (active) disable()
    }
  }, [])

  return (
    <>
      <div ref={ambientRef} className="cursor-ambient" aria-hidden="true" />
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  )
}
