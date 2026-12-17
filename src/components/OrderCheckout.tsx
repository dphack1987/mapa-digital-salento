import { useState } from 'react'
import { X, MessageSquare, CreditCard, Banknote, Smartphone, Hotel as HotelIcon, MapPin } from 'lucide-react'
import type { MenuItem } from './InteractiveMenu'
import type { Currency, Hotel } from '../types'
import currencyService from '../services/currencyService'
import translationService from '../services/translationService'

const tr = (key: string, fallback?: string): string => translationService.translate(key, fallback)

type PaymentMethod = 'efectivo' | 'nequi' | 'daviplata'
type DeliveryType = 'hotel' | 'address'

type CheckoutItem = MenuItem & { quantity: number; note?: string; price: number }

type OrderCheckoutProps = {
  items: CheckoutItem[]
  totalCOP: number
  placeName: string
  whatsapp: string
  hotels?: Hotel[]
  currency?: Currency
  onClose: () => void
}

function formatCOP(value: number): string {
  return `$${value.toLocaleString('es-CO')}`
}

const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; icon: typeof Banknote; color: string }[] = [
  { id: 'efectivo', label: 'Efectivo', icon: Banknote, color: '#56755b' },
  { id: 'nequi', label: 'Nequi', icon: Smartphone, color: '#9b59b6' },
  { id: 'daviplata', label: 'Daviplata', icon: CreditCard, color: '#3498db' },
]

function buildOrderMessage(
  items: CheckoutItem[],
  totalCOP: number,
  placeName: string,
  buyerName: string,
  phone: string,
  address: string,
  paymentMethod: PaymentMethod,
  generalNotes: string
): string {
  const lines: string[] = []

  lines.push(`🍽️ *PEDIDO — ${placeName}*`)
  lines.push('')

  lines.push(`👤 *${buyerName}*`)
  lines.push(`📞 *${phone}*`)
  lines.push('')

  lines.push('🛒 *Ítems:*')
  items.forEach((item, i) => {
    const lineTotal = item.price * item.quantity
    lines.push(`${i + 1}. ${item.name} x${item.quantity} — ${formatCOP(lineTotal)}`)
    if (item.note) {
      lines.push(`   📝 ${item.note}`)
    }
  })

  lines.push('')
  lines.push(`💰 *Total: ${formatCOP(totalCOP)} COP*`)

  const paymentLabels: Record<PaymentMethod, string> = {
    efectivo: '💵 Efectivo',
    nequi: '💜 Nequi',
    daviplata: '🔵 Daviplata',
  }
  lines.push(`💳 *Pago: ${paymentLabels[paymentMethod]}*`)

  lines.push('')
  lines.push(`📍 *Entrega: ${address}*`)

  if (generalNotes) {
    lines.push('')
    lines.push(`📝 *Notas: ${generalNotes}*`)
  }

  lines.push('')
  lines.push('✅ Por favor confirmar recepción de este pedido')

  return lines.join('\n')
}

