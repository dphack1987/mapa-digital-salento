// Auditoria multilingue: cambia idioma y mide cuanto texto queda sin traducir
const puppeteer = require('puppeteer-core');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const URL = 'http://localhost:4173/';

// Palabras claramente españolas que no deberían aparecer en UI inglesa/francesa
const ES_MARKERS = [
  /\\b(el|la|los|las|de|del|para|con|por|una|tu|tu negocio|lugares disponibles|directorio local|con whatsapp|ver mapa|explorar directorio|dormir|comer|café|hoy en salento|cerca de ti|qué buscas hoy|sin comisiones|negocios verificados|hazte visible|registra tu negocio|pautas que llegan)/i
];

async function main() {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1366, height: 900 });
  const errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text().slice(0, 200)); });

  await page.goto(URL, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 3500));

  // Busca el selector de idioma (select en el nav)
  const hasSelect = await page.evaluate(() => !!document.querySelector('select'));
  console.log('select encontrado:', hasSelect);

  const results = {};
  for (const lang of ['en', 'fr', 'de', 'pt', 'it', 'ru', 'zh', 'ja', 'ko', 'th', 'vi', 'id', 'ms']) {
    await page.select('select', lang).catch(async () => {
      // quizas el value es el code tipo 'EN'
      await page.evaluate((l) => {
        const s = document.querySelector('select');
        if (s) { s.value = l.toUpperCase(); s.dispatchEvent(new Event('change', { bubbles: true })); }
      }, lang);
    });
    await new Promise(r => setTimeout(r, 1200));
    const data = await page.evaluate(() => {
      const texts = [];
      document.querySelectorAll('h1,h2,h3,p,button,a,span,label,option,small,strong').forEach(el => {
        const t = (el.innerText || el.textContent || '').trim();
        if (t && t.length > 2 && t.length < 300) texts.push(t);
      });
      return { dir: document.documentElement.dir, sample: texts.slice(0, 80).join(' | ') };
    });
    const esHits = ES_MARKERS.reduce((n, re) => n + (re.test(data.sample) ? 1 : 0), 0);
    results[lang] = { dir: data.dir, esMarkerHits: esHits, sample: data.sample.slice(0, 500) };
    console.log(`\n=== ${lang} (dir=${data.dir}) marcadores-es=${esHits}`);
    console.log(data.sample.slice(0, 350));
  }

  console.log('\n=== ERRORES:', errors.length ? errors.slice(0, 10) : 'ninguno');
  await browser.close();
}
main().catch(e => { console.error('FATAL', e); process.exit(1); });
