import { createRoot } from 'react-dom/client'
import MapaInteractivo from './mapa-map'

const container = document.getElementById('mapa-interactivo-leaflet')
if (container) {
  createRoot(container).render(<MapaInteractivo />)
}

if ('serviceWorker' in navigator && window.location.protocol === 'https:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js?v=3')
      .then(() => console.log('[mapa] SW registered'))
      .catch((err) => console.log('[mapa] SW registration failed:', err))
    if (navigator.storage?.persist) {
      navigator.storage.persist().catch(() => {})
    }
  })
}
