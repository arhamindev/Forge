import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  CircleAlert,
  Gamepad2,
  Info,
  MonitorPlay,
  TriangleAlert,
} from 'lucide-react'
import {
  RECOMMENDATION_USE_CASES,
  evaluateSuitability,
  formatUSD,
  generateRecommendations,
} from '@shared/buildEngine.js'
import { getPartsSync, getProfilesSync } from '../services/catalog.js'
import { useBuild } from '../context/BuildContext.jsx'
import { usePageContext } from '../context/AgentContext.jsx'
import PageHeader from '../components/PageHeader.jsx'
import BuildRecommendationCard from '../components/BuildRecommendationCard.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import './GameDetailPage.css'

const FIT_LABELS = {
  'meets-recommended': 'Meets recommended targets',
  'meets-minimum': 'Meets minimum targets',
  'below-minimum': 'Below minimum targets',
  incomplete: 'Build incomplete',
  'no-build': 'No build to compare yet',
}

const ROW_STATUS = {
  'meets-recommended': { label: 'Meets recommended', tone: 'ok' },
  'meets-minimum': { label: 'Meets minimum', tone: 'warn' },
  'below-minimum': { label: 'Below minimum', tone: 'error' },
  missing: { label: 'Not in build', tone: 'neutral' },
}

function formatValue(row, value) {
  if (!value) return 'N/A'
  return `${value} ${row.unit}`
}

