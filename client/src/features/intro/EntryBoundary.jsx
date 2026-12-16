import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { isIntroCompleted } from './IntroStateManager.js'
import RevealCurtain from './RevealCurtain.jsx'
import './HomepageReveal.css'

const CinematicIntro = lazy(() => import('./CinematicIntro.jsx'))

const IntroEntryContext = createContext({ isRevealing: false })

export function useIntroEntryReveal() {
  return useContext(IntroEntryContext)
}

function IntroBootFallback() {
  return <div className="intro-boot" aria-hidden="true" />
}

export default function EntryBoundary() {
  const location = useLocation()
  const [completed, setCompleted] = useState(isIntroCompleted)
  const [revealing, setRevealing] = useState(false)
  const isHome = location.pathname === '/'
  const showIntro = isHome && !completed

  const handleEnter = useCallback(() => {
    setCompleted(true)
    setRevealing(true)
  }, [])

  useEffect(() => {
    if (!revealing) return undefined
    const focusTimer = window.setTimeout(() => {
      document.getElementById('main-content')?.focus({ preventScroll: true })
    }, 1150)
    const clearTimer = window.setTimeout(() => setRevealing(false), 1900)
    return () => {
      window.clearTimeout(focusTimer)
      window.clearTimeout(clearTimer)
    }
  }, [revealing])

  if (showIntro) {
    return (
      <Suspense fallback={<IntroBootFallback />}>
        <CinematicIntro onEnter={handleEnter} />
      </Suspense>
    )
  }

  return (
    <IntroEntryContext.Provider value={{ isRevealing: revealing }}>
      <Outlet />
      {revealing && <RevealCurtain />}
    </IntroEntryContext.Provider>
  )
}
