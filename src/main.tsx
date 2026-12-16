import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import App from './App'
import ErrorBoundary from './components/ErrorBoundary'
import { setupChunkErrorRecovery } from './utils/chunkRecovery'
import { initReviewsSync } from './services/reviewsSync'
// reviewsSync se importa estático porque App lo usa vía reviewsService;
// su init (fetch a Supabase) se difiere abajo a tiempo ocioso.
import './styles.css'

// Antes de montar nada: si un chunk dinámico falla (deploy nuevo + HTML
// cacheado), recargar con cache-buster en lugar de mostrar pantalla de error.
setupChunkErrorRecovery()

const rootElement = document.getElementById('app-main') || document.getElementById('root')
if (!rootElement) {
  console.error('Root element not found')
  // Crear elemento root si no existe
  const rootDiv = document.createElement('div')
  rootDiv.id = 'app-main'
  document.body.appendChild(rootDiv)
}

const root = createRoot(rootElement!)
root.render(
  <StrictMode>
    <HelmetProvider>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </HelmetProvider>
  </StrictMode>
)

// Marca para el watchdog inline de index.html: la app montó correctamente.
;(window as unknown as { __SALENTO_APP_READY__?: boolean }).__SALENTO_APP_READY__ = true

// Sync de reseñas con el backend (Supabase) — no-op si no hay env vars.
// Diferido a idle: no compite con el primer render ni con el LCP.
if (typeof requestIdleCallback === 'function') {
  requestIdleCallback(() => initReviewsSync(), { timeout: 10000 })
} else {
  setTimeout(initReviewsSync, 4000)
}

// Service Worker registration — diferido: el precache (262 URLs) no debe
// competir por red/hilo durante la primera carga.
if ('serviceWorker' in navigator && window.location.protocol === 'https:') {
  window.addEventListener('load', () => {
    const registerSW = () => {
    // El query evita el /sw.js viejo cacheado 31 dias en Cloudflare.
    // Subir la version si cambia sw.js (mismo query que DATA_SHELL en sw.js).
    navigator.serviceWorker.register('/sw.js?v=2')
      .then((registration) => {
        console.log('SW registered: ', registration)
      })
      .catch((registrationError) => {
        console.log('SW registration failed: ', registrationError)
      })
    // Pedir persistencia de storage: evita que el navegador evicte la
    // caché offline (tiles, datos, app shell) en usuarios que la necesitan
    // en zonas sin señal. Se solicita una sola vez tras el registro.
    if (navigator.storage?.persist) {
      navigator.storage.persist().then((persisted) => {
        if (persisted) console.log('[storage] persist granted')
      }).catch(() => {})
    }
    }
    if (typeof requestIdleCallback === 'function') {
      requestIdleCallback(registerSW, { timeout: 12000 })
    } else {
      setTimeout(registerSW, 5000)
    }
  }, { once: true })
}
