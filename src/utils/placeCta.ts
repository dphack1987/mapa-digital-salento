import { translationService } from '../services/translationService'

export type PlaceCtaKind = 'menu' | 'reserve' | 'info'

export function placeCtaKind(type: string | undefined): PlaceCtaKind {
  const value = String(type || '')
  if (/restaurant|gastrono|restaurante|caf[eé]s?\b|café/i.test(value)) return 'menu'
  if (/alojamiento|hotel|camping|hospedaje|hostal|hostel|finca hotel/i.test(value)) return 'reserve'
  return 'info'
}

export function placeCtaLabel(type: string | undefined): string {
  const kind = placeCtaKind(type)
  if (kind === 'menu') return translationService.translate('map.viewMenu', 'Ver menú')
  if (kind === 'reserve') return translationService.translate('map.viewReserve', 'Reservar ya')
  return translationService.translate('map.viewInfo', 'Ver información')
}

export function markerCtaLabel(type: string | undefined): string {
  const value = String(type || '')
  if (/restaurant|gastrono|restaurante/i.test(value)) return translationService.translate('map.viewMenu', 'Ver menú')
  if (/alojamiento|hotel|camping|hospedaje/i.test(value)) return translationService.translate('map.viewReserve', 'Reservar ya')
  return translationService.translate('map.viewInfo', 'Ver información')
}
