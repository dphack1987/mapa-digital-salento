/**
 * Tiempo a pie real: distancia por sendero vía OSRM (perfil foot) +
 * velocidad de caminata de montaña propia (~4 km/h).
 *
 * NOTA: la duración que devuelve OSRM no se usa — el perfil foot del
 * servidor demo reporta velocidades irreales (~30 km/h). Solo interesa
 * la distancia de la ruta, que sí sigue caminos/senderos reales.
 *
 * Caché local + fallback lineal con factor de circunvalación.
 */

const OSRM = 'https://router.project-osrm.org/route/v1/foot'
const CACHE_KEY = 'salento-walk-v2'
const TTL_MS = 30 * 24 * 60 * 60 * 1000
const MAX_ENTRIES = 300
const TIMEOUT_MS = 6000

/** Caminata de montaña: ~4 km/h = 66.7 m/min */
const WALK_M_PER_MIN = 66.7
/** La ruta real es ~35% más larga que la línea recta en terreno andino */
const CIRCUNITY = 1.35

export interface WalkResult {
  minutes: number
  distanceM: number
  source: 'osrm' | 'estimate'
}

function cacheGet(key: string): WalkResult | null {
  try {
    const all = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
    const hit = all[key]
    if (hit && Date.now() - hit.ts < TTL_MS) {
      return { minutes: hit.minutes, distanceM: hit.distanceM, source: 'osrm' }
    }
  } catch { /* ignore */ }
  return null
}

function cacheSet(key: string, r: WalkResult) {
  try {
    const all = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
    all[key] = { minutes: r.minutes, distanceM: r.distanceM, ts: Date.now() }
    const keys = Object.keys(all)
    if (keys.length > MAX_ENTRIES) {
      keys.sort((a, b) => all[a].ts - all[b].ts)
      for (const k of keys.slice(0, keys.length - MAX_ENTRIES)) delete all[k]
    }
    localStorage.setItem(CACHE_KEY, JSON.stringify(all))
  } catch { /* quota */ }
}

/** Distancia haversine en metros */
export function haversineM(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000
  const toR = (d: number) => (d * Math.PI) / 180
  const dLat = toR(lat2 - lat1)
  const dLng = toR(lng2 - lng1)
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(toR(lat1)) * Math.cos(toR(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

function minutesFor(distanceM: number): number {
  return Math.max(1, Math.round(distanceM / WALK_M_PER_MIN))
}

/** Estimación de respaldo: línea recta × circunvalación andina */
export function estimateWalk(dM: number): number {
  return minutesFor(dM * CIRCUNITY)
}

/** Distancia estimada de respaldo (para mostrar "A X km") */
export function estimateDistance(dM: number): number {
  return dM * CIRCUNITY
}

function keyFor(lat1: number, lng1: number, lat2: number, lng2: number): string {
  const r = (n: number) => n.toFixed(4)
  return `${r(lat1)},${r(lng1)}|${r(lat2)},${r(lng2)}`
}

/**
 * Minutos y distancia a pie entre dos puntos. Usa la ruta OSRM si hay
 * red y caché; siempre devuelve un resultado (nunca rechaza).
 */
export async function getWalkTime(
  lat1: number, lng1: number, lat2: number, lng2: number,
): Promise<WalkResult> {
  const dM = haversineM(lat1, lng1, lat2, lng2)
  const fallback: WalkResult = {
    minutes: estimateWalk(dM),
    distanceM: Math.round(estimateDistance(dM)),
    source: 'estimate',
  }
  if (!navigator.onLine) return fallback

  const key = keyFor(lat1, lng1, lat2, lng2)
  const hit = cacheGet(key)
  if (hit) return hit

  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const url = `${OSRM}/${lng1},${lat1};${lng2},${lat2}?overview=false`
    const res = await fetch(url, { signal: ctrl.signal })
    if (!res.ok) return fallback
    const json = await res.json()
    const route = json?.routes?.[0]
    if (!route || typeof route.distance !== 'number') return fallback
    const result: WalkResult = {
      minutes: minutesFor(route.distance),
      distanceM: Math.round(route.distance),
      source: 'osrm',
    }
    cacheSet(key, result)
    return result
  } catch {
    return fallback
  } finally {
    clearTimeout(timer)
  }
}
