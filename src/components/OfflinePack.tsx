import { useEffect, useRef, useState } from 'react'
import translationService from '../services/translationService'
import './offline-pack.css'

const tr = (key: string, fallback: string): string => translationService.translate(key, fallback)

type PackState = 'unsupported' | 'checking' | 'idle' | 'downloading' | 'done'

interface PackProgress {
  done: number
  total: number
}

const ESTIMATED_MB = 50

/**
 * Botón "Guardar Salento offline": pide al Service Worker la descarga
 * explícita del paquete offline (tiles del mapa + datos del directorio)
 * y muestra el progreso real reportado por el SW.
 */
export default function OfflinePack() {
  const [state, setState] = useState<PackState>('checking')
  const [progress, setProgress] = useState<PackProgress>({ done: 0, total: 0 })
  const swRef = useRef<ServiceWorker | null>(null)

  useEffect(() => {
    if (!('serviceWorker' in navigator)) {
      setState('unsupported')
      return
    }
    let alive = true

    const onMessage = (event: MessageEvent) => {
      const data = event.data
      if (!data || typeof data !== 'object') return
      if (data.type === 'offlinePack:progress' || data.type === 'offlinePack:status' || data.type === 'offlinePack:done') {
        if (typeof data.done === 'number' && typeof data.total === 'number' && data.total > 0) {
          setProgress({ done: data.done, total: data.total })
        }
        const complete = data.type === 'offlinePack:done' ||
          (typeof data.done === 'number' && typeof data.total === 'number' && data.total > 0 && data.done >= data.total)
        if (complete) {
          setState('done')
        } else if (data.type === 'offlinePack:progress') {
          setState('downloading')
        } else {
          // Estado inicial del SW: progreso parcial → mostrar botón para completar
          setState('idle')
        }
      }
    }
    navigator.serviceWorker.addEventListener('message', onMessage)

    navigator.serviceWorker.ready
      .then((reg) => {
        if (!alive) return
        swRef.current = reg.active
        reg.active?.postMessage({ type: 'offlinePack:status' })
      })
      .catch(() => {
        if (alive) setState('unsupported')
      })

    return () => {
      alive = false
      navigator.serviceWorker.removeEventListener('message', onMessage)
    }
  }, [])

  const start = () => {
    if (!swRef.current || state === 'downloading' || state === 'done') return
    setState('downloading')
    swRef.current.postMessage({ type: 'offlinePack:start' })
  }

  if (state === 'unsupported' || state === 'checking') return null

  const pct = progress.total > 0 ? Math.min(100, Math.round((progress.done / progress.total) * 100)) : 0

  return (
    <div className={`offpack offpack--${state}`} role="status">
      {state === 'done' ? (
        <span className="offpack-done">✓ {tr('offpack.done', 'Sin internet: mapa y directorio listos')}</span>
      ) : state === 'downloading' ? (
        <>
          <span className="offpack-label">
            {tr('offpack.downloading', 'Descargando mapa offline…')} <strong>{pct}%</strong>
          </span>
          <span className="offpack-bar" aria-hidden="true">
            <span className="offpack-bar-fill" style={{ width: `${pct}%` }} />
          </span>
        </>
      ) : (
        <button type="button" className="offpack-btn" onClick={start}>
          📴 {tr('offpack.download', `Guardar Salento offline (~${ESTIMATED_MB} MB)`)}
        </button>
      )}
    </div>
  )
}
