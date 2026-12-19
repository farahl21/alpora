import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'

const base = process.env.ALPORA_URL ?? 'http://127.0.0.1:4173/'
const browser = await chromium.launch({ channel: process.env.ALPORA_BROWSER || undefined })
const errors = []
const captures = '.qa/screenshots'
await mkdir(captures, { recursive: true })

async function open(page, route = '') {
  await page.goto(base + route)
  await page.locator('main h1:visible').first().waitFor()
}

async function expectCount(locator, count) {
  await assert.doesNotReject(() => locator.count().then(actual => assert.equal(actual, count)))
}

async function inspect(page, name) {
  await page.evaluate(async () => {
    await document.fonts.ready
    const heroSlide = document.querySelector('.winter-hero .bg-cover')
    if (heroSlide) {
      const background = new Image()
      background.src = heroSlide.style.backgroundImage.slice(5, -2)
      await background.decode()
    }
    await Promise.all([...document.images].filter(img => img.getClientRects().length).map(img => {
      img.loading = 'eager'
      return img.decode()
    }))
  })
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, name + ' overflow')
  await page.screenshot({ path: captures + '/' + name + '.png', fullPage: true, animations: 'disabled' })
}

try {
  const animated = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  animated.on('pageerror', error => errors.push(error.message))
  await animated.addInitScript(() => {
    // Keep the snowfall's horizontal drift at zero so pointer movement can be measured in isolation.
    const fillRect = CanvasRenderingContext2D.prototype.fillRect
    CanvasRenderingContext2D.prototype.fillRect = function (...args) {
      if (this.canvas.width === 64 && this.canvas.height === 64 && !this.canvas.isConnected) {
        const random = Math.random
        let sample = 0
        Math.random = () => {
          const value = sample % 7 === 2 ? 0.75 : 0.5
          if (++sample === 2800) Math.random = random
          return value
        }
      }
      return fillRect.apply(this, args)
    }
    window.snowParticleX = []
    window.medianSnowX = () => [...window.snowParticleX].sort((a, b) => a - b)[Math.floor(window.snowParticleX.length / 2)]
    const drawImage = CanvasRenderingContext2D.prototype.drawImage
    CanvasRenderingContext2D.prototype.drawImage = function (sprite, x, ...rest) {
      if (this.canvas.matches('.winter-hero canvas')) window.snowParticleX.push(x)
      return drawImage.call(this, sprite, x, ...rest)
    }
    const clearRect = CanvasRenderingContext2D.prototype.clearRect
    CanvasRenderingContext2D.prototype.clearRect = function (...args) {
      if (this.canvas.matches('.winter-hero canvas')) window.snowParticleX = []
      return clearRect.apply(this, args)
    }
  })
  await open(animated)
  const hero = animated.locator('.winter-hero')
  const slides = hero.locator('.bg-cover')
  await expectCount(slides, 3)
  const loaded = await slides.evaluateAll(async elements => Promise.all(elements.map(async element => {
    const image = new Image()
    image.src = element.style.backgroundImage.slice(5, -2)
    await image.decode()
    return image.naturalWidth
  })))
  assert.ok(loaded.every(width => width > 0))
  const firstFrame = await hero.locator('canvas').evaluate(canvas => canvas.toDataURL())
  await animated.waitForFunction(() => window.snowParticleX.length > 200)
  const firstParticleX = await animated.evaluate(() => window.medianSnowX())
  await animated.mouse.move(1350, 360)
  await animated.waitForFunction(x => window.medianSnowX() > x + 12, firstParticleX, { timeout: 5000 })
  const rightParticleX = await animated.evaluate(() => window.medianSnowX())
  await animated.mouse.move(40, 360)
  await animated.waitForFunction(x => window.medianSnowX() < x - 12, rightParticleX, { timeout: 5000 })
  await animated.waitForFunction(value => document.querySelector('.winter-hero canvas').toDataURL() !== value, firstFrame)
  const frames = await slides.first().evaluate(element => element.getAnimations()[0].effect.getKeyframes().map(frame => frame.transform))
  assert.deepEqual(frames, ['scale(1.04) translate(0%, 0%)', 'scale(1.18) translate(-2%, -1.5%)'])
  await animated.waitForFunction(() => {
    const [, slide] = document.querySelectorAll('.winter-hero .bg-cover')
    const opacity = Number(getComputedStyle(slide).opacity)
    return opacity > 0 && opacity < 1
  }, null, { timeout: 10000 })
  await animated.waitForFunction(() => Number(getComputedStyle(document.querySelectorAll('.winter-hero .bg-cover')[2]).opacity) > 0, null, { timeout: 10000 })
  await hero.getByRole('link', { name: 'Ανακάλυψε τη συλλογή' }).click()
  await animated.locator('#home-collection').getByRole('link', { name: 'Όλα τα προϊόντα' }).click()
  const photo = animated.locator('.direction-aware-hover').first()
  await photo.scrollIntoViewIfNeeded()
  const box = await photo.boundingBox()
  await animated.mouse.move(box.x - 6, box.y + box.height / 2)
  await animated.mouse.move(box.x + 3, box.y + box.height / 2)
  assert.equal(await photo.getAttribute('data-direction'), 'left')
  await animated.waitForFunction(() => getComputedStyle(document.querySelector('.direction-aware-hover img')).transform !== 'none')
  await animated.close()
  console.log('PASS three original images decoded, canvas snowfall and pointer parallax, Ken Burns zoom/pan, crossfades, and directional product image motion')

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', response => { if (response.status() >= 400) errors.push(response.status() + ' ' + response.url()) })
  await open(page)
  await inspect(page, 'home-1440')
  await page.getByRole('link', { name: 'Ανακάλυψε τη συλλογή' }).click()
  const collection = page.getByRole('region', { name: 'Shop the Collection' })
  await expectCount(collection.locator('.collection-card'), 8)
  await expectCount(page.locator('.product-card'), 0)
  assert.equal(await collection.evaluate(element => document.activeElement === element), true)
  assert.equal(await collection.evaluate(element => element.getBoundingClientRect().top < innerHeight), true)
  assert.equal(new URL(page.url()).hash, '')
  await page.locator('.winter-hero').getByRole('link', { name: 'Adventure Finder' }).click()
  await page.getByRole('heading', { name: 'Πού θα πας;' }).waitFor()
  await page.getByRole('navigation', { name: 'Κύρια πλοήγηση' }).getByRole('link', { name: 'Προϊόντα', exact: true }).click()
  await page.getByRole('heading', { name: 'Όλα τα προϊόντα' }).waitFor()
  await expectCount(page.locator('.product-card'), 12)
  await inspect(page, 'shop-1440')
  await page.getByRole('button', { name: 'Αναζήτηση', exact: true }).click()
  await page.getByRole('searchbox', { name: 'Λέξη αναζήτησης' }).fill('TrailStep')
  await page.getByRole('dialog').getByRole('button', { name: 'Αναζήτηση', exact: true }).click()
  await page.getByRole('heading', { name: 'TrailStep', exact: true }).waitFor()
  const search = page.getByRole('searchbox', { name: 'Αναζήτηση προϊόντων' })
  await search.fill('ρυθμιζόμενες μανσέτες')
  await expectCount(page.locator('.product-card'), 1)
  await page.getByRole('heading', { name: 'Glacier Peak' }).waitFor()
  await search.clear()
  const filters = page.locator('.filter-sidebar')
  await filters.getByLabel('Κατηγορία').selectOption({ label: 'Αξεσουάρ' })
  await filters.getByLabel('Μέγεθος').selectOption('M')
  await expectCount(page.locator('.product-card'), 1)
  await page.getByRole('heading', { name: 'FrostGrip' }).waitFor()
  await filters.getByLabel('Έως').fill('20')
  await page.getByText('Δεν βρέθηκαν προϊόντα').waitFor()
  await filters.getByRole('button', { name: 'Επαναφορά φίλτρων' }).click()
  await expectCount(page.locator('.product-card'), 12)
  await page.getByLabel('Ταξινόμηση').selectOption('asc')
  assert.equal(await page.locator('.product-card h3').first().innerText(), 'Alpine Merino')
  await page.getByLabel('Ταξινόμηση').selectOption('desc')
  assert.equal(await page.locator('.product-card h3').first().innerText(), 'Glacier Peak')
  await page.getByLabel('Ταξινόμηση').selectOption('name')
  assert.equal(await page.locator('.product-card h3').first().innerText(), 'Alpine Merino')
  console.log('PASS 12 products, description search, combined category/size/price filters, empty and reset, three sorts')

  await page.getByRole('link', { name: 'AlpineShell Pro', exact: true }).click()
  await page.getByRole('heading', { name: 'AlpineShell Pro', exact: true }).waitFor()
  await inspect(page, 'detail-1440')
  await page.getByRole('button', { name: 'Λεπτομέρεια', exact: true }).click()
  assert.equal(await page.locator('.gallery-image img').getAttribute('class'), 'zoomed')
  await page.getByRole('button', { name: 'Προσθήκη στα αγαπημένα — AlpineShell Pro' }).click()
  await page.getByRole('link', { name: 'Αγαπημένα', exact: true }).click()
  await page.getByRole('heading', { name: 'Τα αγαπημένα σου' }).waitFor()
  await page.reload()
  await page.getByRole('link', { name: 'AlpineShell Pro', exact: true }).click()
  await page.getByRole('heading', { name: 'AlpineShell Pro', exact: true }).waitFor()
  await page.getByRole('button', { name: 'Προσθήκη στο καλάθι' }).click()
  await page.getByText('Επίλεξε μέγεθος πριν προσθέσεις το προϊόν.').waitFor()
  assert.equal(await page.locator('#size-0').evaluate(element => element === document.activeElement), true)
  await page.getByRole('radio', { name: 'M', exact: true }).check()
  await page.getByRole('button', { name: 'Προσθήκη στο καλάθι' }).click()
  const bag = page.getByRole('dialog')
  await bag.getByText('AlpineShell Pro προστέθηκε στο καλάθι.').waitFor()
  await bag.getByRole('button', { name: 'Αύξηση ποσότητας — AlpineShell Pro M' }).click()
  assert.match(await bag.locator('.totals strong').innerText(), /299,80/)
  await bag.getByRole('button', { name: 'Μείωση ποσότητας — AlpineShell Pro M' }).click()
  assert.match(await bag.locator('.totals strong').innerText(), /149,90/)
  await page.keyboard.press('Escape')
  await bag.waitFor({ state: 'hidden' })
  await page.getByRole('radio', { name: 'L', exact: true }).check()
  await page.getByRole('radio', { name: 'Ανθρακί', exact: true }).check()
  await page.getByRole('button', { name: 'Προσθήκη στο καλάθι' }).click()
  await bag.getByText('Ανθρακί · L').waitFor()
  await bag.getByText('Φωτογραφία σε «Σκουριά».').waitFor()
  await expectCount(bag.locator('.cart-line'), 2)
  await page.reload()
  await page.getByRole('button', { name: 'Άνοιγμα καλαθιού (2)' }).click()
  await bag.getByText('Ανθρακί · L').waitFor()
  await bag.getByText('Φωτογραφία σε «Σκουριά».').waitFor()
  await bag.getByRole('button', { name: 'Αφαίρεση — AlpineShell Pro M' }).click()
  await expectCount(bag.locator('.cart-line'), 1)
  await bag.getByRole('link', { name: 'Δοκιμαστική παραγγελία' }).click()
  await page.getByRole('heading', { name: 'Δοκιμαστική παραγγελία' }).waitFor()
  await page.getByText('Φωτογραφία σε «Σκουριά».').waitFor()
  await inspect(page, 'checkout-1440')
  await page.getByRole('button', { name: 'Ολοκλήρωση δοκιμής' }).click()
  await expectCount(page.locator('.checkout-form .field-error'), 5)
  await page.getByRole('button', { name: 'Χρήση δοκιμαστικών στοιχείων' }).click()
  await page.getByLabel('Email', { exact: true }).fill('invalid')
  await page.getByRole('button', { name: 'Ολοκλήρωση δοκιμής' }).click()
  await page.getByText('Χρησιμοποίησε μορφή όπως anna@example.com.').waitFor()
  await page.getByRole('button', { name: 'Χρήση δοκιμαστικών στοιχείων' }).click()
  await page.getByRole('button', { name: 'Ολοκλήρωση δοκιμής' }).click()
  await page.getByRole('heading', { name: 'Η δοκιμή ολοκληρώθηκε!' }).waitFor()
  await page.getByRole('button', { name: 'Άνοιγμα καλαθιού (0)' }).waitFor()
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('alpora-cart'))), [])
  assert.equal(await page.evaluate(() => JSON.stringify(localStorage).includes('anna@example.com')), false)
  await page.reload()
  await page.getByRole('heading', { name: 'Το καλάθι σου είναι άδειο' }).waitFor()
  await page.getByRole('link', { name: 'Αγαπημένα', exact: true }).click()
  await page.getByRole('button', { name: 'Αφαίρεση από αγαπημένα — AlpineShell Pro' }).click()
  await page.getByRole('heading', { name: 'Δεν έχεις αποθηκεύσει προϊόντα' }).waitFor()
  console.log('PASS product and gallery, required size, variants, add/update/remove/total, persistence, checkout validation/confirmation/empty, saved favorites')

  await open(page, '#/finder')
  await page.locator('.finder-options').getByRole('radio', { name: 'Χιόνι & σκι', exact: true }).check()
  await page.getByRole('button', { name: 'Συνέχεια' }).click()
  await page.getByRole('radio', { name: 'Χειμερινός ρουχισμός', exact: true }).check()
  await page.getByRole('button', { name: 'Συνέχεια' }).click()
  await page.getByRole('button', { name: 'Δες τις προτάσεις' }).click()
  await page.getByRole('heading', { name: 'Οι προτάσεις σου' }).waitFor()
  await page.locator('.finder-results').getByRole('link', { name: 'Summit Down', exact: true }).waitFor()
  assert.match(await page.locator('.finder-stage .totals strong').innerText(), /149,80/)
  await page.getByRole('button', { name: 'Πίσω' }).click()
  await page.locator('#budget').focus()
  await page.keyboard.press('End')
  await page.getByRole('button', { name: 'Δες τις προτάσεις' }).click()
  await page.locator('.compare summary').click()
  await page.locator('.compare').getByText(/Summit Down/).waitFor()
  await inspect(page, 'finder-1440')
  await page.locator('.finder-results').getByRole('link', { name: 'Glacier Peak', exact: true }).click()
  await page.getByRole('link', { name: 'Επιστροφή στο Adventure Finder' }).click()
  await page.getByRole('heading', { name: 'Οι προτάσεις σου' }).waitFor()
  await page.getByRole('button', { name: 'Από την αρχή' }).click()
  await page.getByRole('heading', { name: 'Πού θα πας;' }).waitFor()
  console.log('PASS finder relevance, combined budget, edit, compare, product return, restart')

  for (const width of [768, 390]) {
    const mobile = await browser.newPage({ viewport: { width, height: 850 }, reducedMotion: 'reduce', isMobile: true, hasTouch: true })
    mobile.on('pageerror', error => errors.push(error.message))
    await open(mobile)
    await inspect(mobile, 'home-' + width)
    await mobile.getByRole('button', { name: 'Μενού', exact: true }).click()
    await mobile.getByRole('navigation', { name: 'Πλοήγηση κινητού' }).getByRole('link', { name: 'Χιόνι & Σκι' }).click()
    await mobile.getByRole('heading', { name: 'Χιόνι & σκι', exact: true }).waitFor()
    await mobile.getByRole('button', { name: 'Φίλτρα', exact: true }).click()
    await mobile.getByRole('dialog').getByLabel('Μέγεθος').selectOption('M')
    await mobile.getByRole('button', { name: 'Προβολή προϊόντων (6)' }).click()
    await expectCount(mobile.locator('.product-card'), 6)
    await inspect(mobile, 'shop-' + width)
    await mobile.getByRole('link', { name: 'AlpineShell Pro', exact: true }).click()
    await mobile.getByRole('heading', { name: 'AlpineShell Pro', exact: true }).waitFor()
    await inspect(mobile, 'detail-' + width)
    if (width === 390) {
      await mobile.getByRole('radio', { name: 'M', exact: true }).check()
      await mobile.getByRole('button', { name: 'Προσθήκη στο καλάθι' }).click()
      await mobile.getByRole('dialog').getByRole('link', { name: 'Δοκιμαστική παραγγελία' }).click()
      await mobile.getByRole('heading', { name: 'Δοκιμαστική παραγγελία' }).waitFor()
      await inspect(mobile, 'checkout-390')
      await open(mobile, '#/finder')
      await mobile.getByRole('heading', { name: 'Πού θα πας;' }).waitFor()
      await inspect(mobile, 'finder-390')
    }
    await mobile.close()
  }
  assert.deepEqual(errors, [])
  console.log('PASS mobile menu/filters, images decode, no horizontal overflow (390, 768, 1440), no page errors or desktop HTTP errors')
} finally {
  await browser.close()
}
