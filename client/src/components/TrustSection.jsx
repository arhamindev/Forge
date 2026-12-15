import { ArrowUpRight, Compass, Eye, PanelsTopLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import './TrustSection.css'

const benefits = [
  {
    title: 'Start with what matters to you',
    description: 'Explore six common PC goals, each with a short note on the kind of performance to prioritize.',
    detail: 'Helpful starting points, not benchmark promises.',
    icon: Compass,
  },
  {
    title: 'See example builds up front',
    description: 'Compare the Everyday and Creator examples by intended use, summary, and clearly marked demo price.',
    detail: 'A simple way to see how a build can be presented.',
    icon: PanelsTopLeft,
  },
  {
    title: 'Know what’s illustrative',
    description: 'Sample configurations and demo prices are labeled, so they’re not mistaken for live product quotes.',
    detail: 'Clear context while you explore.',
    icon: Eye,
  },
]

export default function TrustSection() {
  return (
    <section className="trust-section" aria-labelledby="trust-section-title">
      <div className="trust-section__inner">
        <header className="trust-section__heading">
          <p className="trust-section__eyebrow">Why Forge</p>
          <h2 className="trust-section__title" id="trust-section-title">Why build with Forge?</h2>
          <p className="trust-section__intro">
            Explore PC choices with clear context at every step.
          </p>
        </header>

        <div className="trust-section__grid">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon
            return (
              <article className="trust-card" key={benefit.title}>
                <div className="trust-card__topline">
                  <span className="trust-card__icon" aria-hidden="true"><Icon size={21} strokeWidth={1.8} /></span>
                  <span className="trust-card__number">0{index + 1}</span>
                </div>
                <h3>{benefit.title}</h3>
                <p>{benefit.description}</p>
                <span className="trust-card__detail">{benefit.detail}</span>
              </article>
            )
          })}
        </div>

        <div className="trust-section__cta-row">
          <p>Want to see the current examples?</p>
          <Link className="trust-section__cta" to="/builds">
            Explore sample builds <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
