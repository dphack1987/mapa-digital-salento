const CACHE_NAME = 'salento-a-la-mano-v31'
// Pesos del modelo coco-ssd (visión artificial AR) — cache-first para que
// la detección de objetos funcione sin internet tras la primera carga.
const CV_MODEL_CACHE = 'salento-cv-model-v1'
const CACHE_STRATEGIES = {
  static: ['html', 'css', 'js', 'png', 'jpg', 'jpeg', 'svg', 'webp', 'avif', 'ico', 'gif'],
  shell: ['html', 'js', 'css']
}
// Offline First: los JSON de datos van PRIMERO en el precache.
// Si el usuario llega en zona de baja señal, el install prioriza
// places/hotels/markers/products/safety antes que imágenes o assets pesados.
const DATA_SHELL = [
  '/data/places.json',
  '/data/hotels.json',
  '/data/mapMarkers.json',
  '/data/products.json',
  '/data/safety-data.json',
  // Mismo query que translationService: evita el 404 viejo cacheado en Cloudflare.
  '/i18n/es.json?v=2',
  '/i18n/en.json?v=2',
]

const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/models/salento-palm.usdz',
  '/models/salento-palm.glb',
  '/logo_salento2026.webp',
  '/avatar-don-chucho.webp',
  '/don-chucho-boton.webp',
  '/sw.js',
  '/imagenes-salento/1326163558.webp',
  '/imagenes-salento/1326163759.webp',
  '/imagenes-salento/631026720.webp',
  '/imagenes-salento/631032744.webp',
  '/imagenes-salento/653410779.webp',
  // Hero LCP en AVIF (offline)
  '/imagenes-salento/destinos-75-400.avif',
  '/imagenes-salento/destinos-75-800.avif',
  '/imagenes-salento/destinos-75-400.webp',
  '/imagenes-salento/destinos-75-800.webp',
  '/imagenes-salento/destinos-75.webp',
  // Landmarks Salento + Valle del Cocora para modo AR offline
  '/imagenes-salento/valle-cocora-palmas-2.webp',
  '/imagenes-salento/colombia-palms.webp',
  '/imagenes-salento/calle.webp',
  '/imagenes-salento/pueblo.webp',
  '/imagenes-salento/iglesia.webp',
  '/imagenes-salento/destinos-75.webp',
  '/pautas/mirador-manos-de-cocora/imagenes/7.-deslizadora-tricolor-nueva-manos-de-cocora-2.webp',
  // Ruta GPS de Cascadas de Santa Rita para navegación offline
  '/pautas/reserva-natural-cascadas-de-santa-rita/cascadas-santa-rita-salento-colombia-.gpx',
  // Imágenes principales de Cascadas de Santa Rita para offline
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/logo_cascadas_de_santa_rita-512.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/santa-rita-1.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/santa-rita-2.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/santa-rita-3.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/cascada2.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/cascada3.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/cueva1.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/cueva2.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/puente-cpolgante1.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/rio2.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/casa1.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/monte1.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/f2.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/foto1.webp'
]

