import { Routes, Route, Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import heroImage from './assets/forge-hero.webp'
import UseCaseSlider from './components/UseCaseSlider.jsx'
import ReadyMadeBuilds from './components/ReadyMadeBuilds.jsx'
import HowItWorks from './components/HowItWorks.jsx'
import TrustSection from './components/TrustSection.jsx'
import CustomerConfidence from './components/CustomerConfidence.jsx'
import SiteHeader from './components/SiteHeader.jsx'
import ComponentsPage from './components/ComponentsPage.jsx'
import './App.css'

export default function App() {
  return <><SiteHeader /><Routes><Route path="/products" element={<ComponentsPage />} /><Route path="/" element={<HomePage />} /><Route path="*" element={<HomePage />} /></Routes></>
}

function HomePage() {
  return <>      <main className="home-hero" aria-labelledby="hero-title">
        <div className="home-hero__content">
          <p className="home-hero__eyebrow"><span aria-hidden="true" />PCs, made personal</p>
          <h1 className="home-hero__title" id="hero-title">
            A better PC starts with <span>what you need.</span>
          </h1>
          <p className="home-hero__description">
            Choose your parts, check compatibility, and understand the performance before you buy.
          </p>
          <div className="home-hero__actions">
            <Link className="home-hero__primary" to="/products">
              Explore components <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <Link className="home-hero__secondary" to="/builds">Browse ready-made PCs</Link>
          </div>
          <div className="home-hero__caption">
            <span className="home-hero__caption-line" aria-hidden="true" />
            Built around what matters to you
          </div>
        </div>

        <div className="home-hero__visual" aria-hidden="true">
          <div className="home-hero__glow" />
          <img src={heroImage} alt="" fetchPriority="high" />
        </div>
      </main>
      <UseCaseSlider />
      <ReadyMadeBuilds />
      <HowItWorks />
      <TrustSection />
      <CustomerConfidence />

    </>
}

