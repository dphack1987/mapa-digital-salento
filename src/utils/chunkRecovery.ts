

const STORAGE_KEY = 'salento:last-chunk-reload'
const MIN_INTERVAL_MS = 20000

export function isChunkLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '')
  return /dynamically imported module|Importing a module script failed|error loading dynamically imported module|Failed to fetch/i.test(
    message,
  )
}

export function reloadFresh(): void {
  try {
    const last = Number(sessionStorage.getItem(STORAGE_KEY) || '0')
    if (Date.now() - last < MIN_INTERVAL_MS) return
    sessionStorage.setItem(STORAGE_KEY, String(Date.now()))
  } catch {

  }
  const url = new URL(window.location.href)
  url.searchParams.set('_r', String(Date.now()))
  window.location.replace(url.toString())
}

export function setupChunkErrorRecovery(): void {
  if (typeof window === 'undefined') return

  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault()
    reloadFresh()
  })

  window.addEventListener('unhandledrejection', (event) => {
    if (isChunkLoadError(event.reason)) {
      event.preventDefault()
      reloadFresh()
    }
  })
}
