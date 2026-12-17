import type { Place } from '../types'

export function whatsappLink(place?: Place): string | null {
  const wa = place?.contact?.whatsapp || place?.contact?.phone
  if (!wa) return null
  const digits = wa.replace(/\D/g, '')
  const intl = digits.startsWith('57') ? digits : `57${digits.replace(/^0+/, '')}`
  if (!/^57\d{9,10}$/.test(intl)) return null
  return `https://wa.me/${intl}?text=${encodeURIComponent(`Hola, vi ${place!.name} en el mapa de Salento a la Mano y quiero más información`)}`
}
