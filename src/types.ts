
export type Category = 'Todo' | 'Alojamientos' | 'Restaurantes' | 'Restaurante Bar' | 'Cafés' | 'Coffee Tours' | 'Artesanías' | 'Tiendas' | 'Eventos' | 'Atractivos Turísticos' | 'Servicios' | 'Camping'

export type Language = 'es' | 'en' | 'fr' | 'de' | 'pt' | 'it' | 'ru' | 'zh' | 'ja' | 'ko' | 'th' | 'vi' | 'id' | 'ms' | 'en-gb';

export const LanguageConst = {
  es: 'es',
  en: 'en',
  fr: 'fr',
  de: 'de',
  pt: 'pt',
  it: 'it',
  zh: 'zh',
  ja: 'ja',
  ko: 'ko',
  th: 'th',
  vi: 'vi',
  id: 'id',
  ms: 'ms',
  'en-gb': 'en-gb',
  ru: 'ru'
} as const;

export type Currency = 'COP' | 'USD' | 'EUR'
export type PriceRange = '$' | '$$' | '$$$' | '$$$$' | 'Gratis'
export type DeliveryAvailability = 'Disponible' | 'Solo_pickup' | 'No_disponible' | 'Consultar'

export type ContactInfo = {
  phone?: string
  whatsapp?: string
  email?: string
  website?: string
  instagram?: string
  facebook?: string
}

export type Location = {
  lat: number
  lng: number
  address?: string
  landmark?: string
}

export type OperatingHours = {
  monday?: string
  tuesday?: string
  wednesday?: string
  thursday?: string
  friday?: string
  saturday?: string
  sunday?: string
  notes?: string
}

export type AccommodationDetails = {
  categoryLabel: string
  description?: string
  stars?: number
  roomTypes: string[]
  services: string[]
  roomFeatures: string[]
  nearby: string[]
  policies: string[]
  checkIn: string
  checkOut: string
  amenities: string[]
  capacity?: string
  bookingNotes?: string
}

export type MenuItemData = {
  id: string
  name: string
  price: number
  category: string
  description?: string
  isSpecialty?: boolean
  image?: string
}

export type FoodServiceDetails = {
  cuisineType: string[]
  specialties: string[]
  menuHighlights: string[]
  menuItems?: MenuItemData[]
  dietaryOptions?: string[]
  averagePrice: string
  reservationRequired?: boolean
  deliveryInfo?: {
    available: boolean
    areas: string[]
    minimumOrder?: string
    deliveryTime: string
    deliveryFee?: string
  }
}

export type ExperienceDetails = {
  duration: string
  difficulty: 'Fácil' | 'Moderada' | 'Difícil'
  groupSize: string
  included: string[]
  notIncluded: string[]
  requirements: string[]
  languages: string[]
  meetingPoint: string
  cancellationPolicy: string
  tariff?: string
}

export type CommerceDetails = {
  productTypes: string[]
  mainProducts: string[]
  brands?: string[]
  paymentMethods: string[]
  deliveryInfo?: {
    available: boolean
    areas: string[]
    minimumOrder?: string
    deliveryTime: string
  }
}

export type TransportDetails = {
  transportType: 'Jeep Willys' | 'Moto Aventura' | 'Taxi Local' | 'Shuttle' | 'Bus'
  routes: string[]
  vehicleCount?: number
  languages: string[]
  capacity: string
  meetingPoint: string
  pricingNotes?: string
  included: string[]
  notIncluded: string[]
  operatingDays?: string[]
  advanceBookingRequired?: boolean
}

export type HorsebackRidingDetails = {
  trails: string[]
  horseBreeds: string[]
  guidesCount?: number
  difficulty: 'Fácil' | 'Moderada' | 'Difícil'
  minAge?: number
  maxWeightKg?: number
  safetyGearIncluded: boolean
  safetyGearList?: string[]
  routeDuration: string
  departureTimes: string[]
  included: string[]
  notIncluded: string[]
  languages: string[]
  requirements?: string[]
}

