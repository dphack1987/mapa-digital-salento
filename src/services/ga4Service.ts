

declare global {
  interface Window {
    gtag?: (...args: any[]) => void
    dataLayer?: any[]
  }
}

interface GA4EventParams {
  [key: string]: string | number | boolean | undefined
}

class GA4Service {
  private measurementId: string
  private initialized = false
  private enabled = true

  constructor(measurementId: string = 'G-XXXXXXXXXX') {
    this.measurementId = measurementId
  }

  initialize(measurementId?: string) {
    if (this.initialized) {
      console.log('[GA4] Ya inicializado')
      return
    }

    if (measurementId) {
      this.measurementId = measurementId
    }

    if (this.measurementId === 'G-XXXXXXXXXX') {
      console.warn('[GA4] Measurement ID es placeholder. Configura un ID real para activar tracking.')
      this.enabled = false
      return
    }

    if (typeof window !== 'undefined' && window.gtag) {
      this.initialized = true
      console.log('[GA4] Inicializado con ID:', this.measurementId, '(gtag cargado por GTM + GA4 directo)')
    } else {
      console.warn('[GA4] gtag no disponible en window. Verificar que los scripts estén cargados en index.html')
      this.enabled = false
    }
  }

  private loadGtagScript() {
    if (typeof window !== 'undefined' && !window.gtag) {
      const script = document.createElement('script')
      script.async = true
      script.src = `https://www.googletagmanager.com/gtag/js?id=${this.measurementId}`
      document.head.appendChild(script)

      window.dataLayer = window.dataLayer || []

      window.gtag = function () {
        window.dataLayer!.push(arguments)
      }

      window.gtag('js', new Date())
      window.gtag('config', this.measurementId, {
        send_page_view: false,
        anonymize_ip: true,
        cookie_flags: 'samesite=none;secure'
      })
    }
  }

  trackPageView(pagePath: string, pageTitle?: string) {
    if (!this.enabled || !window.gtag) return

    window.gtag('event', 'page_view', {
      page_path: pagePath,
      page_title: pageTitle || document.title,
      page_location: window.location.href
    })

    console.log('[GA4] Page view:', pagePath)
  }

  trackEvent(eventName: string, params?: GA4EventParams) {
    if (!this.enabled || !window.gtag) return

    window.gtag('event', eventName, params)
    console.log('[GA4] Event:', eventName, params)
  }

  trackPlaceView(placeId: string, placeName: string, category: string, isPautante: boolean = false) {
    this.trackEvent('place_view', {
      place_id: placeId,
      place_name: placeName,
      category: category,
      is_pautante: isPautante
    })
  }

  trackWhatsAppClick(placeId: string, placeName: string, category: string) {
    this.trackEvent('whatsapp_click', {
      place_id: placeId,
      place_name: placeName,
      category: category
    })
  }

  trackPhoneClick(placeId: string, placeName: string) {
    this.trackEvent('phone_click', {
      place_id: placeId,
      place_name: placeName
    })
  }

  trackEmailClick(placeId: string, placeName: string) {
    this.trackEvent('email_click', {
      place_id: placeId,
      place_name: placeName
    })
  }

  trackWebsiteClick(placeId: string, placeName: string) {
    this.trackEvent('website_click', {
      place_id: placeId,
      place_name: placeName
    })
  }

  trackSearch(query: string, resultsCount: number, category?: string) {
    this.trackEvent('search_query', {
      search_query: query,
      results_count: resultsCount,
      category: category || 'all'
    })
  }

  trackCategoryFilter(category: string) {
    this.trackEvent('category_filter', {
      category: category
    })
  }

  trackLanguageChange(language: string, previousLanguage?: string) {
    this.trackEvent('language_change', {
      language: language,
      previous_language: previousLanguage
    })
  }

  trackCurrencyChange(currency: string, previousCurrency?: string) {
    this.trackEvent('currency_change', {
      currency: currency,
      previous_currency: previousCurrency
    })
  }

  trackOrderSubmit(placeId: string, placeName: string, orderValue: number, currency: string) {
    this.trackEvent('order_submit', {
      place_id: placeId,
      place_name: placeName,
      order_value: orderValue,
      currency: currency
    })
  }

  trackDonChuchoQuery(query: string, answerType: 'knowledge_base' | 'ai' | 'fallback') {
    this.trackEvent('don_chucho_query', {
      query: query.substring(0, 100),
      answer_type: answerType
    })
  }

  trackVoiceInput(success: boolean, duration?: number) {
    this.trackEvent('voice_input', {
      success: success,
      duration_seconds: duration
    })
  }

  trackQRGenerated(placeId: string, placeName: string) {
    this.trackEvent('qr_generated', {
      place_id: placeId,
      place_name: placeName
    })
  }

  trackQRScanned(placeId: string, placeName: string) {
    this.trackEvent('qr_scanned', {
      place_id: placeId,
      place_name: placeName
    })
  }

  trackHorsebackRidingBooking(provider: string, participants: number) {
    this.trackEvent('horseback_riding_booking', {
      provider: provider,
      participants: participants
    })
  }

  trackReviewSubmit(placeId: string, placeName: string, rating: number) {
    this.trackEvent('review_submit', {
      place_id: placeId,
      place_name: placeName,
      rating: rating
    })
  }

  trackAllyRegistration(businessType: string) {
    this.trackEvent('ally_registration', {
      business_type: businessType
    })
  }

  trackAllyVerification(success: boolean) {
    this.trackEvent('ally_verification', {
      success: success
    })
  }

  setUserId(userId: string) {
    if (!this.enabled || !window.gtag) return

    window.gtag('config', this.measurementId, {
      user_id: userId
    })

    console.log('[GA4] User ID set:', userId)
  }

  setUserProperties(properties: GA4EventParams) {
    if (!this.enabled || !window.gtag) return

    window.gtag('set', 'user_properties', properties)
    console.log('[GA4] User properties set:', properties)
  }

  disableTracking() {
    if (!window.gtag) return

    window.gtag('config', this.measurementId, {
      send_page_view: false,
      storage: 'none',
      anonymize_ip: true
    })

    this.enabled = false
    console.log('[GA4] Tracking deshabilitado')
  }

  enableTracking() {
    if (!window.gtag) return

    window.gtag('config', this.measurementId, {
      send_page_view: true,
      storage: 'local',
      anonymize_ip: true
    })

    this.enabled = true
    console.log('[GA4] Tracking habilitado')
  }

  trackSocialShare(platform: string) {
    this.trackEvent('social_share', {
      platform: platform
    })
  }

  cleanup() {

    console.log('[GA4] Cleanup completado')
  }
}

const ga4Service = new GA4Service('G-1Z70BRW660')

export default ga4Service
