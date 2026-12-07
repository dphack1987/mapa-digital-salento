import { useState, useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import { CheckCircle, Clock, MapPin, Shield, Calendar, ExternalLink, Share2, AlertTriangle } from 'lucide-react'
import seoLandingService from '../services/seoLandingService'
import translationService from '../services/translationService'

const tr = (key: string, fallback?: string): string => translationService.translate(key, fallback)

interface DynamicLandingPageProps {
  slug: string
  onClose?: () => void
}

const DynamicLandingPage: React.FC<DynamicLandingPageProps> = ({ slug, onClose }) => {
  const [page, setPage] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<string>('')

  useEffect(() => {
    seoLandingService.initialize()
    const pageData = seoLandingService.getPage(slug)
    setPage(pageData)
    setLoading(false)
    
    if (pageData) {
      setLastUpdated(new Date(pageData.lastUpdated).toLocaleString('es-ES'))
    }
  }, [slug])

  if (loading) {
    return (
      <div className="landing-page-loading">
        <div className="loading-spinner">{tr('dlp.loading','Cargando información oficial...')}</div>
      </div>
    )
  }

  if (!page) {
    return (
      <div className="landing-page-error">
        <AlertTriangle size={48} />
        <h2>{tr('dlp.notFound','Página no encontrada')}</h2>
        <p>{tr('dlp.notFoundText','La información que buscas no está disponible actualmente.')}</p>
        {onClose && <button onClick={onClose}>{tr('dlp.backHome','Volver al inicio')}</button>}
      </div>
    )
  }

  const metaTags = seoLandingService.generateMetaTags(page) as Record<string, string>
  const schema = page.schema

  const handleShare = async () => {
    const shareData = {
      title: page.title || 'Salento a la Mano',
      text: page.description || 'Información oficial de Salento, Quindío',
      url: window.location.href,
    }
    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        await navigator.clipboard.writeText(`${shareData.title} — ${shareData.url}`)
        alert('Enlace copiado al portapapeles')
      }
    } catch {
      // usuario canceló o portapapeles no disponible
    }
  }

  return (
    <div className="dynamic-landing-page">
      <Helmet>
        <title>{metaTags.title}</title>
        <meta name="description" content={metaTags.description} />
        <meta name="keywords" content={metaTags.keywords} />
        
        {/* Open Graph */}
        <meta property="og:title" content={metaTags['og:title']} />
        <meta property="og:description" content={metaTags['og:description']} />
        <meta property="og:url" content={metaTags['og:url']} />
        <meta property="og:type" content={metaTags['og:type']} />
        <meta property="og:image" content={metaTags['og:image']} />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content={metaTags['twitter:card']} />
        <meta name="twitter:title" content={metaTags['twitter:title']} />
        <meta name="twitter:description" content={metaTags['twitter:description']} />
        <meta name="twitter:image" content={metaTags['twitter:image']} />
        
        {/* Schema.org */}
        <script type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      </Helmet>

      <div className="landing-header">
        <div className="landing-container">
          <div className="official-badge">
            <Shield size={20} />
            <span>{tr('dlp.official','Información Oficial')}</span>
          </div>
          <h1>{page.title}</h1>
          <p className="landing-description">{page.description}</p>
          
          <div className="landing-meta">
            <div className="meta-item">
              <Clock size={16} />
              <span>Actualizado: {lastUpdated}</span>
            </div>
            <div className="meta-item">
              <MapPin size={16} />
              <span>Salento, Quindío</span>
            </div>
            <div className="meta-item source-badge">
              <CheckCircle size={16} />
              <span>Fuente: {page.source === 'official' ? 'Oficial' : page.source === 'community' ? 'Comunidad' : 'Mixta'}</span>
            </div>
          </div>

          <div className="status-indicator">
            <span className="status-dot green"></span>
            <span className="status-text">{tr('dlp.operating','SITUACIÓN OPERATIVA')}</span>
          </div>
        </div>
      </div>

      <div className="landing-content">
        <div className="landing-container">
          <div 
            className="landing-body"
            dangerouslySetInnerHTML={{ __html: page.content }}
          />

          <div className="landing-actions">
            <div className="action-grid">
              <a className="action-button primary" href="/categorias/">
                <ExternalLink size={18} />
                Ver Servicios Disponibles
              </a>
              <button className="action-button secondary" onClick={handleShare}>
                <Share2 size={18} />
                Compartir Información
              </button>
            </div>
          </div>

          <div className="landing-faq">
            <h2>{tr('dlp.faq','Preguntas Frecuentes')}</h2>
            <div className="faq-list">
              {Array.isArray(schema.mainEntity) && schema.mainEntity.map((item: any, index: number) => (
                <div key={index} className="faq-item">
                  <h3>{item.name}</h3>
                  <p>{item.acceptedAnswer.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="landing-footer">
            <div className="official-source">
              <Shield size={24} />
              <div>
                <h3>{tr('dlp.official','Información Oficial')}</h3>
                <p>{tr('dlp.source','Esta información es proporcionada por la Red de Prestadores Turísticos de Salento, garantizando veracidad y actualización constante.')}</p>
              </div>
            </div>
            
            <div className="contact-info">
              <h4>{tr('dlp.needMore','¿Necesitas más información?')}</h4>
              <p>{tr('dlp.contactAllies','Contacta directamente con nuestros aliados locales:')}</p>
              <button 
                className="contact-button"
                onClick={() => window.open('https://wa.me/573174426044?text=Hola%20Salento%20a%20la%20Mano%20-%20Información%20Oficial', '_blank')}
              >
                WhatsApp de Asistencia
              </button>
            </div>
          </div>
        </div>
      </div>

      {onClose && (
        <button className="close-landing" onClick={onClose}>
          ✕
        </button>
      )}
    </div>
  )
}

export default DynamicLandingPage