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
