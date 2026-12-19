import type { ReactNode } from 'react'
import { Heart, Plus, X } from 'lucide-react'
import { Drawer } from 'vaul'
import { DirectionAwareHover } from './components/ui/direction-aware-hover'
import { type Product, detailLink, disclaimer, money, photos } from './catalog'

export function Mark() {
  return <img className="mark" src={import.meta.env.BASE_URL + 'mark.svg'} alt="" width="34" height="30" />
}

export function Wordmark() {
  return <a className="wordmark" href="#/" aria-label="ALPORA, αρχική"><Mark /><span>ALPORA</span></a>
}

export function IconButton({ label, children, onClick, pressed, className = '' }: {
  label: string; children: ReactNode; onClick: () => void; pressed?: boolean; className?: string
}) {
  return <button type="button" className={'icon-button ' + className} aria-label={label} aria-pressed={pressed} onClick={onClick}>{children}</button>
}

export function Panel({ open, onChange, title, children, footer }: {
  open: boolean; onChange: (open: boolean) => void; title: string; children: ReactNode; footer?: ReactNode
}) {
  return <Drawer.Root direction="right" open={open} onOpenChange={onChange} autoFocus>
    <Drawer.Portal>
      <Drawer.Overlay className="panel-overlay" />
      <Drawer.Content className="panel" aria-describedby={undefined}>
        <header className="panel-heading"><Drawer.Title>{title}</Drawer.Title>
          <Drawer.Close className="icon-button" aria-label="Κλείσιμο"><X size={22} /></Drawer.Close>
        </header>
        <div className="panel-body">{children}</div>
        {footer && <div className="panel-footer">{footer}</div>}
      </Drawer.Content>
    </Drawer.Portal>
  </Drawer.Root>
}

export function FavoriteButton({ item, saved, toggle }: { item: Product; saved: boolean; toggle: (id: string) => void }) {
  return <IconButton label={(saved ? 'Αφαίρεση από αγαπημένα — ' : 'Προσθήκη στα αγαπημένα — ') + item.name}
    pressed={saved} onClick={() => toggle(item.id)} className="favorite"><Heart size={20} fill={saved ? 'currentColor' : 'none'} /></IconButton>
}

export function ProductCard({ item, saved, toggle }: { item: Product; saved: boolean; toggle: (id: string) => void }) {
  return <article className="product-card">
    <div className="product-media">
      <DirectionAwareHover href={detailLink(item)} imageUrl={photos(item.id)} />
      <FavoriteButton item={item} saved={saved} toggle={toggle} />
      <a className="quick-add icon-button" href={detailLink(item)} aria-label={'Επιλογή μεγέθους — ' + item.name}><Plus size={21} /></a>
    </div>
    <div className="product-meta">
      <p className="product-type">{item.type}</p>
      <div className="product-line"><h3><a href={detailLink(item)}>{item.name}</a></h3><strong>{money(item.price)}</strong></div>
      <div className="swatch-list" aria-label="Διαθέσιμα χρώματα">{item.colors.map(color =>
        <span key={color.name} className="swatch" role="img" aria-label={color.name} title={color.name} style={{ backgroundColor: color.hex }} />)}</div>
    </div>
  </article>
}

export interface SavedProps { favorites: string[]; toggle: (id: string) => void }

export function ProductGrid({ items, favorites, toggle }: SavedProps & { items: Product[] }) {
  return <div className="product-grid">{items.map(item => <ProductCard key={item.id} item={item} saved={favorites.includes(item.id)} toggle={toggle} />)}</div>
}

export function Footer() {
  return <footer className="footer"><div className="wrap">
    <div className="footer-main">
      <div><Wordmark /></div>
      <div><h2>Συλλογές</h2><a href="#/shop">Όλα τα προϊόντα</a><a href="#/shop?activity=snow">Χιόνι &amp; σκι</a><a href="#/shop?activity=hiking">Πεζοπορία</a><a href="#/finder">Adventure Finder</a></div>
      <div><h2>Το έργο</h2><p>Πανεπιστήμιο Μακεδονίας<br />Τμήμα Εφαρμοσμένης Πληροφορικής<br />Μάθημα: Εισαγωγή στην Επιχειρηματική Πληροφορική</p></div>
    </div>
    <div className="footer-bottom"><span>ALPORA © {new Date().getFullYear()}</span><strong>«{disclaimer}».</strong></div>
  </div></footer>
}