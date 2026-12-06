const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: 'new', args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.goto('http://localhost:4173/', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 3000));
  const info = await p.evaluate(() => [...document.querySelectorAll('select')].map(s => ({ aria: s.getAttribute('aria-label'), value: s.value, n: s.options.length })));
  console.log(JSON.stringify(info));
  await p.select('select[aria-label="Cambiar idioma"]', 'en');
  await new Promise(r => setTimeout(r, 1500));
  const h1 = await p.evaluate(() => document.querySelector('h1')?.innerText);
  const body = await p.evaluate(() => document.body.innerText.slice(0, 800));
  console.log('H1:', h1);
  console.log(body);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
