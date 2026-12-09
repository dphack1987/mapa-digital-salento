#!/usr/bin/env python3
"""Rediseña las paginas doorway planas de public/ con el diseño del proyecto.

Conserva title/description/canonical/hreflang/JSON-LD del head original
y reemplaza el body por el template rico (hero + secciones + galeria).
"""
import os, re, html as ihtml

ROOT = os.path.join(os.path.dirname(__file__), '..', 'public')

CSS = """
      :root { --paper:#f5f1e8; --ink:#1f2d26; --line:#d9d0bf; --coral:#dd7f5d; --green:#5a7d63; --yellow:#e7c77b; --white:#fff; --muted:#59665f; }
      * { box-sizing:border-box; }
      body { margin:0; font-family:'DM Sans',sans-serif; background:var(--paper); color:var(--ink); }
      a { color:inherit; text-decoration:none; }
      .container { max-width:1100px; margin:0 auto; padding:32px 20px 80px; }
      .topbar { display:flex; justify-content:space-between; align-items:center; gap:16px; margin-bottom:24px; flex-wrap:wrap; }
      .brand { display:inline-flex; align-items:center; gap:10px; font-size:20px; font-weight:700; }
      .brand-logo { width:42px; height:42px; object-fit:contain; border-radius:50%; }
      .top-actions { display:flex; flex-wrap:wrap; gap:8px; }
      .button { display:inline-flex; align-items:center; justify-content:center; padding:10px 14px; border:1px solid var(--line); background:var(--white); border-radius:999px; font-weight:700; font-size:13px; }
      .button.primary { background:var(--coral); border-color:var(--coral); color:#fff; }
      .button.dark { background:var(--ink); border-color:var(--ink); color:#fff; }
      .hero { display:grid; grid-template-columns:1.25fr .75fr; gap:0; align-items:stretch; margin-bottom:28px; background:var(--white); border:1px solid var(--line); border-radius:24px; overflow:hidden; box-shadow:0 18px 40px rgba(39,54,43,.1); }
      .hero-copy { padding:36px 32px; display:flex; flex-direction:column; justify-content:center; }
      .eyebrow { text-transform:uppercase; letter-spacing:.12em; font-size:11px; color:var(--coral); font-weight:700; }
      h1 { font-size:clamp(2rem,4vw,3.4rem); margin:12px 0; line-height:1.02; font-family:Fraunces,serif; font-weight:500; }
      .lead { color:#536057; font-size:1.05rem; line-height:1.6; margin:0 0 16px; }
      .highlights { display:flex; flex-wrap:wrap; gap:10px; margin-bottom:18px; }
      .highlight { background:#f1eadb; border:1px solid var(--line); border-radius:999px; padding:8px 12px; font-size:12px; font-weight:700; }
      .actions { display:flex; flex-wrap:wrap; gap:10px; }
      .hero-visual { background-size:cover; background-position:center; min-height:280px; }
      .section { background:var(--white); border:1px solid var(--line); border-radius:24px; padding:28px; margin-bottom:24px; box-shadow:0 8px 24px rgba(39,54,43,.06); }
      .section h2 { margin:0 0 18px; font-size:1.6rem; font-family:Fraunces,serif; font-weight:500; }
      .section h3 { font-family:Fraunces,serif; font-weight:500; }
      .two-col { display:grid; grid-template-columns:1.2fr .8fr; gap:24px; align-items:start; }
      .two-col p { color:#4d5a51; line-height:1.6; }
      .facts { display:grid; gap:12px; }
      .fact { background:#f1eadb; border:1px solid var(--line); border-radius:14px; padding:14px 16px; display:flex; flex-direction:column; gap:4px; }
      .fact strong { font-size:12px; text-transform:uppercase; letter-spacing:.06em; color:var(--coral); }
      .checklist { list-style:none; margin:0; padding:0; display:grid; gap:10px; }
      .checklist li { color:#4d5a51; line-height:1.55; padding-left:26px; position:relative; }
      .checklist li::before { content:'✓'; position:absolute; left:0; color:var(--green); font-weight:700; }
      .provider-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(240px,1fr)); gap:18px; }
      .provider-card { background:var(--white); border:1px solid var(--line); border-radius:20px; overflow:hidden; box-shadow:0 8px 24px rgba(39,54,43,.06); transition:transform .2s,box-shadow .2s,border-color .2s; display:flex; flex-direction:column; }
      .provider-card:hover { transform:translateY(-4px); box-shadow:0 16px 32px rgba(39,54,43,.12); border-color:var(--coral); }
      .card-image { height:170px; background-size:cover; background-position:center; width:100%; transition:transform .35s ease; }
      .provider-card:hover .card-image { transform:scale(1.04); }
      .card-body { padding:18px; display:flex; flex-direction:column; flex:1; }
      .card-header-row { display:flex; justify-content:space-between; gap:10px; align-items:center; margin-bottom:10px; }
      .pill { background:#f3ead6; border-radius:999px; padding:6px 10px; font-size:10px; font-weight:700; text-transform:uppercase; }
      .rating { font-size:12px; font-weight:700; }
      .provider-card h3 { margin:8px 0 10px; font-size:1.25rem; font-family:Fraunces,serif; font-weight:500; }
      .card-body p { margin:0 0 8px; color:var(--muted); line-height:1.5; font-size:.95rem; }
      .card-actions { display:flex; flex-wrap:wrap; gap:8px; margin-top:12px; }
      .btn { display:inline-flex; align-items:center; justify-content:center; padding:10px 12px; border-radius:10px; border:1px solid var(--line); background:var(--white); font-weight:700; font-size:12px; }
      .btn.primary { background:var(--ink); color:#fff; border-color:var(--ink); }
      .btn.whatsapp { background:#25d366; border-color:#25d366; color:#fff; }
      .gallery { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; }
      .gallery img { width:100%; height:190px; object-fit:cover; border-radius:14px; border:1px solid var(--line); transition:transform .3s,box-shadow .3s; }
      .gallery img:hover { transform:scale(1.03); box-shadow:0 10px 24px rgba(39,54,43,.15); }
      .related { color:var(--muted); }
      .related a { text-decoration:underline; text-underline-offset:3px; }
      footer { margin-top:32px; color:var(--muted); }
      @media (max-width:760px) {
        .hero { grid-template-columns:1fr; }
        .hero-visual { min-height:180px; order:-1; }
        .hero-copy { padding:24px 20px 28px; }
        .topbar { flex-direction:column; align-items:flex-start; }
        .provider-grid { grid-template-columns:1fr; }
        .two-col { grid-template-columns:1fr; }
        .section { padding:20px 16px; }
        .gallery { grid-template-columns:repeat(2,1fr); }
      }
"""

