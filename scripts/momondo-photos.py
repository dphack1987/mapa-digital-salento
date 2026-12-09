#!/usr/bin/env python3
"""Descarga fotos de un hotel de momondo (CDN Expedia) a fotos/ y las aplica a la pagina.
Uso: python scripts/momondo-photos.py <slug-paginas-pautantes> <url-momondo> [max_fotos]
"""
import os, re, sys, urllib.request, urllib.parse, time

ROOT = os.path.join(os.path.dirname(__file__), '..', 'public', 'paginas-pautantes')
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0'}

def fetch(url, binary=False):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read() if binary else r.read().decode('utf-8', 'ignore')

def main():
    slug, momondo_url = sys.argv[1], sys.argv[2]
    maxf = int(sys.argv[3]) if len(sys.argv) > 3 else 6
    html = fetch(momondo_url)
    # IDs unicos de imagenes himg
    ids = []
    for m in re.finditer(r'(himg/[0-9a-f/]+/[a-zA-Z0-9_\-]+\.jpg)', html):
        base = 'https://content.r9cdn.net/rimg/' + m.group(1)
        if base not in ids:
            ids.append(base)
    print('candidatas:', len(ids))
    if not ids:
        return
    outdir = os.path.join(ROOT, slug, 'fotos')
    os.makedirs(outdir, exist_ok=True)
    got = []
    for i, base in enumerate(ids[:maxf * 2]):
        if len(got) >= maxf:
            break
        url = base + '?width=1200&height=800&crop=false'
        fn = os.path.join(outdir, f'foto-{len(got)+1}.jpg')
        try:
            data = fetch(url, binary=True)
            if len(data) < 15000 or not data[:2] == b'\xff\xd8':
                continue
            open(fn, 'wb').write(data)
            got.append(f'foto-{len(got)}.jpg' if False else os.path.basename(fn))
            print(' OK', os.path.basename(fn), len(data)//1024, 'KB')
        except Exception as e:
            print(' fail', base[-40:], str(e)[:80])
        time.sleep(0.4)
    if got:
        os.system(f'python "{os.path.join(os.path.dirname(__file__), "apply-partner-photos.py")}" {slug}')

if __name__ == '__main__':
    main()
