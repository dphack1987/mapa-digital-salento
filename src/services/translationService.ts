// Servicio de traducción con carga dinámica por idioma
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
    // Inicializar con español por defecto (cargado dinámicamente en initialize)
  }

  /**
   * Suscribirse a cambios (carga de un idioma). La app re-renderiza al llegar
   * las traducciones para que el cambio de idioma se vea al instante.
   */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }

  private emitChange(): void {
    this.listeners.forEach(listener => listener())
  }

  /**
   * Cargar traducciones para un idioma específico desde public/i18n/
   */
  private async loadLanguage(lang: Language): Promise<TranslationDict> {
    // en-gb usa el mismo diccionario que en (evita un 404 innecesario)
    const file: Language = lang === 'en-gb' ? 'en' : lang
    if (this.loadedLanguages.has(file)) {
      return this.translations[file] || {}
    }

    try {
      // El query evita 404 antiguos cacheados en el CDN (Cloudflare) desde antes
      // de que existieran los JSON por idioma. Subir la versión si cambian las traducciones.
      const response = await fetch(`/i18n/${file}.json?v=3`)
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

    // Cargar preferencia guardada si existe
    let savedLang: Language | null = null
    try {
      savedLang = localStorage.getItem('salento_language') as Language | null
    } catch {
      // localStorage no disponible (modo privado estricto)
    }
    this.currentLanguage = savedLang || detectedLang

    // Cargar traducciones del idioma actual de forma asíncrona (fire and forget)
    this.loadLanguage(this.currentLanguage)
    // Inglés como red de seguridad: cualquier clave sin traducir se muestra en
    // inglés (no en español ni como clave cruda) a los turistas.
    if (this.currentLanguage !== 'en') this.loadLanguage('en')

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
    this.loadLanguage(language)
    if (language !== 'en') this.loadLanguage('en')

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
