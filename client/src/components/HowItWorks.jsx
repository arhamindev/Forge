import { ArrowUpRight, CheckCircle2, ClipboardList, Cpu, Gauge, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import './HowItWorks.css'

const steps = [
  {
    title: 'Choose your goal',
    description: 'Start with what you want to do: play, create, stream, or handle everyday tasks.',
    icon: Target,
    note: 'Use the goals above for inspiration.',
  },
  {
    title: 'Pick your components',
    description: 'The CPU runs instructions, the graphics card draws visuals, memory keeps work flowing, and storage holds your files.',
    icon: Cpu,
    note: 'Learn what each part contributes.',
  },
  {
    title: 'Check compatibility',
    description: 'Compare the processor socket, motherboard size, power needs, and connectors before buying.',
    icon: CheckCircle2,
    note: 'Manual check. Automated flags are not available yet.',
  },
  {
    title: 'Understand performance',
    description: 'Match your processor, graphics, and memory to the apps and games you care about.',
    icon: Gauge,
    note: 'Guidance only. Live benchmark estimates are not available yet.',
  },
  {
    title: 'Review your build',
    description: 'Keep a list of your chosen parts and their prices so you can check the full plan before buying.',
    icon: ClipboardList,
    note: 'Manual summary. Automatic totals are not available yet.',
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
          <span aria-hidden="true" /> This is a planning guide. Forge's automated PC builder is not available yet.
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
            <h3>Ready to explore parts?</h3>
            <p>The builder is not connected yet. You can start with Forge's existing components link.</p>
          </div>
          <Link className="how-it-works__cta" to="/products">
            Start building <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
