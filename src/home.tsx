import { useLayoutEffect, useRef } from 'react'
import { ArrowRight, ArrowUpRight, Compass } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { categories, photos } from './catalog'
import CurvedLensCarousel, { type LensSlide } from './components/ui/3d-curved-carousel'
import { WinterHero } from './components/ui/winter-hero'

gsap.registerPlugin(ScrollTrigger)

const collection = [
  { title: categories[0], image: 'everyday', filter: { category: categories[0] } },
  { title: 'Fleece', image: 'collection-fleece', filter: { category: categories[2], q: 'NorthFleece' } },
  { title: categories[1], image: 'collection-trousers', filter: { category: categories[1] } },
  { title: 'Ισοθερμικά', image: 'collection-thermal', filter: { category: categories[2], q: 'ισοθερμική' } },
  { title: 'Χιόνι & Σκι', image: 'ski', filter: { activity: 'snow' } },
  { title: categories[4], image: 'collection-footwear', filter: { category: categories[4] } },
  { title: categories[3], image: 'collection-accessories', filter: { category: categories[3] } },
  { title: 'Χειμερινή συλλογή', image: 'finder', filter: { activity: 'travel' } },
]

const gallery: LensSlide[] = [
  { title: 'Στο μονοπάτι', image: photos('hiking'), alt: 'Πεζοπόρος σε βραχώδες αλπικό μονοπάτι' },
  { title: 'Πρώτο χιόνι', image: photos('ski'), alt: 'Σκιέρ σε χιονισμένη πλαγιά' },
  { title: 'Πρωινό στο βουνό', image: photos('gallery-camp'), alt: 'Παρέα και σκηνή σε ορεινό οροπέδιο' },
  { title: 'Ανάμεσα στα έλατα', image: photos('everyday'), alt: 'Γυναίκα με μπουφάν σε δασικό μονοπάτι' },
  { title: 'Στάση στο ποτάμι', image: photos('collection-fleece'), alt: 'Πεζοπόρος με φλις δίπλα στο ποτάμι' },
  { title: 'Μια ζεστή στάση', image: photos('collection-accessories'), alt: 'Πεζοπόρος με σκούφο και γάντια κρατά μια κούπα στο κρύο' },
  { title: 'Δίπλα στο καταφύγιο', image: photos('collection-thermal'), alt: 'Πεζοπόρος με ισοθερμική μπλούζα σε χιονισμένο καταφύγιο' },
  { title: 'Μαζί στο βουνό', image: photos('finder'), alt: 'Δύο πεζοπόροι μπροστά σε ορεινή κοιλάδα' },
  { title: 'Πάνω από τα σύννεφα', image: photos('hero'), alt: 'Ορειβάτης με πορτοκαλί μπουφάν κοιτά χιονισμένες κορυφές' },
]

