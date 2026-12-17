import { createRoot } from 'react-dom/client'
import MapaInteractivo from './mapa-map'

const container = document.getElementById('mapa-interactivo-leaflet')
if (container) {
  createRoot(container).render(<MapaInteractivo />)
}

// Esta página promete funcionar sin internet: registra el SW aquí también
// para que un usuario que llegue directo al mapa (sin pasar por la home)
// tenga el paquete offline igual.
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
