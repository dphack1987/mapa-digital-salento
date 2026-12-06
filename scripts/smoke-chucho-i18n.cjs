// Don Chucho multilingue: preguntas en varios idiomas con UI en español y en aleman
const puppeteer = require('puppeteer-core')
const BASE = 'http://localhost:4173/'

const SCENARIOS = [
  { ui: 'es', label: 'UI=ES', queries: [
    'where can I eat trout', 'how much is the dollar', 'where is the bus station',
    'what is there to do', 'good morning', 'how are you', 'recommend a hotel',
    'wie komme ich nach Cocora', 'combien coute le cafe', 'quanto costa il tour',
    '咖啡多少钱', '火车站在哪里', 'wo ist der bahnhof', 'quand partir',
  ]},
  { ui: 'de', label: 'UI=DE', queries: [
    'was kann ich in Salento machen', 'wie komme ich zum Cocora', 'guten tag',
    'where is the pharmacy', 'wie viel kostet der Eintritt',
  ]},
  { ui: 'zh', label: 'UI=ZH', queries: [
    '你好', '科科拉谷怎么走', '咖啡多少钱', '有什么好吃的', '酒店推荐',
  ]},
  { ui: 'ja', label: 'UI=JA', queries: [
    'こんにちは', 'ココラバレーへの行き方', 'コーヒーの値段',
  ]},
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

  const openChat = async () => {
    await p.evaluate(() => { const btn = document.querySelector('.chucho-trigger'); if (btn) btn.click() })
    await new Promise(r => setTimeout(r, 3500))
    return p.evaluate(() => !!document.querySelector('.enhanced-don-chucho .input-area input'))
  }
  const setLang = (l) => p.select('select[aria-label="Cambiar idioma"]', l).catch(() => {})
  const ask = async (q) => {
    const before = await p.evaluate(() => document.querySelectorAll('.chat-message.assistant .chat-bubble').length)
    await p.evaluate((query) => {
      const inp = document.querySelector('.enhanced-don-chucho .input-area input')
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
      setter.call(inp, query)
      inp.dispatchEvent(new Event('input', { bubbles: true }))
      inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    }, q)
    await p.waitForFunction((prev) => document.querySelectorAll('.chat-message.assistant .chat-bubble').length > prev, { timeout: 20000 }, before).catch(() => {})
    await new Promise(r => setTimeout(r, 500))
    return p.evaluate(() => {
      const bubbles = [...document.querySelectorAll('.chat-message.assistant .chat-bubble')]
      return bubbles.length ? bubbles[bubbles.length - 1].innerText.trim() : ''
    })
  }

  let chatOpen = await openChat()
  console.log('chat abierto:', chatOpen)
  if (!chatOpen) { console.log('ERRORS:', JSON.stringify(errs.slice(0, 6))); await b.close(); return }
  await p.evaluate(() => { const v = document.querySelector('.voice-toggle'); if (v) v.click() })

  for (const sc of SCENARIOS) {
    await setLang(sc.ui)
    await new Promise(r => setTimeout(r, 800))
    console.log(`\n########## ${sc.label} ##########`)
    for (const q of sc.queries) {
      const a = await ask(q)
      console.log(`Q[${q}]\nA: ${String(a).slice(0, 200).replace(/\n/g, ' | ')}\n`)
    }
  }
  console.log('ERRORS:', JSON.stringify(errs.slice(0, 8)))
  await b.close()
})().catch(e => { console.error('FATAL', e); process.exit(1) })
