import type { Language, Place } from '../types'
import { normalizeText, resolveBaseLanguage } from './donChuchoNlu'

// Palabras que no aportan a identificar un lugar por nombre
const NAME_STOPWORDS = new Set([
  'la', 'el', 'los', 'las', 'de', 'del', 'y', 'e', 'en', 'un', 'una', 'al',
  'los', 'las'
])

// Tipos de token que aparecen en muchos nombres: solo cuentan como match parcial
const WEAK_NAME_WORDS = new Set([
  'restaurante', 'restaurant', 'hotel', 'hostal', 'hosteria', 'parador', 'posada',
  'cafe', 'coffee', 'fonda', 'bar', 'grill', 'cocina', 'comida', 'turismo',
  'viajes', 'services', 'servicios', 'salento', 'quindio', 'valle', 'cocora',
  'centro', 'norte', 'sur', 'oriente', 'occidente'
])

// Palabras interrogativas/de intención: nunca identifican un lugar por nombre.
// Sin esto, "dónde comprar artesanías" matcheaba "Restaurante Donde Laurita".
const GENERIC_QUERY_TOKENS = new Set([
  'donde', 'dónde', 'cuando', 'cuándo', 'como', 'cómo', 'porque', 'porqué',
  'cuanto', 'cuánta', 'cuantos', 'cuántos', 'cuantas', 'cuántas', 'cuesta',
  'cuestan', 'precio', 'precios', 'costo', 'costos', 'tarifa', 'valor',
  'comprar', 'compro', 'venden', 'vender', 'hay', 'tienen', 'tiene',
  'recomendado', 'recomiendas', 'mejor', 'mejores', 'alguno', 'alguna',
  'algo', 'gratis', 'entrada', 'entrar', 'visitar', 'conocer', 'quiero',
  'necesito', 'busco', 'buscando', 'ayuda', 'favor', 'porfa', 'porfavor',
  'puedo', 'puedes', 'sabes', 'sabes', 'digame', 'dime', 'cuentame',
  'what', 'where', 'when', 'how', 'much', 'many', 'cost', 'price', 'buy',
  'wo', 'wann', 'wie', 'viel', 'preis', 'kaufen',
  'ou', 'quand', 'combien', 'prix', 'acheter',
  'onde', 'quando', 'quanto', 'preco', 'comprar',
  'dove', 'quando', 'quanto', 'prezzo', 'comprare'
])

type NameIndexEntry = { place: Place; strong: string[]; weak: string[] }

function significantTokens(name: string): { strong: string[]; weak: string[] } {
  const strong: string[] = []
  const weak: string[] = []
  for (const token of normalizeText(name).split(' ')) {
    if (token.length < 3 || NAME_STOPWORDS.has(token)) continue
    if (WEAK_NAME_WORDS.has(token)) weak.push(token)
    else strong.push(token)
  }
  return { strong, weak }
}

function buildIndex(places: Place[]): { entries: NameIndexEntry[]; tokenCounts: Map<string, number> } {
  const entries: NameIndexEntry[] = []
  const tokenCounts = new Map<string, number>()
  for (const place of places) {
    if (!place?.name) continue
    const { strong, weak } = significantTokens(place.name)
    const all = [...strong, ...weak]
    for (const token of all) tokenCounts.set(token, (tokenCounts.get(token) || 0) + 1)
    entries.push({ place, strong, weak })
  }
  return { entries, tokenCounts }
}

/**
 * Detecta si la consulta menciona un lugar por su nombre (total o parcial).
 * Reglas:
 *  - Nombre completo contenido en la consulta → match seguro.
 *  - ≥60% de los tokens "fuertes" del nombre presentes → match.
 *  - Un token distintivo (≥5 letras, único en todo el dataset) presente → match.
 */
