const puppeteer = require('puppeteer-core')
const BASE = process.argv[2] || 'http://localhost:4173/'

async function main() {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu'],
  })
  const page = await browser.newPage()
  await page.setViewport({ width: 390, height: 844 })
  const errors = []
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)) })
  page.on('pageerror', e => errors.push('PAGEERROR: ' + String(e).slice(0, 300)))

  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 45000 })
  await new Promise(r => setTimeout(r, 3500))

  const tests = []
  const t = async (name, fn) => {
    try { tests.push({ name, ok: await fn() }) }
    catch (e) { tests.push({ name, ok: false, err: String(e).slice(0, 200) }) }
  }

  await t('Nav sticky: Guia de viaje -> #guia-salento', async () => {
    return await page.evaluate(() => {
      const a = [...document.querySelectorAll('.tourist-nav a')].find(x => x.getAttribute('href') === '#guia-salento')
      if (!a) return 'no-link'
      a.click()
      return true
    }).then(async r => {
      if (r !== true) return false
      await new Promise(r2 => setTimeout(r2, 1200))
      return page.evaluate(() => {
        const el = document.getElementById('guia-salento')
        return el ? el.getBoundingClientRect().top < window.innerHeight + 150 : false
      })
    })
  })

  await t('Chip categoría Alojamientos filtra grid', async () => {
    await page.evaluate(() => window.scrollTo(0, 0))
    return await page.evaluate(() => {
      const btns = [...document.querySelectorAll('.category-row .category, .category-row button')]
      const b = btns.find(x => /alojamiento/i.test(x.textContent))
      if (!b) return 'no-btn'
      b.click()
      return new Promise(res => setTimeout(() => {
        const cards = document.querySelectorAll('.place-grid .place-card')
        res(cards.length > 0 ? cards.length : 'zero-cards')
      }, 700))
    }).then(r => typeof r === 'number' && r > 0)
  })

  await t('Tarjeta de lugar abre su página', async () => {
    return await page.evaluate(() => {
      const card = document.querySelector('.place-grid .place-card .detail-button')
      if (!card) return 'no-card'
      card.click()
      return true
    }).then(async r => {
      if (r !== true) return false
      await new Promise(r2 => setTimeout(r2, 2500))
      return !page.url().endsWith('4173/') && !page.url().endsWith('4173/#mapa')
    })
  })

  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 30000 })
  await new Promise(r => setTimeout(r, 3000))

  await t('Botón favorito (heart) alterna estado', async () => {
    return await page.evaluate(() => {
      // heart está oculto en grid pero existe; forzar click via JS
      const h = document.querySelector('.place-card .heart-button')
      if (!h) return 'no-heart'
      const before = h.classList.contains('is-favorite')
      h.click()
      return new Promise(res => setTimeout(() => res(!before === h.classList.contains('is-favorite')), 300))
    })
  })

  await t('Don Chucho trigger abre chat', async () => {
    return await page.evaluate(() => {
      const b = document.querySelector('.chucho-trigger')
      if (!b) return 'no-trigger'
      b.click()
      return new Promise(res => setTimeout(() => {
        res(!!document.querySelector('.chucho-widget.open, .enhanced-don-chucho, .chucho-panel, [class*="chucho"]:not(.chucho-trigger)'))
      }, 800))
    })
  })

  await t('Load more muestra más lugares', async () => {
    return await page.evaluate(() => {
      const b = [...document.querySelectorAll('button')].find(x => /ver m.s lugares/i.test(x.textContent))
      if (!b) return 'no-btn'
      const before = document.querySelectorAll('.place-grid .place-card').length
      b.click()
      return new Promise(res => setTimeout(() => {
        res(document.querySelectorAll('.place-grid .place-card').length > before)
      }, 600))
    })
  })

  await t('Buscador directorio filtra sin crash', async () => {
    const before = errors.length
    await page.evaluate(() => {
      const inp = document.querySelector('.directory-search input')
      if (!inp) return
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
      setter.call(inp, 'trucha')
      inp.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await new Promise(r => setTimeout(r, 800))
    return errors.length === before
  })

  await t('Limpiar búsqueda restaura', async () => {
    return await page.evaluate(() => {
      const b = document.querySelector('.directory-search-clear')
      if (!b) return 'no-clear'
      b.click()
      return new Promise(res => setTimeout(() => {
        const inp = document.querySelector('.directory-search input')
        res(inp && inp.value === '')
      }, 400))
    })
  })

  console.log(JSON.stringify({ tests, errors: errors.slice(0, 10) }, null, 2))
  await browser.close()
}
main().catch(e => { console.error('FATAL', e); process.exit(1) })
