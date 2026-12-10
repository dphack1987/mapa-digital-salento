import { useEffect, useState } from 'react'
import { AR_PALM_GLB_URL, AR_PALM_MODEL_URL } from '../../utils/platform'
import './PalmAR.css'

/**
 * Visor 3D + AR anclado de la palma de cera.
 * model-viewer se carga solo cuando el componente se monta (lazy).
 * - Android Chrome → Scene Viewer (ARCore, anclaje en plano real)
 * - iOS Safari → AR Quick Look
 * - WebXR → si el navegador lo soporta
 */
function PalmAR({ height = 170, label = 'Ver la palma de cera en realidad aumentada' }: { height?: number; label?: string }) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let alive = true
    import('@google/model-viewer')
      .then(() => { if (alive) setReady(true) })
      .catch(() => {})
    return () => { alive = false }
  }, [])

  if (!ready) {
    return <div className="palm-ar-loading" style={{ height }} aria-hidden="true" />
  }

  return (
    <model-viewer
      className="palm-ar-mv"
      src={AR_PALM_GLB_URL}
      ios-src={AR_PALM_MODEL_URL}
      alt={label}
      ar
      ar-modes="webxr scene-viewer quick-look"
      ar-placement="floor"
      ar-scale="fixed"
      camera-controls
      auto-rotate
      rotation-per-second="18deg"
      camera-orbit="20deg 72deg 3.2m"
      min-camera-orbit="auto 35deg 1.8m"
      max-camera-orbit="auto 95deg 6m"
      exposure="1.1"
      shadow-intensity="1"
      style={{ height }}
    />
  )
}

export default PalmAR
