// Sincronización de reseñas con Supabase (PostgREST).
// Local-first: localStorage sigue siendo la fuente inmediata; este
// servicio sube/baixa el conjunto completo cuando hay red.
// Se desactiva solo si faltan las variables de entorno.

import { reviewsService } from './reviewsService'
import type { } from './reviewsService'

// El tipo Review no se exporta; se infiere del servicio
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Review = any

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, '')
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
const ENABLED = Boolean(SUPABASE_URL && SUPABASE_KEY)
const TABLE = 'reviews'

interface RemoteRow {
  id: string
  place_id: string
  place_name: string
  place_type: string
  user_id: string
  user_name: string
  rating: number
  title: string
  comment: string
  photos: string[] | null
  created_at: string
  updated_at: string | null
  verified: boolean
  helpful: number
  language: string
}

const toRemote = (r: Review): RemoteRow => ({
  id: r.id,
  place_id: r.placeId,
  place_name: r.placeName,
  place_type: r.placeType,
  user_id: r.userId,
  user_name: r.userName,
  rating: r.rating,
  title: r.title,
  comment: r.comment,
  photos: r.photos ?? [],
  created_at: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
  updated_at: r.updatedAt ? (r.updatedAt instanceof Date ? r.updatedAt.toISOString() : String(r.updatedAt)) : null,
  verified: Boolean(r.verified),
  helpful: r.helpful ?? 0,
  language: r.language ?? 'es',
})

const toLocal = (row: RemoteRow): Review => ({
  id: row.id,
  placeId: row.place_id,
  placeName: row.place_name,
  placeType: row.place_type,
  userId: row.user_id,
  userName: row.user_name,
  rating: row.rating,
  title: row.title,
  comment: row.comment,
  photos: row.photos ?? [],
  createdAt: new Date(row.created_at),
  updatedAt: row.updated_at ? new Date(row.updated_at) : undefined,
  verified: Boolean(row.verified),
  helpful: row.helpful ?? 0,
  language: row.language ?? 'es',
})

const headers = (): Record<string, string> => ({
  apikey: SUPABASE_KEY!,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
})

let syncing = false

/** Baja reseñas remotas y sube las locales que falten. Idempotente. */
export async function syncReviews(): Promise<void> {
  if (!ENABLED || syncing || typeof navigator === 'undefined' || !navigator.onLine) return
  syncing = true
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${TABLE}?select=*`, {
      headers: headers(),
    })
    if (!res.ok) return
    const remote = (await res.json()) as RemoteRow[]
    const before = reviewsService.getAllReviews().length
    reviewsService.importReviews(remote.map(toLocal))

    // Subir reseñas locales que no existen en remoto (o son más nuevas)
    const remoteIds = new Set(remote.map((r) => r.id))
    const remoteTime = new Map(remote.map((r) => [r.id, new Date(r.updated_at ?? r.created_at).getTime()]))
    const toPush = reviewsService.getAllReviews().filter((r) => {
      const rt = remoteTime.get(r.id)
      if (rt == null) return true
      const lt = new Date(r.updatedAt ?? r.createdAt).getTime()
      return lt > rt
    })
    void before
    if (toPush.length) {
      await fetch(`${SUPABASE_URL}/rest/v1/${TABLE}`, {
        method: 'POST',
        headers: { ...headers(), Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify(toPush.map(toRemote)),
      })
    }
  } catch {
    // Sin red o backend caído: local-first, se reintenta luego
  } finally {
    syncing = false
  }
}

/** Sube una sola reseña nueva (upsert). Llamar tras createReview. */
export function pushReview(review: Review): void {
  if (!ENABLED || typeof navigator === 'undefined' || !navigator.onLine) return
  void fetch(`${SUPABASE_URL}/rest/v1/${TABLE}`, {
    method: 'POST',
    headers: { ...headers(), Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify([toRemote(review)]),
  }).catch(() => {})
}

/** Sube cambios de una reseña existente (helpful, update). */
export function pushReviewUpdate(review: Review): void {
  pushReview(review)
}

/** Borra una reseña remota. */
export function deleteRemoteReview(reviewId: string): void {
  if (!ENABLED) return
  void fetch(`${SUPABASE_URL}/rest/v1/${TABLE}?id=eq.${encodeURIComponent(reviewId)}`, {
    method: 'DELETE',
    headers: headers(),
  }).catch(() => {})
}

/** Activa sync automática: al cargar y cuando vuelve la conexión. */
export function initReviewsSync(): void {
  if (!ENABLED) return
  void syncReviews()
  window.addEventListener('online', () => { void syncReviews() })
  // Reintento periódico suave por si la primera falló
  window.setInterval(() => { void syncReviews() }, 10 * 60 * 1000)
}

export const reviewsSyncEnabled = ENABLED
