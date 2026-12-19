import { useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, ChevronRight, Minus, Plus, Search, SlidersHorizontal } from 'lucide-react'
import { activities, categories, type CartLine, type Product, money, photos, products } from './catalog'
import { FavoriteButton, IconButton, Panel, ProductGrid, type SavedProps } from './ui'

function normalize(value: string) {
  return value.toLocaleLowerCase('el').normalize('NFD').replace(/\p{Diacritic}/gu, '')
}

const sizes = [...new Set(products.flatMap(item => item.sizes))]
const collections = { men: 'Ανδρικά', women: 'Γυναικεία' }
type Filters = { category: string; activity: string; size: string; min: string; max: string; audience: string }
const empty: Filters = { category: '', activity: '', size: '', min: '', max: '', audience: '' }

export function Shop({ initial, favorites, toggle }: SavedProps & { initial: URLSearchParams }) {
  const [query, setQuery] = useState(initial.get('q') ?? '')
  const requestedCategory = initial.get('category')
  const category = categories.find(value => value === requestedCategory) ?? ''
  const [filters, setFilters] = useState({ ...empty, category, activity: initial.get('activity') ?? '', audience: initial.get('audience') ?? '' })
  const [sort, setSort] = useState('')
  const [drawer, setDrawer] = useState(false)
  const set = (key: keyof Filters, value: string) => setFilters(old => ({ ...old, [key]: value }))
  function reset() {
    setFilters(empty)
    setQuery('')
    setSort('')
  }
  const terms = normalize(query.trim()).split(/\s+/).filter(Boolean)
  const items = products.filter(item => {
    const searchable = normalize(item.name + ' ' + item.type + ' ' + item.description)
    return terms.every(word => searchable.includes(word)) &&
      (!filters.category || item.category === filters.category) &&
      (!filters.activity || item.activities.some(activity => activity === filters.activity)) &&
      (!filters.audience || item.audience === 'unisex' || item.audience === filters.audience) &&
      (!filters.size || item.sizes.includes(filters.size)) &&
      (!filters.min || item.price >= Math.round(Number(filters.min) * 100)) &&
      (!filters.max || item.price <= Math.round(Number(filters.max) * 100))
  })
  if (sort === 'asc') items.sort((a, b) => a.price - b.price)
  if (sort === 'desc') items.sort((a, b) => b.price - a.price)
  if (sort === 'name') items.sort((a, b) => a.name.localeCompare(b.name))
  const title = collections[filters.audience as keyof typeof collections] || activities[filters.activity as keyof typeof activities] || filters.category || 'Όλα τα προϊόντα'
  const controls = <>
    <label>Κατηγορία<select value={filters.category} onChange={event => set('category', event.target.value)}>
      <option value="">Όλες οι κατηγορίες</option>{categories.map(value => <option key={value}>{value}</option>)}</select></label>
    <label>Δραστηριότητα<select value={filters.activity} onChange={event => set('activity', event.target.value)}>
      <option value="">Όλες οι δραστηριότητες</option>{Object.entries(activities).map(([key, value]) => <option value={key} key={key}>{value}</option>)}</select></label>
    <label>Συλλογή<select value={filters.audience} onChange={event => set('audience', event.target.value)}>
      <option value="">Όλες οι συλλογές</option>{Object.entries(collections).map(([key, value]) => <option value={key} key={key}>{value}</option>)}</select></label>
    <label>Μέγεθος<select value={filters.size} onChange={event => set('size', event.target.value)}>
      <option value="">Όλα τα μεγέθη</option>{sizes.map(value => <option key={value}>{value}</option>)}</select></label>
    <fieldset><legend>Τιμή (€)</legend><div className="price-inputs">
      <label>Από<input type="number" min="0" step="0.01" value={filters.min} onChange={event => set('min', event.target.value)} /></label>
      <label>Έως<input type="number" min="0" step="0.01" value={filters.max} onChange={event => set('max', event.target.value)} /></label>
    </div></fieldset>
    <button className="text-link" type="button" onClick={reset}>Επαναφορά φίλτρων</button>
  </>
  return <>
    <section className="collection-banner"><div className="wrap"><a href="#/">Αρχική</a><ChevronRight size={14} /><span>Προϊόντα</span><h1>{title}</h1></div></section>
    <div className="wrap shop">
      <div className="shop-tools">
        <label className="search-field"><Search size={20} /><input type="search" aria-label="Αναζήτηση προϊόντων" placeholder="Αναζήτηση προϊόντων" value={query} onChange={event => setQuery(event.target.value)} /></label>
        <button className="button filter-trigger" onClick={() => setDrawer(true)}><SlidersHorizontal size={17} /> Φίλτρα</button>
        <label className="sort-field"><span className="sr-only">Ταξινόμηση</span><select value={sort} onChange={event => setSort(event.target.value)}>
          <option value="">Προτεινόμενα</option><option value="asc">Τιμή ↑</option><option value="desc">Τιμή ↓</option><option value="name">Όνομα Α–Ω</option>
        </select></label>
      </div>
      <div className="shop-layout">
        <aside className="filter-sidebar"><h2><SlidersHorizontal size={19} /> Φίλτρα</h2><div className="filters">{controls}</div></aside>
        <section aria-label="Αποτελέσματα προϊόντων">
          <div className="result-bar" aria-live="polite">{items.length} {items.length === 1 ? 'προϊόν' : 'προϊόντα'}
            {filters.activity && activities[filters.activity as keyof typeof activities] && <button className="filter-chip" onClick={() => set('activity', '')}>{activities[filters.activity as keyof typeof activities]} ×</button>}</div>
          {items.length ? <ProductGrid items={items} favorites={favorites} toggle={toggle} /> :
            <div className="empty"><h2>Δεν βρέθηκαν προϊόντα</h2><p>Δοκίμασε άλλη λέξη ή άλλαξε τα φίλτρα σου.</p><button className="button dark" onClick={reset}>Επαναφορά φίλτρων</button></div>}
        </section>
      </div>
    </div>
    <Panel title="Φίλτρα" open={drawer} onChange={setDrawer} footer={<button className="button dark full" onClick={() => setDrawer(false)}>Προβολή προϊόντων ({items.length})</button>}>
      <div className="filters">{controls}</div>
    </Panel>
  </>
}

