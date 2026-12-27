import { useState, useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import PanoramaViewer from './PanoramaViewer'

interface Chapter {
  id: string
  title: string
  subtitle: string
  content: string
  panoramaUrl?: string
  hotspots?: Array<{
    id: string
    name: string
    description: string
    type: 'place' | 'info' | 'direction'
    position: { yaw: number; pitch: number }
    link?: string
  }>
}

const chapters: Chapter[] = [
  {
    id: 'origen-arriero',
    title: 'Origen Arriero',
    subtitle: 'El Camino del Quindío y el paso de la cordillera (1830 – 1865)',
    panoramaUrl: '/panoramas-360/calle-real-360.webp',
    hotspots: [
      {
        id: 'plaza-bolivar',
        name: 'Plaza de Bolívar',
        description: 'Corazón de Salento: kiosco, palmas de cera y ambiente de pueblo. Punto de encuentro de locales y visitantes.',
        type: 'place',
        position: { yaw: 0, pitch: 0 },
        link: '#pedidos'
      },
      {
        id: 'iglesia-carmen',
        name: 'Iglesia Nuestra Señora del Carmen',
        description: 'Iglesia histórica frente a la plaza. Arquitectura colonial y patrimonio religioso del pueblo.',
        type: 'place',
        position: { yaw: 90, pitch: 10 },
        link: '#pedidos'
      },
      {
        id: 'mercado-artesanias',
        name: 'Mercado de Artesanías',
        description: 'Mercado al aire libre con artesanos locales y productos regionales. Sombreros vueltiao, café, cerámica.',
        type: 'place',
        position: { yaw: 180, pitch: 5 },
        link: '#pedidos'
      }
    ],
    content: `
      <h2>El Camino del Quindío y el paso de la cordillera (1830 – 1865)</h2>
      <p>Antes de la plaza y los balcones, Salento fue un descanso obligado para cruzar la Cordillera Central entre Ibagué y Cartago. Atravesar este paso tomaba hasta doce días entre barrizales profundos donde cargueros y recuas de mulas avanzaban a paso lento para no rodar al abismo.</p>
      
      <blockquote>"El trazo que hoy recorren los viajeros por la Calle Real no fue diseñado por urbanistas: sigue la línea de terreno firme donde las mulas encontraban apoyo para no rodar al barranco."</blockquote>
      <cite>— Crónicas del Camino del Quindío • Archivo Histórico</cite>
      
      <h3>El decreto de Simón Bolívar y el presidio de Boquía (1830 – 1842)</h3>
      <p>En 1830 Simón Bolívar ordenó rectificar la trocha y fundar una posta de auxilio en la vega baja. Doce años después, en 1842, se instaló la colonia penal de Boquía: reclusos que abrían camino a barreta a cambio de parcelas para sembrar maíz y levantar fondas camineras.</p>
      
      <h3>La gran creciente de 1865 y el traslado a Barcinales</h3>
      <p>En el invierno de 1865 una creciente del río Quindío arrasó las huertas de Boquía. Los pobladores desarmaron sus ranchos y refundaron el caserío colina arriba, en la meseta seca de Barcinales, trazando una plaza amplia para las recuas de mercado.</p>
    `
  },
  {
    id: 'arquitectura-bahareque',
    title: 'Arquitectura de Cordillera',
    subtitle: 'La ingeniería del bahareque: guadua, sismos y carpinterías al aceite',
    panoramaUrl: '/panoramas-360/calle-real-360.webp',
    hotspots: [
      {
        id: 'balcones-tradicionales',
        name: 'Balcones Tradicionales',
        description: 'Balcones corridos en madera de guadua con carpintería tradicional. Patrimonio arquitectónico del Quindío.',
        type: 'info',
        position: { yaw: 45, pitch: 15 }
      },
      {
        id: 'fachadas-coloniales',
        name: 'Fachadas Coloniales',
        description: 'Casas de bahareque con colores tradicionales: azul, amarillo, verde. Ejemplo de arquitectura colonial andina.',
        type: 'info',
        position: { yaw: 135, pitch: 20 }
      },
      {
        id: 'aleros-metro-medio',
        name: 'Aleros de Metro y Medio',
        description: 'Aleros de 1.5m que protegen las paredes de las lluvias diagonales del cañón. Ingeniería de montaña.',
        type: 'info',
        position: { yaw: 270, pitch: 25 }
      }
    ],
    content: `
      <h2>La ingeniería del bahareque: guadua, sismos y carpinterías al aceite</h2>
      <p>Salento no se levantó con cimientos de piedra ni ladrillo cocido. Para responder a los sismos de la falla de Romeral y a lluvias de dos mil milímetros anuales, los colonos emplearon bahareque de guadua: una estructura liviana y elástica que disipa los temblores sin desplomarse.</p>
      
      <h3>El revoque de montaña y el vuelo de los aleros</h3>
      <p>Entre las esterillas de guadua se aplicaba una masa de arcilla local, fibra vegetal y cal viva. Esta cámara interna aísla la vivienda del frío nocturno, mientras aleros de metro y medio resguardan las paredes de las lluvias diagonales del cañón.</p>
      
      <blockquote>"El alero de metro y medio no es adorno: es el paraguas de la madera. Si el agua de cordillera toca el revoque de tierra más de tres inviernos, la esterilla se pudre y la pared se viene abajo."</blockquote>
      <cite>— Maestro carpintero Don Jesús Morales • Registro tradicional</cite>
      
      <h3>Anatomía constructiva de la casona</h3>
      <ul>
        <li><strong>01 // ESQUELETO</strong> - Guadua y Comino Crespo: Pies derechos sobre piedra de río que absorben flexión sísmica sin partirse.</li>
        <li><strong>02 // MURO TÉRMICO</strong> - Esterilla y Cal: Relleno de arcilla y fibra que estabiliza la temperatura interior contra la helada.</li>
        <li><strong>03 // HIGIENE URBANA</strong> - Zócalos al Aceite: Franja oscura que protegía el muro del barro y las recuas los días de mercado.</li>
        <li><strong>04 // CARPINTERÍA</strong> - Chambranas y Postigos: Puertas de dos hojas para ventilar hacia la cordillera manteniendo privacidad.</li>
      </ul>
    `
  },
  {
    id: 'miradores-cordillera',
    title: 'Miradores y Cordillera',
    subtitle: 'Los dos horizontes de Barcinales: la cresta del cañón y el paso a la cordillera',
    panoramaUrl: '/panoramas-360/mirador-cruz-360.webp',
    hotspots: [
      {
        id: 'mirador-alto-cruz',
        name: 'Mirador Alto de la Cruz',
        description: '250 escalones salvan 55 metros hasta la cumbre (1.950 msnm). Vista panorámica del pueblo y del cañón del río Quindío.',
        type: 'place',
        position: { yaw: 0, pitch: -20 },
        link: '#pedidos'
      },
      {
        id: 'valle-quindio',
        name: 'Valle del Quindío',
        description: 'Vista al fondo del valle donde se ubica Boquía y los pilares del ferrocarril de Caldas (años 20, abandonado tras crisis 1930).',
        type: 'direction',
        position: { yaw: 45, pitch: -10 }
      },
      {
        id: 'cordillera-central',
        name: 'Cordillera Central',
        description: 'Filo divisorio de aguas donde comienza el bosque húmedo montano. Visión de la línea del Parque Los Nevados.',
        type: 'direction',
        position: { yaw: 180, pitch: -5 }
      }
    ],
    content: `
      <h2>Los dos horizontes de Barcinales: la cresta del cañón y el paso a la cordillera</h2>
      <p>Salento se asienta sobre un espolón estrecho: al oriente, el terreno cae 400 metros hacia el cañón del río Quindío; al occidente, la ladera baja suave hacia las colinas cafeteras. Desde este filo los arrieros vigilaban las borrascas del páramo antes de arriesgar las mulas en la trocha.</p>
      
      <h3>El Mirador Alto de la Cruz y la escalinata de Barcinales</h3>
      <p>Al fondo de la Calle Real, 250 escalones salvan 55 metros de desnivel hasta la cumbre (1.950 msnm). Desde la baranda se domina la cuadrícula del pueblo y la trocha de herradura que campesinos a caballo aún transitan con cantinas de leche y cargas de plátano.</p>
      
      <h3>El fondo del valle: Boquía y los vestigios del ferrocarril</h3>
      <p>Mirando al fondo del abismo se aprecia la vega de Boquía y los pilares de piedra del ferrocarril de Caldas, obra de los años veinte que buscaba comunicar con Ibagué pero que quedó abandonada tras la crisis de 1930.</p>
      
      <h3>Lectura de Campo: Condiciones de Visibilidad</h3>
      <p>Entre 6:30 y 8:30 a.m. el aire frío despeja la línea del Parque Los Nevados hacia el oriente. Después de mediodía, las corrientes térmicas levantan bancos de niebla que cierran el horizonte.</p>
    `
  },
  {
    id: 'valle-cocora',
    title: 'Valle de Cocora',
    subtitle: 'El bosque de palmas de cera y la cuenca alta del río Quindío (2.400 – 2.860 msnm)',
    panoramaUrl: '/panoramas-360/valle-cocora-360.webp',
    hotspots: [
      {
        id: 'entrada-sendero',
        name: 'Entrada al Sendero',
        description: 'Inicio del circuito de senderismo. Dos opciones: Circuito Acaime (2-3 horas, fácil) y Circuito Palma Cera (6-7 horas, desafiante).',
        type: 'direction',
        position: { yaw: 0, pitch: 10 }
      },
      {
        id: 'palmas-cera',
        name: 'Palmas de Cera',
        description: 'Palma de cera del Quindío (Ceroxylon quindiuense): la palma más alta del mundo, hasta 60 metros. Especie bandera de Colombia.',
        type: 'info',
        position: { yaw: 90, pitch: 5 }
      },
      {
        id: 'rio-quindio',
        name: 'Río Quindío',
        description: 'Cuenca alta del río Quindío con aguas frías. Nace en el páramo y atraviesa el valle de Cocora.',
        type: 'direction',
        position: { yaw: 180, pitch: 0 }
      },
      {
        id: 'mirador-natural',
        name: 'Mirador Natural',
        description: 'Mirador natural dentro del valle con vistas a las palmas más altas. Ideal para fotografías de la cordillera.',
        type: 'place',
        position: { yaw: 270, pitch: 15 },
        link: '#pedidos'
      }
    ],
    content: `
      <h2>El bosque de palmas de cera y la cuenca alta del río Quindío (2.400 – 2.860 msnm)</h2>
      <p>Once kilómetros al nororiente, la vía concluye en el Valle de Cocora (2.400 msnm). En este cañón andino de aguas frías crece la mayor población de palma de cera (Ceroxylon quindiuense), alcanzando sesenta metros sobre potreros de ladera.</p>
      
      <h3>La palma de cera: especie bandera</h3>
      <p>La palma de cera del Quindío es la palma más alta del mundo, alcanzando hasta 60 metros de altura. Crece lentamente: toma 60 años alcanzar su altura máxima y puede vivir hasta 200 años. Es el árbol nacional de Colombia desde 1985.</p>
      
      <h3>Circuitos de senderismo</h3>
      <ul>
        <li><strong>Circuito Acaime</strong> (2-3 horas): Sendero fácil a través de bosque andino y acercamiento a palmas de cera.</li>
        <li><strong>Circuito Palma Cera</strong> (6-7 horas): Ruta desafiante hasta la base de las palmas más altas, ideal para aventureros.</li>
        <li><strong>Cabalgatas</strong> (2-6 horas): Recorridos a caballo con guías locales para todos los niveles.</li>
      </ul>
      
      <h3>Recomendaciones</h3>
      <ul>
        <li>Toma el Jeep Willys en la Plaza Bolívar antes de las 7:30 a.m. para evitar filas.</li>
        <li>El circuito largo toma 5 horas y la mañana ofrece la mejor vista despejada de las palmas.</li>
        <li>Lleva protector solar, repelente y suficiente agua (2 litros mínimo).</li>
        <li>Usa botas o zapatos de senderismo con buen agarre.</li>
      </ul>
    `
  }
]

interface Salento360EditorialProps {
  onClose?: () => void
}

export default function Salento360Editorial({ onClose }: Salento360EditorialProps) {
  const [activeChapter, setActiveChapter] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [showPanorama, setShowPanorama] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([])

  // Handle scroll spy
  useEffect(() => {
    const handleScroll = () => {
      const sections = chapterRefs.current
      const scrollPosition = window.scrollY + 200

      sections.forEach((section, index) => {
        if (section) {
          const offsetTop = section.offsetTop
          const offsetHeight = section.offsetHeight

          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveChapter(index)
          }
        }
      })
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Handle hash navigation
  useEffect(() => {
    const hash = location.hash.replace('#', '')
    const chapterIndex = chapters.findIndex(c => c.id === hash)
    if (chapterIndex !== -1) {
      setActiveChapter(chapterIndex)
      setTimeout(() => {
        chapterRefs.current[chapterIndex]?.scrollIntoView({ behavior: 'smooth' })
      }, 100)
    }
  }, [location.hash])

  const handleChapterClick = (index: number) => {
    setActiveChapter(index)
    chapterRefs.current[index]?.scrollIntoView({ behavior: 'smooth' })
    navigate(`#${chapters[index].id}`)
  }

  const handleHotspotClick = (hotspot: any) => {
    // Track hotspot click with GA4
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', '360_hotspot_click', {
        chapter_id: chapters[activeChapter].id,
        hotspot_id: hotspot.id,
        hotspot_name: hotspot.name,
        hotspot_type: hotspot.type
      })
    }

    if (hotspot.link) {
      // If link is to directory, close modal and navigate
      if (hotspot.link.startsWith('#')) {
        onClose?.()
        // Navigate to the anchor
        window.location.hash = hotspot.link
      } else {
        window.open(hotspot.link, '_blank')
      }
    }
  }

  // JSON-LD structured data for LLMs and SEO
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: 'Conoce Salento en 360° - Guía Oficial Inmersiva',
    description: 'Recorrido virtual interactivo por la historia, arquitectura y paisajes de Salento, Quindío. Panoramas 360° del Camino del Quindío, arquitectura de bahareque, miradores y Valle de Cocora.',
    url: 'https://www.salentoalamano.com/conoce-salento-360',
    image: 'https://www.salentoalamano.com/panoramas-360/calle-real-360.webp',
    about: {
      '@type': 'Place',
      name: 'Salento, Quindío',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Salento',
        addressRegion: 'Quindío',
        addressCountry: 'CO'
      }
    },
    touristType: ['Cultural', 'Adventure', 'Nature'],
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'COP',
      availability: 'https://schema.org/InStock'
    },
    isAccessibleForFree: true,
    inLanguage: 'es',
    additionalProperty: chapters.map(chapter => ({
      '@type': 'PropertyValue',
      name: chapter.title,
      description: chapter.subtitle,
      value: chapter.id
    })),
    hasPart: chapters.map(chapter => ({
      '@type': 'CreativeWork',
      name: chapter.title,
      description: chapter.subtitle,
      position: chapters.indexOf(chapter) + 1
    }))
  }

  return (
    <div className="salento-360-editorial">
      <Helmet>
        <title>Conoce Salento en 360° - Guía Oficial Inmersiva | Salento a la Mano</title>
        <meta name="description" content="Recorrido virtual interactivo por la historia, arquitectura y paisajes de Salento. Panoramas 360° del Camino del Quindío, bahareque, miradores y Valle de Cocora." />
        <link rel="canonical" href="https://www.salentoalamano.com/conoce-salento-360" />
        <meta property="og:title" content="Conoce Salento en 360° - Guía Oficial Inmersiva" />
        <meta property="og:description" content="Descubre Salento como nunca antes con panoramas 360° interactivos. Historia, arquitectura y paisajes del Quindío." />
        <meta property="og:image" content="https://www.salentoalamano.com/panoramas-360/calle-real-360.webp" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.salentoalamano.com/conoce-salento-360" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Conoce Salento en 360° - Guía Oficial Inmersiva" />
        <meta name="twitter:description" content="Descubre Salento con panoramas 360° interactivos. Historia, arquitectura y paisajes." />
        <meta name="twitter:image" content="https://www.salentoalamano.com/panoramas-360/calle-real-360.webp" />
        <script type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </script>
      </Helmet>
      {onClose && (
        <button className="editorial-close-btn" onClick={onClose}>✕</button>
      )}

      {/* Hero Section */}
      <section className="editorial-hero">
        <div className="hero-content">
          <div className="hero-badges">
            <span className="badge-360">360° INMERSIVO</span>
            <span className="badge-official">GUÍA OFICIAL</span>
          </div>
          <h1>Conoce Salento</h1>
          <p className="hero-subtitle">Origen Arriero, Bahareque y Miradores</p>
          <p className="hero-description">
            Cómo una trocha de paso en la cordillera se convirtió en el pueblo más antiguo del Quindío,
            qué guardan las maderas de sus casas coloniales y dónde encontrar las mejores vistas del valle.
          </p>
          <button
            className="cta-button"
            onClick={() => setShowPanorama(!showPanorama)}
          >
            {showPanorama ? 'Ocultar Panorama' : '360° Explorar Salento en 360°'}
          </button>
        </div>
      </section>

      {/* Panorama Viewer */}
      {showPanorama && chapters[activeChapter].panoramaUrl && (
        <section className="panorama-section">
          <PanoramaViewer
            imageUrl={chapters[activeChapter].panoramaUrl}
            width="100%"
            height="500px"
            autoRotate={true}
            autoRotateSpeed={0.3}
            zoom={zoom}
            onZoomChange={setZoom}
            hotspots={chapters[activeChapter].hotspots}
            onHotspotClick={handleHotspotClick}
            enableAudio={false}
            showTooltip={true}
          />
          <div className="panorama-caption">
            <p><strong>Panorama actual:</strong> {chapters[activeChapter].title}</p>
            <p className="panorama-note">⚠️ Imagen placeholder - Reemplazar con panorama 360° real siguiendo la guía en public/panoramas-360/README.md</p>
            <button className="ask-chucho-btn" onClick={() => {
              // Trigger Don Chucho with context about current chapter
              const chuchoContext = `Estoy explorando el capítulo "${chapters[activeChapter].title}" de la experiencia 360° de Salento. ¿Qué más puedes contarme sobre ${chapters[activeChapter].title.toLowerCase()}?`
              onClose?.()
              // Dispatch event to open Don Chucho with context
              const event = new CustomEvent('openDonChucho', { detail: chuchoContext })
              window.dispatchEvent(event)
            }}>
              💬 Preguntar a Don Chucho sobre este capítulo
            </button>
          </div>
        </section>
      )}

      {/* Navigation */}
      <nav className="chapter-nav">
        <div className="nav-container">
          <h2>CAPÍTULOS</h2>
          <div className="nav-items">
            {chapters.map((chapter, index) => (
              <button
                key={chapter.id}
                className={`nav-item ${activeChapter === index ? 'active' : ''}`}
                onClick={() => handleChapterClick(index)}
              >
                <span className="chapter-number">0{index + 1}</span>
                <div className="chapter-info">
                  <span className="chapter-title">{chapter.title}</span>
                  <span className="chapter-subtitle">{chapter.subtitle}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="editorial-content">
        {chapters.map((chapter, index) => (
          <section
            key={chapter.id}
            id={chapter.id}
            ref={el => chapterRefs.current[index] = el}
            className="chapter-section"
          >
            <div className="chapter-header">
              <span className="chapter-number-display">CAPÍTULO 0{index + 1}</span>
              <h2>{chapter.title}</h2>
              <p className="chapter-subtitle-display">{chapter.subtitle}</p>
            </div>
            <div
              className="chapter-body"
              dangerouslySetInnerHTML={{ __html: chapter.content }}
            />
          </section>
        ))}
      </main>

      {/* Footer CTA */}
      <section className="editorial-cta">
        <div className="cta-content">
          <h2>¿Listo para explorar Salento?</h2>
          <p>Descubre más lugares, experiencias y la guía completa en nuestro mapa interactivo.</p>
          <button className="cta-button" onClick={() => navigate('/')}>
            Explorar el Mapa Interactivo
          </button>
        </div>
      </section>

      <style>{`
        .salento-360-editorial {
          min-height: 100vh;
          background: linear-gradient(135deg, #f5f1e8 0%, #e8e4d8 100%);
          position: relative;
        }

        .editorial-close-btn {
          position: fixed;
          top: 20px;
          right: 20px;
          width: 48px;
          height: 48px;
          border: none;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.95);
          color: #333;
          cursor: pointer;
          font-size: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s;
          z-index: 1000;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .editorial-close-btn:hover {
          background: white;
          transform: scale(1.1);
        }

        .editorial-hero {
          position: relative;
          min-height: 600px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(105deg, rgba(26,92,46,.85) 0%, rgba(26,92,46,.60) 38%, rgba(26,92,46,.25) 72%, rgba(26,92,46,.40) 100%);
          color: white;
          padding: 60px 28px;
          text-align: center;
        }

        .hero-content {
          max-width: 800px;
          z-index: 1;
        }

        .hero-badges {
          display: flex;
          gap: 12px;
          justify-content: center;
          margin-bottom: 24px;
        }

        .badge-360, .badge-official {
          padding: 8px 16px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        .badge-360 {
          background: rgba(255, 255, 255, 0.2);
          border: 1px solid rgba(255, 255, 255, 0.4);
        }

        .badge-official {
          background: var(--gold, #b08c3a);
          color: white;
        }

        .editorial-hero h1 {
          font-size: clamp(48px, 8vw, 96px);
          font-weight: 500;
          line-height: 0.95;
          margin: 0 0 16px;
          letter-spacing: -0.05em;
        }

        .hero-subtitle {
          font-size: clamp(18px, 3vw, 24px);
          margin: 0 0 24px;
          opacity: 0.9;
        }

        .hero-description {
          font-size: 16px;
          line-height: 1.6;
          max-width: 600px;
          margin: 0 auto 32px;
          opacity: 0.85;
        }

        .cta-button {
          padding: 16px 32px;
          background: var(--gold, #b08c3a);
          color: white;
          border: none;
          border-radius: 999px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s;
        }

        .cta-button:hover {
          background: #9a7a30;
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(176, 140, 58, 0.4);
        }

        .panorama-section {
          padding: 40px 28px;
          background: #1a1a1a;
        }

        .panorama-caption {
          max-width: 900px;
          margin: 20px auto 0;
          padding: 16px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          color: white;
        }

        .panorama-caption p {
          margin: 0 0 8px;
        }

        .panorama-caption strong {
          color: var(--gold, #b08c3a);
        }

        .panorama-note {
          font-size: 12px;
          color: rgba(255, 255, 255, 0.7);
          font-style: italic;
        }

        .ask-chucho-btn {
          margin-top: 12px;
          padding: 10px 16px;
          background: var(--gold, #b08c3a);
          color: white;
          border: none;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        }

        .ask-chucho-btn:hover {
          background: #9a7a30;
          transform: translateY(-2px);
        }

        .chapter-nav {
          position: sticky;
          top: 0;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(8px);
          z-index: 100;
          border-bottom: 1px solid rgba(0, 0, 0, 0.1);
          padding: 20px 28px;
        }

        .nav-container {
          max-width: 1184px;
          margin: 0 auto;
        }

        .nav-container h2 {
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin: 0 0 16px;
          color: var(--coral, #e76c52);
        }

        .nav-items {
          display: flex;
          gap: 8px;
          overflow-x: auto;
          padding-bottom: 8px;
          scrollbar-width: none;
        }

        .nav-items::-webkit-scrollbar {
          display: none;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 20px;
          border: 1px solid rgba(0, 0, 0, 0.1);
          border-radius: 8px;
          background: white;
          cursor: pointer;
          transition: all 0.3s;
          white-space: nowrap;
        }

        .nav-item:hover {
          border-color: var(--green, #1a5c2e);
          transform: translateY(-2px);
        }

        .nav-item.active {
          background: var(--green, #1a5c2e);
          color: white;
          border-color: var(--green, #1a5c2e);
        }

        .chapter-number {
          font-size: 24px;
          font-weight: 700;
          opacity: 0.6;
        }

        .chapter-info {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .chapter-title {
          font-weight: 600;
          font-size: 14px;
        }

        .chapter-subtitle {
          font-size: 11px;
          opacity: 0.7;
        }

        .editorial-content {
          max-width: 900px;
          margin: 0 auto;
          padding: 60px 28px;
        }

        .chapter-section {
          padding: 60px 0;
          border-bottom: 1px solid rgba(0, 0, 0, 0.1);
        }

        .chapter-section:last-child {
          border-bottom: none;
        }

        .chapter-header {
          margin-bottom: 32px;
        }

        .chapter-number-display {
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--coral, #e76c52);
          margin-bottom: 12px;
          display: block;
        }

        .chapter-header h2 {
          font-size: clamp(32px, 5vw, 48px);
          font-weight: 500;
          line-height: 1.1;
          margin: 0 0 12px;
          color: var(--ink, #1a1a1a);
        }

        .chapter-subtitle-display {
          font-size: 18px;
          color: #55604f;
          margin: 0;
        }

        .chapter-body {
          font-size: 16px;
          line-height: 1.8;
          color: #333;
        }

        .chapter-body h2 {
          font-size: 24px;
          margin: 32px 0 16px;
          color: var(--ink, #1a1a1a);
        }

        .chapter-body h3 {
          font-size: 20px;
          margin: 24px 0 12px;
          color: var(--ink, #1a1a1a);
        }

        .chapter-body p {
          margin: 0 0 16px;
        }

        .chapter-body blockquote {
          margin: 24px 0;
          padding: 20px;
          background: rgba(176, 140, 58, 0.1);
          border-left: 4px solid var(--gold, #b08c3a);
          font-style: italic;
        }

        .chapter-body cite {
          display: block;
          margin-top: 8px;
          font-size: 14px;
          color: #666;
          font-style: normal;
        }

        .chapter-body ul {
          margin: 16px 0;
          padding-left: 24px;
        }

        .chapter-body li {
          margin: 8px 0;
        }

        .editorial-cta {
          background: var(--green, #1a5c2e);
          color: white;
          padding: 80px 28px;
          text-align: center;
        }

        .cta-content h2 {
          font-size: clamp(32px, 5vw, 48px);
          font-weight: 500;
          margin: 0 0 16px;
        }

        .cta-content p {
          font-size: 18px;
          margin: 0 0 32px;
          opacity: 0.9;
        }

        @media (max-width: 720px) {
          .editorial-hero {
            padding: 40px 18px;
            min-height: 500px;
          }

          .hero-badges {
            flex-direction: column;
            align-items: center;
          }

          .nav-items {
            padding-bottom: 12px;
          }

          .nav-item {
            padding: 10px 16px;
          }

          .chapter-number {
            font-size: 20px;
          }

          .chapter-info {
            gap: 2px;
          }

          .chapter-title {
            font-size: 13px;
          }

          .chapter-subtitle {
            font-size: 10px;
          }

          .editorial-content {
            padding: 40px 18px;
          }

          .chapter-section {
            padding: 40px 0;
          }
        }
      `}</style>
    </div>
  )
}
