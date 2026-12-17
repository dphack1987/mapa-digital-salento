import fs from 'fs'
import path from 'path'

const SRC_DIR = path.join(process.cwd(), 'src', 'services')
const DEST = path.join(process.cwd(), 'public', 'i18n')
const LANGS = ['es', 'en', 'fr', 'de', 'pt', 'it', 'ru', 'zh', 'ja', 'ko', 'th', 'vi', 'id', 'ms']
const ALIASES = { zhExtras: 'zh' }

function decodeJs(raw) {
  let out = ''
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i]
    if (ch !== '\\') { out += ch; continue }
    const next = raw[++i]
    if (next === undefined) break
    if (next === 'n') out += '\n'
    else if (next === 'r') out += '\r'
    else if (next === 't') out += '\t'
    else if (next === "'") out += "'"
    else if (next === '"') out += '"'
    else if (next === '`') out += '`'
    else if (next === '\\') out += '\\'
    else if (next === 'u' && /^[0-9a-fA-F]{4}$/.test(raw.slice(i + 1, i + 5))) {
      out += String.fromCharCode(parseInt(raw.slice(i + 1, i + 5), 16))
      i += 4
    } else if (next === 'x' && /^[0-9a-fA-F]{2}$/.test(raw.slice(i + 1, i + 3))) {
      out += String.fromCharCode(parseInt(raw.slice(i + 1, i + 3), 16))
      i += 2
    } else out += next
  }
  return out
}

function parseDict(content) {
  const dict = {}
  const kvRegex = /'([^']+)':\s*'((?:[^'\\]|\\.)*)'/g
  let kv
  while ((kv = kvRegex.exec(content)) !== null) {
    dict[decodeJs(kv[1])] = decodeJs(kv[2])
  }
  return dict
}

function parseBlocks(content) {
  const blocks = {}
  const header = /const\s+([\w-]+):\s*TranslationDict\s*=\s*\{/g
  let match
  while ((match = header.exec(content)) !== null) {
    const start = header.lastIndex
    let depth = 1
    let i = start
    let inString = null
    while (i < content.length && depth > 0) {
      const char = content[i]
      if (inString) {
        if (char === '\\') i++
        else if (char === inString) inString = null
      } else if (char === "'" || char === '"' || char === '`') {
        inString = char
      } else if (char === '{') {
        depth++
      } else if (char === '}') {
        depth--
      }
      i++
    }
    const name = ALIASES[match[1]] || match[1]
    if (!LANGS.includes(name)) continue
    const body = content.slice(start, i - 1)
    if (!blocks[name]) blocks[name] = {}
    Object.assign(blocks[name], parseDict(body))
  }
  return blocks
}

const gapsSrc = fs.readFileSync(path.join(SRC_DIR, 'translationGaps.ts'), 'utf-8')
const extrasSrc = fs.readFileSync(path.join(SRC_DIR, 'translationExtras.ts'), 'utf-8')

const allLanguages = {}
for (const lang of LANGS) allLanguages[lang] = {}

Object.assign(allLanguages, pick(parseBlocks(gapsSrc), LANGS))
for (const [lang, dict] of Object.entries(parseBlocks(extrasSrc))) {
  Object.assign(allLanguages[lang], dict)
}

fs.mkdirSync(DEST, { recursive: true })

for (const file of fs.readdirSync(DEST)) {
  if (!file.endsWith('.json')) continue
  const lang = file.replace(/\.json$/, '')
  if (lang === 'index') continue
  if (!LANGS.includes(lang)) fs.unlinkSync(path.join(DEST, file))
}

for (const lang of LANGS) {
  const outPath = path.join(DEST, `${lang}.json`)
  const merged = {}
  if (fs.existsSync(outPath)) {
    Object.assign(merged, JSON.parse(fs.readFileSync(outPath, 'utf-8')))
  }
  for (const [key, value] of Object.entries(allLanguages[lang])) {
    if (!(key in merged)) merged[key] = value
  }
  fs.writeFileSync(outPath, JSON.stringify(merged, null, 2), 'utf-8')
  console.log(`✓ ${lang}.json — ${Object.keys(merged).length} keys`)
}

fs.writeFileSync(path.join(DEST, 'index.json'), JSON.stringify([...LANGS].sort(), null, 2), 'utf-8')
console.log(`✓ index.json — ${LANGS.length} idiomas`)

function pick(obj, keys) {
  const out = {}
  for (const k of keys) if (obj[k]) out[k] = obj[k]
  return out
}