const OFFLINE_PARTNER_ASSETS = [
  '/imagenes-salento/1326163759.webp',
  '/imagenes-salento/631026720.webp',
  '/imagenes-salento/653410779.webp',
  '/imagenes-salento/calle.webp',
  '/imagenes-salento/colombia-palms.webp',
  '/imagenes-salento/destinos-75.webp',
  '/imagenes-salento/pueblo.webp',
  '/imagenes-salento/salento-landscape.webp',
  '/lightbox.js',
  '/logo_salento2026.webp',
  '/page-theme.css',
  '/paginas-pautantes/cabalgatas-cocora-magica/',
  '/paginas-pautantes/camping-cascadas-de-santa-rita/',
  '/paginas-pautantes/cootracocora-ltda/',
  '/paginas-pautantes/downhill-bike-salento/',
  '/paginas-pautantes/finca-don-eduardo-coffee-tour/',
  '/paginas-pautantes/hostal-ciudad-de-segovia/',
  '/paginas-pautantes/hostal-ciudad-de-segovia/fotos/foto-2.webp',
  '/paginas-pautantes/hostal-ciudad-de-segovia/fotos/foto-3.webp',
  '/paginas-pautantes/hostal-ciudad-de-segovia/fotos/foto-4.webp',
  '/paginas-pautantes/hostal-ciudad-de-segovia/fotos/foto-5.webp',
  '/paginas-pautantes/hostal-ciudad-de-segovia/fotos/foto-6.webp',
  '/paginas-pautantes/hostal-hill-salento/',
  '/paginas-pautantes/hostal-hill-salento/fotos/hill-2.webp',
  '/paginas-pautantes/hostal-hill-salento/fotos/hill-3.webp',
  '/paginas-pautantes/hostal-hill-salento/fotos/hill-4.webp',
  '/paginas-pautantes/hostal-hill-salento/fotos/hill-5.webp',
  '/paginas-pautantes/hostal-hill-salento/fotos/hill-6.webp',
  '/paginas-pautantes/hotel-gran-azul/',
  '/paginas-pautantes/hotel-gran-azul/fotos/atardecer-visto-baranda-terraza.webp',
  '/paginas-pautantes/hotel-gran-azul/fotos/caballos-paso-agua.webp',
  '/paginas-pautantes/hotel-gran-azul/fotos/cabana-madera-iluminada-anochecer.webp',
  '/paginas-pautantes/hotel-gran-azul/fotos/cama-cojines-verdes-textiles-colores.webp',
  '/paginas-pautantes/hotel-gran-azul/fotos/cesped-hotel-cielo-atardecer.webp',
  '/paginas-pautantes/hotel-mirador-del-cocora/',
  '/paginas-pautantes/hotel-mirador-del-cocora/fotos/mirador-2.webp',
  '/paginas-pautantes/hotel-mirador-del-cocora/fotos/mirador-3.webp',
  '/paginas-pautantes/hotel-mirador-del-cocora/fotos/mirador-4.webp',
  '/paginas-pautantes/hotel-mirador-del-cocora/fotos/mirador-5.webp',
  '/paginas-pautantes/hotel-mirador-del-cocora/fotos/mirador-6.webp',
  '/paginas-pautantes/mirador-alto-de-la-cruz/',
  '/paginas-pautantes/mirador-del-condor-salento/',
  '/paginas-pautantes/mirador-las-manos-de-dios/',
  '/paginas-pautantes/mirador-manos-de-cocora/',
  '/paginas-pautantes/parque-mirador-la-vida-es-bella/',
  '/paginas-pautantes/punto-de-encuentro-jeeps-willys-plaza/',
  '/paginas-pautantes/reserva-natural-cascadas-de-santa-rita/',
  '/paginas-pautantes/terminal-de-transporte-de-salento-acceso-peatonal/',
  '/paginas-pautantes/via-al-valle-de-cocora-mirador/',
  '/pautante-analytics.js',
  '/pautante-common.js',
  '/pautante-theme.css',
  '/pautas/cabalgatas_cocora_magica/imagenes/animales-cocora.webp',
  '/pautas/cabalgatas_cocora_magica/imagenes/atardecer-cocora.webp',
  '/pautas/cabalgatas_cocora_magica/imagenes/cabalgata-amigos.webp',
  '/pautas/cabalgatas_cocora_magica/imagenes/cabalgata-familia.webp',
  '/pautas/cabalgatas_cocora_magica/imagenes/cabalgata-rio.webp',
  '/pautas/cabalgatas_cocora_magica/imagenes/cruzando-rio.webp',
  '/pautas/cabalgatas_cocora_magica/imagenes/logo-cocora-magica.webp',
  '/pautas/cabalgatas_cocora_magica/imagenes/mirador-cocoramagico.webp',
  '/pautas/cabalgatas_cocora_magica/imagenes/recorrido-monte-natural.webp',
  '/pautas/coffee-tour-finca-don-eduardo/imagenes/IMG_0224.webp',
  '/pautas/coffee-tour-finca-don-eduardo/imagenes/IMG_0366.webp',
  '/pautas/coffee-tour-finca-don-eduardo/imagenes/IMG_0372.webp',
  '/pautas/coffee-tour-finca-don-eduardo/imagenes/IMG_0736.webp',
  '/pautas/coffee-tour-finca-don-eduardo/imagenes/IMG_3229.webp',
  '/pautas/coffee-tour-finca-don-eduardo/imagenes/IMG_8454.webp',
  '/pautas/coffee-tour-finca-don-eduardo/imagenes/IMG_9079.webp',
  '/pautas/coffee-tour-finca-don-eduardo/imagenes/IMG_9320.webp',
  '/pautas/coffee-tour-finca-don-eduardo/imagenes/IMG_9326.webp',
  '/pautas/coffee-tour-finca-don-eduardo/imagenes/IMG_9360_1.webp',
  '/pautas/coffee-tour-finca-don-eduardo/imagenes/logo-finca-don-eduardo.webp',
  '/pautas/cootracocora_ltda/cootracocora-arte-publicitario.webp',
  '/pautas/cootracocora_ltda/imagenes/info-transcocora.webp',
  '/pautas/cootracocora_ltda/imagenes/logo-cootracocora.webp',
  '/pautas/cootracocora_ltda/imagenes/willys.webp',
  '/pautas/downhill_bike_salento/imagenes/arte-downhill.webp',
  '/pautas/downhill_bike_salento/imagenes/downhill-bike-salento-1.webp',
  '/pautas/downhill_bike_salento/imagenes/downhill-bike-salento-14.webp',
  '/pautas/downhill_bike_salento/imagenes/downhill-bike-salento-g25.webp',
  '/pautas/downhill_bike_salento/imagenes/downhill-bike-salento-g36.webp',
  '/pautas/downhill_bike_salento/imagenes/downhill-bike-salento-g44.webp',
  '/pautas/downhill_bike_salento/imagenes/downhill-bike-salento-g45.webp',
  '/pautas/downhill_bike_salento/imagenes/downhill-bike-salento-logo.webp',
  '/pautas/mirador-manos-de-cocora/imagenes/12.-dia-mundial-fotografia-7.webp',
  '/pautas/mirador-manos-de-cocora/imagenes/14. colores-manos-de-cocora-1.webp',
  '/pautas/mirador-manos-de-cocora/imagenes/14.%20colores-manos-de-cocora-1.webp',
  '/pautas/mirador-manos-de-cocora/imagenes/2.%20y-si-nos-escapamos-para-el-valle-de-cocora-6.webp',
  '/pautas/mirador-manos-de-cocora/imagenes/4. ubicacion-manos-de-cocora-7.webp',
  '/pautas/mirador-manos-de-cocora/imagenes/4.%20ubicacion-manos-de-cocora-7.webp',
  '/pautas/mirador-manos-de-cocora/imagenes/5.%20paisaje-cultural-traje-4.webp',
  '/pautas/mirador-manos-de-cocora/imagenes/5.%20paisaje-cultural-traje-5.webp',
  '/pautas/mirador-manos-de-cocora/imagenes/7.-deslizadora-tricolor-nueva-manos-de-cocora-2.webp',
  '/pautas/mirador-manos-de-cocora/imagenes/9.-san-pedro-manos-de-cocora-2.webp',
  '/pautas/mirador-manos-de-cocora/imagenes/GIRASOL.webp',
  '/pautas/mirador-manos-de-cocora/imagenes/logo-mirador-manos-de-cocora.webp',
  '/pautas/mirador_mano_de_dios/imagenes/atardecer-mirador.webp',
  '/pautas/mirador_mano_de_dios/imagenes/condor.webp',
  '/pautas/mirador_mano_de_dios/imagenes/dios1.webp',
  '/pautas/mirador_mano_de_dios/imagenes/dios2.webp',
  '/pautas/mirador_mano_de_dios/imagenes/dios5.webp',
  '/pautas/mirador_mano_de_dios/imagenes/familia.webp',
  '/pautas/mirador_mano_de_dios/imagenes/foto-atardecer.webp',
  '/pautas/mirador_mano_de_dios/imagenes/foto-willys-mirador.webp',
  '/pautas/mirador_mano_de_dios/imagenes/fotofamilia.webp',
  '/pautas/mirador_mano_de_dios/imagenes/logo-mirador-dios.webp',
  '/pautas/mirador_mano_de_dios/imagenes/paisaje.webp',
  '/pautas/mirador_mano_de_dios/imagenes/puerta-mirador.webp',
  '/pautas/parque-mirador-la-vida-bella/imagenes/IMG_0769.webp',
  '/pautas/parque-mirador-la-vida-bella/imagenes/IMG_0777.webp',
  '/pautas/parque-mirador-la-vida-bella/imagenes/IMG_0791.webp',
  '/pautas/parque-mirador-la-vida-bella/imagenes/IMG_0880.webp',
  '/pautas/parque-mirador-la-vida-bella/imagenes/IMG_0888.webp',
  '/pautas/parque-mirador-la-vida-bella/imagenes/Logolavidabella-512.webp',
  '/pautas/parque-mirador-la-vida-bella/imagenes/Logolavidabella.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/cascada2.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/cueva1.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/logo_cascadas_de_santa_rita-512.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/logo_cascadas_de_santa_rita.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/puente-cpolgante1.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/rita1.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/rita2.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/rita3.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/santa-rita-1.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/santa-rita-2.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/santa-rita-3.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/santa-rita-4.webp',
  '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/santa-rita-5.webp',
  '/quick-nav.js',
  '/wa-float.js',
  '/paginas-pautantes/alcaldia-de-salento/',
  '/paginas-pautantes/artesanias-camino-real/',
  '/paginas-pautantes/artesanias-el-cacique/',
  '/paginas-pautantes/atardecer-de-salento/',
  '/paginas-pautantes/billares-danubio/',
  '/paginas-pautantes/bomberos-salento/',
  '/paginas-pautantes/brunch-de-salento/',
  '/paginas-pautantes/cafe-aroma-de-campo/',
  '/paginas-pautantes/cafe-de-la-montana/',
  '/paginas-pautantes/cafe-de-la-montana-2/',
  '/paginas-pautantes/cafe-jesus-martin/',
  '/paginas-pautantes/cafe-quindio-salento/',
  '/paginas-pautantes/cajero-bancolombia/',
  '/paginas-pautantes/calle-real-de-salento/',
  '/paginas-pautantes/cascada-las-penas/',
  '/paginas-pautantes/cocoratrek/',
  '/paginas-pautantes/drogueria-alemana-salento/',
  '/paginas-pautantes/drogueria-la-economia/',
  '/paginas-pautantes/drogueria-salento/',
  '/paginas-pautantes/eco-hotel-las-palmas/',
  '/paginas-pautantes/ecoparque-el-mirador/',
  '/paginas-pautantes/efecty-salento/',
  '/paginas-pautantes/el-patio-de-mi-casa/',
  '/paginas-pautantes/el-recuerdo-coffee-tour/',
  '/paginas-pautantes/finca-cafetera-don-elias/',
  '/paginas-pautantes/finca-hotel-el-ocaso/',
  '/paginas-pautantes/finca-la-carbonera/',
  '/paginas-pautantes/finca-la-victoria-coffee-tour/',
  '/paginas-pautantes/finca-las-acacias-coffee-tour/',
  '/paginas-pautantes/finca-luger-coffee-tour/',
  '/paginas-pautantes/fonda-boquia/',
  '/paginas-pautantes/gana-salento/',
  '/paginas-pautantes/hospital-san-vicente-de-paul/',
  '/paginas-pautantes/hostal-luciernaga/',
  '/paginas-pautantes/hostal-tralala/',
  '/paginas-pautantes/hotel-boutique-casa-salento/',
  '/paginas-pautantes/hotel-boutique-palmas-de-salento/',
  '/paginas-pautantes/hotel-camino-nacional-salento/',
  '/paginas-pautantes/hotel-green-house-salento/',
  '/paginas-pautantes/hotel-la-floresta-salento/',
  '/paginas-pautantes/hotel-reserva-del-quindio/',
  '/paginas-pautantes/hotel-salento-plaza/',
  '/paginas-pautantes/hotel-salento-real/',
  '/paginas-pautantes/hotel-salento-terranova/',
  '/paginas-pautantes/iglesia-de-nuestra-senora-del-carmen-de-salento/',
  '/paginas-pautantes/informacion-turistica-entrada/',
  '/paginas-pautantes/joyeria-salento/',
  '/paginas-pautantes/la-serrana-eco-farm-and-hostel/',
  '/paginas-pautantes/la-vaca-original/',
  '/paginas-pautantes/le-petit-cafe/',
  '/paginas-pautantes/los-barranqueros-hotel/',
  '/paginas-pautantes/mahalo-hostel-salento/',
  '/paginas-pautantes/mercado-de-artesanias-plaza/',
  '/paginas-pautantes/mirador-de-la-cruz-cima/',
  '/paginas-pautantes/moto-aventura-110/',
  '/paginas-pautantes/oficina-de-informacion-turistica-de-salento/',
  '/paginas-pautantes/parque-principal-salento/',
  '/paginas-pautantes/paso-del-quindio-tours/',
  '/paginas-pautantes/pizzeria-el-patio-salento/',
  '/paginas-pautantes/plaza-de-bolivar-de-salento/',
  '/paginas-pautantes/policia-de-turismo-salento/',
  '/paginas-pautantes/puente-amarillo-boquia/',
  '/paginas-pautantes/puente-de-boquia-sendero-cercano/',
  '/paginas-pautantes/recorrido-cultural-casco-historico/',
  '/paginas-pautantes/restaurante-bernabe/',
  '/paginas-pautantes/restaurante-beta/',
  '/paginas-pautantes/restaurante-don-elias/',
  '/paginas-pautantes/restaurante-donde-laurita/',
  '/paginas-pautantes/restaurante-el-rincon-de-lucy/',
  '/paginas-pautantes/restaurante-la-casona/',
  '/paginas-pautantes/restaurante-la-estancia/',
  '/paginas-pautantes/restaurante-la-playita/',
  '/paginas-pautantes/restaurante-los-amigos/',
  '/paginas-pautantes/ruta-navarco/',
  '/paginas-pautantes/salento-cycling/',
  '/paginas-pautantes/sendero-de-las-palmas-entrada-libre-valle/',
  '/paginas-pautantes/servientrega-salento/',
  '/paginas-pautantes/shalem-restaurante-bar/',
  '/paginas-pautantes/supermercado-el-progreso/',
  '/paginas-pautantes/supermercado-super-inter-cerca/',
  '/paginas-pautantes/tejo-los-amigos/',
  '/paginas-pautantes/tienda-del-cafe-salento/',
  '/paginas-pautantes/tuneles-de-la-quiebra/',
  '/paginas-pautantes/valle-de-cocora-sendero-de-entrada-libre/',
]

