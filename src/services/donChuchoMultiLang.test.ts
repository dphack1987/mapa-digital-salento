import { describe, it } from 'vitest'
import { writeFileSync } from 'node:fs'
import { answerDonChucho } from './donChuchoBrain'

const CASES: Array<[string, string]> = [
  ['wie komme ich nach cocora', 'de'],
  ['wie viel kostet die tour', 'de'],
  ['wo ist der bahnhof', 'de'],
  ['où manger une truite', 'fr'],
  ['combien coûte le café', 'fr'],
  ['où dormir pas cher', 'fr'],
  ['onde comer truta', 'pt'],
  ['quanto custa o café', 'pt'],
  ['onde dormir barato', 'pt'],
  ['dove mangiare trota', 'it'],
  ['quanto costa il caffè', 'it'],
  ['dove dormire economico', 'it'],
  ['咖啡馆在哪里', 'zh'],
  ['瀑布有多远', 'zh'],
  ['多少钱', 'zh'],
  ['how much is the coffee tour', 'en'],
  ['café', 'es'],
]

describe('smoke multilingüe', () => {
  it('reporta respuestas por idioma', () => {
    const lines = CASES.map(([q, lang]) => {
      const r = answerDonChucho(q, lang as any)
      return `[${lang}] ${q}\n  -> ${r.source}/${r.intent}: ${r.text.slice(0, 200)}`
    })
    writeFileSync('scripts/multilang-report.txt', lines.join('\n\n'))
  })
})
