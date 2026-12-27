import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { MapPin, Minus, Plus } from 'lucide-react'
import type { MapMarker, Place } from '../../types'
import { markerCtaLabel } from '../../utils/placeCta'
import translationService from '../../services/translationService'
import ga4Service from '../../services/ga4Service'

const tr = (key: string, fallback?: string): string => translationService.translate(key, fallback)

type MapLabels = {
  viewMenu: string
  viewReserve: string
  viewInfo: string
}

type HomeMapProps = {
  markers: MapMarker[]
  places: Place[]
  labels: MapLabels
  ariaLabel: string
  onSelectPlace: (place: Place) => void
}

function MapControls() {
  const map = useMap()

  function locateUser() {
    map.locate({ setView: true, maxZoom: 17 })
    ga4Service.trackEvent('map_locate_user', {})
  }

  function handleZoomIn() {
    map.zoomIn()
    ga4Service.trackEvent('map_zoom_in', {})
  }

  function handleZoomOut() {
    map.zoomOut()
    ga4Service.trackEvent('map_zoom_out', {})
  }

  return (
    <div className="map-controls">
      <button onClick={handleZoomIn} aria-label={tr('map.zoomIn', 'Acercar mapa')}><Plus size={17} /></button>
      <button onClick={handleZoomOut} aria-label={tr('map.zoomOut', 'Alejar mapa')}><Minus size={17} /></button>
      <button onClick={locateUser} aria-label={tr('map.myLocation', 'Usar mi ubicación')}><MapPin size={17} /></button>
    </div>
  )
}

export default function HomeMap({ markers, places, labels, ariaLabel, onSelectPlace }: HomeMapProps) {
  const handleMarkerClick = (marker: MapMarker) => {
    const found = marker.placeId != null ? places.find((p) => p.id === marker.placeId) : undefined
    if (found) {
      ga4Service.trackPlaceView(
        String(found.id),
        found.name,
        found.type || 'unknown',
        found.badge === 'Verificado'
      )
    }
  }

  const handlePopupAction = (marker: MapMarker) => {
    const found = marker.placeId != null ? places.find((p) => p.id === marker.placeId) : undefined
    if (found) {
      ga4Service.trackEvent('map_marker_action', {
        place_id: String(found.id),
        place_name: found.name,
        place_type: found.type || 'unknown',
        action_type: markerCtaLabel(marker.type)
      })
      onSelectPlace(found)
    }
  }

  return (
    <div className="map-visual" aria-label={ariaLabel}>
      <MapContainer center={[4.65746762702703, -75.5727757405405]} zoom={16} scrollWheelZoom={false} className="leaflet-map">
        <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {markers.map((marker) => (
          <CircleMarker
            key={marker.label}
            center={marker.coord}
            radius={marker.tone === 'yellow' ? 12 : 10}
            pathOptions={{
              color: marker.tone === 'green' ? '#56755b' : marker.tone === 'yellow' ? '#ba8a25' : '#e76c52',
              fillColor: marker.tone === 'green' ? '#56755b' : marker.tone === 'yellow' ? '#e8bb58' : '#e76c52',
              fillOpacity: 0.9,

              dashArray: marker.tone === 'green' ? '5 3' : marker.tone === 'yellow' ? '1 3' : undefined,
              weight: 3
            }}
            eventHandlers={{
              click: () => handleMarkerClick(marker)
            }}
          >
            <Popup>
              <strong>{marker.label}</strong><br />
              <span>{marker.type} · Salento</span><br />
              <button
                className="popup-action"
                onClick={() => handlePopupAction(marker)}
              >
                {markerCtaLabel(marker.type) === 'Ver menú'
                  ? labels.viewMenu
                  : markerCtaLabel(marker.type) === 'Reservar ya'
                    ? labels.viewReserve
                    : labels.viewInfo}{' '}
                <span aria-hidden="true">→</span>
              </button>
            </Popup>
          </CircleMarker>
        ))}
        <MapControls />
      </MapContainer>
    </div>
  )
}
