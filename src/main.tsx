import { useEffect, useRef, useState, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowRight, Compass, Heart, Menu, Search, ShoppingBag, Trash2 } from 'lucide-react'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource-variable/manrope/wght.css'
import { cartKey, cartTotal, detailLink, disclaimer, lookup, money, photos, products, type CartLine } from './catalog'
import { Detail, Quantity, Shop } from './shop'
import { Checkout, Finder } from './flows'
import { Footer, IconButton, Panel, ProductGrid, Wordmark } from './ui'
import { Home } from './home'
import './styles.css'

const navLinks = [
  ['Αρχική', '#/'],
  ['Προϊόντα', '#/shop'],
  ['Ανδρικά', '#/shop?audience=men'],
  ['Γυναικεία', '#/shop?audience=women'],
  ['Χιόνι & Σκι', '#/shop?activity=snow'],
  ['Πεζοπορία', '#/shop?activity=hiking'],
  ['Adventure Finder', '#/finder'],
]

function readList(key: string): unknown[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

function validLine(value: unknown): value is CartLine {
  if (typeof value !== 'object' || value === null) return false
  const { id, color, size, quantity } = value as CartLine
  const item = lookup(id)
  return Boolean(item?.sizes.includes(size) && item.colors.some(option => option.name === color) &&
    Number.isInteger(quantity) && quantity > 0 && quantity <= 99)
}

function writeList(key: string, value: unknown[]) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* The session remains usable without storage. */ }
}

type Overlay = 'menu' | 'bag' | 'search'
const route = () => window.location.hash || '#/'

