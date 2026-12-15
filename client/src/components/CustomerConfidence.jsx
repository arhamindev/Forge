import { ArrowUpRight, BookOpen, Info } from 'lucide-react'
import { Link } from 'react-router-dom'
import './CustomerConfidence.css'

export default function CustomerConfidence() {
  return (
    <section className="customer-confidence" aria-labelledby="customer-confidence-title">
      <div className="customer-confidence__inner">
        <div className="customer-confidence__copy">
          <p className="customer-confidence__eyebrow">Before you build</p>
          <h2 id="customer-confidence-title">Clear information, no guesswork.</h2>
          <p className="customer-confidence__intro">
            No verified customer reviews or warranty, delivery, assembly, or support details are published here yet. The ready-made PCs above are demo configurations, not completed customer builds.
          </p>
        </div>

        <aside className="customer-confidence__panel" aria-label="Available Forge information">
          <div className="customer-confidence__panel-icon" aria-hidden="true">
            <Info size={20} strokeWidth={1.8} />
          </div>
          <div className="customer-confidence__panel-copy">
            <h3>What you can explore today</h3>
            <p>Read the planning guide or review the clearly labeled sample builds.</p>
          </div>
          <div className="customer-confidence__actions">
            <Link className="customer-confidence__primary" to="/#how-it-works">
              <BookOpen size={16} aria-hidden="true" /> How it works
            </Link>
            <Link className="customer-confidence__secondary" to="/builds">
              Sample builds <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </div>
    </section>
  )
}
