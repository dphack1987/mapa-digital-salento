const fs = require('fs')
const dicts = {}
for (const lang of ['en', 'fr', 'de', 'pt', 'it', 'zh']) {
  dicts[lang] = require('./i18n-' + lang + '.cjs')
}
const file = 'src/services/translationGaps.ts'
let src = fs.readFileSync(file, 'utf8')

function esc(s) {
  return s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")
}

for (const lang of Object.keys(dicts)) {
  const startMarker = `const ${lang}: TranslationDict = {`
  const start = src.indexOf(startMarker)
  if (start === -1) { console.log('no dict', lang); continue }
  const end = src.indexOf('\n}', start)
  const block = src.slice(start, end)
  const additions = Object.entries(dicts[lang])
    .filter(([k]) => !block.includes(`'${k}':`))
    .map(([k, v]) => `  '${k}': '${esc(v)}',`)
  if (!additions.length) { console.log(lang, 'nothing new'); continue }
  src = src.slice(0, end) + '\n' + additions.join('\n') + src.slice(end)
  console.log(lang, 'added', additions.length)
}
fs.writeFileSync(file, src)
console.log('written')
