import { useMemo, useState } from 'react'
import { MapPin, MessageCircle } from 'lucide-react'
import type { Place } from '../types'
import { estimateDistance, estimateWalk, haversineM } from '../services/walkTime'
import translationService from '../services/translationService'

const tr = (key: string, fallback?: string): string => translationService.translate(key, fallback)

const SALENTO_PLAZA = { lat: 4.6385, lng: -75.5645 }

type Phase = 'morning' | 'midday' | 'afternoon' | 'evening'
type PlanId = 'oneday' | 'twodays' | 'family' | 'couple' | 'friends'

type StepTip = { key: string; fallback: string }

type Step = {
  phase: Phase
  emoji: string
  type: Place['type']
  match: string[]
  tips?: StepTip[]
}

type Plan = {
  id: PlanId
  icon: string
  titleFallback: string
  descFallback: string
  steps: Step[]
}

const PHASE_TIME: Record<Phase, string> = {
  morning: '07:30',
  midday: '12:30',
  afternoon: '15:00',
  evening: '18:00',
}

const PHASE_FALLBACK: Record<Phase, string> = {
  morning: 'Mañana',
  midday: 'Mediodía',
  afternoon: 'Tarde',
  evening: 'Noche',
}

const TIP_COCORA: StepTip = { key: 'itineraries.tipCocora', fallback: 'Ve antes de las 9:00: menos fila de jeeps y senderos más tranquilos.' }
const TIP_LUNCH: StepTip = { key: 'itineraries.tipLunch', fallback: 'Almuerza entre 12:00 y 13:30 para evitar esperas; prueba la trucha.' }
const TIP_COFFEE: StepTip = { key: 'itineraries.tipCoffee', fallback: 'La mejor luz para el café y el pueblo es a media tarde.' }
const TIP_SUNSET: StepTip = { key: 'itineraries.tipSunset', fallback: 'Llega 30 minutos antes del atardecer para coger buen sitio.' }
const TIP_ALTERNATIVES: StepTip = { key: 'itineraries.tipAlternatives', fallback: 'Si el valle está lleno, prueba el Mirador del Cóndor o la Cascada Santa Rita.' }

