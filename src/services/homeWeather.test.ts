import { afterEach, describe, expect, it, vi } from 'vitest'

const salentoWeather = {
  current: {
    time: '2026-12-18T10:45',
    temperature: 22.4,
    feelsLike: 25.5,
    humidity: 69,
    precipitation: 0.15,
    weatherCode: 53,
    windSpeed: 9.3,
    windGusts: 26.6,
  },
  hourly: [] as any[],
  daily: [
    { date: '2026-12-18', weatherCode: 53, tempMax: 24.1, tempMin: 14.2, precipProbMax: 55 },
  ],
}

const cocoraWeather = {
  current: { ...salentoWeather.current, temperature: 17.6, weatherCode: 3 },
  hourly: [] as any[],
  daily: [],
}

function makePayload(weather: any, weatherCocora: any = null) {
  return {
    generatedAt: '2026-12-18T10:50:00.000Z',
    location: { name: 'Salento, Quindío, Colombia', lat: 4.636, lng: -75.567 },
    weather,
    weatherCocora,
  }
}

async function loadService(payload: any) {
  vi.resetModules()
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => payload })))
  return await import('./homeWeather')
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('homeWeather', () => {
  it('builds the home weather from real safety data', async () => {
    const now = Date.now()
    const hourly = [
      { time: new Date(now - 1800_000).toISOString(), temp: 22, precipProb: 30, weatherCode: 53 },
      { time: new Date(now + 3600_000).toISOString(), temp: 21, precipProb: 70, weatherCode: 61 },
      { time: new Date(now + 7200_000).toISOString(), temp: 20, precipProb: 45, weatherCode: 61 },
    ]
    const payload = makePayload({ ...salentoWeather, hourly }, cocoraWeather)
    const { getHomeWeather } = await loadService(payload)
    const result = await getHomeWeather('en')

    expect(result).not.toBeNull()
    expect(result?.temp).toBe(22)
    expect(result?.salento.max).toBe(24.1)
    expect(result?.salento.min).toBe(14.2)
    expect(result?.valleCocora.temperature).toBe(17.6)
    expect(result?.rainProb).toBe(70)
    expect(result?.color).toBe('yellow')
    expect(result?.code).toBe(53)
    expect(result?.icon).toBe('🌦️')
    expect(result?.recommendation).toBe('drizzle')
    expect(result?.updatedAt).toBe('2026-12-18T10:50:00.000Z')
  })

  it('falls back to salento minus 4 degrees when Cocora is missing', async () => {
    const payload = makePayload(salentoWeather, null)
    const { getHomeWeather } = await loadService(payload)
    const result = await getHomeWeather()
    expect(result?.valleCocora.temperature).toBe(18.4)
    expect(result?.rainProb).toBe(55)
    expect(result?.icon).toBe('🌦️')
  })

  it('returns null when there is no weather data', async () => {
    const { getHomeWeather } = await loadService(makePayload(null, null))
    expect(await getHomeWeather()).toBeNull()
  })

  it('maps weather codes to icons and colors', async () => {
    const { iconForWeatherCode, colorForWeather } = await loadService(makePayload(null))
    expect(iconForWeatherCode(0)).toBe('☀️')
    expect(iconForWeatherCode(2)).toBe('🌤️')
    expect(iconForWeatherCode(3)).toBe('☁️')
    expect(iconForWeatherCode(45)).toBe('🌫️')
    expect(iconForWeatherCode(65)).toBe('🌧️')
    expect(iconForWeatherCode(81)).toBe('⛈️')
    expect(iconForWeatherCode(95)).toBe('⛈️')
    expect(colorForWeather(0, 10)).toBe('green')
    expect(colorForWeather(53, 40)).toBe('yellow')
    expect(colorForWeather(65, 20)).toBe('red')
    expect(colorForWeather(95, 80)).toBe('red')
    expect(colorForWeather(2, 65)).toBe('yellow')
  })
})
