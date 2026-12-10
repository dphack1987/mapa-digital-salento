import { useEffect, useState } from 'react'
import { estimateDistance, estimateWalk, getWalkTime, WalkResult } from '../services/walkTime'

const formatDist = (m: number) => (m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`)

interface WalkRouteProps {
  from: [number, number]
  to: [number, number]
  /** Distancia directa (haversine) en metros */
  distM: number
  /** Punto cardinal del rumbo directo */
  bearing: string
}

/**
 * Línea "📍 A X · rumbo Y · ~N min a pie (+Z m desnivel)" del popup.
 * Muestra al instante la estimación andina (recta × circunvalación, ~4 km/h)
 * y se actualiza sola con la ruta real por senderos de OSRM + elevación cuando hay red.
 */
export default function WalkRoute({ from, to, distM, bearing }: WalkRouteProps) {
  const [route, setRoute] = useState<WalkResult | null>(null)

  useEffect(() => {
    let alive = true
    getWalkTime(from[0], from[1], to[0], to[1]).then((r) => {
      if (alive) setRoute(r)
    })
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from[0], from[1], to[0], to[1]])

  const d = route?.distanceM ?? Math.round(estimateDistance(distM))
  const min = route?.minutes ?? estimateWalk(distM)
  const elevGain = route?.elevationGainM ?? null
  const elevText = elevGain ? ` (+${elevGain} m desnivel)` : ''
  return (
    <p className="salmap-popup-geo">
      📍 A {formatDist(d)} · rumbo {bearing} · ~{min} min a pie{elevText}
    </p>
  )
}