const PLANS: Plan[] = [
  {
    id: 'oneday',
    icon: '🌅',
    titleFallback: 'Salento en 1 día',
    descFallback: 'Lo esencial: Valle del Cocora, almuerzo local, café y atardecer.',
    steps: [
      { phase: 'morning', emoji: '🌴', type: 'Atractivos Turísticos', match: ['cocora', 'sendero'], tips: [TIP_COCORA, TIP_ALTERNATIVES] },
      { phase: 'midday', emoji: '🍽️', type: 'Restaurantes', match: ['trucha', 'típic', 'casona', 'fonda'], tips: [TIP_LUNCH] },
      { phase: 'afternoon', emoji: '☕', type: 'Cafés', match: ['café', 'cafe'], tips: [TIP_COFFEE] },
      { phase: 'evening', emoji: '🌄', type: 'Atractivos Turísticos', match: ['mirador', 'cruz'], tips: [TIP_SUNSET] },
    ],
  },
  {
    id: 'twodays',
    icon: '🗺️',
    titleFallback: '2–3 días en Salento',
    descFallback: 'Pueblo, miradores, Cocora y cascadas sin correr.',
    steps: [
      { phase: 'morning', emoji: '🏛️', type: 'Atractivos Turísticos', match: ['plaza', 'parque principal', 'bolívar'] },
      { phase: 'afternoon', emoji: '🌄', type: 'Atractivos Turísticos', match: ['mirador', 'cruz'], tips: [TIP_SUNSET] },
      { phase: 'morning', emoji: '🌴', type: 'Atractivos Turísticos', match: ['cocora', 'sendero'], tips: [TIP_COCORA, TIP_ALTERNATIVES] },
      { phase: 'afternoon', emoji: '💦', type: 'Atractivos Turísticos', match: ['cascada', 'santa rita'] },
    ],
  },
  {
    id: 'family',
    icon: '👨‍👩‍👧',
    titleFallback: 'En familia',
    descFallback: 'Ritmo suave, espacios abiertos y planes para todas las edades.',
    steps: [
      { phase: 'morning', emoji: '🌳', type: 'Atractivos Turísticos', match: ['vida es bella', 'parque', 'mirador'] },
      { phase: 'midday', emoji: '🍽️', type: 'Restaurantes', match: ['trucha', 'típic', 'fonda'], tips: [TIP_LUNCH] },
      { phase: 'afternoon', emoji: '☕', type: 'Coffee Tours', match: ['café', 'coffee', 'finca'] },
      { phase: 'evening', emoji: '🍰', type: 'Cafés', match: ['café', 'postre'] },
    ],
  },
  {
    id: 'couple',
    icon: '💞',
    titleFallback: 'En pareja',
    descFallback: 'Cocora temprano, buena mesa y atardecer en el mirador.',
    steps: [
      { phase: 'morning', emoji: '🌴', type: 'Atractivos Turísticos', match: ['cocora', 'sendero'], tips: [TIP_COCORA, TIP_ALTERNATIVES] },
      { phase: 'midday', emoji: '🍽️', type: 'Restaurantes', match: ['trucha', 'típic', 'casona'] },
      { phase: 'evening', emoji: '🌄', type: 'Atractivos Turísticos', match: ['mirador', 'cruz'], tips: [TIP_SUNSET] },
      { phase: 'afternoon', emoji: '🥂', type: 'Restaurante Bar', match: ['bar', 'vino', 'cóctel'] },
    ],
  },
  {
    id: 'friends',
    icon: '🎒',
    titleFallback: 'Con amigos',
    descFallback: 'Cabalgata, cascadas y noche en la Calle Real.',
    steps: [
      { phase: 'morning', emoji: '🐴', type: 'Atractivos Turísticos', match: ['cabalgata', 'cabalgatas'] },
      { phase: 'midday', emoji: '🍽️', type: 'Restaurantes', match: ['trucha', 'típic', 'fonda'], tips: [TIP_LUNCH] },
      { phase: 'afternoon', emoji: '💦', type: 'Atractivos Turísticos', match: ['cascada', 'santa rita'] },
      { phase: 'evening', emoji: '🎶', type: 'Restaurante Bar', match: ['bar', 'música', 'cerveza'] },
    ],
  },
]

