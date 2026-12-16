import { describe, expect, it } from 'vitest'
import { TRANSLATION_EXTRAS } from './translationExtras'
import { translationService } from './translationService'
import {
  detectKnowledgeIntent,
  detectSmallTalk,
  expandQuery,
  fallbackReply,
  localizedSuggestions,
  smallTalkReply
} from './donChuchoNlu'
import type { Language } from '../types'

const LOCALIZED: Language[] = ['ar', 'ja', 'ko', 'th', 'vi', 'id', 'ms', 'zh']
const CORE_KEYS = [
  'hero.title',
  'nav.home',
  'directory.heading',
  'categories.Todo',
  'donChucho.title',
  'donChucho.welcome',
  'aria.changeLanguage'
]

describe('traducciones adicionales', () => {
  it.each(LOCALIZED)('%s incluye las claves visibles principales', (language) => {
    const dict = TRANSLATION_EXTRAS[language]
    expect(dict).toBeTruthy()
    for (const key of CORE_KEYS) {
      expect(dict?.[key], `${language}:${key}`).toBeTruthy()
    }
  })

  it('el servicio de traducción carga y fusiona los extras', async () => {
    ;(globalThis as any).localStorage = { getItem: () => null, setItem: () => {} }
    const originalFetch = (globalThis as any).fetch
    const requested: string[] = []
    ;(globalThis as any).fetch = async (input: string) => {
      requested.push(String(input))
      const lang = String(input).match(/\/i18n\/([a-z]+)\.json/)?.[1] as Language
      return { ok: true, json: async () => JSON.parse(JSON.stringify(TRANSLATION_EXTRAS[lang] || {})) }
    }
    try {
      for (const language of LOCALIZED) {
        translationService.setLanguage(language)
        await new Promise((resolve) => setTimeout(resolve, 0))
        expect(translationService.translate('nav.home'), language).not.toBe('nav.home')
        expect(translationService.translate('donChucho.title'), language).not.toBe('donChucho.title')
      }
      // +1: el inglés se precarga una vez como red de seguridad para las
      // claves sin traducir (no se repite gracias a la caché del servicio).
      expect(requested.length).toBe(LOCALIZED.length + 1)
      expect(requested.every((url) => url.includes('?v=')), requested.join(', ')).toBe(true)
    } finally {
      ;(globalThis as any).fetch = originalFetch
    }
  })

  it('detecta saludos y temas en árabe y asiáticos', () => {
    expect(detectSmallTalk('مرحبا')).toBe('greeting')
    expect(detectSmallTalk('こんにちは')).toBe('greeting')
    expect(detectSmallTalk('안녕하세요')).toBe('greeting')
    expect(detectKnowledgeIntent('أين آكل')).toBe('comer')
    expect(expandQuery('コーヒー')).toContain('cafe')
    expect(expandQuery('コーヒーはどこですか')).toContain('cafe')
  })

  it('Don Chucho responde en los idiomas localizados', () => {
    for (const language of ['ar', 'ja', 'ko', 'th', 'vi', 'id', 'ms'] as Language[]) {
      expect(smallTalkReply('greeting', language)).not.toBe(smallTalkReply('greeting', 'en'))
      expect(fallbackReply(language)).not.toBe(fallbackReply('en'))
      expect(localizedSuggestions('general', language).length).toBeGreaterThan(0)
    }
  })
})