// Área offline: Salento urbano + Boquía + Santa Rita + Valle del Cocora.
const TILE_CACHE_NAME = 'salento-tiles-v23'
const TILE_URL_TEMPLATE = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
const TILE_SUBDOMAINS = ['a']
// Cobertura completa Salento + Boquía + Santa Rita + Valle del Cocora
// (~1117 tiles en zooms 14-16; se descargan por lotes tolerantes a fallos).
// Norte ampliado a 4.72 para cubrir el Valle del Cocora (destino turístico
// principal: los jeeps salen de Salento hacia ~4.68-4.72).
const TILE_BOUNDS = { north: 4.72, south: 4.612, west: -75.610, east: -75.440 }
// Núcleo urbano a zoom 17 (detalle de calles) — solo la zona donde el
// turista camina; zoom 18+ queda para uso con conexión.
const CORE_BOUNDS = { north: 4.668, south: 4.645, west: -75.590, east: -75.550 }
const CORE_ZOOMS = [17]

function lonToTileX(lon, z) {
  return Math.floor(((lon + 180) / 360) * Math.pow(2, z))
}

function latToTileY(lat, z) {
  const rad = (lat * Math.PI) / 180
  return Math.floor(
    ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) *
      Math.pow(2, z)
  )
}

function tileUrlsForBounds(bounds, zooms, margin) {
  const urls = []
  for (const z of zooms) {
    const minX = lonToTileX(bounds.west, z) - margin
    const maxX = lonToTileX(bounds.east, z) + margin
    const minY = latToTileY(bounds.north, z) - margin
    const maxY = latToTileY(bounds.south, z) + margin

    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        for (const s of TILE_SUBDOMAINS) {
          urls.push(
            TILE_URL_TEMPLATE
              .replace('{s}', s)
              .replace('{z}', String(z))
              .replace('{x}', String(x))
              .replace('{y}', String(y))
          )
        }
      }
    }
  }
  return urls
}

