const fs = require('fs')
const src = fs.readFileSync('src/services/donChuchoKnowledge.ts', 'utf8')
const re = /keywords:\s*\[([^\]]+)\]/g
let m
const items = []
while ((m = re.exec(src))) {
  const kws = [...m[1].matchAll(/'([^']+)'/g)].map(x => x[1])
  items.push(kws)
}
// normalizador equivalente a normalizeText (minúsculas, sin acentos)
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const keyCount = {}
items.forEach(kws => kws.forEach(k => { const n = norm(k); keyCount[n] = (keyCount[n] || 0) + 1 }))
const chosen = items.map((kws, i) => {
  if (i === 12) return 'orfebreria'   // item 13 quimbaya#1
  if (i === 19) return 'panaca'       // item 20 quimbaya#2
  return norm(kws[0])
})
chosen.forEach((k, i) => {
  const count = keyCount[k] || 0
  const inOwn = items[i].some(kw => norm(kw) === k)
  if (count > 1 || !inOwn) console.log('PROBLEMA', i + 1, k, 'count=' + count, 'inOwn=' + inOwn)
})
console.log('items:', items.length, 'chosen ok si no hay PROBLEMA arriba')
console.log(chosen.join('\n'))
