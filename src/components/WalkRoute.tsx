import { useEffect, useState } from 'react'
import { estimateDistance, estimateWalk, getWalkTime, WalkResult } from '../services/walkTime'

const formatDist = (m: number) => (m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`)

interface WalkRouteProps {
  from: [number, number]
  to: [number, number]

  distM: number

  bearing: string
}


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