function getTileUrls() {
  const margin = 1
  // Zooms 14-16: toda el área (Salento + Boquía + Santa Rita + Cocora)
  const urls = tileUrlsForBounds(TILE_BOUNDS, [14, 15, 16], margin)
  // Zoom 17: solo núcleo urbano (detalle de calles donde el turista camina)
  urls.push(...tileUrlsForBounds(CORE_BOUNDS, CORE_ZOOMS, margin))
  return urls
}

self.addEventListener('install', (event) => {
    console.log('[SW] Installing service worker v28 - Salento offline tiles')
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Caching app shell')
      // Fase 1: datos JSON primero (Offline First — la app funciona sin red
      // en cuanto estos terminan, aunque el resto falle o sea lento).
      const cacheOne = (url) =>
        fetch(url)
          .then(r => r.ok ? cache.put(url, r) : null)
          .catch(() => null)
      return Promise.allSettled(DATA_SHELL.map(cacheOne))
        .then(() => {
          console.log('[SW] Data shell cached, now assets')
          // Fase 2: assets del app shell (imágenes, manifest, html)
          return Promise.allSettled(APP_SHELL.concat(OFFLINE_PARTNER_ASSETS).map(cacheOne))
        })
    }).then(() => {
      // Cachear tiles del mapa en segundo plano (toma tiempo)
      return caches.open(TILE_CACHE_NAME).then((tileCache) => {
        const tileUrls = getTileUrls()
        console.log(`[SW] Caching ${tileUrls.length} map tiles for offline`)
        // Cachear en lot atómicos para completar más rápido en primera carga.
        // Reportar progreso a todas las ventanas (incl. no controladas aún)
        // para que la UI muestre la descarga real del paquete offline.
        const reportProgress = (done, total) => {
          self.clients
            .matchAll({ includeUncontrolled: true, type: 'window' })
            .then((clients) => {
              clients.forEach((client) => {
                try { client.postMessage({ type: 'offlinePack:progress', done, total }) } catch (e) {}
              })
            })
            .catch(() => {})
        }
        return cacheTilesInBatches(tileCache, tileUrls, 10, reportProgress).then(() => {
          // Post-caching: intentar cachear tiles adicionales en segundo plano
          // sin bloquear el waiting del SW
          tryTilesRuntimeCache(tileCache).catch(err =>
            console.log('[SW] Runtime tile caching skipped or failed:', err)
          )
          // Avisar a las ventanas que el paquete inicial quedó completo
          self.clients
            .matchAll({ includeUncontrolled: true, type: 'window' })
            .then((clients) => {
              clients.forEach((client) => {
                try { client.postMessage({ type: 'offlinePack:done', done: tileUrls.length, total: tileUrls.length }) } catch (e) {}
              })
            })
            .catch(() => {})
        })
      })
    })
  )
  self.skipWaiting()
})