NAV = """          <a class="button" href="/">Inicio</a>
          <a class="button" href="/categorias/">Categorías</a>
          <a class="button" href="/mapa-interactivo-salento.html">Mapa</a>
          <a class="button" href="/es/">Guía</a>
          <a class="button dark" href="/">Volver al inicio</a>"""

RELATED = """          <a href="/categorias/">Explorar categorías</a> |
          <a href="/es/">Guía turística</a> |
          <a href="/mapa-interactivo-salento.html">Mapa interactivo</a> |
          <a href="/don-chucho-asistente">Don Chucho</a> |
          <a href="/registro-aliados">Registro de aliados</a>"""

RELATED_LIST = """          <ul>
            <li><a href="/don-chucho-asistente">Don Chucho, tu asistente turístico de Salento</a></li>
            <li><a href="/estado-actual-salento-hoteles-abiertos-vias-libres-valle-cocora-operando-100">Estado actual de Salento</a></li>
            <li><a href="/hoteles-abiertos-salento">Hoteles y alojamientos en Salento</a></li>
            <li><a href="/landing-estado-actual-salento-2026">Guía de Salento 2026</a></li>
            <li><a href="/mapa-interactivo-salento.html">Mapa interactivo de Salento</a></li>
            <li><a href="/registro-aliados">Registro de aliados locales</a></li>
            <li><a href="/salento-seguro-turismo">Turismo responsable en Salento</a></li>
            <li><a href="/valle-cocora-accesible-100">Visitar el Valle del Cocora</a></li>
            <li><a href="/vias-salento-libres-acceso">Cómo llegar a Salento</a></li>
          </ul>"""

IM = '/imagenes-salento/'

def gallery(imgs, names):
    lis = ''.join('<img src="%s%s" alt="%s" loading="lazy" />' % (IM, u, n)
                  for u, n in zip(imgs, names))
    return '        <section class="section">\n          <h2>Salento en imágenes</h2>\n          <div class="gallery">%s</div>\n        </section>' % lis

