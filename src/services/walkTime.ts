/**
 * Tiempo a pie real con consideración de pendiente real.
 * Usa OSRM para distancia por sendero + OpenTopoData (SRTM) para elevación.
 * Fórmula de Tobler: v = 6 km/h * exp(-3.5 * slope) ajustada a andes.
 */

const OSRM = 'https://router.project-osrm.org/route/v1/foot'
const ELEVATION_API = 'https://api.opentopodata.org/api.php?dataset=SRTMGL3'
const CACHE_KEY = 'salento-walk-v3'
const TTL_MS = 30 * 24 * 60 * 60 * 1000
const MAX_ENTRIES = 300
const TIMEOUT_MS = 6000

/** Velocidad base de caminata en plano: 4 km/h = 66.7 m/min */
const WALK_M_PER_MIN = 66.7
/** La ruta real es ~35% más larga que la línea recta en terreno andino */
const CIRCUNITY = 1.35

export interface WalkResult {
  minutes: number
  distanceM: number
  source: 'osrm' | 'estimate'
  elevationGainM?: number
}

function cacheGet(key: string): WalkResult | null {
  try {
    const all = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
    const hit = all[key]
    if (hit && Date.now() - hit.ts < TTL_MS) {
      return { minutes: hit.minutes, distanceM: hit.distanceM, source: 'osrm', elevationGainM: hit.elevationGainM }
    }
  } catch { /* ignore */ }
  return null
}

function cacheSet(key: string, r: WalkResult) {
  try {
    const all = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
    all[key] = { minutes: r.minutes, distanceM: r.distanceM, ts: Date.now(), elevationGainM: r.elevationGainM }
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

/** Estimación lineal de respaldo */
export function estimateWalk(dM: number): number {
  return Math.max(1, Math.round(dM * CIRCUNITY / WALK_M_PER_MIN))
}

/** Distancia estimada de respaldo */
export function estimateDistance(dM: number): number {
  return dM * CIRCUNITY
}

function keyFor(lat1: number, lng1: number, lat2: number, lng2: number): string {
  const r = (n: number) => n.toFixed(4)
  return `${r(lat1)},${r(lng1)}|${r(lat2)},${r(lng2)}}`
}

/** Obtener elevación en metros desde OpenTopoData (SRTM) */
async function getElevation(lat: number, lng: number): Promise<number | null> {
  try {
    const url = `${ELEVATION_API}&location=${lat},${lng}`
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 4000)
    const res = await fetch(url, { signal: ctrl.signal })
    clearTimeout(timer)
    if (!res.ok) return null
    const data = await res.json()
    return data[0]?.elevation ?? null
  } catch {
    return null
  }
}

/** Ajustar velocidad por pendiente (fórmula de Tobler simplificada) */
function adjustForElevation(distanceM: number, gainM: number): number {
  if (gainM <= 0) return distanceM / WALK_M_PER_MIN
  const slope = gainM / distanceM
  // slope en radianes para Tobler; simplificado: cada 10% de pendiente reduce velocidad 10%
  const factor = Math.exp(-3.5 * Math.min(slope, 0.5)) // limita a pendiente de 50%
  const speedMPerMin = WALK_M_PER_MIN * factor
  return distanceM / speedMPerMin
}

/**
 * Minutos y distancia a pie entre dos puntos. Usa OSRM + elevación si hay red.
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
      minutes: Math.max(1, Math.ceil(route.duration / 60)),
      distanceM: Math.round(route.distance),
      source: 'osrm',
    }

    // Intentar obtener elevación para ajustar por pendiente
    const [el1, el2] = await Promise.all([getElevation(lat1, lng1), getElevation(lat2, lng2)])
    if (el1 !== null && el2 !== null) {
      const gain = Math.max(0, el2 - el1)
      result.elevationGainM = gain
      result.minutes = Math.max(1, Math.round(adjustForElevation(result.distanceM, gain)))
    }

    cacheSet(key, result)
    return result
  } catch {
    return fallback
  } finally {
    clearTimeout(timer)
  }
}