export function matchPlaceByQuery(query: string, places: Place[]): Place | null {
  const q = ` ${normalizeText(query)} `
  if (!q.trim() || !places?.length) return null
  const queryTokens = new Set(
    q.trim().split(' ').filter(token => token && !GENERIC_QUERY_TOKENS.has(token))
  )
  const { entries, tokenCounts } = buildIndex(places)

  let best: { place: Place; score: number; matched: number } | null = null

  for (const entry of entries) {
    const nameNorm = normalizeText(entry.place.name)
    if (nameNorm.length >= 6 && q.includes(` ${nameNorm} `)) {
      return entry.place // coincidencia exacta de nombre completo
    }

    const strong = entry.strong.length ? entry.strong : entry.weak
    const matchedStrong = strong.filter(token => queryTokens.has(token))
    const strongScore = strong.length ? matchedStrong.length / strong.length : 0

    const matchedWeak = entry.weak.filter(token => queryTokens.has(token) && !strong.includes(token))
    // Los tokens débiles (hotel, restaurante...) suman poco: máximo 0.3
    const weakScore = entry.weak.length
      ? (matchedWeak.length / entry.weak.length) * 0.3
      : 0

    const score = Math.min(1, strongScore + weakScore)
    const distinctive = [...entry.strong, ...entry.weak].some(
      token => token.length >= 5 && (tokenCounts.get(token) || 0) === 1 && queryTokens.has(token)
    )

    if ((strong.length > 0 && matchedStrong.length >= Math.min(2, strong.length) && strongScore >= 0.6) || distinctive) {
      const candidateScore = distinctive && matchedStrong.length === 0 ? 0.65 : score
      if (!best || candidateScore > best.score || (candidateScore === best.score && entry.place.name.length < best.place.name.length)) {
        best = { place: entry.place, score: candidateScore, matched: matchedStrong.length }
      }
    }
  }

  return best?.place ?? null
}

const STR = {
  es: {
    verified: 'lugar verificado',
    pauta: 'pauta verificada de Salento a la Mano',
    services: 'Servicios',
    specialties: 'Especialidades',
    menu: 'Menú destacado',
    priceAvg: 'Precio medio',
    includes: 'Incluye',
    notIncluded: 'No incluye',
    tariff: 'Tarifa',
    duration: 'Duración',
    difficulty: 'Dificultad',
    group: 'Grupo',
    meeting: 'Punto de encuentro',
    routes: 'Rutas',
    capacity: 'Capacidad',
    pricing: 'Precios',
    departure: 'Salidas',
    languages: 'Idiomas',
    tips: 'Consejos',
    bestTime: 'Mejor hora',
    hours: 'Horario',
    location: 'Ubicación',
    reservations: 'Reservas recomendadas',
    whatsapp: 'Escríbele por WhatsApp',
    call: 'Llama al',
    products: 'Productos',
    types: 'Tipos',
    payment: 'Pago'
  },
  en: {
    verified: 'verified place',
    pauta: 'verified partner of Salento a la Mano',
    services: 'Services',
    specialties: 'Specialties',
    menu: 'Menu highlights',
    priceAvg: 'Average price',
    includes: 'Includes',
    notIncluded: 'Not included',
    tariff: 'Rates',
    duration: 'Duration',
    difficulty: 'Difficulty',
    group: 'Group size',
    meeting: 'Meeting point',
    routes: 'Routes',
    capacity: 'Capacity',
    pricing: 'Pricing',
    departure: 'Departures',
    languages: 'Languages',
    tips: 'Tips',
    bestTime: 'Best time',
    hours: 'Hours',
    location: 'Location',
    reservations: 'Reservations recommended',
    whatsapp: 'Message them on WhatsApp',
    call: 'Call',
    products: 'Products',
    types: 'Types',
    payment: 'Payment'
  }
} as const

type StrKey = keyof typeof STR.es

function str(language: Language, key: StrKey): string {
  const base = resolveBaseLanguage(language)
  const table = base === 'es' ? STR.es : STR.en
  return table[key]
}

function pick(list: string[] | undefined, max = 4): string {
  return (list || []).filter(Boolean).slice(0, max).join(', ')
}

function detectAspect(query: string) {
  const q = normalizeText(query)
  return {
    price: /(precio|cuanto|cuesta|tarifa|costo|price|cost|preis|prix|preco|prezzo)/.test(q),
    hours: /(horario|hora|abre|cierra|open|schedule|offen|horaire|ouvert|orario|aperto)/.test(q),
    menu: /(menu|plato|comida|desayuno|almuerzo|cena|especialidad|specialty|food|dish|essen|repas)/.test(q),
    services: /(servicio|incluye|producto|ofrece|tiene|vende|service|product|offer|produkt)/.test(q),
    book: /(reserv|book|booking|reserva)/.test(q),
    location: /(donde|queda|ubicad|direccion|como llegar|where|address|wo|adresse|onde|endereco|dove|indirizzo)/.test(q)
  }
}

