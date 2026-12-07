import { describe, expect, it } from 'vitest'
import { detectQueryLanguage } from './donChuchoNlu'
import { answerDonChucho } from './donChuchoBrain'

const cases: Array<[string, string]> = [
  ['where can I eat trout', 'en'],
  ['how much is the dollar', 'en'],
  ['what is there to do', 'en'],
  ['wie komme ich nach cocora', 'de'],
  ['was kann ich in salento machen', 'de'],
  ['wo ist die apotheke', 'de'],
  ['combien coute le cafe', 'fr'],
  ['que faire a salento', 'fr'],
  ['ou est la pharmacie', 'fr'],
  ['quand partir a salento', 'fr'],
  ['quanto costa il tour', 'it'],
  ['dove e la farmacia', 'it'],
  ['o que posso fazer em salento', 'pt'],
  ['onde fica a farmacia', 'pt'],
  ['咖啡多少钱', 'zh'],
  ['火车站在哪里', 'zh'],
  ['こんにちは', 'ja'],
  ['コーヒーの値段', 'ja'],
  ['hola que tal', 'es'],
  ['donde queda la farmacia', 'es'],
  ['cuanto cuesta el cafe', 'es']
]

describe('detectQueryLanguage', () => {
  for (const [q, expected] of cases) {
    it(`${q} -> ${expected}`, () => {
      expect(detectQueryLanguage(q)).toBe(expected)
    })
  }
})

describe('answerDonChucho reply language', () => {
  it('english query with es UI replies english', () => {
    const r = answerDonChucho('where can I eat trout', 'es', {}, [])
    expect(r.text).toMatch(/trout|restaurant|eat/i)
    expect(r.text).not.toMatch(/[áéíóúñ¿¡]/)
  })
  it('german query with es UI replies german', () => {
    const r = answerDonChucho('wie komme ich nach cocora', 'es', {}, [])
    expect(r.text).toMatch(/und|der|die|ist|nach|mit|km|Stunde/i)
  })
  it('french query with es UI replies french', () => {
    const r = answerDonChucho('que faire a salento', 'es', {}, [])
    expect(r.text).toMatch(/[àâçéèêëîïôùûœ]| le | la | les | des | une | est | je | ne | pas /i)
  })
  it('portuguese query with es UI replies portuguese', () => {
    const r = answerDonChucho('o que posso fazer em salento', 'es', {}, [])
    expect(r.text).toMatch(/você|não|está|para|com|uma|o |a |que|em /i)
    expect(r.text).not.toMatch(/qué|cómo|dónde|cuánto/i)
  })
  it('italian query with es UI replies italian', () => {
    const r = answerDonChucho('cosa posso fare a salento', 'es', {}, [])
    expect(r.text).toMatch(/il |la |che |non |per |una |del |della |è |si /i)
  })
  it('german what-to-do query matches knowledge', () => {
    const r = answerDonChucho('was kann ich in salento machen', 'es', {}, [])
    expect(r.confident).toBe(true)
    expect(r.intent).not.toBe('fallback')
  })
  it('pharmacy query hits emergency item', () => {
    const r = answerDonChucho('where is the pharmacy', 'es', {}, [])
    expect(r.intent).not.toBe('clarify')
    expect(r.text).toMatch(/farmacia|pharmacy|pharmacie|apotheke|药店/i)
  })
  it('chinese query replies chinese', () => {
    const r = answerDonChucho('咖啡多少钱', 'es', {}, [])
    expect(r.text).toMatch(/[一-鿿]/)
  })
})