export function Quantity({ quantity, onChange, label, max = 99 }: { quantity: number; onChange: (value: number) => void; label: string; max?: number }) {
  return <div className="quantity" role="group" aria-label={label}>
    <button type="button" aria-label={'Μείωση ποσότητας — ' + label} disabled={quantity <= 1} onClick={() => onChange(quantity - 1)}><Minus size={16} /></button>
    <output aria-live="polite">{quantity}</output>
    <button type="button" aria-label={'Αύξηση ποσότητας — ' + label} disabled={quantity >= max} onClick={() => onChange(quantity + 1)}><Plus size={16} /></button>
  </div>
}

export function Detail({ item, add, returnToFinder, ...saved }: SavedProps & { item: Product; add: (line: CartLine) => void; returnToFinder: boolean }) {
  const [size, setSize] = useState(item.sizes.length === 1 ? item.sizes[0] : '')
  const [color, setColor] = useState(item.colors[0].name)
  const [quantity, setQuantity] = useState(1)
  const [view, setView] = useState(0)
  const [error, setError] = useState(false)
  function submit(event: FormEvent) {
    event.preventDefault()
    if (!size) {
      setError(true)
      document.getElementById('size-0')?.focus()
      return
    }
    add({ id: item.id, size, color, quantity })
  }
  const related = products.filter(product => product.id !== item.id)
    .sort((a, b) => Number(b.category === item.category) - Number(a.category === item.category) ||
      Number(b.activities.some(activity => item.activities.includes(activity))) - Number(a.activities.some(activity => item.activities.includes(activity))))
    .slice(0, 4)
  return <div className="wrap detail">
    <a className="text-link breadcrumb" href={returnToFinder ? '#/finder' : '#/shop'}><ArrowLeft size={17} /> {returnToFinder ? 'Επιστροφή στο Adventure Finder' : 'Όλα τα προϊόντα'}</a>
    <div className="detail-layout">
      <div className="gallery">
        <div className="gallery-image"><img className={view === 1 ? 'zoomed' : ''} src={photos(item.id)} alt={item.name + (view === 1 ? ' — λεπτομέρεια' : '')} width="520" height="500" /></div>
        <div className="thumbs" role="group" aria-label="Προβολές προϊόντος">{['Πλήρης εικόνα', 'Λεπτομέρεια'].map((name, index) =>
          <button type="button" key={name} onClick={() => setView(index)} aria-pressed={view === index} aria-label={name} title={name}>
            <img className={index === 1 ? 'zoomed' : ''} src={photos(item.id)} alt="" width="68" height="64" />
          </button>)}</div>
      </div>
      <form className="detail-content" onSubmit={submit} noValidate>
        <div className="detail-title"><div><p>{item.type}</p><h1>{item.name}</h1></div><FavoriteButton item={item} saved={saved.favorites.includes(item.id)} toggle={saved.toggle} /></div>
        <strong className="detail-price">{money(item.price)}</strong>
        <p className="description">{item.description}</p>
        <fieldset><legend>Χρώμα <span>— {color}</span></legend>
          <div className="color-options">{item.colors.map(option => <label key={option.name} title={option.name}>
            <input type="radio" name="color" checked={option.name === color} onChange={() => setColor(option.name)} /><span style={{ backgroundColor: option.hex }} /><span className="sr-only">{option.name}</span>
          </label>)}</div>
        </fieldset>
        <fieldset aria-describedby="size-feedback"><legend>Μέγεθος</legend>
          <div className="size-options">{item.sizes.map((option, index) => <label key={option}>
            <input type="radio" name="size" id={'size-' + index} checked={option === size} onChange={() => { setSize(option); setError(false) }} /><span>{option}</span>
          </label>)}</div>
          <p id="size-feedback" className={error ? 'field-error' : 'muted'} aria-live="polite">{error ? 'Επίλεξε μέγεθος πριν προσθέσεις το προϊόν.' : ''}</p>
        </fieldset>
        <div className="detail-actions"><Quantity quantity={quantity} onChange={setQuantity} label={item.name} />
          <button className="button primary" type="submit">Προσθήκη στο καλάθι <ArrowRight size={18} /></button></div>
        {color !== item.colors[0].name && <p className="muted">Η φωτογραφία δείχνει το χρώμα «{item.colors[0].name}».</p>}
      </form>
    </div>
    <section className="section"><div className="section-heading"><h2>Σχετικά προϊόντα</h2></div><ProductGrid items={related} {...saved} /></section>
  </div>
}