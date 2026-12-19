import { useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Check, Compass, Footprints, Mountain, Snowflake, TrainFront } from 'lucide-react'
import { activities, type Activity, type CartLine, cartKey, cartTotal, detailLink, disclaimer, lookup, money, photos, preferences, type Preference, recommend } from './catalog'
import { FavoriteButton, type SavedProps } from './ui'

type Plan = { activity: Activity; preference: Preference; budget: number }
const activityIcons = { snow: Snowflake, hiking: Mountain, travel: TrainFront, everyday: Footprints }
const stepNames = ['Δραστηριότητα', 'Ρουχισμός', 'Προϋπολογισμός', 'Προτάσεις']
const questions = ['Πού θα πας;', 'Τι θέλεις να φορέσεις;', 'Ποιος είναι ο προϋπολογισμός σου;', 'Οι προτάσεις σου']

export function Finder({ visible, ...saved }: SavedProps & { visible: boolean }) {
  const [step, setStep] = useState(0)
  const [activity, setActivity] = useState<Activity>()
  const [preference, setPreference] = useState<Preference>()
  const [budget, setBudget] = useState(15000)
  const [comparison, setComparison] = useState<Plan>()
  const current = activity && preference ? { activity, preference, budget } : undefined
  const suggestions = current ? recommend(current.activity, current.preference, current.budget) : []
  const previous = comparison ? recommend(comparison.activity, comparison.preference, comparison.budget) : []
  const total = suggestions.reduce((sum, item) => sum + item.price, 0)
  function move(next: number) {
    setStep(next)
    requestAnimationFrame(() => document.getElementById('finder-question')?.focus({ preventScroll: true }))
  }
  function next() {
    if (step === 2 && current && comparison === undefined) setComparison(current)
    move(step + 1)
  }
  function restart() {
    setActivity(undefined)
    setPreference(undefined)
    setBudget(15000)
    setComparison(undefined)
    move(0)
  }
  return <section className="finder-page" hidden={!visible}>
    <aside className="finder-aside">
      <img src={photos('finder')} alt="" width="620" height="620" />
      <div><Compass size={33} /><p lang="en">Adventure<br />Finder</p></div>
    </aside>
    <div className="finder-content">
      <ol className="steps" aria-label="Βήματα του Finder">{stepNames.map((name, index) =>
        <li key={name} aria-current={index === step ? 'step' : undefined} className={index <= step ? 'active' : ''}>
          <span>{index < step ? <Check size={15} /> : index + 1}</span><small>{name}</small>
        </li>)}</ol>
      <div className="finder-stage" key={step}>
        <h1 id="finder-question" tabIndex={-1}>{questions[step]}</h1>
        {step === 0 && <fieldset className="finder-options"><legend className="sr-only">Δραστηριότητα</legend>
          {(Object.keys(activities) as Activity[]).map(key => {
            const Icon = activityIcons[key]
            return <label key={key}><input type="radio" name="activity" checked={activity === key} onChange={() => setActivity(key)} /><span><Icon size={22} />{activities[key]}</span></label>
          })}
        </fieldset>}
        {step === 1 && <fieldset className="finder-options"><legend className="sr-only">Προτίμηση ρουχισμού</legend>
          {(Object.keys(preferences) as Preference[]).map(key => <label key={key}><input type="radio" name="preference" checked={preference === key} onChange={() => setPreference(key)} /><span>{preferences[key]}</span></label>)}
        </fieldset>}
        {step === 2 && <div className="budget">
          <label htmlFor="budget">Μέγιστο ποσό <output htmlFor="budget">{money(budget)}</output></label>
          <input id="budget" type="range" min="20" max="350" step="5" value={budget / 100} onChange={event => setBudget(Number(event.target.value) * 100)} />
          <div><span>20 €</span><span>350 €</span></div>
        </div>}
        {step === 3 && current && <>
          <p className="muted">{activities[current.activity]} · {preferences[current.preference]} · έως {money(current.budget)}</p>
          {suggestions.length ? <div className="finder-results">{suggestions.map(item => <article key={item.id}>
            <img src={photos(item.id)} alt={item.name} width="100" height="100" />
            <div><a className="finder-product-name" href={detailLink(item) + '?from=finder'}>{item.name}</a><strong>{money(item.price)}</strong>
              <p>{item.type} για τη δραστηριότητα «{activities[current.activity]}». {item.preferences.includes(current.preference) ? 'Ταιριάζει στην προτίμησή σου.' : 'Συμπληρώνει την επιλογή σου εντός προϋπολογισμού.'}</p>
              <a className="text-link" href={detailLink(item) + '?from=finder'}>Δες το προϊόν και διάλεξε μέγεθος <ArrowRight size={15} /></a></div>
            <FavoriteButton item={item} saved={saved.favorites.includes(item.id)} toggle={saved.toggle} />
          </article>)}</div> : <p>Δεν βρέθηκε προϊόν σε αυτό το ποσό. Δοκίμασε μεγαλύτερο προϋπολογισμό ή άλλη δραστηριότητα.</p>}
          <div className="totals"><span>Εκτιμώμενο σύνολο</span><strong>{money(total)}</strong></div>
          {comparison && (comparison.activity !== current.activity || comparison.preference !== current.preference || comparison.budget !== current.budget) &&
            <details className="compare"><summary>Σύγκριση με την πρώτη επιλογή</summary><p>{activities[comparison.activity]} · {preferences[comparison.preference]} · έως {money(comparison.budget)}</p>
              <p>{previous.length ? previous.map(item => item.name).join(' · ') : 'Δεν βρέθηκαν προϊόντα.'}</p><strong>{money(previous.reduce((sum, item) => sum + item.price, 0))}</strong></details>}
          <p className="finder-note">Ενδεικτικές προτάσεις για φανταστικά προϊόντα. Για θέματα ορειβασίας και ασφάλειας, απευθύνσου σε επαγγελματία.</p>
        </>}
      </div>
      <div className="finder-actions">
        {step > 0 ? <button className="text-link" onClick={() => move(step - 1)}><ArrowLeft size={17} /> Πίσω</button> : <a className="text-link" href="#/"><ArrowLeft size={17} /> Αρχική</a>}
        {step < 3 ? <button className="button primary" disabled={(step === 0 && !activity) || (step === 1 && !preference)} onClick={next}>
          {step === 2 ? 'Δες τις προτάσεις' : 'Συνέχεια'} <ArrowRight size={17} /></button> :
          <button className="button dark" onClick={restart}>Από την αρχή</button>}
      </div>
    </div>
  </section>
}

