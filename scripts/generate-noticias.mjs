#!/usr/bin/env node
/**
 * Genera la sección de Noticias de Salento a la Mano:
 *  - public/noticias/index.html        (listado con ItemList schema)
 *  - public/noticias/<slug>/index.html (artículo con Article + BreadcrumbList)
 *  - public/noticias.xml               (feed RSS 2.0)
 *  - upsert de URLs en public/sitemap.xml (lastmod = fecha del artículo)
 *
 * Fuente de contenido: content/noticias.json
 * Uso: node scripts/generate-noticias.mjs   (se ejecuta en prebuild)
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const CONTENT = JSON.parse(readFileSync(join(ROOT, 'content/noticias.json'), 'utf8'))
const BASE = 'https://www.salentoalamano.com'
const OUT_DIR = join(ROOT, 'public/noticias')
const SITEMAP = join(ROOT, 'public/sitemap.xml')

const esc = (s = '') => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')

const rich = (s = '') => esc(s).replace(/&lt;a href=&quot;([^&]+?)&quot;&gt;(.*?)&lt;\/a&gt;/g,
  '<a href="$1">$2</a>')

const fmtDate = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('es-CO',
  { day: 'numeric', month: 'long', year: 'numeric' })
const fmtDateShort = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('es-CO',
  { day: 'numeric', month: 'short' })

const CAT_STYLE = {
  'Eventos':    { emoji: '🎉', bg: 'linear-gradient(135deg,#fde8d8,#f5c9a8)', label: '#b8652e', chip: '#fde8d8', dot: '#e8965a' },
  'Café':       { emoji: '☕', bg: 'linear-gradient(135deg,#f5ecd8,#e8d8a8)', label: '#8a7a3a', chip: '#f5ecd8', dot: '#c9a44a' },
  'Naturaleza': { emoji: '🏔️', bg: 'linear-gradient(135deg,#d8f5e0,#a8e8bc)', label: '#3a8a5c', chip: '#d8f5e0', dot: '#4caf7d' },
  'Comunidad':  { emoji: '🤝', bg: 'linear-gradient(135deg,#f5d8ec,#e8a8c5)', label: '#8a3a6b', chip: '#f5d8ec', dot: '#d0609a' },
  'Turismo':    { emoji: '🧭', bg: 'linear-gradient(135deg,#d8ecf5,#a8cfe8)', label: '#3a7ca5', chip: '#d8ecf5', dot: '#4a90c2' },
}
const catOf = (c) => CAT_STYLE[c] || CAT_STYLE['Turismo']

const articles = [...CONTENT].sort((a, b) => b.date.localeCompare(a.date))
const [featured, ...rest] = articles

// ── CSS compartido (diseño moderno) ───────────────────────────────
const sharedCss = `<style>
:root{
  --ink:#1c1a16; --ink2:#3d3830; --muted:#8a8578; --line:#e8e2d4;
  --cream:#faf7f0; --card:#ffffff; --coral:#e76c52; --green:#3d7a47;
  --gold:#c9a44a; --radius:20px;
}
*{box-sizing:border-box}
body{margin:0;background:var(--cream);font-family:'Inter',system-ui,-apple-system,sans-serif;color:var(--ink);-webkit-font-smoothing:antialiased}
h1,h2,h3,.serif{font-family:'Fraunces',Georgia,serif}
a{color:inherit}
img{max-width:100%}
.container{max-width:1180px;margin:0 auto;padding:0 22px}
.mono{font-family:'DM Mono',ui-monospace,monospace}

/* ── topbar ── */
.topbar{display:flex;align-items:center;justify-content:space-between;padding:18px 0;position:sticky;top:0;z-index:50;background:rgba(250,247,240,.85);backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.brand{display:flex;align-items:center;gap:13px;text-decoration:none;font:700 1.15rem 'Fraunces',serif;color:var(--ink);letter-spacing:-.01em}
.brand-logo{width:54px;height:54px;border-radius:16px;object-fit:cover;box-shadow:0 6px 18px rgba(0,0,0,.16);border:2px solid #fff;background:#fff}
.top-actions{display:flex;gap:8px;flex-wrap:wrap}
.top-actions a{padding:9px 16px;border-radius:999px;border:1px solid var(--line);background:var(--card);font:600 13px 'DM Mono',monospace;text-decoration:none;color:var(--ink2);transition:all .2s}
.top-actions a:hover{border-color:var(--coral);color:var(--coral);transform:translateY(-1px)}
.top-actions a.solid{background:var(--ink);color:#fff;border-color:var(--ink)}
.top-actions a.solid:hover{background:var(--coral);border-color:var(--coral);color:#fff}

/* ── hero ── */
.news-hero{position:relative;border-radius:28px;overflow:hidden;margin:26px 0 44px;min-height:480px;display:flex;align-items:flex-end;color:#fff;background:#22301f}
.hero-brand{position:absolute;top:26px;left:30px;z-index:3;display:flex;align-items:center;gap:12px;padding:10px 18px 10px 10px;border-radius:999px;background:rgba(15,20,12,.5);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.18)}
.hero-brand img{width:44px;height:44px;border-radius:12px;object-fit:cover;border:1.5px solid rgba(255,255,255,.5)}
.hero-brand span{font:700 13px 'DM Mono',monospace;letter-spacing:.06em;color:#fff;text-transform:uppercase}
.news-hero-bg{position:absolute;inset:0;background-size:cover;background-position:center;transform:scale(1.04);animation:heroDrift 24s ease-in-out infinite alternate}
@keyframes heroDrift{from{transform:scale(1.04) translateY(0)}to{transform:scale(1.1) translateY(-1.5%)}}
.news-hero::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,25,12,.15) 0%,rgba(15,25,12,.55) 55%,rgba(10,18,8,.88) 100%)}
.news-hero-inner{position:relative;z-index:2;padding:52px 44px;width:100%}
.eyebrow{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,.14);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.25);font:600 11px 'DM Mono',monospace;letter-spacing:.14em;text-transform:uppercase;color:#ffe9b0;margin-bottom:18px}
.news-hero h1{font-size:clamp(2.2rem,5.5vw,4rem);line-height:1.02;margin:0 0 16px;font-weight:600;letter-spacing:-.02em;max-width:700px}
.news-hero p{font-size:clamp(1rem,1.6vw,1.2rem);color:rgba(255,255,255,.88);max-width:560px;line-height:1.65;margin:0 0 22px}
.hero-tags{display:flex;gap:10px;flex-wrap:wrap}
.hero-tag{padding:8px 16px;border-radius:999px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(8px);font:600 12px 'DM Mono',monospace;color:#fff;text-decoration:none;transition:all .2s}
.hero-tag:hover{background:rgba(255,255,255,.24)}

/* ── sección ── */
.section-label{display:flex;align-items:center;gap:14px;margin:0 0 26px}
.section-label::after{content:'';flex:1;height:1px;background:var(--line)}
.section-label h2{font-size:clamp(1.5rem,3vw,2.1rem);margin:0;font-weight:600;letter-spacing:-.01em}
.section-label .count{font:600 12px 'DM Mono';color:var(--muted);background:var(--card);border:1px solid var(--line);padding:4px 12px;border-radius:999px}

/* ── featured card ── */
.featured{display:grid;grid-template-columns:1.15fr 1fr;border-radius:var(--radius);overflow:hidden;background:var(--card);border:1px solid var(--line);text-decoration:none;color:inherit;margin-bottom:40px;transition:all .3s;box-shadow:0 2px 8px rgba(28,26,22,.04)}
.featured:hover{transform:translateY(-4px);box-shadow:0 24px 48px -20px rgba(28,26,22,.22);border-color:transparent}
.featured-img{min-height:420px;background-size:cover;background-position:center;position:relative}
.featured-img::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.25),transparent 40%)}
.featured-body{padding:38px 36px;display:flex;flex-direction:column;justify-content:center}
.cat-chip{display:inline-flex;align-items:center;gap:7px;padding:6px 14px;border-radius:999px;font:700 11px 'DM Mono',monospace;text-transform:uppercase;letter-spacing:.06em;width:fit-content;margin-bottom:16px}
.featured h3{font-size:clamp(1.5rem,2.6vw,2.1rem);line-height:1.18;margin:0 0 14px;font-weight:600;letter-spacing:-.01em}
.featured .dek{color:var(--ink2);font-size:15.5px;line-height:1.65;margin:0 0 24px}
.featured-meta{display:flex;align-items:center;gap:18px;color:var(--muted);font:600 12px 'DM Mono',monospace}
.featured-meta .arrow{color:var(--coral);font-size:18px;transition:transform .25s}
.featured:hover .arrow{transform:translateX(6px)}

