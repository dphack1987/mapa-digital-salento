
import { Language } from '../types'

interface TranslationDict {
  [key: string]: string
}

class TranslationService {
  private currentLanguage: Language = 'es';
  private translations: Partial<Record<Language, TranslationDict>> = {}
  private loadedLanguages: Set<Language> = new Set()
  private listeners: Set<() => void> = new Set()

  constructor() {

  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }

  private emitChange(): void {
    this.listeners.forEach(listener => listener())
  }

  private async loadLanguage(lang: Language): Promise<TranslationDict> {

    const file: Language = lang === 'en-gb' ? 'en' : lang
    if (this.loadedLanguages.has(file)) {
      return this.translations[file] || {}
    }

    try {

      const response = await fetch(`/i18n/${file}.json?v=5`)
      if (!response.ok) throw new Error(`Failed to load ${file}`)
      const dict = await response.json()
      this.translations[file] = dict
      this.loadedLanguages.add(file)
      this.emitChange()
      return dict
    } catch (e) {
      console.warn(`No se pudo cargar traducciones para ${file}, usando fallback`)
      return {}
    }
  }

  initialize(): Language {

    const browserLang = navigator.language.toLowerCase()
    let detectedLang: Language = 'es'

    const langMap: Record<string, Language> = {
      'es': 'es', 'es-es': 'es', 'es-co': 'es',
      'en': 'en', 'en-us': 'en', 'en-gb': 'en',
      'fr': 'fr', 'fr-fr': 'fr',
      'de': 'de', 'de-de': 'de',
      'pt': 'pt', 'pt-br': 'pt', 'pt-pt': 'pt',
      'it': 'it', 'it-it': 'it',
      'ru': 'ru', 'ru-ru': 'ru',
      'zh': 'zh', 'zh-cn': 'zh', 'zh-tw': 'zh',
      'ja': 'ja', 'ja-jp': 'ja',
      'ko': 'ko', 'ko-kr': 'ko',
      'th': 'th', 'th-th': 'th',
      'vi': 'vi', 'vi-vn': 'vi',
      'id': 'id', 'id-id': 'id',
      'ms': 'ms', 'ms-my': 'ms',
    }

    for (const [key, val] of Object.entries(langMap)) {
      if (browserLang.startsWith(key)) {
        detectedLang = val
        break
      }
    }

    let savedLang: Language | null = null
    try {
      savedLang = localStorage.getItem('salento_language') as Language | null
    } catch {

    }
    this.currentLanguage = savedLang || detectedLang

    this.loadLanguage(this.currentLanguage)

    if (this.currentLanguage !== 'en') this.loadLanguage('en')

    if (!savedLang) {
      try {
        localStorage.setItem('salento_language', this.currentLanguage)
      } catch {}
    }

    return this.currentLanguage
  }

  setLanguage(language: Language): void {
    this.currentLanguage = language
    this.loadLanguage(language)
    if (language !== 'en') this.loadLanguage('en')

    try {
      localStorage.setItem('salento_language', language)
    } catch {}
  }

  getLanguage(): Language {
    return this.currentLanguage
  }

  translate(key: string, fallback?: string): string {
    const language: Language = this.currentLanguage === 'en-gb' ? 'en' : this.currentLanguage
    const value =
      this.translations[language]?.[key] ||
      this.translations['en']?.[key] ||
      this.translations['es']?.[key]

    return value || fallback || key
  }
}

export const translationService = new TranslationService()
export default translationService
