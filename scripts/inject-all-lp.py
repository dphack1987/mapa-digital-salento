import io, re, importlib.util

def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod

LPVC = load('lpvc', 'scripts/i18n-lpvc.py').LPVC
LPVIAS = load('lpvias', 'scripts/i18n-lpvias.py').LPVIAS
LPEA = load('lpea', 'scripts/i18n-lpea.py').LPEA
LPSS = load('lpss', 'scripts/i18n-lpss.py').LPSS
LPH = load('lph', 'scripts/i18n-lph.py').LPH
DLP = load('dlp', 'scripts/i18n-lph.py').DLP

FILES = [
 'src/components/LandingPageValleCocora.tsx',
 'src/components/LandingPageVias.tsx',
 'src/components/LandingPageEstadoActual.tsx',
 'src/components/LandingPageSalentoSeguro.tsx',
 'src/components/LandingPageHoteles.tsx',
 'src/components/DynamicLandingPage.tsx',
]
PREFIXES = ('lpvc.', 'lpvias.', 'lpea.', 'lpss.', 'lph.', 'dlp.')

es = {}
for f in FILES:
    tsx = io.open(f, encoding='utf8').read()
    for m in re.finditer(r"tr\('([^']+)',\s*'((?:[^'\\]|\\.)*)'\)", tsx):
        k, v = m.group(1), m.group(2).replace("\\'", "'")
        if k.startswith(PREFIXES):
            es.setdefault(k, v)
print('es keys:', len(es))

PROVIDED = {}
for d in (LPVC, LPVIAS, LPEA, LPSS, LPH, DLP):
    for lang, entries in d.items():
        if lang == 'es':
            continue
        PROVIDED.setdefault(lang, {}).update(entries)

LANGS = ['en', 'fr', 'de', 'pt', 'it', 'zh']
T = {'es': es}
for lang in LANGS:
    merged = dict(es)  # fallback: Spanish if a key lacks translation
    merged.update(PROVIDED.get(lang, {}))
    T[lang] = merged

p = 'src/services/translationGaps.ts'
s = io.open(p, encoding='utf8').read()
dictRe = re.compile(r"const (es|en|fr|de|pt|it|zh): TranslationDict = \{([\s\S]*?)\n\}")
count = 0
def repl(m):
    global count
    lang, body = m.group(1), m.group(2)
    entries = T.get(lang)
    if not entries:
        return m.group(0)
    lines = []
    for k, v in entries.items():
        if re.search(r"'" + re.escape(k) + r"'\s*:", body):
            continue
        lines.append("  '%s': '%s'," % (k, v.replace('\\', '\\\\').replace("'", "\\'")))
    count += len(lines)
    return "const %s: TranslationDict = {%s\n%s\n}" % (lang, body, '\n'.join(lines))

s2 = dictRe.sub(repl, s)
io.open(p, 'w', encoding='utf8').write(s2)
print('injected', count)
missing = {l: [k for k in es if k not in PROVIDED.get(l, {})] for l in LANGS}
for l, ks in missing.items():
    if ks:
        print(l, 'missing translations (es fallback):', len(ks), ks[:8])