/* ── grid ── */
.news-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:24px;margin-bottom:44px}
.news-card{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;display:flex;flex-direction:column;text-decoration:none;color:inherit;transition:all .3s cubic-bezier(.2,.7,.3,1)}
.news-card:hover{transform:translateY(-6px);box-shadow:0 20px 40px -18px rgba(28,26,22,.2);border-color:transparent}
.news-card-img{height:230px;background-color:#d8d2c2;background-image:var(--img,none);background-size:cover;background-position:center;position:relative;overflow:hidden}
.news-card-img::before{content:'';position:absolute;inset:0;background-image:var(--img,none);background-size:cover;background-position:center;transition:transform .6s cubic-bezier(.2,.7,.3,1);z-index:0}
.news-card:hover .news-card-img::before{transform:scale(1.07)}
.news-card-img>*{position:relative;z-index:1}
.news-card-cat{position:absolute;top:14px;left:14px;padding:5px 13px;border-radius:999px;font:700 10.5px 'DM Mono',monospace;text-transform:uppercase;letter-spacing:.07em;backdrop-filter:blur(6px)}
.news-card-date{position:absolute;bottom:14px;left:14px;padding:5px 12px;border-radius:10px;background:rgba(20,18,14,.72);backdrop-filter:blur(6px);color:#fff;font:700 11px 'DM Mono',monospace}
.news-card-body{padding:22px 24px 24px;display:flex;flex-direction:column;flex:1}
.news-card h3{margin:0 0 10px;font:600 1.15rem/1.35 'Fraunces',serif;color:var(--ink);letter-spacing:-.01em}
.news-card .dek{color:var(--muted);font-size:13.5px;line-height:1.6;margin:0 0 18px;flex:1;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.news-card-foot{display:flex;align-items:center;justify-content:space-between}
.news-card-foot .cat{font:600 11px 'DM Mono';color:var(--muted);text-transform:uppercase;letter-spacing:.06em}
.news-card-foot .go{font:700 13px 'DM Mono';color:var(--coral);display:flex;align-items:center;gap:6px}
.news-card:hover .go{gap:10px}
.news-card-foot .go{transition:gap .25s}

/* ── newsletter / CTA ── */
.newsletter{position:relative;border-radius:28px;overflow:hidden;padding:56px 44px;color:#fff;background:linear-gradient(135deg,#1e3a24,#0f2413);margin:0 0 40px}
.newsletter::before{content:'';position:absolute;inset:0;background:radial-gradient(600px 300px at 80% 20%,rgba(201,164,74,.18),transparent 60%)}
.newsletter h2{font-size:clamp(1.6rem,3vw,2.3rem);margin:0 0 12px;font-weight:600;position:relative}
.newsletter p{color:rgba(255,255,255,.75);max-width:520px;line-height:1.65;margin:0 0 26px;position:relative}
.newsletter .btns{display:flex;gap:14px;flex-wrap:wrap;position:relative}
.n-btn{display:inline-flex;align-items:center;gap:10px;padding:15px 28px;border-radius:999px;font:700 14px 'DM Mono',monospace;text-decoration:none;transition:all .25s}
.n-btn.primary{background:var(--gold);color:#1a1408}
.n-btn.primary:hover{transform:translateY(-2px);box-shadow:0 12px 24px -8px rgba(201,164,74,.5)}
.n-btn.ghost{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.3);color:#fff;backdrop-filter:blur(8px)}
.n-btn.ghost:hover{background:rgba(255,255,255,.2)}

/* ── artículo ── */
.article-wrap{max-width:780px;margin:0 auto}
.breadcrumb{font:600 11.5px 'DM Mono',monospace;color:var(--muted);margin:26px 0 20px;letter-spacing:.03em}
.breadcrumb a{color:var(--muted);text-decoration:none}
.breadcrumb a:hover{color:var(--coral)}
.breadcrumb .sep{margin:0 8px;opacity:.5}
.article-hero{border-radius:24px;overflow:hidden;position:relative;margin-bottom:0;box-shadow:0 30px 60px -30px rgba(0,0,0,.4)}
.article-hero img{width:100%;height:min(62vh,540px);object-fit:cover;display:block}
.article-hero .cap{position:absolute;inset:auto 0 0 0;padding:70px 38px 28px;background:linear-gradient(transparent,rgba(10,14,8,.85))}
.article-hero .cat{display:inline-flex;align-items:center;gap:7px;padding:6px 15px;border-radius:999px;font:700 11px 'DM Mono',monospace;text-transform:uppercase;letter-spacing:.07em;margin-bottom:14px}
.article-hero h1{color:#fff;font-size:clamp(1.7rem,4vw,2.7rem);margin:0;line-height:1.15;font-weight:600;letter-spacing:-.015em;max-width:720px}
.article-meta{display:flex;flex-wrap:wrap;gap:8px 22px;color:var(--muted);font:600 12px 'DM Mono',monospace;padding:20px 4px;border-bottom:1px solid var(--line);margin-bottom:8px}
.article-meta span{display:inline-flex;align-items:center;gap:7px}
.article-body{padding:8px 4px 0}
.article-body h2{font:600 1.5rem/1.3 'Fraunces',serif;color:var(--ink);margin:38px 0 14px;letter-spacing:-.01em}
.article-body h2::before{content:'';display:block;width:36px;height:3px;background:var(--gold);border-radius:2px;margin-bottom:12px}
.article-body p{color:#413c33;line-height:1.85;font-size:16px;margin:0 0 18px}
.article-body ul{margin:0 0 18px;padding:0;list-style:none}
.article-body li{position:relative;color:#413c33;line-height:1.75;font-size:15.5px;margin-bottom:10px;padding-left:30px}
.article-body li::before{content:'';position:absolute;left:4px;top:11px;width:9px;height:9px;border-radius:3px;background:var(--gold);transform:rotate(45deg)}
.article-body a{color:var(--green);font-weight:600;text-decoration:none;border-bottom:1px solid rgba(61,122,71,.3)}
.article-body a:hover{border-bottom-color:var(--green)}
.article-cta{display:inline-flex;align-items:center;gap:10px;margin:34px 0;padding:15px 30px;border-radius:999px;background:var(--ink);color:#fff;font:700 13.5px 'DM Mono',monospace;text-decoration:none;transition:all .25s}
.article-cta:hover{background:var(--coral);transform:translateY(-2px);box-shadow:0 14px 28px -10px rgba(231,108,82,.5)}
.article-tags{display:flex;flex-wrap:wrap;gap:9px;margin:34px 0 10px;padding-top:26px;border-top:1px solid var(--line)}
.article-tags span{padding:6px 14px;border-radius:999px;background:var(--card);border:1px solid var(--line);font:600 11px 'DM Mono',monospace;color:var(--ink2)}
.share-row{display:flex;align-items:center;gap:12px;margin:30px 0 10px;flex-wrap:wrap}
.share-row .lbl{font:700 11px 'DM Mono',monospace;color:var(--muted);text-transform:uppercase;letter-spacing:.1em}
.share-btn{display:inline-flex;align-items:center;gap:7px;padding:9px 18px;border-radius:999px;border:1px solid var(--line);background:var(--card);font:600 12px 'DM Mono',monospace;text-decoration:none;color:var(--ink2);transition:all .2s}
.share-btn:hover{border-color:var(--coral);color:var(--coral);transform:translateY(-1px)}
.article-nav{display:flex;justify-content:space-between;gap:16px;margin:34px 0 24px}
.article-nav a{flex:1;padding:16px 20px;border-radius:16px;background:var(--card);border:1px solid var(--line);color:var(--ink);text-decoration:none;font-weight:700;font-size:13.5px;line-height:1.5;transition:all .25s;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.article-nav a:hover{border-color:var(--coral);transform:translateY(-2px);box-shadow:0 12px 28px -12px rgba(0,0,0,.12)}
.article-nav span{flex:1}

/* ── relacionados ── */
.related{margin-top:64px;padding-top:44px;border-top:1px solid var(--line)}
.related h2{font-size:1.6rem;margin:0 0 24px;font-weight:600}
.rel-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:18px}
.rel-card{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden;text-decoration:none;color:inherit;transition:all .3s}
.rel-card:hover{transform:translateY(-4px);box-shadow:0 16px 32px -16px rgba(0,0,0,.18)}
.rel-card img{width:100%;height:130px;object-fit:cover;display:block}
.rel-card .rb{padding:14px 16px}
.rel-card .rc{font:700 10px 'DM Mono',monospace;text-transform:uppercase;letter-spacing:.07em;margin-bottom:6px;display:block}
.rel-card h4{margin:0;font:600 .98rem/1.35 'Fraunces',serif;color:var(--ink)}

/* ── reveal animation ── */
.reveal{opacity:0;transform:translateY(26px);transition:opacity .7s cubic-bezier(.2,.7,.3,1),transform .7s cubic-bezier(.2,.7,.3,1)}
.reveal.in{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.reveal{opacity:1;transform:none;transition:none}.news-hero-bg{animation:none}}

/* ── footer ── */
.foot{margin-top:60px;padding:36px 0 44px;border-top:1px solid var(--line);text-align:center;color:var(--muted);font-size:13px}
.foot strong{color:var(--ink)}
.foot a{color:var(--muted)}

@media(max-width:820px){
  .featured{grid-template-columns:1fr}
  .featured-img{min-height:240px}
  .news-hero-inner{padding:38px 26px}
  .newsletter{padding:40px 26px}
  .article-hero .cap{padding:50px 22px 22px}
}
</style>`

const topbar = `
<header class="topbar"><div class="container" style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap">
  <a class="brand" href="/"><img src="/logo_salento2026.webp" alt="Salento a la Mano" class="brand-logo" /><span>Salento a la Mano</span></a>
  <nav class="top-actions">
    <a href="/noticias/" class="solid">📰 Noticias</a>
    <a href="/agenda-eventos-salento.html">Agenda</a>
    <a href="/">Inicio</a>
  </nav>
</div></header>`

const footer = `
<footer class="foot container">
  <p><strong>Salento a la Mano</strong> · Noticias y guía turística de Salento, Quindío</p>
  <p style="margin-top:6px">Información verificada · Salento, Quindío · <a href="/noticias.xml">RSS</a> · <a href="/mapa-interactivo-salento.html">Mapa interactivo</a></p>
</footer>
<script>
// reveal on scroll
(function(){var els=document.querySelectorAll('.reveal');if(!('IntersectionObserver'in window)){els.forEach(function(e){e.classList.add('in')});return}var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});els.forEach(function(e){io.observe(e)})})();
</script>
<script src="/quick-nav.js" defer></script>
</body>
</html>`

const head = (title, desc, url, image, extra = '') => `<!DOCTYPE html>
<html lang="es-CO">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:type" content="article" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${BASE}${image}" />
<meta property="og:site_name" content="Salento a la Mano" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="canonical" href="${url}" />
<link rel="alternate" hreflang="es-CO" href="${url}" />
<link rel="alternate" hreflang="x-default" href="${url}" />
<link rel="stylesheet" href="/pautante-theme.css" />
<link rel="stylesheet" href="/page-theme.css" />
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=DM+Mono:wght@400;600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="alternate" type="application/rss+xml" title="Noticias Salento a la Mano" href="${BASE}/noticias.xml" />
<script src="/christmas-static.js" defer></script>
${extra}
</head>`

function renderBody(blocks) {
  return blocks.map((b) => {
    if (b.type === 'h2') return `<h2>${esc(b.text)}</h2>`
    if (b.type === 'ul') return `<ul>${b.items.map((i) => `<li>${rich(i)}</li>`).join('')}</ul>`
    if (b.type === 'img') return `<figure style="margin:0 0 20px"><img src="${esc(b.src)}" alt="${esc(b.alt || '')}" loading="lazy" style="width:100%;border-radius:18px;box-shadow:0 16px 36px -18px rgba(0,0,0,.25)" /></figure>`
    if (b.type === 'quote') return `<blockquote style="border-left:3px solid var(--gold);padding:8px 22px;margin:0 0 20px;color:var(--ink2);font:italic 500 1.05rem 'Fraunces',serif">${rich(b.text)}</blockquote>`
    if (b.type === 'cta') return `<p><a class="article-cta" href="${esc(b.href)}">${esc(b.label)} <span>→</span></a></p>`
    return `<p>${rich(b.text)}</p>`
  }).join('\n')
}

const shareLinks = (url, title) => `
<div class="share-row">
  <span class="lbl">Compartir</span>
  <a class="share-btn" href="https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}" target="_blank" rel="noreferrer">💬 WhatsApp</a>
  <a class="share-btn" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" rel="noreferrer">f Facebook</a>
  <a class="share-btn" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}" target="_blank" rel="noreferrer">𝕏 Twitter</a>
</div>`

// ── 1. Artículos ──────────────────────────────────────────────────
mkdirSync(OUT_DIR, { recursive: true })

for (const a of articles) {
  const url = `${BASE}/noticias/${a.slug}/`
  const cat = catOf(a.category)
  const related = articles.filter((x) => x.slug !== a.slug).slice(0, 3)
  const ld = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: BASE + '/' },
      { '@type': 'ListItem', position: 2, name: 'Noticias', item: BASE + '/noticias/' },
      { '@type': 'ListItem', position: 3, name: a.title, item: url },
    ]},
    { '@context': 'https://schema.org', '@type': 'Article',
      headline: a.title, description: a.dek, image: BASE + a.imageFull,
      datePublished: a.date, dateModified: a.date,
      inLanguage: 'es-CO', mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      author: { '@type': 'Organization', name: a.author, url: BASE + '/' },
      publisher: { '@type': 'Organization', name: 'Salento a la Mano', url: BASE + '/',
        logo: { '@type': 'ImageObject', url: BASE + '/logo_salento2026.webp' } },
      articleSection: a.category, keywords: (a.tags || []).join(', '),
      isPartOf: { '@type': 'WebSite', name: 'Salento a la Mano', url: BASE + '/' } },
  ]
  const ldTags = ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')

  const relCards = related.map((r) => {
    const rc = catOf(r.category)
    return `      <a class="rel-card" href="/noticias/${r.slug}/">
        <img src="${r.image}" alt="${esc(r.title)}" loading="lazy" />
        <div class="rb"><span class="rc" style="color:${rc.label}">${rc.emoji} ${esc(r.category)}</span><h4>${esc(r.title)}</h4></div>
      </a>`
  }).join('\n')

  const all = articles
  const idx = all.findIndex((x) => x.slug === a.slug)
  const prev = idx > 0 ? all[idx - 1] : null
  const next = idx < all.length - 1 ? all[idx + 1] : null
  const navLinks = `
<div class="article-nav">
  ${prev ? `<a class="nav-prev" href="/noticias/${prev.slug}/">← ${esc(prev.title)}</a>` : '<span></span>'}
  ${next ? `<a class="nav-next" href="/noticias/${next.slug}/">${esc(next.title)} →</a>` : '<span></span>'}
</div>`

  const html = `${head(`${a.title} | Noticias Salento a la Mano`, a.dek, url, a.imageFull, ldTags)}
<body>
${sharedCss}
${topbar}
<main class="container">
<article class="article-wrap">
  <nav class="breadcrumb"><a href="/">Inicio</a><span class="sep">/</span><a href="/noticias/">Noticias</a><span class="sep">/</span>${esc(a.category)}</nav>
  <div class="article-hero reveal in">
    <img src="${esc(a.imageFull)}" alt="${esc(a.title)}" width="1200" height="520" fetchpriority="high" />
    <div class="cap">
      <span class="cat" style="background:${cat.chip};color:${cat.label}">${cat.emoji} ${esc(a.category)}</span>
      <h1>${esc(a.title)}</h1>
    </div>
  </div>
  <div class="article-meta">
    <span>📅 ${fmtDate(a.date)}</span>
    <span>✍️ ${esc(a.author)}</span>
    <span>🕐 ${Math.max(2, Math.round(a.body.reduce((n, b) => n + (b.text || (b.items || []).join(' ')).length, 0) / 1200))} min de lectura</span>
  </div>
  <div class="article-body">
${renderBody(a.body)}
  </div>
  ${shareLinks(url, a.title)}
  ${navLinks}
  <div class="article-tags">${(a.tags || []).map((t) => `<span>#${esc(t)}</span>`).join('')}</div>
  <p><a class="article-cta" href="/noticias/">← Volver a todas las noticias</a></p>
</article>

<section class="related">
  <h2>Sigue leyendo</h2>
  <div class="rel-grid">
${relCards}
  </div>
</section>
</main>
${footer}`
  const dir = join(OUT_DIR, a.slug)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), html)
}

// ── 2. Índice ─────────────────────────────────────────────────────
const itemList = {
  '@context': 'https://schema.org', '@type': 'ItemList',
  name: 'Noticias de Salento', url: `${BASE}/noticias/`,
  itemListElement: articles.map((a, i) => ({
    '@type': 'ListItem', position: i + 1,
    url: `${BASE}/noticias/${a.slug}/`, name: a.title,
  })),
}
const indexUrl = `${BASE}/noticias/`
const indexLd = [
  { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: BASE + '/' },
    { '@type': 'ListItem', position: 2, name: 'Noticias', item: indexUrl }]},
  { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Noticias de Salento',
    description: 'Noticias, eventos y guía actualizada de Salento, Quindío', url: indexUrl,
    inLanguage: 'es-CO', isPartOf: { '@type': 'WebSite', name: 'Salento a la Mano', url: BASE + '/' } },
  itemList,
]
const indexLdTags = indexLd.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')

const fcat = catOf(featured.category)
const featHtml = `
<a class="featured reveal" href="/noticias/${featured.slug}/">
  <div class="featured-img" style="background-image:url('${featured.imageFull}')"></div>
  <div class="featured-body">
    <span class="cat-chip" style="background:${fcat.chip};color:${fcat.label}">${fcat.emoji} Destacado · ${esc(featured.category)}</span>
    <h3>${esc(featured.title)}</h3>
    <p class="dek">${esc(featured.dek)}</p>
    <div class="featured-meta"><span class="mono">${fmtDate(featured.date)}</span><span class="arrow">→</span></div>
  </div>
</a>`

const cards = rest.map((a, i) => {
  const cat = catOf(a.category)
  return `    <a class="news-card reveal" style="transition-delay:${(i % 3) * 70}ms" href="/noticias/${a.slug}/">
      <div class="news-card-img" style="--img:url('${a.image}')">
        <span class="news-card-cat" style="background:${cat.chip};color:${cat.label}">${cat.emoji} ${esc(a.category)}</span>
        <span class="news-card-date">${fmtDateShort(a.date)}</span>
      </div>
      <div class="news-card-body">
        <h3>${esc(a.title)}</h3>
        <p class="dek">${esc(a.dek)}</p>
        <div class="news-card-foot"><span class="cat">${esc(a.category)}</span><span class="go">Leer <span>→</span></span></div>
      </div>
    </a>`
}).join('\n')

const indexHtml = `${head('Noticias de Salento: eventos, guía y actualidad | Salento a la Mano',
  'Noticias, eventos y la guía práctica más actualizada de Salento, Quindío: qué hacer, cuándo ir y todo lo que pasa en el pueblo.',
  indexUrl, '/imagenes-salento/salento-landscape.webp', indexLdTags)}
<body>
${sharedCss}
${topbar}
<main class="container">
  <section class="news-hero">
    <div class="news-hero-bg" style="background-image:url('/imagenes-salento/salento-landscape.webp')"></div>
    <div class="hero-brand"><img src="/logo_salento2026.webp" alt="" /><span>Salento a la Mano</span></div>
    <div class="news-hero-inner">
      <span class="eyebrow">Actualidad · Salento, Quindío</span>
      <h1>Noticias de Salento</h1>
      <p>Eventos, temporada, transporte y los secretos del pueblo — la información que un turista necesita, actualizada semana a semana. Síguenos por <a href="/noticias.xml" style="color:#e8bb58">RSS</a>.</p>
      <div class="hero-tags">
        <a class="hero-tag" href="#ultimas">Últimas publicaciones ↓</a>
        <a class="hero-tag" href="/agenda-eventos-salento.html">📅 Agenda de eventos</a>
        <a class="hero-tag" href="/mapa-interactivo-salento.html">🗺️ Mapa interactivo</a>
      </div>
    </div>
  </section>

  <div class="section-label"><h2>Lo más reciente</h2><span class="count mono">${articles.length} publicaciones</span></div>
  ${featHtml}
  <div class="news-grid" id="ultimas">
${cards}
  </div>

  <section class="newsletter reveal">
    <h2>¿Te vas a Salento pronto?</h2>
    <p>Esta sección se actualiza con cada evento, cada temporada y cada cambio que importa al viajero. Síguenos por RSS o vuelve antes de tu viaje — Salento cambia con las estaciones.</p>
    <div class="btns">
      <a class="n-btn primary" href="/noticias.xml">📡 Suscribirse por RSS</a>
      <a class="n-btn ghost" href="https://wa.me/573174426044?text=Hola,%20quiero%20enterarme%20de%20novedades%20en%20Salento" target="_blank" rel="noreferrer">💬 Avisos por WhatsApp</a>
      <a class="n-btn ghost" href="/agenda-eventos-salento.html">📅 Ver la agenda completa</a>
    </div>
  </section>

  <section style="margin-bottom:20px">
    <div class="section-label"><h2>¿Organizas un evento?</h2></div>
    <p style="color:var(--muted);line-height:1.7;max-width:640px">Publicamos la agenda cultural del municipio — escríbenos por WhatsApp y te ayudamos a difundirlo entre viajeros de todo el mundo.</p>
    <p><a class="article-cta" href="https://wa.me/573174426044?text=Hola,%20quiero%20publicar%20un%20evento%20en%20Salento" target="_blank" rel="noreferrer">Registrar mi evento →</a></p>
  </section>
</main>
${footer}`
writeFileSync(join(OUT_DIR, 'index.html'), indexHtml)

// ── 3. RSS ────────────────────────────────────────────────────────
const rssItems = articles.map((a) => `  <item>
    <title>${esc(a.title)}</title>
    <link>${BASE}/noticias/${a.slug}/</link>
    <guid isPermaLink="true">${BASE}/noticias/${a.slug}/</guid>
    <pubDate>${new Date(a.date + 'T12:00:00-05:00').toUTCString()}</pubDate>
    <category>${esc(a.category)}</category>
    <description>${esc(a.dek)}</description>
    <enclosure url="${BASE}${a.imageFull}" type="image/webp" />
  </item>`).join('\n')
const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Noticias de Salento — Salento a la Mano</title>
  <link>${BASE}/noticias/</link>
  <atom:link href="${BASE}/noticias.xml" rel="self" type="application/rss+xml" />
  <description>Noticias, eventos y guía turística actualizada de Salento, Quindío, Colombia</description>
  <language>es-co</language>
  <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${rssItems}
</channel>
</rss>
`
writeFileSync(join(ROOT, 'public/noticias.xml'), rss)

// ── 4. Sitemap upsert ─────────────────────────────────────────────
if (existsSync(SITEMAP)) {
  let sm = readFileSync(SITEMAP, 'utf8')
  const urls = [{ loc: indexUrl, lastmod: articles[0].date, freq: 'weekly', pri: '0.8' },
    ...articles.map((a) => ({ loc: `${BASE}/noticias/${a.slug}/`, lastmod: a.date, freq: 'monthly', pri: '0.7' }))]
  sm = sm.replace(/\s*<url>\s*<loc>https:\/\/www\.salentoalamano\.com\/noticias[^<]*<\/loc>[\s\S]*?<\/url>/g, '')
  const block = urls.map((u) => `    <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.freq}</changefreq>\n    <priority>${u.pri}</priority>\n  </url>`).join('\n')
  sm = sm.replace('</urlset>', block + '\n</urlset>')
  writeFileSync(SITEMAP, sm)
}

console.log(`noticias: ${articles.length} artículos + índice + RSS + sitemap (diseño v2)`)
