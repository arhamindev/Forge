import { useMemo } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatUSD, generateRecommendations } from '@shared/buildEngine.js'
import { getPartsSync } from '../services/catalog.js'
import { SAMPLE_SCENARIOS } from '../lib/sampleScenarios.js'
import everydayBuildVisual from '../assets/images/use-everyday.webp'
import creatorBuildVisual from '../assets/images/use-gaming.webp'
import './ReadyMadeBuilds.css'

const FEATURED_SCENARIOS = SAMPLE_SCENARIOS.filter((scenario) => scenario.cardTitle)

const VISUALS = {
  everyday: {
    image: everydayBuildVisual,
    alt: 'Everyday computer workspace with a laptop and monitor',
  },
  gaming: {
    image: creatorBuildVisual,
    alt: 'Desktop PC and gaming setup with vivid purple lighting',
  },
}

export default function ReadyMadeBuilds() {
  const cards = useMemo(() => {
    const parts = getPartsSync()
    return FEATURED_SCENARIOS.map((scenario) => {
      const result = generateRecommendations(parts, { budget: scenario.budget, useCase: scenario.useCase })
      const build = result.builds.find((item) => item.strategyId === 'balanced') ?? result.builds[0] ?? null
      return { scenario, build }
    }).filter((card) => card.build)
  }, [])

  return (
    <section className="ready-builds" aria-labelledby="ready-builds-title">
      <div className="ready-builds__inner">
        <div className="ready-builds__heading">
          <div>
            <p className="ready-builds__eyebrow">Ready when you are</p>
            <h2 className="ready-builds__title" id="ready-builds-title">Built to get you started</h2>
            <p className="ready-builds__intro">
              Explore complete configurations generated from the catalog, then load one into the Builder and make it yours.
            </p>
          </div>
          <Link className="ready-builds__all" to="/builds">
            View all builds <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>

        <div className="ready-builds__grid">
          {cards.map(({ scenario, build }) => {
            const visual = VISUALS[scenario.imageKey] ?? VISUALS.everyday
            return (
              <article className="ready-build-card" key={scenario.id}>
                <div className="ready-build-card__image-wrap">
                  <img
                    className="ready-build-card__image"
                    src={visual.image}
                    alt={visual.alt}
                    loading="lazy"
                  />
                  <span className="ready-build-card__use">{scenario.use}</span>
                </div>
                <div className="ready-build-card__content">
                  <div className="ready-build-card__title-row">
                    <h3>{scenario.cardTitle}</h3>
                    <div className="ready-build-card__price">
                      <span>Estimated total</span>
                      <strong>{formatUSD(build.total)}</strong>
                    </div>
                  </div>
                  <p className="ready-build-card__summary">{scenario.summary}</p>
                  <Link className="ready-build-card__button" to={`/builds#${scenario.id}`}>
                    View sample build <ArrowUpRight size={17} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
