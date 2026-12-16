import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  BriefcaseBusiness,
  Check,
  Clapperboard,
  Code2,
  Film,
  Gamepad2,
  Info,
  LayoutGrid,
  Music2,
  Palette,
  Wallet,
  Wrench,
} from 'lucide-react'
import {
  RECOMMENDATION_USE_CASES,
  formatUSD,
  generateRecommendations,
} from '@shared/buildEngine.js'
import { getPartsSync, getProfilesSync } from '../services/catalog.js'
import { useCart } from '../context/CartContext.jsx'
import PartCard from './PartCard.jsx'
import './HomeDiscover.css'

const PATHS = [
  {
    icon: Wrench,
    title: 'PC Builder',
    description: 'Fill eight component slots, swap parts, and watch compatibility and estimated total update live.',
    to: '/builder',
    cta: 'Open PC Builder',
  },
  {
    icon: Wallet,
    title: 'Budget finder',
    description: 'Enter a budget and a workload to compare compatible plans with reasons for each part.',
    to: '/budget',
    cta: 'Find a plan',
  },
  {
    icon: LayoutGrid,
    title: 'Component catalog',
    description: 'Search and filter 80 fictional demo parts across eight categories, then add them to your build or cart.',
    to: '/products',
    cta: 'Browse parts',
  },
  {
    icon: Gamepad2,
    title: 'Games & software',
    description: 'Compare your saved build with illustrative planning targets for games, video, design, 3D, audio, and code.',
    to: '/games',
    cta: 'View profiles',
  },
]

const USE_CASE_ICONS = {
  gaming: Gamepad2,
  'video-editing': Film,
  'motion-graphics': Clapperboard,
  'graphic-design': Palette,
  '3d-modeling': Box,
  'audio-production': Music2,
  'software-development': Code2,
  general: BriefcaseBusiness,
}

const USE_CASE_BUDGETS = {
  gaming: 1200,
  'video-editing': 1800,
  'motion-graphics': 1600,
  'graphic-design': 1100,
  '3d-modeling': 2000,
  'audio-production': 1000,
  'software-development': 1100,
  general: 700,
}
const BUDGET_PRESETS = [750, 1000, 1200, 1800, 2500]
const FEATURED_IDS = ['cpu-03', 'gpu-04', 'memory-03', 'storage-03']
const PREVIEW_PROFILE_IDS = ['competitive-shooter', 'video-editing', 'motion-graphics']

