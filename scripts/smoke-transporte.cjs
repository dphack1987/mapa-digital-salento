const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: 'new', args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1280, height: 900 });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:4280/servicios/transporte-salento.html', { waitUntil: 'networkidle2' });
  const hero = await p.evaluate(() => {
    const v = document.querySelector('.hero-visual');
    const r = v.getBoundingClientRect();
    const cs = getComputedStyle(v);
    return { h: Math.round(r.height), w: Math.round(r.width), bg: cs.backgroundSize, heroDisplay: getComputedStyle(document.querySelector('.hero')).display };
  });
  console.log('hero:', JSON.stringify(hero));
  await p.click('.tp-opt[data-v="cocora"]');
  await p.click('.tp-opt[data-v="1"]');
  await p.click('.tp-opt[data-v="economico"]');
  await new Promise(r => setTimeout(r, 400));
  const res1 = await p.evaluate(() => ({
    shown: document.getElementById('tpResult').classList.contains('show'),
    title: document.querySelector('#tpResult h3') && document.querySelector('#tpResult h3').textContent,
    cards: document.querySelectorAll('#tpResult .tp-card').length,
    firstTitle: document.querySelector('#tpResult .tp-card strong') && document.querySelector('#tpResult .tp-card strong').textContent
  }));
  console.log('solo+economico:', JSON.stringify(res1));
  await p.click('.tp-opt[data-v="7+"]');
  await new Promise(r => setTimeout(r, 300));
  const res2 = await p.evaluate(() => document.querySelector('#tpResult .tp-card strong').textContent);
  console.log('grupo7+ first card:', res2);
  await p.click('.tp-opt[data-v="aeropuerto"]');
  await p.click('.tp-opt[data-v="comodo"]');
  await new Promise(r => setTimeout(r, 300));
  const res3 = await p.evaluate(() => ({
    cards: document.querySelectorAll('#tpResult .tp-card').length,
    wa: document.querySelector('#tpResult .tp-card a') && document.querySelector('#tpResult .tp-card a').href.slice(0, 90)
  }));
  console.log('aeropuerto:', JSON.stringify(res3));
  await p.screenshot({ path: 'scripts/shot-transporte.png', fullPage: false });
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
