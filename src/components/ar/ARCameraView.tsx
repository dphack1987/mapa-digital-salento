import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Place } from '../../types'
import { isLikelyMaleVoice, pickVoiceForLang, sanitizeSpeechText } from '../VoiceInput'
import { landmarkForPlace, BIRD_SPOTLIGHT, HORSE_SPOTLIGHT } from '../../services/arLandmarks'
import { AR_PALM_MODEL_URL, isIOSDevice } from '../../utils/platform'
import './ARCameraView.css'
import translationService from '../../services/translationService'

const tr = (key: string, fallback?: string): string => translationService.translate(key, fallback)

interface ARCameraViewProps {
  places: Place[]
  userLocation: { lat: number; lng: number } | null
  locationError?: string | null
  onRequestLocation: () => void
  onClose: () => void
  onPlaceSelect?: (place: Place) => void
}

const FOV_DEG = 65
const HALF_FOV = FOV_DEG / 2
const MAX_RADIUS_M = 6000
const TAPE_RANGE = 75
const MAX_VISIBLE_POIS = 8
const SALENTO_CENTER = { lat: 4.6376, lng: -75.5670 }
const PLAZA_BOLIVAR = { lat: 4.6386, lng: -75.5647 }
const PREVIEW_RADIUS_M = 6000

const toRad = (d: number) => (d * Math.PI) / 180
const toDeg = (r: number) => (r * 180) / Math.PI

const norm180 = (deg: number) => (((deg + 180) % 360) + 360) % 360 - 180

const haversineM = (lat1: number, lng1: number, lat2: number, lng2: number) => {
  const R = 6371000
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

const bearingDeg = (lat1: number, lng1: number, lat2: number, lng2: number) => {
  const p1 = toRad(lat1)
  const p2 = toRad(lat2)
  const dl = toRad(lng2 - lng1)
  const y = Math.sin(dl) * Math.cos(p2)
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)
  return (toDeg(Math.atan2(y, x)) + 360) % 360
}

