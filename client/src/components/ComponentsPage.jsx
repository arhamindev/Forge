import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownWideNarrow, ArrowUpRight, Check, ChevronRight, CircuitBoard, Cpu, HardDrive, MemoryStick, Package, Search, SlidersHorizontal, X } from 'lucide-react'
import { getDemoParts } from '../services/catalog.js'
import './ComponentsPage.css'

const categories = [
  { name: 'Processors', terms: ['processor', 'cpu'], Icon: Cpu },
  { name: 'Graphics Cards', terms: ['graphics card', 'gpu'], Icon: CircuitBoard },
  { name: 'Motherboards', terms: ['motherboard'], Icon: CircuitBoard },
  { name: 'Memory', terms: ['memory', 'ram'], Icon: MemoryStick },
  { name: 'Storage', terms: ['storage', 'ssd', 'hard drive'], Icon: HardDrive },
  { name: 'Power Supplies', terms: ['power supply', 'psu'], Icon: Package },
  { name: 'Cases', terms: ['case'], Icon: Package },
]
const amount = (price) => Number(String(price).replace(/[^\d.]/g, '')) || 0
const manufacturerOf = (product) => product.manufacturer || product.brand || ''
const belongsTo = (product, category) => {
  if (category === 'all') return true
  const entry = categories.find((item) => item.name === category)
  return entry?.terms.some((term) => `${product.category} ${product.name}`.toLowerCase().includes(term)) ?? false
}

function PartArtwork({ product }) {
  const match = categories.find((category) => belongsTo(product, category.name))
  const Icon = match?.Icon ?? CircuitBoard
  return <div className="parts-art" aria-label="Branded component illustration; product photo not supplied" role="img"><span className="parts-art__ring" /><span className="parts-art__chip"><Icon size={42} strokeWidth={1.25} aria-hidden="true" /></span><span className="parts-art__label">FORGE / {String(product.category).toUpperCase()}</span><span className="parts-art__trace parts-art__trace--one" /><span className="parts-art__trace parts-art__trace--two" /></div>
}