def page(slug, eyebrow, h1, lead, highlights, actions, hero_img, hero_alt, sections, gallery_imgs=None, gallery_names=None):
    gal = gallery(gallery_imgs, gallery_names) if gallery_imgs else ''
    gal_sep = '\n\n' if gal else ''
    return f'''<!doctype html>
<html lang="es-CO">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{TITLE[slug]}</title>
    <meta name="description" content="{DESC[slug]}">
    <meta name="robots" content="index,follow,max-image-preview:large">
    <link rel="canonical" href="https://www.salentoalamano.com/{slug}.html">
    <link rel="alternate" hreflang="es-CO" href="https://www.salentoalamano.com/{slug}.html" />
    <link rel="alternate" hreflang="x-default" href="https://www.salentoalamano.com/{slug}.html" />>
    <link rel="stylesheet" href="/page-theme.css">
    <script type="application/ld+json">{{"@context":"https://schema.org","@type":"WebPage","name":"{ihtml.escape(h1)}","description":"{DESC[slug]}","url":"https://www.salentoalamano.com/{slug}.html","inLanguage":"es-CO","isPartOf":{{"@type":"WebSite","name":"Salento a la Mano","url":"https://www.salentoalamano.com/"}}}}</script>
    <style>{CSS}</style>
  </head>
  <body>
    <div class="container">
      <header class="topbar">
        <a class="brand" href="/"><img src="/logo_salento2026.webp" alt="Salento a la Mano" class="brand-logo" /><span>Salento a la Mano</span></a>
        <nav class="top-actions" aria-label="Navegación principal">
{NAV}
        </nav>
      </header>
      <main>
        <section class="hero">
          <div class="hero-copy">
            <div class="eyebrow">{eyebrow}</div>
            <h1>{h1}</h1>
            <p class="lead">{lead}</p>
            <div class="highlights">{highlights}</div>
            <div class="actions">{actions}</div>
          </div>
          <div class="hero-visual" style="background-image:url('{hero_img}')" aria-label="{hero_alt}"></div>
        </section>

{sections}{gal_sep}{gal}

        <nav aria-label="Enlaces relacionados" class="section related">
{RELATED}
        </nav>

        <section class="section">
          <h2>También puede interesarte</h2>
{RELATED_LIST}
        </section>

        <div class="actions" style="margin-top:24px">
          <a class="button primary" href="/">Volver al inicio</a>
          <a class="button dark" href="/mapa-interactivo-salento.html">Abrir mapa</a>
          <a class="button" href="/categorias/">Ver categorías</a>
        </div>
      </main>
      <footer style="margin-top:32px;color:var(--muted)">
        <p>© Salento a la Mano · Guía local Salento, Quindío · <a href="/">salentoalamano.com</a></p>
      </footer>
    </div>
    <script src="/quick-nav.js" defer></script>
  </body>
</html>
'''

TITLE = {
 'salento-seguro-turismo': 'Turismo en Salento: recomendaciones y planificación segura',
 'valle-cocora-accesible-100': 'Valle del Cocora: acceso, rutas y planificación de visita',
 'estado-actual-salento-hoteles-abiertos-vias-libres-valle-cocora-operando-100': 'Estado actual de Salento: información turística verificada',
 'landing-estado-actual-salento-2026': 'Salento 2026: guía de estado actual y planificación turística',
 'registro-aliados': 'Registro de aliados turísticos de Salento | Salento a la Mano',
 'don-chucho-asistente': 'Don Chucho: asistente turístico de Salento | Salento a la Mano',
}
DESC = {
 'salento-seguro-turismo': 'Encuentra recomendaciones prácticas para visitar Salento, Quindío: movilidad, clima, reservas, rutas y servicios turísticos locales.',
 'valle-cocora-accesible-100': 'Planifica tu visita al Valle del Cocora desde Salento con información sobre acceso, transporte, rutas, clima y operadores locales.',
 'estado-actual-salento-hoteles-abiertos-vias-libres-valle-cocora-operando-100': 'Consulta el estado actual de Salento, Quindío: alojamientos, vías, Valle del Cocora y servicios turísticos con información verificada.',
 'landing-estado-actual-salento-2026': 'Guía actualizada para planear un viaje a Salento en 2026: alojamientos, gastronomía, Valle del Cocora, rutas y servicios locales.',
 'registro-aliados': 'Registra tu negocio turístico de Salento a la Mano y comparte información clara de contacto, ubicación, servicios y atención al viajero.',
 'don-chucho-asistente': 'Consulta información turística de Salento, Quindío con Don Chucho y descubre lugares, rutas, servicios y recomendaciones locales.',
}