function App() {
  const [location, setLocation] = useState(route)
  const [homeEntrance, setHomeEntrance] = useState(() => route().split('?')[0] === '#/')
  const [overlay, setOverlay] = useState<Overlay>()
  const [cart, setCart] = useState(() => readList('alpora-cart').filter(validLine))
  const [favorites, setFavorites] = useState(() => readList('alpora-favorites').filter((id): id is string => typeof id === 'string' && Boolean(lookup(id))))
  const [search, setSearch] = useState('')
  const [feedback, setFeedback] = useState('')
  const [finderStarted, setFinderStarted] = useState(false)
  const opener = useRef<HTMLElement | null>(null)
  const overlayRef = useRef<Overlay>(undefined)
  const committedRoute = useRef(location)
  const [path, query] = location.slice(1).split('?')
  const params = new URLSearchParams(query)
  const item = path.startsWith('/product/') ? lookup(path.slice('/product/'.length)) : undefined
  const count = cart.reduce((total, line) => total + line.quantity, 0)
  const saved = { favorites, toggle: toggleFavorite }

  useEffect(() => {
    const handle = () => {
      setHomeEntrance(false)
      setLocation(route())
      setOverlay(undefined)
      overlayRef.current = undefined
      setFeedback('')
    }
    window.addEventListener('hashchange', handle)
    return () => window.removeEventListener('hashchange', handle)
  }, [])
  useEffect(() => {
    if (path === '/finder') setFinderStarted(true)
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (committedRoute.current !== location) {
      committedRoute.current = location
      document.getElementById('main')?.focus({ preventScroll: true })
    }
  }, [path, location])
  useEffect(() => {
    document.title = item ? item.name + ' · ALPORA' :
      ({ '/shop': 'Προϊόντα', '/favorites': 'Αγαπημένα', '/finder': 'Adventure Finder', '/checkout': 'Δοκιμαστική παραγγελία' }[path] ?? 'Built for the wild') + ' · ALPORA'
  }, [path, item])
  useEffect(() => writeList('alpora-cart', cart), [cart])
  useEffect(() => writeList('alpora-favorites', favorites), [favorites])

  function show(next: Overlay) {
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    overlayRef.current = next
    setOverlay(next)
  }
  function close(next: boolean) {
    if (!next && overlayRef.current) {
      overlayRef.current = undefined
      setOverlay(undefined)
      setFeedback('')
      requestAnimationFrame(() => { if (!overlayRef.current) opener.current?.focus({ preventScroll: true }) })
    }
  }
  function toggleFavorite(id: string) {
    setFavorites(old => old.includes(id) ? old.filter(entry => entry !== id) : [...old, id])
  }
  function add(line: CartLine) {
    setCart(old => {
      const key = cartKey(line)
      const current = old.find(entry => cartKey(entry) === key)
      return current ? old.map(entry => cartKey(entry) === key ? { ...entry, quantity: Math.min(99, entry.quantity + line.quantity) } : entry) : [...old, line]
    })
    setFeedback((lookup(line.id)?.name ?? '') + ' προστέθηκε στο καλάθι.')
    show('bag')
  }
  function updateLine(key: string, quantity: number) {
    setCart(old => quantity === 0 ? old.filter(line => cartKey(line) !== key) :
      old.map(line => cartKey(line) === key ? { ...line, quantity: Math.min(99, Math.max(1, quantity)) } : line))
  }
  function submitSearch(event: FormEvent) {
    event.preventDefault()
    const target = '#/shop?q=' + encodeURIComponent(search.trim())
    if (location === target) close(false)
    else window.location.hash = target
  }

  return <>
    <a className="skip" href="#main" onClick={event => { event.preventDefault(); document.getElementById('main')?.focus() }}>Μετάβαση στο περιεχόμενο</a>
    <div className="announcement">«{disclaimer}».</div>
    <header className={homeEntrance ? "site-header entrance-nav" : "site-header"}><div className="wrap header-inner">
      <IconButton label="Μενού" className="menu-trigger" onClick={() => show('menu')}><Menu size={23} /></IconButton>
      <Wordmark />
      <nav className="desktop-nav" aria-label="Κύρια πλοήγηση">{navLinks.map(([label, href]) =>
        <a key={href} href={href} aria-current={location === href ? 'page' : undefined}>
          {href === '#/finder' && <Compass size={15} />}{label}
        </a>)}</nav>
      <div className="header-actions">
        <IconButton label="Αναζήτηση" onClick={() => show('search')}><Search size={22} /></IconButton>
        <a className="icon-button" href="#/favorites" aria-label="Αγαπημένα"><Heart size={22} fill={favorites.length ? 'currentColor' : 'none'} /></a>
        <IconButton label={'Άνοιγμα καλαθιού (' + count + ')'} className="bag-trigger" onClick={() => show('bag')}><ShoppingBag size={21} /><span aria-hidden="true">{count}</span></IconButton>
      </div>
    </div></header>
    <main className={homeEntrance ? "home-entrance" : undefined} id="main" tabIndex={-1}>
      {path === '/' ? <Home /> : null}
      {path === '/shop' && <Shop key={location} initial={params} {...saved} />}
      {item && <Detail key={item.id} item={item} add={add} returnToFinder={params.get('from') === 'finder'} {...saved} />}
      {path === '/favorites' && <div className="wrap section favorites-page"><div className="section-heading"><h1>Τα αγαπημένα σου</h1></div>
        {favorites.length ? <ProductGrid items={products.filter(product => favorites.includes(product.id))} {...saved} /> :
          <div className="empty"><Heart size={32} /><h2>Δεν έχεις αποθηκεύσει προϊόντα</h2><p>Πάτησε την καρδιά σε ένα προϊόν για να το βρεις εδώ.</p><a className="button dark" href="#/shop">Δες τη συλλογή <ArrowRight size={17} /></a></div>}
      </div>}
      {(finderStarted || path === '/finder') && <Finder visible={path === '/finder'} {...saved} />}
      {path === '/checkout' && <Checkout lines={cart} clear={() => setCart([])} />}
      {!item && !['/', '/shop', '/favorites', '/finder', '/checkout'].includes(path) && <div className="wrap confirmation">
        <h1>Η σελίδα δεν βρέθηκε</h1><a className="button dark" href="#/shop">Δες τα προϊόντα</a></div>}
    </main>
    <Footer />
    <Panel title="Μενού ALPORA" open={overlay === 'menu'} onChange={close}>
      <nav className="mobile-nav" aria-label="Πλοήγηση κινητού">{navLinks.map(([label, href]) =>
        <a key={href} href={href} aria-current={location === href ? 'page' : undefined} onClick={() => close(false)}>{label}<ArrowRight size={18} /></a>)}</nav>
    </Panel>
    <Panel title="Αναζήτηση" open={overlay === 'search'} onChange={close}>
      <form className="drawer-search" onSubmit={submitSearch}>
        <label className="search-field"><Search size={20} /><input type="search" aria-label="Λέξη αναζήτησης" placeholder="π.χ. μπουφάν, AlpineShell" value={search} onChange={event => setSearch(event.target.value)} /></label>
        <button className="button dark" type="submit">Αναζήτηση <ArrowRight size={17} /></button>
      </form>
    </Panel>
    <Panel title={'Το καλάθι σου (' + count + ')'} open={overlay === 'bag'} onChange={close} footer={cart.length > 0 &&
      <><div className="totals"><span>Σύνολο</span><strong>{money(cartTotal(cart))}</strong></div>
      <a className="button primary full" href="#/checkout" onClick={() => close(false)}>Δοκιμαστική παραγγελία <ArrowRight size={17} /></a></>}>
      {feedback && <p className="cart-feedback" role="status">{feedback}</p>}
      {cart.length ? cart.map(line => {
        const product = lookup(line.id)!
        const key = cartKey(line)
        return <article className="cart-line" key={key}><a href={detailLink(product)} onClick={() => close(false)}><img src={photos(line.id)} alt={product.name} width="82" height="82" /></a>
          <div><h3><a href={detailLink(product)} onClick={() => close(false)}>{product.name}</a></h3><p>{line.color} · {line.size}</p>
            {line.color !== product.colors[0].name && <p>Φωτογραφία σε «{product.colors[0].name}».</p>}
            <Quantity label={product.name + ' ' + line.size} quantity={line.quantity} onChange={value => updateLine(key, value)} /></div>
          <div><strong>{money(product.price * line.quantity)}</strong>
            <IconButton label={'Αφαίρεση — ' + product.name + ' ' + line.size} onClick={() => updateLine(key, 0)}><Trash2 size={17} /></IconButton></div>
        </article>
      }) : <div className="empty"><ShoppingBag size={32} /><h3>Το καλάθι σου είναι άδειο</h3><a className="button dark" href="#/shop" onClick={() => close(false)}>Δες τη συλλογή <ArrowRight size={17} /></a></div>}
    </Panel>
  </>
}

createRoot(document.getElementById('root')!).render(<App />)
