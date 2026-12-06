const fs = require('fs')
const src = fs.readFileSync('src/services/donChuchoKnowledge.ts', 'utf8')
const re = /keywords:\s*\[([^\]]+)\][\s\S]*?answer:\s*\{([\s\S]*?)\n\s*\},/g
let m, i = 0
const out = []
while ((m = re.exec(src))) {
  i++
  const kw = (m[1].match(/'([^']+)'/) || [])[1] || '?'
  const esMatch = m[2].match(/es:\s*'((?:[^'\\]|\\.)*)'/)
  const es = esMatch ? esMatch[1].replace(/\\'/g, "'") : ''
  out.push(i + '|' + kw + '|' + es)
}
fs.writeFileSync('scripts/kb-answers.txt', out.join('\n'))
console.log('written', out.length)
const re2 = /keywords:\s*\[([^\]]+)\]/g
const seen = {}, dups = []
while ((m = re2.exec(src))) {
  const kw = (m[1].match(/'([^']+)'/) || [])[1]
  if (seen[kw]) dups.push(kw)
  seen[kw] = 1
}
console.log('dups:', JSON.stringify(dups))
