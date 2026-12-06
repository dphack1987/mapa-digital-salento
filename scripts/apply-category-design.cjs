// Aplica el diseño compartido de categorías a todas las páginas de public/categorias/
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'public', 'categorias');
const files = fs.readdirSync(DIR).filter(f => f.endsWith('.html') && f !== 'index.html');

for (const file of files) {
  const fp = path.join(DIR, file);
  let html = fs.readFileSync(fp, 'utf8');
  const orig = html;

  // 1) Extraer imagen hero-visual del <style> inline o del estilo inline del div
  const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/);
  let heroBg = '';
  if (styleMatch) {
    const bgMatch = styleMatch[1].match(/\.hero-visual\s*\{[^}]*?url\('([^']+)'\)/);
    if (bgMatch) heroBg = bgMatch[1];
  }
  if (!heroBg) {
    const inlineMatch = html.match(/<div class="hero-visual"[^>]*background-image:url\('([^']+)'\)/);
    if (inlineMatch) heroBg = inlineMatch[1];
  }

  // 2) Reemplazar <style> por link al CSS compartido (+ hero-bg mínimo)
  const replacement =
    `<link rel="stylesheet" href="/page-theme.css" />\n` +
    `<link rel="stylesheet" href="/categorias/categoria.css" />` +
    (heroBg ? `\n    <style>.hero-visual{background-image:url('${heroBg}')}</style>` : '');
  html = html.replace(/<style>[\s\S]*?<\/style>/, replacement);
  // quitar el link a page-theme.css duplicado que quede después
  html = html.replace(/<link rel="stylesheet" href="\/page-theme\.css" \/>\s*<link rel="stylesheet" href="\/page-theme\.css" \/>/, '<link rel="stylesheet" href="/page-theme.css" />');

  // 3) Datos de la página
  const h1 = (html.match(/<h1>([^<]+)<\/h1>/) || [])[1] || 'Categoría';
  const sub = (html.match(/<div class="sub">([\s\S]*?)<\/div>/) || [])[1] || '';
  const count = (html.match(/class="provider-card"/g) || []).length;

  // 4) Hero: stats dentro de hero-copy, después de .sub
  const statsHtml = `
          <div class="stats">
            <div class="stat"><strong>${count}</strong><span>lugares</span></div>
            <div class="stat"><strong>WSA 2026</strong><span>Candidato Nacional</span></div>
            <div class="stat"><strong>Directo</strong><span>sin intermediarios</span></div>
          </div>`;
  if (html.includes('</div>\n        <div class="hero-visual"')) {
    html = html.replace('</div>\n        <div class="hero-visual"', statsHtml + '\n        </div>\n        <div class="hero-visual"');
  } else {
    // fallback: antes del cierre de hero-copy
    html = html.replace(/<div class="sub">[\s\S]*?<\/div>/, m => m + statsHtml);
  }

  // 5) Breadcrumb antes del hero
  const slug = file.replace('.html', '');
  const breadcrumb = `      <nav class="breadcrumb" aria-label="Migas de pan">
        <a href="/">Inicio</a><span class="sep">/</span>
        <a href="/categorias/">Categorías</a><span class="sep">/</span>
        <span class="here">${h1}</span>
      </nav>
`;
  html = html.replace(/(<\/div>\s*<section class="hero">)/, '$1\n' + breadcrumb.replace(/^/, '      ').replace('      <nav', '<nav'));
  // insertar antes de <section class="hero">
  html = html.replace('<section class="hero">', breadcrumb + '\n      <section class="hero">');

  // 6) Toolbar con buscador antes del grid
  const tools = `      <div class="directory-tools">
        <label class="search-box" for="cat-search">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input id="cat-search" type="search" placeholder="Buscar en ${h1}…" autocomplete="off" />
        </label>
        <span class="result-count"><strong id="cat-count">${count}</strong> de ${count} lugares</span>
      </div>
      <div class="no-results" id="cat-no-results">
        <strong>Sin resultados</strong>
        <span>Prueba con otro nombre o vuelve al <a href="/" style="color:var(--coral);font-weight:700">directorio principal</a>.</span>
      </div>
`;
  html = html.replace('<div class="provider-grid">', tools + '\n      <div class="provider-grid">');

  // 7) Footer antes del cierre del container
  const footer = `
      <footer class="site-footer">
        <div class="site-footer-inner">
          <div>
            <div class="f-brand"><img src="/logo_salento2026.webp" alt="Salento a la Mano" />Salento a la Mano</div>
            <p>Guía turística digital de Salento, Quindío. Directorio verificado, mapa interactivo y contacto directo con los negocios locales.</p>
          </div>
          <div>
            <h4>Explorar</h4>
            <ul>
              <li><a href="/">Inicio</a></li>
              <li><a href="/mapa-interactivo-salento.html">Mapa interactivo</a></li>
              <li><a href="/categorias/">Todas las categorías</a></li>
              <li><a href="/agenda-eventos-salento.html">Agenda de eventos</a></li>
            </ul>
          </div>
          <div>
            <h4>Ayuda</h4>
            <ul>
              <li><a href="/don-chucho-asistente.html">Don Chucho IA</a></li>
              <li><a href="/como-llegar-a-salento/">Cómo llegar</a></li>
              <li><a href="/faq-salento-preguntas-frecuentes-turistas-informacion-oficial.html">Preguntas frecuentes</a></li>
              <li><a href="/wsa-world-summit-awards-nominacion-salento.html">WSA 2026</a></li>
            </ul>
          </div>
        </div>
        <div class="site-footer-inner" style="padding-top:0">
          <div class="wsa-note" style="grid-column:1/-1">
            <img src="/logos/wsa-national-nominee-2026-400.webp" alt="Candidato Nacional WSA 2026" />
            <span><strong>Candidato Nacional WSA 2026</strong> · Salento a la Mano representa a Colombia en Business &amp; Commerce.</span>
            <a href="/wsa-world-summit-awards-nominacion-salento.html">Conocer más →</a>
          </div>
        </div>
        <div class="container" style="padding-top:0"><p class="copy">© 2026 Salento a la Mano · Hecho con cariño en el Quindío</p></div>
      </footer>`;
  html = html.replace(/\s*<\/div>\s*<\/div>\s*<\/body>/, footer + '\n    </div>\n  </body>');

  // 8) Script de filtrado antes de </body>
  const script = `    <script>
      (function () {
        var input = document.getElementById('cat-search');
        var countEl = document.getElementById('cat-count');
        var noRes = document.getElementById('cat-no-results');
        var cards = Array.prototype.slice.call(document.querySelectorAll('.provider-card'));
        var total = cards.length;
        if (!input) return;
        input.addEventListener('input', function () {
          var q = input.value.trim().toLowerCase();
          var shown = 0;
          cards.forEach(function (card) {
            var text = card.textContent.toLowerCase();
            var match = !q || text.indexOf(q) !== -1;
            card.classList.toggle('is-hidden', !match);
            if (match) shown++;
          });
          countEl.textContent = shown;
          noRes.style.display = shown === 0 ? 'block' : 'none';
        });
      })();
    </script>
  </body>`;
  html = html.replace('</body>', script);

  if (html !== orig) {
    fs.writeFileSync(fp, html);
    console.log('OK', file, '| hero:', heroBg ? 'sí' : 'NO', '| cards:', count);
  } else {
    console.log('SIN CAMBIOS', file);
  }
}
