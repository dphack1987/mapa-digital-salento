import { getSafetyData, weatherCodeLabel, type SafetyWeather } from './safetyDataService'

export interface HomeWeather {
  color: 'green' | 'yellow' | 'red'
  icon: string
  temp: number | null
  code: number | null
  rainProb: number | null
  recommendation: string
  salento: { temperature: number; max: number | null; min: number | null }
  valleCocora: { temperature: number; icon: string }
  updatedAt: string | null
}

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

export async function getHomeWeather(language: string = 'es'): Promise<HomeWeather | null> {
  const data = await getSafetyData()
  const weather = data.weather
  const salentoValue = currentTemp(weather)
  if (salentoValue == null) return null
  const cocoraValue = currentTemp(data.weatherCocora) ?? salentoValue - 4
  const code = weather?.current?.weatherCode ?? null
  const rainProb = rainProbability(weather, Date.now())
  const day = weather?.daily?.[0]
  const icon = iconForWeatherCode(code)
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
    },
    valleCocora: { temperature: cocoraValue, icon },
    updatedAt: data.generatedAt || weather?.current?.time || null,
  }
}