export type TourismDetails = {
  attractions: string[]
  languages: string[]
  guidedAvailable: boolean
  bestVisitTime: string
  tips: string[]
  accessibilityInfo?: string[]
  tourDuration?: string
  includesGuide: boolean
  meetingPoint?: string
  capacity?: string
  photoStops?: string[]
}

export type I18nLocale = 'ES' | 'EN' | 'DE' | 'FR' | 'PT' | 'IT' | 'ZH' | 'JA' | 'KO' | 'TH' | 'VI' | 'ID' | 'MS' | 'EN_GB' | 'RU'

export type ActiveLocale = 'ES' | 'EN' | 'DE' | 'FR' | 'PT' | 'IT' | 'ZH' | 'JA' | 'KO' | 'TH' | 'VI' | 'ID' | 'MS' | 'EN_GB' | 'RU'

export type HowToStep = {
  stepNumber: number
  name: string
  text: string
  imageUrl?: string
}

export type MiniFAQ = {
  question: string
  answer: string
}

export type GuidePage = {
  slug: string
  title: string
  locale: I18nLocale
  description: string
  heroLead: string
  travelDuration?: string
  bestSeason?: string
  difficulty?: 'Fácil' | 'Moderada' | 'Difícil'
  itineraryItems: Array<{ day: number | string; title: string; description: string }>
  howToSteps?: HowToStep[]
  miniFaqs: MiniFAQ[]
  relatedLandingsSlugs: string[]
  relatedCategories: Array<Exclude<Category, 'Todo'>>
}

export type FAQCategory = 'General' | 'Alojamiento' | 'Transporte' | 'Clima' | 'Gastronomía' | 'Experiencias' | 'Presupuesto' | 'Accesibilidad' | 'Voz'

export type FAQ = {
  id: number | string
  category: FAQCategory
  keywords: string[]
  question: string
  answer: string
  speakable: boolean
  speakableCss?: { question: string; answer: string }
}

export type Product = {
  id: string
  name: string
  description: string
  price: number
  currency: Currency
  category: string
  available: boolean
  image?: string
  preparationTime?: string
}

export type ProductCatalog = {
  commerceId: number
  commerceName: string
  products: Product[]
  lastUpdated: string
}

export type Order = {
  id: string
  commerceId: number
  commerceName: string
  items: OrderItem[]
  total: number
  currency: Currency
  delivery: DeliveryInfo
  status: 'pending' | 'confirmed' | 'preparing' | 'delivering' | 'completed' | 'cancelled'
  createdAt: string
  estimatedDelivery?: string
}

export type OrderItem = {
  productId: string
  name: string
  quantity: number
  price: number
  notes?: string
}

export type DeliveryInfo = {
  hotel: string
  room: string
  phone: string
  directions?: string
  deliveryType: 'reception' | 'room' | 'agreed_point'
}

export type Hotel = {
  id: string
  name: string
  address: string
  phone: string
  isPartner: boolean
}

export type Place = {
  id: number
  name: string
  type: Exclude<Category, 'Todo'>
  description: string
  priceRange: PriceRange
  rating: string
  timeInfo: string
  price: PriceRange
  time: string
  badge: string
  color: string
  icon: any
  contact?: ContactInfo
  location?: Location
  photos?: string[]
  operatingHours?: OperatingHours
  tags?: string[]
  verified: boolean
  active: boolean
  isFree?: boolean
  isPautante?: boolean
  parentBrand?: string
  brandSlug?: string
  siblingBrands?: { name: string; slug: string; path: string }[]

  accommodationDetails?: AccommodationDetails
  foodServiceDetails?: FoodServiceDetails
  experienceDetails?: ExperienceDetails
  commerceDetails?: CommerceDetails
  transportDetails?: TransportDetails
  horsebackRidingDetails?: HorsebackRidingDetails
  tourismDetails?: TourismDetails

  sustainability?: string[]

  aggregateRating?: { ratingValue: number | string; reviewCount?: number }
  actionTarget?: { reserveUrl?: string; orderUrl?: string; viewUrl?: string }
  speakable?: string[]
}

export type MapMarker = {
  id: number
  label: string
  type: 'Turístico' | 'Gastronómico' | 'Comercial'
  coord: [number, number]
  tone: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'coral' | 'green' | 'yellow'
  placeId?: number
  note?: string
}

export type SystemData = {
  places: Place[]
  mapMarkers: MapMarker[]

  markers?: MapMarker[]
  hotels: Hotel[]
  productCatalogs: ProductCatalog[]
  lastUpdated: string
  version: string
}

export const LOCALES_ALL: Record<I18nLocale, {
  code: I18nLocale
  hreflang: string
  inLanguage: string
  ogLocale: string
  label: string
  isDefault?: boolean
  xDefault?: boolean
}> = {
  ES: { code: 'ES', hreflang: 'es-CO', inLanguage: 'es', ogLocale: 'es_CO', label: 'Español (Colombia)', isDefault: true, xDefault: true },
  EN: { code: 'EN', hreflang: 'en', inLanguage: 'en', ogLocale: 'en_US', label: 'English' },
  EN_GB: { code: 'EN_GB', hreflang: 'en-GB', inLanguage: 'en', ogLocale: 'en_GB', label: 'English (UK)' },
  DE: { code: 'DE', hreflang: 'de', inLanguage: 'de', ogLocale: 'de_DE', label: 'Deutsch' },
  FR: { code: 'FR', hreflang: 'fr', inLanguage: 'fr', ogLocale: 'fr_FR', label: 'Français' },
  PT: { code: 'PT', hreflang: 'pt-BR', inLanguage: 'pt', ogLocale: 'pt_BR', label: 'Português (Brasil)' },
  IT: { code: 'IT', hreflang: 'it', inLanguage: 'it', ogLocale: 'it_IT', label: 'Italiano' },
  ZH: { code: 'ZH', hreflang: 'zh-CN', inLanguage: 'zh', ogLocale: 'zh_CN', label: '简体中文' },
  JA: { code: 'JA', hreflang: 'ja-JP', inLanguage: 'ja', ogLocale: 'ja_JP', label: '日本語' },
  KO: { code: 'KO', hreflang: 'ko-KR', inLanguage: 'ko', ogLocale: 'ko_KR', label: '한국어' },
  TH: { code: 'TH', hreflang: 'th-TH', inLanguage: 'th', ogLocale: 'th_TH', label: 'ไทย' },
  VI: { code: 'VI', hreflang: 'vi-VN', inLanguage: 'vi', ogLocale: 'vi_VN', label: 'Tiếng Việt' },
  ID: { code: 'ID', hreflang: 'id-ID', inLanguage: 'id', ogLocale: 'id_ID', label: 'Bahasa Indonesia' },
  MS: { code: 'MS', hreflang: 'ms-MY', inLanguage: 'ms', ogLocale: 'ms_MY', label: 'Bahasa Melayu' },
  RU: { code: 'RU', hreflang: 'ru', inLanguage: 'ru', ogLocale: 'ru_RU', label: 'Русский' },
} as const

export const LOCALES_ACTIVE: Record<ActiveLocale, typeof LOCALES_ALL[ActiveLocale]> = {
  ES: LOCALES_ALL.ES,
  EN: LOCALES_ALL.EN,
  DE: LOCALES_ALL.DE,
  FR: LOCALES_ALL.FR,
  PT: LOCALES_ALL.PT,
  IT: LOCALES_ALL.IT,
  ZH: LOCALES_ALL.ZH,
  JA: LOCALES_ALL.JA,
  KO: LOCALES_ALL.KO,
  TH: LOCALES_ALL.TH,
  VI: LOCALES_ALL.VI,
  ID: LOCALES_ALL.ID,
  MS: LOCALES_ALL.MS,
  EN_GB: LOCALES_ALL.EN_GB,
  RU: LOCALES_ALL.RU,
} as const
