import { getSafetyData, weatherCodeLabel, type SafetyWeather } from './safetyDataService'

export interface HomeWeather {
  color: 'green' | 'yellow' | 'red'
  icon: string
  temp: number | null
  code: number | null
  rainProb: number | null
  recommendation: string
  salento: { temperature: number; max: number | null; min: number | null; code: number | null; rainProb: number | null }
  valleCocora: { temperature: number; icon: string; code: number | null; rainProb: number | null }
  updatedAt: string | null
}

const SALENTO_POINT = { lat: 4.636, lng: -75.567 }
const COCORA_POINT = { lat: 4.629, lng: -75.593 }
const LIVE_URL = `https://api.open-meteo.com/v1/forecast?latitude=${SALENTO_POINT.lat},${COCORA_POINT.lat}&longitude=${SALENTO_POINT.lng},${COCORA_POINT.lng}&current=temperature_2m,weather_code&hourly=precipitation_probability&daily=temperature_2m_max,temperature_2m_min&timezone=America%2FBogota&forecast_days=1`
const LIVE_CACHE_KEY = 'salento-live-weather-v1'
const LIVE_TTL_MS = 10 * 60 * 1000

export function iconForWeatherCode(code: number | null): string {
  if (code == null) return '🌤️'
  if (code <= 1) return '☀️'
  if (code <= 3) return code === 2 ? '🌤️' : '☁️'
  if (code <= 48) return '🌫️'
  if (code <= 57) return '🌦️'
  if (code <= 67) return '🌧️'
  if (code <= 77) return '🌨️'
  if (code <= 82) return code >= 81 ? '⛈️' : '🌦️'
  return '⛈️'
}

export function colorForWeather(code: number | null, rainProb: number | null): HomeWeather['color'] {
  if (code != null && (code >= 95 || code === 65 || code === 82)) return 'red'
  if ((rainProb ?? 0) >= 60) return 'yellow'
  if ((rainProb ?? 0) >= 30) return 'yellow'
  if (code != null && code >= 51) return 'yellow'
  return 'green'
}

function numberOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function currentTemp(weather: SafetyWeather | null | undefined): number | null {
  const value = weather?.current?.temperature
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function rainProbability(weather: SafetyWeather | null | undefined, now: number): number | null {
  const upcoming = (weather?.hourly || [])
    .filter((hour) => {
      const time = new Date(hour.time).getTime()
      return Number.isFinite(time) && time >= now - 3600_000
    })
    .slice(0, 6)
  const probs = upcoming
    .map((hour) => hour.precipProb)
    .filter((prob): prob is number => typeof prob === 'number')
  if (probs.length > 0) return Math.round(Math.max(...probs))
  const daily = weather?.daily?.[0]?.precipProbMax
  return typeof daily === 'number' ? Math.round(daily) : null
}

type LiveRow = {
  current?: { temperature_2m?: number; weather_code?: number }
  hourly?: { time?: string[]; precipitation_probability?: Array<number | null> }
  daily?: { temperature_2m_max?: Array<number | null>; temperature_2m_min?: Array<number | null> }
}

function liveRainProbability(row: LiveRow | null | undefined, now: number): number | null {
  const times = row?.hourly?.time || []
  const probs = row?.hourly?.precipitation_probability || []
  const upcoming = times
    .map((time, index) => ({ time, prob: probs[index] }))
    .filter((entry) => {
      const when = new Date(entry.time).getTime()
      return Number.isFinite(when) && when >= now - 3600_000
    })
    .slice(0, 6)
  const values = upcoming.map((entry) => entry.prob).filter((prob): prob is number => typeof prob === 'number')
  return values.length ? Math.round(Math.max(...values)) : null
}

function readLiveCache(): LiveRow[] | null {
  try {
    if (typeof sessionStorage === 'undefined') return null
    const raw = sessionStorage.getItem(LIVE_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || Date.now() - parsed.at > LIVE_TTL_MS) return null
    return Array.isArray(parsed.rows) ? parsed.rows : null
  } catch {
    return null
  }
}

function writeLiveCache(rows: LiveRow[]) {
  try {
    if (typeof sessionStorage === 'undefined') return
    sessionStorage.setItem(LIVE_CACHE_KEY, JSON.stringify({ at: Date.now(), rows }))
  } catch {
  }
}

async function fetchLiveRows(): Promise<LiveRow[] | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null
  const cached = readLiveCache()
  if (cached) return cached
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 6000)
    const response = await fetch(LIVE_URL, { signal: controller.signal })
    clearTimeout(timer)
    if (!response.ok) return null
    const json = await response.json()
    const rows: LiveRow[] = Array.isArray(json) ? json : [json]
    if (numberOrNull(rows[0]?.current?.temperature_2m) == null) return null
    writeLiveCache(rows)
    return rows
  } catch {
    return null
  }
}

