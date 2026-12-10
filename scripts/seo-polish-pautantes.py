#!/usr/bin/env python3
"""SEO polish para paginas-pautantes: reescribe <title> y meta description.

- Titulo: "<Nombre> | <Categoria> en Salento, Quindio — Salento a la Mano"
  con fallbacks para respetar ~62 caracteres.
- Descripcion: conserva la existente, garantiza ubicacion (Salento/Quindio)
  y la expande hacia ~150-170 chars con CTA de marca.

Uso: python scripts/seo-polish-pautantes.py [--dry-run]
"""
import os, re, sys, glob

ROOT = os.path.join(os.path.dirname(__file__), '..', 'public')
PP = os.path.join(ROOT, 'paginas-pautantes')
DRY = '--dry-run' in sys.argv

CAT_LABEL = {
    'atractivos-turisticos': 'Atracción turística',
    'alojamientos': 'Alojamiento',
    'restaurantes': 'Restaurante',
    'servicios': 'Servicio',
    'cafes': 'Café',
    'artesanias': 'Artesanías',
    'tiendas': 'Tienda',
    'coffee-tours': 'Coffee tour',
    'restaurante-bar': 'Restaurante y bar',
    'camping': 'Camping',
    'postres-y-dulces-tipicos': 'Postre y dulce típico',
}

TAIL = 'Todo en Salento a la Mano: ubicación, contacto y más.'
LOC = 'Está en Salento, Quindío.'


def build_title(name, cat):
    cands = []
    if cat:
        cands += [
            f'{name} | {cat} en Salento, Quindío — Salento a la Mano',
            f'{name} | {cat} en Salento — Salento a la Mano',
            f'{name} | {cat} en Salento, Quindío',
            f'{name} | {cat} en Salento',
        ]
    cands += [
        f'{name} en Salento, Quindío — Salento a la Mano',
        f'{name} | Salento a la Mano',
        f'{name} en Salento, Quindío',
    ]
    for c in cands:
        if len(c) <= 62:
            return c
    return min(cands, key=len)


def truncate_desc(d, limit=168):
    """Corta en frontera de frase; si no hay, en espacio."""
    if len(d) <= limit:
        return d
    cut = d[:limit]
    p = cut.rfind('. ')
    if p > 80:
        return cut[:p + 1]
    p = cut.rfind(' ')
    return cut[:p].rstrip('.,;:') + '.' if p > 0 else cut.rstrip('.,;:') + '.'


def fix_desc(old):
    d = re.sub(r'\s+', ' ', old or '').strip()
    if not d:
        return ''
    if not re.search(r'[.!?…]["\')\]]*$', d):
        d += '.'
    low = d.lower()
    if 'salento' not in low and 'quind' not in low:
        d = d.rstrip('.') + ' ' + LOC
    full = f'{d} {TAIL}'
    if len(full) <= 172:
        return full
    if len(d) <= 170:
        return d
    return truncate_desc(d)


changed = skipped = 0
for f in sorted(glob.glob(os.path.join(PP, '*', 'index.html'))):
    slug = os.path.basename(os.path.dirname(f))
    h = open(f, encoding='utf-8').read()
    t = re.search(r'<title>([^<]*)</title>', h)
    d = re.search(r'<meta name="description" content="([^"]*)"', h)
    if not t or 'Redirigiendo' in t.group(1):
        skipped += 1
        continue
    title_old = t.group(1)
    name = title_old.split(' | ')[0].strip()
    if not name:
        skipped += 1
        continue
    m = re.search(r'categorias/([a-z0-9-]+)\.html', h)
    cat = CAT_LABEL.get(m.group(1)) if m else None
    title_new = build_title(name, cat)
    desc_old = d.group(1) if d else ''
    desc_new = fix_desc(desc_old)
    if title_new == title_old and desc_new == desc_old:
        continue
    if not DRY:
        h2 = h.replace(f'<title>{title_old}</title>', f'<title>{title_new}</title>', 1)
        if d:
            h2 = h2.replace(f'<meta name="description" content="{desc_old}"',
                            f'<meta name="description" content="{desc_new}"', 1)
        elif desc_new:
            h2 = h2.replace('</head>',
                            f'<meta name="description" content="{desc_new}">\n</head>', 1)
        open(f, 'w', encoding='utf-8').write(h2)
    changed += 1
    if DRY or changed <= 8:
        print(f'--- {slug}')
        print(f'  T: {title_old[:70]}')
        print(f'  > {title_new}')
        print(f'  D({len(desc_old)}): {desc_old[:70]}')
        print(f'  >({len(desc_new)}): {desc_new[:90]}')

print(f'\n{"DRY-RUN " if DRY else ""}cambiadas={changed} omitidas={skipped}')