PAGES = {}

PAGES['salento-seguro-turismo'] = dict(
 eyebrow='Turismo responsable · Salento, Quindío',
 h1='Turismo responsable en Salento',
 lead='Planifica con información actualizada, respeta las normas ambientales y confirma las condiciones de cada ruta o servicio con fuentes locales antes de salir.',
 highlights='<span class="highlight">Movilidad verificable</span><span class="highlight">Reserva directa</span><span class="highlight">Cuida el Cocora</span>',
 actions='<a class="button primary" href="#planifica">Cómo planificar</a><a class="button dark" href="/mapa-interactivo-salento.html">Mapa interactivo</a><a class="button" href="/faq-salento-preguntas-frecuentes-turistas-informacion-oficial.html">Preguntas frecuentes</a>',
 hero_img=IM+'pueblo.webp', hero_alt='Calle de Salento',
 sections='''        <section class="section" id="planifica">
          <h2>Antes de salir</h2>
          <div class="two-col">
            <div>
              <p><strong>Confirma condiciones locales.</strong> El clima de montaña cambia rápido: llueve en Salento y puede estar soleado en el Valle del Cocora. Consulta el estado de las vías y el acceso al parque antes de cada salida.</p>
              <p><strong>Reserva directo con los locales.</strong> Hoteles, transportadores y restaurantes de la región atienden por WhatsApp. Reservar directo evita intermediarios y asegura disponibilidad real.</p>
              <p><strong>Respeta los límites del Cocora.</strong> El Valle del Cocora es reserva natural: los grupos de palmistas tienen cupos y horarios definidos por las comunidades locales. No salgas de los senderos autorizados.</p>
            </div>
            <div class="facts">
              <div class="fact"><strong>Mejor época</strong>Todo el año; lluvias más frecuentes abr–may y oct–nov</div>
              <div class="fact"><strong>Altitud Salento</strong>~1.895 msnm · Cocora ~1.500–2.400 msnm</div>
              <div class="fact"><strong>Qué llevar</strong>Chaqueta impermeable, calzado de montaña, bloqueador y efectivo</div>
              <div class="fact"><strong>Asistencia</strong>Línea nacional 123 · Don Chucho en esta web</div>
            </div>
          </div>
        </section>

        <section class="section">
          <h2>Planificación paso a paso</h2>
          <ul class="checklist">
            <li>Revisa el <a href="/estado-actual-salento-hoteles-abiertos-vias-libres-valle-cocora-operando-100">estado actual de Salento</a> para confirmar qué está abierto hoy.</li>
            <li>Elige alojamiento con <a href="/hoteles-abiertos-salento">contacto directo verificado</a> y confirma check-in y políticas.</li>
            <li>Para el Cocora, coordina jeeps Willys en la plaza o un tour con operador local.</li>
            <li>Guarda los números de <a href="/seguridad-salento-emergencias">emergencias</a> y la ubicación de tu alojamiento.</li>
            <li>Consulta a <a href="/don-chucho-asistente">Don Chucho</a> para recomendaciones actualizadas por tema o idioma.</li>
          </ul>
        </section>''',
 gallery_imgs=['palmas.webp','landscape.webp','iglesia.webp','calle.webp','destinos.webp'],
 gallery_names=['Palmas de cera','Panorama de Salento','Iglesia del pueblo','Calle empedrada','Centro de Salento'])

