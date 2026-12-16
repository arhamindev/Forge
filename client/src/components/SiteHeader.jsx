import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Globe2, ShoppingCart, X } from 'lucide-react'
import forgeLogo from '../assets/images/forge-logo.webp'
import { useCart } from '../context/CartContext.jsx'

const countries = ['Pakistan', 'United States', 'United Kingdom', 'Canada', 'United Arab Emirates', 'Australia']
const COUNTRY_KEY = 'forge.country.v1'

const menuLinks = [
  { label: 'Components', to: '/products' },
  { label: 'PC Builder', to: '/builder' },
  { label: 'Budget finder', to: '/budget' },
  { label: 'Games & software', to: '/games' },
  { label: 'Sample builds', to: '/builds' },
  { label: 'How it works', to: '/#how-it-works' },
]

function readStoredCountry() {
  try {
    return window.localStorage.getItem(COUNTRY_KEY) || ''
  } catch {
    return ''
  }
}

export default function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false)
  const [isCountryPickerOpen, setIsCountryPickerOpen] = useState(false)
  const [selectedCountry, setSelectedCountry] = useState(readStoredCountry)
  const { itemCount, isDrawerOpen, openDrawer } = useCart()
  const closeMenu = () => setIsOpen(false)

  useEffect(() => {
    if (!isOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKeyDown(event) {
      if (event.key === 'Escape') setIsOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen])

  useEffect(() => {
    if (!isCountryPickerOpen) return undefined
    function onKeyDown(event) {
      if (event.key === 'Escape') setIsCountryPickerOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isCountryPickerOpen])

  function chooseCountry(country) {
    setSelectedCountry(country)
    setIsCountryPickerOpen(false)
    try {
      window.localStorage.setItem(COUNTRY_KEY, country)
    } catch {
      // Region preference is optional when storage is unavailable.
    }
  }

  function handleCartOpen() {
    closeMenu()
    openDrawer()
  }

  return (
    <>
      <header className="site-header">
        <Link className="site-brand" to="/" aria-label="FORGE home" onClick={closeMenu}>
          <span className="site-brand__mark" aria-hidden="true"><img src={forgeLogo} alt="" /></span>
          <span className="site-brand__wordmark">FORGE<span className="site-brand__dot">.</span></span>
        </Link>

        <button
          className={`site-country-trigger${selectedCountry ? ' is-selected' : ''}${isCountryPickerOpen ? ' is-open' : ''}`}
          type="button"
          onClick={() => setIsCountryPickerOpen(true)}
          aria-label={selectedCountry ? `Selected region: ${selectedCountry}. Change region` : 'Choose a region'}
          aria-haspopup="dialog"
          aria-expanded={isCountryPickerOpen}
          aria-controls="country-picker"
          title={selectedCountry ? `Region: ${selectedCountry}. Change region` : 'Choose a region'}
        >
          <Globe2 size={18} aria-hidden="true" />
        </button>
        <button
          className={`site-cart-trigger${isDrawerOpen ? ' is-active' : ''}`}
          type="button"
          onClick={handleCartOpen}
          aria-label={itemCount > 0 ? `Open cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}` : 'Open cart, empty'}
          aria-haspopup="dialog"
          aria-expanded={isDrawerOpen}
          aria-controls="cart-drawer"
        >
          <ShoppingCart size={17} aria-hidden="true" />
          <span className="site-cart-trigger__label">Cart</span>
          {itemCount > 0 && (
            <span className="site-cart-trigger__count" aria-hidden="true">{itemCount > 99 ? '99+' : itemCount}</span>
          )}
        </button>
        <button
          className={`menu-orb${isOpen ? ' menu-orb--open' : ''}`}
          type="button"
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isOpen}
          aria-controls="site-menu"
          onClick={() => setIsOpen((open) => !open)}
        >
          <img className="menu-orb__logo" src={forgeLogo} alt="" />
        </button>
        <div className={`iris-menu${isOpen ? ' iris-menu--open' : ''}`} aria-hidden={!isOpen} id="site-menu">
          <nav className="iris-menu__content" aria-label="Main navigation">
            <div className="iris-menu__topline">
              <span className="iris-menu__eyebrow">Explore FORGE</span>
              <button className="iris-menu__close" type="button" onClick={closeMenu} aria-label="Close navigation menu" tabIndex={isOpen ? 0 : -1}><X size={19} aria-hidden="true" /></button>
            </div>
            <ul className="iris-menu__links">
              {menuLinks.map((link, index) => (
                <li key={link.label} style={{ '--link-index': index }}>
                  <Link to={link.to} onClick={closeMenu} tabIndex={isOpen ? 0 : -1}>
                    <span className="iris-menu__number">0{index + 1}</span>
                    <span>{link.label}</span>
                    <span className="iris-menu__arrow" aria-hidden="true"><ArrowUpRight size={22} /></span>
                  </Link>
                </li>
              ))}
            </ul>
            <span className="iris-menu__footer">Build with clarity. Demo catalog · planning tool.</span>
          </nav>
        </div>
      </header>

      {isCountryPickerOpen && (
        <div
          className="country-picker-backdrop"
          role="presentation"
          onMouseDown={(event) => { if (event.target === event.currentTarget) setIsCountryPickerOpen(false) }}
        >
          <section id="country-picker" className="country-picker" role="dialog" aria-modal="true" aria-labelledby="country-picker-title">
            <div className="country-picker__heading">
              <span className="country-picker__eyebrow">Your region</span>
              <button className="country-picker__close" type="button" onClick={() => setIsCountryPickerOpen(false)} aria-label="Close region selection"><X size={18} aria-hidden="true" /></button>
            </div>
            <h2 id="country-picker-title" className="country-picker__title">Choose your country</h2>
            <p className="country-picker__description">
              Saves a local region preference in this browser. Catalog prices and plans stay in fictional demo USD.
            </p>
            <div className="country-picker__options">
              {countries.map((country) => (
                <button
                  className={`country-picker__option${selectedCountry === country ? ' country-picker__option--selected' : ''}`}
                  type="button"
                  key={country}
                  onClick={() => chooseCountry(country)}
                >
                  <Globe2 size={17} aria-hidden="true" />
                  <span>{country}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </>
  )
}
