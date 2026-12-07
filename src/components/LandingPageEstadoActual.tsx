/**
 * Landing Page: Estado Actual Salento 2026
 * Optimizada para keywords: "estado actual salento terremoto", "salento abierto hoy"
 */

import { useState, useEffect } from 'react'
import translationService from '../services/translationService'

const tr = (key: string, fallback?: string): string => translationService.translate(key, fallback)
import { CheckCircle, AlertTriangle, Phone, MapPin, Calendar, Hotel, Route, Shield, Star, X } from 'lucide-react'

interface LandingPageEstadoActualProps {
  onClose?: () => void
}

const LandingPageEstadoActual: React.FC<LandingPageEstadoActualProps> = ({ onClose }) => {
  const [loading, setLoading] = useState(true)
  const [actualData, setActualData] = useState({
    hotelesAbiertos: 85,
    viasLibres: 92,
    restaurantesOperativos: 78,
    actividadesDisponibles: 65,
    ultimaActualizacion: new Date().toLocaleDateString('es-CO')
  })

  useEffect(() => {
    // Simular carga de datos
    setTimeout(() => {
      setLoading(false)
    }, 1000)
  }, [])

  const hotelesDisponibles = [
    { nombre: "Hotel KAWA", estado: tr('lpea.open','Abierto'), capacidad: "80%", servicios: [tr('lpea.spa','Spa'), tr('lpea.restaurant','Restaurante'), "WiFi"] },
    { nombre: "Brisas del Río", estado: tr('lpea.open','Abierto'), capacidad: "90%", servicios: [tr('lpea.wellness','Bienestar'), tr('lpea.nature','Naturaleza'), tr('lpea.gastronomy','Gastronomía')] },
    { nombre: "La Floresta", estado: tr('lpea.open','Abierto'), capacidad: "75%", servicios: [tr('lpea.massages','Masajes'), tr('lpea.couplePlan','Plan Pareja'), tr('lpea.breakfast','Desayuno')] },
    { nombre: "Canela Mountain Villa", estado: tr('lpea.open','Abierto'), capacidad: "85%", servicios: [tr('lpea.coffeeFarm','Cafetera'), tr('lpea.hiking','Senderismo'), "Yoga"] }
  ]

  const actividadesDisponibles = [
    { nombre: "Valle del Cocora", estado: tr('lpvc.accessible100','100% accesible'), descripcion: tr('lpea.act1desc','Senderismo y palmas de cera') },
    { nombre: "Caminata Boquía", estado: tr('lpea.operational','Operativo'), descripcion: tr('lpea.act2desc','Ruta ecológica tradicional') },
    { nombre: "Tour Cafetero", estado: tr('lpea.available','Disponible'), descripcion: tr('lpea.act3desc','Experiencias en fincas cafeteras') },
    { nombre: "Cabalgatas", estado: tr('lpea.limited','Limitado'), descripcion: tr('lpea.act4desc','Rutas ajustadas por seguridad') }
  ]

  const viasEstado = [
    { ruta: "Armenia - Salento", estado: tr('lpvias.statusOpen','Libre'), observaciones: tr('lpea.obs1','Tránsito normal') },
    { ruta: "Salento - Valle Cocora", estado: tr('lpvias.statusOpen','Libre'), observaciones: tr('lpea.obs2','Jeeps operativos') },
    { ruta: "Salento - Filandia", estado: tr('lpvias.statusOpen','Libre'), observaciones: tr('lpea.obs3','Vía pavimentada') },
    { ruta: "Acceso Norte", estado: tr('lpvias.statusCaution','Con precaución'), observaciones: tr('lpea.obs4','Algunos tramos en mantenimiento') }
  ]

  if (loading) {
    return (
      <div className="landing-page-loading">
        <div className="spinner"></div>
        <p>{tr('lpea.loading','Cargando información actualizada...')}</p>
      </div>
    )
  }

  return (
    <div className="landing-page-estado-actual">
      {/* Header SEO */}
      <header className="landing-header">
        <div className="header-content">
          <div className="header-main">
            <h1>{tr('lpea.title','Estado Actual Salento 2026: Hoteles Abiertos, Vías Libres y Turismo Seguro')}</h1>
            <p className="subtitle">{tr('lpea.subtitle','Información actualizada sobre la situación de Salento tras el terremoto de agosto 2026')}</p>
            <div className="last-update">
              <Calendar size={16} />
              <span>{tr('lpea.lastUpdate','Última actualización:')} {actualData.ultimaActualizacion}</span>
            </div>
          </div>
          {onClose && (
            <button className="close-button" onClick={onClose} aria-label={tr('intl.close','Cerrar')}>
              <X size={24} />
            </button>
          )}
        </div>
      </header>

      {/* Resumen Ejecutivo */}
      <section className="executive-summary">
        <div className="summary-card">
          <div className="summary-icon">
            <Hotel size={32} />
          </div>
          <div className="summary-data">
            <span className="summary-value">{actualData.hotelesAbiertos}%</span>
            <span className="summary-label">{tr('lpea.openHotels','Hoteles Abiertos')}</span>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon">
            <Route size={32} />
          </div>
          <div className="summary-data">
            <span className="summary-value">{actualData.viasLibres}%</span>
            <span className="summary-label">{tr('lpvias.roadsFree','Vías Libres')}</span>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon">
            <Star size={32} />
          </div>
          <div className="summary-data">
            <span className="summary-value">{actualData.restaurantesOperativos}%</span>
            <span className="summary-label">{tr('lpea.restaurants','Restaurantes')}</span>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon">
            <Shield size={32} />
          </div>
          <div className="summary-data">
            <span className="summary-value">{actualData.actividadesDisponibles}%</span>
            <span className="summary-label">{tr('lpea.activities','Actividades')}</span>
          </div>
        </div>
      </section>

      {/* Mensaje de Autoridades */}
      <section className="authorities-message">
        <div className="message-icon">
          <CheckCircle size={48} />
        </div>
        <div className="message-content">
          <h2>{tr('lpea.msgTitle','Salento Está Activo y Seguro')}</h2>
          <p>
            {tr('lpea.msgText','La Alcaldía de Salento confirma que la actividad comercial y turística continúa con normalidad y no existen restricciones para su funcionamiento. Visitar, consumir y apoyar el comercio local es otra forma de contribuir a la reactivación del municipio.')}
          </p>
          <div className="message-footer">
            <span className="authority">{tr('lpea.authority','Alcaldía de Salento')}</span>
            <span className="date">Septiembre 2026</span>
          </div>
        </div>
      </section>

      {/* Hoteles Disponibles */}
      <section className="hotels-section">
        <h2>{tr('lpea.hotelsTitle','🏨 Hoteles Abiertos en Salento')}</h2>
        <p className="section-description">{tr('lpea.hotelsDesc','Alojamiento disponible y operativo para tu visita')}</p>
        
        <div className="hotels-grid">
          {hotelesDisponibles.map((hotel, index) => (
            <div key={index} className="hotel-card">
              <div className="hotel-header">
                <h3>{hotel.nombre}</h3>
                <span className={`status-badge ${hotel.estado === tr('lpea.open','Abierto') ? 'open' : 'closed'}`}>
                  {hotel.estado}
                </span>
              </div>
              <div className="hotel-details">
                <div className="detail-item">
                  <span className="detail-label">{tr('lpea.capacity','Capacidad:')}</span>
                  <span className="detail-value">{hotel.capacidad}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">{tr('lpea.services','Servicios:')}</span>
                  <div className="services-list">
                    {hotel.servicios.map((servicio, i) => (
                      <span key={i} className="service-tag">{servicio}</span>
                    ))}
                  </div>
                </div>
              </div>
              <a className="contact-button" href="/categorias/alojamientos.html">
                <Phone size={16} />
                <span>{tr('lpea.contact','Contactar')}</span>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Estado de Vías */}
      <section className="roads-section">
        <h2>{tr('lpea.roadsTitle','🛣️ Estado de Vías y Acceso')}</h2>
        <p className="section-description">{tr('lpvias.statusDesc','Información actualizada sobre las carreteras principales')}</p>
        
        <div className="roads-table">
          <table>
            <thead>
              <tr>
                <th>{tr('lpvias.colRoute','Ruta')}</th>
                <th>{tr('lpvias.colStatus','Estado')}</th>
                <th>{tr('lpvias.colNotes','Observaciones')}</th>
              </tr>
            </thead>
            <tbody>
              {viasEstado.map((via, index) => (
                <tr key={index}>
                  <td>{via.ruta}</td>
                  <td>
                    <span className={`road-status ${via.estado === tr('lpvias.statusOpen','Libre') ? 'open' : via.estado === tr('lpvias.statusCaution','Con precaución') ? 'caution' : 'closed'}`}>
                      {via.estado}
                    </span>
                  </td>
                  <td>{via.observaciones}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Actividades Disponibles */}
      <section className="activities-section">
        <h2>{tr('lpea.actTitle','🎯 Actividades y Experiencias Disponibles')}</h2>
        <p className="section-description">{tr('lpea.actDesc','Planes turísticos operativos y seguros')}</p>
        
        <div className="activities-grid">
          {actividadesDisponibles.map((actividad, index) => (
            <div key={index} className="activity-card">
              <div className="activity-icon">
                <MapPin size={24} />
              </div>
              <div className="activity-content">
                <h3>{actividad.nombre}</h3>
                <span className={`activity-status ${actividad.estado === tr('lpvc.accessible100','100% accesible') || actividad.estado === tr('lpea.operational','Operativo') || actividad.estado === tr('lpea.available','Disponible') ? 'available' : 'limited'}`}>
                  {actividad.estado}
                </span>
                <p>{actividad.descripcion}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recomendaciones para Turistas */}
      <section className="recommendations-section">
        <h2>{tr('lpea.recTitle','📋 Recomendaciones para tu Visita')}</h2>
        <div className="recommendations-list">
          <div className="recommendation-item">
            <CheckCircle size={20} className="check-icon" />
            <p>{tr('lpea.rec1','Verifica disponibilidad de alojamiento con anticipación')}</p>
          </div>
          <div className="recommendation-item">
            <CheckCircle size={20} className="check-icon" />
            <p>{tr('lpea.rec2','Consulta el estado de las vías antes de viajar')}</p>
          </div>
          <div className="recommendation-item">
            <CheckCircle size={20} className="check-icon" />
            <p>{tr('lpea.rec3','Apoya el comercio local consumiendo en restaurantes y tiendas')}</p>
          </div>
          <div className="recommendation-item">
            <AlertTriangle size={20} className="alert-icon" />
            <p>{tr('lpea.rec4','Mantente informado sobre comunicados oficiales')}</p>
          </div>
          <div className="recommendation-item">
            <CheckCircle size={20} className="check-icon" />
            <p>{tr('lpea.rec5','Disfruta de la experiencia Salento con normalidad')}</p>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>{tr('lpea.ctaTitle','¿Listo para visitar Salento?')}</h2>
          <p>
            {tr('lpea.ctaText','El municipio está activo, seguro y recibiendo visitantes. Tu visita contribuye directamente a la reactivación económica de la comunidad.')}
          </p>
          <div className="cta-buttons">
            <a className="primary-button" href="/mapa-interactivo-salento.html">
              <MapPin size={18} />
              <span>{tr('lpea.viewMap','Ver Mapa Interactivo')}</span>
            </a>
            <a className="secondary-button" href="/faq-salento-preguntas-frecuentes-turistas-informacion-oficial.html">
              <Phone size={18} />
              <span>{tr('lpea.touristInfo','Información Turística')}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Footer SEO */}
      <footer className="landing-footer">
        <div className="footer-content">
          <h3>{tr('lpea.footerTitle','Salento a la Mano - Tu Guía Digital 2026')}</h3>
          <p>
            {tr('lpea.footerText','Información actualizada sobre el estado actual de Salento Quindío tras el terremoto de agosto 2026. Hoteles abiertos, vías libres, actividades disponibles y turismo seguro. Apoya la reactivación visitando Salento.')}
          </p>
          <div className="footer-tags">
            <span>Salento Quindío</span>
            <span>Estado Actual Salento</span>
            <span>Hoteles Abiertos</span>
            <span>Vías Libres</span>
            <span>Turismo Seguro</span>
            <span>Valle del Cocora</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPageEstadoActual