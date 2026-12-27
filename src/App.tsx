import { useMemo, useState, useEffect, useCallback, useRef, lazy, Suspense, startTransition, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Helmet } from 'react-helmet-async'
import NotFound from './pages/NotFound'
import { whatsappLink } from './utils/whatsappLink'
import { searchQueryWords, searchWordMatches } from './utils/searchSynonyms'
import './components/map/ARMapControllerApp.css'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Bike,
  Bell,
  Flame,
  ChevronDown,
  Clock3,
  Coffee,
  Compass,
  Heart,
  Home,
  LifeBuoy,
  Hotel,
  Mail,
  MapPin,
  Menu,
  Mountain,
  ShoppingBag,
  MessageCircle,
  MessageSquare,
  Minus,
  Phone,
  Plus,
  Search,
  Send,
  Shield,
  Globe,
  Eye,
  ShoppingBasket,
  Sparkles,
  Star,
  Store,
  Utensils,
  X,
  Zap,
  Share2,
  Link,
  Building2,
  ChevronRight,
  BarChart3,
  Plane,
  Bus,
  Car,
  Palmtree,
  Church,
  Sun,
  Users,
  CloudRain,
  PartyPopper
} from 'lucide-react'
import { Category, Language, Place, MapMarker, Hotel as HotelType, LanguageConst, Currency } from './types'
import dataService from './services/dataService'
import { getHomeWeather } from './services/homeWeather'
import { weatherCodeLabel } from './services/safetyDataService'
import { isChristmasSeason } from './utils/season'
import { thumbSrc } from './utils/thumb'
import { estimateWalk, haversineM } from './services/walkTime'
import ChristmasSnow from './components/ChristmasSnow'
import ChristmasBanner from './components/ChristmasBanner'

const salentoImageGallery = [
  ['destinos-75.webp', 'Paisaje del Valle del Cocora y Salento'],
  ['colombia-palms.webp', 'Palmas de cera del Eje Cafetero'],
  ['valle-cocora-palmas-2.webp', 'Valle del Cocora con palmas de cera'],
  ['1326163759.webp', 'Palmas de cera entre la niebla del Valle del Cocora'],
  ['631026720.webp', 'Arquitectura tradicional de Salento'],
  ['631032744.webp', 'Palmas de cera en las laderas del Quindío'],
  ['1326163558.webp', 'Calle empedrada con casas de colores de Salento'],
  ['653410779.webp', 'Torre de la iglesia sobre los tejados de Salento'],
  ['calle.webp', 'Calle colorida de Salento'],
  ['pueblo.webp', 'Pueblo de Salento'],
  ['iglesia.webp', 'Iglesia de Salento'],
  ['pueblo.webp', 'Calle del pueblo de Salento'],
  ['salento-landscape.webp', 'Centro de Salento con casas de colores'],
  ['trucha y patacon.webp', 'Trucha con patacón'],
  ['Trucha-con-camarones-Salento-Quindio-1024x768.jpeg.webp', 'Trucha con camarones'],
  ['trucha1.webp', 'Trucha de la cocina salentina'],
  ['truite-a-la-plancha.webp', 'Trucha a la plancha'],
  ['patacon 3.webp', 'Patacón de la cocina local'],
  ['patacon.webp', 'Patacón tradicional'],
  ['patacon2.webp', 'Plato local con patacón'],
  ['patacon4.webp', 'Gastronomía local'],
]

const serviceCardImageSets = {
  gastronomy: [
    '/pautas/restaurante_bar_fonda_boquia/imagenes/480508481_1169835038167384_4932382570318530100_n.webp',
    '/pautas/restaurante_bar_fonda_boquia/imagenes/481970368_1182179880266233_2620181488091833302_n.webp',
    '/pautas/restaurante_bar_fonda_boquia/imagenes/30411747_1017613001720886_1046791999434260480_n.webp',
    '/imagenes-salento/Trucha-con-camarones-Salento-Quindio-1024x768.jpeg.webp'
  ],
  restaurantBar: [
    '/pautas/restaurante_bar_fonda_boquia/fonda-arte-publicitario.webp',
    '/pautas/restaurante_bar_fonda_boquia/imagenes/29389126_1005353112946875_6049563033867386880_n.webp'
  ],
  coffeeTour: [
    '/pautas/coffee-tour-finca-cafetera-don-elias/imagenes/724493520_18074799854670095_3547519742275705982_n.webp',
    '/pautas/coffee-tour-finca-don-eduardo/imagenes/Plantation.webp',
    '/pautas/el_recuerdo_coffee_tour/imagenes/recuerdo1casa.webp',
    '/pautas/coffee-tour-alojamiento-finca-hotel-el-ocaso/imagenes/foto_casa_ocaso.webp'
  ],
  transport: [
    '/pautas/cootracocora_ltda/imagenes/willys.webp',
    '/pautas/cootracocora_ltda/cootracocora-arte-publicitario.webp'
  ],
  horseback: [
    '/pautas/cabalgatas_cocora_magica/imagenes/cabalgata-rio.webp',
    '/pautas/cabalgatas_cocora_magica/imagenes/cruzando-rio.webp',
    '/pautas/cabalgatas_cocora_magica/imagenes/Caballos.webp'
  ],
  guides: [
    '/imagenes-salento/valle-cocora-palmas-2.webp',
    '/pautas/mirador_mano_de_dios/imagenes/dios2.webp',
    '/pautas/parque-mirador-la-vida-bella/imagenes/IMG_0769.webp',
    '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/santa-rita-1.webp'
  ],
  accommodation: [
    '/pautas/hotel_la_floresta_salento/imagenes/lafloresta-fachada.webp',
    '/pautas/mahalo_hostel/imagenes/hab-1.1.webp',
    '/pautas/hotel_camino_nacional/imagenes/1326164875.webp',
    '/pautas/coffee-tour-alojamiento-finca-hotel-el-ocaso/imagenes/foto_casa_ocaso.webp'
  ],
  artisan: [
    '/imagenes-salento/calle.webp',
    '/imagenes-salento/pueblo.webp',
    '/imagenes-salento/631026720.webp'
  ],
  commerce: [
    '/imagenes-salento/631026720.webp',
    '/imagenes-salento/1326163558.webp',
    '/imagenes-salento/pueblo.webp'
  ],
  events: [
    '/imagenes-salento/631032744.webp',
    '/imagenes-salento/653410779.webp'
  ],
  camping: [
    '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/santa-rita-1.webp',
    '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/monte1.webp',
    '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/casa1.webp'
  ]
} as const

function rotateServiceImage(set: readonly string[], tick: number): string {
  const src = set[tick % set.length]
  return src.replace(/\.webp$/i, '-400.webp')
}

function providerSlug(name: string) {
  return name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function placePageHref(place: Place): string {
  if (place.actionTarget?.viewUrl) return place.actionTarget.viewUrl
  const slug = place.brandSlug || providerSlug(place.name)
  return `/paginas-pautantes/${slug}/`
}
import { placeCtaLabel, markerCtaLabel } from './utils/placeCta'
import translationService from './services/translationService'

const trStatic = (key: string, fallback?: string) => translationService.translate(key, fallback)
let _donChuchoKnowledge: any = null
let _donChuchoKnowledgePromise: Promise<any> | null = null
const loadDonChuchoKnowledge = () => {
  if (!_donChuchoKnowledgePromise) {
    _donChuchoKnowledgePromise = import('./services/donChuchoKnowledge')
      .then(m => { _donChuchoKnowledge = m.default; return m.default })
  }
  return _donChuchoKnowledgePromise
}
import { landmarkForPlace } from './services/arLandmarks'
import internationalSEOService from './services/internationalSEO.service'
import currencyService from './services/currencyService'

import offlineStorage from './services/offlineStorage'
import OfflinePack from './components/OfflinePack'
import reviewsService from './services/reviewsService'
import analyticsService from './services/analyticsService'
import notificationsService from './services/notifications.service'
import ga4Service from './services/ga4Service'
import { getVisitorAttribution } from './services/visitorAttribution'
import schemaService from './services/schemaService'

const ARCameraView = lazy(() => import('./components/ar/ARCameraView'))
const HomeMap = lazy(() => import('./components/home/HomeMap'))
const EnhancedDonChucho = lazy(() => import('./components/enhanced/EnhancedDonChucho'))
const InternationalMarketsDisplay = lazy(() => import('./components/InternationalMarketsDisplay'))
const LandingPageEstadoActual = lazy(() => import('./components/LandingPageEstadoActual'))
const LandingPageValleCocora = lazy(() => import('./components/LandingPageValleCocora'))
const LandingPageSalentoSeguro = lazy(() => import('./components/LandingPageSalentoSeguro'))
const LandingPageHoteles = lazy(() => import('./components/LandingPageHoteles'))
const LandingPageVias = lazy(() => import('./components/LandingPageVias'))
const NotificationsPanel = lazy(() => import('./components/NotificationsPanel'))
const HorsebackRiding = lazy(() => import('./components/HorsebackRiding'))
const Reviews = lazy(() => import('./components/Reviews'))
const SupportCenter = lazy(() => import('./components/SupportCenter'))
const DynamicLandingPage = lazy(() => import('./components/DynamicLandingPage'))
const Salento360Editorial = lazy(() => import('./components/Salento360Editorial'))
const HotelInfoModal = lazy(() => import('./components/HotelInfoModal'))
const PhotoGallery = lazy(() => import('./components/PhotoGallery'))
const QRShare = lazy(() => import('./components/QRShare'))
const SocialProofTicker = lazy(() => import('./components/SocialProofTicker'))
const DefensiveSEODashboard = lazy(() => import('./components/DefensiveSEODashboard'))
const AllyBacklinksDashboard = lazy(() => import('./components/AllyBacklinksDashboard'))
const BusinessDashboard = lazy(() => import('./components/BusinessDashboard'))
const AllyRegistrationForm = lazy(() => import('./components/AllyRegistrationForm'))
const AllyAdminPanel = lazy(() => import('./components/AllyAdminPanel'))
const AllyVerification = lazy(() => import('./components/AllyVerification'))
const ProviderSelectionModal = lazy(() => import('./components/ProviderSelectionModal'))
const FeatureCards = lazy(() => import('./components/FeatureCards'))
const FeaturedHomeMenus = lazy(() => import('./components/FeaturedHomeMenus'))
const Itineraries = lazy(() => import('./components/Itineraries'))
const HomeBanners = lazy(() => import('./components/HomeBanners'))
const InteractiveMenu = lazy(() => import('./components/InteractiveMenu'))
const DonChucho = lazy(() => import('./components/DonChuchoLocal'))

function LoadingFallback() {
  return (
    <div className="loading-fallback">
      <div className="loading-spinner">{trStatic('loading', 'Cargando...')}</div>
    </div>
  )
}

const iconMap: Record<string, any> = {
  Coffee,
  Utensils,
  Hotel,
  ShoppingBasket,
  Bike,
  Store,
  Compass,
  Zap,
  Mountain,
  MapPin,
  Sparkles,
  Heart,
  Star,
  Home,
  Menu,
  X,
  Search,
  Bell,
  Phone,
  Share2,
  Link,
  Building2,
  ChevronDown,
  ChevronRight,
  ArrowDown,
  ArrowUp,
  ArrowRight,
  LifeBuoy,
  Mail,
  MessageCircle,
  MessageSquare,
  Send,
  Shield,
  Globe,
  Eye,
  ShoppingBag,
  Clock3,
}

function getIconComponent(iconName: string): any {
  return iconMap[iconName] || Coffee
}

function adaptPlaceForCompatibility(place: Place): any {
  return {
    ...place,
    price: place.priceRange,
    time: place.timeInfo,
    icon: getIconComponent(place.icon),
    phone: place.contact?.phone,
    whatsapp: place.contact?.whatsapp,
    email: place.contact?.email,
    detailInfo: place.accommodationDetails ? {
      categoryLabel: place.accommodationDetails.categoryLabel,
      description: place.description,
      services: place.accommodationDetails.services,
      roomFeatures: place.accommodationDetails.roomFeatures,
      nearby: place.accommodationDetails.nearby,
      policies: place.accommodationDetails.policies
    } : undefined
  }
}

function normalizePlaceText(value: string | undefined): string {
  return (value ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

function getCountryFlag(country: string): string {
  const flags: Record<string, string> = {
    China: 'cn',
    Rusia: 'ru',
    Japón: 'jp',
    'Corea del Sur': 'kr',
    Taiwán: 'tw',
    'Hong Kong': 'hk',
    Tailandia: 'th',
    Vietnam: 'vn',
    Indonesia: 'id',
    Malasia: 'my',
    Alemania: 'de',
    Francia: 'fr',
    'Reino Unido': 'gb',
    'Estados Unidos': 'us',
    Brasil: 'br',
    México: 'mx',
    Italia: 'it',
    Dinamarca: 'dk',
    España: 'es',
    'Países Bajos': 'nl',
    Suiza: 'ch',
    Suecia: 'se',
    Noruega: 'no',
    Portugal: 'pt',
    Bélgica: 'be',
    Austria: 'at',
    Irlanda: 'ie',
    Finlandia: 'fi',
  }
  return flags[country] || 'un'
}

function placePriority(place: Place): number {
  const hasPautas = (place.photos || []).some((src) => String(src).startsWith('/pautas/'))
  if (hasPautas) return 4
  if (place.isPautante) return 3
  if (place.actionTarget?.viewUrl || place.actionTarget?.reserveUrl) return 2
  if (place.verified) return 1
  return 0
}

function matchesKeywords(place: Place, keywords: string[]): boolean {
  const searchableText = [
    place.type,
    place.name,
    place.description,
    place.badge,
    place.tags?.join(' '),
    (place as any).experienceDetails?.activityType,
    (place as any).experienceDetails?.meetingPoint,
    (place as any).foodServiceDetails?.cuisineType?.join(' '),
    (place as any).foodServiceDetails?.specialties?.join(' '),
    (place as any).foodServiceDetails?.menuHighlights?.join(' '),
    (place as any).commerceDetails?.productTypes?.join(' '),
    (place as any).commerceDetails?.mainProducts?.join(' '),
    (place as any).accommodationDetails?.categoryLabel,
  ].filter(Boolean).join(' ')

  const normalized = normalizePlaceText(searchableText)
  return keywords.some(keyword => normalized.includes(normalizePlaceText(keyword)))
}

const CATEGORY_KEYWORDS: Record<Category, string[]> = {
  Todo: [],
  Alojamientos: ['alojamiento', 'hotel', 'hostal', 'hospedaje', 'resort', 'lodging', 'cabin', 'cabaña', 'hostel', 'finca hotel'],
  Restaurantes: ['restaurante', 'gastronomia', 'brunch', 'comida', 'trucha', 'pizza', 'burger', 'fonda', 'cocina'],
  'Restaurante Bar': ['restaurante bar', 'bar', 'cafe bar', 'cocktail', 'bebida', 'lounge', 'bar-cafe', 'cerveza', 'coctel'],
  'Cafés': ['cafe', 'cafeteria', 'coffee', 'espresso', 'brunch', 'cafetera'],
  'Coffee Tours': ['coffee tour', 'tour cafe', 'finca cafetera', 'cafeteria tour', 'coffee farm', 'tour de cafe'],
  Artesanías: ['artesania', 'artesanias', 'manualidad', 'tejido', 'fibras', 'craft', 'handmade', 'regalo', 'souvenir'],
  Tiendas: ['tienda', 'shop', 'comercio', 'mercado', 'venta', 'boutique', 'store', 'souvenir'],
  Eventos: ['evento', 'eventos', 'boda', 'celebracion', 'corporativo', 'matrimonio', 'fiesta', 'salon de eventos', 'reunion'],
  'Atractivos Turísticos': ['atractivo', 'atractivos', 'mirador', 'miradores', 'cascada', 'sendero', 'parque', 'natural', 'reserva', 'turistico', 'vista', 'attraction', 'cabalgata', 'cabalgatas', 'caballo', 'caballos', 'equitacion', 'horse', 'ride', 'guia', 'tour', 'ruta', 'senderismo', 'adventure', 'guide', 'experiencia', 'moto', 'motos', 'alquiler de moto', 'minimoto', 'jeep', 'willys', 'cocora', 'iglesia', 'plaza', 'calle real', 'puente', 'palmas', 'oficina', 'terminal', 'bicicleta', 'bike', 'downhill', 'trekking', 'cycling', 'tejo', 'billar', 'navarco'],
  Servicios: ['transporte', 'moto', 'jeep', 'taxi', 'movilidad', 'transfer', 'transport', 'vehicle', 'servicio'],
  Camping: ['camping', 'campamento', 'carpa', 'tienda de campaña', 'glamping', 'al aire libre', 'outdoor', 'campsite', 'cabin']
}

function placeMatchesSearch(place: Place, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true
  const text = normalizePlaceText([
    place.name,
    place.description,
    place.type,
    place.tags?.join(' '),
    place.badge,
    (place as any).foodServiceDetails?.cuisineType?.join(' '),
    (place as any).foodServiceDetails?.specialties?.join(' '),
    (place as any).foodServiceDetails?.menuHighlights?.join(' '),
  ].filter(Boolean).join(' '))
  const words = searchQueryWords(normalizedQuery)
  return words.every((word) => searchWordMatches(word, text))
}

function initializeAllServicesSafely() {

  try { currencyService.initialize() } catch (e: any) { console.warn('[init] currencyService:', e?.message || e) }

  const defer = (fn: () => void) => {

    const run = () => {
      if (typeof requestIdleCallback === 'function') {
        requestIdleCallback(fn, { timeout: 3000 })
      } else {
        fn()
      }
    }
    setTimeout(run, 5000)
  }

  defer(() => {
    void import('./services/horsebackRidingService').then(m => m.default.initialize()).catch((e: any) => console.warn('[init] horsebackRidingService:', e?.message || e))
    try { reviewsService.generateSampleReviews() } catch (e: any) { console.warn('[init] reviewsService:', e?.message || e) }
    try { analyticsService.initialize() } catch (e: any) { console.warn('[init] analyticsService:', e?.message || e) }
    void import('./services/supportService').then(m => m.default.initialize()).catch((e: any) => console.warn('[init] supportService:', e?.message || e))
    try { internationalSEOService.initialize() } catch (e: any) { console.warn('[init] internationalSEOService:', e?.message || e) }
    try { notificationsService.initialize() } catch (e: any) { console.warn('[init] notificationsService:', e?.message || e) }
    try { ga4Service.initialize() } catch (e: any) { console.warn('[init] ga4Service:', e?.message || e) }
    void import('./services/qrHotelService').then(m => m.default.initializeWithHotels([
      { id: '5', name: 'Hotel Camino Nacional' },
      { id: '9', name: 'Finca Hotel El Ocaso' }
    ])).catch((e: any) => console.warn('[init] hotelQRService:', e?.message || e))
  })

  const initPartnerSeo = () => {
    void Promise.all([
      import('./services/seoLandingService').then(m => m.default.initialize()),
      import('./services/defensiveSEOG.service').then(m => m.default.initialize()),
      import('./services/localBacklinks.service').then(m => m.default.initialize()),
      import('./services/allyRegistration.service').then(m => m.default.initialize()),
    ]).catch((e: any) => console.warn('[init] partner-seo services:', e?.message || e))
  }
  let partnerSeoScheduled = false
  const schedulePartnerSeo = () => {
    if (partnerSeoScheduled) return
    partnerSeoScheduled = true
    const events = ['pointerdown', 'keydown', 'touchstart', 'scroll']
    const onInteract = () => {
      events.forEach(e => window.removeEventListener(e, onInteract))
      initPartnerSeo()
    }
    events.forEach(e => window.addEventListener(e, onInteract, { once: true, passive: true }))
    setTimeout(initPartnerSeo, 20000)
  }
  if (document.readyState === 'complete') schedulePartnerSeo()
  else window.addEventListener('load', schedulePartnerSeo, { once: true })
}

function cleanupAllServicesSafely() {
  try { currencyService.cleanup() } catch (e: any) { console.warn('[cleanup] currencyService:', e?.message || e) }
}

function formatPrice(cop: number, currency: Currency) {
  return currencyService.formatAmount(currencyService.convertFromCOP(cop, currency), currency)
}

function formatPriceRange(range: string | undefined, currency: Currency): string {
  return currencyService.formatPriceRange(range, currency)
}

function isValidWhatsAppCO(value?: string): boolean {
  return /^57\d{9,10}$/.test((value ?? '').replace(/\D/g, ''))
}

function formatTemp(celsius: number): string {
  return `${Math.round(celsius)}°C`
}

function LazyMount({ children, minHeight = 120, watchId }: { children: ReactNode; minHeight?: number; watchId?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let io: IntersectionObserver | null = null
    const checkHash = () => {
      if (watchId && window.location.hash === '#' + watchId) setMounted(true)
    }
    checkHash()
    if (typeof IntersectionObserver === 'undefined') { setMounted(true); return () => window.removeEventListener('hashchange', checkHash) }
    io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setMounted(true); io?.disconnect() }
    }, { rootMargin: '600px 0px' })
    io.observe(el)
    window.addEventListener('hashchange', checkHash)
    return () => { io?.disconnect(); window.removeEventListener('hashchange', checkHash) }
  }, [watchId])
  useEffect(() => {
    if (mounted && watchId && window.location.hash === '#' + watchId) {
      document.getElementById(watchId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [mounted, watchId])
  return <div ref={ref} id={!mounted && watchId ? watchId : undefined}>{mounted ? children : <div style={{ minHeight }} aria-hidden="true" />}</div>
}

function App() {
  useEffect(() => {
    const prerender = document.getElementById('prerender')
    if (prerender) prerender.remove()
  }, [])

  const isChristmas = isChristmasSeason()
  useEffect(() => {
    document.documentElement.setAttribute('data-season', isChristmas ? 'christmas' : 'default')
  }, [isChristmas])

  const visitorAttribution = useMemo(() => getVisitorAttribution(), [])

  useEffect(() => {
    if (visitorAttribution.tracked) {
      ga4Service.trackEvent('campaign_landing_view', {
        source: visitorAttribution.source || 'unknown',
        medium: visitorAttribution.medium || 'unknown',
        campaign: visitorAttribution.campaign || 'unknown',
        content: visitorAttribution.content || 'unknown',
      })
    }
  }, [visitorAttribution])

  useEffect(() => {
    let observer: IntersectionObserver | null = null
    let attempts = 0
    let timer: number | undefined
    const attach = () => {
      const section = document.getElementById('wsa-nominacion')
      if (section) {
        observer = new IntersectionObserver((entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            ga4Service.trackEvent('wsa_nomination_view', { section_id: 'wsa-nominacion' })
            observer?.disconnect()
          }
        }, { threshold: 0.25 })
        observer.observe(section)
        return
      }
      if (attempts++ < 40) timer = window.setTimeout(attach, 500)
    }
    attach()
    return () => {
      observer?.disconnect()
      if (timer) window.clearTimeout(timer)
    }
  }, [])

  const [notFound, setNotFound] = useState(false)
  useEffect(() => {
    const path = window.location.pathname
    if (path === '/' || path === '/index.html') return
    const validPrefixes = ['/categorias/', '/paginas-pautantes/', '/imagenes-salento/', '/landing/', '/en/', '/de/', '/fr/', '/pt/', '/it/', '/pautas/', '/noticias/']
    const validPages = [
      '/mapa-interactivo-salento.html', '/seguridad-salento-emergencias.html',
      '/faq-salento-preguntas-frecuentes-turistas-informacion-oficial.html',
      '/landing/mejor-trucha-salento/', '/landing/hotel-barato-salento/',
      '/landing/coffee-tour-salento-precio/', '/landing/valle-de-cocora-guia/',
      '/landing/que-hacer-salento-fin-de-semana/', '/landing/turismo-salento/',
      '/agenda-eventos-salento.html',
      '/vias-salento-libres-acceso.html', '/hoteles-abiertos-salento.html',
      '/valle-cocora-accesible-100.html', '/conservacion-salento.html',
      '/registro-aliados.html', '/don-chucho-asistente.html',
      '/restaurantes-salento-abiertos-servicio-gastronomico-operativo.html',
      '/robots.txt', '/sitemap.xml', '/b00529ac43b44c15a0d1a45101a8ac41.txt',
      '/naver1820d4dce5511b63defe80c50a86ab77.html'
    ]
    const isValid = validPages.includes(path) || validPrefixes.some(p => path.startsWith(p))
    if (!isValid) setNotFound(true)
  }, [])

  const [activeCategory, setActiveCategory] = useState<Category>('Todo')

  const [serviceTick, setServiceTick] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const id = window.setInterval(() => {
      if (document.hidden) return
      const section = document.getElementById('servicios')
      if (!section) return
      const rect = section.getBoundingClientRect()
      if (rect.top < window.innerHeight + 200 && rect.bottom > -200) {
        setServiceTick((prev) => prev + 1)
      }
    }, 5000)
    return () => window.clearInterval(id)
  }, [])

  const [search, setSearch] = useState('')
  const [quickFilter, setQuickFilter] = useState<'all' | 'whatsapp' | 'pautante'>('all')
  const [nearMe, setNearMe] = useState(false)
  const [directoryLimit, setDirectoryLimit] = useState(12)
  const [mobileNav, setMobileNav] = useState(false)
  const [language, setLanguage] = useState<Language>(() => {
    try {
      if (typeof window !== 'undefined') {
      const queryLang = new URLSearchParams(window.location.search).get('lang')
      if (queryLang && (Object.values(LanguageConst) as string[]).includes(queryLang)) {
        translationService.setLanguage(queryLang as Language)
        return queryLang as Language
      }
      const path = window.location.pathname
      const localeMatch = path.match(/^\/(en|de|fr|pt|it|zh|ja|ko|th|vi|id|ms|ru)\//)
      if (localeMatch) {
        translationService.setLanguage(localeMatch[1] as Language)
        return localeMatch[1] as Language
      }
      }
      return translationService.initialize()
    } catch (e) { console.warn('[init] translation lazy fallback es:', e); return 'es' as Language }
  })
  const [currency, setCurrency] = useState<Currency>('COP')

  const [i18nTick, setI18nTick] = useState(0)
  useEffect(() => translationService.subscribe(() => setI18nTick(v => v + 1)), [])

  useEffect(() => {
    if (typeof document === 'undefined') return
    document.documentElement.lang = language
    document.documentElement.dir = 'ltr'
  }, [language])
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null)
  const [places, setPlaces] = useState<Place[]>([])
  const [mapMarkers, setMapMarkers] = useState<MapMarker[]>([])
  const [hotels, setHotels] = useState<HotelType[]>([])
  const [loading, setLoading] = useState(true)
  const [dataError, setDataError] = useState(false)
  const [visitorBannerDismissed, setVisitorBannerDismissed] = useState(false)
  const [weather, setWeather] = useState<any>(null)
  const [todayEvents, setTodayEvents] = useState<any[]>([])
  const [showNotifications, setShowNotifications] = useState(false)
  const [showHorsebackRiding, setShowHorsebackRiding] = useState(false)
  const [showReviews, setShowReviews] = useState<string | null>(null)
  const [selectedPlaceForReviews, setSelectedPlaceForReviews] = useState<{ id: string; name: string; type: string } | null>(null)
  const [showSupport, setShowSupport] = useState(false)
  const [showLandingPage, setShowLandingPage] = useState<string | null>(null)
  const [showSalento360, setShowSalento360] = useState(false)
  const [showHotelModal, setShowHotelModal] = useState(false)
  const [showDonChuchoAI, setShowDonChuchoAI] = useState(false)
  const [donChuchoLocalOpen, setDonChuchoLocalOpen] = useState(false)
  const [chuchoInitialQuestion, setChuchoInitialQuestion] = useState('')
  const [chuchoHomeQuery, setChuchoHomeQuery] = useState('')

  const [chuchoMounted, setChuchoMounted] = useState(false)
  useEffect(() => {
    if (donChuchoLocalOpen) setChuchoMounted(true)
  }, [donChuchoLocalOpen])

  // Handle custom event for selecting related places
  useEffect(() => {
    const handleSelectPlace = (event: CustomEvent<Place>) => {
      setSelectedPlace(event.detail)
    }

    window.addEventListener('selectPlace', handleSelectPlace as EventListener)

    return () => {
      window.removeEventListener('selectPlace', handleSelectPlace as EventListener)
    }
  }, [])

  // Handle custom event for opening Don Chucho with context
  useEffect(() => {
    const handleOpenDonChucho = (event: CustomEvent<string>) => {
      setShowDonChuchoAI(true)
      setChuchoInitialQuestion(event.detail)
      setDonChuchoLocalOpen(true)
    }

    window.addEventListener('openDonChucho', handleOpenDonChucho as EventListener)

    return () => {
      window.removeEventListener('openDonChucho', handleOpenDonChucho as EventListener)
    }
  }, [])

  useEffect(() => {
    if (showDonChuchoAI || donChuchoLocalOpen) {
      loadDonChuchoKnowledge().catch(() => {})
    }
  }, [showDonChuchoAI, donChuchoLocalOpen])

  const chuchoTrackedRef = useRef(false)
  useEffect(() => {
    if ((showDonChuchoAI || donChuchoLocalOpen) && !chuchoTrackedRef.current) {
      chuchoTrackedRef.current = true
      ga4Service.trackEvent('don_chucho_opened', {
        source: visitorAttribution.source || 'direct',
      })
    }
  }, [showDonChuchoAI, donChuchoLocalOpen, visitorAttribution])
  const [arMapMode, setARMapMode] = useState(false)
  const [userLocation, setUserLocation] = useState<{lat: number; lng: number} | null>(null)
  const [pendingOrderCategory, setPendingOrderCategory] = useState<string | null>(null)
  const [isOffline, setIsOffline] = useState<boolean>(() => {
    try { return !navigator.onLine } catch (e) { return false }
  })
  useEffect(() => {
    const retryReviewSync = () => {
      if (!navigator.onLine) return
      reviewsService.syncWithBackend().catch(() => {})
    }
    window.addEventListener('online', retryReviewSync)
    return () => window.removeEventListener('online', retryReviewSync)
  }, [])
  const [showQRShare, setShowQRShare] = useState(false)
  const [showDefensiveSEODashboard, setShowDefensiveSEODashboard] = useState(false)
  const [showAllyBacklinksDashboard, setShowAllyBacklinksDashboard] = useState(false)
  const [showBusinessDashboard, setShowBusinessDashboard] = useState(false)
  const [showAllyRegistrationForm, setShowAllyRegistrationForm] = useState(false)
  const [showAllyAdminPanel, setShowAllyAdminPanel] = useState(false)
  const [showInternationalMarkets, setShowInternationalMarkets] = useState(false)

  const [locationError, setLocationError] = useState<string | null>(null)
  const requestUserLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('geolocation-unsupported')
      return
    }
    setLocationError(null)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        })
        ga4Service.trackEvent('location_granted', {
          accuracy: Math.round(position.coords.accuracy || 0),
          source: visitorAttribution.source || 'direct',
        })
      },
      (error) => {
        console.log('Geolocation no disponible:', error)
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? 'geolocation-denied'
            : 'geolocation-unavailable'
        )
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }
    )
  }

  const toggleARMode = () => {
    if (!arMapMode) {
      ga4Service.trackEvent('ar_mode_activated', {
        source: visitorAttribution.source || 'direct',
      })
    }
    setARMapMode(!arMapMode)
    if (!arMapMode) {
      requestUserLocation()
    } else {
      setUserLocation(null)
      setLocationError(null)
    }
  }
  const [showLandingPageEstadoActual, setShowLandingPageEstadoActual] = useState(false)
  const [showLandingPageValleCocora, setShowLandingPageValleCocora] = useState(false)
  const [showLandingPageSalentoSeguro, setShowLandingPageSalentoSeguro] = useState(false)
  const [showLandingPageHoteles, setShowLandingPageHoteles] = useState(false)
  const [showLandingPageVias, setShowLandingPageVias] = useState(false)
  const [showAllyVerification, setShowAllyVerification] = useState(false)
  const [showProviderModal, setShowProviderModal] = useState(false)
  const [selectedCategoryPage, setSelectedCategoryPage] = useState<Category | null>(null)
  const [selectedAllyForVerification, setSelectedAllyForVerification] = useState<string | null>(null)

  const isEnglish = language === 'en' || language === 'en-gb'

  const localeMap: Record<string, string> = {
    es: 'es_CO',
    en: 'en_US',
    de: 'de_DE',
    fr: 'fr_FR',
    pt: 'pt_BR',
    it: 'it_IT',
    zh: 'zh_CN',
    ja: 'ja_JP',
    ko: 'ko_KR',
    th: 'th_TH',
    vi: 'vi_VN',
    id: 'id_ID',
    ms: 'ms_MY',
    ru: 'ru_RU',
    'en-gb': 'en_GB'
  }
  const currentLocale = localeMap[language] || 'es_CO'

  const helmetTitle = useMemo(() => {
    try {
      if (selectedPlace) {
        const cat = selectedPlace.type || t('services.transport', 'Servicios locales')
        return t('meta.placeTitle', `${selectedPlace.name} | Salento a la Mano 2026 - ${cat} directo en Salento, Quindío`).replace('{name}', selectedPlace.name).replace('{cat}', cat)
      }
      const effectiveCategory = selectedCategoryPage
      if (effectiveCategory && effectiveCategory !== 'Todo') {
        return t('meta.categoryTitle', `${effectiveCategory} en Salento, Quindío 2026 | Salento a la Mano`).replace('{cat}', effectiveCategory)
      }
      return 'Salento a la Mano | Guía turística oficial de Salento, Quindío 2026'
    } catch (e) {
      return 'Salento a la Mano | Guía turística oficial de Salento, Quindío 2026'
    }
  }, [selectedPlace, selectedCategoryPage, language])

  const helmetDescription = useMemo(() => {
    try {
      if (selectedPlace) {
        const desc = (selectedPlace.description || '').slice(0, 140)
        const extras = [selectedPlace.contact?.phone, selectedPlace.contact?.whatsapp ? t('meta.whatsappAvailable', 'WhatsApp disponible') : null, selectedPlace.priceRange].filter(Boolean).join(' · ')
        return t('meta.placeDesc', `${desc || selectedPlace.name} en Salento, Quindío. ${extras}. Reserva directa, sin intermediarios.`).replace('{name}', selectedPlace.name).replace('{desc}', desc || selectedPlace.name).replace('{extras}', extras)
      }
      const effectiveCategory = selectedCategoryPage
      if (effectiveCategory && effectiveCategory !== 'Todo') {
        return t('meta.categoryDesc', `Encuentra y reserva los mejores ${effectiveCategory.toLowerCase()} en Salento, Quindío 2026. Aliados locales verificados, contacto directo, Valle del Cocora, tours de café, cabalgatas y jeeps Willys.`).replace('{cat}', effectiveCategory.toLowerCase())
      }
      return translationService.translate('meta.homeDesc', 'Mapa turístico interactivo de Salento, Quindío. Alojamientos, gastronomía, experiencias y comercio local verificados.')
    } catch (e) {
      return 'Mapa turístico interactivo de Salento, Quindío. Alojamientos, gastronomía, experiencias y comercio local verificados.'
    }
  }, [selectedPlace, selectedCategoryPage, language])

  const helmetCanonical = useMemo(() => {
    const base = 'https://www.salentoalamano.com'
    const cleanPath = (p: string) => p.split('?')[0].split('#')[0]
    const currentPath = typeof window !== 'undefined' ? cleanPath(window.location.pathname) : '/'
    if (currentPath.startsWith('/paginas-pautantes/') || currentPath.startsWith('/pautantes/')) {
      if (currentPath.endsWith('.html')) return `${base}${currentPath}`
      if (currentPath.endsWith('/')) return `${base}${currentPath}`
      return `${base}${currentPath}/`
    }
    if (selectedPlace) {
      const slug = selectedPlace.name?.toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim()
      return `${base}/paginas-pautantes/${slug}/`
    }
    if (selectedCategoryPage && selectedCategoryPage !== 'Todo') {
      const catSlug = selectedCategoryPage.toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim()
      return `${base}/categorias/${catSlug}.html`
    }
    if (currentPath === '/' || currentPath === '' || currentPath === '/index.html') return `${base}/`
    if (currentPath.endsWith('/')) return `${base}${currentPath}`
    if (currentPath.endsWith('.html')) return `${base}${currentPath}`
    return `${base}${currentPath.replace(/\/$/, '')}/`
  }, [selectedPlace, selectedCategoryPage])

  const dynamicSchema = useMemo(() => {
    if (selectedPlace) {
      return schemaService.generatePlaceSchema(selectedPlace, language)
    }
    if (selectedCategoryPage && selectedCategoryPage !== 'Todo') {
      return schemaService.generateCategorySchema(selectedCategoryPage, places)
    }
    return null
  }, [selectedPlace, selectedCategoryPage, language, places])

  const ogImage = useMemo(() => {
    if (selectedPlace && selectedPlace.photos && selectedPlace.photos.length > 0) {
      return selectedPlace.photos[0]
    }
    if (selectedCategoryPage) {
      const categoryImages: Record<string, string> = {
        'Alojamientos': '/imagenes-salento/1326163558.webp',
        'Restaurantes': '/imagenes-salento/trucha%20y%20patacon.webp',
        'Cafés': '/imagenes-salento/destinos-75.webp',
        'Coffee Tours': '/pautas/coffee-tour-finca-cafetera-don-elias/imagenes/724493520_18074799854670095_3547519742275705982_n.webp',
        'Atractivos Turísticos': '/imagenes-salento/valle-cocora-palmas-2.webp',
      }
      return categoryImages[selectedCategoryPage] || '/imagenes-salento/destinos-75.webp'
    }
    return 'https://www.salentoalamano.com/imagenes-salento/destinos-75.webp'
  }, [selectedPlace, selectedCategoryPage])

  const handleProviderSelect = useCallback((providerId: number) => {
    const provider = places.find(p => p.id === providerId)
    if (provider) {
      setSelectedPlace(provider)
    }
  }, [places])

  const t = (key: string, fallback?: string) => translationService.translate(key, fallback)
  const rich = (text: string) => ({ __html: text.replace(/\n/g, '<br/>') })

  const handleProviderAction = useCallback((providerId: number, action: 'reserve' | 'order' | 'contact') => {
    const provider = places.find(p => p.id === providerId)
    if (!provider) return
    if (!isValidWhatsAppCO(provider?.contact?.whatsapp)) {
      console.warn(`[App][whatsapp] número inválido para ${provider.name}:`, provider.contact?.whatsapp)
    }

    switch (action) {
      case 'reserve':
        if (provider.contact?.whatsapp) {
          const message = t('wa.reserve', `¡Hola! Quiero hacer una reserva en ${provider.name}. ¿Qué disponibilidad tienen?`).replace('{name}', provider.name)
          window.open(`https://wa.me/${provider.contact.whatsapp}?text=${encodeURIComponent(message)}`, '_blank')
        }
        break
      case 'order':
        if (provider.contact?.whatsapp) {
          const message = t('wa.order', `¡Hola! Quiero hacer un pedido con ${provider.name}. ¿Qué tienen disponible?`).replace('{name}', provider.name)
          window.open(`https://wa.me/${provider.contact.whatsapp}?text=${encodeURIComponent(message)}`, '_blank')
        }
        break
      case 'contact':
        if (provider.contact?.whatsapp) {
          const message = t('wa.contact', `¡Hola! Me interesan sus servicios. ¿Pueden proporcionar más información?`)
          window.open(`https://wa.me/${provider.contact.whatsapp}?text=${encodeURIComponent(message)}`, '_blank')
        }
        break
    }
  }, [places, t])

  const handleDirectOrder = useCallback((category: string, hotelInfo?: { name: string; room: string }) => {
    const deliveryCategories = ['restaurantes', 'supermercados']

    if (deliveryCategories.includes(category) && !hotelInfo) {
      setPendingOrderCategory(category)
      setShowHotelModal(true)
      return
    }

    const categoryMessages = {
      'restaurantes': t('wa.restaurantes', `¡Hola! Quiero hacer un pedido de comida a mi hotel. Hotel: ${hotelInfo?.name || 'No especificado'}, Habitación: ${hotelInfo?.room || 'No especificada'}. ¿Qué tienen disponible?`).replace('{hotel}', hotelInfo?.name || 'No especificado').replace('{room}', hotelInfo?.room || 'No especificada'),
      'supermercados': t('wa.supermercados', `¡Hola! Necesito que me lleven víveres/tiendas a mi hotel. Hotel: ${hotelInfo?.name || 'No especificado'}, Habitación: ${hotelInfo?.room || 'No especificada'}. ¿Qué pueden llevarme?`).replace('{hotel}', hotelInfo?.name || 'No especificado').replace('{room}', hotelInfo?.room || 'No especificada'),
      'transporte': t('wa.transporte', `¡Hola! Necesito transporte. ¿Dónde están ubicados y cuáles son sus tarifas?`),
      'caballos': t('wa.caballos', `¡Hola! Me interesa hacer cabalgatas en el Valle del Cocora. ¿Qué opciones tienen y cuáles son los precios?`),
      'guias': t('wa.guias', `¡Hola! Necesito un guía turístico para Salento. ¿Qué tours ofrecen?`),
      'operadoras': t('wa.operadoras', `¡Hola! Me interesa hacer actividades turísticas en Salento. ¿Qué paquetes tienen?`)
    }

    const message = categoryMessages[category as keyof typeof categoryMessages] || categoryMessages['restaurantes']

    const categoryPlaces = places.filter(p => p.type.toLowerCase().includes(category.toLowerCase()))
    const contactPlace = categoryPlaces[0]

    if (contactPlace?.contact?.whatsapp) {
      if (!isValidWhatsAppCO(contactPlace.contact.whatsapp)) {
        console.warn(`[App][whatsapp] número inválido para ${contactPlace.name}:`, contactPlace.contact.whatsapp)
      }
      const whatsappUrl = `https://wa.me/${contactPlace.contact.whatsapp}?text=${encodeURIComponent(message)}`
      window.open(whatsappUrl, '_blank')
    } else {
      alert(t('wa.noContact'))
    }
  }, [places, t])

  const handleHotelInfoSubmit = useCallback((hotelInfo: { name: string; room: string; phone?: string }) => {
    if (pendingOrderCategory) {
      handleDirectOrder(pendingOrderCategory, hotelInfo)
      setPendingOrderCategory(null)
    }
    setShowHotelModal(false)
  }, [pendingOrderCategory, handleDirectOrder])

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      setDataError(false)

      let loadedPlaces: Place[] = []
      let loadedMarkers: MapMarker[] = []
      let loadedHotels: HotelType[] = []
      let weatherData: any = null
      let eventsData: any[] = []

      try {
        ;[loadedPlaces, loadedMarkers, loadedHotels, weatherData, eventsData] = await Promise.all([
          dataService.getPlaces(),
          dataService.getMapMarkers(),
          dataService.getHotels(),
          Promise.resolve().then(() => getHomeWeather()).catch(() => null),
          Promise.resolve().then(() => [] as any[])
        ])
      } catch (e) { console.warn('[App] data fetch partial fail:', e) }

      startTransition(() => {
        if (loadedPlaces?.length) setPlaces(loadedPlaces)
        if (loadedMarkers?.length) setMapMarkers(loadedMarkers)
        if (loadedHotels?.length) setHotels(loadedHotels)
        if (weatherData) setWeather(weatherData)
        if (eventsData?.length) setTodayEvents(eventsData)
        setDataError(!loadedPlaces?.length)
      })

      const saveOffline = () => {
        void (async () => {
          try {
            await offlineStorage.initialize()
            if (loadedPlaces?.length) await offlineStorage.savePlaces(loadedPlaces)
            if (loadedHotels?.length) await offlineStorage.saveHotels(loadedHotels)
          } catch (e) { console.warn('[App] offline save skip:', e) }
        })()
      }
      if (typeof requestIdleCallback === 'function') requestIdleCallback(saveOffline, { timeout: 8000 })
      else setTimeout(saveOffline, 4000)

      try {
        if (weatherData) notificationsService.generateWeatherAlert(weatherData)
        ;(eventsData || []).forEach((event: any) => notificationsService.generateEventAlert(event))
      } catch (e) { console.warn('[App] notifications skip:', e) }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    initializeAllServicesSafely()
    loadData()

    try {
      const hash = window.location.hash.replace('#', '')
      if (hash && (hash.startsWith('estado-') || hash.startsWith('hoteles-') || hash.startsWith('valle-') || hash.startsWith('turismo-') || hash.startsWith('transporte-'))) {
        setShowLandingPage(hash)
      }
    } catch (e) { console.warn('[App] URL parse skip:', e) }

    let cleanupConnectionListener: (() => void) | null = null
    try {
      cleanupConnectionListener = offlineStorage.onConnectionChange((online) => {
        setIsOffline(!online)
        if (online) {
          console.log('Connection restored, syncing data...')
          loadData().then(() => {
            dataService.getMapMarkers().then(markers => {
              setMapMarkers(markers)
            }).catch(() => {})
          }).catch(() => {})
        }
      })
    } catch (e) { console.warn('[App] connection listener skip:', e) }

    return () => {
      try { if (cleanupConnectionListener) cleanupConnectionListener() } catch (e) { console.warn('[App] conn cleanup skip:', e) }
      try { cleanupAllServicesSafely() } catch (e) { console.warn('[App] services cleanup skip:', e) }
    }
  }, [loadData])

  const filteredPlaces = useMemo(() => {
    const normalizedSearch = search.toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    const matchesQuick = (place: Place) =>
      quickFilter === 'all'
        || (quickFilter === 'whatsapp' && Boolean(place.contact?.whatsapp))
        || (quickFilter === 'pautante' && Boolean(place.isPautante))
    const matchesCategory = (place: Place) =>
      activeCategory === 'Todo'
        || place.type === activeCategory
        || matchesKeywords(place, CATEGORY_KEYWORDS[activeCategory] || [])
    const matchesSearch = (place: Place) => placeMatchesSearch(place, normalizedSearch)

    const filtered = places.filter((place) => matchesCategory(place) && matchesSearch(place) && matchesQuick(place))
    const result = filtered.length === 0 && normalizedSearch && activeCategory !== 'Todo'
      ? places.filter((place) => matchesSearch(place) && matchesQuick(place))
      : filtered
    if (nearMe) {
      const origin = userLocation ?? SALENTO_PLAZA
      const distance = (place: Place) => place.location
        ? haversineM(origin.lat, origin.lng, place.location.lat, place.location.lng)
        : Number.POSITIVE_INFINITY
      return result.sort((a, b) => distance(a) - distance(b))
    }
    return result.sort((a, b) => placePriority(b) - placePriority(a))
  }, [activeCategory, search, places, quickFilter, nearMe, userLocation])

  useEffect(() => {
    setDirectoryLimit(12)
  }, [activeCategory, search, quickFilter, nearMe])

  useEffect(() => {
    let disposed = false
    const id = window.setInterval(() => {
      if (!navigator.onLine) return
      getHomeWeather(language)
        .then((next) => { if (!disposed && next) setWeather(next) })
        .catch(() => {})
    }, 10 * 60 * 1000)
    return () => { disposed = true; window.clearInterval(id) }
  }, [language])

  const internationalMarketsPreview = useMemo(() => {
    return internationalSEOService.getInternationalMarkets().slice(0, 8)
  }, [])

  const hoyDateLabel = useMemo(() => {
    try {
      return new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Bogota' })
    } catch {
      return new Date().toISOString().slice(0, 10)
    }
  }, [])

  const weatherForChat = useMemo(() => (
    weather ? { ...weather, recommendation: weatherCodeLabel(weather.code, language) } : weather
  ), [weather, language])

  const lastUpdateLabel = useMemo(() => {
    const raw = weather?.updatedAt
    if (!raw) return ''
    try {
      const date = new Date(raw)
      if (Number.isNaN(date.getTime())) return ''
      return date.toLocaleString(language === 'en-gb' ? 'en-GB' : language, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
    } catch {
      return ''
    }
  }, [weather, language])

  const svcCount = (type: string): number | string =>
    places.length === 0 ? (dataError ? '—' : '…') : places.filter(p => p.type === type).length

  const hoyStats = useMemo(() => {
    const emptyVal: number | string | null = places.length === 0 ? (dataError ? '—' : '…') : null
    const cnt = (type: string) => emptyVal ?? places.filter(p => p.type === type).length
    return [
      { icon: '☕', label: t('hoy.statCoffee', 'coffee tours'), value: cnt('Coffee Tours') },
      { icon: '🌿', label: t('hoy.statAttractions', 'atractivos'), value: cnt('Atractivos Turísticos') },
      { icon: '🍽️', label: t('hoy.statFood', 'lugares para comer'), value: emptyVal ?? (places.filter(p => ['Restaurantes', 'Restaurante Bar', 'Cafés'].includes(p.type)).length) },
      { icon: '🏨', label: t('hoy.statStay', 'alojamientos'), value: cnt('Alojamientos') },
    ]
  }, [places, dataError, t])

  const featuredPautantes = useMemo(() => {
    const wanted = ['CocoraTrek', 'Cabalgatas Cocora Magic', 'Moto Aventura 110', 'Finca Don Eduardo Coffee Tour', 'Fonda Boquía', 'Reserva Natural Cascadas de Santa Rita', 'El Recuerdo Coffee Tour']
    const withPautasAssets = places.filter(p => p.isPautante && (p.photos || []).some(src => String(src).startsWith('/pautas/')))
    const byName = withPautasAssets.filter(p => wanted.includes(p.name))
    const byNameRest = withPautasAssets.filter(p => !wanted.includes(p.name))
    const order = [...byName, ...byNameRest]
    const rest = places.filter(p => p.isPautante && !withPautasAssets.includes(p))
    const HOME_PAUTANTES_LIMIT = 8
    return [...order, ...rest].slice(0, HOME_PAUTANTES_LIMIT)
  }, [places])

  const todayPlans = useMemo(() => {
    const pick = (types: string[], n: number) =>
      places
        .filter(p => types.includes(p.type))
        .slice()
        .sort((a, b) => (b.isPautante ? 1 : 0) - (a.isPautante ? 1 : 0))
        .slice(0, n)

    return [
      {
        id: 'manana',
        icon: '☕',
        title: t('hoy.morningTitle', 'Mañana activa'),
        desc: t('hoy.morningDesc', 'Coffee tours y miradores con buena luz.'),
        items: pick(['Coffee Tours', 'Atractivos Turísticos'], 3),
        href: '/categorias/coffee-tours.html',
        cta: t('hoy.morningCta', 'Ver coffee tours'),
      },
      {
        id: 'tarde',
        icon: '🌿',
        title: t('hoy.afternoonTitle', 'Tarde de naturaleza'),
        desc: t('hoy.afternoonDesc', 'Senderos, cascadas y experiencias guiadas.'),
        items: pick(['Atractivos Turísticos', 'Camping'], 3),
        href: '/categorias/atractivos-turisticos.html',
        cta: t('hoy.afternoonCta', 'Explorar atractivos'),
      },
      {
        id: 'noche',
        icon: '🍽️',
        title: t('hoy.eveningTitle', 'Cierre sabroso'),
        desc: t('hoy.eveningDesc', 'Restaurantes, cafés y bars de la Calle Real.'),
        items: pick(['Restaurantes', 'Restaurante Bar', 'Cafés'], 3),
        href: '/categorias/restaurantes.html',
        cta: t('hoy.eveningCta', 'Dónde comer hoy'),
      },
    ]
  }, [places, t])

  const visibleMarkers = useMemo(() => mapMarkers.filter((marker) => activeCategory === 'Todo' || marker.type === categoryToMapType(activeCategory)), [activeCategory, mapMarkers])

  const mapSectionRef = useRef<HTMLDivElement>(null)
  const [mapReady, setMapReady] = useState(false)
  useEffect(() => {
    const element = mapSectionRef.current
    if (!element || mapReady) return
    if (typeof IntersectionObserver === 'undefined') {
      setMapReady(true)
      return
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setMapReady(true)
        observer.disconnect()
      }
    }, { rootMargin: '400px 0px' })
    observer.observe(element)
    return () => observer.disconnect()
  }, [mapReady])

  const categoryPagePlaces = useMemo(() => {
    if (!selectedCategoryPage || selectedCategoryPage === 'Todo') {
      return places
    }

    const result = places.filter((place) => matchesKeywords(place, CATEGORY_KEYWORDS[selectedCategoryPage] || []))
    return result.sort((a, b) => placePriority(b) - placePriority(a))
  }, [places, selectedCategoryPage])

  const handleLanguageChange = useCallback((newLanguage: Language) => {
    setLanguage(newLanguage)
    translationService.setLanguage(newLanguage as any)
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href)
      if (newLanguage === 'es') url.searchParams.delete('lang')
      else url.searchParams.set('lang', newLanguage)
      window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`)
    }
    ga4Service.trackLanguageChange(newLanguage, language)
  }, [language])

  const scrollToSection = useCallback((id: string) => {
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else if (id) {
      window.location.hash = id
    }
    setMobileNav(false)
  }, [])

  const searchService = useCallback((term: string) => {
    setActiveCategory('Todo')
    setSelectedCategoryPage(null)
    setSelectedPlace(null)
    setSearch(term)
    setQuickFilter('all')
    setTimeout(() => scrollToSection('pedidos'), 0)
    ga4Service.trackSearch(term, 0, 'all')
  }, [scrollToSection])

  const applyHeroFilter = useCallback((category: Category, term: string, filter: 'all' | 'whatsapp' | 'pautante' = 'all') => {
    setActiveCategory(category)
    setSelectedCategoryPage(null)
    setSelectedPlace(null)
    setSearch(term)
    setQuickFilter(filter)
    setTimeout(() => scrollToSection('pedidos'), 0)
    ga4Service.trackCategoryFilter(category)
  }, [scrollToSection])

  const handleCategoryChange = useCallback((category: Category) => {
    setActiveCategory(category)
    ga4Service.trackCategoryFilter(category)
  }, [])

  function scrollToHome() {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setMobileNav(false)
    setSelectedCategoryPage(null)
  }

  function goToCategory(category: Category) {
    const categoryPaths: Partial<Record<Category, string>> = {
      Alojamientos: 'alojamientos',
      Restaurantes: 'restaurantes',
      'Restaurante Bar': 'restaurante-bar',
      Cafés: 'cafes',
      Artesanías: 'artesanias',
      Tiendas: 'tiendas',
      'Coffee Tours': 'coffee-tours',
      Eventos: 'eventos',
      'Atractivos Turísticos': 'atractivos-turisticos',
      Servicios: 'servicios',
      Camping: 'camping'
    }
    const categoryPath = categoryPaths[category]
    if (categoryPath) {
      window.location.assign(`/categorias/${categoryPath}.html`)
      return
    }
    setActiveCategory(category)
    setSelectedCategoryPage(category)
    setSelectedPlace(null)
    setMobileNav(false)
  }

  function scrollToBottom() {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })
  }

  function toggleNearMe() {
    if (!nearMe && !userLocation) requestUserLocation()
    setNearMe(!nearMe)
  }

  useEffect(() => {
    const hero = document.getElementById('inicio')
    hero?.classList.toggle('home-hero--christmas', isChristmas)
    document.getElementById('root')?.classList.toggle('is-notfound', notFound)
  }, [isChristmas, notFound])

  useEffect(() => {
    const eyebrow = document.getElementById('hero-eyebrow')
    if (eyebrow) eyebrow.textContent = isChristmas
      ? `✦ ${t('christmas.eyebrow', 'Temporada navideña')} · Salento, Quindío ✦`
      : t('hero.eyebrow', 'Guía digital · Salento, Quindío')
    const h1 = document.getElementById('home-hero-title')
    if (h1) {
      const raw = t('hero.title', 'Turismo en Salento\nen un solo lugar.')
      const [line1, line2] = raw.split('\n')
      h1.replaceChildren(line1)
      if (line2) {
        h1.appendChild(document.createElement('br'))
        const tpl = document.createElement('template')
        tpl.innerHTML = line2.trim()
        const em = document.createElement('em')
        em.append(...tpl.content.childNodes)
        h1.appendChild(em)
      }
    }
    const lead = document.getElementById('hero-lead')
    if (lead) lead.textContent = t('hero.lead', 'Mapa, directorio local y WhatsApp directo con negocios verificados. Sin comisiones, sin intermediarios.')
  }, [language, isChristmas, currency, i18nTick])

  const topSlot = document.getElementById('top-slot')
  const heroSlot = document.getElementById('hero-app')

  return (
    <>
      <a href="#main-content" className="skip-link" aria-label="Saltar al contenido principal">
        Saltar al contenido principal
      </a>

      {notFound && <NotFound />}
      {!notFound && topSlot && createPortal(<>
      <Helmet>
        <title>{helmetTitle}</title>
        <meta name="description" content={helmetDescription} />
        <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />
        <link rel="canonical" href={helmetCanonical} />
        <meta property="og:title" content={helmetTitle} />
        <meta property="og:description" content={helmetDescription} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={helmetCanonical} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:alt" content={selectedPlace?.name || 'Salento a la Mano - Mapa turístico de Salento, Quindío'} />
        <meta property="og:site_name" content="Salento a la Mano" />
        <meta property="og:locale" content={currentLocale} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={helmetTitle} />
        <meta name="twitter:description" content={helmetDescription} />
        <meta name="twitter:image" content={ogImage} />
        <meta name="twitter:image:alt" content={selectedPlace?.name || 'Salento a la Mano - Mapa turístico de Salento, Quindío'} />
        {helmetCanonical === 'https://www.salentoalamano.com/' && (<>
          <link rel="alternate" hrefLang="es-CO" href="https://www.salentoalamano.com/" />
          <link rel="alternate" hrefLang="en" href="https://www.salentoalamano.com/en/" />
          <link rel="alternate" hrefLang="de" href="https://www.salentoalamano.com/de/" />
          <link rel="alternate" hrefLang="fr" href="https://www.salentoalamano.com/fr/" />
          <link rel="alternate" hrefLang="pt-BR" href="https://www.salentoalamano.com/pt/" />
          <link rel="alternate" hrefLang="it" href="https://www.salentoalamano.com/it/" />
            <link rel="alternate" hrefLang="zh-CN" href="https://www.salentoalamano.com/zh/" />
            <link rel="alternate" hrefLang="ru" href="https://www.salentoalamano.com/ru/" />
            <link rel="alternate" hrefLang="x-default" href="https://www.salentoalamano.com/" />
        </>)}
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          "name": helmetTitle,
          "description": helmetDescription,
          "url": helmetCanonical,
          "inLanguage": language,
          "isPartOf": { "@type": "WebSite", "name": "Salento a la Mano", "url": "https://www.salentoalamano.com/" }
        })}</script>
        {dynamicSchema && (
          <script type="application/ld+json">
            {schemaService.schemaToString(dynamicSchema)}
          </script>
        )}
      </Helmet>
      {isChristmas && (
        <div className="christmas-alert" role="status">
          <a href="/agenda-eventos-salento.html">
            {t('christmas.bannerText', '🎄 Navidad en Salento: horarios especiales, menús navideños y ferias')}
            <span className="christmas-alert-cta">{t('christmas.viewAgenda', 'Ver agenda →')}</span>
          </a>
        </div>
      )}
      <header className="mobile-header site-header">
        <div className="identity-header">
          <div className="brand-mobile">
            <a className="brand-logo-link" href="/" aria-label={t('aria.home', 'Volver al inicio')}>
              <img src="/logo_salento2026-256.webp" srcSet="/logo_salento2026-160.webp 160w, /logo_salento2026-256.webp 256w, /logo_salento2026-400.webp 400w" sizes="(max-width: 820px) 84px, 140px" alt={t('header.imgAlt', 'Salento a la Mano - Mapa turístico digital de Salento, Quindío')} className="mobile-logo" width={140} height={140} />
            </a>
            <div className="brand-text">
              <h1>{t('header.title', 'Salento a la Mano 🇨🇴 - Guía Turística Oficial de Salento, Quindío 2026')}</h1>
              <p className="subtitle">{t('header.subtitle', 'Descubre hoteles abiertos, restaurantes auténticos, coffee tours, Valle del Cocora, palmas de cera y experiencias únicas con el mapa turístico digital más completo de Salento, Quindío. Tu guía oficial para turismo responsable y directo con locales.')}</p>
              <p className="no-intermediaries">{t('header.noIntermediaries', 'Información oficial actualizada 2026: Hoteles operativos, vías libres, Valle del Cocora accesible 100%, coffee tours funcionando, senderismo disponible. Turismo seguro y verificado por Salento a la Mano.')}</p>
            </div>
          </div>
          <div className="location-indicator">
            <MapPin size={16} />
            <span>📍 {t('header.location', 'Estás en Salento')}</span>
            <span className="connection-status">{t('header.connection', 'Conexión activa con aliados oficiales')}</span>
          </div>
        </div>
        <div className="header-actions-mobile">
          <button className="icon-button notifications-trigger" aria-label={t('aria.notifications', 'Notificaciones')} onClick={() => setShowNotifications(!showNotifications)}>
            <Bell size={18} />
            <span className="button-label">{t('btn.notifications', 'Notificaciones')}</span>
            {notificationsService.getUnreadCount() > 0 && (
              <span className="notification-badge">{notificationsService.getUnreadCount()}</span>
            )}
          </button>
          <button className="icon-button support-trigger" aria-label={t('aria.support', 'Centro de Soporte')} onClick={() => setShowSupport(true)}>
            <LifeBuoy size={18} />
            <span className="button-label">{t('btn.support', 'Soporte')}</span>
          </button>
          <button className="icon-button qr-share-trigger" aria-label={t('aria.shareQR', 'Compartir QR')} onClick={() => setShowQRShare(true)}>
            <Share2 size={18} />
            <span className="button-label">{t('btn.shareQR', 'Compartir QR')}</span>
          </button>
          <button className="cart-button" onClick={() => scrollToSection('pedidos')}>
            <Bike size={16} />
            <span>{t('btn.delivery', 'Pedir domicilio')}</span>
          </button>
          <button className="header-home-button" onClick={scrollToHome} aria-label={t('aria.home', 'Volver al inicio')}>
            <Home size={18} />
          </button>
          <button className="icon-button mobile-menu" aria-label={t('aria.menu', 'Abrir menú')} onClick={() => setMobileNav(!mobileNav)}><Menu size={20} /></button>
          <div className="locale-tools-mobile">
            <select aria-label={t('aria.changeLanguage', 'Cambiar idioma')} value={language} onChange={(event) => handleLanguageChange(event.target.value as Language)}>
              <option value={LanguageConst.es}>ES</option>
              <option value={LanguageConst.en}>EN</option>
              <option value={LanguageConst.fr}>FR</option>
              <option value={LanguageConst.de}>DE</option>
              <option value={LanguageConst.pt}>PT</option>
              <option value={LanguageConst.it}>IT</option>
              <option value={LanguageConst.zh}>中文</option>
              <option value={LanguageConst.ja}>日本語</option>
              <option value={LanguageConst.ko}>한국어</option>
              <option value={LanguageConst.th}>ไทย</option>
              <option value={LanguageConst.vi}>Tiếng Việt</option>
              <option value={LanguageConst.id}>Indonesia</option>
              <option value={LanguageConst.ms}>Melayu</option>
              <option value={LanguageConst.ru}>Русский</option>
              <option value={LanguageConst['en-gb']}>EN-GB</option>
            </select>
            <select aria-label={t('aria.changeCurrency', 'Cambiar moneda')} value={currency} onChange={(event) => setCurrency(event.target.value as Currency)}><option value="COP">COP</option><option value="USD">USD</option><option value="EUR">EUR</option></select>
          </div>
        </div>

        {mobileNav && (
          <nav className="mobile-nav-panel" aria-label={t('aria.mobileNav', 'Navegación móvil')}>
            <button onClick={() => scrollToSection('inicio')}>{t('nav.home', 'Inicio')}</button>
            <button onClick={() => scrollToSection('servicios')}>{t('nav.services', 'Servicios')}</button>
            <button onClick={() => goToCategory('Alojamientos')}>{t('nav.lodging', 'Alojamientos')}</button>
            <button onClick={() => scrollToSection('pedidos')}>{t('nav.directory', 'Directorio')}</button>
            <button onClick={() => scrollToSection('cafe-premium')}>{t('nav.coffeePremium', 'Café premium')}</button>
            <button onClick={() => scrollToSection('mapa')}>{t('nav.map', 'Mapa')}</button>
            <button onClick={() => scrollToSection('itinerarios')}>{t('itineraries.eyebrow', 'Rutas sugeridas')}</button>
            <button onClick={() => scrollToSection('pautas')}>{t('nav.ads', 'Publicidad')}</button>
            <button onClick={() => scrollToSection('guia-offline')}>{t('nav.guideOffline', 'Guía offline')}</button>
            <button onClick={() => searchService('cabalgata')}>{t('nav.horseback', 'Cabalgatas')}</button>
            <button onClick={() => searchService('willys')}>{t('nav.willys', 'Willys')}</button>
            <button onClick={() => searchService('jeep')}>{t('nav.ruralTransport', 'Transporte rural')}</button>
            <button onClick={() => searchService('moto')}>{t('nav.motoRental', 'Alquiler de motos')}</button>
            <button onClick={() => searchService('cocora')}>{t('nav.cocora', 'Valle del Cocora')}</button>
          </nav>
        )}
      </header>

      <nav className="tourist-nav sticky-nav" aria-label={t('aria.touristNav', 'Navegación para turistas')}>
        <button type="button" className="tn-item tn-eat" onClick={() => goToCategory('Restaurantes')}><Utensils size={16} aria-hidden="true" /><span>{t('nav.eat', 'Comer')}</span></button>
        <button type="button" className="tn-item tn-stay" onClick={() => goToCategory('Alojamientos')}><Hotel size={16} aria-hidden="true" /><span>{t('nav.lodging', 'Alojamientos')}</span></button>
        <button type="button" className="tn-item tn-see" onClick={() => goToCategory('Atractivos Turísticos')}><Mountain size={16} aria-hidden="true" /><span>{t('nav.see', 'Ver')}</span></button>
        <a className="tn-item tn-map" href="#mapa"><MapPin size={16} aria-hidden="true" /><span>{t('nav.map', 'Mapa')}</span></a>
        <a className="tn-item tn-guide" href="#guia-salento"><Compass size={16} aria-hidden="true" /><span>{t('nav.guide', 'Guía de viaje')}</span></a>
        <a className="tn-item tn-coffee" href="#cafe-premium"><Coffee size={16} aria-hidden="true" /><span>{t('nav.coffeePremium', 'Café premium')}</span></a>
        <button type="button" className="tn-item tn-book" onClick={() => goToCategory('Alojamientos')}><Star size={16} aria-hidden="true" /><span>{t('nav.book', 'Reservar')}</span></button>
      </nav>

      {isChristmas && <ChristmasSnow />}

      <div className="international-presence-banner" aria-label={t('intl.aria', 'Mercados internacionales')}>
        <div className="presence-copy">
          <span className="presence-tag">{t('intl.tag', 'Marketing global')}</span>
          <strong>{t('intl.title', 'Salento llega a más mercados')}</strong>
        </div>
        <div className="presence-flags-viewport" aria-label={t('intl.flagsAria', 'Banderas de mercados internacionales')}>
          <div className="presence-flags-track">
            {[0, 1].map((copy) => (
              <div className="presence-flags-group" key={copy} aria-hidden={copy === 1 ? 'true' : undefined}>
                {internationalMarketsPreview.map((market, index) => (
                  <div key={`${market.country}-${index}`} className="flag-pill" title={`${market.country} · ${market.language}`} aria-label={market.country}>
                    <img
                      className="flag-emoji"
                      src={`https://flagcdn.com/w40/${getCountryFlag(market.country)}.png`}
                      alt={market.country}
                      width={40}
                      height={28}
                    />
                  </div>
                ))}
                <span className="presence-more" aria-label={copy === 0 ? t('intl.moreAria', 'Más mercados internacionales') : undefined}>
                  +{Math.max(0, internationalSEOService.getInternationalMarkets().length - internationalMarketsPreview.length)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

        <section className="services-strip" aria-label={t('svcStrip.aria', 'Servicios disponibles en Salento')}>
          <p className="services-strip-label">{t('svcStrip.label', 'Servicios')}</p>
          <div className="services-strip-items" role="group">
            <a href="/servicios/pedidos-domicilio.html"><span>🛵</span> {t('svcStrip.delivery', 'Domicilios')}</a>
            <a href="/categorias/salento-nocturna.html"><span>🌙</span> {t('svcStrip.night', 'Nocturna')}</a>
            <a href="/servicios/transporte-salento.html"><span>🚐</span> {t('svcStrip.transport', 'Transporte')}</a>
            <a href="/servicios/reservas-hoteles.html"><span>🛏️</span> {t('svcStrip.booking', 'Reservas')}</a>
            <button type="button" onClick={() => scrollToSection('cafe-premium')}><span>☕</span> {t('svcStrip.coffee', 'Café premium')}</button>
            <button type="button" onClick={() => scrollToSection('pedidos')}><span>🏪</span> {t('svcStrip.directory', 'Directorio')}</button>
            <button type="button" onClick={() => scrollToSection('mapa')}><span>🗺️</span> {t('svcStrip.map', 'Mapa + AR')}</button>
            <button type="button" onClick={() => setDonChuchoLocalOpen(true)}><span>🤖</span> {t('svcStrip.assistant', 'Asistente')}</button>
          </div>
        </section>
        </>, topSlot)}
        {!notFound && heroSlot && createPortal(<>
            <Suspense fallback={<div style={{ minHeight: '40px' }} aria-hidden="true" />}>
              <SocialProofTicker />
            </Suspense>

            <div className="ar-promo-banner">
              <div className="ar-promo-content">
                <span className="ar-promo-badge">{t('ar.badge', '🎯 NUEVO')}</span>
                <h2>{t('ar.title', 'Realidad Aumentada en Salento')}</h2>
                <p>{t('ar.subtitle', 'Apunta tu celular y descubre lugares turísticos en tiempo real con brújula inteligente')}</p>
              </div>
              <a className="ar-promo-button" href="#mapa">
                {t('ar.cta', 'Probar AR ahora')}
              </a>
            </div>

            <form className="home-hero-search search-box" onSubmit={(e) => { e.preventDefault(); searchService(search) }} role="search">
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('hero.searchPlaceholder', '¿Qué buscas hoy? café, trucha, artesanía…')}
                aria-label={t('hero.searchAria', 'Buscar lugares en Salento')}
              />
              <button type="submit" aria-label={t('hero.searchBtn', 'Buscar')}><ArrowRight size={16} /></button>
            </form>
            {weather && (
              <div className={`home-hero-weather ${weather.color}`}>
                <span className="home-hero-weather-row">
                  <span className="home-hero-weather-emoji" aria-hidden="true">{weather.icon}</span>
                  <strong>Salento</strong> {formatTemp(weather.salento.temperature)}
                  {weather.salento.code != null && <small>· {weatherCodeLabel(weather.salento.code, language)}</small>}
                  {weather.salento.rainProb != null && <small>· 💧 {weather.salento.rainProb}%</small>}
                </span>
                <span className="home-hero-weather-row">
                  <span className="home-hero-weather-emoji" aria-hidden="true">{weather.valleCocora.icon}</span>
                  <strong>Valle del Cocora</strong> {formatTemp(weather.valleCocora.temperature)}
                  {weather.valleCocora.code != null && <small>· {weatherCodeLabel(weather.valleCocora.code, language)}</small>}
                  {weather.valleCocora.rainProb != null && <small>· 💧 {weather.valleCocora.rainProb}%</small>}
                </span>
              </div>
            )}
            <div className="home-hero-chips" role="group" aria-label={t('hero.chipsAria', 'Filtros rápidos')}>
              <button type="button" className={quickFilter === 'all' && activeCategory === 'Todo' && !search ? 'is-active' : ''} onClick={() => applyHeroFilter('Todo', '', 'all')}>{t('hero.chipAll', 'Todo')}</button>
              <button type="button" className={quickFilter === 'whatsapp' ? 'is-active' : ''} onClick={() => applyHeroFilter('Todo', '', 'whatsapp')}>💬 {t('hero.chipWhats', 'Con WhatsApp')}</button>
              <button type="button" onClick={() => applyHeroFilter('Todo', 'café', 'all')}>{t('hero.chipCoffee', 'Café')}</button>
              <button type="button" onClick={() => applyHeroFilter('Todo', 'cocora', 'all')}>{t('hero.chipCocora', 'Valle del Cocora')}</button>
              <button type="button" onClick={() => applyHeroFilter('Restaurantes', '', 'all')}>{t('hero.chipEat', 'Comer')}</button>
              <button type="button" onClick={() => applyHeroFilter('Alojamientos', '', 'all')}>{t('hero.chipStay', 'Dormir')}</button>
            </div>
            <div className="home-hero-actions">
              <a href="#pedidos" className="dark-button">{t('hero.ctaExplore', 'Explorar directorio')} <ArrowRight size={16} /></a>
              <a href="#mapa" className="outline-button">{t('hero.ctaMap', 'Ver mapa')}</a>
              <button type="button" className="outline-button" onClick={() => setShowSalento360(true)}>360° {t('hero.cta360', 'Conoce Salento en 360°')}</button>
            </div>
            <div className="home-hero-services" role="group" aria-label={t('hero.servicesAria', 'Servicios rápidos')}>
              <a href="/servicios/pedidos-domicilio.html">🛵 {t('hero.svcDelivery', 'Solicitar domicilios')}</a>
              <a href="/servicios/transporte-salento.html">🚐 {t('hero.svcTransport', 'Necesitas transporte')}</a>
              <a href="/servicios/reservas-hoteles.html">🛏️ {t('hero.svcBooking', 'Realiza tus reservas')}</a>
            </div>
        </>, heroSlot)}

        {!notFound && (<>
        {isChristmas && <ChristmasBanner onExploreMap={() => scrollToSection('mapa')} />}

      <main id="main-content" aria-busy={loading}>
        {selectedCategoryPage === 'Eventos' ? (
          <section className="category-page-shell" id="category-page" aria-labelledby="events-title">
            <div className="category-page-header">
              <div>
                <p className="eyebrow">{t('events.agenda', 'Agenda Cultural')}</p>
                <h2 id="events-title">{t('events.title', 'Eventos en Salento')}</h2>
              </div>
              <button className="text-button" onClick={() => setSelectedCategoryPage(null)}>{t('events.back', 'Volver al directorio')}</button>
            </div>

            <div className="category-page-summary">
              <span>{todayEvents.length} {t('events.count', 'eventos programados')}</span>
              <strong>{t('events.upcoming', 'Próximos eventos')}</strong>
            </div>

            <div className="place-grid category-page-grid">
              {todayEvents.map((event) => (
                <div key={event.id} className="place-card event-card">
                  <div className="place-image">
                    <div className="place-badge">{event.category === 'food' ? '🍽️' : event.category === 'music' ? '🎵' : event.category === 'culture' ? '🎭' : event.category === 'community' ? '👥' : '🌿'}</div>
                    <div className="image-pattern"></div>
                  </div>
                  <div className="place-info">
                    <h3>{event.title}</h3>
                    <p className="place-description">{event.description}</p>
                    <div className="place-details">
                      <span className="place-meta">📅 {event.date.toLocaleDateString('es-CO', { weekday: 'long', month: 'short', day: 'numeric' })}</span>
                      <span className="place-meta">⏰ {event.time}</span>
                      <span className="place-meta">📍 {event.location}</span>
                      <span className="place-meta">💰 {event.price}</span>
                    </div>
                    <div className="place-highlights">
                      {event.highlights.map((highlight: string, idx: number) => (
                        <span key={idx} className="highlight-tag">{highlight}</span>
                      ))}
                    </div>
                    <div className="place-actions">
                      <span className="organizer-info">🏢 {event.organizer}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : selectedCategoryPage ? (
          <section className="category-page-shell" id="category-page">
            <div className="category-page-header">
              <div>
                <p className="eyebrow">{t('category.label', 'Categoría')}</p>
                <h2>{selectedCategoryPage}</h2>
              </div>
              <button className="text-button" onClick={() => setSelectedCategoryPage(null)}>{t('category.back', 'Volver al directorio')}</button>
            </div>

            <div className="category-page-summary">
              <span>{categoryPagePlaces.length} {t('category.available', 'lugares disponibles')}</span>
              <strong>{selectedCategoryPage}</strong>
            </div>

            <div className="place-grid category-page-grid">
              {categoryPagePlaces.map((place) => (
                <PlaceCard
                  key={place.id}
                  place={adaptPlaceForCompatibility(place)}
                  currency={currency}
                  userLocation={userLocation}
                  onOpen={() => window.location.assign(placePageHref(place))}
                  onReviews={() => { setShowReviews(String(place.id)); setSelectedPlaceForReviews({ id: String(place.id), name: place.name, type: place.type }) }}
                />
              ))}
            </div>

            {categoryPagePlaces.length === 0 && (
              <div className="empty-state">{t('category.empty', 'Todavía no hay servicios disponibles en esta categoría. Prueba otra opción del mapa.')}</div>
            )}
          </section>
        ) : selectedPlace ? <PlaceDetail place={selectedPlace} currency={currency} onBack={() => setSelectedPlace(null)} t={t} onReserveHorseback={() => setShowHorsebackRiding(true)} hotels={hotels} userLocation={userLocation} allPlaces={places} /> : (
          <>
        {dataError && places.length === 0 && (
          <div className="empty-state" role="alert" style={{ margin: '16px auto', maxWidth: '560px' }}>
            <p>{t('data.error', 'No pudimos cargar el directorio. Revisa tu conexión e inténtalo de nuevo.')}</p>
            <button type="button" className="load-more-button" onClick={() => loadData()}>{t('data.retry', 'Reintentar')}</button>
          </div>
        )}
        {visitorAttribution.tracked && !visitorBannerDismissed && (
          <div className="visitor-banner" role="status">
            <span>🎯 {isEnglish ? 'Welcome, visitor' : 'Bienvenido, visitante'}{visitorAttribution.content ? ` · ${visitorAttribution.content.replace(/_/g, ' ')}` : ''}</span>
            <button type="button" onClick={() => scrollToSection('mapa')}>{isEnglish ? 'Open map + AR' : 'Abrir mapa + AR'}</button>
            <button type="button" className="visitor-banner-close" aria-label="Cerrar" onClick={() => setVisitorBannerDismissed(true)}>✕</button>
          </div>
        )}
        <LazyMount minHeight={1200} watchId="pedidos">
        <section className="quick-section" id="pedidos">
          <div className="section-heading"><div><p className="eyebrow">{t('nearby')}</p><h2>{t('directory.heading', 'Directorio local')}</h2></div><button className="text-button" onClick={() => { setActiveCategory('Todo'); setSearch(''); setQuickFilter('all'); scrollToSection('pedidos') }}>Ver todo <ArrowRight size={16} /></button></div>
          <div className="directory-search search-box">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('hero.searchPlaceholder', '¿Qué buscas hoy? café, trucha, artesanía…')}
              aria-label={t('hero.searchAria', 'Buscar lugares en Salento')}
            />
            {search && (
              <button type="button" className="directory-search-clear" onClick={() => setSearch('')} aria-label={t('hero.clearSearch', 'Limpiar búsqueda')}><X size={15} /></button>
            )}
          </div>
          <div className="directory-quick-chips" role="group">
            <button type="button" className={quickFilter === 'all' ? 'is-active' : ''} onClick={() => setQuickFilter('all')}>{t('hero.chipAll', 'Todo')}</button>
            <button type="button" className={quickFilter === 'whatsapp' ? 'is-active' : ''} onClick={() => setQuickFilter('whatsapp')}>💬 {t('hero.chipWhats', 'Con WhatsApp')}</button>
            <button type="button" className={quickFilter === 'pautante' ? 'is-active' : ''} onClick={() => setQuickFilter('pautante')}>✓ {t('hero.chipVerified', 'Verificados')}</button>
            <button type="button" className={nearMe ? 'is-active' : ''} aria-pressed={nearMe} onClick={toggleNearMe}>📍 {t('map.myLocation', 'Usar mi ubicación')}</button>
          </div>
          <div className="category-row">
            {(['Todo', 'Alojamientos', 'Restaurantes', 'Restaurante Bar', 'Cafés', 'Coffee Tours', 'Artesanías', 'Tiendas', 'Eventos', 'Atractivos Turísticos', 'Servicios', 'Camping'] as Category[]).map((category) => (
              <button key={category} className={activeCategory === category ? 'category active' : 'category'} onClick={() => handleCategoryChange(category)}>
                {category === 'Todo' && <Sparkles size={17} />}{category === 'Alojamientos' && <Hotel size={17} />}{category === 'Restaurantes' && <Utensils size={17} />}{category === 'Restaurante Bar' && <MessageSquare size={17} />}{category === 'Cafés' && <Coffee size={17} />}{category === 'Coffee Tours' && <Coffee size={17} />}{category === 'Artesanías' && <ShoppingBasket size={17} />}{category === 'Tiendas' && <Store size={17} />}{category === 'Eventos' && <Bell size={17} />}{category === 'Atractivos Turísticos' && <Mountain size={17} />}{category === 'Servicios' && <Bike size={17} />}{category === 'Camping' && <Flame size={17} />}
                {t(`categories.${category}`, category)}
              </button>
            ))}
          </div>
          <div className="directory-intro"><span><MapPin size={16} /> {t('directory.title', 'Directorio local')}</span><small>{places.length} {t('directory.places', 'lugares para descubrir')}</small></div>
          <div className="place-grid">
            {filteredPlaces.slice(0, directoryLimit).map((place) => <PlaceCard key={place.id} place={adaptPlaceForCompatibility(place)} currency={currency} userLocation={userLocation} onOpen={() => window.location.assign(placePageHref(place))} onReviews={() => { setShowReviews(String(place.id)); setSelectedPlaceForReviews({ id: String(place.id), name: place.name, type: place.type }) }} />)}
            {filteredPlaces.length === 0 && (
              <div className="empty-state">
                {places.length === 0 && dataError
                  ? <>{t('data.error', 'No pudimos cargar el directorio. Revisa tu conexión e inténtalo de nuevo.')} <button type="button" className="load-more-button" onClick={() => loadData()}>{t('data.retry', 'Reintentar')}</button></>
                  : t('directory.empty', 'No encontramos ese plan todavía. Prueba con “café”, “artesanía” o “trucha”.')}
              </div>
            )}
          </div>
          {filteredPlaces.length > directoryLimit && (
            <div className="directory-load-more">
              <button type="button" className="load-more-button" onClick={() => setDirectoryLimit((limit) => limit + 12)}>
                {t('directory.loadMore', 'Ver más lugares ({n} restantes)').replace('{n}', String(filteredPlaces.length - directoryLimit))} <ArrowRight size={16} />
              </button>
              <button type="button" className="load-more-button ghost" onClick={() => setDirectoryLimit(filteredPlaces.length)}>
                {t('directory.viewAllPlaces', 'Ver los {n} lugares').replace('{n}', String(filteredPlaces.length))}
              </button>
            </div>
          )}
        </section>
        </LazyMount>

        <LazyMount minHeight={220}>
        <section className="chucho-home" aria-label={t('donChucho.homeAria', 'Don Chucho, tu asistente')}>
          <div className="chucho-home-media">
            <img src="/avatar-don-chucho-banner.webp" srcSet="/avatar-don-chucho-banner-400.webp 400w, /avatar-don-chucho-banner.webp 679w" sizes="(max-width: 800px) 220px, 380px" alt="Don Chucho" width={679} height={388} className="chucho-home-img" loading="lazy" />
            <span className="chucho-home-status">{t('donChucho.homeStatus', 'Responde en tu idioma · 14 idiomas')}</span>
            <div className="chucho-home-demo" aria-hidden="true">
              <div className="chucho-demo-row chucho-demo-user">{t('donChucho.demoQ', '¿Dónde comer trucha?')}</div>
              <div className="chucho-demo-row chucho-demo-bot">{t('donChucho.demoA', 'En La Casona del centro, o en Fonda Boquía junto al río. ¿Te paso el WhatsApp?')}</div>
              <div className="chucho-demo-row chucho-demo-typing"><span></span><span></span><span></span></div>
            </div>
          </div>
          <div className="chucho-home-copy">
            <p className="eyebrow">{t('donChucho.homeEyebrow', 'Asistente local')}</p>
            <h2>{t('donChucho.homeTitle', 'Don Chucho')}<span className="chucho-ai-badge">{t('donChucho.aiBadge', 'IA')}</span></h2>
            <p className="chucho-home-lead">{t('donChucho.homeLead', 'Todas las respuestas que necesitas de Salento, en un solo lugar, a la mano y en tu idioma: comida, cafés, alojamientos, tours, rutas, transporte, clima y consejos.')}</p>
            <form className="chucho-home-chat" onSubmit={(e) => { e.preventDefault(); setChuchoInitialQuestion(chuchoHomeQuery.trim()); setShowDonChuchoAI(true); setChuchoHomeQuery('') }}>
              <input
                value={chuchoHomeQuery}
                onChange={(e) => setChuchoHomeQuery(e.target.value)}
                placeholder={t('donChucho.homePlaceholder', 'Pregúntale lo que sea: trucha, hoteles, Cocora, jeeps…')}
                aria-label={t('donChucho.homePlaceholder', 'Pregúntale lo que sea: trucha, hoteles, Cocora, jeeps…')}
              />
              <button type="submit" className="dark-button">{t('donChucho.homeAsk', 'Preguntar')} <ArrowRight size={15} aria-hidden="true" /></button>
            </form>
            <ul className="chucho-home-topics">
              <li>🍽️ {t('donChucho.topicFood', 'Comida y cafés')}</li>
              <li>🛏️ {t('donChucho.topicStay', 'Alojamientos')}</li>
              <li>🌴 {t('donChucho.topicCocora', 'Cocora y rutas')}</li>
              <li>🚌 {t('donChucho.topicTransport', 'Transporte')}</li>
              <li>🌦️ {t('donChucho.topicWeather', 'Clima')}</li>
              <li>🚨 {t('donChucho.topicEmergency', 'Emergencias')}</li>
            </ul>
            <div className="chucho-home-actions">
              <button type="button" className="text-button" onClick={() => setShowDonChuchoAI(true)}>{t('donChucho.homeCta', 'Abrir Don Chucho')}</button>
              <small>{t('donChucho.homeNote', 'Sin intermediarios ni comisiones · También funciona sin conexión')}</small>
            </div>
          </div>
        </section>
        </LazyMount>

        <LazyMount minHeight={600} watchId="pedidos-directos">
        <section className="direct-orders-banner" id="pedidos-directos" aria-labelledby="direct-orders-title">
          <div className="direct-orders-copy">
            <p className="eyebrow">{t('orders.eyebrow', 'Compra local, directo')}</p>
            <h2 id="direct-orders-title">{t('orders.title', 'Pide, reserva y solicita servicios desde aquí.')}</h2>
            <p>{t('orders.desc', 'Encuentra negocios de Salento, arma tu pedido o reserva y contacta directamente al comerciante por WhatsApp, sin intermediarios ni comisiones por venta.')}</p>
            <div className="direct-orders-actions">
              <button className="dark-button" onClick={() => scrollToSection('pedidos')}><ShoppingBag size={17} /> {t('orders.explore', 'Explorar pedidos')}</button>
              <button className="outline-button" onClick={() => setShowProviderModal(true)}><MessageCircle size={17} /> {t('orders.find', 'Buscar un servicio')}</button>
            </div>
            <small className="cta-microcopy">{t('banner.microcopy')}</small>
            <div className="trust-strip" aria-label={t('trust.aria')}>
              <div className="trust-item"><span className="trust-icon"><Shield size={16} /></span><div><strong>{t('trust.t1t')}</strong><small>{t('trust.t1s')}</small></div></div>
              <div className="trust-item"><span className="trust-icon"><Zap size={16} /></span><div><strong>{t('trust.t2t')}</strong><small>{t('trust.t2s')}</small></div></div>
              <div className="trust-item"><span className="trust-icon"><Star size={16} /></span><div><strong>{t('trust.t3t')}</strong><small>{t('trust.t3s')}</small></div></div>
              <div className="trust-item"><span className="trust-icon"><MessageCircle size={16} /></span><div><strong>{t('trust.t4t')}</strong><small>{t('trust.t4s')}</small></div></div>
            </div>
            <p className="money-promise"><Heart size={13} /> {t('money.promise')}</p>
          </div>
          <div className="direct-orders-points" aria-label={t('orders.aria', 'Beneficios del servicio directo')}>
            <div><span className="direct-orders-icon"><ShoppingBag size={18} /></span><strong>{t('orders.pedidos', 'Pedidos')}</strong><small>{t('orders.pedidosDesc', 'Comida y productos')}</small></div>
            <div><span className="direct-orders-icon"><Clock3 size={18} /></span><strong>{t('orders.reservas', 'Reservas')}</strong><small>{t('orders.reservasDesc', 'Experiencias y hospedaje')}</small></div>
            <div><span className="direct-orders-icon"><Bike size={18} /></span><strong>{t('orders.domicilios', 'Domicilios')}</strong><small>{t('orders.domiciliosDesc', 'Cabecera y alrededores')}</small></div>
          </div>
        </section>
        </LazyMount>

        <LazyMount minHeight={200}>
          <Suspense fallback={<LoadingFallback />}>
            <FeatureCards />
          </Suspense>
        </LazyMount>

        <section className="map-section" id="mapa">
          <div className="map-copy"><p className="eyebrow">{t('map.eyebrow', 'Orienta tu paseo')}</p><h2>{t('map')}</h2><p>{t('map.desc', 'Descubre rutas a pie, lugares favoritos y recomendaciones de quienes hacen de Salento su casa.')}</p>

          <div className="map-actions">
            <button className="dark-button" onClick={() => window.location.assign('/mapa-interactivo-salento.html')}><span>{t('map.open', 'Abrir mapa de Salento')}</span> <ArrowRight size={17} /></button>
            <button className="ar-toggle-button" onClick={toggleARMode} aria-pressed={arMapMode}>
              {arMapMode ? t('ar.active', '🗺️ AR activo') : t('ar.activate', '🎯 Activar AR')}
            </button>
          </div>

          <div className="map-legend"><span><i className="legend-dot coral" />{t('map.favorites', 'Favoritos locales')}</span><span><i className="legend-dot green" />{t('map.discover', 'Para descubrir')}</span></div></div>

          <a href="/servicios/realidad-aumentada.html" className="map-section-banner">
            <img src="/banners/banner-realidad-aumentada.webp" srcSet="/banners/banner-realidad-aumentada-400.webp 400w, /banners/banner-realidad-aumentada-800.webp 800w, /banners/banner-realidad-aumentada.webp 1424w" sizes="(max-width: 900px) 92vw, 640px" alt="Realidad Aumentada" width={1424} height={752} loading="lazy" />
            <div className="map-section-banner-content">
              <h3>{t('ar.bannerTitle', '🎯 Prueba la Realidad Aumentada')}</h3>
              <p>{t('ar.bannerDesc', 'Apunta tu celular y descubre lugares turísticos en tiempo real')}</p>
            </div>
          </a>

          {mapReady ? (
            <Suspense fallback={<div className="map-visual map-placeholder" aria-hidden="true">{t('map.loading', 'Cargando mapa…')}</div>}>
              <HomeMap
                markers={visibleMarkers}
                places={places}
                labels={{
                  viewMenu: t('map.viewMenu', 'Ver menú'),
                  viewReserve: t('map.viewReserve', 'Reservar ya'),
                  viewInfo: t('map.viewInfo', 'Ver información')
                }}
                ariaLabel={t('map.visualAria', 'Mapa interactivo de Salento con lugares destacados')}
                onSelectPlace={(place) => {
                  setSelectedPlace(place)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              />
            </Suspense>
          ) : (
            <div className="map-visual map-placeholder" ref={mapSectionRef} aria-hidden="true">
              <span>{t('map.loading', 'Cargando mapa…')}</span>
            </div>
          )}
          {arMapMode && (
            <Suspense fallback={<LoadingFallback />}>
              <ARCameraView
                places={places}
                userLocation={userLocation}
                locationError={locationError}
                onRequestLocation={requestUserLocation}
                onClose={() => {
                  setARMapMode(false)
                  setUserLocation(null)
                }}
                onPlaceSelect={(place) => {
                  setSelectedPlace(place)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              />
            </Suspense>
          )}
        </section>

        <section className="wsa-nomination" id="wsa-nominacion" aria-labelledby="wsa-nomination-title">
          <div className="wsa-nomination-inner">
            <div className="wsa-nomination-media">
              <picture>
                <source
                  type="image/webp"
                  srcSet="/logos/wsa-national-nominee-2026-400.webp 400w, /logos/wsa-national-nominee-2026-600.webp 600w, /logos/wsa-national-nominee-2026-800.webp 800w, /logos/wsa-national-nominee-2026.webp 1200w"
                  sizes="(max-width: 720px) 90vw, 420px"
                />
                <img
                  src="/logos/wsa-national-nominee-2026.png"
                  alt={t('wsa.imgAlt', 'Logotipo oficial de Candidato Nacional WSA 2026 de Salento a la Mano')}
                  width={1200}
                  height={666}
                  loading="lazy"
                  decoding="async"
                />
              </picture>
              <p className="wsa-nomination-badge-label">{t('wsa.badgeLabel', 'Candidato Nacional WSA 2026 · Colombia')}</p>
            </div>
            <div className="wsa-nomination-body">
              <p className="eyebrow">{t('wsa.eyebrow', 'Orgullo local · WSA 2026')}</p>
              <h2 id="wsa-nomination-title">{t('wsa.title', 'Candidato Nacional de los World Summit Awards 2026')}</h2>
              <p>{t('wsa.desc', 'Salento a la Mano fue seleccionado como Candidato Nacional de los WSA 2026 por su Experto Nacional y representa a Colombia en la categoría Negocios y Comercio, el certamen de innovación digital más importante del mundo.')}</p>
              <p className="wsa-nomination-note">{t('wsa.note', 'Tecnología hecha en el Quindío para el mundo.')}</p>
              <p className="wsa-nomination-more">
                <a href="/wsa-world-summit-awards-nominacion-salento.html">
                  {t('wsa.learnMore', 'Qué es el WSA y por qué importa')} →
                </a>
              </p>
            </div>
          </div>
        </section>

        <LazyMount minHeight={320}>
          <Suspense fallback={<LoadingFallback />}>
            <HomeBanners />
          </Suspense>

          <Suspense fallback={<LoadingFallback />}>
            <FeaturedHomeMenus places={places} currency={currency} />
          </Suspense>
        </LazyMount>

        <LazyMount minHeight={900} watchId="hoy-salento">
        <section className="hoy-salento" id="hoy-salento" aria-labelledby="hoy-salento-title">
          <div className="hoy-salento-inner">
            <header className="hoy-salento-header">
              <div>
                <p className="eyebrow">{t('hoy.eyebrow', 'Plan del día · Salento, Quindío')}</p>
                <h2 id="hoy-salento-title">{t('today', 'Hoy en Salento')}</h2>
                <p className="hoy-date">{hoyDateLabel}</p>
                <p className="hoy-subtitle">
                  {weather?.temp != null
                    ? `🌤️ ${Math.round(weather.temp)}°C · ${weatherCodeLabel(weather.code, language)}${weather.rainProb != null && weather.rainProb >= 30 ? ` · 💧 ${weather.rainProb}%` : ''}`
                    : t('hoy.weatherTip', 'Llega temprano al Valle, lleva chaqueta ligera y confirma jeeps en la plaza.')}
                </p>
              </div>
              <div className="hoy-actions">
                <a className="dark-button" href="/agenda-eventos-salento.html">{t('events.viewAgenda', 'Ver agenda completa')} <ArrowRight size={16} /></a>
                <button className="outline-button" onClick={() => scrollToSection('pedidos')}>{t('hoy.exploreDirectory', 'Explorar directorio')}</button>
                <button className="outline-button" onClick={() => setShowBusinessDashboard(true)}>{t('hoy.impactDashboard', 'Impacto de la plataforma')} <BarChart3 size={14} /></button>
              </div>
            </header>

            <div className="hoy-stats" aria-label={t('hoy.statsAria', 'Resumen de lugares disponibles hoy')}>
              {hoyStats.map((s) => (
                <div key={s.label} className="hoy-stat">
                  <span className="hoy-stat-icon" aria-hidden="true">{s.icon}</span>
                  <strong>{s.value}</strong>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>

            <div className="hoy-plans">
              {todayPlans.map((plan) => (
                <article key={plan.id} className={`hoy-plan hoy-plan-${plan.id}`}>
                  <div className="hoy-plan-top">
                    <span className="hoy-plan-emoji" aria-hidden="true">{plan.icon}</span>
                    <div>
                      <h3>{plan.title}</h3>
                      <p>{plan.desc}</p>
                    </div>
                  </div>
                  <ul className="hoy-plan-list">
                    {plan.items.map((item) => (
                      <li key={item.id}>
                    <span className="hoy-plan-name">{item.name}</span>
                    <small>{t(`categories.${item.type}`, item.type)}</small>
                      </li>
                    ))}
                    {plan.items.length === 0 && <li className="hoy-plan-empty">{t('hoy.emptyPlan', 'Pronto sumaremos más planes aquí.')}</li>}
                  </ul>
                  <a className="hoy-plan-link" href={plan.href}>{plan.cta} <ArrowRight size={14} /></a>
                </article>
              ))}
            </div>
          </div>
        </section>
        </LazyMount>

        <LazyMount minHeight={560} watchId="itinerarios">
          <Suspense fallback={<LoadingFallback />}>
            <Itineraries places={places} origin={userLocation} onAskChucho={() => setShowDonChuchoAI(true)} />
          </Suspense>
        </LazyMount>

        <LazyMount minHeight={700} watchId="servicios">
        <section className="mobile-dashboard" id="servicios">
          <div className="services-grid">
            <button className="service-card accommodation" style={{ backgroundImage: `url(${rotateServiceImage(serviceCardImageSets.accommodation, serviceTick + 0)})` }} onClick={() => goToCategory('Alojamientos')}>
              <div className="service-icon">🏨</div>
              <div className="service-content">
                <h3>{t('services.accommodation', 'Alojamientos')}</h3>
                <p>{t('services.accommodationDesc', 'Hoteles y hostales')}</p>
              </div>
              <div className="service-info">
                <span className="provider-count">{svcCount('Alojamientos')} {t('services.accommodationCount', 'alojamientos')}</span>
                <ChevronRight size={16} />
              </div>
            </button>

            <button className="service-card gastronomy" style={{ backgroundImage: `url(${rotateServiceImage(serviceCardImageSets.gastronomy, serviceTick + 1)})` }} onClick={() => goToCategory('Restaurantes')}>
              <div className="service-icon">🍽️</div>
              <div className="service-content">
                <h3>{t('services.gastronomy', 'Gastronomía')}</h3>
                <p>{t('services.gastronomyDesc', 'Restaurantes y cafés')}</p>
              </div>
              <div className="service-info">
                <span className="provider-count">{svcCount('Restaurantes')} {t('services.gastronomyCount', 'restaurantes')}</span>
                <ChevronRight size={16} />
              </div>
            </button>

            <button className="service-card coffee-tour" style={{ backgroundImage: `url(${rotateServiceImage(serviceCardImageSets.coffeeTour, serviceTick + 10)})` }} onClick={() => goToCategory('Coffee Tours')}>
              <div className="service-badge">☕ {t('services.coffeeTourBadge', 'ESPECIAL')}</div>
              <div className="service-icon">☕</div>
              <div className="service-content">
                <h3>{t('services.coffeeTour', 'Coffee Tour')}</h3>
                <p>{t('services.coffeeTourDesc', 'Fincas y tours de café')}</p>
              </div>
              <div className="service-info">
                <span className="provider-count">{svcCount('Coffee Tours')} {t('services.coffeeTourCount', 'coffee tours')}</span>
                <ChevronRight size={16} />
              </div>
            </button>

            <button className="service-card restaurant-bar" style={{ backgroundImage: `url(${rotateServiceImage(serviceCardImageSets.restaurantBar, serviceTick + 2)})` }} onClick={() => goToCategory('Restaurante Bar')}>
              <div className="service-icon">🍸</div>
              <div className="service-content">
                <h3>{t('services.restaurantBar', 'Restaurante Bar')}</h3>
                <p>{t('services.restaurantBarDesc', 'Café-bar y coctelería')}</p>
              </div>
              <div className="service-info">
                <span className="provider-count">{svcCount('Restaurante Bar')} {t('services.restaurantBarCount', 'restaurantes bar')}</span>
                <ChevronRight size={16} />
              </div>
            </button>

            <button className="service-card events" style={{ backgroundImage: `url(${rotateServiceImage(serviceCardImageSets.events, serviceTick + 3)})` }} onClick={() => goToCategory('Eventos')}>
              <div className="service-icon">🎉</div>
              <div className="service-content">
                <h3>{t('services.events', 'Eventos')}</h3>
                <p>{t('services.eventsDesc', 'Salones y celebraciones')}</p>
              </div>
              <div className="service-info">
                <span className="provider-count">{svcCount('Eventos')} {t('services.eventsCount', 'eventos')}</span>
                <ChevronRight size={16} />
              </div>
            </button>

            <button className="service-card horseback-riding featured" style={{ backgroundImage: `url(${rotateServiceImage(serviceCardImageSets.horseback, serviceTick + 4)})` }} onClick={() => goToCategory('Atractivos Turísticos')}>
              <div className="service-badge">⭐ {t('services.featured', 'ESPECIAL')}</div>
              <div className="service-icon">🐎</div>
              <div className="service-content">
                <h3>{t('services.horseback', 'Cabalgatas')}</h3>
                <p>{t('services.horsebackDesc', 'Valle del Cocora')}</p>
              </div>
              <div className="service-info">
                <span className="provider-count">{places.length === 0 ? (dataError ? '—' : '…') : places.filter(p => /cabalg/i.test(p.name)).length} {t('services.horsebackCount', 'experiencias')}</span>
                <ChevronRight size={16} />
              </div>
            </button>

            <button className="service-card guides" style={{ backgroundImage: `url(${rotateServiceImage(serviceCardImageSets.guides, serviceTick + 5)})` }} onClick={() => goToCategory('Atractivos Turísticos')}>
              <div className="service-icon">🧭</div>
              <div className="service-content">
                <h3>{t('services.attractions', 'Atractivos Turísticos')}</h3>
                <p>{t('services.attractionsDesc', 'Naturaleza y miradores')}</p>
              </div>
              <div className="service-info">
                <span className="provider-count">{svcCount('Atractivos Turísticos')} {t('services.attractionsCount', 'atractivos')}</span>
                <ChevronRight size={16} />
              </div>
            </button>

            <button className="service-card artisan" style={{ backgroundImage: `url(${rotateServiceImage(serviceCardImageSets.artisan, serviceTick + 6)})` }} onClick={() => goToCategory('Artesanías')}>
              <div className="service-icon">🎨</div>
              <div className="service-content">
                <h3>{t('services.crafts', 'Artesanías')}</h3>
                <p>{t('services.craftsDesc', 'Productos locales')}</p>
              </div>
              <div className="service-info">
                <span className="provider-count">{svcCount('Artesanías')} {t('services.craftsCount', 'artesanías')}</span>
                <ChevronRight size={16} />
              </div>
            </button>

            <button className="service-card commerce" style={{ backgroundImage: `url(${rotateServiceImage(serviceCardImageSets.commerce, serviceTick + 7)})` }} onClick={() => goToCategory('Tiendas')}>
              <div className="service-icon">🛒</div>
              <div className="service-content">
                <h3>{t('services.shops', 'Tiendas')}</h3>
                <p>{t('services.shopsDesc', 'Comercios locales')}</p>
              </div>
              <div className="service-info">
                <span className="provider-count">{svcCount('Tiendas')} {t('services.shopsCount', 'tiendas')}</span>
                <ChevronRight size={16} />
              </div>
            </button>

            <button className="service-card transport" style={{ backgroundImage: `url(${rotateServiceImage(serviceCardImageSets.transport, serviceTick + 8)})` }} onClick={() => goToCategory('Servicios')}>
              <div className="service-icon">🚖</div>
              <div className="service-content">
                <h3>{t('services.transport', 'Transporte')}</h3>
                <p>{t('services.transportDesc', 'Jeeps y movilidad')}</p>
              </div>
              <div className="service-info">
                <span className="provider-count">{svcCount('Servicios')} {t('services.transportCount', 'servicios')}</span>
                <ChevronRight size={16} />
              </div>
            </button>

            <button className="service-card camping" style={{ backgroundImage: `url(${rotateServiceImage(serviceCardImageSets.camping, serviceTick + 9)})` }} onClick={() => goToCategory('Camping')}>
              <div className="service-icon">⛺</div>
              <div className="service-content">
                <h3>{t('services.camping', 'Camping')}</h3>
                <p>{t('services.campingDesc', 'Al aire libre y glamping')}</p>
              </div>
              <div className="service-info">
                <span className="provider-count">{svcCount('Camping')} {t('services.campingCount', 'campings')}</span>
                <ChevronRight size={16} />
              </div>
            </button>
          </div>
        </section>
        </LazyMount>

        {todayEvents.length > 0 && (
          <LazyMount minHeight={420}>
          <section className="events-showcase" id="eventos-showcase">
            <div className="events-showcase-inner">
              <div className="events-showcase-header">
                <div>
                  <p className="eyebrow">{t('events.whatToDo', 'Qué hacer en Salento')}</p>
                  <h2>{t('events.showcaseTitle', 'Eventos en Salento')}</h2>
                  <p className="events-showcase-subtitle">{todayEvents.length} {t('events.upcomingCount', 'eventos próximos')} · {t('events.dateRange', 'Septiembre - Diciembre 2026')}</p>
                </div>
                <a className="dark-button" href="/agenda-eventos-salento.html">{t('events.viewAgenda', 'Ver agenda completa')} <ArrowRight size={17} /></a>
              </div>
              <div className="events-showcase-grid">
                {todayEvents.slice(0, 4).map((event) => (
                  <div key={event.id} className="events-showcase-card">
                    <div className={`events-showcase-emoji ${event.category}`}>
                      {event.category === 'food' ? '🍽️' : event.category === 'music' ? '🎵' : event.category === 'culture' ? '🎭' : event.category === 'crafts' ? '🧶' : event.category === 'nature' ? '🌿' : '👥'}
                    </div>
                    <div className="events-showcase-card-body">
                      <span className={`events-showcase-tag ${event.category}`}>
                        {event.category === 'food' ? t('eventCat.food', 'Gastronomía') : event.category === 'music' ? t('eventCat.music', 'Música') : event.category === 'culture' ? t('eventCat.culture', 'Cultura') : event.category === 'crafts' ? t('eventCat.crafts', 'Artesanías') : event.category === 'nature' ? t('eventCat.nature', 'Naturaleza') : t('eventCat.community', 'Comunidad')}
                      </span>
                      <h3>{event.title}</h3>
                      <p>{event.description.length > 100 ? event.description.substring(0, 100) + '...' : event.description}</p>
                      <div className="events-showcase-meta">
                        <span>📅 {event.date.toLocaleDateString('es-CO', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                        <span>⏰ {event.time}</span>
                        <span>📍 {event.location.split(',')[0]}</span>
                      </div>
                      <div className="events-showcase-highlights">
                        {event.highlights.slice(0, 2).map((h: string, i: number) => <span key={i}>{h}</span>)}
                      </div>
                    </div>
                    <div className="events-showcase-footer">
                      <span className="organizer-info">🏢 {event.organizer}</span>
                      <span className={`events-showcase-price ${event.isFree ? 'free' : ''}`}>{event.isFree ? `✓ ${t('events.free', 'Gratis')}` : event.price}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="events-showcase-cta">
                <a className="outline-button" href="/agenda-eventos-salento.html">{t('events.exploreAll', 'Explorar todos los eventos →')}</a>
              </div>
            </div>
          </section>
          </LazyMount>
        )}

          <LazyMount minHeight={140}>
          <div className="official-info-section">
            <h3>🛡️ {t('official.title', 'Información Oficial')}</h3>
            <p>{t('official.desc', 'Reportes actualizados del estado de Salento')}</p>
            <div className="official-links">
              <a
                className="official-link"
                href="/vias-salento-libres-acceso.html"
              >
                <MapPin size={16} />
                {t('official.vias', 'Estado de Vías')}
              </a>
              <a
                className="official-link"
                href="/hoteles-abiertos-salento.html"
              >
                <Hotel size={16} />
                {t('official.alojamientos', 'Alojamientos')}
              </a>
              <a
                className="official-link"
                href="/valle-cocora-accesible-100.html"
              >
                <Mountain size={16} />
                {t('official.cocora', 'Valle del Cocora')}
              </a>
              <a
                className="official-link"
                href="/seguridad-salento-emergencias.html"
              >
                <Shield size={16} />
                {t('official.security', 'Seguridad')}
              </a>
            </div>
            <p className="authority-note"><Shield size={13} /> {t('authority.note')}</p>
          </div>
          </LazyMount>

        <LazyMount minHeight={520}>
        <section className="pautantes-band" id="pautantes" aria-labelledby="pautantes-title">
          <div className="pautantes-band-inner">
            <div className="hoy-pautantes-head">
              <div>
                <p className="eyebrow">{t('hoy.pautantesEyebrow', 'Negocios locales verificados')}</p>
                <h2 id="pautantes-title">{t('hoy.pautantesTitle', 'Reserva directo con pautantes')}</h2>
              </div>
              <p className="hoy-pautantes-note">{t('hoy.pautantesNote', '✓ WhatsApp directo · Sin comisiones · Información verificada en el catálogo local')}</p>
            </div>
            <a className="pautantes-hero-banner" href="/servicios/pedidos-domicilio.html" aria-label={t('delivery.bannerAria', 'Pedidos a domicilio en Salento')}>
              <span className="pautantes-hero-banner-badge">{t('delivery.badge', 'Domicilios')}</span>
              <span className="pautantes-hero-banner-title">{t('delivery.title', 'Tu comida favorita, en tu hotel')}</span>
              <span className="pautantes-hero-banner-sub">{t('delivery.sub', 'Entrega directa a alojamientos y puntos turísticos. Sin intermediarios.')}</span>
              <span className="pautantes-hero-banner-cta">{t('delivery.cta', 'Pedir ahora →')}</span>
            </a>
            <div className="hoy-pautantes-grid">
              {featuredPautantes.map((place) => {
                const href = placePageHref(place)
                const wa = place.contact?.whatsapp
                const photo = place.photos?.[0]

                return (
                  <article key={place.id} className="hoy-pautante-card">
                    <div className={`hoy-pautante-media ${photo ? 'has-photo' : place.color || 'sage'}`}>
                      {photo && <img src={thumbSrc(photo)} alt={place.name} width={400} height={260} loading="lazy" />}
                      {!photo && <span className="hoy-pautante-icon" aria-hidden="true">{place.type === 'Alojamientos' ? '🏨' : place.type === 'Coffee Tours' ? '☕' : place.type === 'Camping' ? '⛺' : place.type === 'Restaurantes' || place.type === 'Restaurante Bar' ? '🍽️' : '📍'}</span>}
                      <span className="hoy-pautante-tag">{t(`categories.${place.type}`, place.type)}</span>
                      {place.parentBrand && <span className="hoy-pautante-parent">{place.parentBrand}</span>}
                    </div>
                    <div className="hoy-pautante-body">
                      <h3>{place.name}</h3>
                      <p>{(place.description || '').slice(0, 110)}{(place.description || '').length > 110 ? '…' : ''}</p>
                      <div className="hoy-pautante-highlights">
                        {place.rating && <span>★ {place.rating}</span>}
                        {place.priceRange && <span>{formatPriceRange(place.priceRange, currency)}</span>}
                        {place.location?.landmark && <span>{place.location.landmark.slice(0, 28)}</span>}
                      </div>
                      <div className="hoy-pautante-actions">
                        <a className="button primary" href={href} onClick={(e) => { if (!place.actionTarget?.viewUrl) { e.preventDefault(); window.location.assign(href) } }}>{t('hoy.viewPautante', placeCtaLabel(place.type))}</a>
                        {wa && (
                          <a className="button" href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" aria-label={`Contactar ${place.name} por WhatsApp`}>WhatsApp</a>
                        )}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
            <div className="directory-load-more">
              <button type="button" className="load-more-button ghost" onClick={() => { setActiveCategory('Todo'); setSearch(''); setQuickFilter('pautante'); scrollToSection('pedidos') }}>
                {t('pautantes.viewAll', 'Ver todos los negocios verificados')} <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </section>
        </LazyMount>

        <LazyMount minHeight={400} watchId="cafe-premium">
        <section className="coffee-premium-banner" id="cafe-premium" aria-labelledby="cafe-premium-title">
          <div className="coffee-premium-inner">
            <div className="coffee-premium-copy">
              <p className="eyebrow">{t('coffee.eyebrow', 'Café · venta directa')}</p>
              <h2 id="cafe-premium-title">{t('coffee.title', 'Café premium de Salento, del productor a tu casa')}</h2>
              <p>{t('coffee.desc', 'Catálogo y precios oficiales de las fincas cafeteras. Pedido directo por WhatsApp, sin intermediarios ni comisiones.')}</p>
            </div>
            <div className="coffee-premium-products" role="group" aria-label={t('coffee.productsAria', 'Cafés premium disponibles')}>
              <a className="coffee-product" href="https://wa.me/573156061113?text=Hola%2C%20quiero%20pedir%20Caf%C3%A9%20Premium%20de%20Don%20El%C3%ADas" target="_blank" rel="noreferrer">
                <img src="/pautas/coffee-tour-finca-cafetera-don-elias/imagenes/cafe-don-elias.webp" alt={t('coffee.donElias', 'Café Premium Don Elías')} loading="lazy" width={64} height={64} />
                <span className="coffee-product-info"><strong>{t('coffee.donEliasName', 'Café Premium · Don Elías')}</strong><small>{t('coffee.donEliasDesc', 'Molido o grano · fermentación láctica')}</small></span>
                <span className="coffee-product-price">{formatPrice(50000, currency)}</span>
              </a>
              <a className="coffee-product" href="https://wa.me/573134253669?text=Hola%2C%20quiero%20pedir%20café%20Salento%20250%20g%20de%20El%20Ocaso" target="_blank" rel="noreferrer">
                <img src="/pautas/coffee-tour-alojamiento-finca-hotel-el-ocaso/imagenes/494003217_1143514637789918_206663534016497371_n.webp" alt={t('coffee.ocaso', 'Café Salento 250 g El Ocaso')} loading="lazy" width={64} height={64} />
                <span className="coffee-product-info"><strong>{t('coffee.ocasoName', '250 g · El Ocaso')}</strong><small>{t('coffee.ocasoDesc', 'Tostado en finca hotel')}</small></span>
                <span className="coffee-product-price">{formatPrice(28000, currency)}</span>
              </a>
              <a className="coffee-product" href="https://wa.me/573103764672?text=Hola%2C%20quiero%20disponibilidad%20del%20café%20de%20El%20Recuerdo" target="_blank" rel="noreferrer">
                <img src="/pautas/el_recuerdo_coffee_tour/imagenes/recuerdocafetal1.webp" alt={t('coffee.recuerdo', 'Café de la finca El Recuerdo')} loading="lazy" width={64} height={64} />
                <span className="coffee-product-info"><strong>{t('coffee.recuerdoName', 'De la finca · El Recuerdo')}</strong><small>{t('coffee.recuerdoDesc', 'Grano o molido · solo en finca')}</small></span>
                <span className="coffee-product-price">{t('price.confirmShort', 'Consultar')}</span>
              </a>
            </div>
            <div className="coffee-premium-actions">
              <a className="button primary" href="/landing/cafe-premium-salento/">{t('coffee.catalog', 'Ver catálogo completo')} <ArrowRight size={15} /></a>
            </div>
          </div>
        </section>
        </LazyMount>

        <LazyMount minHeight={1400} watchId="guia-salento">
        <section className="home-content-guide" id="guia-salento" aria-labelledby="guia-salento-title">
          <div className="home-content-guide-inner">
            <header className="home-guide-cover">
              <div className="home-guide-cover-copy">
                <p className="eyebrow">{t('guide.eyebrow', 'Guía práctica de viaje')} <span>· Quindío, Colombia</span></p>
                <h2 id="guia-salento-title">{t('guide.titleA', 'Salento,')}<br />{t('guide.titleB', 'a tu manera.')}</h2>
                <p className="home-content-lead">{t('guide.lead', 'La guía local para descubrir Cocora, el café y la vida del pueblo. Planea tu visita con información directa y recomendaciones de la comunidad.')}</p>
                <a className="home-guide-cover-link" href="#como-llegar">{t('guide.plan', 'Planifica tu visita')} <span aria-hidden="true">↓</span></a>
              </div>
              <figure className="home-guide-cover-image">
                <img src="/imagenes-salento/colombia-palms.webp" alt={t('guide.imgAlt', 'Palmas de cera y paisaje del Valle del Cocora en Salento, Quindío')} loading="lazy" width="1200" height="675" />
                <figcaption>{t('guide.caption', 'Valle del Cocora · Quindío')}</figcaption>
              </figure>
            </header>
            <div className="home-guide-intro-copy">
              <p>
                {t('guide.intro', 'Cocora, el café y el ritmo del pueblo en una sola guía: cómo llegar, qué hacer y cuándo ir — con enlaces directos a operadores locales verificados y WhatsApp sin intermediarios.')}
              </p>
            </div>
            {language === 'es' && (
              <nav className="home-guide-search-links" aria-label="Búsquedas frecuentes de Salento">
                <a href="/landing/destino-salento/">Destino Salento</a>
                <a href="/landing/turismo-salento/">Turismo en Salento</a>
                <a href="/landing/hoteles-salento/">Hoteles en Salento</a>
                <a href="/landing/hostales-salento/">Hostales en Salento</a>
                <a href="/landing/restaurantes-salento/">Restaurantes en Salento</a>
                <a href="/landing/comidas-salento/">Comidas típicas</a>
                <a href="/landing/reservas-salento/">Reservas en Salento</a>
                <a href="/landing/que-hacer-salento/">Qué hacer en Salento</a>
                <a href="/landing/como-llegar-salento/">Cómo llegar a Salento</a>
                <a href="/landing/mapa-salento/">Mapa de Salento</a>
                <a href="/landing/artesanias-salento/">Artesanías en Salento</a>
                <a href="/landing/clima-salento/">Clima en Salento</a>
                <a href="/landing/itinerarios-salento/">Itinerarios en Salento</a>
                <a href="/landing/valle-de-cocora-guia/">Valle del Cocora</a>
                <a href="/landing/coffee-tour-salento-precio/">Coffee tours</a>
                <a href="/landing/mejor-trucha-salento/">Trucha en Salento</a>
                <a href="/landing/cafe-premium-salento/">Café premium</a>
                <a href="/landing/que-hacer-salento-fin-de-semana/">Fin de semana</a>
                <a href="/landing/hotel-barato-salento/">Hoteles económicos</a>
              </nav>
            )}
            <nav className="home-guide-nav" aria-label={t('guide.navAria', 'Secciones de la guía de Salento')}>
              <a href="#como-llegar"><span>01</span> {t('guide.nav1', 'Cómo llegar')}</a>
              <a href="#que-hacer"><span>02</span> {t('guide.nav2', 'Qué hacer')}</a>
              <a href="#mejor-epoca"><span>03</span> {t('guide.nav3', 'Cuándo visitar')}</a>
            </nav>

            <section className="home-guide-chapter" aria-labelledby="como-llegar">
              <h2 id="como-llegar">{t('guide.how.title', 'Cómo llegar a Salento')}</h2>
              <p className="home-guide-chapter-lead">{t('guide.how.lead', 'Sin aeropuerto propio: la puerta aérea es El Edén (Armenia), a 45–60 minutos. Estas son las rutas más usadas.')}</p>
              <div className="home-guide-cards">
                <article className="home-guide-card">
                  <span className="home-guide-card-icon" aria-hidden="true"><Plane size={20} strokeWidth={1.75} /></span>
                  <h3>El Edén (Armenia)</h3>
                  <p>{t('guide.how.eden', 'AXM, la opción más directa. Traslado privado ~$180.000 o bus desde el terminal (30–45 min).')}</p>
                  <a href="/vias-salento-libres-acceso.html">{t('guide.linkRoads', 'Estado de vías →')}</a>
                </article>
                <article className="home-guide-card">
                  <span className="home-guide-card-icon" aria-hidden="true"><Bus size={20} strokeWidth={1.75} /></span>
                  <h3>{t('guide.how.armenia', 'Desde Armenia')}</h3>
                  <p>{t('guide.how.armeniaDesc', 'Buses y combis frecuentes todo el día. Confirma el último regreso en temporada alta.')}</p>
                  <a href="/landing/hotel-barato-salento/">{t('guide.linkBudgetHotels', 'Hoteles económicos →')}</a>
                </article>
                <article className="home-guide-card">
                  <span className="home-guide-card-icon" aria-hidden="true"><Car size={20} strokeWidth={1.75} /></span>
                  <h3>Jeep Willys</h3>
                  <p>{t('guide.how.jeep', 'Salen de la Plaza de Bolívar hacia Cocora y veredas cuando llenan cupo. Tarifa popular.')}</p>
                  <a href="/paginas-pautantes/punto-de-encuentro-jeeps-willys-plaza/">{t('guide.linkMeeting', 'Punto de encuentro →')}</a>
                </article>
                <article className="home-guide-card">
                  <span className="home-guide-card-icon" aria-hidden="true"><Plane size={20} strokeWidth={1.75} /></span>
                  <h3>{t('guide.how.cities', 'Bogotá o Medellín')}</h3>
                  <p>{t('guide.how.citiesDesc', 'Vuela a Armenia (AXM) o Pereira (PEI) y sigue por tierra; o bus nocturno al Eje Cafetero.')}</p>
                  <a href="/hoteles-abiertos-salento.html">{t('guide.linkOpenHotels', 'Hoteles abiertos →')}</a>
                </article>
              </div>
              <a className="home-guide-banner" href="/servicios/transporte-salento.html" aria-label={t('guide.bannerTransportAria', 'Consulta opciones de transporte en Salento')}>
                <img src="/banners/banner-servicio-transporte.webp" alt={t('guide.bannerTransportAlt', 'Transporte en Salento: jeeps, buses y bicicletas con contacto directo')} loading="lazy" width="1440" height="900" />
              </a>
            </section>

            <section className="home-guide-chapter" aria-labelledby="que-hacer">
              <h2 id="que-hacer">{t('guide.what.title', 'Qué hacer en Salento')}</h2>
              <p className="home-guide-chapter-lead">{t('guide.what.lead', 'Dos o tres días bastan para combinar naturaleza, café, cultura y descanso.')}</p>
              <div className="home-guide-cards">
                <article className="home-guide-card">
                  <span className="home-guide-card-icon" aria-hidden="true"><Palmtree size={20} strokeWidth={1.75} /></span>
                  <h3>{t('guide.what.cocora', 'Valle del Cocora')}</h3>
                  <p>{t('guide.what.cocoraDesc', 'Sendero de 4–6 horas entre puentes y palmas de cera. Lleva calzado con agarre y impermeable ligero.')}</p>
                  <a href="/landing/valle-de-cocora-guia/">{t('guide.linkFull', 'Guía completa →')}</a>
                </article>
                <article className="home-guide-card">
                  <span className="home-guide-card-icon" aria-hidden="true"><Coffee size={20} strokeWidth={1.75} /></span>
                  <h3>{t('guide.what.coffee', 'Coffee tours')}</h3>
                  <p>{t('guide.what.coffeeDesc', 'Siembra, cosecha y cata en fincas familiares. Reserva directa sin comisiones.')}</p>
                  <a href="/paginas-pautantes/finca-don-eduardo-coffee-tour/">{t('guide.linkEduardo', 'Finca Don Eduardo →')}</a>
                </article>
                <article className="home-guide-card">
                  <span className="home-guide-card-icon" aria-hidden="true"><Church size={20} strokeWidth={1.75} /></span>
                  <h3>{t('guide.what.town', 'Pueblo y miradores')}</h3>
                  <p>{t('guide.what.townDesc', 'Calle Real, Plaza de Bolívar y el Alto de la Cruz al atardecer: menos de una hora a pie.')}</p>
                  <a href="/paginas-pautantes/mirador-alto-de-la-cruz/">{t('guide.linkCruz', 'Alto de la Cruz →')}</a>
                </article>
                <article className="home-guide-card">
                  <span className="home-guide-card-icon" aria-hidden="true"><Utensils size={20} strokeWidth={1.75} /></span>
                  <h3>{t('guide.what.food', 'Gastronomía')}</h3>
                  <p>{t('guide.what.foodDesc', 'Trucha arcoíris, patacones y café de origen. Noche tranquila con música en vivo.')}</p>
                  <a href="/landing/mejor-trucha-salento/">{t('guide.linkTrout', 'Mejor trucha →')}</a>
                </article>
              </div>
              <a className="home-guide-banner" href="/landing/valle-de-cocora-guia/" aria-label={t('guide.bannerAttractionsAria', 'Explora atractivos y opciones de reserva en Salento')}>
                <img src="/banners/banner-reservas-atractivos.webp" alt={t('guide.bannerAttractionsAlt', 'Reserva con anticipación miradores, reservas naturales y coffee tours en Salento')} loading="lazy" width="1440" height="900" />
              </a>
            </section>

            <section className="home-guide-chapter" aria-labelledby="mejor-epoca">
              <h2 id="mejor-epoca">{t('guide.when.title', 'Cuándo visitar')}</h2>
              <p className="home-guide-chapter-lead">{t('guide.when.lead', 'Todo el año se puede; cambian el clima, la gente y los senderos.')}</p>
              <div className="home-guide-cards">
                <article className="home-guide-card">
                  <span className="home-guide-card-icon" aria-hidden="true"><Sun size={20} strokeWidth={1.75} /></span>
                  <h3>{t('guide.when.dry', 'Dic – Mar')}</h3>
                  <p>{t('guide.when.dryDesc', 'Temporada seca y mañanas despejadas. Alta temporada: reserva con anticipación.')}</p>
                  <a href="/landing/hotel-barato-salento/">{t('guide.linkHotelGuide', 'Guía de hoteles →')}</a>
                </article>
                <article className="home-guide-card">
                  <span className="home-guide-card-icon" aria-hidden="true"><Users size={20} strokeWidth={1.75} /></span>
                  <h3>{t('guide.when.jul', 'Jul – Ago')}</h3>
                  <p>{t('guide.when.julDesc', 'Vacaciones colombianas: ambiente de plaza, lluvias de tarde cortas, más cupos en fincas.')}</p>
                  <a href="/valle-cocora-accesible-100.html">{t('guide.linkValley', 'Valle accesible →')}</a>
                </article>
                <article className="home-guide-card">
                  <span className="home-guide-card-icon" aria-hidden="true"><CloudRain size={20} strokeWidth={1.75} /></span>
                  <h3>{t('guide.when.green', 'Abr–May · Oct–Nov')}</h3>
                  <p>{t('guide.when.greenDesc', 'Verde intenso, cascadas con caudal y menos filas. Lleva capas y plan B.')}</p>
                  <a href="/paginas-pautantes/reserva-natural-cascadas-de-santa-rita/">{t('guide.linkFalls', 'Cascadas Santa Rita →')}</a>
                </article>
                <article className="home-guide-card">
                  <span className="home-guide-card-icon" aria-hidden="true"><PartyPopper size={20} strokeWidth={1.75} /></span>
                  <h3>{t('guide.when.fairs', 'Puentes y ferias')}</h3>
                  <p>{t('guide.when.fairsDesc', 'El centro se satura. Perfecto para ambiente; menos para senderos en solitario.')}</p>
                  <a href="/categorias/eventos.html">{t('guide.linkEvents', 'Agenda de eventos →')}</a>
                </article>
              </div>
              <a className="home-guide-banner" href="/servicios/reservas-hoteles.html" aria-label={t('guide.bannerStayAria', 'Encuentra hospedajes y reserva directamente en Salento')}>
                <img src="/banners/banner-reservas.webp" alt={t('guide.bannerStayAlt', 'Reserva hoteles y hostales de Salento directamente por WhatsApp')} loading="lazy" width="1440" height="900" />
              </a>

              <div className="home-content-cta">
                <p className="home-content-cta-eyebrow" aria-hidden="true">{t('guide.ctaEyebrow', 'Siguiente paso')}</p>
                <h3>{t('guide.ctaTitle', '¿Listo para armar tu ruta?')}</h3>
                <p>
                  {t('guide.ctaA', 'Abre el')} <a href="/mapa-interactivo-salento.html">{t('guide.ctaMap', 'mapa interactivo')}</a> {t('guide.ctaB', 'o visita las fichas de pautantes con WhatsApp directo. Para profundizar:')} <a href="/landing/valle-de-cocora-guia/">{t('guide.what.cocora', 'Valle del Cocora')}</a> {t('guide.ctaAnd', 'y')} <a href="/faq-salento-preguntas-frecuentes-turistas-informacion-oficial.html">{t('guide.ctaFaq', 'preguntas frecuentes')}</a>.
                </p>
                <div className="home-content-cta-actions">
                  <a className="home-content-cta-btn primary" href="/mapa-interactivo-salento.html">{t('guide.ctaOpenMap', 'Abrir el mapa')} <ArrowRight size={16} /></a>
                  <a className="home-content-cta-btn" href="/faq-salento-preguntas-frecuentes-turistas-informacion-oficial.html">{t('guide.ctaFaqBtn', 'Preguntas frecuentes')}</a>
                </div>
              </div>
            </section>
          </div>
        </section>
        </LazyMount>

        <LazyMount minHeight={160}>
        <section className="principles-strip"><div><MapPin size={20} /><strong>{t('principles.mapTitle', 'Mapa ligero')}</strong><span>{t('principles.mapDesc', 'Encuentra sin perderte')}</span></div><div><Bike size={20} /><strong>{t('principles.deliveryTitle', 'Entrega local')}</strong><span>{t('principles.deliveryDesc', 'Directo a tu hospedaje')}</span></div><div><MessageCircle size={20} /><strong>{t('principles.barrierTitle', 'Sin barreras')}</strong><span>{t('principles.barrierDesc', 'Idioma y moneda a tu medida')}</span></div><div><Sparkles size={20} /><strong>{t('principles.economyTitle', 'Economía local')}</strong><span>{t('principles.economyDesc', 'Compra directo en Salento')}</span></div></section>
        </LazyMount>



        <LazyMount minHeight={500} watchId="guia-offline">
        <section className="offline-guide" id="guia-offline">
          <div className="offline-guide-intro"><p className="eyebrow">{t('offline.signal', 'Cuando baja la señal')}</p><h2 dangerouslySetInnerHTML={rich(t('offline.title', 'Salento también\n<i>se lleva guardado.</i>'))} /><p>{t('offline.desc', 'Consulta estas recomendaciones aunque estés camino al valle y la conexión sea intermitente.')}</p></div>
          <div className="offline-guide-grid"><article><span className="offline-number">01</span><strong>{t('offline.place1Title', 'Valle del Cocora')}</strong><p>{t('offline.place1Desc', 'Sal temprano, lleva agua y confirma el transporte antes de salir.')}</p></article><article><span className="offline-number">02</span><strong>{t('offline.place2Title', 'Cascada Santa Rita')}</strong><p>{t('offline.place2Desc', 'Está a unos minutos a pie desde el pueblo. Usa calzado cómodo.')}</p></article><article><span className="offline-number">03</span><strong>{t('offline.place3Title', 'Ayuda local')}</strong><p><a href="tel:123">{t('offline.emergency1', 'Emergencias 123')}</a><br /><a href="tel:132">{t('offline.emergency2', 'Cruz Roja 132')}</a></p></article></div>
        </section>
        </LazyMount>

        <LazyMount minHeight={380}>
        <section className="salento-photo-strip" aria-label={t('photos.aria', 'Paisajes de Salento')}>
          <div className="photo-strip-intro">
            <p className="eyebrow">{t('photos.eyebrow', 'Postales del territorio')}</p>
            <h2 dangerouslySetInnerHTML={rich(t('photos.title', 'Salento se\n<i>camina despacio.</i>'))} />
            <div className="photo-strip-aside">
              <p className="photo-strip-lead">{t('photos.lead', 'Esto no es una galería: es un día real en Salento. La niebla de las seis, el café antes de abrir el mapa, la plaza que suena a mediodía y el oro cayendo sobre los tejados. Desliza y recórrelo como si estuvieras aquí.')}</p>
              <small className="photo-strip-hint">{t('photos.hint', 'Desliza para recorrer')} →</small>
            </div>
          </div>
          <Suspense fallback={<LoadingFallback />}>
            <PhotoGallery
              label={t('gallery.dayLabel', 'Un día en Salento')}
              photos={[
                { src: '/imagenes-salento/colombia-palms.webp', alt: t('gallery.day1Alt', 'El valle despierta'), time: '5:48 a.m.', note: t('gallery.day1Note', 'Niebla entre palmas de cera') },
                { src: '/imagenes-salento/valle-cocora-palmas-2.webp', alt: t('gallery.day2Alt', 'Camino a Cocora'), time: '6:30 a.m.', note: t('gallery.day2Note', 'Frío de montaña y primer café') },
                { src: '/imagenes-salento/631032744.webp', alt: t('gallery.day3Alt', 'La plaza suena'), time: '9:10 a.m.', note: t('gallery.day3Note', 'Iglesia, mercado y saludos') },
                { src: '/imagenes-salento/calle.webp', alt: t('gallery.day4Alt', 'Calle Real, a la sombra'), time: '12:00 m.', note: t('gallery.day4Note', 'Balcones llenos de color') },
                { src: '/imagenes-salento/destinos-75.webp', alt: t('gallery.day5Alt', 'El valle en todo su esplendor'), time: '2:40 p.m.', note: t('gallery.day5Note', 'Palmas que tocan el cielo') },
                { src: '/imagenes-salento/631026720.webp', alt: t('gallery.day6Alt', 'La tarde se alarga'), time: '4:15 p.m.', note: t('gallery.day6Note', 'Café recién tostado') },
                { src: '/imagenes-salento/1326163558.webp', alt: t('gallery.day7Alt', 'El oro sobre los tejados'), time: '5:50 p.m.', note: t('gallery.day7Note', 'Atardecer desde el alto') },
                { src: '/imagenes-salento/pueblo.webp', alt: t('gallery.day8Alt', 'Salento enciende sus luces'), time: '7:00 p.m.', note: t('gallery.day8Note', 'Fogata, historia y guitarra') },
              ]}
            />
          </Suspense>
        </section>
        </LazyMount>

        <LazyMount minHeight={560}>
        <section className="image-inventory-section" aria-label={t('gallery.aria', 'Galería de imágenes de Salento')}>
          <div className="section-heading"><div><p className="eyebrow">{t('gallery.eyebrow', 'Imágenes del territorio')}</p><h2 dangerouslySetInnerHTML={rich(t('gallery.title', 'Salento en\ncada detalle.'))} /></div><small>{t('gallery.subtitle', 'Destino, cultura y sabores locales')}</small></div>
          <Suspense fallback={<LoadingFallback />}>
            <PhotoGallery
              label={t('gallery.aria', 'Galería de imágenes de Salento')}
              initialLimit={12}
              photos={salentoImageGallery.map(([file, alt], i) => ({ src: `/imagenes-salento/${encodeURIComponent(file)}`, alt: t(`gallery.img${i + 1}Alt`, alt) }))}
            />
          </Suspense>
        </section>
        </LazyMount>

            <section className="advertising-section" id="pautas"><div><p className="eyebrow">{t('ads.eyebrow', 'Hazte visible en Salento')}</p><h2 dangerouslySetInnerHTML={rich(t('ads.title', 'Pautas que llegan\n<i>al lugar correcto.</i>'))} /><p>{t('ads.desc', 'Tu negocio aparece en el mapa digital, en las búsquedas y frente a turistas listos para comprar o reservar.')}</p></div><div className="advertising-cards"><article><span className="ad-tag">{t('ads.tag1', 'Gastronomía')}</span><strong>{t('ads.card1Title', 'Tu sabor, en el mapa.')}</strong><small>{t('ads.card1Desc', 'Ficha + ubicación + pedidos')}</small></article><article><span className="ad-tag green-tag">{t('ads.tag2', 'Comercio local')}</span><strong>{t('ads.card2Title', 'Lo local se encuentra.')}</strong><small>{t('ads.card2Desc', 'Ficha + ubicación + contacto')}</small></article><article><span className="ad-tag yellow-tag">{t('ads.tag3', 'Experiencias')}</span><strong>{t('ads.card3Title', 'El plan empieza aquí.')}</strong><small>{t('ads.card3Desc', 'Ficha + reservas + rutas')}</small></article></div><button className="dark-button ad-button" onClick={() => window.open('https://wa.me/573174426044?text=' + encodeURIComponent('Hola Salento a la Mano, quiero registrar mi negocio en el directorio y mapa turístico.'), '_blank')}>{t('ads.register', 'Registra tu negocio')} <ArrowRight size={17} /></button></section>

        <LazyMount minHeight={220}>
        <section className="partner-sites-section" aria-label={t('partners.aria', 'Sitios aliados')}>
          <div className="section-heading"><div><p className="eyebrow">{t('partners.eyebrow', 'Red turística del Quindío')}</p><h2 dangerouslySetInnerHTML={rich(t('partners.title', 'Sitios aliados\n<i>que complementan tu viaje.</i>'))} /></div></div>
          <div className="partner-cards">
            <a href="https://www.mapaturisticodelquindio.com" target="_blank" rel="noopener noreferrer" className="partner-card">
              <span className="partner-icon">🗺️</span>
              <strong>{t('partners.mapaTitle', 'Mapa Turístico del Quindío')}</strong>
              <small>{t('partners.mapaDesc', '70+ negocios en todo el departamento · Armenia, Circasia, Calarcá, Filandia y más')}</small>
              <span className="partner-cta">{t('partners.mapaCta', 'Visitar sitio →')}</span>
            </a>
            <a href="https://www.salentoalamano.com" target="_blank" rel="noopener noreferrer" className="partner-card partner-card-active">
              <span className="partner-icon">📍</span>
              <strong>{t('partners.salentoTitle', 'Salento a la Mano')}</strong>
              <small>{t('partners.salentoDesc', 'Foco en Salento · Hoteles, restaurantes, coffee tours y experiencias locales')}</small>
              <span className="partner-cta">{t('partners.salentoCta', 'Estás aquí')}</span>
            </a>
          </div>
        </section>
        </LazyMount>

        <LazyMount minHeight={140}>
        <section className="stay-banner" id="experiencias"><div><p className="eyebrow">{t('stay.eyebrow', 'Para tu estadía')}</p><h2 dangerouslySetInnerHTML={rich(t('stay.title', 'Que no te cuenten\n<i>el plan completo.</i>'))} /></div><div className="stay-actions"><p>{t('stay.desc', 'Recibe recomendaciones según tu hospedaje, tus gustos y el tiempo que tienes.')}</p><button className="outline-button" onClick={() => { setActiveCategory('Todo'); scrollToSection('pedidos') }}>{t('stay.cta', 'Personalizar mi visita')} <ArrowRight size={16} /></button></div></section>

        <section className="conservation-section" id="conservacion" style={{background:'linear-gradient(135deg, #f0f7f0 0%, #e8f5e9 100%)',borderRadius:'16px',padding:'40px 28px',margin:'32px 0'}}>
          <div style={{maxWidth:'800px',margin:'0 auto',textAlign:'center'}}>
            <p className="eyebrow" style={{color:'var(--green,#56755b)'}}>🌿 {t('conservation.eyebrow', 'Tu turismo conserva Salento')}</p>
            <h2 style={{fontSize:'clamp(1.5rem,4vw,2.2rem)',margin:'12px 0 8px'}} dangerouslySetInnerHTML={rich(t('conservation.title', 'Cada visita ayuda a proteger\n<i>el Valle del Cocora y nuestros monumentos.</i>'))} />
            <p style={{color:'#697568',lineHeight:'1.7',marginBottom:'24px'}}>{t('conservation.desc', 'Salento es un territorio que depende del turismo responsable. Tu contribución directa financia la conservación del Valle del Cocora, el mantenimiento de la plaza principal y la preservación de la iglesia colonial. Sin intermediarios, sin comisiones.')}</p>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))',gap:'16px',marginBottom:'28px'}}>
              <div style={{background:'#fff',borderRadius:'12px',padding:'20px',border:'1px solid #e0e0e0'}}>
                <div style={{fontSize:'28px',marginBottom:'8px'}}>🌳</div>
                <strong>{t('conservation.cocora', 'Valle del Cocora')}</strong>
                <p style={{color:'#697568',fontSize:'13px',margin:'4px 0 0'}}>{t('conservation.cocoraDesc', 'Protección de palmas de cera y senderos')}</p>
              </div>
              <div style={{background:'#fff',borderRadius:'12px',padding:'20px',border:'1px solid #e0e0e0'}}>
                <div style={{fontSize:'28px',marginBottom:'8px'}}>⛪</div>
                <strong>{t('conservation.church', 'Iglesia Colonial')}</strong>
                <p style={{color:'#697568',fontSize:'13px',margin:'4px 0 0'}}>{t('conservation.churchDesc', 'Restauración y mantenimiento histórico')}</p>
              </div>
              <div style={{background:'#fff',borderRadius:'12px',padding:'20px',border:'1px solid #e0e0e0'}}>
                <div style={{fontSize:'28px',marginBottom:'8px'}}>🏛️</div>
                <strong>{t('conservation.plaza', 'Plaza de Bolívar')}</strong>
                <p style={{color:'#697568',fontSize:'13px',margin:'4px 0 0'}}>{t('conservation.plazaDesc', 'Espacios públicos y mobiliario urbano')}</p>
              </div>
            </div>
            <div style={{display:'flex',gap:'12px',justifyContent:'center',flexWrap:'wrap'}}>
              <button className="dark-button" onClick={() => window.open('https://wa.me/573174426044?text=' + encodeURIComponent(t('conservation.waMessage', 'Quiero contribuir a la conservación de Salento. ¿Cómo puedo donar?')), '_blank')} style={{background:'var(--green,#56755b)',display:'flex',alignItems:'center',gap:'8px'}}>
                <Heart size={17} /> {t('conservation.donate', 'Contribuir ahora')}
              </button>
              <a href="/conservacion-salento.html" className="outline-button" style={{display:'flex',alignItems:'center',gap:'8px'}}>
                {t('conservation.learnMore', 'Conoce más')} <ArrowRight size={16} />
              </a>
            </div>
            <p style={{fontSize:'12px',color:'#999',marginTop:'16px'}}>{t('conservation.note', '100% de tu contribución va directo a la conservación. Salento a la Mano no recibe comisión.')}</p>
          </div>
        </section>
        </LazyMount>
          </>
        )}
      </main>

      <footer className="trust-footer">
        <div className="footer-message">
          <p className="footer-title">{t('footer.title', 'Apoyamos la economía circular de Salento')}</p>
          <p className="footer-subtitle">{t('footer.subtitle', 'Precios justos, trato directo y sin comisiones abusivas')}</p>
        </div>
        <div className="footer-brand">
          <span>{t('footer.brand', 'Salento a la mano · Guía comercial y gastronómica')}</span>
          <span>{t('footer.ally', 'Página aliada: ')}<a href="https://www.mapaturisticodelquindio.com" target="_blank" rel="noopener noreferrer" className="footer-link">{t('partners.mapaTitle', 'Mapa Turístico del Quindío')}</a></span>
          <span>{t('footer.made', 'Hecho con cariño en el Quindío')}</span>
          <span><a href="/noticias/" className="footer-link">📰 Noticias</a></span>
          <span><a href="/agenda-eventos-salento.html" className="footer-link">{t('events.agenda', 'Agenda de eventos')}</a></span>
          <span><a href="/privacidad-datos.html" className="footer-link">{t('footer.privacy', 'Privacidad y datos')}</a></span>
          <span className="footer-offpack"><OfflinePack /></span>
        </div>
      </footer>
      <Suspense fallback={<LoadingFallback />}>
        {showNotifications && <NotificationsPanel onClose={() => setShowNotifications(false)} />}
        {showHorsebackRiding && <HorsebackRiding onClose={() => setShowHorsebackRiding(false)} language={language as 'es' | 'en'} />}
        {showReviews && selectedPlaceForReviews && <Reviews placeId={showReviews} placeName={selectedPlaceForReviews.name} placeType={selectedPlaceForReviews.type} onClose={() => setShowReviews(null)} language={language as 'es' | 'en'} />}
        {showSupport && <SupportCenter onClose={() => setShowSupport(false)} language={language as 'es' | 'en'} />}
        {showLandingPage && <DynamicLandingPage slug={showLandingPage} onClose={() => setShowLandingPage(null)} />}
        {showSalento360 && <Salento360Editorial onClose={() => setShowSalento360(false)} />}
        {showDonChuchoAI && (
          <EnhancedDonChucho
            language={language}
            t={t}
            places={places}
            initialQuestion={chuchoInitialQuestion}
            onClose={() => {
              setShowDonChuchoAI(false)
              setChuchoInitialQuestion('')
            }}
            onFallback={() => {
              setShowDonChuchoAI(false)
              setDonChuchoLocalOpen(true)
            }}
          />
        )}
        {showHotelModal && (
          <HotelInfoModal
            isOpen={showHotelModal}
            onClose={() => setShowHotelModal(false)}
            onSubmit={handleHotelInfoSubmit}
            hotels={hotels}
            language={language as 'es' | 'en'}
          />
        )}
        {showQRShare && <QRShare onClose={() => setShowQRShare(false)} />}
        {showDefensiveSEODashboard && <DefensiveSEODashboard onClose={() => setShowDefensiveSEODashboard(false)} />}
        {showAllyBacklinksDashboard && <AllyBacklinksDashboard onClose={() => setShowAllyBacklinksDashboard(false)} />}
        {showBusinessDashboard && <Suspense fallback={null}><BusinessDashboard places={places} onClose={() => setShowBusinessDashboard(false)} /></Suspense>}
        {showAllyRegistrationForm && <AllyRegistrationForm onClose={() => setShowAllyRegistrationForm(false)} />}
        {showAllyAdminPanel && <Suspense fallback={null}><AllyAdminPanel onClose={() => setShowAllyAdminPanel(false)} /></Suspense>}
        {showInternationalMarkets && <InternationalMarketsDisplay onClose={() => setShowInternationalMarkets(false)} />}
        {showLandingPageEstadoActual && <LandingPageEstadoActual onClose={() => setShowLandingPageEstadoActual(false)} />}
        {showLandingPageValleCocora && <LandingPageValleCocora onClose={() => setShowLandingPageValleCocora(false)} />}
        {showLandingPageSalentoSeguro && <LandingPageSalentoSeguro onClose={() => setShowLandingPageSalentoSeguro(false)} />}
        {showLandingPageHoteles && <LandingPageHoteles onClose={() => setShowLandingPageHoteles(false)} />}
        {showLandingPageVias && <LandingPageVias onClose={() => setShowLandingPageVias(false)} />}
        {showProviderModal && selectedCategoryPage && (
          <ProviderSelectionModal
            isOpen={showProviderModal}
            onClose={() => setShowProviderModal(false)}
            category={selectedCategoryPage}
            places={places}
            onDirectOrder={handleProviderAction}
            onProviderSelect={handleProviderSelect}
            language={language as 'es' | 'en'}
            currency={currency}
          />
        )}
        {showAllyVerification && selectedAllyForVerification && (
          <AllyVerification
            allyId={selectedAllyForVerification}
            onClose={() => {
              setShowAllyVerification(false)
              setSelectedAllyForVerification(null)
            }}
            onVerified={(allyId) => {
              console.log('Aliado verificado:', allyId)
            }}
        />
      )}
      </Suspense>
      <div className="floating-nav-toolbar" aria-label={t('aria.quickNav', 'Navegación rápida')}>
        <button className="floating-nav-button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label={t('aria.scrollTop', 'Subir arriba')}>
          <ArrowUp size={14} />
        </button>
        <button className="floating-nav-button" onClick={scrollToBottom} aria-label={t('aria.scrollBottom', 'Bajar abajo')}>
          <ArrowDown size={14} />
        </button>
      </div>
      {!donChuchoLocalOpen && !chuchoMounted && (
        <div className="chucho-widget">
          <button
            type="button"
            className="chucho-trigger"
            aria-label={`${t('donChucho.open', 'Abrir asistente Don Chucho')}: ${t('donChucho.greeting', '¿Alguna duda? Pregúntale a Don Chucho')}`}
            onClick={() => setShowDonChuchoAI(true)}
          >
            <img src="/don-chucho-boton-128.webp" alt="Don Chucho" width={38} height={38} className="chucho-button-image" loading="lazy" decoding="async" />
            <span className="chucho-greeting">{t('donChucho.greeting', '¿Alguna duda? Pregúntale a Don Chucho')}</span>
          </button>
        </div>
      )}
      {(donChuchoLocalOpen || chuchoMounted) && (
      <Suspense fallback={null}>
      <DonChucho
        language={language}
        t={t}
        places={places}
        weather={weatherForChat}
        todayEvents={todayEvents}
        currency={currency}
        open={donChuchoLocalOpen}
        onOpenChange={setDonChuchoLocalOpen}
        onOpenEnhanced={() => {
          setDonChuchoLocalOpen(false)
          setShowDonChuchoAI(true)
        }}
      />
      </Suspense>
      )}
      {isOffline && <div className="offline-status" role="status">
        <span className="offline-indicator" aria-hidden="true" />
        <span className="offline-status-text">{t('offline.banner', 'Modo offline optimizado — mapa, directorio y Don Chucho funcionan sin señal')}{lastUpdateLabel ? ` · ${t('offline.lastUpdate', 'Datos actualizados: {time}').replace('{time}', lastUpdateLabel)}` : ''}</span>
      </div>}
      </>)}
    </>
  )
}

function categoryToMapType(category: Category) {
  if (category === 'Restaurantes' || category === 'Restaurante Bar' || category === 'Cafés') return 'Gastronómico'
  if (category === 'Artesanías' || category === 'Tiendas' || category === 'Alojamientos' || category === 'Camping') return 'Comercial'
  return 'Turístico'
}

const SALENTO_PLAZA = { lat: 4.6385, lng: -75.5645 }

function directionsHref(place: Place): string {
  const loc = place.location
  const destination = loc && typeof loc.lat === 'number' && typeof loc.lng === 'number'
    ? `${loc.lat},${loc.lng}`
    : encodeURIComponent(loc?.address || `${place.name}, Salento, Quindío`)
  return `https://www.google.com/maps/dir/?api=1&destination=${destination}`
}

function PlaceCard({ place, onOpen, onReviews, currency = 'COP', userLocation }: { place: Place; onOpen: () => void; onReviews?: () => void; currency?: Currency; userLocation?: { lat: number; lng: number } | null }) {
  const Icon = place.icon
  const stats = reviewsService.getPlaceStats(String(place.id))
  const mapUrl = directionsHref(place)
  const origin = userLocation ?? SALENTO_PLAZA
  const straightM = place.location && typeof place.location.lat === 'number' && typeof place.location.lng === 'number'
    ? haversineM(origin.lat, origin.lng, place.location.lat, place.location.lng)
    : null
  const walkMinutes = straightM != null ? estimateWalk(straightM) : null
  const walkOriginLabel = userLocation ? trStatic('card.walkFromYou', 'A pie desde tu ubicación') : trStatic('card.walkFromPlaza', 'A pie desde el parque principal')
  const walkLabel = straightM != null ? (straightM < 1000 ? `${Math.max(50, Math.round(straightM / 50) * 50)} m` : `${(straightM / 1000).toFixed(1)} km`) : ''
  const ctaLabel = placeCtaLabel(place.type)
  const priceFrom = place.priceRange && place.priceRange !== 'Gratis' ? formatPriceRange(place.priceRange, currency) : formatPriceRange(place.price, currency)
  const [isFavorite, setIsFavorite] = useState(() => {
    try { return JSON.parse(localStorage.getItem('salento_favorites') || '[]').includes(Number(place.id)) } catch { return false }
  })
  const toggleFavorite = (event: React.MouseEvent) => {
    event.stopPropagation()
    try {
      const favs: number[] = JSON.parse(localStorage.getItem('salento_favorites') || '[]')
      const next = isFavorite ? favs.filter((id) => id !== Number(place.id)) : [...favs, Number(place.id)]
      localStorage.setItem('salento_favorites', JSON.stringify(next))
      setIsFavorite(!isFavorite)
    } catch { }
  }

  return (
    <article className={`place-card${place.isPautante ? ' is-pautante' : ''}${place.verified ? ' is-verified' : ''}`}>
      <div className={`place-image ${place.color}`}>
        {place.photos?.[0] && <img className="place-photo" src={thumbSrc(place.photos[0])} alt={`${place.name} en Salento, Quindío - ${place.type || 'turismo'}`} width={400} height={300} loading="lazy" />}
        {!place.photos?.[0] && <Icon className="place-icon" size={45} strokeWidth={1.2} aria-hidden="true" />}
        <div className="image-pattern" />
        <span className="place-badge">{place.badge}</span>
        <div className="place-card-flags">
          {place.parentBrand && <span className="place-flag brand-family">{place.parentBrand}</span>}
          {place.isPautante && <span className="place-flag pautante">{trStatic('card.pautante', 'Pautante')}</span>}
          {place.verified && !place.isPautante && <span className="place-flag verified">✓ {trStatic('donChucho.verified', 'Verificado')}</span>}
        </div>
        <button className={`heart-button${isFavorite ? ' is-favorite' : ''}`} aria-label={`${isFavorite ? 'Quitar de favoritos' : 'Guardar'} ${place.name}`} aria-pressed={isFavorite} onClick={toggleFavorite}>
          <Heart size={17} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="place-info">
        <div className="place-topline">
          <span>{trStatic(`categories.${place.type}`, place.type)}</span>
          <span className="rating">
            <Star size={12} fill="currentColor" /> {stats.averageRating || place.rating}
          </span>
        </div>
        <h3>{place.name}</h3>
        <p>{place.description}</p>
        <div className="place-bottom">
          <span className="place-price">
            <strong>{priceFrom}</strong>
            {place.time && <em> · {place.time}</em>}
          </span>
          {straightM != null && straightM <= 1500 && walkMinutes != null && (
            <span className="place-walk" title={walkOriginLabel} aria-label={`${walkOriginLabel}: ${walkMinutes} min, ${walkLabel}`}>🚶 {walkMinutes} min · {walkLabel}</span>
          )}
        </div>
        <button className="detail-button" onClick={onOpen}>{ctaLabel} <ArrowRight size={16} /></button>
        <div className="card-actions-row">
          <a className="map-link-button" href={mapUrl} target="_blank" rel="noopener noreferrer" aria-label={trStatic('detail.directionsAria', 'Cómo llegar a {name}').replace('{name}', place.name)}><MapPin size={14} /> <span className="map-link-label">{trStatic('detail.directions', 'Cómo llegar')}</span></a>
          {onReviews && (
            <button className="reviews-button" onClick={onReviews} aria-label={`Ver reseñas de ${place.name}`}>
              <Star size={14} />
              {stats.totalReviews === 0 ? '' : stats.totalReviews}
            </button>
          )}
          <div className="contact-actions">
            {place.contact?.whatsapp && (
              <a
                href={`https://wa.me/${place.contact.whatsapp}?text=Hola%20${encodeURIComponent(place.name)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-btn whatsapp"
                aria-label={`Contactar ${place.name} por WhatsApp`}
                onClick={() => analyticsService.trackClick(String(place.id), 'whatsapp')}
              >
                <MessageSquare size={15} />
              </a>
            )}
            {place.contact?.phone && (
              <a
                href={`tel:${place.contact.phone}`}
                className="contact-btn phone"
                aria-label={`Llamar a ${place.name}`}
                onClick={() => analyticsService.trackClick(String(place.id), 'phone')}
              >
                <Phone size={15} />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}

function PlaceDetail({ place, currency, onBack, t, onReserveHorseback, hotels = [], userLocation, allPlaces = [] }: { place: Place; currency: Currency; onBack: () => void; t: (key: string, fallback?: string) => string; onReserveHorseback?: () => void; hotels?: HotelType[]; userLocation?: { lat: number; lng: number } | null; allPlaces?: Place[] }) {
  const photos = place.photos ?? []
  const landmark = landmarkForPlace(Number(place.id))
  const origin = userLocation ?? SALENTO_PLAZA
  const straightM = place.location && typeof place.location.lat === 'number' && typeof place.location.lng === 'number'
    ? haversineM(origin.lat, origin.lng, place.location.lat, place.location.lng)
    : null
  const walkMinutes = straightM != null ? estimateWalk(straightM) : null
  const walkOriginLabel = userLocation ? t('card.walkFromYou', 'A pie desde tu ubicación') : t('card.walkFromPlaza', 'A pie desde el parque principal')

  // Find related places by type (excluding current place)
  const relatedPlaces = allPlaces
    .filter(p => p.type === place.type && p.id !== place.id && p.active)
    .slice(0, 3)

  return (
    <section className="place-detail" id={`pautante-${place.id}`}>
      <div className="detail-topbar">
          <button className="back-button detail-back" onClick={() => { window.history.pushState({}, '', '#pedidos'); onBack() }}><ArrowRight size={16} /> {t('detail.back')}</button>
          <span>{t(`categories.${place.type}`, place.type)}</span>
      </div>
      <div className="detail-heading">
        <div><p className="eyebrow"><span /> {place.verified ? t('detail.verifiedFile') : t('detail.file', 'Ficha del lugar')}</p><h1>{place.name}</h1><p>{place.accommodationDetails?.categoryLabel ?? place.foodServiceDetails?.cuisineType?.join(', ') ?? place.type}</p></div>
        <span className="detail-rating"><Star size={15} fill="currentColor" /> {place.rating}</span>
      </div>
      {photos.length > 0 && <Suspense fallback={<LoadingFallback />}><PhotoGallery label={`Fotos de ${place.name}`} photos={photos.map((photo, index) => ({ src: photo, alt: `${place.name}, foto ${index + 1}` }))} /></Suspense>}
      <div className="detail-content">
        <div>
          <p className="eyebrow">{t('detail.info', 'Información')}</p><h2>{t('detail.knowPlace')}</h2>
          <p className="detail-description">{place.accommodationDetails?.description ?? place.description}</p>
          <div className="detail-meta">
            <span><Clock3 size={16} /> {place.timeInfo}</span>
            <span><MapPin size={16} /> Salento, Quindío</span>
            <a href={directionsHref(place)} target="_blank" rel="noopener noreferrer" aria-label={t('detail.directionsAria', 'Cómo llegar a {name}').replace('{name}', place.name)}><Compass size={16} /> {t('detail.directions', 'Cómo llegar')}</a>
            {walkMinutes != null && <span className="detail-walk" title={walkOriginLabel}>🚶 {walkMinutes} min</span>}
          </div>
          {landmark && (
            <div className="detail-story">
              <p className="eyebrow">{landmark.kicker}</p>
              <h3>{landmark.title}</h3>
              <p>{landmark.story}</p>
              {landmark.species && <p className="detail-species"><em>{landmark.species.common}</em> — <i>{landmark.species.scientific}</i></p>}
              <ul className="detail-facts">{landmark.facts.map(f => <li key={f}>✓ {f}</li>)}</ul>
            </div>
          )}
        </div>
        <aside className="price-panel">
          <p className="eyebrow">{t('detail.prices', 'Precios y servicios')}</p><h2>{t('detail.options', 'Opciones disponibles')}</h2>
          {!place.active && <div className="status-warning"><span>⚠️ {t('detail.inactive', 'Este lugar está temporalmente inactivo')}</span></div>}
          {place.active && <div className="status-ok"><span>✓ {t('detail.active', 'Verificado y activo')}</span></div>}
          {place.experienceDetails?.tariff && <div className="price-line"><span>{t('detail.tariffs', 'Tarifas verificadas')}</span><strong>{formatPriceRange(place.experienceDetails.tariff, currency)}</strong></div>}
          {place.foodServiceDetails?.averagePrice && <div className="price-line"><span>{t('detail.avgPrice', 'Precio promedio')}</span><strong>{formatPriceRange(place.foodServiceDetails.averagePrice, currency)}</strong></div>}
          {place.accommodationDetails?.bookingNotes && <div className="price-line"><span>{t('detail.rates', 'Tarifas')}</span><strong>{formatPriceRange(place.accommodationDetails.bookingNotes, currency)}</strong></div>}
          {place.accommodationDetails && <div className="price-line"><span>{t('detail.checkin', 'Check-in / Check-out')}</span><strong>{place.accommodationDetails.checkIn} / {place.accommodationDetails.checkOut}</strong></div>}
          {place.experienceDetails?.duration && <div className="price-line"><span>{t('detail.duration', 'Duración')}</span><strong>{place.experienceDetails.duration}</strong></div>}
          <div className="price-line"><span>{t('detail.priceRange', 'Rango de precios')}</span><strong>{formatPriceRange(place.priceRange, currency)}</strong></div>
          <div className="price-line"><span>{t('detail.currency', 'Moneda seleccionada')}</span><strong>{currency}</strong></div>
          <div className="availability-note">
            <p><strong>{t('detail.confirmTitle', 'Confirmación de disponibilidad')}</strong></p>
            <small>{t('detail.confirmNote', 'La disponibilidad y el precio final se confirman directamente con el negocio. Contacta por WhatsApp o teléfono para verificar antes de tu visita.')}</small>
          </div>
          <div className="contact-highlight">
            <p className="eyebrow">{t('detail.contactDirect', 'Contacto directo con el negocio')}</p>
            <p className="contact-subtitle">{t('detail.contactSubtitle', 'Llama o escribe al número de WhatsApp/WhatsApp del negocio para confirmar disponibilidad, hacer reservas o pedir más información.')}</p>
          </div>
          <div className="detail-actions">
            {whatsappLink(place) && <a className="dark-button primary" href={whatsappLink(place)!} target="_blank" rel="noopener noreferrer" aria-label={`Contactar ${place.name} por WhatsApp`}><MessageSquare size={16} /> {t('detail.askWhatsApp', 'Consultar por WhatsApp')}</a>}
            {place.contact?.phone && <a className="outline-button" href={`tel:${place.contact.phone}`}><Phone size={16} /> {t('detail.call', 'Llamar')}</a>}
            {place.contact?.email && <a className="outline-button" href={`mailto:${place.contact.email}`}><Mail size={16} /> {t('detail.email', 'Enviar correo')}</a>}
          </div>
        </aside>
      </div>
      {place.accommodationDetails && <div className="detail-sections">
        <InfoList title={t('detail.services', 'Servicios y comodidades')} items={place.accommodationDetails.services ?? []} t={t} />
        <InfoList title={t('detail.room', 'En la habitación')} items={place.accommodationDetails.roomFeatures ?? []} t={t} />
        <InfoList title={t('detail.nearby', 'Lugares cercanos')} items={place.accommodationDetails.nearby ?? []} t={t} />
        <InfoList title={t('detail.policies', 'Horarios y políticas')} items={place.accommodationDetails.policies ?? []} t={t} />
      </div>}
      {place.foodServiceDetails && (
        <div className="detail-sections">
          <Suspense fallback={<LoadingFallback />}>
            <InteractiveMenu
              placeName={place.name}
              whatsapp={place.contact?.whatsapp}
              menuHighlights={place.foodServiceDetails.menuHighlights ?? []}
              menuItems={place.foodServiceDetails.menuItems}
              specialties={place.foodServiceDetails.specialties ?? []}
              currency={currency}
              hotels={hotels}
            />
          </Suspense>
          <div className="detail-menu-cta">
            <a className="dark-button" href={placePageHref(place)}>{placeCtaLabel(place.type)} <ArrowRight size={15} /></a>
            <small>{t('detail.fullMenu', 'La carta completa está en la página del restaurante.')}</small>
          </div>
        </div>
      )}
      {place.experienceDetails && <div className="detail-sections">
        {onReserveHorseback && /cabalg|horse/i.test(`${place.name} ${(place.tags || []).join(' ')}`) && (
          <button className="dark-button" onClick={onReserveHorseback}>{t('detail.bookExperience', 'Reservar experiencia')} <ArrowRight size={14} /></button>
        )}
        <InfoList title={t('detail.includes', 'Incluye')} items={place.experienceDetails.included ?? []} t={t} />
        <InfoList title={t('detail.requirements', 'Requisitos')} items={place.experienceDetails.requirements ?? []} t={t} />
        <InfoList title={t('detail.languages', 'Idiomas')} items={place.experienceDetails.languages ?? []} t={t} />
      </div>}
      {place.sustainability && place.sustainability.length > 0 && <div className="detail-sections">
        <InfoList title={t('detail.sustainability', 'Sostenibilidad verificada')} items={place.sustainability} t={t} />
      </div>}

      {/* Related Places Section */}
      {relatedPlaces.length > 0 && (
        <div className="detail-sections">
          <p className="eyebrow">{t('detail.moreLikeThis', 'También te puede interesar')}</p>
          <h2>{t('detail.relatedPlaces', 'Lugares similares')}</h2>
          <div className="related-places-grid">
            {relatedPlaces.map(relatedPlace => (
              <div
                key={relatedPlace.id}
                className="related-place-card"
                onClick={() => {
                  // Track click on related place
                  if (typeof window !== 'undefined' && window.gtag) {
                    window.gtag('event', 'related_place_click', {
                      place_id: relatedPlace.id,
                      place_name: relatedPlace.name,
                      place_type: relatedPlace.type,
                      source_place_id: place.id
                    })
                  }
                  // Trigger the callback to select the related place
                  onBack()
                  // Small delay to allow the back action to complete
                  setTimeout(() => {
                    // This will be handled by the parent component's handleProviderSelect
                    const event = new CustomEvent('selectPlace', { detail: relatedPlace })
                    window.dispatchEvent(event)
                  }, 100)
                }}
              >
                {relatedPlace.photos && relatedPlace.photos.length > 0 && (
                  <img
                    src={relatedPlace.photos[0]}
                    alt={relatedPlace.name}
                    className="related-place-image"
                  />
                )}
                <div className="related-place-info">
                  <h3>{relatedPlace.name}</h3>
                  <p>{relatedPlace.type}</p>
                  {relatedPlace.rating && (
                    <span className="related-place-rating">
                      <Star size={12} fill="currentColor" /> {relatedPlace.rating}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

function InfoList({ title, items, t }: { title: string; items: string[]; t?: (key: string, fallback?: string) => string }) {
  return <section className="info-list"><p className="eyebrow">{t ? t('detail.moreInfo', 'Información detallada') : 'Información detallada'}</p><h2>{title}</h2><div className="info-list-items">{items.map((item) => <span key={item}>{item}</span>)}</div></section>
}

export type PaymentMethod = 'efectivo' | 'transferencia' | 'tarjeta'

export interface OrderItem {
  name: string
  quantity: number
  priceCop: number
  currency: Currency
}

export interface OrderDetails {
  items: OrderItem[]
  totalCop: number
  totalUsd: number
  totalEur: number
  currency: Currency
  address?: string
  paymentMethod?: PaymentMethod
  recipientName?: string
}

const currencyLabels: Record<Currency, string> = {
  COP: 'Pesos Colombianos (COP)',
  USD: 'Dólares (USD)',
  EUR: 'Euros (EUR)',
}

function generateWhatsAppMessage(details: OrderDetails): string {
  const { items, totalCop, totalUsd, totalEur, currency, address, paymentMethod, recipientName } = details

  let totalDisplay = totalCop
  let currencySymbol = 'COP'

  if (currency === 'USD') {
    totalDisplay = totalUsd
    currencySymbol = 'USD'
  } else if (currency === 'EUR') {
    totalDisplay = totalEur
    currencySymbol = 'EUR'
  }

  const itemsList = items
    .map(
      (item) =>
        `- ${item.name} x${item.quantity} (${item.priceCop} ${currencyLabels[item.currency]})`
    )
    .join('\n')

  let message = `¡Hola! Quiero hacer un pedido:\n\n`

  message += `🍽️ PEDIDO:\n${itemsList}\n\n`

  message += `💰 TOTAL: ${totalDisplay} ${currencySymbol}\n\n`

  if (address) {
    message += `📍 DIRECCIÓN: ${address}\n\n`
  }

  if (paymentMethod) {
    const methodLabels: Record<PaymentMethod, string> = {
      efectivo: 'Efectivo',
      transferencia: 'Transferencia',
      tarjeta: 'Tarjeta',
    }
    message += `💳 METODO PAGO: ${methodLabels[paymentMethod]}\n\n`
  }

  if (recipientName) {
    message += `👤 A NOMBRE DE: ${recipientName}\n`
  }

  return message
}

function openWhatsAppWithOrder(place: Place, details: OrderDetails): void {
  const whatsappNumber = place.contact?.whatsapp
  if (!whatsappNumber) {
    console.warn('No hay número de WhatsApp configurado para este lugar')
    return
  }

  const message = generateWhatsAppMessage(details)
  const encodedMessage = encodeURIComponent(message)
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`

  window.open(whatsappUrl, '_blank', 'noopener,noreferrer')
}

const getMenuItems = (placeType: string): OrderItem[] => {
  if (placeType.includes('Restaurante') || placeType.includes('Bar')) {
    return [
      { name: 'Trucha frita', priceCop: 28000, currency: 'COP', quantity: 1 },
      { name: 'Trucha a la plancha', priceCop: 28000, currency: 'COP', quantity: 1 },
      { name: 'Mojarra', priceCop: 38000, currency: 'COP', quantity: 1 },
      { name: 'Porción de arroz', priceCop: 4000, currency: 'COP', quantity: 1 },
      { name: 'Porción de ensalada', priceCop: 5000, currency: 'COP', quantity: 1 },
    ]
  } else if (placeType.includes('Café') || placeType.includes('Coffee')) {
    return [
      { name: 'Café negro', priceCop: 3000, currency: 'COP', quantity: 1 },
      { name: 'Café con leche', priceCop: 4000, currency: 'COP', quantity: 1 },
      { name: 'Torta de guayaba', priceCop: 8000, currency: 'COP', quantity: 1 },
      { name: 'Pastel de queso', priceCop: 10000, currency: 'COP', quantity: 1 },
    ]
  } else if (placeType.includes('Alojamiento') || placeType.includes('Hotel')) {
    return [
      { name: 'Habitación doble', priceCop: 50000, currency: 'COP', quantity: 1 },
      { name: 'Desayuno incluido', priceCop: 15000, currency: 'COP', quantity: 1 },
    ]
  }
  return []
}

export { generateWhatsAppMessage, openWhatsAppWithOrder, getMenuItems, currencyLabels }

export default App
