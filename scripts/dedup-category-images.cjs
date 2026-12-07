// Deduplica imagenes repetidas en las tarjetas de las paginas de categorias.
// Las imagenes que se repiten (fallback generico) se reemplazan por imagenes
// distintas de un pool por categoria, para que cada negocio tenga imagen propia.
const fs = require('fs')
const path = require('path')

const DIR = 'public/categorias'

// Pools de imagenes genericas (no de un negocio especifico)
const IMG = '/imagenes-salento/'
const BAN = '/banners/'
const POOLS = {
  'restaurantes.html': [
    'trucha y patacon.webp', 'trucha1.webp', 'truite-a-la-plancha.webp',
    'patacon.webp', 'patacon2.webp', 'patacon 3.webp', 'patacon4.webp',
    'images.webp', 'images (1).webp', 'images (2).webp',
    'Trucha-con-camarones-Salento-Quindio-1024x768.jpeg.webp'
  ].map(f => IMG + encodeURIComponent(f)),
  'restaurante-bar.html': [
    'trucha y patacon.webp', 'truite-a-la-plancha.webp', 'images.webp', 'images (1).webp',
    'patacon.webp', 'patacon2.webp'
  ].map(f => IMG + encodeURIComponent(f)),
  'cafes.html': [
    BAN + 'banner-experiencia-cafe.webp',
    IMG + 'images%20(1).webp', IMG + 'images%20(2).webp', IMG + 'images.webp',
    IMG + 'calle.webp', IMG + 'pueblo.webp'
  ],
  'alojamientos.html': [
    IMG + 'destinos-75.webp', IMG + 'salento-landscape.webp', IMG + 'pueblo.webp',
    IMG + 'valle-cocora-palmas-2.webp', IMG + 'colombia-palms.webp', IMG + 'calle.webp',
    IMG + 'iglesia.webp', BAN + 'banner-reservas.webp', IMG + '1326163759.webp',
    IMG + '631032744.webp', IMG + '653410779.webp', IMG + '1326163558.webp'
  ],
  'experiencias.html': [
    IMG + 'destinos-75.webp', IMG + 'salento-landscape.webp', IMG + 'valle-cocora-palmas-2.webp',
    IMG + 'colombia-palms.webp', IMG + 'calle.webp', IMG + 'pueblo.webp', IMG + 'iglesia.webp',
    IMG + '1326163558.webp', IMG + '631026720.webp', IMG + '653410779.webp'
  ],
  'atractivos-turisticos.html': [
    IMG + 'destinos-75.webp', IMG + 'salento-landscape.webp', IMG + 'valle-cocora-palmas-2.webp',
    IMG + 'colombia-palms.webp', IMG + 'calle.webp', IMG + 'pueblo.webp', IMG + 'iglesia.webp',
    IMG + '1326163558.webp', IMG + '631026720.webp', IMG + '653410779.webp', IMG + '1326163759.webp'
  ],
  'servicios.html': [
    BAN + 'banner-servicio-transporte.webp', BAN + 'banner-domicilios.webp',
    IMG + 'calle.webp', IMG + 'pueblo.webp', IMG + 'destinos-75.webp', IMG + 'salento-landscape.webp'
  ],
  'tiendas.html': [IMG + 'calle.webp', IMG + 'pueblo.webp', IMG + 'iglesia.webp', IMG + 'destinos-75.webp', IMG + 'salento-landscape.webp', IMG + 'colombia-palms.webp'],
  'artesanias.html': [IMG + 'calle.webp', IMG + 'pueblo.webp', IMG + 'iglesia.webp', IMG + 'destinos-75.webp', IMG + 'salento-landscape.webp', IMG + 'colombia-palms.webp'],
  'camping.html': [IMG + 'destinos-75.webp', IMG + 'salento-landscape.webp', IMG + 'valle-cocora-palmas-2.webp'],
  'coffee-tours.html': [
    BAN + 'banner-experiencia-cafe.webp', IMG + 'images%20(1).webp', IMG + 'images%20(2).webp',
    IMG + 'images.webp', IMG + 'valle-cocora-palmas-2.webp', IMG + 'destinos-75.webp'
  ],
  'reservas-naturales.html': [
    IMG + 'valle-cocora-palmas-2.webp', IMG + 'salento-landscape.webp', IMG + 'destinos-75.webp',
    IMG + 'colombia-palms.webp', IMG + '1326163558.webp'
  ],
  'eventos.html': [BAN + 'banner-reservas-atractivos.webp', IMG + 'pueblo.webp', IMG + 'calle.webp'],
  'postres-y-dulces-tipicos.html': [
    IMG + 'patacon.webp', IMG + 'patacon2.webp', IMG + 'patacon%203.webp', IMG + 'patacon4.webp',
    IMG + 'images.webp', IMG + 'images%20(1).webp', IMG + 'images%20(2).webp'
  ]
}
const FALLBACK_POOL = Object.values(POOLS).flat()

let totalReplaced = 0
for (const file of fs.readdirSync(DIR).filter(f => f.endsWith('.html') && f !== 'index.html')) {
  const fp = path.join(DIR, file)
  let html = fs.readFileSync(fp, 'utf8')

  // Extraer bloques de tarjetas provider-card con su imagen
  const cardRe = /<article class="provider-card"[\s\S]*?<\/article>/g
  const cards = [...html.matchAll(cardRe)]
  if (!cards.length) continue

  // Contar uso de cada imagen SOLO dentro de tarjetas
  const usage = {}
  const cardImgs = cards.map(c => {
    const m = c[0].match(/background-image:url\('([^']+)'\)/)
    const url = m ? m[1] : null
    if (url) usage[url] = (usage[url] || 0) + 1
    return url
  })

  const pool = POOLS[file] || FALLBACK_POOL
  const usedInPage = new Set(cardImgs.filter(Boolean))
  let poolIdx = 0
  const nextPoolImg = () => {
    // preferir imagenes del pool que aun no se usan en la pagina
    for (let i = 0; i < pool.length * 2; i++) {
      const cand = pool[poolIdx % pool.length]
      poolIdx++
      if (!usedInPage.has(cand)) { usedInPage.add(cand); return cand }
    }
    return pool[poolIdx++ % pool.length]
  }

  let replaced = 0
  // Reemplazar solo en tarjetas cuya imagen se repite (>1 uso en la pagina)
  const repeated = new Set(Object.entries(usage).filter(([, c]) => c > 1).map(([u]) => u))
  let cursor = 0
  html = html.replace(cardRe, (block) => {
    const m = block.match(/background-image:url\('([^']+)'\)/)
    if (!m) return block
    const url = m[1]
    if (!repeated.has(url)) return block
    const neu = nextPoolImg()
    replaced++
    return block.replace(`background-image:url('${url}')`, `background-image:url('${neu}')`)
  })

  if (replaced) {
    fs.writeFileSync(fp, html)
    totalReplaced += replaced
    console.log(file, '->', replaced, 'tarjetas con imagen unica (de', cards.length, ')')
  } else {
    console.log(file, '-> sin cambios')
  }
}
console.log('TOTAL reemplazos:', totalReplaced)
