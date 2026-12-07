import { describe, it } from 'vitest'
import { answerDonChucho } from './donChuchoBrain'

const QUERIES = [
  'hola', 'buenas', 'gracias',
  'qué hacer en Salento', 'plan de 3 días', 'itinerario',
  'cómo llego a Cocora', 'cómo llego al valle del cocora', 'distancia a Cocora',
  'cuánto cuesta el café', 'dónde comer trucha', 'mejores restaurantes',
  'hoteles baratos', 'dónde dormir', 'hostal', 'finca hotel',
  'cabalgata', 'reservar cabalgata', 'coffee tour', 'tour del café',
  'cascada', 'cuánto cuesta entrar a Cocora', 'entrada valle',
  'clima', 'va a llover', 'qué llevar', 'ropa',
  'transporte', 'cómo me muevo', 'taxi', 'bus', 'alquiler moto', 'willys',
  'artesanías', 'dónde comprar', 'mercado',
  'fiestas', 'festival', 'diciembre', 'semana santa',
  'seguridad', 'es seguro de noche', 'policía',
  'wifi', 'internet', 'sim card', 'dólar', 'euros', 'cambio',
  'agua', 'botella', 'hielo',
  'iglesia', 'historia de Salento', 'arquitectura',
  'atardecer', 'mirador', 'fotos', 'selfie',
  'perro', 'mascota',
  'niños', 'familia', 'pareja', 'romántico', 'luna de miel',
  'ayuda', 'no entiendo', 'más', 'y qué más', 'cuánto cuesta', 'dónde',
  'barranquismo', 'parapente', 'bicicleta', 'senderismo',
  'comprar café', 'suvenir', 'postre', 'arequipe',
  'farmacia', 'médico', 'urgencias', 'hospital',
  'aeropuerto', 'Pereira', 'cómo llegar desde Pereira',
  'mañana', 'hoy', 'fin de semana',
  '¿me recomiendas algo?', 'qué me recomiendas', 'sugerencias',
]

describe('Don Chucho brain coverage', () => {
  it('evalúa respuestas', () => {
    const stats = { confident: 0, knowledge: 0, context: 0, smalltalk: 0, fallback: 0, place: 0 }
    for (const q of QUERIES) {
      const r = answerDonChucho(q, 'es')
      stats[r.source as keyof typeof stats] = (stats[r.source as keyof typeof stats] || 0) + 1
      const flag = r.source === 'fallback' ? '  <<< FALLBACK' : ''
      console.log(`[${r.source}/${r.confident ? 'conf' : 'low'}] "${q}" -> ${r.text.slice(0, 90).replace(/\n/g, ' ')}${flag}`)
    }
    console.log('STATS:', JSON.stringify(stats))
  })
})
