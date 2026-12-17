import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import UseCaseSlider from '../components/UseCaseSlider.jsx'
import HeroPCVisual from '../features/hero/HeroPCVisual.jsx'
import ReadyMadeBuilds from '../components/ReadyMadeBuilds.jsx'
import HowItWorks from '../components/HowItWorks.jsx'
import CustomerConfidence from '../components/CustomerConfidence.jsx'
import {
  HomeBudgetStrip,
  HomeFeatured,
  HomeGamesPreview,
  HomePaths,
} from '../components/HomeDiscover.jsx'
import { useBuild } from '../context/BuildContext.jsx'
import { usePageContext } from '../context/AgentContext.jsx'

const DESKTOP_HERO_QUERY = '(min-width: 1025px)'

function matchesDesktopHero() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(DESKTOP_HERO_QUERY).matches
    : false
}

export default function HomePage() {
  const { selectedParts, evaluation } = useBuild()
  const [showHeroVisual, setShowHeroVisual] = useState(matchesDesktopHero)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
    const media = window.matchMedia(DESKTOP_HERO_QUERY)
    const handleChange = (event) => setShowHeroVisual(event.matches)
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [])

  usePageContext({
    page: 'home',
    pageLabel: 'Home',
    buildPartCount: selectedParts.length,
    buildTotal: evaluation.total,
    buildComplete: evaluation.complete,
    suggestions: [
      'What can I build with a $1,200 budget?',
      'Help me choose a graphics card',
      'Review my current build',
      'Explain which compatibility checks FORGE runs',
    ],
  })

  return (
    <div className="home-page">
      <section className="home-hero" aria-labelledby="hero-title">
        <div className="home-hero__content">
          <p className="home-hero__eyebrow"><span aria-hidden="true" />PCs, made personal</p>
          <h1 className="home-hero__title" id="hero-title">
            A better PC starts with <span>what you need.</span>
          </h1>
          <p className="home-hero__description">
            Pick compatible parts, compare budget plans, and see what your build can handle, with clear rules and a guide that explains the tradeoffs.
          </p>
          <div className="home-hero__actions">
            <Link className="home-hero__primary" to="/builder">
              Start your build <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <Link className="home-hero__secondary" to="/products">Explore components</Link>
            <Link className="home-hero__secondary" to="/budget">Plan by budget</Link>
          </div>
        </div>
        {showHeroVisual && (
          <div className="home-hero__visual" aria-hidden="true">
            <HeroPCVisual />
          </div>
        )}
      </section>

      <HomePaths />
      <HomeFeatured />
      <UseCaseSlider />
      <HomeBudgetStrip />
      <ReadyMadeBuilds />
      <HomeGamesPreview />
      <HowItWorks />
      <CustomerConfidence />
    </div>
  )
}
