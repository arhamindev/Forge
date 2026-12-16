import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  CircleAlert,
  Gamepad2,
  Info,
  MonitorPlay,
  Search,
  TriangleAlert,
} from 'lucide-react'
import { evaluateSuitability, formatUSD } from '@shared/buildEngine.js'
import { getProfilesSync } from '../services/catalog.js'
import { useBuild } from '../context/BuildContext.jsx'
import { usePageContext } from '../context/AgentContext.jsx'
import PageHeader from '../components/PageHeader.jsx'
import './GamesPage.css'

const FIT_LABELS = {
  'meets-recommended': 'Meets recommended targets',
  'meets-minimum': 'Meets minimum targets',
  'below-minimum': 'Below minimum targets',
  incomplete: 'Build incomplete',
  'no-build': 'No build to compare yet',
}

function FitIcon({ overall }) {
  if (overall === 'meets-recommended') return <CheckCircle2 size={15} aria-hidden="true" />
  if (overall === 'meets-minimum') return <TriangleAlert size={15} aria-hidden="true" />
  if (overall === 'below-minimum') return <CircleAlert size={15} aria-hidden="true" />
  return <Info size={15} aria-hidden="true" />
}

export default function GamesPage() {
  const profiles = getProfilesSync()
  const { selected, evaluation, selectedParts } = useBuild()
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState('All')
  const [sort, setSort] = useState('budget-asc')

  const suitabilityById = useMemo(() => {
    const map = {}
    for (const profile of profiles) map[profile.id] = evaluateSuitability(selected, profile)
    return map
  }, [profiles, selected])

  const visibleProfiles = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return profiles
      .filter((profile) => kind === 'All' || profile.kind === kind)
      .filter((profile) => !normalized || [profile.name, profile.genre, profile.kind, profile.summary]
        .some((field) => String(field).toLowerCase().includes(normalized)))
      .sort((left, right) => {
        if (sort === 'budget-desc') return right.planningBudget - left.planningBudget
        if (sort === 'name') return left.name.localeCompare(right.name)
        return left.planningBudget - right.planningBudget
      })
  }, [profiles, query, kind, sort])

  const kinds = ['All', ...Array.from(new Set(profiles.map((profile) => profile.kind)))]
  const buildReady = selectedParts.length > 0

  usePageContext({
    page: 'games',
    pageLabel: 'Games & software',
    search: query,
    kindFilter: kind,
    visibleCount: visibleProfiles.length,
    buildPartCount: selectedParts.length,
    buildMetrics: evaluation.metrics,
    buildComplete: evaluation.complete,
    suggestions: [
      buildCompleteSafe(evaluation) ? 'Which profiles does my build meet?' : 'Review my current build',
      'What games suit a $750 PC?',
      'Explain how suitability estimates work',
      'What can I build with a $1,300 budget?',
    ],
  })

  return (
    <>
      <PageHeader
        compact
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Games & software' }]}
        eyebrow="Games & software"
        title="Know what your PC can"
        accent="handle."
        description="Browse illustrative game and software profiles, compare minimum and recommended planning targets, and see how your saved build stacks up."
        meta={(
          <>
            <strong>{profiles.length} demo profiles</strong>
            Illustrative planning targets — not verified publisher requirements.
          </>
        )}
      />

      <section className="page-section games-page">
        <div className="page-container">
          <div className="notice notice--warning games-disclaimer">
            <Info size={17} aria-hidden="true" />
            <p>
              <strong>Demo profiles, not official specs.</strong> The targets below are illustrative planning guides created for this demo catalog,
              not the published system requirements of any real game or application. Suitability results are estimates from your build&apos;s demo metrics.
            </p>
          </div>

          <div className="games-toolbar panel">
            <label className="games-search">
              <Search size={16} aria-hidden="true" />
              <span className="sr-only">Search games and software</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by title, genre, or kind"
              />
            </label>
            <div className="games-kinds" role="group" aria-label="Filter by kind">
              {kinds.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`games-kind${kind === item ? ' is-active' : ''}`}
                  onClick={() => setKind(item)}
                  aria-pressed={kind === item}
                >
                  {item === 'All' ? 'All profiles' : item === 'Game' ? 'Games' : 'Software'}
                </button>
              ))}
            </div>
            <label className="games-sort">
              <span className="sr-only">Sort profiles</span>
              <select className="select" value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="budget-asc">Planning budget: low to high</option>
                <option value="budget-desc">Planning budget: high to low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </label>
          </div>

          <div className="games-toolbar__meta">
            <p>
              Showing <strong>{visibleProfiles.length}</strong> of {profiles.length} profiles
              {kind !== 'All' ? ` · ${kind}` : ''}
              {query.trim() ? ` · matching “${query.trim()}”` : ''}
            </p>
            <div className="games-build-state">
              {buildReady ? (
                <>
                  <span>Comparing against your saved build</span>
                  <span className="tag tag--accent">{formatUSD(evaluation.total)} · {selectedParts.length} parts</span>
                  <Link className="link-accent" to="/builder">Open Builder <ArrowUpRight size={13} aria-hidden="true" /></Link>
                </>
              ) : (
                <>
                  <span>No saved build yet — suitability will appear after you add parts.</span>
                  <Link className="link-accent" to="/builder">Start a build <ArrowUpRight size={13} aria-hidden="true" /></Link>
                </>
              )}
            </div>
          </div>

          {visibleProfiles.length === 0 ? (
            <div className="games-empty panel">
              <h2>No profiles match those filters</h2>
              <p>Try a different search term or switch the kind filter back to all profiles.</p>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => { setQuery(''); setKind('All') }}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="games-grid">
              {visibleProfiles.map((profile) => {
                const suitability = suitabilityById[profile.id]
                const KindIcon = profile.kind === 'Game' ? Gamepad2 : MonitorPlay
                return (
                  <article className="game-card" key={profile.id}>
                    <header className="game-card__head">
                      <div className="game-card__tags">
                        <span className={`tag${profile.kind === 'Game' ? ' tag--accent' : ''}`}>
                          <KindIcon size={12} aria-hidden="true" /> {profile.kind}
                        </span>
                        <span className="tag">{profile.genre}</span>
                      </div>
                      <span className="game-card__budget">{formatUSD(profile.planningBudget)} <small>planning budget</small></span>
                    </header>

                    <h2><Link to={`/games/${profile.id}`}>{profile.name}</Link></h2>
                    <p className="game-card__summary">{profile.summary}</p>

                    <div className="game-card__targets" aria-label={`Illustrative planning targets for ${profile.name}`}>
                      <div className="game-card__targets-head">
                        <span>Illustrative targets</span>
                        <span>Minimum</span>
                        <span>Recommended</span>
                      </div>
                      <div><span>CPU cores</span><strong>{profile.minimum.cpuCores}+</strong><strong>{profile.recommended.cpuCores}+</strong></div>
                      <div><span>GPU VRAM</span><strong>{profile.minimum.gpuVramGB} GB</strong><strong>{profile.recommended.gpuVramGB} GB</strong></div>
                      <div><span>Memory</span><strong>{profile.minimum.ramGB} GB</strong><strong>{profile.recommended.ramGB} GB</strong></div>
                      <div><span>Storage</span><strong>{profile.minimum.storageGB} GB</strong><strong>{profile.recommended.storageGB} GB</strong></div>
                    </div>

                    <div className={`game-card__fit game-card__fit--${suitability.overall}`}>
                      <p className="game-card__fit-label"><FitIcon overall={suitability.overall} /> {FIT_LABELS[suitability.overall]}</p>
                      <p className="game-card__fit-copy">
                        {buildReady ? suitability.summary : 'Add parts in the PC Builder to compare your hardware with this demo profile.'}
                      </p>
                      {!buildReady && <Link className="link-accent" to="/builder">Open PC Builder <ArrowUpRight size={13} aria-hidden="true" /></Link>}
                    </div>

                    <footer className="game-card__foot">
                      <Link className="btn btn--primary btn--sm" to={`/games/${profile.id}`}>
                        View targets &amp; plan <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                      <Link className="btn btn--ghost btn--sm" to={`/budget?budget=${profile.planningBudget}&use=${profile.useCase}`}>
                        Budget plans
                      </Link>
                    </footer>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </>
  )
}

function buildCompleteSafe(evaluation) {
  return evaluation.complete && evaluation.compatible
}
