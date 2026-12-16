import { Link } from 'react-router-dom'
import { ArrowRight, Compass } from 'lucide-react'
import './NotFoundPage.css'

export default function NotFoundPage({
  title = 'This page took a wrong turn.',
  message = 'The page you are looking for does not exist in FORGE, or it may have moved.',
}) {
  return (
    <section className="not-found">
      <div className="not-found__inner">
        <span className="not-found__code">404</span>
        <p className="eyebrow"><Compass size={14} aria-hidden="true" /> Off the build sheet</p>
        <h1>{title}</h1>
        <p>{message}</p>
        <div className="not-found__actions">
          <Link className="btn btn--primary" to="/">Back to home <ArrowRight size={16} aria-hidden="true" /></Link>
          <Link className="btn btn--secondary" to="/products">Browse components</Link>
          <Link className="btn btn--ghost" to="/builder">Open PC Builder</Link>
        </div>
      </div>
    </section>
  )
}