async function tryTilesRuntimeCache(tileCache) {
  // Intentar cachear tiles adicionales cuando el usuario navega
  // Esto cubre tiles que no fueron cacheados en install
  if (!navigator.onLine) return
  try {
    const urls = getTileUrls()
    const cachedCount = await tileCache.keys()
    const uncached = urls.filter(url => !cachedCount.some(cached => cached.url === url))
    if (uncached.length > 0) {
      const batch = uncached.slice(0, 5)
      await Promise.all(batch.map(url =>
        fetch(url).then(r => r.ok ? tileCache.put(url, r.clone()) : null)
      ))
    }
  } catch (e) {
    console.log('[SW] Runtime tile cache failed:', e)
  }
}

async function cacheTilesInBatches(cache, urls, batchSize, onProgress) {
  let done = 0
  for (let i = 0; i < urls.length; i += batchSize) {
    const batch = urls.slice(i, i + batchSize)
    const promises = batch.map(url => 
      fetch(url)
        .then(r => r.ok ? cache.put(url, r) : null)
        .catch(() => null) // Ignorar errores de red
    )
    await Promise.all(promises)
    done += batch.length
    if (onProgress) onProgress(done, urls.length)
  }
  console.log('[SW] Tile caching complete')
}

self.addEventListener('activate', (event) => {
  console.log('[SW] Activating service worker v28 - Salento offline')
  event.waitUntil(
    caches.keys().then(async (keys) => {
      // Si esto es una actualización (existía caché de una versión anterior),
      // recargar las ventanas controladas: el HTML viejo cacheado puede apuntar
      // a assets con hash que ya no existen (pantalla en blanco tras deploy).
      const isUpgrade = keys.some((key) => key.startsWith('salento-a-la-mano-v') && key !== CACHE_NAME)
      await Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== TILE_CACHE_NAME && key !== CV_MODEL_CACHE)
          .map((key) => {
            console.log('[SW] Deleting old cache:', key)
            return caches.delete(key)
          })
      )
      await self.clients.claim()
      if (isUpgrade) {
        const clients = await self.clients.matchAll({ type: 'window' })
        clients.forEach((client) => {
          try { client.navigate(client.url) } catch (e) {}
        })
      }
    })
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Ignorar extensiones chrome
  if (url.protocol === 'chrome-extension:') return

  // Pesos del modelo TF.js (coco-ssd para la AR) — cache-first permanente.
  // tfjs-coco-ssd descarga model.json + shards desde storage.googleapis.com;
  // al cachearlos aquí, la visión artificial funciona offline después de
  // la primera activación con conexión.
  if (url.hostname === 'storage.googleapis.com' || url.hostname.endsWith('.googleapis.com')) {
    event.respondWith(
      caches.open(CV_MODEL_CACHE).then((cvCache) =>
        cvCache.match(request).then((cached) => {
          if (cached) return cached
          return fetch(request).then((response) => {
            if (response.ok) {
              const clone = response.clone()
              cvCache.put(request, clone)
            }
            return response
          }).catch(() => new Response('Offline', { status: 503 }))
        })
      )
    )
    return
  }

  // Tiles de OpenStreetMap - cache first para offline (con fallback runtime)
  if (url.hostname.includes('tile.openstreetmap.org')) {
    // Leaflet rota subdominios a/b/c por coordenada; canonicalizar a 'a'
    // para que el precache (solo 'a') sirva todos los tiles offline.
    const canonicalUrl = new URL(request.url)
    canonicalUrl.hostname = 'a.tile.openstreetmap.org'
    const tileReq = new Request(canonicalUrl.toString(), request)
    event.respondWith(
      caches.open(TILE_CACHE_NAME).then(cache =>
        cache.match(tileReq).then(cached => {
          if (cached) {
            // Actualizar caché en segundo plano si la red está disponible
            fetch(tileReq).then((response) => {
              if (response.ok) {
                caches.open(TILE_CACHE_NAME).then((tileCache) => tileCache.put(tileReq, response.clone()))
                caches.open(CACHE_NAME).then((appCache) => appCache.put(tileReq, response.clone()))
              }
            }).catch(() => {})
            return cached
          }
          // Fallback: intentar fetch con timeout para tiles no cacheados
          return fetch(tileReq).then(response => {
            if (response.ok) {
              caches.open(TILE_CACHE_NAME).then((tileCache) => tileCache.put(tileReq, response.clone()))
              caches.open(CACHE_NAME).then((appCache) => appCache.put(tileReq, response.clone()))
            }
            return response
          }).catch(() => {
            // Si falla el fetch, servir tile vacío para mantener UI funcional
            return caches.match(tileReq).then(cached => cached || new Response('', { status: 204 }))
          })
        }).catch(() => {
          // Si falla la apertura del cache, intentar fetch directo
          return fetch(tileReq).then(response => {
            if (response.ok) {
              caches.open(TILE_CACHE_NAME).then((tileCache) => tileCache.put(tileReq, response.clone()))
              caches.open(CACHE_NAME).then((appCache) => appCache.put(tileReq, response.clone()))
            }
            return response
          }).catch(() => new Response('', { status: 204 }))
        })
      )
    )
    return
  }

  // Solo procesar requests del mismo origen para el resto
  if (url.origin !== location.origin) return

  // Determinar estrategia según tipo de recurso
  const extension = url.pathname.split('.').pop()?.toLowerCase() || ''
  const isAPI = url.pathname.includes('/data/')
  const isNavigation =
    request.mode === 'navigate' ||
    (request.headers.get('accept') || '').includes('text/html')

  let strategy = 'cache-first'

  if (isNavigation) {
    strategy = 'network-first'
  } else if (isAPI) {
    strategy = 'network-first'
  } else if (CACHE_STRATEGIES.static.includes(extension)) {
    strategy = 'cache-first'
  } else if (CACHE_STRATEGIES.shell.includes(extension)) {
    strategy = 'cache-first'
  }

  if (strategy === 'network-first') {
    event.respondWith(
      // no-store en navegaciones: el HTML nunca debe servirse desde la caché
      // HTTP del navegador — tras un deploy apunta a assets con hash viejo (404).
      fetch(request, isNavigation ? { cache: 'no-store' } : undefined)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone))
          }
          return response
        })
        .catch(async () => {
          const cached = await caches.match(request)
          if (cached) return cached
          if (isNavigation) {
            const fallback = await caches.match('/index.html')
            if (fallback) return fallback
          }
          return new Response('Offline', { status: 503 })
        })
    )
  } else {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) {
          // Actualizar caché en segundo plano
          fetch(request).then((response) => {
            if (response.ok) {
              caches.open(CACHE_NAME).then((cache) => cache.put(request, response.clone()))
            }
          }).catch(() => {})
          return cached
        }
        return fetch(request).then((response) => {
          if (response.ok) {
            const clone = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone))
          }
          return response
        }).catch(() => {
          // SPA fallback: servir index.html para navegación offline
          // Pero NO interceptar páginas pautantes (son HTML estáticos separados)
          if (request.mode === 'navigate' && !url.pathname.startsWith('/paginas-pautantes/')) {
            return caches.match('/index.html')
          }
          return new Response('Offline', { status: 503 })
        })
      })
    )
  }
})

