#!/usr/bin/env python3
"""Enriquece las paginas-pautantes planas: hero con foto real + galeria con imagenes.

Para cada public/paginas-pautantes/<slug>/index.html con <=2 <img>:
- hero-image recibe background-image con foto thematic de la categoria
- los placeholders .photo-pending se reemplazan por <img> reales

Fuentes de imagen: /pautas/<tema>/imagenes/ y /imagenes-salento/.
"""
import os, re, glob, urllib.parse, hashlib

ROOT = os.path.join(os.path.dirname(__file__), '..', 'public')
PP = os.path.join(ROOT, 'paginas-pautantes')

def imgs_in(dir_rel):
    d = os.path.join(ROOT, dir_rel.lstrip('/'))
    if not os.path.isdir(d):
        return []
    out = []
    for f in sorted(os.listdir(d)):
        fl = f.lower()
        if not fl.endswith(('.webp', '.jpg', '.jpeg', '.png')):
            continue
        if any(x in fl for x in ('logo', 'arte', '-400.', '-800.', 'icon', 'svg')):
            continue
        out.append(dir_rel.rstrip('/') + '/' + urllib.parse.quote(f))
    return out

GENERIC = {
    'pueblo': '/imagenes-salento/pueblo.webp',
    'calle': '/imagenes-salento/calle.webp',
    'iglesia': '/imagenes-salento/iglesia.webp',
    'landscape': '/imagenes-salento/salento-landscape.webp',
    'palmas': '/imagenes-salento/valle-cocora-palmas-2.webp',
    'palms': '/imagenes-salento/colombia-palms.webp',
    'destinos': '/imagenes-salento/destinos-75.webp',
    'trucha': '/imagenes-salento/trucha1.webp',
    'trucha-patacon': '/imagenes-salento/trucha%20y%20patacon.webp',
    'patacon': '/imagenes-salento/patacon.webp',
    'patacon2': '/imagenes-salento/patacon2.webp',
}

POOLS = {
    'alojamientos': [
        '/pautas/hotel_boutique_palmas_de_salento/imagenes',
        '/pautas/hotel-green-house/imagenes',
        '/pautas/mahalo_hostel/imagenes',
        '/pautas/hotel_camino_nacional/imagenes',
        '/pautas/hotel_la_floresta_salento/imagenes',
        '/pautas/hotel_salento_real/imagenes',
        '/pautas/hotel-barranqueros',
    ],
    'restaurantes': [
        '/pautas/restaurante_la_casona/imagenes',
        '/pautas/restaurante-al-sabor-de-la-lena/imagenes',
        '/pautas/restaurante-bar-shalem/imagenes',
        '/pautas/restaurante_bar_fonda_boquia/imagenes',
    ],
    'restaurante-bar': [
        '/pautas/restaurante-bar-shalem/imagenes',
        '/pautas/restaurante_bar_fonda_boquia/imagenes',
        '/pautas/restaurante_la_casona/imagenes',
    ],
    'cafes': [
        '/pautas/coffee-tour-alojamiento-finca-hotel-el-ocaso/imagenes',
        '/pautas/coffee-tour-finca-cafetera-don-elias/imagenes',
        '/pautas/coffee-tour-finca-don-eduardo/imagenes',
        '/pautas/el_recuerdo_coffee_tour/imagenes',
    ],
    'coffee-tours': [
        '/pautas/coffee-tour-alojamiento-finca-hotel-el-ocaso/imagenes',
        '/pautas/coffee-tour-finca-cafetera-don-elias/imagenes',
        '/pautas/coffee-tour-finca-don-eduardo/imagenes',
        '/pautas/el_recuerdo_coffee_tour/imagenes',
    ],
    'atractivos-turisticos': [
        '/pautas/mirador-manos-de-cocora/imagenes',
        '/pautas/mirador_mano_de_dios/imagenes',
        '/pautas/parque-mirador-la-vida-bella/imagenes',
        '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes',
        '/pautas/cabalgatas_cocora_magica/imagenes',
        '/pautas/atardecer_de_salento/imagenes',
    ],
    'servicios': [
        '/pautas/cootracocora_ltda/imagenes',
        '/pautas/moto_aventura_110/imagenes',
        '/pautas/downhill_bike_salento/imagenes',
    ],
    'artesanias': [],
    'tiendas': [],
    'postres-y-dulces-tipicos': [],
    'camping': ['/pautas/reserva-natural-cascadas-de-santa-rita/imagenes'],
}