export default function OrderCheckout({ items, totalCOP, placeName, whatsapp, hotels = [], currency = 'COP', onClose }: OrderCheckoutProps) {
  const [buyerName, setBuyerName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [deliveryType, setDeliveryType] = useState<DeliveryType>(hotels.length > 0 ? 'hotel' : 'address')
  const [hotelId, setHotelId] = useState('')
  const [room, setRoom] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('efectivo')
  const [generalNotes, setGeneralNotes] = useState('')
  const [sending, setSending] = useState(false)

  const selectedHotel = hotels.find((h) => h.id === hotelId)
  const deliveryAddress = deliveryType === 'hotel'
    ? [selectedHotel?.name, room.trim() ? `Hab. ${room.trim()}` : 'Recepción'].filter(Boolean).join(' · ')
    : address.trim()

  const isValid = buyerName.trim().length > 2
    && phone.trim().length >= 7
    && (deliveryType === 'hotel' ? Boolean(selectedHotel) : address.trim().length > 3)

  const totalDisplay = currency === 'COP'
    ? `${formatCOP(totalCOP)} COP`
    : `${currencyService.formatAmount(currencyService.convertFromCOP(totalCOP, currency), currency)} ≈ ${formatCOP(totalCOP)} COP`

  function handleSend() {
    if (!isValid || sending) return
    setSending(true)

    const message = buildOrderMessage(items, totalCOP, placeName, buyerName.trim(), phone.trim(), deliveryAddress, paymentMethod, generalNotes.trim())
    const digits = whatsapp.replace(/\D/g, '')
    window.open(`https://wa.me/${digits}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')

    setTimeout(() => setSending(false), 1500)
  }

  return (
    <div className="checkout-overlay" onClick={onClose}>
      <div className="checkout-modal" onClick={(e) => e.stopPropagation()}>
        <div className="checkout-header">
          <div>
            <p className="checkout-eyebrow">{items.length} {items.length === 1 ? tr('checkout.dish1', 'plato') : tr('checkout.dishN', 'platos')} · {totalDisplay}</p>
            <h2 className="checkout-title">{tr('checkout.title', 'Tu pedido')}</h2>
          </div>
          <button className="checkout-close" onClick={onClose} aria-label={tr('checkout.close', 'Cerrar')}>
            <X size={20} />
          </button>
        </div>

        <div className="checkout-body">
          <div className="checkout-section">
            <h3 className="checkout-section-title">{tr('checkout.yourData', 'Tus datos')}</h3>

            <label className="checkout-field">
              <span>{tr('checkout.name', 'Nombre completo')}</span>
              <input
                type="text"
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder={tr('checkout.namePh', 'Ej: Juan Pérez')}
                autoComplete="name"
              />
            </label>

            <label className="checkout-field">
              <span>{tr('checkout.phone', 'Teléfono')}</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={tr('checkout.phonePh', 'Ej: 300 123 4567')}
                autoComplete="tel"
              />
            </label>
          </div>

          <div className="checkout-section">
            <h3 className="checkout-section-title">{tr('checkout.delivery', '¿Dónde te lo llevamos?')}</h3>

            {hotels.length > 0 && (
              <div className="checkout-delivery-toggle" role="tablist" aria-label={tr('checkout.deliveryType', 'Tipo de entrega')}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={deliveryType === 'hotel'}
                  className={`checkout-delivery-option${deliveryType === 'hotel' ? ' is-selected' : ''}`}
                  onClick={() => setDeliveryType('hotel')}
                >
                  <HotelIcon size={16} />
                  <span>{tr('checkout.toHotel', 'A mi hotel')}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={deliveryType === 'address'}
                  className={`checkout-delivery-option${deliveryType === 'address' ? ' is-selected' : ''}`}
                  onClick={() => setDeliveryType('address')}
                >
                  <MapPin size={16} />
                  <span>{tr('checkout.otherAddress', 'Otra dirección')}</span>
                </button>
              </div>
            )}

            {deliveryType === 'hotel' && hotels.length > 0 ? (
              <>
                <label className="checkout-field">
                  <span>{tr('checkout.hotel', 'Hotel o hospedaje')}</span>
                  <select value={hotelId} onChange={(e) => setHotelId(e.target.value)}>
                    <option value="" disabled>{tr('checkout.selectHotel', 'Selecciona tu hospedaje')}</option>
                    {hotels.map((hotel) => (
                      <option key={hotel.id} value={hotel.id}>{hotel.name}</option>
                    ))}
                  </select>
                </label>
                <label className="checkout-field">
                  <span>{tr('checkout.room', 'Habitación (opcional)')}</span>
                  <input
                    type="text"
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                    placeholder={tr('checkout.roomPh', 'Ej: 204 — si no, entregamos en recepción')}
                  />
                </label>
                <p className="checkout-hotel-note">{tr('checkout.hotelNote', '🏨 El restaurante confirma contigo la entrega directo a tu habitación. Pago al recibir.')}</p>
              </>
            ) : (
              <label className="checkout-field">
                <span>{tr('checkout.address', 'Dirección de entrega')}</span>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={tr('checkout.addressPh', 'Ej: Boquía, vereda cerca al puente')}
                  rows={2}
                />
              </label>
            )}
          </div>

          <div className="checkout-section">
            <h3 className="checkout-section-title">{tr('checkout.payment', 'Método de pago')}</h3>
            <div className="checkout-payments">
              {PAYMENT_OPTIONS.map((opt) => {
                const Icon = opt.icon
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`checkout-payment-btn${paymentMethod === opt.id ? ' is-selected' : ''}`}
                    onClick={() => setPaymentMethod(opt.id)}
                    style={{ '--pay-color': opt.color } as React.CSSProperties}
                  >
                    <Icon size={18} />
                    <span>{opt.id === 'efectivo' ? tr('checkout.cash', 'Efectivo') : opt.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="checkout-section">
            <h3 className="checkout-section-title">{tr('checkout.summary', 'Resumen del pedido')}</h3>
            <div className="checkout-summary">
              {items.map((item) => (
                <div key={item.id} className="checkout-summary-item">
                  <span className="checkout-summary-qty">{item.quantity}x</span>
                  <span className="checkout-summary-name">{item.name}</span>
                  <span className="checkout-summary-price">{currency && currency !== 'COP' ? currencyService.formatAmount(currencyService.convertFromCOP(item.price * item.quantity, currency), currency) : formatCOP(item.price * item.quantity)}</span>
                </div>
              ))}
              <div className="checkout-summary-total">
                <span>{tr('checkout.total', 'Total')}</span>
                <span>{totalDisplay}</span>
              </div>
            </div>
          </div>

          <div className="checkout-section">
            <label className="checkout-field">
              <span>{tr('checkout.notes', 'Notas generales (opcional)')}</span>
              <textarea
                value={generalNotes}
                onChange={(e) => setGeneralNotes(e.target.value)}
                placeholder={tr('checkout.notesPh', 'Ej: Sin picante, llegada rápida...')}
                rows={2}
              />
            </label>
          </div>
        </div>

        <div className="checkout-footer">
          <button
            type="button"
            className="checkout-submit"
            onClick={handleSend}
            disabled={!isValid || sending}
          >
            <MessageSquare size={16} />
            <span>{sending ? tr('checkout.sending', 'Abriendo WhatsApp...') : tr('checkout.send', 'Enviar pedido por WhatsApp')}</span>
          </button>
          {!isValid && (
            <p className="checkout-hint">{tr('checkout.hint', 'Completa nombre, teléfono y dirección para continuar')}</p>
          )}
        </div>
      </div>
    </div>
  )
}