const formatDist = (m: number) => (m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`)

const TYPE_EMOJI: Array<[RegExp, string]> = [
  [/aloj|hotel|hostal|camping|hospedaje/i, '🏨'],
  [/caf|coffee|tour/i, '☕'],
  [/restaurante|gastronom|bar|fonda|brunch/i, '🍽️'],
  [/experiencia|cabalgata|bike|cycling|aventura/i, '🥾'],
  [/atractivo|turistico|turístico|sendero|cascada|mirador|valle|iglesia|puente|túnel|tunel|palma/i, '⛰️'],
  [/servicio|transporte|jeep|taxi|terminal|willys/i, '🚌'],
  [/artesania|artesanía|tienda|comercio|mercado/i, '🛍️'],
  [/evento|festival/i, '🎉']
]

const typeEmoji = (type?: string) => {
  if (!type) return '📍'
  for (const [re, emoji] of TYPE_EMOJI) if (re.test(type)) return emoji
  return '📍'
}

// Miniatura 400px para los chips de AR (las tarjetas se ven a ~44px).
const poiPhoto = (place: Place): string | null => {
  const src = place.photos?.[0]
  if (!src) return null
  return /\.webp$/i.test(src) ? src.replace(/\.webp$/i, '-400.webp') : src
}

const CARDINALS = [
  { label: 'N', deg: 0 },
  { label: 'NE', deg: 45 },
  { label: 'E', deg: 90 },
  { label: 'SE', deg: 135 },
  { label: 'S', deg: 180 },
  { label: 'SO', deg: 225 },
  { label: 'O', deg: 270 },
  { label: 'NO', deg: 315 }
]

const cardinalOf = (deg: number) =>
  CARDINALS[Math.round((((deg % 360) + 360) % 360) / 45) % 8].label

type CamState = 'starting' | 'on' | 'denied' | 'unsupported'
type CompassState = 'on' | 'needs-permission' | 'off'
type CvState = 'off' | 'loading' | 'on' | 'error'

interface CvDetection {
  label: string
  score: number
  bbox: [number, number, number, number] // x, y, w, h en px del video
}

// Clases COCO relevantes para Salento → etiqueta en español
const CV_LABELS: Record<string, string> = {
  bird: 'Ave', horse: 'Caballo', person: 'Persona', dog: 'Perro', cat: 'Gato',
  bicycle: 'Bicicleta', car: 'Carro', bus: 'Bus', truck: 'Camión', motorcycle: 'Moto',
  backpack: 'Mochila', handbag: 'Bolso', bottle: 'Botella', cup: 'Taza',
  chair: 'Silla', 'dining table': 'Mesa', suitcase: 'Maleta'
}

const SPOTLIGHT_CLASSES = new Set(['bird', 'horse'])

interface SpotlightInfo {
  title: string
  story: string
  facts: string[]
  species?: { common: string; scientific: string }
}

function ARCameraView({ places, userLocation, locationError, onRequestLocation, onClose, onPlaceSelect }: ARCameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const headingRef = useRef<number | null>(null)
  const orientHandlerRef = useRef<((e: DeviceOrientationEvent) => void) | null>(null)
  const orientTimerRef = useRef<number | null>(null)

  const [heading, setHeading] = useState<number | null>(null)
  const [camState, setCamState] = useState<CamState>('starting')
  const [compassState, setCompassState] = useState<CompassState>('off')
  const [orientGranted, setOrientGranted] = useState(false)
  const [selected, setSelected] = useState<Place | null>(null)
  const [speaking, setSpeaking] = useState(false)
  const [cvState, setCvState] = useState<CvState>('off')
  const [detections, setDetections] = useState<CvDetection[]>([])
  const [videoSize, setVideoSize] = useState({ w: 0, h: 0 })
  const [spotlight, setSpotlight] = useState<SpotlightInfo | null>(null)
  const [headingOffset, setHeadingOffset] = useState(0)
  const [compassRelative, setCompassRelative] = useState(false)
  const [previewLoc, setPreviewLoc] = useState<{ lat: number; lng: number } | null>(null)
  const [arFilter, setArFilter] = useState<'all' | 'food' | 'coffee' | 'story' | 'jeep'>('all')
  const modelRef = useRef<any>(null)
  const detectTimerRef = useRef<number | null>(null)
  const lastSpotlightRef = useRef(0)

  const iosNeedsPermission = useMemo(() => {
    const DOE = (window as any).DeviceOrientationEvent
    return !!DOE && typeof DOE.requestPermission === 'function'
  }, [])

  // AR Quick Look (USDZ) solo existe en iOS — en Android/desktop se oculta
  const canQuickLook = useMemo(() => isIOSDevice(), [])

  // ── Cámara ──────────────────────────────────────────────────────
  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCamState('unsupported')
      return
    }
    setCamState('starting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } },
        audio: false
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        try { await videoRef.current.play() } catch { /* autoplay bloqueado */ }
      }
      setCamState('on')
    } catch {
      setCamState('denied')
    }
  }, [])

  useEffect(() => {
    startCamera()
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
  }, [startCamera])

  // ── Brújula ─────────────────────────────────────────────────────
  const startOrientation = useCallback(() => {
    const onOrient = (e: DeviceOrientationEvent) => {
      const anyE = e as DeviceOrientationEvent & { webkitCompassHeading?: number }
      let h: number | null = null
      let absolute = false
      if (typeof anyE.webkitCompassHeading === 'number') {
        h = anyE.webkitCompassHeading
        absolute = true
      } else if (e.absolute && typeof e.alpha === 'number') {
        h = (360 - e.alpha) % 360
        absolute = true
      } else if (typeof e.alpha === 'number') {
        // Android Chrome suele reportar alpha con absolute=false; usarlo como
        // fallback (rumbo relativo) es mejor que no mostrar ningún POI.
        const orient = (screen.orientation?.angle ?? (window as any).orientation ?? 0) as number
        const comp = orient === 90 ? 90 : orient === -90 || orient === 270 ? -90 : orient === 180 ? 180 : 0
        h = (((360 - e.alpha + comp) % 360) + 360) % 360
      }
      if (h == null) return
      setCompassRelative(!absolute)
      headingRef.current = h
      setHeading((prev) => (prev == null ? h! : prev + norm180(h! - prev) * 0.2))
      setCompassState('on')
      if (orientTimerRef.current) {
        window.clearTimeout(orientTimerRef.current)
        orientTimerRef.current = null
      }
    }
    orientHandlerRef.current = onOrient
    window.addEventListener('deviceorientationabsolute', onOrient as EventListener, true)
    window.addEventListener('deviceorientation', onOrient as EventListener, true)
    if (orientTimerRef.current) window.clearTimeout(orientTimerRef.current)
    orientTimerRef.current = window.setTimeout(() => {
      if (headingRef.current == null) setCompassState('off')
    }, 3500)
  }, [])

  useEffect(() => {
    if (iosNeedsPermission && !orientGranted) {
      setCompassState('needs-permission')
      return
    }
    startOrientation()
    return () => {
      const h = orientHandlerRef.current
      if (h) {
        window.removeEventListener('deviceorientationabsolute', h as EventListener, true)
        window.removeEventListener('deviceorientation', h as EventListener, true)
      }
      if (orientTimerRef.current) {
        window.clearTimeout(orientTimerRef.current)
        orientTimerRef.current = null
      }
    }
  }, [iosNeedsPermission, orientGranted, startOrientation])

  // ── Visión artificial (coco-ssd, carga perezosa, escaneo bajo demanda) ──
  const detectingRef = useRef(false)

  const runDetection = useCallback(async () => {
    const model = modelRef.current
    const video = videoRef.current
    if (!model || !video || video.readyState < 2 || !video.videoWidth || detectingRef.current) return
    detectingRef.current = true
    try {
      const preds = await model.detect(video, 4, 0.45)
      const mapped: CvDetection[] = (preds || [])
        .map((p: any) => ({
          label: CV_LABELS[p.class] || p.class,
          score: p.score,
          bbox: p.bbox as [number, number, number, number]
        }))
        .filter((d: CvDetection) => d.score >= 0.45)
        .slice(0, 4)
      setDetections(mapped)
      setCvState('on')

      const bird = (preds || []).find((p: any) => p.class === 'bird' && p.score > 0.55)
      const horse = (preds || []).find((p: any) => p.class === 'horse' && p.score > 0.55)
      const spot = bird ? BIRD_SPOTLIGHT : horse ? HORSE_SPOTLIGHT : null
      if (spot && Date.now() - lastSpotlightRef.current > 15000) {
        lastSpotlightRef.current = Date.now()
        setSpotlight(spot)
        speakSpotlight(spot)
      }
      // Las cajas se limpian solas a los 5s para no mostrar detecciones viejas
      window.setTimeout(() => {
        setDetections((prev) => prev.filter((d) => !mapped.some((m) => m.bbox.join() === d.bbox.join())))
      }, 5000)
    } catch {
      /* frame no listo */
    } finally {
      detectingRef.current = false
    }
  }, [])

  const stopScanning = useCallback(() => {
    if (detectTimerRef.current) {
      window.clearInterval(detectTimerRef.current)
      detectTimerRef.current = null
    }
  }, [])

  const startScanning = useCallback(() => {
    stopScanning()
    detectTimerRef.current = window.setInterval(() => { void runDetection() }, 1600)
  }, [runDetection, stopScanning])

  // Espejo del estado CV para el handler de visibilidad (efecto sin deps)
  const cvStateRef = useRef<CvState>('off')
  useEffect(() => { cvStateRef.current = cvState }, [cvState])

  const toggleCV = async () => {
    if (cvState === 'loading') return
    // Escaneo activo: un toque lo detiene (el modelo queda cargado para reactivar rápido)
    if (cvState === 'on') {
      stopScanning()
      setDetections([])
      setCvState('off')
      return
    }
    setCvState('loading')
    try {
      if (!modelRef.current) {
        await import('@tensorflow/tfjs')
        const cocoSsd = await import('@tensorflow-models/coco-ssd')
        modelRef.current = await cocoSsd.load()
      }
      await runDetection()
      setCvState('on')
      startScanning()
    } catch (error) {
      console.error('CV model failed:', error)
      setCvState('error')
    }
  }

  // Cleanup del modelo y timers al desmontar
  useEffect(() => {
    return () => {
      if (detectTimerRef.current) window.clearInterval(detectTimerRef.current)
      const model = modelRef.current
      modelRef.current = null
      if (model) void model.dispose?.()
    }
  }, [])

  // Posición de caja teniendo en cuenta object-fit: cover del video
  const cvBoxStyle = (d: CvDetection) => {
    const vw = videoSize.w
    const vh = videoSize.h
    const el = videoRef.current?.getBoundingClientRect()
    if (!vw || !vh || !el?.width || !el?.height) return null
    const scale = Math.max(el.width / vw, el.height / vh)
    const dispW = vw * scale
    const dispH = vh * scale
    const offX = (el.width - dispW) / 2
    const offY = (el.height - dispH) / 2
    const [x, y, w, h] = d.bbox
    return {
      left: `${((offX + x * scale) / el.width) * 100}%`,
      top: `${((offY + y * scale) / el.height) * 100}%`,
      width: `${(w * scale / el.width) * 100}%`,
      height: `${(h * scale / el.height) * 100}%`
    }
  }

  const enableCompass = async () => {
    try {
      const DOE = (window as any).DeviceOrientationEvent
      const res = await DOE.requestPermission()
      if (res === 'granted') setOrientGranted(true)
      else setCompassState('off')
    } catch {
      setCompassState('off')
    }
  }

  // ── Pausar cámara, escaneo CV y TTS al ocultar la pestaña (batería) ──
  useEffect(() => {
    const onVis = () => {
      const hidden = document.hidden
      if (hidden) {
        streamRef.current?.getTracks().forEach((t) => { t.enabled = false })
        try { videoRef.current?.pause() } catch { /* noop */ }
        if (detectTimerRef.current) {
          window.clearInterval(detectTimerRef.current)
          detectTimerRef.current = null
        }
        if ('speechSynthesis' in window) window.speechSynthesis.cancel()
        setSpeaking(false)
      } else {
        streamRef.current?.getTracks().forEach((t) => { t.enabled = true })
        try { void videoRef.current?.play().catch(() => {}) } catch { /* noop */ }
        if (cvStateRef.current === 'on' && modelRef.current) {
          detectTimerRef.current = window.setInterval(() => { void runDetection() }, 1600)
        }
      }
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [runDetection])

  const alignToPlaza = () => {
    if (!effectiveLoc || heading == null) return
    const brg = bearingDeg(effectiveLoc.lat, effectiveLoc.lng, PLAZA_BOLIVAR.lat, PLAZA_BOLIVAR.lng)
    setHeadingOffset((((brg - heading) % 360) + 360) % 360)
  }

  // Centra en pantalla el lugar con historia más cercano al centro del
  // encuadre: ajusta el offset para que su delta sea 0 sin tocar el slider.
  const alignNearestStory = () => {
    if (heading == null) return
    let best: (typeof tracked)[number] | null = null
    for (const t of tracked) {
      if (t.delta == null || !landmarkForPlace(t.place.id)) continue
      if (!best || Math.abs(t.delta) < Math.abs(best.delta as number)) best = t
    }
    if (!best || best.delta == null) return
    setHeadingOffset(norm180(headingOffset + best.delta))
  }

  // ── Scroll bloqueado + TTS cleanup ──────────────────────────────
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    }
  }, [])

  const speak = (place: Place) => {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const landmark = landmarkForPlace(place.id)
    speakText(landmark
      ? `${landmark.title}. ${landmark.story}`
      : `${place.name}. ${place.description} Ubicado en ${place.location?.address || 'Salento'}.`)
    setSpeaking(true)
  }

  const speakText = (raw: string) => {
    if (!('speechSynthesis' in window)) return
    const info = sanitizeSpeechText(raw, 'es-CO')
    const u = new SpeechSynthesisUtterance(info)
    u.lang = 'es-CO'
    u.rate = 0.9
    const voice = pickVoiceForLang(window.speechSynthesis.getVoices(), 'es-CO')
    if (voice) u.voice = voice
    u.pitch = voice && !isLikelyMaleVoice(voice) ? 0.8 : 1.0
    u.onend = () => setSpeaking(false)
    u.onerror = () => setSpeaking(false)
    window.speechSynthesis.speak(u)
  }

  const speakSpotlight = (spot: SpotlightInfo) => {
    setSpeaking(true)
    speakText(`${spot.title}. ${spot.story}`)
  }

  const select = (place: Place) => {
    setSelected(place)
    try { navigator.vibrate?.(40) } catch { /* vibración no soportada */ }
    speak(place)
  }

  // ── Cálculo de lugares ──────────────────────────────────────────
  const effectiveLoc = previewLoc ?? userLocation
  const isPreview = previewLoc != null
  const distToSalento = userLocation
    ? haversineM(userLocation.lat, userLocation.lng, SALENTO_CENTER.lat, SALENTO_CENTER.lng)
    : null
  const showPreviewOffer = !userLocation || (distToSalento != null && distToSalento > PREVIEW_RADIUS_M)

  const tracked = useMemo(() => {
    if (!effectiveLoc) return []
    const effHeading = heading == null ? null : (((heading + headingOffset) % 360) + 360) % 360
    return places
      .filter((p) => p.verified && p.active && p.location?.lat && p.location?.lng)
      .filter((p) => {
        if (arFilter === 'all') return true
        if (arFilter === 'story') return landmarkForPlace(p.id) != null
        if (arFilter === 'food') return /restaurante|caf|bar|fonda|gastronom/i.test(p.type || '')
        if (arFilter === 'coffee') return /caf|coffee/i.test(`${p.type || ''} ${p.name}`)
        if (arFilter === 'jeep') return /jeep|willys|transporte|terminal|cootracocora/i.test(`${p.type || ''} ${p.name} ${p.tags?.join(' ') || ''}`)
        return true
      })
      .map((p) => {
        const dist = haversineM(effectiveLoc.lat, effectiveLoc.lng, p.location!.lat, p.location!.lng)
        const brg = bearingDeg(effectiveLoc.lat, effectiveLoc.lng, p.location!.lat, p.location!.lng)
        const delta = effHeading == null ? null : norm180(brg - effHeading)
        return { place: p, dist, delta }
      })
      .filter((t) => t.dist <= MAX_RADIUS_M)
      .sort((a, b) => a.dist - b.dist)
  }, [places, effectiveLoc, heading, headingOffset, arFilter])

  const visible = tracked
    .filter((t) => t.delta != null && Math.abs(t.delta) <= HALF_FOV)
    .sort((a, b) => (landmarkForPlace(b.place.id) ? 1 : 0) - (landmarkForPlace(a.place.id) ? 1 : 0) || a.dist - b.dist)
    .slice(0, MAX_VISIBLE_POIS)
  const edges = tracked.filter((t) => t.delta != null && Math.abs(t.delta) > HALF_FOV && Math.abs(t.delta) <= 130).slice(0, 4)
  const hasStoryCandidate = tracked.some((t) => t.delta != null && Math.abs(t.delta) <= HALF_FOV && landmarkForPlace(t.place.id))

  return (
    <div className="arv-overlay" role="dialog" aria-label={tr('arv.aria', 'Salento AR — realidad aumentada')}>
      <video
        ref={videoRef}
        className={`arv-video${camState === 'on' ? '' : 'arv-video--off'}`}
        autoPlay
        playsInline
        muted
        onLoadedMetadata={(e) => setVideoSize({ w: e.currentTarget.videoWidth, h: e.currentTarget.videoHeight })}
      />
      {camState !== 'on' && <div className="arv-fallback" />}

      <header className="arv-top">
        <button className="arv-close" onClick={onClose} aria-label={tr('arv.close', 'Cerrar AR')}>✕</button>
        <div className="arv-title">
          <strong>Salento AR</strong>
          <span>{heading != null ? `${tr('arv.heading', 'rumbo')} ${Math.round(heading)}° ${cardinalOf(heading)}` : tr('arv.findingCompass', 'buscando brújula…')}</span>
        </div>
        <span className={`arv-live arv-live--${camState}`}>
          {camState === 'on' ? tr('arv.live', '● EN VIVO') : camState === 'starting' ? '…' : tr('arv.noCam', 'sin cámara')}
        </span>
        {camState === 'on' && (
          <button
            className={`arv-cv-toggle${cvState === 'on' ? ' arv-cv-toggle--on' : ''}`}
            onClick={toggleCV}
            disabled={cvState === 'loading'}
            aria-label={tr('arv.cvAria', 'Detectar con visión artificial')}
            title={tr('arv.cvTitle', 'Detectar objetos — toca para escanear un fotograma')}
          >
            {cvState === 'loading' ? '…' : '📸'}
          </button>
        )}
      </header>

      {heading != null && (
        <div className="arv-tape" aria-hidden="true">
          <div className="arv-tape-pointer" />
          {CARDINALS.map((c) => {
            const d = norm180(c.deg - heading)
            if (Math.abs(d) > TAPE_RANGE) return null
            return (
              <span
                key={c.label}
                className={`arv-tape-label${c.deg % 90 === 0 ? ' arv-tape-label--major' : ''}`}
                style={{ left: `${50 + (d / TAPE_RANGE) * 50}%` }}
              >
                {c.label}
              </span>
            )
          })}
        </div>
      )}

      <div className="arv-stage">
        {visible.map(({ place, dist, delta }) => {
          const landmark = landmarkForPlace(place.id)
          return (
          <button
            key={place.id}
            className={`arv-poi${landmark ? ' arv-poi--story' : ''}`}
            style={{
              left: `${50 + ((delta as number) / HALF_FOV) * 50}%`,
              top: `${60 - Math.min(dist / MAX_RADIUS_M, 1) * 20}%`
            }}
            onClick={() => select(place)}
          >
            <span className="arv-poi-pin" aria-hidden="true">{landmark ? '✨' : '📍'}</span>
            <span className="arv-poi-card">
              {(() => {
                const photo = landmark?.image || poiPhoto(place)
                return (
                  <>
                    {photo && <img className="arv-poi-thumb" src={photo} alt="" width={44} height={44} loading="lazy" />}
                    <span className="arv-poi-text">
                      <strong>{landmark ? landmark.title : `${typeEmoji(place.type)} ${place.name}`}</strong>
                      <small>{landmark ? landmark.kicker : `⭐ ${place.rating} · ${formatDist(dist)}`}</small>
                    </span>
                  </>
                )
              })()}
            </span>
          </button>
          )
        })}
        {edges.map(({ place, dist, delta }) => (
          <button
            key={`edge-${place.id}`}
            className={`arv-edge${(delta as number) > 0 ? ' arv-edge--right' : ''}`}
            onClick={() => select(place)}
          >
            {(delta as number) > 0 ? '▶' : '◀'} {place.name} · {formatDist(dist)}
          </button>
        ))}
      </div>

      {cvState === 'on' && detections.length > 0 && (
        <div className="arv-cv-layer" aria-hidden="true">
          {detections.map((d, i) => {
            const style = cvBoxStyle(d)
            if (!style) return null
            const cls = (d as any).cls as string | undefined
            const spotlightCls = cls && SPOTLIGHT_CLASSES.has(cls)
            return (
              <div
                key={i}
                className={`arv-cv-box${spotlightCls ? ' arv-cv-box--spot' : ''}`}
                style={style}
              >
                <span>{d.label} {Math.round(d.score * 100)}%</span>
              </div>
            )
          })}
        </div>
      )}

      {cvState === 'error' && (
        <div className="arv-toast arv-toast--warn">
          <p>{tr('arv.cvError', 'Visión artificial no disponible — el modelo necesita conexión la primera vez')}</p>
        </div>
      )}

      {spotlight && (
        <div className="arv-spotlight">
          <button className="arv-spotlight-close" onClick={() => { setSpotlight(null); if ('speechSynthesis' in window) window.speechSynthesis.cancel() }}>✕</button>
          <p className="arv-spotlight-kicker">🔍 {spotlight.species ? `${spotlight.species.common} · ${spotlight.species.scientific}` : tr('arv.detection', 'Detección en vivo')}</p>
          <h3>{spotlight.title}</h3>
          <p>{spotlight.story}</p>
          <ul className="arv-sheet-facts">
            {spotlight.facts.map((fact) => <li key={fact}>{fact}</li>)}
          </ul>
          <button className="arv-spotlight-listen" onClick={() => speakSpotlight(spotlight)}>🔊 {tr('arv.listen', 'Escuchar')}</button>
        </div>
      )}

      {compassState === 'needs-permission' && (
        <div className="arv-toast">
          <button onClick={enableCompass}>🧭 {tr('arv.enableCompass', 'Activar brújula')}</button>
          <p>{tr('arv.iosPermission', 'iOS pedirá permiso de movimiento')}</p>
        </div>
      )}

      {!userLocation && (
        <div className="arv-toast">
          <button onClick={onRequestLocation}>📍 {tr('arv.useLocation', 'Usar mi ubicación')}</button>
          <button className="arv-toast-secondary" onClick={() => setPreviewLoc({ ...PLAZA_BOLIVAR })}>
            👁️ {tr('arv.previewPlaza', 'Vista previa — Plaza de Bolívar')}
          </button>
          <p>{tr('arv.needLocation', 'Necesitamos tu posición para orientar los lugares')}</p>
        </div>
      )}

      {userLocation && showPreviewOffer && !isPreview && (
        <button className="arv-toast-secondary arv-preview-offer" onClick={() => setPreviewLoc({ ...PLAZA_BOLIVAR })}>
          👁️ {tr('arv.previewOffer', 'Estás a más de 6 km de Salento — activar vista previa en la Plaza')}
        </button>
      )}

      {isPreview && (
        <div className="arv-toast arv-toast--preview">
          <p>👁️ {tr('arv.previewActive', 'Vista previa: ubicación simulada en la Plaza de Bolívar')}</p>
          <button onClick={() => setPreviewLoc(null)}>{tr('arv.exitPreview', 'Salir de vista previa')}</button>
        </div>
      )}

      {compassRelative && heading != null && !selected && (
        <div className="arv-calibrate">
          <span>🧭 {tr('arv.relativeHeading', 'Rumbo relativo — ajusta:')}</span>
          <input
            type="range" min={-180} max={180} step={1}
            value={Math.round(headingOffset)}
            onChange={(e) => setHeadingOffset(Number(e.target.value))}
            aria-label={tr('arv.calibrate', 'Desfase de brújula')}
          />
          <button onClick={alignToPlaza} title={tr('arv.alignTitle', 'Centrar la brújula en la Plaza de Bolívar')}>⌖ {tr('arv.align', 'Alinear con la Plaza')}</button>
          {hasStoryCandidate && (
            <button onClick={alignNearestStory} title={tr('arv.alignStoryTitle', 'Centrar el lugar con historia más cercano a la pantalla')}>🎯 {tr('arv.alignStory', 'Centrar historia')}</button>
          )}
        </div>
      )}

      {!selected && effectiveLoc && (
        <div className="arv-filters" role="group" aria-label={tr('arv.filters', 'Filtrar lugares AR')}>
          {([['all', tr('arv.fAll', 'Todos')], ['story', '✨ ' + tr('arv.fStory', 'Historias')], ['food', '🍽️ ' + tr('arv.fFood', 'Comer')], ['coffee', '☕ ' + tr('arv.fCoffee', 'Café')], ['jeep', '🚌 ' + tr('arv.fJeep', 'Jeeps')]] as const).map(([key, label]) => (
            <button
              key={key}
              className={arFilter === key ? 'arv-filter--on' : ''}
              onClick={() => setArFilter(key)}
            >{label}</button>
          ))}
        </div>
      )}

      {camState === 'denied' && (
        <div className="arv-toast arv-toast--warn">
          <p>{tr('arv.camBlocked', 'Cámara bloqueada — modo brújula activo')}</p>
          <button onClick={startCamera}>{tr('arv.retryCam', 'Reintentar cámara')}</button>
        </div>
      )}

      {camState === 'unsupported' && (
        <div className="arv-toast arv-toast--warn">
          <p>{tr('arv.camUnsupported', 'Este navegador no permite la cámara — modo brújula')}</p>
        </div>
      )}

      {!selected && effectiveLoc && tracked.length > 0 && (
        <nav className="arv-chips" aria-label={tr('arv.nearby', 'Lugares cercanos')}>
          {tracked.slice(0, 6).map(({ place, dist }) => (
            <button key={place.id} onClick={() => select(place)}>
              {place.name} · {formatDist(dist)}
            </button>
          ))}
        </nav>
      )}

      {effectiveLoc && tracked.length === 0 && (
        <p className="arv-empty">{tr('arv.noNearby', 'No hay lugares verificados a menos de 6 km de ti')}</p>
      )}

      <p className="arv-hint">{tr('arv.hint', 'Apunta el celular · toca una tarjeta para escuchar a Don Chucho')}</p>

      {selected && (
        <div className="arv-sheet">
          <button
            className="arv-sheet-close"
            aria-label="Cerrar ficha"
            onClick={() => {
              setSelected(null)
              if ('speechSynthesis' in window) window.speechSynthesis.cancel()
              setSpeaking(false)
            }}
          >
            ✕
          </button>
          {(() => {
            const landmark = landmarkForPlace(selected.id)
            const photo = landmark?.image || poiPhoto(selected)
            return photo ? <img className="arv-sheet-img" src={photo} alt={landmark?.title || selected.name} width={600} height={150} loading="lazy" /> : null
          })()}
          {(() => {
            const landmark = landmarkForPlace(selected.id)
            if (!landmark) {
              return (
                <>
                  <h3>{selected.name}</h3>
                  <div className="arv-sheet-meta">
                    ⭐ {selected.rating}
                    {speaking && <span className="arv-speaking"> 🔊 Don Chucho hablando…</span>}
                  </div>
                  <p>{selected.description}</p>
                </>
              )
            }
            return (
              <>
                <p className="arv-sheet-kicker">{landmark.kicker}</p>
                <h3>{landmark.title}</h3>
                {landmark.species && (
                  <p className="arv-sheet-species">
                    {landmark.species.common} · <em>{landmark.species.scientific}</em>
                  </p>
                )}
                <div className="arv-sheet-meta">
                  {speaking && <span className="arv-speaking"> 🔊 Don Chucho narrando…</span>}
                </div>
                <p>{landmark.story}</p>
                <ul className="arv-sheet-facts">
                  {landmark.facts.map((fact) => <li key={fact}>{fact}</li>)}
                </ul>
              </>
            )
          })()}
          <div className="arv-sheet-actions">
            <button onClick={() => speak(selected)}>🔊 {tr('arv.listen', 'Escuchar')}</button>
            {canQuickLook && (
              <a href={AR_PALM_MODEL_URL} rel="ar" aria-label={tr('arv.viewAR', 'Ver en realidad aumentada')}>
                🥥 {tr('arv.viewAR', 'Ver en AR')}
              </a>
            )}
            {selected.contact?.whatsapp && (
              <a href={`https://wa.me/${selected.contact.whatsapp}`} target="_blank" rel="noreferrer">
                WhatsApp
              </a>
            )}
            {onPlaceSelect && (
              <button
                className="arv-sheet-primary"
                onClick={() => {
                  onPlaceSelect(selected)
                  onClose()
                }}
              >
                Ver ficha
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default ARCameraView
