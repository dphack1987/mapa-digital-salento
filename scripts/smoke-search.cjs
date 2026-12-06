const puppeteer = require('puppeteer-core')
const BASE = process.argv[2] || 'http://localhost:4173/'

const QUERIES = ['trucha', 'cafe', 'hotel', 'artesan', 'cocora', 'zzz-no-existe', 'a', '  ', 'ñandú', '<script>', 'cabalgatas', 'camping', 'restaurante', 'don chucho', 'wifi', 'pintar']

async function typeAndWait(page, sel, text) {
  await page.evaluate((s, v) => {
    const inp = document.querySelector(s)
    if (!inp) return 'NO_INPUT'
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
    setter.call(inp, v)
    inp.dispatchEvent(new Event('input', { bubbles: true }))
    return 'ok'
  }, sel, text)
  await new Promise(r => setTimeout(r, 700))
}

async function countCards(page) {
  return page.evaluate(() => document.querySelectorAll('.place-grid .place-card, .provider-card').length)
}

async function main() {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu'],
  })
  const page = await browser.newPage()
  await page.setViewport({ width: 390, height: 844 })
  const errors = []
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 250)) })
  page.on('pageerror', e => errors.push('PAGEERROR: ' + String(e).slice(0, 300)))

  const results = []
  const t = async (name, fn) => {
    const before = errors.length
    try { const r = await fn(); results.push({ name, ok: errors.length === before ? true : 'ERRORS', detail: r }) }
    catch (e) { results.push({ name, ok: false, detail: String(e).slice(0, 200) }) }
  }

  // ===== HOME =====
  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 45000 })
  await new Promise(r => setTimeout(r, 3500))

  // Hero search input — find it
  const heroSel = await page.evaluate(() => {
    const inputs = [...document.querySelectorAll('input[type="search"], input[type="text"], input:not([type])')]
    const hero = inputs.find(i => (i.placeholder || '').toLowerCase().includes('qué buscas') || (i.placeholder || '').includes('café'))
    if (hero) { hero.id = 'smoke-hero-search'; return '#smoke-hero-search' }
    const dir = document.querySelector('.directory-search input')
    if (dir) { dir.id = 'smoke-dir-search'; return '#smoke-dir-search' }
    return null
  })
  results.push({ name: 'Input de búsqueda encontrado', ok: !!heroSel, detail: heroSel })

  if (heroSel) {
    for (const q of QUERIES) {
      await t(`Hero search "${q}"`, async () => {
        await typeAndWait(page, heroSel, q)
        // wait for possible navigation/results
        await new Promise(r => setTimeout(r, 500))
        const url = page.url()
        return { url }
      })
    }
    // clear
    await page.evaluate((s) => { const i = document.querySelector(s); if (i) { i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })) } }, heroSel)
  }

  // Directory search
  const dirSel = '.directory-search input'
  const hasDir = await page.evaluate((s) => !!document.querySelector(s), dirSel)
  if (hasDir) {
    for (const q of QUERIES) {
      await t(`Dir search "${q}"`, async () => {
        await typeAndWait(page, dirSel, q)
        const n = await countCards(page)
        return { cards: n }
      })
    }
    await page.evaluate((s) => { const i = document.querySelector(s); if (i) { i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })) } }, dirSel)
    await new Promise(r => setTimeout(r, 400))
  } else {
    results.push({ name: 'Directory search existe', ok: false, detail: 'no input' })
  }

  // ===== CATEGORY PAGES =====
  const catPages = ['alojamientos', 'restaurantes', 'cafes', 'coffee-tours', 'experiencias', 'atractivos-turisticos', 'artesanias', 'tiendas', 'servicios', 'camping', 'eventos', 'reservas-naturales', 'restaurante-bar', 'postres-y-dulces-tipicos']
  for (const cat of catPages) {
    await t(`Categoría ${cat}: búsqueda`, async () => {
      await page.goto(`${BASE}categorias/${cat}.html`, { waitUntil: 'networkidle2', timeout: 30000 })
      await new Promise(r => setTimeout(r, 1200))
      const has = await page.evaluate(() => !!document.getElementById('cat-search'))
      if (!has) return 'sin cat-search'
      for (const q of ['a', 'hotel', 'zzz-no-existe', 'trucha']) {
        await page.evaluate((v) => {
          const inp = document.getElementById('cat-search')
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
          setter.call(inp, v)
          inp.dispatchEvent(new Event('input', { bubbles: true }))
        }, q)
        await new Promise(r => setTimeout(r, 350))
      }
      const n = await page.evaluate(() => document.querySelectorAll('.provider-card').length)
      return { providerCards: n }
    })
  }

  console.log(JSON.stringify({ results, errors: errors.slice(0, 15) }, null, 2))
  await browser.close()
}
main().catch(e => { console.error('FATAL', e); process.exit(1) })
