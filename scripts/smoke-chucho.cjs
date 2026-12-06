const puppeteer = require('puppeteer-core')
const BASE = process.argv[2] || 'http://localhost:4173/'
const QUERIES = process.argv[3] ? JSON.parse(process.argv[3]) : [
  'hola', 'qué hacer en Salento', 'cómo llego a Cocora', 'cuánto cuesta entrar al valle',
  'dónde comer trucha', 'hoteles baratos', 'itinerario 3 días', 'cabalgata',
  'cuánto cuesta el dólar', 'dónde comprar artesanías', 'qué hago hoy', 'farmacia',
  'precio', 'y qué más', 'no entiendo', 'plan de 2 días', 'sim card', 'cascada',
]
;(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: 'new', args: ['--no-sandbox'] })
  const p = await b.newPage()
  await p.setViewport({ width: 390, height: 844 })
  const errs = []
  p.on('pageerror', e => errs.push(String(e).slice(0, 200)))
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)) })
  await p.goto(BASE, { waitUntil: 'networkidle2', timeout: 60000 })
  await new Promise(r => setTimeout(r, 4000))

  await p.evaluate(() => { const btn = document.querySelector('.chucho-trigger'); if (btn) btn.click() })
  await new Promise(r => setTimeout(r, 4000))

  const hasChat = await p.evaluate(() => !!document.querySelector('.enhanced-don-chucho .input-area input'))
  console.log('chat abierto:', hasChat)
  if (!hasChat) { console.log('ERRORS:', JSON.stringify(errs.slice(0, 6))); await b.close(); return }

  // apagar voz para no frenar por TTS
  await p.evaluate(() => { const v = document.querySelector('.voice-toggle'); if (v) v.click() })

  const countAssistant = () => p.evaluate(() => document.querySelectorAll('.chat-message.assistant .chat-bubble').length)

  for (const q of QUERIES) {
    const before = await countAssistant()
    const t0 = Date.now()
    await p.evaluate((query) => {
      const inp = document.querySelector('.enhanced-don-chucho .input-area input')
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
      setter.call(inp, query)
      inp.dispatchEvent(new Event('input', { bubbles: true }))
      inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    }, q)
    await p.waitForFunction((prev) => document.querySelectorAll('.chat-message.assistant .chat-bubble').length > prev, { timeout: 20000 }, before).catch(() => {})
    await new Promise(r => setTimeout(r, 600))
    const ms = Date.now() - t0
    const last = await p.evaluate(() => {
      const bubbles = [...document.querySelectorAll('.chat-message.assistant .chat-bubble')]
      return bubbles.length ? bubbles[bubbles.length - 1].innerText.trim() : ''
    })
    console.log(`\nQ: ${q}  (${ms}ms)\nA: ${String(last).slice(0, 220).replace(/\n/g, ' | ')}`)
  }
  console.log('\nERRORS:', JSON.stringify(errs.slice(0, 8)))
  await b.close()
})().catch(e => { console.error('FATAL', e); process.exit(1) })
