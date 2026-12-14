import { useState, useEffect } from 'react'
import { Building2, CheckCircle, XCircle, Clock, Users, Shield, RefreshCw, Search, Filter } from 'lucide-react'
import allyRegistrationService from '../services/allyRegistration.service'

interface AllyAdminPanelProps {
  onClose?: () => void
}

const AllyAdminPanel: React.FC<AllyAdminPanelProps> = ({ onClose }) => {
  const [registrations, setRegistrations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'pending' | 'verified' | 'rejected'>('all')
  const [search, setSearch] = useState('')
  const [stats, setStats] = useState<any>(null)
  const [processing, setProcessing] = useState<string | null>(null)

  useEffect(() => {
    loadRegistrations()
    loadStats()
  }, [filter])

  const loadRegistrations = async () => {
    setLoading(true)
    try {
      let data
      if (filter === 'all') {
        data = await allyRegistrationService.getAllRegistrations()
      } else {
        data = await allyRegistrationService.getRegistrationsByStatus(filter as any)
      }
      setRegistrations(data)
    } catch (error) {
      console.error('Error cargando registros:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      const data = await allyRegistrationService.getStats()
      setStats(data)
    } catch (error) {
      console.error('Error cargando estadísticas:', error)
    }
  }

  const handleVerify = async (allyId: string, action: 'approve' | 'reject') => {
    setProcessing(allyId)
    try {
      const result = await allyRegistrationService.verifyAlly(allyId, action)
      if (result.success) {
        await loadRegistrations()
        await loadStats()
      } else {
        alert(result.message)
      }
    } catch (error) {
      console.error('Error verificando aliado:', error)
      alert('Error al procesar la verificación')
    } finally {
      setProcessing(null)
    }
  }

  const filteredRegistrations = registrations.filter(ally =>
    ally.businessName.toLowerCase().includes(search.toLowerCase()) ||
    ally.email.toLowerCase().includes(search.toLowerCase())
  )

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return 'text-green-600 bg-green-50'
      case 'rejected': return 'text-red-600 bg-red-50'
      case 'pending': return 'text-yellow-600 bg-yellow-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified': return <CheckCircle size={16} />
      case 'rejected': return <XCircle size={16} />
      case 'pending': return <Clock size={16} />
      default: return null
    }
  }

  const businessTypeLabels: Record<string, string> = {
    hotel: 'Hotel/Hostal',
    restaurant: 'Restaurante/Café',
    transport: 'Transporte',
    guide: 'Guía Turístico',
    shop: 'Tienda/Artesanías',
    experience: 'Experiencia',
    other: 'Otro'
  }

  return (
    <div className="ally-admin-panel">
      <div className="admin-header">
        <div className="admin-title">
          <Shield className="text-blue-600" size={24} />
          <div>
            <h2>Panel de Administración de Aliados</h2>
            <p>Revisa y gestiona los registros de negocios locales</p>
          </div>
        </div>
        <button className="icon-button" onClick={onClose} aria-label="Cerrar">
          <XCircle size={20} />
        </button>
      </div>

      {/* Estadísticas */}
      {stats && (
        <div className="admin-stats">
          <div className="stat-card">
            <Users size={20} className="text-blue-600" />
            <div>
              <div className="stat-value">{stats.total}</div>
              <div className="stat-label">Total</div>
            </div>
          </div>
          <div className="stat-card">
            <Clock size={20} className="text-yellow-600" />
            <div>
              <div className="stat-value">{stats.pending}</div>
              <div className="stat-label">Pendientes</div>
            </div>
          </div>
          <div className="stat-card">
            <CheckCircle size={20} className="text-green-600" />
            <div>
              <div className="stat-value">{stats.verified}</div>
              <div className="stat-label">Verificados</div>
            </div>
          </div>
          <div className="stat-card">
            <XCircle size={20} className="text-red-600" />
            <div>
              <div className="stat-value">{stats.rejected}</div>
              <div className="stat-label">Rechazados</div>
            </div>
          </div>
        </div>
      )}

      {/* Filtros y búsqueda */}
      <div className="admin-filters">
        <div className="filter-buttons">
          <button
            className={`filter-button ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            Todos
          </button>
          <button
            className={`filter-button ${filter === 'pending' ? 'active' : ''}`}
            onClick={() => setFilter('pending')}
          >
            Pendientes
          </button>
          <button
            className={`filter-button ${filter === 'verified' ? 'active' : ''}`}
            onClick={() => setFilter('verified')}
          >
            Verificados
          </button>
          <button
            className={`filter-button ${filter === 'rejected' ? 'active' : ''}`}
            onClick={() => setFilter('rejected')}
          >
            Rechazados
          </button>
        </div>
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Buscar por nombre o email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button className="refresh-button" onClick={() => { loadRegistrations(); loadStats(); }}>
          <RefreshCw size={18} />
        </button>
      </div>

      {/* Lista de registros */}
      <div className="admin-list">
        {loading ? (
          <div className="loading-state">Cargando registros...</div>
        ) : filteredRegistrations.length === 0 ? (
          <div className="empty-state">
            <Building2 size={48} className="text-gray-400" />
            <p>No hay registros para mostrar</p>
          </div>
        ) : (
          filteredRegistrations.map((ally) => (
            <div key={ally.id} className="ally-card">
              <div className="ally-header">
                <div className="ally-info">
                  <h3>{ally.businessName}</h3>
                  <span className={`status-badge ${getStatusColor(ally.verificationStatus)}`}>
                    {getStatusIcon(ally.verificationStatus)}
                    {ally.verificationStatus === 'pending' && 'Pendiente'}
                    {ally.verificationStatus === 'verified' && 'Verificado'}
                    {ally.verificationStatus === 'rejected' && 'Rechazado'}
                  </span>
                </div>
                <div className="ally-meta">
                  <span>{businessTypeLabels[ally.businessType] || ally.businessType}</span>
                  <span>•</span>
                  <span>{new Date(ally.registrationDate).toLocaleDateString('es-ES')}</span>
                </div>
              </div>

              <div className="ally-details">
                <div className="detail-row">
                  <strong>Contacto:</strong> {ally.contactPerson}
                </div>
                <div className="detail-row">
                  <strong>Email:</strong> {ally.email}
                </div>
                <div className="detail-row">
                  <strong>Teléfono:</strong> {ally.phone}
                </div>
                <div className="detail-row">
                  <strong>Dirección:</strong> {ally.address}
                </div>
                <div className="detail-row">
                  <strong>Servicios:</strong> {ally.services.slice(0, 3).join(', ')}
                  {ally.services.length > 3 && `... (+${ally.services.length - 3})`}
                </div>
                {ally.rejectionReason && (
                  <div className="detail-row text-red-600">
                    <strong>Motivo de rechazo:</strong> {ally.rejectionReason}
                  </div>
                )}
              </div>

              {ally.verificationStatus === 'pending' && (
                <div className="ally-actions">
                  <button
                    className="approve-button"
                    onClick={() => handleVerify(ally.id, 'approve')}
                    disabled={processing === ally.id}
                  >
                    {processing === ally.id ? <RefreshCw size={16} className="animate-spin" /> : <CheckCircle size={16} />}
                    Aprobar
                  </button>
                  <button
                    className="reject-button"
                    onClick={() => {
                      const reason = prompt('Motivo del rechazo (opcional):')
                      handleVerify(ally.id, 'reject')
                    }}
                    disabled={processing === ally.id}
                  >
                    {processing === ally.id ? <RefreshCw size={16} className="animate-spin" /> : <XCircle size={16} />}
                    Rechazar
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default AllyAdminPanel