export default function ComponentsPage() {
  const [products, setProducts] = useState([])
  const [loadState, setLoadState] = useState('loading')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [manufacturer, setManufacturer] = useState('all')
  const [maxPrice, setMaxPrice] = useState('')
  const [sort, setSort] = useState('featured')
  const [filterOpen, setFilterOpen] = useState(false)
  const [buildItems, setBuildItems] = useState([])
  const [notice, setNotice] = useState('')

  const manufacturers = useMemo(() => [...new Set(products.map(manufacturerOf).filter(Boolean))].sort(), [products])

  useEffect(() => {
    let active = true
    getDemoParts().then((data) => {
      if (active) { setProducts(Array.isArray(data) ? data : []); setLoadState('ready') }
    }).catch(() => { if (active) setLoadState('error') })
    return () => { active = false }
  }, [])

  const visibleProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    const result = products.filter((product) => {
      const searchable = `${product.name} ${product.category} ${product.mark} ${manufacturerOf(product)} ${product.specs ?? ''}`.toLowerCase()
      return (!normalized || searchable.includes(normalized)) && belongsTo(product, category) &&
        (manufacturer === 'all' || (manufacturer === 'unspecified' ? !manufacturerOf(product) : manufacturerOf(product) === manufacturer)) &&
        (!maxPrice || amount(product.price) <= Number(maxPrice))
    })
    if (sort === 'price-asc') result.sort((a, b) => amount(a.price) - amount(b.price))
    if (sort === 'price-desc') result.sort((a, b) => amount(b.price) - amount(a.price))
    if (sort === 'name') result.sort((a, b) => a.name.localeCompare(b.name))
    return result
  }, [products, query, category, manufacturer, maxPrice, sort])

  function addToBuild(product) {
    setBuildItems((items) => [...items, product])
    setNotice(`${product.name} added to your build list. This preview does not check compatibility.`)
  }

  return <main className="components-page">
    <section className="components-hero" aria-labelledby="components-title">
      <div className="components-hero__inner">
        <nav className="components-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={14} aria-hidden="true" /><span aria-current="page">Components</span></nav>
        <div className="components-hero__row"><div><p className="components-eyebrow"><span /> THE PARTS THAT MAKE IT YOURS</p><h1 id="components-title">Find your <span>components.</span></h1><p className="components-hero__intro">Explore the building blocks of your next PC. Find a part, add it to your list, and shape your setup your way.</p></div><div className="components-hero__note"><span className="components-hero__note-index">01 <span>/ 07</span></span><span>Start with a category<br />or browse everything.</span></div></div>
      </div>
    </section>

    <section className="parts-section" aria-label="Browse components">
      <div className="parts-section__inner">
        <div className="parts-section__top"><div><p className="parts-section__eyebrow">THE CATALOG</p><h2>Choose your parts</h2></div><p className="parts-section__count" aria-live="polite">{loadState === 'ready' ? `${visibleProducts.length} ${visibleProducts.length === 1 ? 'item' : 'items'}` : 'Loading catalog'}</p></div>

        <div className="category-strip" role="group" aria-label="Filter by component category">
          <button type="button" className={`category-pill${category === 'all' ? ' is-active' : ''}`} onClick={() => setCategory('all')} aria-pressed={category === 'all'}>All components</button>
          {categories.map(({ name, Icon }) => <button type="button" key={name} className={`category-pill${category === name ? ' is-active' : ''}`} onClick={() => setCategory(name)} aria-pressed={category === name}><Icon size={15} aria-hidden="true" /><span>{name}</span></button>)}
        </div>

        <div className="parts-toolbar">
          <label className="parts-search"><Search size={17} aria-hidden="true" /><span className="sr-only">Search components</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search components…" /></label>
          <button className={`parts-filter-toggle${filterOpen ? ' is-active' : ''}`} type="button" aria-expanded={filterOpen} aria-controls="parts-filters" onClick={() => setFilterOpen((open) => !open)}><SlidersHorizontal size={16} aria-hidden="true" /> Filters <span className="parts-filter-toggle__count">{[manufacturer !== 'all', Boolean(maxPrice)].filter(Boolean).length || ''}</span></button>
          <label className="parts-sort"><ArrowDownWideNarrow size={16} aria-hidden="true" /><span className="sr-only">Sort components</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Sort: Featured</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="name">Name: A to Z</option></select></label>
        </div>

        <div className={`parts-filter-panel${filterOpen ? ' is-open' : ''}`} id="parts-filters" aria-label="Additional filters">
          <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option>{categories.map(({ name }) => <option key={name} value={name}>{name}</option>)}</select></label>
          <label>Manufacturer<select value={manufacturer} onChange={(event) => setManufacturer(event.target.value)}><option value="all">All manufacturers</option>{manufacturers.map((name) => <option key={name} value={name}>{name}</option>)}<option value="unspecified">{manufacturers.length ? 'Not listed' : 'Not specified in sample'}</option></select></label>
          <label>Maximum price<div className="parts-price-input"><span>$</span><input type="number" min="0" inputMode="decimal" placeholder="Any price" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} /></div></label>
          {(manufacturer !== 'all' || maxPrice) && <button className="parts-reset" type="button" onClick={() => { setManufacturer('all'); setMaxPrice('') }}><X size={14} aria-hidden="true" /> Clear filters</button>}
        </div>

        <div className="sample-notice"><span className="sample-notice__dot" /><p><strong>Sample catalog preview</strong><span>All 70 product names, maker labels, specifications, and prices are fictional demo data, not real products or live offers. Artwork is illustrative.</span></p></div>

        {loadState === 'loading' && <div className="parts-state" role="status"><span className="parts-loader" /><h3>Loading the catalog</h3><p>Getting the available sample components.</p></div>}
        {loadState === 'error' && <div className="parts-state parts-state--error" role="alert"><h3>We couldn’t load the catalog</h3><p>Please try again in a moment.</p><button type="button" className="parts-retry" onClick={() => { setLoadState('loading'); getDemoParts().then((data) => { setProducts(Array.isArray(data) ? data : []); setLoadState('ready') }).catch(() => setLoadState('error')) }}>Try again <ArrowUpRight size={15} aria-hidden="true" /></button></div>}
        {loadState === 'ready' && visibleProducts.length === 0 && <div className="parts-state"><span className="parts-state__icon"><Search size={22} aria-hidden="true" /></span><h3>No components found</h3><p>Try another search or clear the filters to see all sample items.</p><button className="parts-reset parts-state__reset" type="button" onClick={() => { setQuery(''); setCategory('all'); setManufacturer('all'); setMaxPrice('') }}>Clear search and filters <X size={14} aria-hidden="true" /></button></div>}

        {loadState === 'ready' && visibleProducts.length > 0 && <div className="parts-grid">{visibleProducts.map((product) => <article className="part-card" key={product.id}>
          <div className="part-card__visual"><PartArtwork product={product} /><span className="part-card__sample-tag">SAMPLE</span></div>
          <div className="part-card__body"><div className="part-card__meta"><span>{product.category}</span><span className="part-card__dot" /><span>{manufacturerOf(product) || 'Demo maker'}</span></div><h3>{product.name}</h3><p className="part-card__spec">{product.specs || 'Demo specifications not supplied.'}</p><div className="part-card__foot"><div className="part-card__price"><span>Demo price</span><strong>{product.price}</strong></div><button className="part-card__add" type="button" onClick={() => addToBuild(product)}><span>Add to build</span><ArrowUpRight size={15} aria-hidden="true" /></button></div></div>
        </article>)}</div>}
        {notice && <div className="parts-live" role="status"><Check size={16} aria-hidden="true" /><span>{notice}</span><button type="button" aria-label="Dismiss message" onClick={() => setNotice('')}><X size={15} aria-hidden="true" /></button></div>}
        <p className="build-list-note" aria-live="polite">{buildItems.length ? `${buildItems.length} ${buildItems.length === 1 ? 'part' : 'parts'} in your build list · Compatibility is not checked in this preview.` : '“Add to build” saves parts to your list for this visit. Compatibility is not checked.'}</p>
      </div>
    </section>
  </main>
}
