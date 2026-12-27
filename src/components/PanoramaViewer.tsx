import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

interface Hotspot {
  id: string
  name: string
  description: string
  type: 'place' | 'info' | 'direction'
  position: { yaw: number; pitch: number }
  imageUrl?: string
  link?: string
  audioUrl?: string
}

interface PanoramaViewerProps {
  imageUrl: string
  width?: number
  height?: number
  autoRotate?: boolean
  autoRotateSpeed?: number
  zoom?: number
  onZoomChange?: (zoom: number) => void
  className?: string
  hotspots?: Hotspot[]
  onHotspotClick?: (hotspot: Hotspot) => void
  enableVR?: boolean
  enableAudio?: boolean
  showTooltip?: boolean
}

export default function PanoramaViewer({
  imageUrl,
  width = '100%',
  height = '400px',
  autoRotate = true,
  autoRotateSpeed = 0.5,
  zoom = 1,
  onZoomChange,
  className = '',
  hotspots = [],
  onHotspotClick,
  enableVR = false,
  enableAudio = false,
  showTooltip = true
}: PanoramaViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const sphereRef = useRef<THREE.Mesh | null>(null)
  const isDraggingRef = useRef(false)
  const previousMousePositionRef = useRef({ x: 0, y: 0 })
  const [isLoaded, setIsLoaded] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [activeHotspot, setActiveHotspot] = useState<Hotspot | null>(null)
  const [isPlayingAudio, setIsPlayingAudio] = useState(false)
  const animationFrameRef = useRef<number>()
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const raycasterRef = useRef(new THREE.Raycaster())
  const mouseRef = useRef(new THREE.Vector2())
  const hotspotMeshesRef = useRef<THREE.Mesh[]>([])

  useEffect(() => {
    if (!containerRef.current) return

    // Scene setup
    const scene = new THREE.Scene()
    sceneRef.current = scene

    // Camera setup
    const camera = new THREE.PerspectiveCamera(75, containerRef.current.clientWidth / containerRef.current.clientHeight, 0.1, 1000)
    camera.position.set(0, 0, 0.1)
    cameraRef.current = camera

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight)
    renderer.setPixelRatio(window.devicePixelRatio)
    containerRef.current.appendChild(renderer.domElement)
    rendererRef.current = renderer

    // Load panorama texture
    const textureLoader = new THREE.TextureLoader()
    textureLoader.load(
      imageUrl,
      (texture) => {
        // Create sphere geometry for 360 panorama
        const geometry = new THREE.SphereGeometry(500, 60, 40)
        geometry.scale(-1, 1, 1) // Invert to view from inside

        const material = new THREE.MeshBasicMaterial({
          map: texture
        })

        const sphere = new THREE.Mesh(geometry, material)
        scene.add(sphere)
        sphereRef.current = sphere

        // Create hotspots
        if (hotspots.length > 0) {
          hotspots.forEach((hotspot) => {
            // Convert spherical coordinates to Cartesian
            const phi = THREE.MathUtils.degToRad(90 - hotspot.position.pitch)
            const theta = THREE.MathUtils.degToRad(hotspot.position.yaw)

            const x = 495 * Math.sin(phi) * Math.cos(theta)
            const y = 495 * Math.cos(phi)
            const z = 495 * Math.sin(phi) * Math.sin(theta)

            // Create hotspot marker
            const hotspotGeometry = new THREE.SphereGeometry(3, 16, 16)
            const hotspotMaterial = new THREE.MeshBasicMaterial({
              color: hotspot.type === 'place' ? 0xff6b6b : hotspot.type === 'info' ? 0x4ecdc4 : 0xffd93d,
              transparent: true,
              opacity: 0.8
            })
            const hotspotMesh = new THREE.Mesh(hotspotGeometry, hotspotMaterial)
            hotspotMesh.position.set(x, y, z)
            hotspotMesh.userData = { hotspot }
            scene.add(hotspotMesh)
            hotspotMeshesRef.current.push(hotspotMesh)
          })
        }

        setIsLoaded(true)
      },
      undefined,
      (error) => {
        console.error('Error loading panorama:', error)
      }
    )

    // Mouse controls
    const handleMouseDown = (e: MouseEvent) => {
      isDraggingRef.current = true
      previousMousePositionRef.current = { x: e.clientX, y: e.clientY }

      // Check for hotspot click
      if (hotspots.length > 0 && cameraRef.current && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect()
        mouseRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
        mouseRef.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1

        raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current)
        const intersects = raycasterRef.current.intersectObjects(hotspotMeshesRef.current)

        if (intersects.length > 0) {
          const clickedHotspot = intersects[0].object.userData.hotspot as Hotspot
          setActiveHotspot(clickedHotspot)
          onHotspotClick?.(clickedHotspot)

          // Play audio if available
          if (enableAudio && clickedHotspot.audioUrl) {
            if (audioRef.current) {
              audioRef.current.pause()
            }
            audioRef.current = new Audio(clickedHotspot.audioUrl)
            audioRef.current.play()
            setIsPlayingAudio(true)
          }
        }
      }
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current || !sphereRef.current) return

      const deltaMove = {
        x: e.clientX - previousMousePositionRef.current.x,
        y: e.clientY - previousMousePositionRef.current.y
      }

      // Rotate sphere based on mouse movement
      const rotationSpeed = 0.005
      sphereRef.current.rotation.y += deltaMove.x * rotationSpeed
      sphereRef.current.rotation.x += deltaMove.y * rotationSpeed

      previousMousePositionRef.current = { x: e.clientX, y: e.clientY }

      // Update hotspot hover state
      if (hotspots.length > 0 && cameraRef.current && containerRef.current && showTooltip) {
        const rect = containerRef.current.getBoundingClientRect()
        mouseRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
        mouseRef.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1

        raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current)
        const intersects = raycasterRef.current.intersectObjects(hotspotMeshesRef.current)

        hotspotMeshesRef.current.forEach((mesh) => {
          const isHovered = intersects.some(i => i.object === mesh)
          if (mesh.material instanceof THREE.MeshBasicMaterial) {
            mesh.material.opacity = isHovered ? 1 : 0.8
            mesh.material.color.setHex(
              isHovered ? 0xffffff : (mesh.userData.hotspot.type === 'place' ? 0xff6b6b : mesh.userData.hotspot.type === 'info' ? 0x4ecdc4 : 0xffd93d)
            )
          }
        })
      }
    }

    const handleMouseUp = () => {
      isDraggingRef.current = false
    }

    // Touch controls for mobile
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDraggingRef.current = true
        previousMousePositionRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
      }
    }

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDraggingRef.current || !sphereRef.current || e.touches.length !== 1) return

      const deltaMove = {
        x: e.touches[0].clientX - previousMousePositionRef.current.x,
        y: e.touches[0].clientY - previousMousePositionRef.current.y
      }

      const rotationSpeed = 0.005
      sphereRef.current.rotation.y += deltaMove.x * rotationSpeed
      sphereRef.current.rotation.x += deltaMove.y * rotationSpeed

      previousMousePositionRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
    }

    const handleTouchEnd = () => {
      isDraggingRef.current = false
    }

    // Event listeners
    document.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
    document.addEventListener('touchstart', handleTouchStart, { passive: true })
    document.addEventListener('touchmove', handleTouchMove, { passive: true })
    document.addEventListener('touchend', handleTouchEnd)

    // Animation loop
    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate)

      if (autoRotate && sphereRef.current && !isDraggingRef.current) {
        sphereRef.current.rotation.y += autoRotateSpeed * 0.001
      }

      renderer.render(scene, camera)
    }
    animate()

    // Handle resize
    const handleResize = () => {
      if (!containerRef.current || !cameraRef.current || !rendererRef.current) return

      cameraRef.current.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight
      cameraRef.current.updateProjectionMatrix()
      rendererRef.current.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight)
    }

    window.addEventListener('resize', handleResize)

    // Cleanup
    return () => {
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
      document.removeEventListener('touchstart', handleTouchStart)
      document.removeEventListener('touchmove', handleTouchMove)
      document.removeEventListener('touchend', handleTouchEnd)
      window.removeEventListener('resize', handleResize)

      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }

      if (rendererRef.current) {
        rendererRef.current.dispose()
        containerRef.current?.removeChild(rendererRef.current.domElement)
      }

      if (sphereRef.current) {
        sphereRef.current.geometry.dispose()
        if (sphereRef.current.material instanceof THREE.Material) {
          sphereRef.current.material.dispose()
        }
      }
    }
  }, [imageUrl, autoRotate, autoRotateSpeed, hotspots, enableAudio, showTooltip])

  // Handle zoom
  useEffect(() => {
    if (!cameraRef.current) return

    cameraRef.current.fov = 75 / zoom
    cameraRef.current.updateProjectionMatrix()

    onZoomChange?.(zoom)
  }, [zoom, onZoomChange])

  // Handle fullscreen
  const toggleFullscreen = () => {
    if (!containerRef.current) return

    if (!isFullscreen) {
      containerRef.current.requestFullscreen()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  // Close hotspot panel
  const closeHotspotPanel = () => {
    setActiveHotspot(null)
    if (audioRef.current) {
      audioRef.current.pause()
      setIsPlayingAudio(false)
    }
  }

  // Toggle auto-rotate
  const toggleAutoRotate = () => {
    // This would need to be passed as a prop or handled differently
    // For now, we'll just log it
    console.log('Toggle auto-rotate')
  }

  return (
    <div className={`panorama-viewer ${className}`} style={{ width, height, position: 'relative' }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />

      {!isLoaded && (
        <div className="panorama-loading">
          <div className="loading-spinner" />
          <p>Cargando panorama 360°...</p>
        </div>
      )}

      {isLoaded && (
        <div className="panorama-controls">
          <button
            className="panorama-control-btn"
            onClick={() => onZoomChange?.(Math.min(zoom + 0.2, 3))}
            title="Acercar"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
              <path d="M11 8v6" />
              <path d="M8 11h6" />
            </svg>
          </button>

          <button
            className="panorama-control-btn"
            onClick={() => onZoomChange?.(Math.max(zoom - 0.2, 0.5))}
            title="Alejar"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
              <path d="M8 11h6" />
            </svg>
          </button>

          <button
            className="panorama-control-btn"
            onClick={toggleAutoRotate}
            title="Auto-rotar"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
          </button>

          <button
            className="panorama-control-btn"
            onClick={toggleFullscreen}
            title="Pantalla completa"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M8 3H5a2 2 0 0 0-2 2v3" />
              <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
              <path d="M3 16v3a2 2 0 0 0 2 2h3" />
              <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
            </svg>
          </button>

          <button
            className="panorama-control-btn"
            onClick={() => onZoomChange?.(1)}
            title="Reset zoom"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>
        </div>
      )}

      {/* Hotspot Panel */}
      {activeHotspot && (
        <div className="panorama-hotspot-panel">
          <button className="hotspot-close-btn" onClick={closeHotspotPanel}>✕</button>
          <div className="hotspot-content">
            <h3>{activeHotspot.name}</h3>
            <p>{activeHotspot.description}</p>
            {activeHotspot.imageUrl && (
              <img src={activeHotspot.imageUrl} alt={activeHotspot.name} className="hotspot-image" />
            )}
            {activeHotspot.link && (
              <a href={activeHotspot.link} target="_blank" rel="noopener noreferrer" className="hotspot-link">
                Ver más información →
              </a>
            )}
            {isPlayingAudio && (
              <div className="audio-indicator">
                <span className="audio-pulse">🔊</span> Reproduciendo audio...
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        .panorama-viewer {
          border-radius: 12px;
          overflow: hidden;
          background: #1a1a1a;
        }

        .panorama-loading {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: rgba(0, 0, 0, 0.8);
          color: white;
          z-index: 10;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 3px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 12px;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .panorama-controls {
          position: absolute;
          bottom: 16px;
          right: 16px;
          display: flex;
          gap: 8px;
          z-index: 20;
        }

        .panorama-control-btn {
          width: 40px;
          height: 40px;
          border: none;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.9);
          color: #1a1a1a;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        }

        .panorama-control-btn:hover {
          background: white;
          transform: scale(1.05);
        }

        .panorama-control-btn:active {
          transform: scale(0.95);
        }

        .panorama-viewer:fullscreen {
          border-radius: 0;
        }

        .panorama-hotspot-panel {
          position: absolute;
          top: 16px;
          left: 16px;
          max-width: 320px;
          background: rgba(255, 255, 255, 0.95);
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
          z-index: 30;
          animation: slideIn 0.3s ease-out;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .hotspot-close-btn {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 28px;
          height: 28px;
          border: none;
          border-radius: 50%;
          background: rgba(0, 0, 0, 0.1);
          color: #333;
          cursor: pointer;
          font-size: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }

        .hotspot-close-btn:hover {
          background: rgba(0, 0, 0, 0.2);
        }

        .hotspot-content h3 {
          margin: 0 0 8px;
          font-size: 18px;
          font-weight: 600;
          color: #1a1a1a;
        }

        .hotspot-content p {
          margin: 0 0 12px;
          font-size: 14px;
          line-height: 1.5;
          color: #555;
        }

        .hotspot-image {
          width: 100%;
          height: 160px;
          object-fit: cover;
          border-radius: 8px;
          margin-bottom: 12px;
        }

        .hotspot-link {
          display: inline-block;
          color: #1a5fb4;
          text-decoration: none;
          font-weight: 500;
          font-size: 14px;
        }

        .hotspot-link:hover {
          text-decoration: underline;
        }

        .audio-indicator {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 12px;
          padding: 8px 12px;
          background: rgba(0, 0, 0, 0.05);
          border-radius: 6px;
          font-size: 13px;
          color: #555;
        }

        .audio-pulse {
          animation: pulse 1.5s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }

        @media (max-width: 720px) {
          .panorama-hotspot-panel {
            top: auto;
            bottom: 80px;
            left: 8px;
            right: 8px;
            max-width: none;
          }

          .panorama-controls {
            bottom: 12px;
            right: 12px;
          }

          .panorama-control-btn {
            width: 36px;
            height: 36px;
          }
        }
      `}</style>
    </div>
  )
}
