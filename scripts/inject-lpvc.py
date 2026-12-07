import io, re, importlib.util
spec = importlib.util.spec_from_file_location('lpvc', 'scripts/i18n-lpvc.py')
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
LPVC = mod.LPVC

p = 'src/services/translationGaps.ts'
s = io.open(p, encoding='utf8').read()

# es fallbacks: parse tr('key','fallback') from the component
tsx = io.open('src/components/LandingPageValleCocora.tsx', encoding='utf8').read()
es = {}
for m in re.finditer(r"tr\('([^']+)',\s*'((?:[^'\\]|\\.)*)'\)", tsx):
    k, v = m.group(1), m.group(2).replace("\\'", "'")
    if k.startswith('lpvc.'):
        es[k] = v
# also array-style tr('key','...') without spaces variants
for m in re.finditer(r'tr\(\s*\'([^\']+)\'\s*,\s*\'([^\']*)\'\s*\)', tsx):
    k, v = m.group(1), m.group(2)
    if k.startswith('lpvc.') and k not in es:
        es[k] = v
print('es keys:', len(es))

LPVC['es'] = es

T = {'es': es, **{k: v for k, v in LPVC.items() if k != 'es'}}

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
