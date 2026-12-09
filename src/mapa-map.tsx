import { useEffect, useMemo, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './mapa-map.css'
import { dataService } from './services/dataService'
import OfflinePack from './components/OfflinePack'
import { AR_PALM_MODEL_URL, isIOSDevice } from './utils/platform'
import type { MapMarker, Place } from './types'

const TYPE_META: Record<string, { emoji: string; color: string }> = {
  'Turístico': { emoji: '🏔️', color: '#56755b' },
  'Gastronómico': { emoji: '🍽️', color: '#c0563a' },
  'Comercial': { emoji: '🛍️', color: '#8a6d3b' },
  'Alojamiento': { emoji: '🏨', color: '#3e6f9e' },
  'Servicio': { emoji: '🚐', color: '#4a90a4' },
}

const TONE_COLORS: Record<string, string> = {
  primary: '#3e6f9e',
  success: '#56755b',
  warning: '#ba8a25',
  danger: '#c0392b',
  info: '#3d8b8b',
  coral: '#e76c52',
  green: '#56755b',
  yellow: '#d4a017',
  secondary: '#8a8578',
}

const DEFAULT_CENTER: [number, number] = [4.65746762702703, -75.5727757405405]

const TRAIL_GPX_URL = '/pautas/reserva-natural-cascadas-de-santa-rita/cascadas-santa-rita-salento-colombia-.gpx'

function providerSlug(name: string) {
  return name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function placePageHref(place: Place): string {
  if (place.actionTarget?.viewUrl) return place.actionTarget.viewUrl
  const slug = place.brandSlug || providerSlug(place.name)
  return `/paginas-pautantes/${slug}/`
}

function pinIcon(marker: MapMarker): L.DivIcon {
  const meta = TYPE_META[marker.type] || { emoji: '📍', color: '#8a8578' }
  const color = TONE_COLORS[marker.tone] || meta.color
  return L.divIcon({
    className: 'map-pin-wrap',
    html: `<div class="map-pin" style="--pin-color:${color}"><span class="map-pin-dot">${meta.emoji}</span></div>`,
    iconSize: [34, 42],
    iconAnchor: [17, 40],
    popupAnchor: [0, -38],
  })
}

function userIcon(): L.DivIcon {
  return L.divIcon({
    className: 'salmap-user-wrap',
    html: '<div class="salmap-user-dot"><span></span></div>',
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  })
}

function endpointIcon(color: string, emoji: string): L.DivIcon {
  return L.divIcon({
    className: 'map-pin-wrap',
    html: `<div class="map-pin" style="--pin-color:${color}"><span class="map-pin-dot">${emoji}</span></div>`,
    iconSize: [34, 42],
    iconAnchor: [17, 40],
    popupAnchor: [0, -38],
  })
}

function FitBounds({ points, nonce }: { points: [number, number][]; nonce: number }) {
  const map = useMap()
  const done = useRef(0)
  useEffect(() => {
    if (points.length === 0 || done.current === nonce) return
    done.current = nonce
    if (points.length === 1) {
      map.setView(points[0], 15)
    } else {
      map.fitBounds(L.latLngBounds(points), { padding: [36, 36], maxZoom: 16 })
    }
  }, [map, points, nonce])
  return null
}

function normalizeText(value: string): string {
  return value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}

function whatsappLink(place?: Place): string | null {
  const wa = place?.contact?.whatsapp || place?.contact?.phone
  if (!wa) return null
  const digits = wa.replace(/\D/g, '')
  const intl = digits.startsWith('57') ? digits : `57${digits.replace(/^0+/, '')}`
  if (!/^57\d{9,10}$/.test(intl)) return null
  return `https://wa.me/${intl}?text=${encodeURIComponent(`Hola, vi ${place!.name} en el mapa de Salento a la Mano y quiero más información`)}`
}

// ── Geo helpers (misma matemática que ARCameraView) ──────────────────
const toRad = (d: number) => (d * Math.PI) / 180
const toDeg = (r: number) => (r * 180) / Math.PI

function haversineM(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371000
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

function bearingDeg(lat1: number, lng1: number, lat2: number, lng2: number) {
  const p1 = toRad(lat1)
  const p2 = toRad(lat2)
  const dl = toRad(lng2 - lng1)
  const y = Math.sin(dl) * Math.cos(p2)
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)
  return (toDeg(Math.atan2(y, x)) + 360) % 360
}

const CARDINALS = [
  { label: 'N', deg: 0 }, { label: 'NE', deg: 45 }, { label: 'E', deg: 90 },
  { label: 'SE', deg: 135 }, { label: 'S', deg: 180 }, { label: 'SO', deg: 225 },
  { label: 'O', deg: 270 }, { label: 'NO', deg: 315 },
]
const cardinalOf = (deg: number) =>
  CARDINALS[Math.round((((deg % 360) + 360) % 360) / 45) % 8].label

const formatDist = (m: number) => (m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`)

// ── Componentes internos del mapa ────────────────────────────────────
function LocationTracker({ onFound, onError }: {
  onFound: (lat: number, lng: number, acc: number | null) => void
  onError: (msg: string) => void
}) {
  useMapEvents({
    locationfound(e) {
      onFound(e.latlng.lat, e.latlng.lng, e.accuracy ?? null)
    },
    locationerror(e) {
      onError(e.message || 'No se pudo obtener la ubicación')
    },
  })
  return null
}

function LocateButton({ onRequest }: { onRequest: () => void }) {
  const map = useMap()
  return (
    <div className="salmap-locate">
      <button
        type="button"
        onClick={() => { onRequest(); map.locate({ setView: true, maxZoom: 17 }) }}
        aria-label="Centrar en mi ubicación"
        title="Mi ubicación"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>
      </button>
    </div>
  )
}

// Sin conexión los tiles solo están garantizados hasta z17 (núcleo) / z16 (resto)
function ZoomCap({ online }: { online: boolean }) {
  const map = useMap()
  useEffect(() => {
    map.setMaxZoom(online ? 19 : 17)
  }, [map, online])
  return null
}

function TrailLayer({ points, nonce }: { points: [number, number][]; nonce: number }) {
  const map = useMap()
  const fitted = useRef(0)
  useEffect(() => {
    if (points.length < 2 || fitted.current === nonce) return
    fitted.current = nonce
    map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 16 })
  }, [map, points, nonce])
  if (points.length < 2) return null
  const start = points[0]
  const end = points[points.length - 1]
  return (
    <>
      <Polyline positions={points} pathOptions={{ color: '#2e7d4f', weight: 4, opacity: 0.85, dashArray: '8 6' }} />
      <Marker position={start} icon={endpointIcon('#56755b', '🥾')}>
        <Popup><strong>Inicio del sendero</strong><br /><span>Reserva Natural Cascadas de Santa Rita</span></Popup>
      </Marker>
      <Marker position={end} icon={endpointIcon('#c0392b', '💧')}>
        <Popup><strong>Cascadas de Santa Rita</strong><br /><span>Destino del sendero · ~2.5 km</span></Popup>
      </Marker>
    </>
  )
}

async function loadTrailPoints(): Promise<[number, number][]> {
  const res = await fetch(TRAIL_GPX_URL)
  if (!res.ok) throw new Error(`GPX ${res.status}`)
  const xml = await res.text()
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  const pts: [number, number][] = []
  for (const el of Array.from(doc.getElementsByTagName('trkpt'))) {
    const lat = parseFloat(el.getAttribute('lat') || '')
    const lon = parseFloat(el.getAttribute('lon') || '')
    if (Number.isFinite(lat) && Number.isFinite(lon)) pts.push([lat, lon])
  }
  return pts
}

// Miniatura para popup: los assets de /imagenes-salento/ tienen variante -400.webp
function popupPhoto(place?: Place): string | null {
  const src = place?.photos?.[0]
  if (!src) return null
  return src.includes('/imagenes-salento/') && /\.webp$/i.test(src)
    ? src.replace(/\.webp$/i, '-400.webp')
    : src
}

export default function MapaInteractivo() {
  const [markers, setMarkers] = useState<MapMarker[]>([])
  const [places, setPlaces] = useState<Map<number, Place>>(new Map())
  const [activeType, setActiveType] = useState<string>('Todos')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [fitNonce, setFitNonce] = useState(0)
  const iosDevice = useMemo(() => isIOSDevice(), [])
  const [userLoc, setUserLoc] = useState<[number, number] | null>(null)
  const [userAcc, setUserAcc] = useState<number | null>(null)
  const [locMsg, setLocMsg] = useState<string | null>(null)
  const [locNonce, setLocNonce] = useState(0)
  const [online, setOnline] = useState(() => navigator.onLine)
  const [trailOn, setTrailOn] = useState(false)
  const [trailPts, setTrailPts] = useState<[number, number][] | null>(null)
  const [trailLoading, setTrailLoading] = useState(false)
  const [trailNonce, setTrailNonce] = useState(0)
  const [satOn, setSatOn] = useState(false)

  useEffect(() => {
    let alive = true
    Promise.all([
      dataService.getMapMarkers().catch(() => [] as MapMarker[]),
      dataService.getPlaces().catch(() => [] as Place[]),
    ]).then(([markersData, placesData]) => {
      if (!alive) return
      const list = Array.isArray(markersData) ? markersData : []
      setMarkers(list)
      const map = new Map<number, Place>()
      for (const p of placesData || []) map.set(p.id, p)
      setPlaces(map)
      setLoading(false)
      setFitNonce((n) => n + 1)
    })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    const up = () => setOnline(true)
    const down = () => setOnline(false)
    window.addEventListener('online', up)
    window.addEventListener('offline', down)
    return () => {
      window.removeEventListener('online', up)
      window.removeEventListener('offline', down)
    }
  }, [])

  const toggleTrail = async () => {
    if (trailOn) {
      setTrailOn(false)
      return
    }
    setTrailOn(true)
    if (!trailPts && !trailLoading) {
      setTrailLoading(true)
      try {
        const pts = await loadTrailPoints()
        setTrailPts(pts)
        setTrailNonce((n) => n + 1)
      } catch {
        setTrailPts(null)
        setTrailOn(false)
      } finally {
        setTrailLoading(false)
      }
    } else if (trailPts) {
      setTrailNonce((n) => n + 1)
    }
  }

  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = { Todos: markers.length }
    for (const m of markers) counts[m.type] = (counts[m.type] || 0) + 1
    return counts
  }, [markers])

  const types = useMemo(() => Object.keys(typeCounts).filter((t) => t !== 'Todos'), [typeCounts])

  const filtered = useMemo(() => {
    const q = normalizeText(query.trim())
    return markers.filter((m) => {
      if (activeType !== 'Todos' && m.type !== activeType) return false
      if (q && !normalizeText(`${m.label} ${m.note || ''}`).includes(q)) return false
      return true
    })
  }, [markers, activeType, query])

  const points = useMemo(() => filtered.map((m) => m.coord), [filtered])
  const placeFor = (marker: MapMarker) => (marker.placeId != null ? places.get(marker.placeId) : undefined)

  const requestLocation = () => {
    setLocMsg(null)
    if (!navigator.geolocation) {
      setLocMsg('Este dispositivo no soporta geolocalización')
      return
    }
    setLocNonce((n) => n + 1)
  }

  return (
    <div className="salmap">
      <div className="salmap-toolbar">
        <div className="salmap-search">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar lugar en el mapa…"
            aria-label="Buscar lugar en el mapa"
          />
          {query && (
            <button type="button" className="salmap-clear" onClick={() => setQuery('')} aria-label="Limpiar búsqueda">×</button>
          )}
        </div>
        <div className="salmap-chips" role="group" aria-label="Filtrar por categoría">
          {['Todos', ...types].map((t) => (
            <button
              key={t}
              type="button"
              className={`salmap-chip${activeType === t ? ' is-active' : ''}`}
              onClick={() => {
                setActiveType(t)
                setFitNonce((n) => n + 1)
              }}
            >
              {t !== 'Todos' && <span aria-hidden="true">{TYPE_META[t]?.emoji}</span>}
              {t}
              <em>{typeCounts[t] || 0}</em>
            </button>
          ))}
          <button
            type="button"
            className={`salmap-chip salmap-chip--trail${trailOn ? ' is-active' : ''}`}
            onClick={toggleTrail}
            disabled={trailLoading}
          >
            🥾 {trailLoading ? 'Cargando…' : 'Sendero Santa Rita'}
          </button>
          <button
            type="button"
            className={`salmap-chip${satOn && online ? ' is-active' : ''}`}
            onClick={() => setSatOn((v) => !v)}
            title={online ? 'Capa satelital (Esri)' : 'Satélite disponible solo con conexión'}
          >
            🛰️ Satélite
          </button>
        </div>
        {locMsg && <p className="salmap-locmsg">{locMsg}</p>}
      </div>

      <div className="salmap-frame">
        {loading ? (
          <div className="salmap-loading">
            <div className="salmap-spinner" />
            <p>Cargando el mapa de Salento…</p>
          </div>
        ) : (
          <MapContainer center={DEFAULT_CENTER} zoom={15} scrollWheelZoom style={{ height: '100%', width: '100%' }} className="salmap-leaflet">
            {satOn && online ? (
              <TileLayer
                attribution='Imagery © Esri, Maxar, Earthstar Geographics'
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                maxZoom={19}
              />
            ) : (
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                maxZoom={19}
              />
            )}
            <FitBounds points={points} nonce={fitNonce} />
            <ZoomCap online={online} />
            <LocationTracker
              key={locNonce}
              onFound={(lat, lng, acc) => { setUserLoc([lat, lng]); setUserAcc(acc) }}
              onError={(msg) => { setUserLoc(null); setLocMsg(msg) }}
            />
            <LocateButton onRequest={requestLocation} />
            {userLoc && (
              <>
                <Circle center={userLoc} radius={userAcc ?? 30} pathOptions={{ color: '#3e6f9e', fillColor: '#3e6f9e', fillOpacity: 0.12, weight: 1.5 }} />
                <Marker position={userLoc} icon={userIcon()} zIndexOffset={1000} />
              </>
            )}
            {trailOn && trailPts && <TrailLayer points={trailPts} nonce={trailNonce} />}
            {filtered.map((marker) => {
              const place = placeFor(marker)
              const wa = whatsappLink(place)
              const photo = popupPhoto(place)
              const geo = userLoc
                ? (() => {
                    const d = haversineM(userLoc[0], userLoc[1], marker.coord[0], marker.coord[1])
                    const b = bearingDeg(userLoc[0], userLoc[1], marker.coord[0], marker.coord[1])
                    const walkMin = Math.max(1, Math.round(d / 83)) // ~5 km/h en sendero
                    return { dist: formatDist(d), card: cardinalOf(b), walkMin }
                  })()
                : null
              return (
                <Marker key={`${marker.id}-${marker.coord.join(',')}`} position={marker.coord} icon={pinIcon(marker)}>
                  <Popup className="salmap-popup">
                    <div className="salmap-popup-card">
                      <span className="salmap-popup-type">{marker.type}</span>
                      <strong className="salmap-popup-title">{marker.label}</strong>
                      {photo && <img className="salmap-popup-photo" src={photo} alt={marker.label} loading="lazy" />}
                      {marker.note && <p className="salmap-popup-note">{marker.note}</p>}
                      {geo && <p className="salmap-popup-geo">📍 A {geo.dist} · rumbo {geo.card} · ~{geo.walkMin} min a pie</p>}
                      <div className="salmap-popup-actions">
                        {place && (
                          <a className="salmap-popup-btn primary" href={placePageHref(place)}>Ver ficha →</a>
                        )}
                        {iosDevice && (
                          <a className="salmap-popup-btn ar" href={AR_PALM_MODEL_URL} rel="ar" aria-label="Ver palma de cera en realidad aumentada">🥥 AR</a>
                        )}
                        {wa && (
                          <a className="salmap-popup-btn wa" href={wa} target="_blank" rel="noreferrer">WhatsApp</a>
                        )}
                      </div>
                    </div>
                  </Popup>
                </Marker>
              )
            })}
          </MapContainer>
        )}
        {!loading && filtered.length === 0 && (
          <div className="salmap-empty">
            <p>No encontramos lugares con esos filtros.</p>
            <button type="button" onClick={() => { setActiveType('Todos'); setQuery('') }}>Ver todos los lugares</button>
          </div>
        )}
      </div>

      <div className="salmap-footer">
        <span><strong>{filtered.length}</strong> de {markers.length} lugares</span>
        <OfflinePack />
        <span className="salmap-offline">{online ? '🟢 Con conexión' : '📴 Sin internet — modo offline'}</span>
      </div>
    </div>
  )
}
