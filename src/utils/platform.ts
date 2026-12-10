/** Detección de plataforma para features nativas (AR Quick Look, etc.) */

export function isIOSDevice(): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  return /iPad|iPhone|iPod/.test(ua) ||
    // iPadOS 13+ se reporta como MacIntel con touch
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

export function isAndroidDevice(): boolean {
  if (typeof navigator === 'undefined') return false
  return /Android/i.test(navigator.userAgent)
}

/** Modelo USDZ de la palma de cera para AR Quick Look / Scene Viewer */
export const AR_PALM_MODEL_URL = '/models/salento-palm.usdz'
/** Modelo GLB (glTF) de la palma para Scene Viewer / model-viewer */
export const AR_PALM_GLB_URL = '/models/salento-palm.glb'

const DEVICE_ID_KEY = 'salento-device-id'

/** ID persistente por dispositivo (para reseñas y deduplicados) */
export function getDeviceId(): string {
  try {
    let id = localStorage.getItem(DEVICE_ID_KEY)
    if (!id) {
      id = (crypto.randomUUID?.() ??
        `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`)
      localStorage.setItem(DEVICE_ID_KEY, id)
    }
    return id
  } catch {
    return 'dev-anon'
  }
}