export default function GameDetailPage() {
  const { profileId } = useParams()
  const navigate = useNavigate()
  const profiles = getProfilesSync()
  const profile = useMemo(() => profiles.find((item) => item.id === profileId), [profiles, profileId])
  const { selected, selectedParts, evaluation, loadFromArray } = useBuild()
  const [pendingPlan, setPendingPlan] = useState(null)

  const suitability = useMemo(() => evaluateSuitability(selected, profile), [selected, profile])
  const plans = useMemo(() => {
    if (!profile) return []
    return generateRecommendations(getPartsSync(), { budget: profile.planningBudget, useCase: profile.useCase }).builds
  }, [profile])
  const recommendedPlan = useMemo(
    () => plans.find((plan) => plan.strategyId === 'balanced') ?? plans[0] ?? null,
    [plans],
  )

  usePageContext({
    page: 'game-detail',
    pageLabel: profile ? profile.name : 'Profile not found',
    profileId: profile?.id ?? null,
    profileName: profile?.name ?? null,
    kind: profile?.kind ?? null,
    planningBudget: profile?.planningBudget ?? null,
    useCase: profile?.useCase ?? null,
    suitabilityOverall: suitability.overall,
    suitabilityRows: suitability.rows.map((row) => ({
      label: row.label,
      buildValue: row.buildValue,
      minimum: row.minimum,
      recommended: row.recommended,
      status: row.status,
    })),
    suggestions: profile
      ? [
        suitability.overall === 'meets-recommended' ? 'Is my build good for this profile?' : 'What should I upgrade for this profile?',
        `What can I build for ${formatUSD(profile.planningBudget)}?`,
        'Explain compatibility warnings',
      ]
      : [],
  })

  if (!profile) {
    return <NotFoundPage title="That profile was not found" message="The game or software profile you opened does not exist in the demo dataset." />
  }

  const KindIcon = profile.kind === 'Game' ? Gamepad2 : MonitorPlay
  const useCaseMeta = RECOMMENDATION_USE_CASES.find((item) => item.id === profile.useCase)
  const otherProfiles = profiles.filter((item) => item.id !== profile.id && item.kind === profile.kind).slice(0, 3)

  function loadSelectedPlan(build) {
    loadFromArray(build.slotItems.map((item) => item.part))
    setPendingPlan(null)
    navigate('/builder')
  }

  function handleLoadPlan(build) {
    if (selectedParts.length > 0) {
      setPendingPlan(build)
      return
    }
    loadSelectedPlan(build)
  }

  return (
    <>
      <PageHeader
        compact
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Games & software', to: '/games' },
          { label: profile.name },
        ]}
        eyebrow={`${profile.kind} · ${profile.genre}`}
        title={profile.name}
        description={profile.summary}
        actions={(
          <>
            <Link className="btn btn--primary btn--sm" to={`/budget?budget=${profile.planningBudget}&use=${profile.useCase}`}>
              See {formatUSD(profile.planningBudget)} plans <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link className="btn btn--secondary btn--sm" to="/builder">
              Open my build
            </Link>
          </>
        )}
        meta={(
          <>
            <strong><KindIcon size={14} aria-hidden="true" /> Planning budget: {formatUSD(profile.planningBudget)}</strong>
            Suggested use case: {useCaseMeta?.label ?? profile.useCase}
          </>
        )}
      />

      <section className="page-section game-detail-page">
        <div className="page-container">
          <div className="notice notice--warning game-detail__disclaimer">
            <Info size={17} aria-hidden="true" />
            <p>
              <strong>Illustrative profile, not a verified requirement list.</strong> {profile.notes}
            </p>
          </div>

          <div className="game-detail-layout">
            <div className="game-detail-main">
              <section className="panel game-detail__section" aria-labelledby="targets-heading">
                <div className="game-detail__section-head">
                  <div>
                    <p className="eyebrow">Illustrative planning targets</p>
                    <h2 id="targets-heading">Targets vs. your build</h2>
                    <p>
                      These numbers are demo planning targets, not official publisher specifications. Compare them with the demo metrics from your saved build.
                    </p>
                  </div>
                  <span className="tag tag--accent">Estimate only</span>
                </div>

                <div className="game-targets" role="table" aria-label={`Targets and suitability for ${profile.name}`}>
                  <div className="game-targets__row game-targets__row--head" role="row">
                    <span role="columnheader">Dimension</span>
                    <span role="columnheader">Minimum</span>
                    <span role="columnheader">Recommended</span>
                    <span role="columnheader">Your build</span>
                    <span role="columnheader">Status</span>
                  </div>
                  {suitability.rows.map((row) => {
                    const status = ROW_STATUS[row.status] ?? ROW_STATUS.missing
                    return (
                      <div className="game-targets__row" role="row" key={row.key}>
                        <span className="game-targets__label" role="cell">{row.label}</span>
                        <span role="cell">{formatValue(row, row.minimum)}</span>
                        <span role="cell">{formatValue(row, row.recommended)}</span>
                        <span role="cell" className="game-targets__build">{formatValue(row, row.buildValue)}</span>
                        <span role="cell"><span className={`game-targets__status game-targets__status--${status.tone}`}>{status.label}</span></span>
                      </div>
                    )
                  })}
                </div>
                <p className="game-detail__fine">
                  Values come from the demo specifications of your selected parts. This model does not measure real frame rates, resolution, settings, or application benchmarks.
                </p>
              </section>

              {recommendedPlan && (
                <section className="game-detail__plans" aria-labelledby="plan-heading">
                  <div className="section-heading">
                    <div>
                      <p className="eyebrow">PC recommendation</p>
                      <h2 id="plan-heading">A balanced plan for this profile</h2>
                      <p>
                        Generated from the demo catalog for a {formatUSD(profile.planningBudget)} planning budget and the
                        {' '}{useCaseMeta?.label ?? profile.useCase} use case. Treat it as one starting point, not a verified benchmark build.
                      </p>
                    </div>
                  </div>
                  <BuildRecommendationCard
                    build={recommendedPlan}
                    budget={profile.planningBudget}
                    onLoad={handleLoadPlan}
                    ctaLabel="Use this plan in Builder"
                  />
                </section>
              )}

              {otherProfiles.length > 0 && (
                <section className="game-detail__more" aria-labelledby="more-heading">
                  <h2 id="more-heading">More {profile.kind.toLowerCase()} profiles</h2>
                  <div className="game-detail__more-grid">
                    {otherProfiles.map((item) => (
                      <Link key={item.id} to={`/games/${item.id}`}>
                        <span>{item.genre}</span>
                        <strong>{item.name}</strong>
                        <small>{formatUSD(item.planningBudget)} planning budget</small>
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                  <Link className="link-accent game-detail__back" to="/games">
                    <ArrowLeft size={14} aria-hidden="true" /> All games &amp; software
                  </Link>
                </section>
              )}
            </div>

            <aside className="game-detail-aside">
              <section className={`fit-card fit-card--${suitability.overall} panel`} aria-label="Your build estimate">
                <p className="eyebrow">Your build · estimate</p>
                <h2>{FIT_LABELS[suitability.overall]}</h2>
                <p>{selectedParts.length > 0 ? suitability.summary : 'You have not selected any parts yet. Start a build to compare hardware with this profile.'}</p>

                <div className="fit-card__rows">
                  {suitability.rows.map((row) => {
                    const ratio = row.recommended > 0 ? Math.min(100, Math.round((row.buildValue / row.recommended) * 100)) : 0
                    const StatusIcon = row.status === 'meets-recommended'
                      ? CheckCircle2
                      : row.status === 'meets-minimum'
                        ? TriangleAlert
                        : row.status === 'below-minimum'
                          ? CircleAlert
                          : Info
                    return (
                      <div className="fit-card__row" key={row.key}>
                        <div className="fit-card__row-head">
                          <span>{row.label}</span>
                          <strong>{row.buildValue ? `${row.buildValue} / ${row.recommended} ${row.unit}` : `0 / ${row.recommended} ${row.unit}`}</strong>
                        </div>
                        <div className={`fit-card__bar fit-card__bar--${row.status}`}>
                          <span style={{ width: `${ratio}%` }} />
                        </div>
                        <small><StatusIcon size={12} aria-hidden="true" /> {ROW_STATUS[row.status]?.label ?? 'Not selected'}</small>
                      </div>
                    )
                  })}
                </div>

                <div className="fit-card__foot">
                  <Link className="btn btn--primary btn--sm" to="/builder">
                    {selectedParts.length > 0 ? 'Open PC Builder' : 'Start a build'} <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                  {selectedParts.length > 0 && (
                    <span>{selectedParts.length} parts · {formatUSD(evaluation.total)}</span>
                  )}
                </div>
                <p className="fit-card__note">
                  Suitability is calculated only from the four demo metrics above. It is an estimate, not a performance guarantee.
                </p>
              </section>
            </aside>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(pendingPlan)}
        title="Replace your current build?"
        description={pendingPlan
          ? `This replaces the ${selectedParts.length} ${selectedParts.length === 1 ? 'part' : 'parts'} in your current saved build with the “${pendingPlan.name}” suggestion for ${profile.name} (${formatUSD(pendingPlan.total)} demo total) and opens it in the PC Builder.`
          : ''}
        confirmLabel="Replace build"
        cancelLabel="Keep my build"
        onConfirm={() => { if (pendingPlan) loadSelectedPlan(pendingPlan) }}
        onCancel={() => setPendingPlan(null)}
      />
    </>
  )
}
