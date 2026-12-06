const puppeteer = require('puppeteer-core')
const BASE = process.argv[2] || 'https://www.salentoalamano.com/'
;(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: 'new', args: ['--no-sandbox'] })
  const p = await b.newPage()
  const errs = []
  p.on('pageerror', e => errs.push('PAGEERROR: ' + String(e).slice(0, 200)))
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)) })
  await p.goto(BASE, { waitUntil: 'networkidle2', timeout: 45000 })
  await new Promise(r => setTimeout(r, 3500))
  const bundle = await p.evaluate(() => { const m = [...document.scripts].map(s => s.src).find(s => s.includes('main-')); return m })
  console.log('bundle:', bundle)
  // hero search
  await p.evaluate(() => {
    const inp = document.querySelector('.directory-search input')
    if (!inp) return
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
    s.call(inp, 'trucha'); inp.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await new Promise(r => setTimeout(r, 1500))
  // click a result card if present (this is where adaptPlaceForCompatibility crashed)
  const clicked = await p.evaluate(() => {
    const card = document.querySelector('.place-grid .place-card, .provider-card')
    if (card) { card.click(); return true } return false
  })
  await new Promise(r => setTimeout(r, 1500))
  console.log('card clicked:', clicked, '| url:', p.url())
  console.log('errors:', JSON.stringify(errs.slice(0, 6), null, 1))
  await b.close()
})().catch(e => { console.error('FATAL', e); process.exit(1) })
