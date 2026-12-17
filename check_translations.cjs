const fs = require('fs')
const path = require('path')

const I18N_DIR = path.join(__dirname, 'public', 'i18n')
const SRC_DIR = path.join(__dirname, 'src')
const LANGS = ['es', 'en', 'fr', 'de', 'pt', 'it', 'ru', 'zh', 'ja', 'ko', 'th', 'vi', 'id', 'ms']
const SAMPLE = 15

function loadDict(lang) {
  const file = path.join(I18N_DIR, `${lang}.json`)
  if (!fs.existsSync(file)) return null
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

function codeKeys() {
  const keys = new Set()
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (/\.(ts|tsx)$/.test(entry.name) && !/translation(Extras|Gaps|Service)\.ts$/.test(entry.name)) {
        const content = fs.readFileSync(full, 'utf8')
        let m
        const re = /\b(?:translate|t|tk)\(\s*'([^']+)'/g
        while ((m = re.exec(content))) {
          if (m[1].includes('.')) keys.add(m[1])
        }
        const reTpl = /\b(?:translate|t|tk)\(\s*`([^`$]+)`/g
        while ((m = reTpl.exec(content))) {
          if (m[1].includes('.')) keys.add(m[1])
        }
      }
    }
  }
  walk(SRC_DIR)
  return keys
}

const dicts = {}
for (const lang of LANGS) dicts[lang] = loadDict(lang)

const master = new Set(codeKeys())
for (const lang of LANGS) {
  if (dicts[lang]) Object.keys(dicts[lang]).forEach((k) => master.add(k))
}

console.log(`=== COBERTURA i18n (${LANGS.length} idiomas, ${master.size} claves maestras) ===\n`)

let totalMissing = 0
const report = []
for (const lang of LANGS) {
  const dict = dicts[lang]
  if (!dict) {
    report.push(`${lang.toUpperCase().padEnd(5)} ARCHIVO FALTANTE`)
    totalMissing += master.size
    continue
  }
  const missing = [...master].filter((k) => !(k in dict))
  totalMissing += missing.length
  const pct = Math.round(((master.size - missing.length) / master.size) * 100)
  report.push(
    `${lang.toUpperCase().padEnd(5)} ${String(Object.keys(dict).length).padStart(4)} claves  ${String(pct).padStart(3)}%  faltan ${missing.length}`
  )
}
console.log(report.join('\n'))

console.log('\n=== HUECOS ===\n')
let clean = true
for (const lang of LANGS) {
  const dict = dicts[lang]
  if (!dict) continue
  const missing = [...master].filter((k) => !(k in dict))
  if (missing.length === 0) continue
  clean = false
  console.log(`${lang}: ${missing.length} sin traducir`)
  console.log(`  ${missing.slice(0, SAMPLE).join(', ')}${missing.length > SAMPLE ? '…' : ''}\n`)
}

if (clean) {
  console.log('Todos los idiomas cubren las claves maestras. OK')
} else {
  console.log(`TOTAL huecos: ${totalMissing}`)
  process.exitCode = 1
}
