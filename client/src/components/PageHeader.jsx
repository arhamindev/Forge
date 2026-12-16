import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import './PageHeader.css'

export default function PageHeader({ eyebrow, title, accent, description, breadcrumbs = [], meta, actions, compact = false }) {
  return (
    <section className={`page-header${compact ? ' page-header--compact' : ''}`}>
      <div className="page-header__inner">
        {breadcrumbs.length > 0 && (
          <nav className="page-header__breadcrumb" aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`}>
                {index > 0 && <ChevronRight size={14} aria-hidden="true" />}
                {crumb.to ? <Link to={crumb.to}>{crumb.label}</Link> : <span aria-current="page">{crumb.label}</span>}
              </span>
            ))}
          </nav>
        )}
        <div className="page-header__row">
          <div className="page-header__copy">
            {eyebrow && <p className="page-header__eyebrow"><span aria-hidden="true" />{eyebrow}</p>}
            <h1>{title}{accent && <> <span>{accent}</span></>}</h1>
            {description && <p className="page-header__description">{description}</p>}
            {actions && <div className="page-header__actions">{actions}</div>}
          </div>
          {meta && <div className="page-header__meta">{meta}</div>}
        </div>
      </div>
    </section>
  )
}
