import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, ChevronDown, Globe2, X } from 'lucide-react'
import forgeLogo from '../assets/forge-logo.webp'

const countries = ['Pakistan', 'United States', 'United Kingdom', 'Canada', 'United Arab Emirates', 'Australia']
const links = [
  { label: 'Components', href: '/products' },
  { label: 'Ready-made PCs', href: '/builds' },
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'Account', href: '/account' },
]

export default function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false)
  const [isCountryPickerOpen, setIsCountryPickerOpen] = useState(false)
  const [selectedCountry, setSelectedCountry] = useState('')
  const closeMenu = () => setIsOpen(false)

  return (
    <>
      <header className="site-header">
        <Link className="site-brand" to="/" aria-label="FORGE home" onClick={closeMenu}>
          <span className="site-brand__mark" aria-hidden="true"><img src={forgeLogo} alt="" /></span>
          <span className="site-brand__wordmark">FORGE<span className="site-brand__dot">.</span></span>
        </Link>
        <button className="site-country-trigger" type="button" onClick={() => setIsCountryPickerOpen(true)} aria-label={selectedCountry ? `Selected country: ${selectedCountry}. Change country` : 'Choose a country'}>
          <Globe2 size={16} aria-hidden="true" />
          <span className="site-country-trigger__label">{selectedCountry || 'Choose country'}</span>
          <ChevronDown className="site-country-trigger__chevron" size={14} aria-hidden="true" />
        </button>
        <button className={`menu-orb${isOpen ? ' menu-orb--open' : ''}`} type="button" aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={isOpen} onClick={() => setIsOpen((open) => !open)}>
          <img className="menu-orb__logo" src={forgeLogo} alt="" />
        </button>
        <div className={`iris-menu${isOpen ? ' iris-menu--open' : ''}`} aria-hidden={!isOpen}>
          <nav className="iris-menu__content" aria-label="Main navigation">
            <div className="iris-menu__topline">
              <span className="iris-menu__eyebrow">Explore FORGE</span>
              <button className="iris-menu__close" type="button" onClick={closeMenu} aria-label="Close navigation menu" tabIndex={isOpen ? 0 : -1}><X size={19} aria-hidden="true" /></button>
            </div>
            <ul className="iris-menu__links">
              {links.map((link, index) => <li key={link.href} style={{ '--link-index': index }}><Link to={link.href} onClick={closeMenu} tabIndex={isOpen ? 0 : -1}><span className="iris-menu__number">0{index + 1}</span><span>{link.label}</span><span className="iris-menu__arrow" aria-hidden="true"><ArrowUpRight size={22} /></span></Link></li>)}
            </ul>
            <span className="iris-menu__footer">Build with clarity.</span>
          </nav>
        </div>
      </header>
      {isCountryPickerOpen && <div className="country-picker-backdrop"><section className="country-picker" role="dialog" aria-modal="true" aria-labelledby="country-picker-title">
        <div className="country-picker__heading"><span className="country-picker__eyebrow">Your region</span><button className="country-picker__close" type="button" onClick={() => setIsCountryPickerOpen(false)} aria-label="Close country selection"><X size={18} aria-hidden="true" /></button></div>
        <h1 id="country-picker-title" className="country-picker__title">Choose your country</h1><p className="country-picker__description">Select a country to set your region.</p>
        <div className="country-picker__options">{countries.map((country) => <button className={`country-picker__option${selectedCountry === country ? ' country-picker__option--selected' : ''}`} type="button" key={country} onClick={() => { setSelectedCountry(country); setIsCountryPickerOpen(false) }}><Globe2 size={17} aria-hidden="true" /><span>{country}</span></button>)}</div>
      </section></div>}
    </>
  )
}