export function HomePaths() {
  return (
    <section className="home-section home-paths" aria-labelledby="home-paths-title">
      <div className="page-container">
        <div className="home-section__head">
          <div>
            <p className="eyebrow"><span aria-hidden="true" /> Four ways in</p>
            <h2 id="home-paths-title">Where do you want to start?</h2>
          </div>
          <p className="home-section__intro">Every entry point shares the same demo catalog, compatibility rules, and saved build.</p>
        </div>
        <div className="home-paths__grid">
          {PATHS.map(({ icon: Icon, title, description, to, cta }, index) => (
            <Link className="home-path" to={to} key={to}>
              <div className="home-path__top">
                <span className="home-path__icon" aria-hidden="true"><Icon size={20} /></span>
                <span className="home-path__index" aria-hidden="true">0{index + 1}</span>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
              <span className="home-path__cta">{cta} <ArrowRight size={15} aria-hidden="true" /></span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

export function HomeFeatured() {
  const [notice, setNotice] = useState('')
  const { openDrawer } = useCart()
  const parts = getPartsSync()
  const featured = useMemo(
    () => FEATURED_IDS.map((id) => parts.find((part) => part.id === id)).filter(Boolean),
    [parts],
  )

  return (
    <section className="home-section home-featured" aria-labelledby="home-featured-title">
      <div className="page-container">
        <div className="home-section__head">
          <div>
            <p className="eyebrow"><span aria-hidden="true" /> Hardware discovery</p>
            <h2 id="home-featured-title">Featured demo components</h2>
          </div>
          <div className="home-section__aside">
            <p className="home-section__intro">A sample across processors, graphics, memory, and storage. Every part is fictional demo data.</p>
            <Link className="home-section__link" to="/products">Browse all 80 parts <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
        </div>

        <div className="home-featured__grid">
          {featured.map((product) => (
            <PartCard key={product.id} product={product} onAction={setNotice} />
          ))}
        </div>
        {notice && (
          <div className="home-featured__notice" role="status">
            <Check size={15} aria-hidden="true" />
            <span>{notice}</span>
            {/cart/i.test(notice) ? (
              <button type="button" className="home-featured__notice-link" onClick={openDrawer}>View cart</button>
            ) : (
              <Link to="/builder">Open Builder</Link>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

export function HomeBudgetStrip() {
  const minimumBudget = useMemo(
    () => generateRecommendations(getPartsSync(), { budget: 0, useCase: 'gaming' }).minimumBudget,
    [],
  )

  return (
    <section className="home-budget" aria-labelledby="home-budget-title">
      <div className="page-container">
        <div className="home-budget__panel panel">
          <div className="home-budget__copy">
            <p className="eyebrow"><span aria-hidden="true" /> Budget discovery</p>
            <h2 id="home-budget-title">Set a budget. Pick a workload.</h2>
            <p>
              FORGE starts from the cheapest compatible core, then allocates your budget by workload priorities and explains every pick.
              Compare value, balanced, and future-room plans where your budget allows.
            </p>
            <div className="home-budget__presets" role="group" aria-label="Popular starting budgets">
              {BUDGET_PRESETS.map((budget) => (
                <Link key={budget} to={`/budget?budget=${budget}`}>{formatUSD(budget)}</Link>
              ))}
            </div>
            {minimumBudget && (
              <p className="home-budget__hint">Complete compatible demo plans start at about {formatUSD(minimumBudget)}.</p>
            )}
            <Link className="btn btn--primary btn--sm" to="/budget">
              Open Budget finder <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="home-budget__uses">
            {RECOMMENDATION_USE_CASES.map((item) => {
              const Icon = USE_CASE_ICONS[item.id] ?? Wallet
              const budget = USE_CASE_BUDGETS[item.id] ?? 1200
              return (
                <Link key={item.id} className="home-budget__use" to={`/budget?budget=${budget}&use=${item.id}`}>
                  <span className="home-budget__use-icon" aria-hidden="true"><Icon size={18} /></span>
                  <span>
                    <strong>{item.label}</strong>
                    <small>{formatUSD(budget)} example plan</small>
                  </span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

export function HomeGamesPreview() {
  const profiles = getProfilesSync()
  const previews = useMemo(
    () => PREVIEW_PROFILE_IDS.map((id) => profiles.find((profile) => profile.id === id)).filter(Boolean),
    [profiles],
  )

  return (
    <section className="home-section home-games" aria-labelledby="home-games-title">
      <div className="page-container">
        <div className="home-section__head">
          <div>
            <p className="eyebrow"><span aria-hidden="true" /> Games &amp; software</p>
            <h2 id="home-games-title">Check targets before you commit.</h2>
          </div>
          <div className="home-section__aside">
            <p className="home-section__intro">Compare minimum and recommended planning targets with your saved build&rsquo;s demo metrics.</p>
            <Link className="home-section__link" to="/games">Explore all profiles <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
        </div>

        <div className="home-games__grid">
          {previews.map((profile) => (
            <Link className="home-game" to={`/games/${profile.id}`} key={profile.id}>
              <div className="home-game__tags">
                <span className={`tag${profile.kind === 'Game' ? ' tag--accent' : ''}`}>{profile.kind}</span>
                <span className="tag">{profile.genre}</span>
              </div>
              <h3>{profile.name}</h3>
              <p>{profile.summary}</p>
              <dl>
                <div>
                  <dt>Recommended targets</dt>
                  <dd>{profile.recommended.cpuCores}+ cores · {profile.recommended.gpuVramGB} GB VRAM · {profile.recommended.ramGB} GB RAM · {profile.recommended.storageGB} GB storage</dd>
                </div>
                <div>
                  <dt>Planning budget</dt>
                  <dd>{formatUSD(profile.planningBudget)}</dd>
                </div>
              </dl>
              <span className="home-game__cta">View targets &amp; plan <ArrowRight size={15} aria-hidden="true" /></span>
            </Link>
          ))}
        </div>
        <p className="home-games__note">
          <Info size={14} aria-hidden="true" />
          Profiles are illustrative planning targets created for this demo, not verified publisher system requirements.
        </p>
      </div>
    </section>
  )
}