const fields = [
  { key: 'name', label: 'Ονοματεπώνυμο', sample: 'Άννα Δοκιμή', error: 'Συμπλήρωσε ένα δοκιμαστικό ονοματεπώνυμο.' },
  { key: 'email', label: 'Email', sample: 'anna@example.com', error: 'Συμπλήρωσε ένα δοκιμαστικό email.' },
  { key: 'address', label: 'Διεύθυνση', sample: 'Οδός Παραδείγματος 12', error: 'Συμπλήρωσε μια δοκιμαστική διεύθυνση.' },
  { key: 'city', label: 'Πόλη', sample: 'Δοκιμούπολη', error: 'Συμπλήρωσε μια δοκιμαστική πόλη.' },
  { key: 'postal', label: 'Ταχυδρομικός κώδικας', sample: '00000', error: 'Συμπλήρωσε έναν δοκιμαστικό ταχυδρομικό κώδικα.' },
] as const
type Field = typeof fields[number]['key']

export function Checkout({ lines, clear }: { lines: CartLine[]; clear: () => void }) {
  const [values, setValues] = useState<Partial<Record<Field, string>>>({})
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [confirmation, setConfirmation] = useState<number>()
  function submit(event: FormEvent) {
    event.preventDefault()
    if (!lines.length) return
    const problems: Partial<Record<Field, string>> = {}
    for (const field of fields) {
      const value = values[field.key]?.trim()
      if (!value) problems[field.key] = field.error
      else if (field.key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) problems.email = 'Χρησιμοποίησε μορφή όπως anna@example.com.'
    }
    const first = Object.keys(problems)[0]
    setErrors(problems)
    if (first) {
      document.getElementById('checkout-' + first)?.focus()
      return
    }
    setConfirmation(cartTotal(lines))
    setValues({})
    clear()
  }
  if (confirmation !== undefined) return <div className="wrap confirmation">
    <Check size={38} /><h1>Η δοκιμή ολοκληρώθηκε!</h1>
    <p>Η ενδεικτική παραγγελία με σύνολο {money(confirmation)} ολοκληρώθηκε.</p><p>«{disclaimer}».</p>
    <a className="button dark" href="#/shop">Επιστροφή στα προϊόντα <ArrowRight size={17} /></a>
  </div>
  if (!lines.length) return <div className="wrap confirmation"><h1>Το καλάθι σου είναι άδειο</h1><p>«{disclaimer}».</p>
    <a className="button dark" href="#/shop">Δες τα προϊόντα <ArrowRight size={17} /></a></div>
  return <div className="wrap checkout">
    <h1>Δοκιμαστική παραγγελία</h1>
    <p className="checkout-notice"><strong>«{disclaimer}».</strong><br />Χρησιμοποίησε μόνο φανταστικά στοιχεία. Μπορείς να συμπληρώσεις τη φόρμα με έτοιμα παραδείγματα.</p>
    <div className="checkout-layout">
      <form className="checkout-form" onSubmit={submit} noValidate>
        <div className="section-heading"><h2>Στοιχεία παράδοσης</h2><button className="text-link" type="button" onClick={() => {
          setValues(Object.fromEntries(fields.map(field => [field.key, field.sample])))
          setErrors({})
        }}>Χρήση δοκιμαστικών στοιχείων</button></div>
        {fields.map(field => <label key={field.key} htmlFor={'checkout-' + field.key}>
          {field.label}<input id={'checkout-' + field.key} type={field.key === 'email' ? 'email' : 'text'} autoComplete="off"
            inputMode={field.key === 'postal' ? 'numeric' : undefined} required value={values[field.key] ?? ''}
            aria-invalid={Boolean(errors[field.key])} aria-describedby={errors[field.key] ? 'error-' + field.key : undefined}
            onChange={event => { setValues({ ...values, [field.key]: event.target.value }); setErrors({ ...errors, [field.key]: undefined }) }} />
          {errors[field.key] && <span className="field-error" id={'error-' + field.key}>{errors[field.key]}</span>}
        </label>)}
        <button className="button primary" type="submit">Ολοκλήρωση δοκιμής <ArrowRight size={17} /></button>
      </form>
      <aside className="order-summary"><h2>Σύνοψη παραγγελίας</h2>
        {lines.map(line => {
          const item = lookup(line.id)!
          return <div className="order-line" key={cartKey(line)}><img src={photos(item.id)} alt="" width="56" height="56" />
            <div><strong>{item.name} × {line.quantity}</strong><small>{line.color} · {line.size}</small>
              {line.color !== item.colors[0].name && <small>Φωτογραφία σε «{item.colors[0].name}».</small>}</div><strong>{money(item.price * line.quantity)}</strong></div>
        })}<div className="totals"><span>Τελικό σύνολο</span><strong>{money(cartTotal(lines))}</strong></div>
      </aside>
    </div>
  </div>
}