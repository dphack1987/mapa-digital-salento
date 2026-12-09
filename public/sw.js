const CACHE_NAME = 'salento-a-la-mano-v27'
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
]

const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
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
    console.log('[SW] Installing service worker v27 - Salento offline tiles')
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
          return Promise.allSettled(APP_SHELL.map(cacheOne))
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
  console.log('[SW] Activating service worker v27 - Salento offline')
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
