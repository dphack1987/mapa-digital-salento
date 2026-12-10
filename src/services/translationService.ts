// Servicio de traducción con carga dinámica por idioma
import { Language } from '../types'
import { TRANSLATION_EXTRAS } from './translationExtras'
import { TRANSLATION_GAPS } from './translationGaps'

interface TranslationDict {
  [key: string]: string
}

class TranslationService {
  private currentLanguage: Language = 'es';
  private translations: Partial<Record<Language, TranslationDict>> = {}
  private loadedLanguages: Set<Language> = new Set()

  constructor() {
    // Inicializar con español por defecto (cargado dinámicamente en initialize)
  }

  /**
   * Cargar traducciones para un idioma específico desde public/i18n/
   */
  private async loadLanguage(lang: Language): Promise<TranslationDict> {
    if (this.loadedLanguages.has(lang)) {
      return this.translations[lang] || {}
    }

    try {
      const response = await fetch(`/i18n/${lang}.json`)
      if (!response.ok) throw new Error(`Failed to load ${lang}`)
      const dict = await response.json()
      this.translations[lang] = dict
      this.loadedLanguages.add(lang)
      return dict
    } catch (e) {
      console.warn(`No se pudo cargar traducciones para ${lang}, usando fallback`)
      return {}
    }
  }

  /**
   * Inicializar el servicio con el idioma detectado (síncrono, sin cargar JSON)
   */
  initialize(): Language {
    // Detectar idioma del navegador
    const browserLang = navigator.language.toLowerCase()
    let detectedLang: Language = 'es'

    // Mapeo de códigos de idioma a nuestros códigos
    const langMap: Record<string, Language> = {
      'es': 'es', 'es-es': 'es', 'es-co': 'es',
      'en': 'en', 'en-us': 'en', 'en-gb': 'en',
      'fr': 'fr', 'fr-fr': 'fr',
      'de': 'de', 'de-de': 'de',
      'pt': 'pt', 'pt-br': 'pt', 'pt-pt': 'pt',
      'it': 'it', 'it-it': 'it',
      'zh': 'zh', 'zh-cn': 'zh', 'zh-tw': 'zh',
      'ja': 'ja', 'ja-jp': 'ja',
      'ko': 'ko', 'ko-kr': 'ko',
      'th': 'th', 'th-th': 'th',
      'vi': 'vi', 'vi-vn': 'vi',
      'id': 'id', 'id-id': 'id',
      'ms': 'ms', 'ms-my': 'ms',
      'ar': 'ar', 'ar-sa': 'ar',
    }

    for (const [key, val] of Object.entries(langMap)) {
      if (browserLang.startsWith(key)) {
        detectedLang = val
        break
      }
    }

    // Cargar preferencia guardada si existe
    let savedLang: Language | null = null
    try {
      savedLang = localStorage.getItem('salento_language') as Language | null
    } catch {
      // localStorage no disponible (modo privado estricto)
    }
    this.currentLanguage = savedLang || detectedLang

    // Cargar traducciones del idioma actual de forma asíncrona (fire and forget)
    this.loadLanguage(this.currentLanguage).then(() => {
      // Fusionar con extras y gaps después de cargar
      for (const [code, dict] of Object.entries(TRANSLATION_EXTRAS)) {
        const language = code as Language
        this.translations[language] = {
          ...(this.translations[language] || {}),
          ...(dict || {})
        }
      }
      for (const [code, dict] of Object.entries(TRANSLATION_GAPS)) {
        const language = code as Language
        this.translations[language] = {
          ...(this.translations[language] || {}),
          ...(dict || {})
        }
      }
    })

    // Guardar preferencia inicial
    if (!savedLang) {
      try {
        localStorage.setItem('salento_language', this.currentLanguage)
      } catch {}
    }

    return this.currentLanguage
  }

  /**
   * Establecer idioma actual
   */
  setLanguage(language: Language): void {
    this.currentLanguage = language
    this.loadLanguage(language).then(() => {
      // Fusionar con extras y gaps
      for (const [code, dict] of Object.entries(TRANSLATION_EXTRAS)) {
        const lang = code as Language
        this.translations[lang] = {
          ...(this.translations[lang] || {}),
          ...(dict || {})
        }
      }
      for (const [code, dict] of Object.entries(TRANSLATION_GAPS)) {
        const lang = code as Language
        this.translations[lang] = {
          ...(this.translations[lang] || {}),
          ...(dict || {})
        }
      }
    })

    try {
      localStorage.setItem('salento_language', language)
    } catch {}
  }

  /**
   * Obtener idioma actual
   */
  getLanguage(): Language {
    return this.currentLanguage
  }

  /**
   * Traducir una clave
   */
  translate(key: string, fallback?: string): string {
    const language: Language = this.currentLanguage === 'en-gb' ? 'en' : this.currentLanguage
    const value =
      this.translations[language]?.[key] ||
      this.translations['en']?.[key] ||
      this.translations['es']?.[key]

    return value || fallback || key
  }
}

// Exportar instancia singleton
export const translationService = new TranslationService()
export default translationService
