import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import forgeLogo from '../assets/images/forge-logo.webp'
import './Footer.css'

const COPYRIGHT_YEAR = new Date().getFullYear()

const columns = [
  {
    title: 'Plan',
    links: [
      { label: 'Component catalog', to: '/products' },
      { label: 'PC Builder', to: '/builder' },
      { label: 'Budget finder', to: '/budget' },
      { label: 'Games & software', to: '/games' },
    ],
  },
  {
    title: 'Explore',
    links: [
      { label: 'Sample builds', to: '/builds' },
      { label: 'How it works', to: '/#how-it-works' },
      { label: 'Why FORGE', to: '/#why-forge' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <Link className="site-footer__brand-link" to="/" aria-label="FORGE home">
            <span className="site-footer__mark" aria-hidden="true"><img src={forgeLogo} alt="" /></span>
            <span className="site-footer__wordmark">FORGE<span>.</span></span>
          </Link>
          <p>Configure. Optimize. Build. A clear, compatibility-aware way to plan your next PC.</p>
          <span className="site-footer__status"><span aria-hidden="true" /> Demo catalog · Planning tool</span>
        </div>

        <div className="site-footer__columns">
          {columns.map((column) => (
            <nav className="site-footer__column" key={column.title} aria-label={`${column.title} links`}>
              <h2>{column.title}</h2>
              <ul>
                {column.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to}>{link.label}<ArrowUpRight size={13} aria-hidden="true" /></Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="site-footer__bottom">
        <div className="site-footer__bottom-inner">
          <p>© {COPYRIGHT_YEAR} FORGE. All product names, specifications, and prices in the demo catalog are fictional.</p>
          <p>Compatibility checks cover only the attributes listed in the demo data. Always verify real hardware before buying.</p>
        </div>
      </div>
    </footer>
  )
}