/**
 * Construye una respuesta que presenta el lugar y sus productos/servicios
 * reales según el tipo de ficha (comida, hotel, experiencia, comercio,
 * transporte, cabalgata, turismo), priorizando el aspecto preguntado.
 */
export function buildPlaceAnswer(place: Place, language: Language, query = ''): string {
  const aspect = detectAspect(query)
  const parts: string[] = []

  const status = place.isPautante ? str(language, 'pauta') : str(language, 'verified')
  parts.push(`${place.name} — ${place.type} en Salento. ${place.description}`.trim())

  const food = place.foodServiceDetails
  const stay = place.accommodationDetails
  const exp = place.experienceDetails
  const comm = place.commerceDetails
  const trans = place.transportDetails
  const horse = place.horsebackRidingDetails
  const tour = place.tourismDetails

  const lines: string[] = []

  if (food) {
    const items: string[] = []
    if (food.specialties?.length) items.push(`${str(language, 'specialties')}: ${pick(food.specialties)}`)
    if (aspect.menu || (!aspect.price && !aspect.hours && !aspect.location)) {
      if (food.menuHighlights?.length) items.push(`${str(language, 'menu')}: ${pick(food.menuHighlights)}`)
    }
    if (aspect.price) {
      if (food.averagePrice) items.push(`${str(language, 'priceAvg')}: ${food.averagePrice}`)
      if (food.menuItems?.length) {
        const priced = food.menuItems.slice(0, 3).map(m => `${m.name} $${m.price}`).join(' · ')
        if (priced) items.push(priced)
      }
    }
    if (aspect.hours && (place.timeInfo || place.operatingHours?.notes)) {
      items.push(`${str(language, 'hours')}: ${place.operatingHours?.notes || place.timeInfo}`)
    }
    if (aspect.book && food.reservationRequired) items.push(str(language, 'reservations'))
    if (!aspect.price && !aspect.hours && !aspect.location && !aspect.menu) {
      if (food.cuisineType?.length) items.push(`Cocina: ${pick(food.cuisineType, 3)}`)
      if (food.averagePrice) items.push(`${str(language, 'priceAvg')}: ${food.averagePrice}`)
    }
    lines.push(...items)
  }

  if (stay) {
    const items: string[] = []
    if (stay.services?.length) items.push(`${str(language, 'services')}: ${pick(stay.services)}`)
    if (stay.roomTypes?.length) items.push(`Habitaciones: ${pick(stay.roomTypes, 3)}`)
    if (stay.amenities?.length) items.push(`Amenidades: ${pick(stay.amenities, 3)}`)
    if (aspect.book && (stay.checkIn || stay.checkOut)) {
      items.push(`Check-in ${stay.checkIn || ''} · Check-out ${stay.checkOut || ''}`.trim())
    }
    if (aspect.price && stay.capacity) items.push(`${str(language, 'capacity')}: ${stay.capacity}`)
    if (stay.bookingNotes) items.push(stay.bookingNotes)
    if (!aspect.price && !aspect.hours && !aspect.location && !aspect.book && !items.length) {
      items.push(`${str(language, 'services')}: ${pick(stay.services)}`)
    }
    lines.push(...items.filter(Boolean))
  }

  if (exp) {
    const items: string[] = []
    const meta = [exp.duration && `${str(language, 'duration')}: ${exp.duration}`, exp.difficulty && `${str(language, 'difficulty')}: ${exp.difficulty}`, exp.groupSize && `${str(language, 'group')}: ${exp.groupSize}`].filter(Boolean).join(' · ')
    if (meta) items.push(meta)
    if (aspect.services || !aspect.price && !aspect.hours) {
      if (exp.included?.length) items.push(`${str(language, 'includes')}: ${pick(exp.included)}`)
    }
    if (aspect.price && exp.tariff) items.push(`${str(language, 'tariff')}: ${exp.tariff}`)
    if (exp.meetingPoint && (aspect.location || !aspect.price)) items.push(`${str(language, 'meeting')}: ${exp.meetingPoint}`)
    lines.push(...items)
  }

  if (comm) {
    const items: string[] = []
    const products = comm.mainProducts?.length ? comm.mainProducts : comm.productTypes
    if (products?.length) items.push(`${str(language, 'products')}: ${pick(products)}`)
    if (comm.productTypes?.length && comm.mainProducts?.length) items.push(`${str(language, 'types')}: ${pick(comm.productTypes, 3)}`)
    if (aspect.price && comm.paymentMethods?.length) items.push(`${str(language, 'payment')}: ${pick(comm.paymentMethods, 3)}`)
    lines.push(...items)
  }

  if (trans) {
    const items: string[] = []
    if (trans.routes?.length) items.push(`${str(language, 'routes')}: ${pick(trans.routes, 3)}`)
    if (aspect.price && trans.pricingNotes) items.push(`${str(language, 'pricing')}: ${trans.pricingNotes}`)
    if (trans.meetingPoint) items.push(`${str(language, 'meeting')}: ${trans.meetingPoint}`)
    if (trans.capacity) items.push(`${str(language, 'capacity')}: ${trans.capacity}`)
    if (trans.included?.length) items.push(`${str(language, 'includes')}: ${pick(trans.included, 3)}`)
    lines.push(...items)
  }

  if (horse) {
    const items: string[] = []
    if (horse.trails?.length) items.push(`Recorridos: ${pick(horse.trails, 3)}`)
    const meta = [horse.routeDuration && `${str(language, 'duration')}: ${horse.routeDuration}`, horse.difficulty && `${str(language, 'difficulty')}: ${horse.difficulty}`].filter(Boolean).join(' · ')
    if (meta) items.push(meta)
    if (horse.departureTimes?.length) items.push(`${str(language, 'departure')}: ${pick(horse.departureTimes, 3)}`)
    if (horse.included?.length) items.push(`${str(language, 'includes')}: ${pick(horse.included, 3)}`)
    lines.push(...items)
  }

  if (tour) {
    const items: string[] = []
    if (tour.attractions?.length) items.push(`Atracciones: ${pick(tour.attractions, 3)}`)
    const meta = [tour.tourDuration && `${str(language, 'duration')}: ${tour.tourDuration}`, tour.bestVisitTime && `${str(language, 'bestTime')}: ${tour.bestVisitTime}`].filter(Boolean).join(' · ')
    if (meta) items.push(meta)
    if (tour.meetingPoint) items.push(`${str(language, 'meeting')}: ${tour.meetingPoint}`)
    if (tour.tips?.length) items.push(`${str(language, 'tips')}: ${pick(tour.tips, 3)}`)
    lines.push(...items)
  }

  if (aspect.location) {
    const loc = place.location?.landmark || place.location?.address
    if (loc) lines.push(`${str(language, 'location')}: ${loc}`)
  }
  if (aspect.hours && !lines.some(l => l.startsWith(str(language, 'hours')))) {
    const hours = place.operatingHours?.notes || place.timeInfo
    if (hours) lines.push(`${str(language, 'hours')}: ${hours}`)
  }

  if (lines.length) parts.push(lines.join(' · '))

  const contactBits: string[] = []
  if (place.contact?.whatsapp) contactBits.push(`${str(language, 'whatsapp')}: ${place.contact.whatsapp}`)
  else if (place.contact?.phone) contactBits.push(`${str(language, 'call')} ${place.contact.phone}`)
  if (place.actionTarget?.reserveUrl) contactBits.push('Reserva en su web oficial')
  if (contactBits.length) parts.push(contactBits.join(' · '))

  parts.push(`${place.name} es ${status} en Salento a la Mano.`)
  return parts.filter(Boolean).join(' ')
}

export function placeFollowUpSuggestions(language: Language, placeName = ''): string[] {
  const base = resolveBaseLanguage(language)
  const name = placeName.trim()
  if (base === 'es') {
    if (name) return [`¿Qué incluye ${name}?`, `¿Cuánto cuesta ir a ${name}?`, `¿Cómo reservo en ${name}?`, '¿Dónde queda exactamente?']
    return ['¿Cuánto cuesta?', '¿Dónde queda?', '¿Cómo reservo?', '¿Qué incluye?']
  }
  if (name) return [`What does ${name} include?`, `How much does ${name} cost?`, `How do I book ${name}?`, 'Where exactly is it?']
  return ['How much does it cost?', 'Where is it?', 'How do I book?', 'What is included?']
}