PAGES['valle-cocora-accesible-100'] = dict(
 eyebrow='Valle del Cocora · Reserva natural',
 h1='Visitar el Valle del Cocora',
 lead='El Cocora es la reserva de palma de cera más grande del mundo. Así se accede hoy: transporte, senderos, cupos y qué esperar en cada temporada.',
 highlights='<span class="highlight">Jeeps Willys desde la plaza</span><span class="highlight">Sendero ~2,4 km</span><span class="highlight">Cupos por comunidad</span>',
 actions='<a class="button primary" href="#acceso">Cómo llegar</a><a class="button dark" href="/mapa-interactivo-salento.html">Mapa interactivo</a><a class="button" href="/categorias/atractivos-turisticos.html">Atractivos</a>',
 hero_img=IM+'valle-cocora-palmas-2.webp', hero_alt='Palmas de cera en el Valle del Cocora',
 sections='''        <section class="section" id="acceso">
          <h2>Cómo se accede</h2>
          <div class="two-col">
            <div>
              <p><strong>Desde Salento:</strong> los jeeps Willys salen de la plaza de Bolívar hacia la entrada del valle (Vereda Boquía). El trayecto toma entre 25 y 35 minutos por vía veredal. También hay tours con operadores locales que incluyen transporte y guía.</p>
              <p><strong>Entrada al sendero:</strong> desde el parqueadero de la comunidad hay un sendero de aproximadamente 2,4 km hasta el mirador de las palmas. Se recorre a pie, con desnivel moderado.</p>
              <p><strong>Cupos y horarios:</strong> las comunidades de la reserva regulan el ingreso por grupos y franjas horarias. Llega temprano (antes de las 9 a.m.) para ver la mejor luz y evitar aglomeraciones.</p>
            </div>
            <div class="facts">
              <div class="fact"><strong>Distancia desde Salento</strong>~11 km en jeep</div>
              <div class="fact"><strong>Sendero al mirador</strong>~2,4 km ida y vuelta</div>
              <div class="fact"><strong>Mejor horario</strong>6:30 – 9:30 a.m. para la mejor luz</div>
              <div class="fact"><strong>Costo aprox.</strong>Entrada a la reserva + transporte en jeep</div>
            </div>
          </div>
        </section>

        <section class="section">
          <h2>Qué llevar y qué esperar</h2>
          <div class="two-col">
            <ul class="checklist">
              <li>Calzado de montaña con buen agarre: el sendero puede estar lodoso.</li>
              <li>Chaqueta liviana y impermeable: la temperatura baja en la madrugada y la lluvia es frecuente.</li>
              <li>Agua y snacks: no hay comercio dentro de la reserva.</li>
              <li>Bloqueador y binoculares para aves: el Cocora es Área Importante para las Aves.</li>
            </ul>
            <div>
              <p><strong>Miradores:</strong> además del mirador principal hay puntos intermedios con vistas a las palmas y al valle. Algunos tours incluyen miradores alternativos menos concurridos.</p>
              <p><strong>Regreso:</strong> los jeeps regresan a Salento en la tarde; confirma el horario de tu transporte antes de iniciar el sendero.</p>
            </div>
          </div>
        </section>

        <section class="section">
          <h2>Operadores y tours locales</h2>
          <p style="color:#4d5a51;line-height:1.6">El directorio tiene guías de <a href="/categorias/coffee-tours.html">coffee tours por las fincas</a> y <a href="/categorias/atractivos-turisticos.html">atractivos de la región</a>. Para transporte directo, revisa las fichas de jeeps Willys y cooperativas en el <a href="/mapa-interactivo-salento.html">mapa interactivo</a>.</p>
        </section>''',
 gallery_imgs=['palmas.webp','colombia-palms.webp','landscape.webp','pueblo.webp','iglesia.webp'],
 gallery_names=['Valle del Cocora','Palmas de cera','Salento','Calle del pueblo','Iglesia'])

