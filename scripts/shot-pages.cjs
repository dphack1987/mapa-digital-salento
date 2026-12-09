const puppeteer = require('puppeteer-core')
const BASE = 'http://localhost:8899'
const pages = [
  ['doorway-cocora', '/valle-cocora-accesible-100.html'],
  ['doorway-chucho', '/don-chucho-asistente.html'],
  ['pautante-cafe', '/paginas-pautantes/cafe-aroma-de-campo/'],
  ['pautante-hotel', '/paginas-pautantes/hotel-boutique-casa-salento/'],
  ['conservacion', '/conservacion-salento.html'],
]
async function main() {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new', args: ['--no-sandbox', '--disable-gpu'],
  })
  for (const [name, path] of pages) {
    const page = await browser.newPage()
    await page.setViewport({ width: 1280, height: 900 })
    const errors = []
    page.on('pageerror', e => errors.push(String(e).slice(0, 150)))
    try {
      await page.goto(BASE + path, { waitUntil: 'networkidle2', timeout: 30000 })
      await new Promise(r => setTimeout(r, 1200))
      await page.screenshot({ path: `E:/Temp/shot-${name}.png` })
      const imgs = await page.evaluate(() => [...document.images].filter(i => i.complete && i.naturalWidth > 0).length)
      const broken = await page.evaluate(() => [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src).slice(0, 5))
      console.log(name, '| ok imgs:', imgs, '| broken:', broken.length, broken, '| errors:', errors)
    } catch (e) { console.log(name, 'FAIL', String(e).slice(0, 200)) }
    await page.close()
  }
  await browser.close()
}
main()
