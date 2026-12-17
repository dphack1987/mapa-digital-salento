import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import App from './App'
import ErrorBoundary from './components/ErrorBoundary'
import { setupChunkErrorRecovery } from './utils/chunkRecovery'
import { initReviewsSync } from './services/reviewsSync'

import './styles.css'

setupChunkErrorRecovery()

const rootElement = document.getElementById('app-main') || document.getElementById('root')
if (!rootElement) {
  console.error('Root element not found')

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

;(window as unknown as { __SALENTO_APP_READY__?: boolean }).__SALENTO_APP_READY__ = true

if (typeof requestIdleCallback === 'function') {
  requestIdleCallback(() => initReviewsSync(), { timeout: 10000 })
} else {
  setTimeout(initReviewsSync, 4000)
}

if ('serviceWorker' in navigator && window.location.protocol === 'https:') {
  window.addEventListener('load', () => {
    const registerSW = () => {

    navigator.serviceWorker.register('/sw.js?v=3')
      .then((registration) => {
        console.log('SW registered: ', registration)
      })
      .catch((registrationError) => {
        console.log('SW registration failed: ', registrationError)
      })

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
