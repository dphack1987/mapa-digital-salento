// Smoke test: verifica que los botones del hero y navegación funcionen.
const puppeteer = require('puppeteer-core')

const BASE = process.argv[2] || 'http://localhost:4173/'

async function main() {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu'],
  })
  const page = await browser.newPage()
  await page.setViewport({ width: 390, height: 844 }) // móvil como el usuario

  const errors = []
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)) })
  page.on('pageerror', (e) => errors.push('PAGEERROR: ' + String(e).slice(0, 300)))

  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 45000 })
  await new Promise(r => setTimeout(r, 3500)) // dejar cargar datos

  const report = { url: BASE, errors, tests: [] }

  const t = async (name, fn) => {
    try { report.tests.push({ name, ok: await fn() }) }
    catch (e) { report.tests.push({ name, ok: false, err: String(e).slice(0, 200) }) }
  }

  const scrollY = () => page.evaluate(() => window.scrollY)

  // 1. Botones del hero
  await t('Explorar directorio -> scroll a #pedidos', async () => {
    const y0 = await scrollY()
    await page.evaluate(() => {
      const btns = [...document.querySelectorAll('button, a')]
      const b = btns.find(x => x.textContent.includes('Explorar directorio'))
      if (!b) throw new Error('botón no encontrado')
      b.click()
    })
    await new Promise(r => setTimeout(r, 1200))
    const y1 = await scrollY()
    const inView = await page.evaluate(() => {
      const el = document.getElementById('pedidos')
      if (!el) return 'no-existe'
      const r = el.getBoundingClientRect()
      return r.top < window.innerHeight && r.bottom > 0
    })
    return y1 > y0 || inView === true
  })

  await t('Ver mapa -> scroll a #mapa', async () => {
    await page.evaluate(() => window.scrollTo(0, 0))
    await new Promise(r => setTimeout(r, 400))
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('button, a')].find(x => x.textContent.includes('Ver mapa'))
      if (!b) throw new Error('botón no encontrado')
      b.click()
    })
    await new Promise(r => setTimeout(r, 1200))
    return await page.evaluate(() => {
      const el = document.getElementById('mapa')
      if (!el) return false
      const r = el.getBoundingClientRect()
      return r.top < window.innerHeight + 100
    })
  })

  // 2. Links de servicios del hero (navegación real)
  for (const [label, href] of [
    ['Solicitar domicilios', '/servicios/pedidos-domicilio.html'],
    ['Necesitas transporte', '/servicios/transporte-salento.html'],
    ['Realiza tus reservas', '/servicios/reservas-hoteles.html'],
  ]) {
    await t(`Link ${label} -> ${href}`, async () => {
      await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 30000 })
      await new Promise(r => setTimeout(r, 1500))
      const found = await page.evaluate((h) => {
        const a = [...document.querySelectorAll('a')].find(x => x.getAttribute('href') === h)
        if (!a) return false
        a.click()
        return true
      }, href)
      if (!found) return false
      await new Promise(r => setTimeout(r, 1500))
      return page.url().includes(href.replace('.html', '')) || page.url().includes(href)
    })
  }

  // 3. Chips del hero
  await t('Chip Café filtra', async () => {
    await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 30000 })
    await new Promise(r => setTimeout(r, 2500))
    return await page.evaluate(() => {
      const b = [...document.querySelectorAll('button, a')].find(x => x.textContent.trim() === 'Café')
      if (!b) return 'no-button'
      b.click()
      return new Promise(res => setTimeout(() => {
        const count = document.querySelector('.directory-intro small')
        res(count ? count.textContent : 'no-count')
      }, 600))
    }).then(r => typeof r === 'string' && !r.includes('no-'))
  })

  // 4. Buscador principal
  await t('Buscador hero no crashea', async () => {
    await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 30000 })
    await new Promise(r => setTimeout(r, 2500))
    await page.evaluate(() => {
      const inp = document.querySelector('.home-hero-search input') || document.querySelector('input[type="search"]')
      if (!inp) throw new Error('input no encontrado')
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
      setter.call(inp, 'café')
      inp.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await new Promise(r => setTimeout(r, 800))
    const err = errors.filter(e => /phone|undefined|TypeError/i.test(e))
    return err.length === 0
  })

  // 5. Probar AR ahora -> scroll a mapa
  await t('Probar AR ahora -> #mapa', async () => {
    await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 30000 })
    await new Promise(r => setTimeout(r, 1500))
    return await page.evaluate(() => {
      const b = [...document.querySelectorAll('button, a')].find(x => x.textContent.includes('Probar AR'))
      if (!b) return 'no-button'
      b.click()
      return true
    }).then(async r => {
      if (r !== true) return false
      await new Promise(r2 => setTimeout(r2, 1200))
      return page.evaluate(() => {
        const el = document.getElementById('mapa')
        if (!el) return false
        const rc = el.getBoundingClientRect()
        return rc.top < window.innerHeight + 100
      })
    })
  })

  report.finalUrl = page.url()
  console.log(JSON.stringify(report, null, 2))
  await browser.close()
}

main().catch(e => { console.error('FATAL', e); process.exit(1) })
