import type { MouseEvent } from 'react'
import { ArrowDown, Compass } from 'lucide-react'
import { SnowKenBurns } from './snow-effect-hero-section'
import './winter-hero.css'

const winterImages = [
  "https://cdn.21st.dev/assets/mirror/45/45a694b47de5e7d4ff3d8f8ce140c9414b5ac1c3646a102f1421523140113400.jpg",
  "https://cdn.21st.dev/assets/mirror/6a/6a5981522b74b6541aac43732b7644a4669004aefd0990d7241531547cb44a1e.jpg",
  "https://cdn.21st.dev/assets/mirror/36/36e92b290c75b805c0d154e584f0e00ede7d695bb5e7b6dd50b9e983a8675960.jpg",
];

export function WinterHero() {
  function scrollToCollection(event: MouseEvent<HTMLAnchorElement>) {
    const collection = document.getElementById('home-collection')
    if (!collection) return
    event.preventDefault()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    collection.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' })
    collection.focus({ preventScroll: true })
  }

  return <SnowKenBurns className="winter-hero" images={winterImages}>
    <p className="winter-eyebrow" lang="en">ALPORA — WINTER COLLECTION</p>
    <h1 className="winter-title" lang="en">Beyond the Ordinary.</h1>
    <p className="winter-description">Ρουχισμός για κάθε διαδρομή και κάθε κορυφή.</p>
    <div className="winter-actions">
      <a className="button primary" href="#home-collection" onClick={scrollToCollection}>
        Ανακάλυψε τη συλλογή <ArrowDown size={18} />
      </a>
      <a className="button outline-light" href="#/finder"><Compass size={18} /> Adventure Finder</a>
    </div>
  </SnowKenBurns>
}
