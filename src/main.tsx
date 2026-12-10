import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import App from './App'
import ErrorBoundary from './components/ErrorBoundary'
import { setupChunkErrorRecovery } from './utils/chunkRecovery'
import { initReviewsSync } from './services/reviewsSync'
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

// Sync de reseñas con el backend (Supabase) — no-op si no hay env vars
initReviewsSync()

// Service Worker registration
if ('serviceWorker' in navigator && window.location.protocol === 'https:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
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
  })
}