function buildFromLive(rows: LiveRow[], language: string): HomeWeather | null {
  const now = Date.now()
  const salentoRow = rows[0]
  const cocoraRow = rows[1] ?? rows[0]
  const salentoTemp = numberOrNull(salentoRow?.current?.temperature_2m)
  if (salentoTemp == null) return null
  const salentoCode = numberOrNull(salentoRow?.current?.weather_code)
  const cocoraTemp = numberOrNull(cocoraRow?.current?.temperature_2m) ?? salentoTemp - 4
  const cocoraCode = numberOrNull(cocoraRow?.current?.weather_code)
  const salentoRain = liveRainProbability(salentoRow, now)
  const cocoraRain = liveRainProbability(cocoraRow, now)
  return {
    color: colorForWeather(salentoCode, salentoRain),
    icon: iconForWeatherCode(salentoCode),
    temp: Math.round(salentoTemp),
    code: salentoCode,
    rainProb: salentoRain,
    recommendation: weatherCodeLabel(salentoCode, language),
    salento: {
      temperature: salentoTemp,
      max: numberOrNull(salentoRow?.daily?.temperature_2m_max?.[0]),
      min: numberOrNull(salentoRow?.daily?.temperature_2m_min?.[0]),
      code: salentoCode,
      rainProb: salentoRain,
    },
    valleCocora: {
      temperature: cocoraTemp,
      icon: iconForWeatherCode(cocoraCode),
      code: cocoraCode,
      rainProb: cocoraRain,
    },
    updatedAt: new Date().toISOString(),
  }
}

export async function getHomeWeather(language: string = 'es'): Promise<HomeWeather | null> {
  const rows = await fetchLiveRows()
  if (rows) {
    const live = buildFromLive(rows, language)
    if (live) return live
  }
  const data = await getSafetyData()
  const weather = data.weather
  const salentoValue = currentTemp(weather)
  if (salentoValue == null) return null
  const cocoraWeather = data.weatherCocora
  const cocoraValue = currentTemp(cocoraWeather) ?? salentoValue - 4
  const code = weather?.current?.weatherCode ?? null
  const rainProb = rainProbability(weather, Date.now())
  const day = weather?.daily?.[0]
  const icon = iconForWeatherCode(code)
  const cocoraCode = cocoraWeather?.current?.weatherCode ?? null
  const cocoraRain = rainProbability(cocoraWeather, Date.now())
  return {
    color: colorForWeather(code, rainProb),
    icon,
    temp: Math.round(salentoValue),
    code,
    rainProb,
    recommendation: weatherCodeLabel(code, language),
    salento: {
      temperature: salentoValue,
      max: typeof day?.tempMax === 'number' ? day.tempMax : null,
      min: typeof day?.tempMin === 'number' ? day.tempMin : null,
      code,
      rainProb,
    },
    valleCocora: { temperature: cocoraValue, icon: iconForWeatherCode(cocoraCode), code: cocoraCode, rainProb: cocoraRain },
    updatedAt: data.generatedAt || weather?.current?.time || null,
  }
}