FALLBACK = {
    'alojamientos': ['pueblo', 'calle', 'iglesia', 'landscape', 'palms'],
    'restaurantes': ['trucha', 'trucha-patacon', 'patacon', 'patacon2', 'landscape'],
    'restaurante-bar': ['trucha-patacon', 'patacon', 'patacon2', 'landscape'],
    'cafes': ['landscape', 'palmas', 'pueblo', 'calle'],
    'coffee-tours': ['landscape', 'palmas', 'pueblo', 'calle'],
    'atractivos-turisticos': ['palmas', 'landscape', 'palms', 'pueblo', 'iglesia'],
    'servicios': ['calle', 'pueblo', 'landscape', 'destinos'],
    'artesanias': ['calle', 'pueblo', 'iglesia', 'destinos'],
    'tiendas': ['calle', 'pueblo', 'iglesia', 'destinos'],
    'postres-y-dulces-tipicos': ['patacon', 'patacon2', 'trucha-patacon', 'patacon'],
    'camping': ['palmas', 'landscape', 'palms'],
}

def build_pool(cat):
    pool = []
    for d in POOLS.get(cat, []):
        pool += imgs_in(d)
    fb = FALLBACK.get(cat, FALLBACK['servicios'])
    pool += [GENERIC[k] for k in fb]
    # dedupe preserving order
    seen, out = set(), []
    for u in pool:
        if u not in seen:
            seen.add(u); out.append(u)
    return out

def pick(pool, slug, n=6):
    if not pool:
        return []
    start = int(hashlib.md5(slug.encode()).hexdigest(), 16) % len(pool)
    return [pool[(start + i) % len(pool)] for i in range(min(n, len(pool)))]

PENDING_RE = re.compile(
    r'<div class="photo-pending"[^>]*>.*?</div>', re.S)

def enrich(path):
    s = open(path, encoding='utf-8', errors='ignore').read()
    if len(s) < 3000 or s.count('<img') > 2:
        return False
    m = re.search(r'href="(/categorias/([a-z0-9-]+))\.html"', s)
    cat = m.group(2) if m else 'servicios'
    slug = os.path.basename(os.path.dirname(path))
    name = (re.search(r'<h1>([^<]+)</h1>', s) or [None, slug])[1]
    imgs = pick(build_pool(cat), slug)
    if not imgs:
        return False

    # 1) Hero: background-image en .hero-image
    hero = imgs[0]
    if 'class="hero-image"' in s:
        s = re.sub(
            r'<div class="hero-image"([^>]*)></div>',
            lambda mm: ('<div class="hero-image"%s style="background:linear-gradient(rgba(0,0,0,.08),rgba(0,0,0,.28)),url(\'%s\') center/cover">'
                        % (mm.group(1), hero)),
            s, count=1)
    else:
        return False

    # 2) Galeria: placeholders -> <img>
    it = iter(imgs[1:] + imgs)  # rotar, reutilizar si faltan
    def rep(mm):
        try:
            u = next(it)
        except StopIteration:
            u = imgs[-1]
        return ('<img src="%s" alt="%s" loading="lazy"/>' % (u, name))
    s2, n = PENDING_RE.subn(rep, s)
    if n == 0:
        return False
    open(path, 'w', encoding='utf-8').write(s2)
    return True

changed = 0
for d in sorted(os.listdir(PP)):
    p = os.path.join(PP, d, 'index.html')
    if os.path.exists(p) and enrich(p):
        changed += 1
        print('OK', d)
print('TOTAL:', changed)
