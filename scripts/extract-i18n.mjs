#!/usr/bin/env node
/**
 * Extrae traducciones combinando translationService + TRANSLATION_EXTRAS + TRANSLATION_GAPS
 * Genera JSON files completos para cada idioma en public/i18n/.
 */

import fs from 'fs'
import path from 'path'

const SRC_DIR = path.join(process.cwd(), 'src', 'services')
const DEST = path.join(process.cwd(), 'public', 'i18n')

function parseDict(content) {
  const dict = {}
  const kvRegex = /'([^']+)':\s*'((?:[^'\\]|\\.)*)'/g
  let kv
  while ((kv = kvRegex.exec(content)) !== null) {
    dict[kv[1]] = kv[2]
  }
  return dict
}

function parseLangDict(content) {
  const languages = {}
  // Patrones: 'es': {  o  const es: {  o  const es: {
  const langMatches = content.matchAll(/(?:const\s+)?(?:'(\w{2})'|(\w{2})):\s*\{([\s\S]*?)(?=\n\s*(?:const\s+)?(?:'\w{2}'|\w{2}):\s*\{|$)/g)
  for (const m of langMatches) {
    const lang = m[1] || m[2]
    const langContent = m[3]
    if (lang) {
      languages[lang] = parseDict(langContent)
    }
  }
  return languages
}

// Leer translationService.ts
const tsSrc = fs.readFileSync(path.join(SRC_DIR, 'translationService.ts'), 'utf-8')
const tsLines = tsSrc.split('\n')
const tsContent = tsLines.slice(11, 2585).join('\n')
const tsLanguages = parseLangDict(tsContent)

// Leer translationExtras.ts
const extrasSrc = fs.readFileSync(path.join(SRC_DIR, 'translationExtras.ts'), 'utf-8')
const extrasLines = extrasSrc.split('\n')
// Extraer desde "const ar:" hasta el final
const extrasContent = extrasLines.slice(5).join('\n')
const extrasLanguages = parseLangDict(extrasContent)

// Leer translationGaps.ts
const gapsSrc = fs.readFileSync(path.join(SRC_DIR, 'translationGaps.ts'), 'utf-8')
const gapsLines = gapsSrc.split('\n')
const gapsContent = gapsLines.slice(10).join('\n')
const gapsLanguages = parseLangDict(gapsContent)

// Fusionar todo
const allLanguages = {}

for (const [lang, dict] of Object.entries(tsLanguages)) {
  allLanguages[lang] = { ...dict }
}

for (const [lang, dict] of Object.entries(extrasLanguages)) {
  if (!allLanguages[lang]) allLanguages[lang] = {}
  Object.assign(allLanguages[lang], dict)
}

for (const [lang, dict] of Object.entries(gapsLanguages)) {
  if (!allLanguages[lang]) allLanguages[lang] = {}
  Object.assign(allLanguages[lang], dict)
}

// Escribir JSON
fs.mkdirSync(DEST, { recursive: true })

for (const [lang, dict] of Object.entries(allLanguages)) {
  const outPath = path.join(DEST, `${lang}.json`)
  fs.writeFileSync(outPath, JSON.stringify(dict, null, 2), 'utf-8')
  console.log(`✓ ${lang}.json — ${Object.keys(dict).length} keys`)
}

const indexPath = path.join(DEST, 'index.json')
fs.writeFileSync(indexPath, JSON.stringify(Object.keys(allLanguages), null, 2), 'utf-8')
console.log(`✓ index.json — ${Object.keys(allLanguages).length} idiomas`)
console.log(`\n${Object.keys(allLanguages).length} archivos JSON generados en ${DEST}`)
