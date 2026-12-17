import { describe, expect, it } from 'vitest'
import { answerDonChucho } from './donChuchoBrain'
import { donChuchoKnowledge } from './donChuchoKnowledge'

describe('Don Chucho i18n', () => {
  it('responde en chino cuando el idioma es zh', () => {
    const reply = answerDonChucho('café', 'zh')
    expect(reply.text).toMatch(/[一-鿿]/)
    expect(reply.text).not.toContain('El café del Quindío')
  })

  it('cubre los 85 items con traducción zh vía extraAnswerFor', async () => {
    const { extraAnswerFor } = await import('./donChuchoKnowledgeI18n')
    const missing = donChuchoKnowledge.getAllItems().filter(item => !extraAnswerFor(item, 'zh'))
    expect(missing.map(i => i.keywords[0])).toEqual([])
  })

  it('cubre los items con traducción ru vía extraAnswerFor', async () => {
    const { extraAnswerFor } = await import('./donChuchoKnowledgeI18n')
    const missing = donChuchoKnowledge.getAllItems().filter(item => !extraAnswerFor(item, 'ru'))
    expect(missing.map(i => i.keywords[0])).toEqual([])
  })

  it('mantiene fallback en/es para idiomas sin traducción (ja)', () => {
    const reply = answerDonChucho('trucha', 'ja')
    expect(reply.text.length).toBeGreaterThan(10)
  })

  it('los 4 items nuevos tienen de/fr/pt/it', () => {
    for (const kw of ['itinerario', 'hoy', 'agua', 'bicicleta']) {
      const item = donChuchoKnowledge.getAllItems().find(i => i.keywords.includes(kw))
      expect(item, kw).toBeTruthy()
      for (const lang of ['de', 'fr', 'pt', 'it'] as const) {
        expect(item!.answer[lang], `${kw}.${lang}`).toBeTruthy()
      }
    }
  })
})