// ── Paquete offline bajo demanda ──────────────────────────────────────
// El usuario puede pedir explícitamente la descarga del mapa offline.
// Progreso derivado de la caché de tiles (sobrevive reinicios del SW).
let packRunning = false

async function tilePackProgress() {
  try {
    const cache = await caches.open(TILE_CACHE_NAME)
    const keys = await cache.keys()
    const target = new Set(getTileUrls())
    const done = keys.filter((r) => target.has(r.url)).length
    return { done, total: target.size }
  } catch {
    return { done: 0, total: getTileUrls().length }
  }
}

async function runOfflinePack(client) {
  if (packRunning) return
  packRunning = true
  try {
    const cache = await caches.open(TILE_CACHE_NAME)
    const urls = getTileUrls()
    const total = urls.length
    const target = new Set(urls)
    const existing = new Set((await cache.keys()).map((r) => r.url).filter((u) => target.has(u)))
    const pending = urls.filter((u) => !existing.has(u))
    let fetched = 0
    const BATCH = 12
    for (let i = 0; i < pending.length; i += BATCH) {
      const batch = pending.slice(i, i + BATCH)
      await Promise.all(
        batch.map((url) =>
          fetch(url)
            .then((r) => (r.ok ? cache.put(url, r) : null))
            .catch(() => null)
        )
      )
      fetched += batch.length
      client?.postMessage({
        type: 'offlinePack:progress',
        done: existing.size + fetched,
        total,
      })
    }
    // Datos JSON del directorio (places/hotels/markers) por si no estaban
    const appCache = await caches.open(CACHE_NAME)
    await Promise.allSettled(DATA_SHELL.map((u) => fetch(u).then((r) => (r.ok ? appCache.put(u, r) : null)).catch(() => null)))
    client?.postMessage({ type: 'offlinePack:done', done: total, total })
  } finally {
    packRunning = false
  }
}

// Mensajes desde la app
self.addEventListener('message', (event) => {
  const data = event.data
  if (data === 'skipWaiting') {
    self.skipWaiting()
  }
  if (data === 'cacheTiles') {
    // Permitir que la app Solicite cachear tiles adicionales
    caches.open(TILE_CACHE_NAME).then(cache => {
      const tileUrls = getTileUrls()
      cacheTilesInBatches(cache, tileUrls, 20)
    })
  }
  if (data && data.type === 'offlinePack:start') {
    event.waitUntil(runOfflinePack(event.source))
  }
  if (data && data.type === 'offlinePack:status') {
    event.waitUntil(
      tilePackProgress().then((p) => {
        try { event.source?.postMessage({ type: 'offlinePack:status', ...p }) } catch (e) {}
      })
    )
  }
})
