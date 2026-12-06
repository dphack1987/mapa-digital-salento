const puppeteer = require('puppeteer-core')
const BASE = process.argv[2] || 'https://www.salentoalamano.com/'
;(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: 'new', args: ['--no-sandbox'] })
  const p = await b.newPage()
  await p.setViewport({ width: 390, height: 844 })
  const errs = []
  p.on('pageerror', e => errs.push('PAGEERROR: ' + String(e).slice(0, 250)))
  p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE: ' + m.text().slice(0, 250)) })
  await p.goto(BASE, { waitUntil: 'networkidle2', timeout: 60000 })
  await new Promise(r => setTimeout(r, 4000))

  const info1 = await p.evaluate(() => ({
    bundle: [...document.scripts].map(s => s.src).find(s => s.includes('main-')),
    dirInput: !!document.querySelector('.directory-search input'),
    heroInput: !!document.querySelector('.home-hero-search input'),
    cardsBefore: document.querySelectorAll('.place-grid .place-card').length,
  }))
  console.log('STATE:', JSON.stringify(info1))

  // directorio: buscar 'trucha'
  await p.evaluate(() => {
    const inp = document.querySelector('.directory-search input')
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
    s.call(inp, 'trucha'); inp.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await new Promise(r => setTimeout(r, 1200))
  const info2 = await p.evaluate(() => ({
    cardsAfter: document.querySelectorAll('.place-grid .place-card').length,
    empty: !!document.querySelector('.empty-state'),
    bodyText: document.body.innerText.slice(0, 200),
  }))
  console.log('TRAS BUSCAR:', JSON.stringify(info2))
  console.log('ERRORS:', JSON.stringify(errs.slice(0, 8), null, 1))
  await b.close()
})().catch(e => { console.error('FATAL', e); process.exit(1) })
