const normalize = (value: string): string =>
  value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export const SEARCH_STOPWORDS = new Set([
  'de', 'del', 'la', 'el', 'los', 'las', 'un', 'una', 'unos', 'unas', 'en', 'y', 'o',
  'a', 'al', 'para', 'por', 'con', 'sin', 'que', 'se', 'su', 'sus', 'lo', 'le', 'les',
  'me', 'mi', 'tu', 'te', 'es', 'son', 'hay',
  'the', 'an', 'in', 'on', 'at', 'to', 'for', 'with', 'of', 'and', 'or', 'is', 'are',
  'near', 'my',
  'le', 'les', 'du', 'des', 'et', 'pour', 'avec', 'dans',
  'der', 'die', 'das', 'und', 'mit', 'fur', 'im',
  'il', 'gli', 'di', 'per',
  'os', 'as', 'do', 'da', 'dos', 'das', 'em', 'com',
])

const SYNONYM_GROUPS: string[][] = [
  ['comer', 'comida', 'restaurante', 'restaurantes', 'restaurant', 'eat', 'food', 'lunch', 'dinner', 'almuerzo', 'cena', 'desayuno', 'breakfast', 'gastronomia', 'gastronomy', 'trucha', 'trout', 'arepa', 'manger', 'essen', 'mangiare', 'pranzo'],
  ['dormir', 'alojamiento', 'alojamientos', 'hotel', 'hoteles', 'hostal', 'hospedaje', 'alojarse', 'stay', 'sleep', 'lodging', 'accommodation', 'room', 'habitacion', 'cabana', 'cabin', 'glamping', 'camping', 'campamento', 'finca hotel', 'hostel', 'schlafen', 'dormire', 'loger'],
  ['cafe', 'cafes', 'coffee', 'cafeteria', 'cafeterias', 'espresso', 'cafetera', 'caficultura', 'coffee tour', 'cafe tour', 'brunch', 'panaderia', 'bakery'],
  ['noche', 'nocturna', 'night', 'bar', 'bares', 'cerveza', 'beer', 'coctel', 'cocktail', 'fiesta', 'party', 'rumba', 'discoteca', 'lounge', 'pub', 'vinos', 'wine', 'drink', 'trago', 'nacht', 'notte', 'soir'],
  ['naturaleza', 'nature', 'sendero', 'senderismo', 'hike', 'hiking', 'trekking', 'trail', 'caminar', 'caminata', 'cascada', 'cascadas', 'waterfall', 'mirador', 'viewpoint', 'vista', 'view', 'cocora', 'valle', 'palma', 'palmas', 'aventura', 'adventure', 'montana', 'mountain', 'rio', 'river', 'bosque', 'forest', 'parque', 'park'],
  ['caballo', 'caballos', 'cabalgata', 'cabalgatas', 'horse', 'horseback', 'equitacion', 'ride', 'mula', 'mulas'],
  ['llegar', 'transporte', 'transport', 'bus', 'buses', 'autobus', 'jeep', 'willys', 'taxi', 'movilidad', 'terminal', 'traslado', 'transfer', 'vehiculo', 'vehicle', 'alquiler', 'renta', 'rent', 'moto', 'motos', 'bicicleta', 'bike', 'bicycle', 'carro', 'car', 'coche', 'parking', 'parqueadero', 'gasolina', 'estacion'],
  ['cultura', 'culture', 'historia', 'history', 'iglesia', 'church', 'plaza', 'calle real', 'museo', 'museum', 'foto', 'fotos', 'photo', 'photography', 'fotografia', 'arquitectura', 'architecture'],
  ['artesania', 'artesanias', 'artesano', 'artesanos', 'craft', 'handmade', 'souvenir', 'recuerdo', 'regalo', 'gift', 'comprar', 'compra', 'buy', 'shopping', 'shop', 'tienda', 'tiendas', 'store', 'mercado', 'market', 'boutique', 'productos', 'products'],
  ['relax', 'descansar', 'descanso', 'spa', 'calma', 'tranquilo', 'quiet'],
  ['familia', 'family', 'ninos', 'kids', 'children', 'hijos', 'pareja', 'couple', 'amigos', 'friends'],
  ['barato', 'economico', 'cheap', 'budget', 'affordable'],
  ['lujo', 'luxury', 'premium', 'exclusivo', 'exclusive'],
  ['mascota', 'mascotas', 'pet', 'perro', 'perros', 'dog', 'dogs'],
  ['wifi', 'internet'],
  ['tour', 'tours', 'guia', 'guide', 'guias', 'guides', 'agencia', 'agency', 'excursion', 'excursions'],
  ['evento', 'eventos', 'event', 'events', 'boda', 'bodas', 'wedding', 'celebracion', 'celebration', 'corporativo'],
]

const WORD_GROUP = new Map<string, string[]>()
for (const group of SYNONYM_GROUPS) {
  const terms = group.map(normalize)
  for (const term of terms) WORD_GROUP.set(term, terms)
}

export function searchWordMatches(word: string, normalizedText: string): boolean {
  const current = normalize(word)
  if (!current) return false
  if (normalizedText.includes(current)) return true
  const singular = current.length > 3 && current.endsWith('s') ? current.slice(0, -1) : current
  if (singular !== current && normalizedText.includes(singular)) return true
  const group = WORD_GROUP.get(current) || WORD_GROUP.get(singular)
  if (group && group.some((term) => term.length >= 3 && normalizedText.includes(term))) return true
  if (singular.length > 3 && current.length > 3) {
    const stem = singular.slice(0, Math.max(4, singular.length - 2))
    return stem.length >= 4 && normalizedText.includes(stem)
  }
  return false
}

export function searchQueryWords(query: string): string[] {
  const words = normalize(query).split(/\s+/).filter(Boolean)
  const meaningful = words.filter((word) => !SEARCH_STOPWORDS.has(word))
  return meaningful.length > 0 ? meaningful : words
}