PAGES['estado-actual-salento-hoteles-abiertos-vias-libres-valle-cocora-operando-100'] = dict(
 eyebrow='Información verificada · Salento, Quindío',
 h1='Estado actual de Salento',
 lead='Alojamientos, vías y servicios turísticos verificados en el directorio local. Esta página se actualiza con la información del catálogo y las fuentes oficiales.',
 highlights='<span class="highlight">Datos del directorio local</span><span class="highlight">Actualización continua</span><span class="highlight">Sin intermediarios</span>',
 actions='<a class="button primary" href="#alojamientos">Hoteles abiertos</a><a class="button dark" href="/hoteles-abiertos-salento.html">Ver hoteles</a><a class="button" href="/mapa-interactivo-salento.html">Mapa</a>',
 hero_img=IM+'calle.webp', hero_alt='Calle de Salento',
 sections='''        <section class="section" id="alojamientos">
          <h2>Alojamientos y servicios</h2>
          <div class="two-col">
            <div>
              <p>El directorio mantiene fichas verificadas de hoteles, hostales y cabañas en Salento con contacto directo por WhatsApp, horarios y referencias de ubicación. Los establecimientos con sello de verificación confirmaron su información con el equipo local.</p>
              <p>Para el Valle del Cocora y Boquía hay opciones de alojamiento rural y glamping dentro o cerca de la reserva natural. Consulta las fichas de <a href="/categorias/alojamientos.html">alojamientos</a> y <a href="/categorias/camping.html">camping</a>.</p>
            </div>
            <div class="facts">
              <div class="fact"><strong>Hoteles y hostales</strong>Directorio con contacto WhatsApp</div>
              <div class="fact"><strong>Valle del Cocora</strong>Jeeps operativos desde la plaza</div>
              <div class="fact"><strong>Vías</strong>Carretera Armenia–Salento en buen estado</div>
              <div class="fact"><strong>Servicios</strong>Plaza, terminal y restaurantes activos</div>
            </div>
          </div>
        </section>

        <section class="section">
          <h2>Fuentes y verificación</h2>
          <p style="color:#4d5a51;line-height:1.6">La información de esta página proviene del catálogo verificado de Salento a la Mano y de reportes de operadores locales. Las condiciones de vías, cupos de la reserva y horarios pueden cambiar por clima o decisiones de las comunidades; siempre confirma el mismo día de tu visita con el proveedor o en la <a href="/faq-salento-preguntas-frecuentes-turistas-informacion-oficial.html">FAQ oficial</a>.</p>
        </section>

        <section class="section">
          <h2>Atajos útiles</h2>
          <div class="provider-grid">
            <article class="provider-card" onclick="window.location.href='/hoteles-abiertos-salento.html'" role="link" tabindex="0" style="cursor:pointer">
              <div class="card-image" style="background-image:url('/imagenes-salento/pueblo.webp')"></div>
              <div class="card-body"><div class="card-header-row"><span class="pill">Alojamiento</span></div><h3>Hoteles abiertos</h3><p>Lista de alojamientos con contacto directo.</p><div class="card-actions"><a class="btn primary" href="/hoteles-abiertos-salento.html">Ver hoteles</a></div></div>
            </article>
            <article class="provider-card" onclick="window.location.href='/valle-cocora-accesible-100.html'" role="link" tabindex="0" style="cursor:pointer">
              <div class="card-image" style="background-image:url('/imagenes-salento/valle-cocora-palmas-2.webp')"></div>
              <div class="card-body"><div class="card-header-row"><span class="pill">Naturaleza</span></div><h3>Valle del Cocora</h3><p>Acceso, rutas y planificación de visita.</p><div class="card-actions"><a class="btn primary" href="/valle-cocora-accesible-100.html">Ver guía</a></div></div>
            </article>
            <article class="provider-card" onclick="window.location.href='/mapa-interactivo-salento.html'" role="link" tabindex="0" style="cursor:pointer">
              <div class="card-image" style="background-image:url('/imagenes-salento/colombia-palms.webp')"></div>
              <div class="card-body"><div class="card-header-row"><span class="pill">Explorar</span></div><h3>Mapa interactivo</h3><p>Todos los lugares verificados en un solo mapa.</p><div class="card-actions"><a class="btn primary" href="/mapa-interactivo-salento.html">Abrir mapa</a></div></div>
            </article>
          </div>
        </section>''',
 gallery_imgs=['pueblo.webp','landscape.webp','calle.webp','iglesia.webp','destinos.webp'],
 gallery_names=['Salento','Panorama','Calle','Iglesia','Centro'])

