#!/usr/bin/env node
/**
 * Extrae traducciones combinando TRANSLATION_EXTRAS + TRANSLATION_GAPS
 * Genera JSON files completos para cada idioma en public/i18n/.
 *
 * Nota: translationService.ts ya no contiene diccionarios - es un servicio
 * que carga JSON dinámicamente. Los diccionarios están en translationExtras.ts
 * y translationGaps.ts.
 */

import fs from 'fs'
import path from 'path'

const SRC_DIR = path.join(process.cwd(), 'src', 'services')
const DEST = path.join(process.cwd(), 'public', 'i18n')

function parseDict(content) {
  const dict = {}
  // Patrón para key-value en TypeScript string literals
  const kvRegex = /'([^']+)':\s*'((?:[^'\\]|\\.)*)'/g
  let kv
  while ((kv = kvRegex.exec(content)) !== null) {
    dict[kv[1]] = kv[2]
  }
  return dict
}

function parseLangDict(content, langCode) {
  // Buscar específicamente el diccionario para el idioma dado
  // Patrones: const es: TranslationDict = { ... } o const ar: TranslationDict = { ... }
  const pattern = new RegExp(`const\\s+${langCode}:\\s*TranslationDict\\s*=\\s*\\{([\\s\\S]*?)\\n\\}`, 'g')
  const match = pattern.exec(content)
  if (match) {
    return parseDict(match[1])
  }
  return {}
}

function extractExportedLanguages(content) {
  // Extraer idiomas de la exportación: export const TRANSLATION_GAPS: Partial<Record<Language, TranslationDict>> = { es, en, fr, ... }
  const exportMatch = content.match(/export const TRANSLATION_\w+:\s*Partial<Record<Language, TranslationDict>>\s*=\s*\{([\s\S]*?)\}/)
  if (exportMatch) {
    const exportContent = exportMatch[1]
    // Lista de códigos de idioma válidos (ISO 639-1)
    const validLangs = ['es', 'en', 'fr', 'de', 'pt', 'it', 'zh', 'ja', 'ko', 'ar', 'th', 'vi', 'id', 'ms', 'el', 'ru', 'hi', 'tr', 'nl', 'pl', 'sv', 'fi', 'da', 'no', 'cs', 'ro', 'bg', 'hu', 'uk', 'he']
    const languages = []
    for (const lang of validLangs) {
      // Usar regex para buscar el código como palabra separada (no parte de otra palabra)
      const regex = new RegExp(`\\b${lang}\\b`)
      if (regex.test(exportContent)) {
        languages.push(lang)
      }
    }
    return languages
  }
  return []
}

// Leer translationExtras.ts
const extrasSrc = fs.readFileSync(path.join(SRC_DIR, 'translationExtras.ts'), 'utf-8')
const extrasLanguages = extractExportedLanguages(extrasSrc)

// Leer translationGaps.ts
const gapsSrc = fs.readFileSync(path.join(SRC_DIR, 'translationGaps.ts'), 'utf-8')
const gapsLanguages = extractExportedLanguages(gapsSrc)

// Combinar idiomas únicos
const allLangCodes = [...new Set([...extrasLanguages, ...gapsLanguages])]

// Fusionar todo
const allLanguages = {}

// Primero agregar idiomas de gaps
for (const lang of gapsLanguages) {
  allLanguages[lang] = parseLangDict(gapsSrc, lang)
}

// Luego fusionar con extras (sobrescribe gaps si existen)
for (const lang of extrasLanguages) {
  if (!allLanguages[lang]) allLanguages[lang] = {}
  const extrasDict = parseLangDict(extrasSrc, lang)
  Object.assign(allLanguages[lang], extrasDict)
}

// Escribir JSON
fs.mkdirSync(DEST, { recursive: true })

for (const [lang, dict] of Object.entries(allLanguages)) {
  const outPath = path.join(DEST, `${lang}.json`)
  fs.writeFileSync(outPath, JSON.stringify(dict, null, 2), 'utf-8')
  console.log(`✓ ${lang}.json — ${Object.keys(dict).length} keys`)
}

const indexPath = path.join(DEST, 'index.json')
fs.writeFileSync(indexPath, JSON.stringify(Object.keys(allLanguages).sort(), null, 2), 'utf-8')
console.log(`✓ index.json — ${Object.keys(allLanguages).length} idiomas`)
console.log(`\n${Object.keys(allLanguages).length} archivos JSON generados en ${DEST}`)
