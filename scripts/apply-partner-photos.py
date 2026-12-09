#!/usr/bin/env python3
"""Aplica fotos locales a una pagina-pautante: hero bg + galeria.
Uso: python scripts/apply-partner-photos.py <slug> [foto1.jpg ...]
Si no se pasan fotos, usa todas las de public/paginas-pautantes/<slug>/fotos/
"""
import os, re, sys

ROOT = os.path.join(os.path.dirname(__file__), '..', 'public', 'paginas-pautantes')
EXTS = ('.jpg', '.jpeg', '.png', '.webp')

def main():
    slug = sys.argv[1]
    photos = sys.argv[2:]
    if not photos:
        d = os.path.join(ROOT, slug, 'fotos')
        photos = sorted(f for f in os.listdir(d) if f.lower().endswith(EXTS)) if os.path.isdir(d) else []
    if not photos:
        print('sin fotos para', slug); return
    base = f'/paginas-pautantes/{slug}/fotos/'
    fp = os.path.join(ROOT, slug, 'index.html')
    s = open(fp, encoding='utf-8').read()
    name = (re.search(r'<h1>([^<]+)</h1>', s) or [None, slug])[1]

    # hero
    s = re.sub(
        r"(hero-image\" aria-label=\"[^\"]*\" style=\"background:[^;]+),url\('[^']*'\)",
        lambda m: m.group(1) + ",url('" + base + photos[0] + "')", s, count=1)

    # gallery: reemplaza imgs existentes del alt del negocio, ciclando fotos
    it = iter(photos[1:] + photos)
    pat = re.compile(r'<img src="[^"]*" alt="' + re.escape(name) + r'"[^>]*/?>')
    def rep(m):
        u = next(it, photos[-1])
        return '<img src="%s%s" alt="%s" loading="lazy"/>' % (base, u, name)
    s2, n = pat.subn(rep, s)
    if 'hero-image' in s and 'fotos/' in s:
        open(fp, 'w', encoding='utf-8').write(s2)
        print('OK', slug, '| hero:', photos[0], '| gallery reemplazadas:', n)
    else:
        print('SIN MATCH hero/galeria en', slug)

if __name__ == '__main__':
    main()