PAGES['landing-estado-actual-salento-2026'] = dict(
 eyebrow='Guía 2026 · Planifica tu viaje',
 h1='Guía de Salento 2026',
 lead='Todo lo que necesitas para planear tu viaje al Eje Cafetero: dónde dormir, qué comer, cómo llegar al Cocora y cómo moverte sin intermediarios.',
 highlights='<span class="highlight">Alojamientos directos</span><span class="highlight">Rutas verificadas</span><span class="highlight">Turismo responsable</span>',
 actions='<a class="button primary" href="#empieza">Empezar</a><a class="button dark" href="/mapa-interactivo-salento.html">Mapa interactivo</a><a class="button" href="/es/guias/que-hacer-en-salento-3-dias.html">Qué hacer en 3 días</a>',
 hero_img=IM+'landscape.webp', hero_alt='Paisaje del Eje Cafetero',
 sections='''        <section class="section" id="empieza">
          <h2>Por dónde empezar</h2>
          <div class="provider-grid">
            <article class="provider-card" onclick="window.location.href='/categorias/alojamientos.html'" role="link" tabindex="0" style="cursor:pointer">
              <div class="card-image" style="background-image:url('/imagenes-salento/pueblo.webp')"></div>
              <div class="card-body"><div class="card-header-row"><span class="pill">Dormir</span></div><h3>Alojamientos</h3><p>Hoteles, hostales y cabañas con reserva directa.</p><div class="card-actions"><a class="btn primary" href="/categorias/alojamientos.html">Explorar</a></div></div>
            </article>
            <article class="provider-card" onclick="window.location.href='/categorias/restaurantes.html'" role="link" tabindex="0" style="cursor:pointer">
              <div class="card-image" style="background-image:url('/imagenes-salento/trucha%20y%20patacon.webp')"></div>
              <div class="card-body"><div class="card-header-row"><span class="pill">Comer</span></div><h3>Restaurantes</h3><p>Gastronomía quindiana: trucha, patacones y café.</p><div class="card-actions"><a class="btn primary" href="/categorias/restaurantes.html">Explorar</a></div></div>
            </article>
            <article class="provider-card" onclick="window.location.href='/valle-cocora-accesible-100.html'" role="link" tabindex="0" style="cursor:pointer">
              <div class="card-image" style="background-image:url('/imagenes-salento/valle-cocora-palmas-2.webp')"></div>
              <div class="card-body"><div class="card-header-row"><span class="pill">Naturaleza</span></div><h3>Valle del Cocora</h3><p>La reserva de palma de cera: acceso y rutas.</p><div class="card-actions"><a class="btn primary" href="/valle-cocora-accesible-100.html">Ver guía</a></div></div>
            </article>
            <article class="provider-card" onclick="window.location.href='/categorias/coffee-tours.html'" role="link" tabindex="0" style="cursor:pointer">
              <div class="card-image" style="background-image:url('/imagenes-salento/colombia-palms.webp')"></div>
              <div class="card-body"><div class="card-header-row"><span class="pill">Café</span></div><h3>Coffee tours</h3><p>Recorre fincas cafetaleras con productores locales.</p><div class="card-actions"><a class="btn primary" href="/categorias/coffee-tours.html">Explorar</a></div></div>
            </article>
          </div>
        </section>

        <section class="section">
          <h2>Guías prácticas</h2>
          <ul class="checklist">
            <li><a href="/vias-salento-libres-acceso">Cómo llegar a Salento</a> desde Armenia, Pereira y Bogotá.</li>
            <li><a href="/es/guias/que-hacer-en-salento-3-dias.html">Qué hacer en Salento en 3 días</a>: itinerario sugerido.</li>
            <li><a href="/es/guias/guia-valle-del-cocora.html">Guía del Valle del Cocora</a>: senderos y recomendaciones.</li>
            <li><a href="/es/guias/mejores-coffee-tours-salento.html">Mejores coffee tours</a> de la región.</li>
            <li><a href="/salento-seguro-turismo">Turismo responsable</a>: normativa ambiental y buenas prácticas.</li>
          </ul>
        </section>''',
 gallery_imgs=['landscape.webp','palmas.webp','pueblo.webp','calle.webp','iglesia.webp'],
 gallery_names=['Paisaje del Eje','Palmas de cera','Salento','Calle','Iglesia'])