function normalize(value: string): string {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

function pickPlace(places: Place[], step: Step): Place | null {
  const pool = places.filter((place) => place.type === step.type && place.active !== false)
  const candidates = pool.length ? pool : places.filter((place) => place.type === step.type)
  if (!candidates.length) return null
  const keywords = step.match.map(normalize)
  const score = (place: Place) => {
    const haystack = normalize(`${place.name} ${(place.tags || []).join(' ')} ${place.description || ''}`)
    let total = Number(place.rating) || 0
    for (const keyword of keywords) if (haystack.includes(keyword)) total += 10
    return total
  }
  return candidates.reduce((best, place) => (score(place) > score(best) ? place : best), candidates[0])
}

function directionsUrl(place: Place): string {
  const loc = place.location
  const destination = loc && typeof loc.lat === 'number' && typeof loc.lng === 'number'
    ? `${loc.lat},${loc.lng}`
    : encodeURIComponent(loc?.address || `${place.name}, Salento, Quindío`)
  return `https://www.google.com/maps/dir/?api=1&destination=${destination}`
}

function moveInfo(place: Place | null, previous: Place | null, origin?: { lat: number; lng: number } | null): { mode: string; minutes: number } | null {
  const to = place?.location
  if (!to) return null
  const from = previous?.location ?? origin ?? SALENTO_PLAZA
  const straight = haversineM(from.lat, from.lng, to.lat, to.lng)
  if (straight < 80) return null
  if (straight <= 1500) return { mode: '🚶', minutes: estimateWalk(straight) }
  return { mode: '🚙', minutes: Math.max(5, Math.round((estimateDistance(straight) / 1000 / 20) * 60)) }
}

export default function Itineraries({ places, onAskChucho, origin }: { places: Place[]; onAskChucho: () => void; origin?: { lat: number; lng: number } | null }) {
  const [activeId, setActiveId] = useState<PlanId>('oneday')
  const plan = PLANS.find((item) => item.id === activeId) ?? PLANS[0]

  const resolved = useMemo(() => {
    let previous: Place | null = null
    return plan.steps.map((step) => {
      const place = pickPlace(places, step)
      const move = moveInfo(place, previous, origin)
      if (place) previous = place
      return { step, place, move }
    })
  }, [places, plan, origin])

  return (
    <section className="itineraries-section" id="itinerarios" aria-labelledby="itineraries-title">
      <div className="itineraries-inner">
        <p className="eyebrow">{tr('itineraries.eyebrow', 'Rutas sugeridas')}</p>
        <div className="itineraries-head">
          <div>
            <h2 id="itineraries-title">{tr('itineraries.title', 'Itinerarios para tu viaje')}</h2>
            <p className="itineraries-lead">{tr('itineraries.subtitle', 'Planes armados con lugares reales de Salento. Toca una ruta y síguela paso a paso; pídele a Don Chucho que la ajuste a tu tiempo.')}</p>
          </div>
          <button type="button" className="dark-button itinerary-cta" onClick={onAskChucho}>
            <MessageCircle size={15} aria-hidden="true" /> {tr('itineraries.planCta', 'Armar mi plan con Don Chucho')}
          </button>
        </div>

        <div className="itinerary-tabs" role="group" aria-label={tr('itineraries.tabsAria', 'Elegir itinerario')}>
          {PLANS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`itinerary-tab${item.id === plan.id ? ' is-active' : ''}`}
              aria-pressed={item.id === plan.id}
              onClick={() => setActiveId(item.id)}
            >
              <span aria-hidden="true">{item.icon}</span> {tr(`itineraries.${item.id}Title`, item.titleFallback)}
            </button>
          ))}
        </div>

        <div className="itinerary-panel">
          <div className="itinerary-summary">
            <h3>{tr(`itineraries.${plan.id}Title`, plan.titleFallback)}</h3>
            <p>{tr(`itineraries.${plan.id}Desc`, plan.descFallback)}</p>
          </div>
          {places.length > 0 ? (
            <ol className="itinerary-steps">
              {resolved.map(({ step, place, move }, index) => (
                <li key={`${plan.id}-${index}`} className={`itinerary-step itinerary-step-${step.phase}`}>
                  <div className="itinerary-step-time">
                    <span className="itinerary-step-emoji" aria-hidden="true">{step.emoji}</span>
                    <strong>{PHASE_TIME[step.phase]}</strong>
                    <small>{tr(`itineraries.${step.phase}`, PHASE_FALLBACK[step.phase])}</small>
                  </div>
                  <div className="itinerary-step-body">
                    <h4>{place ? place.name : '…'}</h4>
                    {place && (
                      <small>
                        {tr(`categories.${place.type}`, place.type)}
                        {place.location?.address ? ` · ${place.location.address}` : ''}
                      </small>
                    )}
                    {step.tips?.map((tip) => <p key={tip.key} className="itinerary-tip">💡 {tr(tip.key, tip.fallback)}</p>)}
                  </div>
                  <div className="itinerary-step-side">
                    {move && <span className="itinerary-move">{move.mode} ~{move.minutes} min</span>}
                    {place && (
                      <a
                        className="itinerary-dir"
                        href={directionsUrl(place)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={tr('detail.directionsAria', 'Cómo llegar a {name}').replace('{name}', place.name)}
                      >
                        <MapPin size={13} aria-hidden="true" /> {tr('detail.directions', 'Cómo llegar')}
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="itinerary-loading" aria-hidden="true">…</p>
          )}
        </div>
      </div>
    </section>
  )
}
