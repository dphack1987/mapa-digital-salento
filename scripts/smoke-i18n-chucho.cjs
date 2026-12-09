// Smoke: detección de idioma + Don Chucho respondiendo en ese idioma
const puppeteer = require('puppeteer-core')
const BASE = process.argv[2] || 'https://www.salentoalamano.com/'
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'

async function run(langFlag, label) {
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', `--lang=${langFlag}`],
  })
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(String(e).slice(0, 120)))
  try {
    await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 45000 })
    await new Promise(r => setTimeout(r, 5000))

    const state = await page.evaluate(() => ({
      htmlLang: document.documentElement.lang,
      h1: (document.querySelector('#home-hero-title') || {}).textContent || '',
      langSelect: (document.querySelector('select[aria-label]') || {}).value || null,
      chuchoBtn: !!document.querySelector('.chucho-trigger'),
    }))

    // abrir chat
    await page.click('.chucho-trigger').catch(() => {})
    await new Promise(r => setTimeout(r, 3500))
    const chatOpen = await page.evaluate(() => {
      const w = document.querySelector('.chucho-window, .don-chucho, [class*="chucho"]')
      const input = [...document.querySelectorAll('input')].find(i => i.offsetParent)
      return { window: !!w, input: input ? (input.placeholder || input.type) : null }
    })

    // preguntar algo y leer respuesta
    let reply = ''
    if (chatOpen.input) {
      const sel = await page.$('input')
      const inputs = await page.$$('input')
      let target = null
      for (const i of inputs) {
        if (await i.evaluate(el => el.offsetParent !== null)) { target = i; break }
      }
      if (target) {
        await target.type('¿Cómo llego al Valle del Cocora?', { delay: 10 })
        await page.keyboard.press('Enter')
        await new Promise(r => setTimeout(r, 9000))
        reply = await page.evaluate(() => {
          const msgs = [...document.querySelectorAll('.chat-bubble, .message, [class*="bubble"]')]
          return msgs.length ? msgs[msgs.length - 1].innerText.slice(0, 300) : ''
        })
      }
    }

    console.log(`\n=== ${label} ===`)
    console.log('htmlLang:', state.htmlLang, '| select:', state.langSelect, '| h1:', state.h1.slice(0, 45))
    console.log('chucho trigger:', state.chuchoBtn, '| chat:', JSON.stringify(chatOpen))
    console.log('reply:', reply.slice(0, 200) || '(sin respuesta)')
    console.log('errors:', errors.length ? errors.slice(0, 2) : 'none')
  } catch (e) {
    console.log(`\n=== ${label} === FAIL`, String(e).slice(0, 200))
  }
  await browser.close()
}

async function main() {
  await run('es-CO', 'Español (Colombia)')
  await run('en-US', 'English (US)')
  await run('de-DE', 'Deutsch (DE)')
}
main()