PAGES['registro-aliados'] = dict(
 eyebrow='Comunidad local · Salento a la Mano',
 h1='Registro de aliados locales',
 lead='¿Tienes un negocio turístico en Salento? Súmate al directorio verificado: más visibilidad, contacto directo con viajeros y cero comisiones por reserva.',
 highlights='<span class="highlight">Contacto directo</span><span class="highlight">Sin comisiones</span><span class="highlight">Ficha verificada</span>',
 actions='<a class="button primary" href="https://wa.me/573001234567?text=Hola%2C%20quiero%20registrar%20mi%20negocio%20en%20Salento%20a%20la%20Mano" target="_blank" rel="noreferrer">Registrar por WhatsApp</a><a class="button dark" href="/categorias/">Ver directorio</a>',
 hero_img=IM+'destinos.webp', hero_alt='Centro de Salento',
 sections='''        <section class="section">
          <h2>Qué incluye el registro</h2>
          <div class="two-col">
            <ul class="checklist">
              <li>Ficha pública en el directorio con tu información verificada.</li>
              <li>Presencia en el <a href="/mapa-interactivo-salento.html">mapa interactivo</a> y las categorías del sitio.</li>
              <li>Contacto directo por WhatsApp: el viajero te escribe sin intermediarios.</li>
              <li>Posibilidad de enriquecer tu ficha con menú, galería y datos del lugar.</li>
            </ul>
            <div class="facts">
              <div class="fact"><strong>Para quién</strong>Hoteles, restaurantes, cafés, tours, transporte y comercios turísticos</div>
              <div class="fact"><strong>Costo</strong>Registro básico gratuito; opciones de enriquecimiento según acuerdo</div>
              <div class="fact"><strong>Verificación</strong>Confirmamos datos de contacto y ubicación antes de publicar</div>
            </div>
          </div>
        </section>

        <section class="section">
          <h2>Cómo registrarte</h2>
          <p style="color:#4d5a51;line-height:1.6">Escríbenos por WhatsApp con el nombre de tu negocio, tipo de servicio, dirección o referencia y un número de contacto. Te pediremos confirmar la información y en pocos días tu ficha estará visible en el directorio. Si ya tienes página propia en el sitio, el registro sirve para mantener tus datos actualizados.</p>
        </section>''',
 gallery_imgs=['destinos.webp','calle.webp','pueblo.webp','iglesia.webp','landscape.webp'],
 gallery_names=['Centro','Calle','Salento','Iglesia','Paisaje'])

PAGES['don-chucho-asistente'] = dict(
 eyebrow='Asistente turístico · 14 idiomas',
 h1='Don Chucho, tu asistente turístico de Salento',
 lead='Pregunta lo que necesites sobre Salento y el Valle del Cocora: lugares, rutas, precios aproximados, clima y recomendaciones locales. Responde en más de 14 idiomas.',
 highlights='<span class="highlight">Gratis · 24/7</span><span class="highlight">14 idiomas</span><span class="highlight">Base local verificada</span>',
 actions='<a class="button primary" href="/">Abrir Salento a la Mano y chatear</a><a class="button dark" href="/mapa-interactivo-salento.html">Mapa interactivo</a><a class="button" href="/categorias/">Explorar directorio</a>',
 hero_img=IM+'iglesia.webp', hero_alt='Iglesia de Salento',
 sections='''        <section class="section">
          <h2>Qué puedes preguntarle</h2>
          <div class="two-col">
            <ul class="checklist">
              <li>Cómo llegar al Valle del Cocora y cuánto cuesta el transporte.</li>
              <li>Qué hoteles, restaurantes o cafés hay abiertos y cómo contactarlos.</li>
              <li>Rutas de café, cabalgatas, miradores y actividades por la región.</li>
              <li>Clima, qué llevar y recomendaciones según tu fecha de viaje.</li>
              <li>Información en tu idioma: español, inglés, francés, alemán, portugués y más.</li>
            </ul>
            <div class="facts">
              <div class="fact"><strong>Disponibilidad</strong>Siempre activo en la página principal</div>
              <div class="fact"><strong>Idiomas</strong>Español, inglés, francés, alemán, portugués, italiano, chino y más</div>
              <div class="fact"><strong>Datos</strong>Base de conocimiento local verificada</div>
              <div class="fact"><strong>Costo</strong>Gratis para el viajero</div>
            </div>
          </div>
        </section>

        <section class="section">
          <h2>También puedes explorar directamente</h2>
          <p style="color:#4d5a51;line-height:1.6">Si prefieres navegar por tu cuenta: el <a href="/mapa-interactivo-salento.html">mapa interactivo</a> muestra todos los lugares verificados, las <a href="/categorias/">categorías</a> organizan el directorio por tipo de servicio y la <a href="/es/">guía turística</a> tiene itinerarios y respuestas frecuentes.</p>
        </section>''',
 gallery_imgs=['iglesia.webp','pueblo.webp','landscape.webp','calle.webp','palmas.webp'],
 gallery_names=['Iglesia','Salento','Paisaje','Calle','Cocora'])

for slug, kw in PAGES.items():
    out = page(slug, **kw)
    fp = os.path.join(ROOT, slug + '.html')
    open(fp, 'w', encoding='utf-8').write(out)
    print('OK', slug, len(out)//1024, 'KB')
