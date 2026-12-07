/**
 * Landing Page: Valle del Cocora Accesible 100
 * Optimizada para keywords: "valle cocora accesible", "palmas de cera", "senderismo"
 */

import { useState, useEffect } from 'react'
import translationService from '../services/translationService'

const tr = (key: string, fallback?: string): string => translationService.translate(key, fallback)
import { Mountain, TreePine, Camera, MapPin, Clock, CheckCircle, AlertTriangle, X, Phone, Navigation } from 'lucide-react'

interface LandingPageValleCocoraProps {
  onClose?: () => void
}

const LandingPageValleCocora: React.FC<LandingPageValleCocoraProps> = ({ onClose }) => {
  const [loading, setLoading] = useState(true)
  const [valleData, setValleData] = useState({
    accesibilidad: 100,
    senderismoDisponible: true,
    toursOperativos: true,
    palmasVisibles: true,
    ultimaActualizacion: new Date().toLocaleDateString('es-CO')
  })

  useEffect(() => {
    setTimeout(() => {
      setLoading(false)
    }, 1000)
  }, [])

  const senderismoRoutes = [
    { nombre: tr('lpvc.r1name','Ruta Principal'), distancia: "6 km", dificultad: tr('lpvc.diffMed','Media'), tiempo: "2-3 horas", estado: tr('lpvc.accessible100','100% accesible') },
    { nombre: tr('lpvc.r2name','Ruta Acolmonada'), distancia: "12 km", dificultad: tr('lpvc.diffHigh','Alta'), tiempo: "4-5 horas", estado: tr('lpvc.accessible100','100% accesible') },
    { nombre: tr('lpvc.r3name','Ruta Bosque Nublado'), distancia: "8 km", dificultad: tr('lpvc.diffMed','Media'), tiempo: "3 horas", estado: tr('lpvc.accessible100','100% accesible') }
  ]

  const toursDisponibles = [
    { nombre: tr('lpvc.t1name','Tour Jeep Willys'), duracion: "30 min", precio: "$8.000", estado: tr('lpvc.operational','Operativo') },
    { nombre: tr('lpvc.t2name','Tour Caballo'), duracion: "2 horas", precio: "$25.000", estado: tr('lpvc.operational','Operativo') },
    { nombre: tr('lpvc.t3name','Tour Fotográfico'), duracion: "3 horas", precio: "$15.000", estado: tr('lpvc.operational','Operativo') }
  ]

  const recomendaciones = [
    tr('lpvc.rec1','Llevar ropa cómoda y calzado adecuado para senderismo'),
    tr('lpvc.rec2','Protector solar y repelente de insectos'),
    tr('lpvc.rec3','Cámara para fotografiar las palmas de cera'),
    tr('lpvc.rec4','Agua y snacks para la caminata'),
    tr('lpvc.rec5','Llegar temprano (7:00-10:00 AM) para evitar multitudes')
  ]

  if (loading) {
    return (
      <div className="landing-page-loading">
        <div className="spinner"></div>
        <p>{tr('lpvc.loading','Cargando información del Valle del Cocora...')}</p>
      </div>
    )
  }

  return (
    <div className="landing-page-valle-cocora">
      {/* Header */}
      <header className="landing-header">
        <div className="header-content">
          <div className="header-main">
            <h1>{tr('lpvc.title','Valle del Cocora Accesible 100%: Palmas de Cera y Senderismo')}</h1>
            <p className="subtitle">{tr('lpvc.subtitle','El Valle del Cocora está completamente accesible para turismo. Disfruta de las palmas de cera más altas del mundo en condiciones óptimas.')}</p>
            <div className="last-update">
              <Clock size={16} />
              <span>{tr('lpvc.lastUpdate','Última actualización:')} {valleData.ultimaActualizacion}</span>
            </div>
          </div>
          {onClose && (
            <button className="close-button" onClick={onClose} aria-label={tr('intl.close','Cerrar')}>
              <X size={24} />
            </button>
          )}
        </div>
      </header>

      {/* Resumen de Accesibilidad */}
      <section className="accessibility-summary">
        <div className="summary-card">
          <div className="summary-icon">
            <CheckCircle size={32} />
          </div>
          <div className="summary-data">
            <span className="summary-value">{valleData.accesibilidad}%</span>
            <span className="summary-label">{tr('lpvc.accessible','Accesible')}</span>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon">
            <TreePine size={32} />
          </div>
          <div className="summary-data">
            <span className="summary-value">{tr('lpvc.yes','Sí')}</span>
            <span className="summary-label">{tr('lpvc.hiking','Senderismo')}</span>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon">
            <Camera size={32} />
          </div>
          <div className="summary-data">
            <span className="summary-value">{tr('lpvc.yes','Sí')}</span>
            <span className="summary-label">{tr('lpvc.photo','Fotografía')}</span>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon">
            <Mountain size={32} />
          </div>
          <div className="summary-data">
            <span className="summary-value">{tr('lpvc.yes','Sí')}</span>
            <span className="summary-label">{tr('lpvc.tours','Tours')}</span>
          </div>
        </div>
      </section>

      {/* Información Principal */}
      <section className="main-info">
        <div className="info-card">
          <h2>{tr('lpvc.palmsTitle','🌴 Las Palmas de Cera del Quindío')}</h2>
          <p>
            {tr('lpvc.palmsText','El Valle del Cocora es hogar de la palma de cera del Quindío (Ceroxylon quindiuense), el árbol nacional de Colombia y la palma más alta del mundo, alcanzando hasta 60 metros de altura. Este espectacular paisaje es parte del Parque Nacional Natural Los Nevados y es accesible en su totalidad.')}
          </p>
          <div className="highlights">
            <div className="highlight-item">
              <TreePine size={20} />
              <span>{tr('lpvc.maxHeight','Altura máxima: 60 metros')}</span>
            </div>
            <div className="highlight-item">
              <MapPin size={20} />
              <span>{tr('lpvc.altitude','Altitud: 2.400 - 3.000 m s.n.m.')}</span>
            </div>
            <div className="highlight-item">
              <Camera size={20} />
              <span>{tr('lpvc.idealPhoto','Ideal para fotografía')}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Rutas de Senderismo */}
      <section className="hiking-routes">
        <h2>{tr('lpvc.routesTitle','🥾 Rutas de Senderismo Disponibles')}</h2>
        <p className="section-description">{tr('lpvc.routesDesc','Todas las rutas están 100% accesibles y en condiciones óptimas')}</p>
        
        <div className="routes-grid">
          {senderismoRoutes.map((ruta, index) => (
            <div key={index} className="route-card">
              <div className="route-header">
                <h3>{ruta.nombre}</h3>
                <span className="route-status accessible">{ruta.estado}</span>
              </div>
              <div className="route-details">
                <div className="detail-item">
                  <span className="detail-label">{tr('lpvc.distance','Distancia:')}</span>
                  <span className="detail-value">{ruta.distancia}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">{tr('lpvc.difficulty','Dificultad:')}</span>
                  <span className="detail-value">{ruta.dificultad}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">{tr('lpvc.time','Tiempo:')}</span>
                  <span className="detail-value">{ruta.tiempo}</span>
                </div>
              </div>
              <a className="route-button" href="/como-llegar-a-salento/">
                <Navigation size={16} />
                <span>{tr('lpvc.viewRoute','Ver Ruta')}</span>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Tours Disponibles */}
      <section className="tours-section">
        <h2>{tr('lpvc.toursTitle','🚙 Tours Operativos')}</h2>
        <p className="section-description">{tr('lpvc.toursDesc','Experiencias guiadas disponibles en el Valle del Cocora')}</p>
        
        <div className="tours-grid">
          {toursDisponibles.map((tour, index) => (
            <div key={index} className="tour-card">
              <div className="tour-icon">
                <Mountain size={24} />
              </div>
              <div className="tour-content">
                <h3>{tour.nombre}</h3>
                <div className="tour-details">
                  <span className="tour-detail">⏱️ {tour.duracion}</span>
                  <span className="tour-detail">💰 {tour.precio}</span>
                </div>
                <span className="tour-status operational">{tour.estado}</span>
              </div>
              <a className="tour-button" href="/categorias/experiencias.html">
                <Phone size={16} />
                <span>{tr('nav.book','Reservar')}</span>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Recomendaciones */}
      <section className="recommendations-section">
        <h2>{tr('lpvc.recTitle','📋 Recomendaciones para tu Visita')}</h2>
        <div className="recommendations-list">
          {recomendaciones.map((rec, index) => (
            <div key={index} className="recommendation-item">
              <CheckCircle size={20} className="check-icon" />
              <p>{rec}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Cómo Llegar */}
      <section className="how-to-reach">
        <h2>{tr('lpvc.howTitle','🚗 Cómo Llegar al Valle del Cocora')}</h2>
        <div className="transport-options">
          <div className="transport-option">
            <div className="transport-icon">
              <Navigation size={32} />
            </div>
            <div className="transport-info">
              <h3>Jeep Willys</h3>
              <p>{tr('lpvc.jeepDesc','Desde la plaza principal de Salento. Sale cada 30 minutos.')}</p>
              <span className="transport-price">{tr('lpvc.jeepPrice','$8.000 COP por trayecto')}</span>
            </div>
          </div>
          
          <div className="transport-option">
            <div className="transport-icon">
              <MapPin size={32} />
            </div>
            <div className="transport-info">
              <h3>{tr('lpvc.ownVehicle','Vehículo Propio')}</h3>
              <p>{tr('lpvc.carDesc','20 minutos desde Salento. Parqueadero disponible.')}</p>
              <span className="transport-price">{tr('lpvc.carPrice','Combustible aprox. $10.000 COP')}</span>
            </div>
          </div>
          
          <div className="transport-option">
            <div className="transport-icon">
              <TreePine size={32} />
            </div>
            <div className="transport-info">
              <h3>{tr('lpvc.ecoWalk','Caminata Ecológica')}</h3>
              <p>{tr('lpvc.walkDesc','2 horas desde Salento. Ruta pintoresca.')}</p>
              <span className="transport-price">{tr('lpvc.free','Gratuito')}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>{tr('lpvc.ctaTitle','¿Listo para el Valle del Cocora?')}</h2>
          <p>
            {tr('lpvc.ctaText','El Valle del Cocora está 100% accesible y listo para recibir visitantes. Disfruta de este paisaje único y las majestuosas palmas de cera.')}
          </p>
          <div className="cta-buttons">
            <a className="primary-button" href="/mapa-interactivo-salento.html">
              <MapPin size={18} />
              <span>{tr('lpvc.viewMap','Ver Mapa')}</span>
            </a>
            <a className="secondary-button" href="/faq-salento-preguntas-frecuentes-turistas-informacion-oficial.html">
              <Phone size={18} />
              <span>{tr('lpvc.info','Información')}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-content">
          <h3>{tr('lpvc.footerTitle','Valle del Cocora - Salento a la Mano')}</h3>
          <p>
            {tr('lpvc.footerText','Información actualizada sobre el estado del Valle del Cocora, senderismo, tours y accesibilidad. El paraíso de las palmas de cera está abierto y listo para recibirte.')}
          </p>
          <div className="footer-tags">
            <span>Valle del Cocora</span>
            <span>Palmas de Cera</span>
            <span>Senderismo</span>
            <span>Salento Quindío</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPageValleCocora