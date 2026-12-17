const puppeteer = require('puppeteer-core');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = 'http://localhost:4173';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--disable-gpu'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message).slice(0, 120)));
  const results = [];
  const check = async (name, fn) => {
    try {
      const detail = await fn();
      results.push(`PASS  ${name}${detail ? '  (' + detail + ')' : ''}`);
    } catch (e) {
      results.push(`FAIL  ${name}  -> ${String(e.message).slice(0, 160)}`);
    }
  };
  const fresh = async (url = `${BASE}/?lang=es`) => {
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
    await sleep(2000);
  };
  const clickSel = async (sel) => {
    const ok = await page.evaluate((sel) => { const el = document.querySelector(sel); if (!el) return false; el.scrollIntoView({ block: 'center' }); el.click(); return true; }, sel);
    await sleep(600);
    return ok;
  };
  const clickText = async (text, selector = 'button, a') => {
    const ok = await page.evaluate((text, selector) => {
      const el = [...document.querySelectorAll(selector)].find((x) => x.checkVisibility() && (x.innerText || x.getAttribute('aria-label') || '').trim().toLowerCase().includes(text.toLowerCase()));
      if (!el) return false;
      el.scrollIntoView({ block: 'center' }); el.click(); return true;
    }, text, selector);
    await sleep(600);
    return ok;
  };
  const closeOverlays = async () => {
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Escape').catch(() => {});
      const clicked = await page.evaluate(() => {
        const cands = [...document.querySelectorAll('button')].filter((b) => b.checkVisibility() && /cerrar|close|^✕$|^×$/i.test((b.getAttribute('aria-label') || '').trim() || (b.innerText || '').trim()));
        if (!cands.length) return false;
        cands[cands.length - 1].click();
        return true;
      });
      await sleep(350);
      if (!clicked) break;
    }
  };
  const scrollAll = async () => {
    await page.evaluate(async () => {
      const h = document.body.scrollHeight;
      for (let y = 0; y <= h; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); }
      window.scrollTo(0, 0);
    });
    await sleep(800);
  };

  // ── BLOQUE A: idioma y moneda ────────────────────────────────
  await fresh();
  await check('A1 idioma es->en->es', async () => {
    const sel = await page.$('select[aria-label], select');
    await sel.select('en'); await sleep(1200);
    const h1en = await page.evaluate(() => document.getElementById('home-hero-title').textContent);
    await sel.select('es'); await sleep(1200);
    const h1es = await page.evaluate(() => document.getElementById('home-hero-title').textContent);
    if (!/Tourism/i.test(h1en) || !/Turismo/i.test(h1es)) throw new Error(`en="${h1en}" es="${h1es}"`);
    return 'ok';
  });
  await check('A2 moneda COP->USD->COP', async () => {
    await scrollAll();
    const selects = await page.$$('select');
    if (selects.length < 2) throw new Error('menos de 2 selects');
    const prices = () => page.evaluate(() => [...document.querySelectorAll('main *')].filter((e) => e.children.length === 0 && /^[$\u20ac]?\s?[\d.,]+$/.test((e.textContent || '').trim()) && /\d/.test(e.textContent)).map((e) => e.textContent.trim()).slice(0, 10).join(' | '));
    const antes = await prices();
    if (!antes) throw new Error('sin precios numéricos visibles');
    await selects[1].select('USD'); await sleep(900);
    const usd = await prices();
    await selects[1].select('COP'); await sleep(600);
    const cop = await prices();
    if (antes === usd) throw new Error('los precios no cambiaron a USD: ' + antes.slice(0, 60));
    if (cop !== antes) throw new Error('no volvieron a COP: ' + cop.slice(0, 60));
    return `${antes.slice(0, 26)} -> ${usd.slice(0, 26)}`;
  });

  // ── BLOQUE B: buscador, chips, categorías, carga, favoritos ──
  await fresh();
  await scrollAll();
  await check('B1 buscador del hero filtra', async () => {
    const input = await page.evaluateHandle(() => [...document.querySelectorAll('input')].find((i) => i.checkVisibility() && !i.closest('[class*="chucho"]')));
    if (!input || !(await input.evaluate((el) => !!el))) throw new Error('sin input');
    await page.evaluate(() => window.scrollTo(0, 0));
    await input.type('trucha', { delay: 15 });
    await page.keyboard.press('Enter');
    await sleep(1000);
    const n = await page.evaluate(() => document.querySelectorAll('#pedidos .place-card').length);
    const ghost = await page.evaluate(() => { const b = document.querySelector('#pedidos .load-more-button.ghost'); return b ? b.innerText : ''; });
    if (n >= 12) throw new Error('no filtró (' + n + ' tarjetas, "' + ghost + '")');
    return n + ' tarjetas | ' + ghost;
  });
  await check('B2 chips del hero', async () => {
    await page.evaluate(() => { const i = [...document.querySelectorAll('input')].find((x) => x.checkVisibility() && !x.closest('[class*="chucho"]')); if (i) { i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); } });
    await page.evaluate(() => window.scrollTo(0, 0));
    await sleep(400);
    const ok = await clickText('Café', '.home-hero-chips button');
    if (!ok) throw new Error('chip no encontrado');
    await sleep(700);
    const n = await page.evaluate(() => document.querySelectorAll('#pedidos .place-card').length);
    return n + ' tarjetas';
  });
  await fresh();
  await scrollAll();
  await check('B3 categoría Restaurantes', async () => {
    const countBefore = await page.evaluate(() => { const b = document.querySelector('#pedidos .load-more-button.ghost'); return b ? b.innerText : ''; });
    const ok = await page.evaluate(() => { const b = [...document.querySelectorAll('#pedidos .category')].find((x) => x.innerText.trim() === 'Restaurantes'); b && b.click(); return !!b; });
    if (!ok) throw new Error('botón Restaurantes no encontrado');
    await sleep(1200);
    const countAfter = await page.evaluate(() => { const b = document.querySelector('#pedidos .load-more-button.ghost'); return b ? b.innerText : ''; });
    const types = await page.evaluate(() => [...document.querySelectorAll('#pedidos .place-card:not(.is-pautante) .place-topline > span:first-child')].map((e) => e.innerText.trim()).filter(Boolean));
    await page.evaluate(() => { const b = [...document.querySelectorAll('#pedidos .category')].find((x) => x.innerText.trim() === 'Todo'); b && b.click(); });
    if (countBefore === countAfter) throw new Error(`contador no cambió: "${countBefore}"`);
    if (types.length && !types.every((x) => /Restaurant/i.test(x))) throw new Error('mezclados: ' + [...new Set(types)].join(', '));
    return `${countBefore} -> ${countAfter}`;
  });
  await check('B4 cargar más', async () => {
    const a = await page.evaluate(() => document.querySelectorAll('#pedidos .place-card').length);
    await page.evaluate(() => document.querySelector('#pedidos .load-more-button')?.click());
    await sleep(900);
    const b = await page.evaluate(() => document.querySelectorAll('#pedidos .place-card').length);
    if (b <= a) throw new Error(`${a} -> ${b}`);
    return `${a} -> ${b}`;
  });
  await check('B5 favoritos localStorage', async () => {
    await page.evaluate(() => { localStorage.removeItem('salento_favorites'); document.querySelector('#pedidos .heart-button')?.click(); });
    await sleep(500);
    const favs = await page.evaluate(() => localStorage.getItem('salento_favorites'));
    if (!favs || favs === '[]') throw new Error('no guardó: ' + favs);
    await page.evaluate(() => { document.querySelector('#pedidos .heart-button')?.click(); localStorage.removeItem('salento_favorites'); });
    return favs;
  });

  // ── BLOQUE C: modales (cada uno con recarga) ────────────────
  const modalTest = async (name, trigger, expectSel) => {
    await fresh();
    await check(name, async () => {
      const ok = await clickSel(trigger);
      if (!ok) throw new Error('trigger no encontrado');
      await sleep(1100);
      const visible = await page.evaluate((sel) => [...document.querySelectorAll(sel)].some((e) => e.checkVisibility()), expectSel);
      if (!visible) throw new Error('no apareció: ' + expectSel);
      await closeOverlays();
      const still = await page.evaluate((sel) => [...document.querySelectorAll(sel)].some((e) => e.checkVisibility()), expectSel);
      if (still) throw new Error('no se cerró');
      return 'abre y cierra';
    });
  };
  await modalTest('C1 QR compartir', '.qr-share-trigger', '.qr-share-modal');
  await modalTest('C2 notificaciones', '.notifications-trigger', '.notifications-panel');
  await modalTest('C3 centro de soporte', '.support-trigger', '.support-modal');

  // ── BLOQUE D: Don Chucho ────────────────────────────────────
  await fresh();
  await check('D1 Don Chucho responde', async () => {
    const ok = await clickSel('.chucho-trigger');
    if (!ok) throw new Error('trigger');
    await sleep(2600);
    const inputs = await page.$$('.enhanced-don-chucho input, [class*="chucho"] input');
    let target = null;
    for (const i of inputs) if (await i.evaluate((el) => el.offsetParent !== null)) { target = i; break; }
    if (!target) throw new Error('sin input');
    await target.type('trucha', { delay: 10 });
    await page.keyboard.press('Enter');
    await sleep(7000);
    const reply = await page.evaluate(() => { const m = [...document.querySelectorAll('.chat-message.assistant .chat-bubble:not(.typing)')]; return m.length ? m[m.length - 1].innerText.trim() : ''; });
    if (!/trucha|trout|truite|truta|форель|鳟/i.test(reply)) throw new Error('reply: ' + reply.slice(0, 60));
    return reply.slice(0, 40).replace(/\n/g, ' ');
  });

  // ── BLOQUE E: AR ────────────────────────────────────────────
  await fresh();
  await check('E1 AR abre y cierra', async () => {
    await scrollAll();
    const ok = await clickSel('.ar-toggle-button');
    if (!ok) throw new Error('botón AR del mapa');
    await sleep(2600);
    if (!(await page.evaluate(() => !!document.querySelector('.arv-overlay')))) throw new Error('overlay no abrió');
    const info = await page.evaluate(() => [...document.querySelectorAll('.arv-toast p, .arv-filters button')].map((e) => e.innerText.trim()).filter(Boolean).slice(0, 5).join(' | '));
    await page.evaluate(() => document.querySelector('.arv-close')?.click());
    await sleep(700);
    if (await page.evaluate(() => !!document.querySelector('.arv-overlay'))) throw new Error('no cerró');
    return info.slice(0, 90);
  });

  // ── BLOQUE F: mapa y móvil ──────────────────────────────────
  await fresh();
  await check('F1 mapa Leaflet', async () => {
    await scrollAll();
    const n = await page.evaluate(() => document.querySelectorAll('.leaflet-container').length);
    if (!n) throw new Error('sin .leaflet-container');
    return n + ' contenedores';
  });
  await check('F2 menú móvil', async () => {
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await fresh();
    const ok = await page.evaluate(() => { const b = document.querySelector('.mobile-menu'); if (!b) return false; b.click(); return true; });
    if (!ok) throw new Error('.mobile-menu no existe');
    await sleep(900);
    const n = await page.evaluate(() => [...document.querySelectorAll('button, a')].filter((e) => e.checkVisibility() && e.closest('[class*="mobile"], [class*="nav"]')).length);
    if (!n) throw new Error('menú vacío');
    await page.setViewport({ width: 1280, height: 900 });
    return n + ' controles';
  });

  console.log(results.join('\n'));
  console.log('\nErrores de consola:', errors.length ? [...new Set(errors)].slice(0, 6) : 'ninguno');
  const fails = results.filter((r) => r.startsWith('FAIL')).length;
  console.log(`\nRESULTADO: ${results.length - fails}/${results.length} PASS`);
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message); process.exit(1); });