export function Home() {
  const scope = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add({
      motion: '(prefers-reduced-motion: no-preference)',
      wide: '(min-width: 760px)',
      pointer: '(hover: hover) and (pointer: fine)',
    }, context => {
      if (!context.conditions?.motion) return
      const { wide, pointer } = context.conditions
      const select = gsap.utils.selector(scope)
      const ease = 'power3.out'

      select('[data-reveal]').forEach(element => {
        gsap.fromTo(element, { y: 20, opacity: .58 }, {
          y: 0, opacity: 1, duration: .68, ease, clearProps: 'transform,opacity',
          scrollTrigger: { trigger: element, start: 'top 91%', once: true },
        })
      })

      select('[data-collection-card]').forEach((card, index) => {
        const image = card.querySelector('img')
        const reveal = gsap.timeline({
          defaults: { ease, duration: .62 },
          scrollTrigger: { trigger: card, start: 'top 94%', once: true },
          delay: wide ? (index % 2) * .075 : 0,
        })
        reveal.fromTo(card, { y: 18, opacity: .62 }, { y: 0, opacity: 1, clearProps: 'transform,opacity' })
          .fromTo(image, { scale: 1.075 }, { scale: 1, duration: .9, clearProps: 'transform' }, 0)
      })

      select('[data-editorial-image]').forEach(frame => {
        const image = frame.querySelector('img')
        const reveal = gsap.timeline({
          defaults: { ease, duration: .95 },
          scrollTrigger: { trigger: frame, start: 'top 88%', once: true },
        })
        reveal.fromTo(frame, { clipPath: 'inset(5% 0 11% 0)' }, {
          clipPath: 'inset(0% 0 0% 0)', clearProps: 'clipPath',
        }).fromTo(image, { scale: 1.075 }, { scale: 1 }, 0)
      })

      if (wide) {
        select('[data-image-parallax]').forEach(frame => {
          gsap.fromTo(frame.querySelector('img'), { yPercent: -2 }, {
            yPercent: 2, ease: 'none',
            scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: .6 },
          })
        })
      }

      if (!pointer) return
      const removeListeners = select('[data-motion-cta]').map(link => {
        const move = gsap.quickTo(link.querySelector('svg'), 'x', { duration: .25, ease })
        const enter = () => move(4)
        const leave = () => move(0)
        link.addEventListener('pointerenter', enter)
        link.addEventListener('pointerleave', leave)
        return () => {
          link.removeEventListener('pointerenter', enter)
          link.removeEventListener('pointerleave', leave)
        }
      })
      return () => removeListeners.forEach(remove => remove())
    }, scope)
    return () => media.revert()
  }, [])

  return <div ref={scope}>
    <WinterHero />
    <section className="wrap section home-collection" id="home-collection" tabIndex={-1} aria-labelledby="home-collection-title">
      <div className="section-heading" data-reveal>
        <h2 id="home-collection-title" lang="en">Shop the Collection</h2>
        <a className="text-link" href="#/shop">Όλα τα προϊόντα <ArrowUpRight size={17} /></a>
      </div>
      <div className="collection-grid">
        {collection.map(({ title, image, filter }) =>
          <a key={title} className="collection-card" data-collection-card aria-label={title}
            href={'#/shop?' + new URLSearchParams(Object.entries(filter)).toString()}>
            <div className="collection-photo"><img src={photos(image)} alt="" width="620" height="620" loading="lazy" /></div>
            <span className="collection-card-label">{title}</span>
            <span className="collection-card-cta" aria-hidden="true">Δες τη συλλογή <ArrowUpRight size={16} /></span>
          </a>
        )}
      </div>
    </section>
    <section className="wrap section story">
      <div data-reveal><h2 lang="en">Born for the outdoors.</h2><p>Η ALPORA γεννήθηκε από την αγάπη για το βουνό, τη φύση και την ελευθερία της εξερεύνησης. Ρουχισμός για κάθε διαδρομή.</p></div>
      <div className="editorial-image" data-editorial-image><img src={photos('hiking')} alt="Πεζοπόρος κοιτάζει τις απέναντι κορυφές" width="720" height="500" loading="lazy" /></div>
    </section>
    <section className="finder-preview">
      <div className="editorial-image" data-editorial-image data-image-parallax><img src={photos('finder')} alt="Δύο πεζοπόροι σε μονοπάτι ψηλά στο βουνό" width="800" height="600" loading="lazy" /></div>
      <div data-reveal><Compass size={34} strokeWidth={1.2} /><h2 lang="en">Adventure<br />Finder</h2><p>Βρες ρούχα για τη διαδρομή σου.</p>
        <a className="button primary" href="#/finder" data-motion-cta>Βρες τον εξοπλισμό σου <ArrowRight size={18} /></a>
      </div>
    </section>
    <section className="home-campaign">
      <div className="editorial-image" data-editorial-image data-image-parallax><img src={photos('hero')} alt="Ορειβάτης μπροστά σε χιονισμένες κορυφές" width="1800" height="1200" loading="lazy" /></div>
      <div className="wrap campaign-content" data-reveal>
        <h2 lang="en">The mountain is calling.</h2>
        <a className="button primary" href="#/shop?activity=hiking" data-motion-cta>Συλλογή πεζοπορίας <ArrowUpRight size={18} /></a>
      </div>
    </section>
    <section className="wrap section adventure-section" aria-labelledby="community-title">
      <div className="section-heading community-heading" data-reveal>
        <h2 id="community-title">Δικές σας στιγμές outdoors.</h2>
        <p>Ενδεικτικές φωτογραφίες από τη φύση.</p>
      </div>
      <CurvedLensCarousel slides={gallery} label="Στιγμές outdoors" background="#0C0D0E"
        ink="#F4F4F0" height="clamp(460px, 51vw, 660px)" className="adventure-carousel" />
    </section>
  </div>
}
