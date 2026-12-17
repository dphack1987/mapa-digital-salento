import { beforeEach, describe, expect, it } from 'vitest'
import { getLearnedVocab, learnedExpansions, learnFromInteraction, resetLearnedVocab } from './donChuchoLearning'
import type { KnowledgeItem } from './donChuchoKnowledge'

const store = new Map<string, string>()

beforeEach(() => {
  store.clear()
  ;(globalThis as unknown as { localStorage: unknown }).localStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => { store.set(k, String(v)) },
    removeItem: (k: string) => { store.delete(k) },
  }
  resetLearnedVocab()
})

const item = { keywords: ['trucha', 'pescado'] } as unknown as Pick<KnowledgeItem, 'keywords'>

describe('aprendizaje de vocabulario de Don Chucho', () => {
  it('no aprende con una sola interacción', () => {
    learnFromInteraction('forelle essen', item)
    expect(learnedExpansions('forelle')).toBeUndefined()
  })

  it('aprende tras 3 interacciones con el mismo item', () => {
    learnFromInteraction('forelle essen', item)
    learnFromInteraction('forelle bitte', item)
    learnFromInteraction('forelle wo', item)
    expect(learnedExpansions('forelle')).toBe('trucha')
  })

  it('no aprende stopwords ni keywords del propio item', () => {
    for (let i = 0; i < 5; i++) learnFromInteraction('trucha para comer', item)
    expect(learnedExpansions('trucha')).toBeUndefined()
    expect(learnedExpansions('para')).toBeUndefined()
    expect(learnedExpansions('comer')).toBe('trucha')
  })

  it('persiste y se puede reiniciar', () => {
    for (let i = 0; i < 3; i++) learnFromInteraction('forelle', item)
    expect(Object.keys(getLearnedVocab())).toContain('forelle')
    resetLearnedVocab()
    expect(Object.keys(getLearnedVocab())).toEqual([])
  })
})
