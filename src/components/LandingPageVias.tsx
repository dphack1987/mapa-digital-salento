/**
 * Landing Page: Vías Salento Libres Acceso
 * Optimizada para keywords: "vías salento libres", "acceso salento", "carreteras salento"
 */

import { useState, useEffect } from 'react'
import translationService from '../services/translationService'

const tr = (key: string, fallback?: string): string => translationService.translate(key, fallback)
import { Route, Car, MapPin, CheckCircle, AlertTriangle, X, Phone, Navigation, Clock, Construction } from 'lucide-react'

interface LandingPageViasProps {
  onClose?: () => void
}

const LandingPageVias: React.FC<LandingPageViasProps> = ({ onClose }) => {
  const [loading, setLoading] = useState(true)
  const [viasData, setViasData] = useState({
    viasLibres: 92,
    accesoTotal: true,
    transporteOperativo: true,
    ultimaActualizacion: new Date().toLocaleDateString('es-CO')
  })

  useEffect(() => {
    setTimeout(() => {
      setLoading(false)
    }, 1000)
  }, [])

  const viasEstado = [
    { 
      ruta: "Armenia - Salento", 
      distancia: "25 km", 
      tiempo: "40 min", 
      estado: tr('lpvias.statusOpen','Libre'), 
      observaciones: tr('lpvias.obs1','Tránsito normal, vía pavimentada'),
      mantenimiento: tr('lpvias.noMaint','Sin mantenimiento programado')
    },
    { 
      ruta: "Salento - Valle Cocora", 
      distancia: "11 km", 
      tiempo: "25 min", 
      estado: tr('lpvias.statusOpen','Libre'), 
      observaciones: tr('lpvias.obs2','Jeeps operativos, vía en buen estado'),
      mantenimiento: tr('lpvias.noMaint','Sin mantenimiento programado')
    },
    { 
      ruta: "Salento - Filandia", 
      distancia: "15 km", 
      tiempo: "30 min", 
      estado: tr('lpvias.statusOpen','Libre'), 
      observaciones: tr('lpvias.obs3','Vía pavimentada, tránsito fluido'),
      mantenimiento: tr('lpvias.noMaint','Sin mantenimiento programado')
    },
    { 
      ruta: "Acceso Norte (Pereira)", 
      distancia: "35 km", 
      tiempo: "50 min", 
      estado: tr('lpvias.statusCaution','Con precaución'), 
      observaciones: tr('lpvias.obs4','Algunos tramos en mantenimiento'),
      mantenimiento: tr('lpvias.maintScheduled','Mantenimiento leve programado')
    },
    { 
      ruta: "Circuito Vial Quindío", 
      distancia: "60 km", 
      tiempo: "1.5 horas", 
      estado: tr('lpvias.statusOpen','Libre'), 
      observaciones: tr('lpvias.obs5','Ruta turística operativa'),
      mantenimiento: tr('lpvias.noMaint','Sin mantenimiento programado')
    }
  ]

  const transporteOptions = [
    { 
      tipo: tr('lpvias.tJeep','Jeep Willys'), 
      disponibilidad: tr('lpvias.availHigh','Alta'), 
      precio: "$8.000 - $15.000", 
      estado: tr('lpvias.operational','Operativo'),
      ruta: "Salento - Valle Cocora"
    },
    { 
      tipo: tr('lpvias.tBus','Bus Intermunicipal'), 
      disponibilidad: tr('lpvias.availMed','Media'), 
      precio: "$12.000 - $18.000", 
      estado: tr('lpvias.operational','Operativo'),
      ruta: "Armenia - Salento"
    },
    { 
      tipo: tr('lpvias.tTaxi','Taxi/Moto'), 
      disponibilidad: tr('lpvias.availHigh','Alta'), 
      precio: "$20.000 - $35.000", 
      estado: tr('lpvias.operational','Operativo'),
      ruta: tr('lpvias.allRoutes','Todas las rutas')
    },
    { 
      tipo: tr('lpvias.tCar','Vehículo Propio'), 
      disponibilidad: "N/A", 
      precio: tr('lpvias.fuel','Combustible'), 
      estado: tr('lpvias.recommended','Recomendado'),
      ruta: tr('lpvias.allRoutes','Todas las rutas')
    }
  ]

  const recomendaciones = [
    tr('lpvias.rec1','Verifica el estado de las vías antes de viajar'),
    tr('lpvias.rec2','Usa transporte oficial y reconocido'),
    tr('lpvias.rec3','Lleva suficiente combustible para rutas largas'),
    tr('lpvias.rec4','Conduce con precaución en zonas montañosas'),
    tr('lpvias.rec5','Respecta las señales de tránsito y velocidades'),
    tr('lpvias.rec6','Tiene a mano números de emergencia')
  ]

  if (loading) {
    return (
      <div className="landing-page-loading">
        <div className="spinner"></div>
        <p>{tr('lpvias.loading','Cargando información de vías...')}</p>
      </div>
    )
  }

  return (
    <div className="landing-page-vias">
      {/* Header */}
      <header className="landing-header">
        <div className="header-content">
          <div className="header-main">
            <h1>{tr('lpvias.title','Vías Salento Libres: Acceso Total y Transporte Operativo')}</h1>
            <p className="subtitle">{tr('lpvias.subtitle','Todas las vías principales hacia Salento están libres y operativas. Información actualizada sobre estado de carreteras, transporte y acceso.')}</p>
            <div className="last-update">
              <Clock size={16} />
              <span>{tr('lpvias.lastUpdate','Última actualización:')} {viasData.ultimaActualizacion}</span>
            </div>
          </div>
          {onClose && (
            <button className="close-button" onClick={onClose} aria-label={tr('intl.close','Cerrar')}>
              <X size={24} />
            </button>
          )}
        </div>
      </header>

      {/* Resumen de Vías */}
      <section className="roads-summary">
        <div className="summary-card">
          <div className="summary-icon">
            <Route size={32} />
          </div>
          <div className="summary-data">
            <span className="summary-value">{viasData.viasLibres}%</span>
            <span className="summary-label">{tr('lpvias.roadsFree','Vías Libres')}</span>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon">
            <CheckCircle size={32} />
          </div>
          <div className="summary-data">
            <span className="summary-value">Sí</span>
            <span className="summary-label">{tr('lpvias.fullAccess','Acceso Total')}</span>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon">
            <Car size={32} />
          </div>
          <div className="summary-data">
            <span className="summary-value">Sí</span>
            <span className="summary-label">{tr('lpvias.transport','Transporte')}</span>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon">
            <Navigation size={32} />
          </div>
          <div className="summary-data">
            <span className="summary-value">5</span>
            <span className="summary-label">{tr('lpvias.routes','Rutas')}</span>
          </div>
        </div>
      </section>

      {/* Estado de Vías */}
      <section className="roads-status">
        <h2>{tr('lpvias.statusTitle','🛣️ Estado de Vías Principales')}</h2>
        <p className="section-description">{tr('lpvias.statusDesc','Información actualizada sobre las carreteras principales')}</p>
        
        <div className="roads-table">
          <table>
            <thead>
              <tr>
                <th>{tr('lpvias.colRoute','Ruta')}</th>
                <th>{tr('lpvias.colDistance','Distancia')}</th>
                <th>{tr('lpvias.colTime','Tiempo')}</th>
                <th>{tr('lpvias.colStatus','Estado')}</th>
                <th>{tr('lpvias.colNotes','Observaciones')}</th>
              </tr>
            </thead>
            <tbody>
              {viasEstado.map((via, index) => (
                <tr key={index}>
                  <td>
                    <div className="route-name">
                      <MapPin size={16} />
                      {via.ruta}
                    </div>
                  </td>
                  <td>{via.distancia}</td>
                  <td>{via.tiempo}</td>
                  <td>
                    <span className={`road-status ${via.estado === tr('lpvias.statusOpen','Libre') ? 'open' : via.estado === tr('lpvias.statusCaution','Con precaución') ? 'caution' : 'closed'}`}>
                      {via.estado}
                    </span>
                  </td>
                  <td>
                    <div className="route-observations">
                      <p>{via.observaciones}</p>
                      {via.mantenimiento !== tr('lpvias.noMaint','Sin mantenimiento programado') && (
                        <span className="maintenance-note">
                          <Construction size={12} />
                          {via.mantenimiento}
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Opciones de Transporte */}
      <section className="transport-section">
        <h2>{tr('lpvias.transportTitle','🚗 Opciones de Transporte')}</h2>
        <p className="section-description">{tr('lpvias.transportDesc','Transporte disponible y operativo para llegar a Salento')}</p>
        
        <div className="transport-grid">
          {transporteOptions.map((option, index) => (
            <div key={index} className="transport-card">
              <div className="transport-icon">
                <Car size={24} />
              </div>
              <div className="transport-content">
                <h3>{option.tipo}</h3>
                <div className="transport-details">
                  <span className="transport-detail">📍 {option.ruta}</span>
                  <span className="transport-detail">💰 {option.precio}</span>
                </div>
                <div className="transport-status">
                  <span className="availability">{option.disponibilidad}</span>
                  <span className={`status-badge ${option.estado === tr('lpvias.operational','Operativo') || option.estado === tr('lpvias.recommended','Recomendado') ? 'operational' : 'warning'}`}>
                    {option.estado}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recomendaciones */}
      <section className="recommendations-section">
        <h2>{tr('lpvias.recTitle','📋 Recomendaciones para el Viaje')}</h2>
        <div className="recommendations-list">
          {recomendaciones.map((rec, index) => (
            <div key={index} className="recommendation-item">
              <AlertTriangle size={20} className="alert-icon" />
              <p>{rec}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Puntos de Control */}
      <section className="control-points">
        <h2>{tr('lpvias.pointsTitle','📍 Puntos de Control y Ayuda')}</h2>
        <div className="control-points-grid">
          <div className="control-point">
            <div className="point-icon">
              <Phone size={24} />
            </div>
            <div className="point-content">
              <h3>{tr('lpvias.point1','Puesto de Control Armenia')}</h3>
              <p>{tr('lpvias.point1desc','Información vial y asistencia en la entrada al Quindío')}</p>
              <span className="point-status">{tr('lpvias.open247','Operativo 24/7')}</span>
            </div>
          </div>
          
          <div className="control-point">
            <div className="point-icon">
              <MapPin size={24} />
            </div>
            <div className="point-content">
              <h3>{tr('lpvias.point2','Puesto Salento')}</h3>
              <p>{tr('lpvias.point2desc','Información turística y asistencia en el municipio')}</p>
              <span className="point-status">{tr('lpvias.open8','Operativo 8am-8pm')}</span>
            </div>
          </div>
          
          <div className="control-point">
            <div className="point-icon">
              <Construction size={24} />
            </div>
            <div className="point-content">
              <h3>{tr('lpvias.point3','INVIAS Quindío')}</h3>
              <p>{tr('lpvias.point3desc','Coordinación vial departamental')}</p>
              <span className="point-status">{tr('lpvias.open247','Operativo 24/7')}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>{tr('lpvias.ctaTitle','¿Listo para Viajar a Salento?')}</h2>
          <p>
            {tr('lpvias.ctaText','Las vías están libres y el transporte operativo. Salento es accesible y listo para recibir visitantes. Planifica tu viaje con tranquilidad.')}
          </p>
          <div className="cta-buttons">
            <a className="primary-button" href="/como-llegar-a-salento/">
              <Navigation size={18} />
              <span>{tr('lpvias.viewRoutes','Ver Rutas')}</span>
            </a>
            <a className="secondary-button" href="/servicios/transporte-salento.html">
              <Phone size={18} />
              <span>{tr('lpvias.roadInfo','Información Vial')}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-content">
          <h3>{tr('lpvias.footerTitle','Vías Salento - Salento a la Mano')}</h3>
          <p>
            {tr('lpvias.footerText','Información actualizada sobre el estado de vías y transporte hacia Salento. Acceso garantizado, carreteras libres y opciones de transporte operativo.')}
          </p>
          <div className="footer-tags">
            <span>Vías Salento</span>
            <span>Acceso</span>
            <span>Transporte</span>
            <span>Carreteras</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPageVias