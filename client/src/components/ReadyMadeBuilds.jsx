import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import prebuilts from '../data/prebuilts.json'
import everydayBuildVisual from '../assets/use-everyday.webp'
import creatorBuildVisual from '../assets/use-gaming.webp'
import './ReadyMadeBuilds.css'

export default function ReadyMadeBuilds() {
  return (
    <section className="ready-builds" aria-labelledby="ready-builds-title">
      <div className="ready-builds__inner">
        <div className="ready-builds__heading">
          <div>
            <p className="ready-builds__eyebrow">Ready when you are</p>
            <h2 className="ready-builds__title" id="ready-builds-title">Built to get you started</h2>
            <p className="ready-builds__intro">
              Choose a complete PC and skip picking every component one by one.
            </p>
          </div>
          <Link className="ready-builds__all" to="/builds">
            View all builds <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>

        <div className="ready-builds__grid">
          {prebuilts.slice(0, 4).map((build) => {
            const isCreatorBuild = build.id === 'creator'
            const image = isCreatorBuild ? creatorBuildVisual : everydayBuildVisual
            const imageAlt = isCreatorBuild
              ? 'Desktop PC and gaming setup with vivid purple lighting'
              : 'Everyday computer workspace with a laptop and monitor'

            return (
            <article className="ready-build-card" key={build.id}>
              <div className="ready-build-card__image-wrap">
                <img
                  className="ready-build-card__image"
                  src={image}
                  alt={imageAlt}
                  loading="lazy"
                />
                <span className="ready-build-card__use">{build.use}</span>
              </div>
              <div className="ready-build-card__content">
                <div className="ready-build-card__title-row">
                  <h3>{build.name}</h3>
                  <div className="ready-build-card__price">
                    <span>Demo price</span>
                    <strong>{build.price}</strong>
                  </div>
                </div>
                <p className="ready-build-card__summary">{build.summary}</p>
                <Link className="ready-build-card__button" to="/builds">
                  View build <ArrowUpRight size={17} aria-hidden="true" />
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
