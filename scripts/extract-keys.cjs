// Extrae pares clave->fallback de t('k','fb') / tr('k','fb') en todo src
const fs = require('fs'), path = require('path')
function walk(d) {
  let r = []
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f)
    const s = fs.statSync(p)
    if (s.isDirectory()) r = r.concat(walk(p))
    else if (/\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f)) r.push(p)
  }
  return r
}
const files = walk('src')
const pairs = {}
const re = /(?:^|[^\w])(?:t|tr)\(\s*'([^']+)'\s*(?:,\s*'((?:[^'\\]|\\.)*)')?/g
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8')
  let m
  while ((m = re.exec(src))) {
    const key = m[1]
    let fb = m[2]
    if (fb !== undefined) fb = fb.replace(/\\'/g, "'").replace(/\\n/g, '\n')
    if (!pairs[key] || (!pairs[key].fb && fb)) pairs[key] = { fb: fb || null, file: f }
  }
}
fs.writeFileSync('scripts/used_pairs.json', JSON.stringify(pairs, null, 1))
console.log('total keys:', Object.keys(pairs).length)
console.log('with fallback:', Object.values(pairs).filter(p => p.fb).length)
console.log('no fallback:', Object.values(pairs).filter(p => !p.fb).length)

// Claves definidas en diccionarios (service + extras)
const ts = fs.readFileSync('src/services/translationService.ts', 'utf8')
const ex = fs.readFileSync('src/services/translationExtras.ts', 'utf8')
const defined = new Set()
for (const m of ts.matchAll(/^\s*'([^']+)':/gm)) defined.add(m[1])
for (const m of ex.matchAll(/^\s*'([^']+)':/gm)) defined.add(m[1])
const missing = Object.keys(pairs).filter(k => !defined.has(k))
fs.writeFileSync('scripts/missing_keys.json', JSON.stringify(
  Object.fromEntries(missing.map(k => [k, pairs[k]])), null, 1))
console.log('missing from ALL dicts:', missing.length)
missing.slice(0, 60).forEach(k => console.log(' -', k, '|', (pairs[k].fb || '').slice(0, 70)))
