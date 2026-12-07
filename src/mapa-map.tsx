import { useEffect, useMemo, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './mapa-map.css'
import { dataService } from './services/dataService'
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

export default function MapaInteractivo() {
  const [markers, setMarkers] = useState<MapMarker[]>([])
  const [places, setPlaces] = useState<Map<number, Place>>(new Map())
  const [activeType, setActiveType] = useState<string>('Todos')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [fitNonce, setFitNonce] = useState(0)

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
        </div>
      </div>

      <div className="salmap-frame">
        {loading ? (
          <div className="salmap-loading">
            <div className="salmap-spinner" />
            <p>Cargando el mapa de Salento…</p>
          </div>
        ) : (
          <MapContainer center={DEFAULT_CENTER} zoom={15} scrollWheelZoom style={{ height: '100%', width: '100%' }} className="salmap-leaflet">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              maxZoom={19}
            />
            <FitBounds points={points} nonce={fitNonce} />
            {filtered.map((marker) => {
              const place = placeFor(marker)
              const wa = whatsappLink(place)
              return (
                <Marker key={`${marker.id}-${marker.coord.join(',')}`} position={marker.coord} icon={pinIcon(marker)}>
                  <Popup className="salmap-popup">
                    <div className="salmap-popup-card">
                      <span className="salmap-popup-type">{marker.type}</span>
                      <strong className="salmap-popup-title">{marker.label}</strong>
                      {marker.note && <p className="salmap-popup-note">{marker.note}</p>}
                      <div className="salmap-popup-actions">
                        {place && (
                          <a className="salmap-popup-btn primary" href={placePageHref(place)}>Ver ficha →</a>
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
        <span className="salmap-offline">📴 Funciona sin internet una vez cargado</span>
      </div>
    </div>
  )
}
