const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: 'new', args: ['--no-sandbox'] });
  const p = await b.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push('PAGEERROR: ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE: ' + m.text()); });
  await p.goto('http://localhost:4280/paginas-pautantes/shalem-restaurante-bar/', { waitUntil: 'networkidle2' });
  console.log('menu cards:', await p.$$eval('.menu-card', els => els.length));
  await p.click('[data-action="inc"][data-id="1"]');
  await p.click('[data-action="inc"][data-id="7"]');
  await new Promise(r => setTimeout(r, 400));
  const bar = await p.$eval('#cartFloat', el => ({ vis: el.classList.contains('visible'), txt: el.textContent.trim().slice(0, 90) }));
  console.log('cart bar:', JSON.stringify(bar));
  await p.click('#cartFloat');
  await new Promise(r => setTimeout(r, 400));
  const modal = await p.evaluate(() => {
    const m = document.querySelector('#cartModal');
    return {
      open: m.classList.contains('open'),
      checkout: !!document.querySelector('.pc-checkout'),
      deliveryOpts: document.querySelectorAll('.pc-delivery-opt').length,
      items: document.querySelectorAll('.cart-item').length,
      total: document.querySelector('#cartModalTotal') && document.querySelector('#cartModalTotal').textContent
    };
  });
  console.log('modal:', JSON.stringify(modal));
  await p.click('.pc-delivery-opt input[value="hotel"]');
  await new Promise(r => setTimeout(r, 200));
  const hotelVisible = await p.$eval('.pc-detail-field[data-for="hotel"]', el => !el.hidden);
  console.log('hotel field visible:', hotelVisible);
  await p.type('.pc-name', 'Gloria Test');
  await p.type('.pc-phone', '3001234567');
  await p.type('.pc-detail-field[data-for="hotel"] input', 'Hotel Salento Real hab 204');
  const waUrl = await p.evaluate(() => {
    let captured = null;
    const orig = window.open;
    window.open = (u) => { captured = u; return null; };
    document.querySelector('#sendWhatsApp').click();
    window.open = orig;
    return captured;
  });
  console.log('whatsapp:', waUrl ? decodeURIComponent(waUrl).replace(/\n/g, ' | ').slice(0, 600) : 'NONE');
  const usd = await p.evaluate(async () => {
    document.querySelector('.currency-switch [data-cur="USD"]').click();
    await new Promise(r => setTimeout(r, 300));
    return { bar: document.querySelector('#cartTotal').textContent, item: document.querySelector('.menu-card .price').textContent };
  });
  console.log('USD:', JSON.stringify(usd));
  await p.keyboard.press('Escape');
  await p.click('#closeCart').catch(() => {});
  await p.evaluate(() => document.getElementById('cartModal').classList.remove('open'));
  await p.click('.menu-card[data-pc-item="2"] .menu-card-body h3');
  await new Promise(r => setTimeout(r, 400));
  const sheet = await p.evaluate(() => ({
    open: !!document.querySelector('.pc-sheet-overlay.open'),
    name: document.querySelector('.pc-sheet-name') && document.querySelector('.pc-sheet-name').textContent,
    price: document.querySelector('.pc-sheet-price') && document.querySelector('.pc-sheet-price').textContent.trim()
  }));
  console.log('item sheet:', JSON.stringify(sheet));
  await p.click('.pc-sheet-qty [data-q="1"]');
  await p.click('.pc-sheet-add');
  await new Promise(r => setTimeout(r, 500));
  const after = await p.evaluate(() => ({
    toast: document.getElementById('pcToast') && document.getElementById('pcToast').textContent,
    bar: document.getElementById('cartTotal').textContent,
    sheetClosed: !document.querySelector('.pc-sheet-overlay.open')
  }));
  console.log('after add:', JSON.stringify(after));
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
