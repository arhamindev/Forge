import { ArrowUpRight, CheckCircle2, ClipboardList, Cpu, Gauge, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import './HowItWorks.css'

const steps = [
  {
    title: 'Choose your goal',
    description: 'Start from a workload in the Budget finder, a game or software profile, or jump straight into the PC Builder.',
    icon: Target,
    note: 'Gaming, video editing, motion graphics, graphic design, 3D modeling, audio production, software development, and everyday use are supported.',
  },
  {
    title: 'Pick your components',
    description: 'Browse eight component categories with search, filters, and sorting, then add parts to your build or cart, or load a complete plan.',
    icon: Cpu,
    note: '80 parts across processors, graphics, motherboards, memory, storage, power supplies, cases, and coolers.',
  },
  {
    title: 'Check compatibility',
    description: 'FORGE checks CPU and motherboard sockets, cooler mounting, case form factor support, memory generation, and radiator warnings as you build.',
    icon: CheckCircle2,
    note: 'Checks cover socket, mounting, form factor, memory generation, and radiator clearance. GPU length, cooler height, and power draw are not calculated.',
  },
  {
    title: 'Understand fit',
    description: 'Compare your build’s estimated scores against game and software planning targets by minimum and recommended tier.',
    icon: Gauge,
    note: 'Suitability is an estimate from spec-based scores, not benchmark or frame-rate data.',
  },
  {
    title: 'Review and iterate',
    description: 'See your estimated total, save your build in this browser, compare budget strategies, and load plans back into the Builder.',
    icon: ClipboardList,
    note: 'Builds auto-save locally in your browser.',
  },
]

export default function HowItWorks() {
  return (
    <section className="how-it-works" id="how-it-works" aria-labelledby="how-it-works-title">
      <div className="how-it-works__inner">
        <header className="how-it-works__heading">
          <p className="how-it-works__eyebrow">Your first build, made clearer</p>
          <h2 className="how-it-works__title" id="how-it-works-title">How it works</h2>
          <p className="how-it-works__intro">
            A simple guide to planning a PC, one decision at a time.
          </p>
        </header>

        <p className="how-it-works__status">
          <span aria-hidden="true" /> The PC Builder, Budget finder, and compatibility checks all run on the same FORGE catalog and build rules.
        </p>

        <ol className="how-steps">
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <li className="how-step" key={step.title}>
                <div className="how-step__marker" aria-hidden="true">
                  <span>{String(index + 1).padStart(2, '0')}</span>
                </div>
                <div className="how-step__card">
                  <span className="how-step__icon" aria-hidden="true"><Icon size={20} strokeWidth={1.8} /></span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                  <span className="how-step__note">{step.note}</span>
                </div>
              </li>
            )
          })}
        </ol>

        <div className="how-it-works__cta-row">
          <div>
            <h3>Ready to start building?</h3>
            <p>Open the PC Builder to pick parts, or ask the FORGE Agent in the corner for help.</p>
          </div>
          <Link className="how-it-works__cta" to="/builder">
            Open PC Builder <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
