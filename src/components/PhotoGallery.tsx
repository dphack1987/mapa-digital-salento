import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'
import translationService from '../services/translationService'

const tr = (key: string, fallback?: string): string => translationService.translate(key, fallback)

export type GalleryPhoto = {
  src: string
  alt: string
  time?: string
  note?: string
}

type PhotoGalleryProps = {
  photos: GalleryPhoto[]
  label: string
  initialLimit?: number
}

export default function PhotoGallery({ photos, label, initialLimit }: PhotoGalleryProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const [failed, setFailed] = useState<Set<string>>(new Set())
  const [showAll, setShowAll] = useState(false)
  const [progress, setProgress] = useState(0)
  const reelRef = useRef<HTMLDivElement>(null)

  const markFailed = useCallback((src: string) => {
    setFailed(prev => {
      if (prev.has(src)) return prev
      const next = new Set(prev)
      next.add(src)
      return next
    })
  }, [])

  const limitedPhotos = initialLimit && !showAll ? photos.slice(0, initialLimit) : photos
  const visiblePhotos = limitedPhotos.filter(p => !failed.has(p.src))

  const updateProgress = useCallback(() => {
    const el = reelRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setProgress(max <= 0 ? 100 : Math.min(100, Math.max(0, Math.round((el.scrollLeft / max) * 100))))
  }, [])

  useEffect(() => {
    updateProgress()
  }, [visiblePhotos.length, updateProgress])

  const scrollReel = useCallback((direction: number) => {
    const el = reelRef.current
    if (!el) return
    const firstCard = el.querySelector<HTMLElement>('.pg-card')
    const amount = firstCard ? firstCard.offsetWidth + 14 : el.clientWidth * 0.85
    el.scrollBy({ left: amount * direction, behavior: 'smooth' })
  }, [])

  const close = useCallback(() => setOpenIndex(null), [])
  const step = useCallback(
    (delta: number) => {
      setOpenIndex((prev) => (prev === null ? prev : (prev + delta + visiblePhotos.length) % visiblePhotos.length))
    },
    [visiblePhotos.length]
  )

  useEffect(() => {
    if (openIndex === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
      if (event.key === 'ArrowRight') step(1)
      if (event.key === 'ArrowLeft') step(-1)
    }
    document.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [openIndex, close, step])

  if (visiblePhotos.length === 0) return null

  return (
    <>
      <div className="pg-reel-wrap">
        <div className="pg-reel" ref={reelRef} role="list" aria-label={label} onScroll={updateProgress}>
          {visiblePhotos.map((photo, index) => (
            <button
              key={`${photo.src}-${index}`}
              type="button"
              role="listitem"
              className="pg-card"
              onClick={() => setOpenIndex(index)}
              aria-label={`${tr('gallery.expand', 'Ampliar foto')}: ${photo.alt}`}
            >
              <img src={photo.src} alt={photo.alt} width={480} height={600} loading="lazy" onError={() => markFailed(photo.src)} />
              <span className="pg-card-shade" aria-hidden />
              <span className={photo.time ? 'pg-card-time' : 'pg-card-index'} aria-hidden>{photo.time ?? String(index + 1).padStart(2, '0')}</span>
              <span className="pg-card-caption">
                <span className="pg-card-text">
                  <span className="pg-card-title">{photo.alt}</span>
                  {photo.note && <span className="pg-card-note">{photo.note}</span>}
                </span>
                <Expand size={15} aria-hidden />
              </span>
            </button>
          ))}
        </div>
        <div className="pg-reel-footer">
          <div className="pg-progress" aria-hidden><span style={{ width: `${progress}%` }} /></div>
          <div className="pg-arrows">
            <button type="button" className="pg-arrow" onClick={() => scrollReel(-1)} aria-label={tr('gallery.prev', 'Foto anterior')}>
              <ArrowLeft size={17} />
            </button>
            <button type="button" className="pg-arrow" onClick={() => scrollReel(1)} aria-label={tr('gallery.next', 'Foto siguiente')}>
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {initialLimit && !showAll && photos.length > initialLimit && (
        <div className="pg-more">
          <button type="button" className="load-more-button" onClick={() => setShowAll(true)}>
            {tr('gallery.showAll', 'Ver todas las fotos')} ({photos.length - initialLimit} más)
          </button>
        </div>
      )}

      {openIndex !== null && visiblePhotos[openIndex] && (
        <div className="pg-lightbox" role="dialog" aria-modal="true" aria-label={`${label} — ${openIndex + 1} / ${visiblePhotos.length}`} onClick={close}>
          <button type="button" className="pg-close" onClick={close} aria-label={tr('gallery.close', 'Cerrar visor')}>
            <X size={20} />
          </button>
          {visiblePhotos.length > 1 && (
            <>
              <button
                type="button"
                className="pg-nav pg-prev"
                onClick={(event) => {
                  event.stopPropagation()
                  step(-1)
                }}
                aria-label={tr('gallery.prev', 'Foto anterior')}
              >
                <ChevronLeft size={22} />
              </button>
              <button
                type="button"
                className="pg-nav pg-next"
                onClick={(event) => {
                  event.stopPropagation()
                  step(1)
                }}
                aria-label={tr('gallery.next', 'Foto siguiente')}
              >
                <ChevronRight size={22} />
              </button>
            </>
          )}
          <figure className="pg-figure" onClick={(event) => event.stopPropagation()}>
            <img src={visiblePhotos[openIndex].src} alt={visiblePhotos[openIndex].alt} width={1024} height={768} onError={() => markFailed(visiblePhotos[openIndex].src)} />
            <figcaption>
              <span>
                {visiblePhotos[openIndex].time && <strong className="pg-fig-time">{visiblePhotos[openIndex].time}</strong>}
                {visiblePhotos[openIndex].alt}
                {visiblePhotos[openIndex].note && <em className="pg-fig-note">{visiblePhotos[openIndex].note}</em>}
              </span>
              <strong>
                {openIndex + 1} / {visiblePhotos.length}
              </strong>
            </figcaption>
          </figure>
        </div>
      )}
    </>
  )
}
