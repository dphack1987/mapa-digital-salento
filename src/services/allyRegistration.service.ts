import notificationsService from './notifications.service'

const configuredUrl = import.meta.env.VITE_PYTHON_API_URL as string | undefined
const isDev = import.meta.env.DEV === true || import.meta.env.MODE === 'development'
const isLocalhost = !configuredUrl || /localhost|127\.0\.0\.1/i.test(configuredUrl)
// Solo intenta el backend FastAPI si hay URL real de prod, o en dev local
const PYTHON_API_URL = configuredUrl && !(isLocalhost && !isDev)
  ? configuredUrl
  : ''
const BACKEND_URL = PYTHON_API_URL

interface AllyRegistration {
  id: string
  businessName: string
  businessType: 'hotel' | 'restaurant' | 'transport' | 'guide' | 'shop' | 'experience' | 'other'
  contactPerson: string
  email: string
  phone: string
  whatsapp?: string
  address: string
  location: {
    lat: number
    lng: number
    address: string
  }
  description: string
  services: string[]
  operatingHours: {
    monday: string
    tuesday: string
    wednesday: string
    thursday: string
    friday: string
    saturday: string
    sunday: string
  }
  website?: string
  socialMedia: {
    facebook?: string
    instagram?: string
    twitter?: string
  }
  images: string[]
  pricing?: {
    range: string
    currency: string
    acceptsReservations: boolean
  }
  verificationStatus: 'pending' | 'verified' | 'rejected'
  verificationDate?: string
  rejectionReason?: string
  registrationDate: string
  lastUpdated: string
  metrics: {
    profileViews: number
    backlinkClicks: number
    conversionRate: number
  }
}

export interface VerificationDocument {
  type: 'business_license' | 'tax_id' | 'chamber_of_commerce' | 'identity'
  documentNumber: string
  issuingAuthority: string
  expirationDate?: string
  documentUrl?: string
}

class AllyRegistrationService {
  private registrations: AllyRegistration[] = []
  private pendingVerifications: Map<string, VerificationDocument[]> = new Map()
  private initialized = false
  private useBackend: boolean = true

  /**
   * Inicializar el servicio de registro
   */
  initialize() {
    if (this.initialized) return

    this.checkBackendAvailability().then(available => {
      this.useBackend = available
      console.log(`📝 Servicio de Registro de Aliados inicializado (backend: ${available ? 'conectado' : 'localStorage fallback'})`)
    }).catch(() => {
      this.useBackend = false
      console.log('📝 Servicio de Registro de Aliados inicializado (localStorage fallback)')
    })

    try {
      const savedRegistrations = localStorage.getItem('ally_registrations')
      if (savedRegistrations) {
        this.registrations = JSON.parse(savedRegistrations)
      }
    } catch (error) {
      console.error('Error cargando registros de aliados:', error)
      this.registrations = []
    }

    this.initialized = true
  }

  /**
   * Verificar si el backend está disponible
   */
  private async checkBackendAvailability(): Promise<boolean> {
    try {
      const response = await fetch(`${BACKEND_URL}/health`)
      return response.ok
    } catch {
      return false
    }
  }

  /**
   * Registrar un nuevo aliado (usando backend real)
   */
  async registerAlly(registration: Omit<AllyRegistration, 'id' | 'verificationStatus' | 'registrationDate' | 'lastUpdated' | 'metrics'>): Promise<AllyRegistration> {
    if (this.useBackend) {
      return await this.registerAllyBackend(registration)
    } else {
      return await this.registerAllyLocal(registration)
    }
  }

  /**
   * Registrar usando el backend Python
   */
  private async registerAllyBackend(registration: Omit<AllyRegistration, 'id' | 'verificationStatus' | 'registrationDate' | 'lastUpdated' | 'metrics'>): Promise<AllyRegistration> {
    try {
      const response = await fetch(`${BACKEND_URL}/api/v1/allies/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registration)
      })

      if (!response.ok) {
        throw new Error(`Error del backend: ${response.statusText}`)
      }

      const data = await response.json()
      if (!data.success) {
        throw new Error(data.message || 'Error al registrar')
      }

      const ally = data.ally
      this.registrations.push(ally)
      this.saveToLocalStorage()

      notificationsService.notifyNewRegistration(
        ally.id,
        ally.businessName,
        ally.businessType
      )

      return ally
    } catch (error) {
      console.error('Error registrando aliado en backend, usando fallback:', error)
      return await this.registerAllyLocal(registration)
    }
  }

  /**
   * Registrar usando localStorage (fallback)
   */
  private async registerAllyLocal(registration: Omit<AllyRegistration, 'id' | 'verificationStatus' | 'registrationDate' | 'lastUpdated' | 'metrics'>): Promise<AllyRegistration> {
    const newRegistration: AllyRegistration = {
      ...registration,
      id: this.generateId(),
      verificationStatus: 'pending',
      registrationDate: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
      metrics: {
        profileViews: 0,
        backlinkClicks: 0,
        conversionRate: 0
      }
    }

    this.registrations.push(newRegistration)
    this.saveToLocalStorage()

    notificationsService.notifyNewRegistration(
      newRegistration.id,
      newRegistration.businessName,
      newRegistration.businessType
    )

    return newRegistration
  }

  /**
   * Obtener todos los registros (del backend si está disponible)
   */
  async getAllRegistrations(): Promise<AllyRegistration[]> {
    if (this.useBackend) {
      try {
        const response = await fetch(`${BACKEND_URL}/api/v1/allies`)
        if (response.ok) {
          const data = await response.json()
          if (data.success) {
            this.registrations = data.allies
            this.saveToLocalStorage()
            return data.allies
          }
        }
      } catch (error) {
        console.error('Error obteniendo registros del backend, usando fallback:', error)
      }
    }
    return [...this.registrations]
  }

  /**
   * Obtener registros por estado de verificación
   */
  async getRegistrationsByStatus(status: AllyRegistration['verificationStatus']): Promise<AllyRegistration[]> {
    if (this.useBackend) {
      try {
        const response = await fetch(`${BACKEND_URL}/api/v1/allies?status=${status}`)
        if (response.ok) {
          const data = await response.json()
          if (data.success) {
            return data.allies
          }
        }
      } catch (error) {
        console.error('Error obteniendo registros por estado del backend, usando fallback:', error)
      }
    }
    return this.registrations.filter(r => r.verificationStatus === status)
  }

  /**
   * Obtener registro por ID
   */
  async getRegistrationById(id: string): Promise<AllyRegistration | undefined> {
    if (this.useBackend) {
      try {
        const response = await fetch(`${BACKEND_URL}/api/v1/allies/${id}`)
        if (response.ok) {
          const data = await response.json()
          if (data.success) {
            return data.ally
          }
        }
      } catch (error) {
        console.error('Error obteniendo registro por ID del backend, usando fallback:', error)
      }
    }
    return this.registrations.find(r => r.id === id)
  }

  /**
   * Verificar un aliado (del backend si está disponible)
   */
  async verifyAlly(allyId: string, action: 'approve' | 'reject', reason?: string): Promise<{ success: boolean; message: string }> {
    if (this.useBackend) {
      try {
        const response = await fetch(`${BACKEND_URL}/api/v1/allies/${allyId}/verify`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action, reason })
        })

        if (response.ok) {
          const data = await response.json()
          if (data.success) {
            const ally = this.registrations.find(r => r.id === allyId)
            if (ally) {
              ally.verificationStatus = data.status as AllyRegistration['verificationStatus']
              ally.verificationDate = action === 'approve' ? new Date().toISOString() : undefined
              ally.rejectionReason = action === 'reject' ? reason : undefined
              ally.lastUpdated = new Date().toISOString()
              this.saveToLocalStorage()
            }
            return { success: true, message: data.message }
          }
        }
      } catch (error) {
        console.error('Error verificando aliado en backend, usando fallback:', error)
      }
    }

    return await this.verifyAllyLocal(allyId, action, reason)
  }

  /**
   * Verificar un aliado localmente (fallback)
   */
  private async verifyAllyLocal(allyId: string, action: 'approve' | 'reject', reason?: string): Promise<{ success: boolean; message: string }> {
    const ally = this.registrations.find(r => r.id === allyId)
    if (!ally) {
      return { success: false, message: 'Aliado no encontrado' }
    }

    if (action === 'approve') {
      ally.verificationStatus = 'verified'
      ally.verificationDate = new Date().toISOString()
      ally.rejectionReason = undefined
      notificationsService.notifyVerificationSuccess(allyId, ally.businessName)
    } else {
      ally.verificationStatus = 'rejected'
      ally.rejectionReason = reason || 'Rechazado por administrador'
      notificationsService.notifyVerificationRejected(allyId, ally.businessName, reason || 'Rechazado por administrador')
    }

    ally.lastUpdated = new Date().toISOString()
    this.saveToLocalStorage()

    return { success: true, message: `Aliado ${action === 'approve' ? 'verificado' : 'rechazado'} exitosamente` }
  }

  /**
   * Obtener cola de verificación
   */
  async getVerificationQueue(): Promise<any[]> {
    if (this.useBackend) {
      try {
        const response = await fetch(`${BACKEND_URL}/api/v1/allies/verification-queue`)
        if (response.ok) {
          const data = await response.json()
          if (data.success) {
            return data.queue
          }
        }
      } catch (error) {
        console.error('Error obteniendo cola de verificación del backend:', error)
      }
    }
    return this.registrations.filter(r => r.verificationStatus === 'pending')
  }

  /**
   * Obtener estadísticas
   */
  async getStats(): Promise<any> {
    if (this.useBackend) {
      try {
        const response = await fetch(`${BACKEND_URL}/api/v1/allies/stats`)
        if (response.ok) {
          const data = await response.json()
          if (data.success) {
            return data.stats
          }
        }
      } catch (error) {
        console.error('Error obteniendo estadísticas del backend:', error)
      }
    }
    return this.generateRegistrationReport()
  }

  /**
   * Actualizar información de un aliado
   */
  updateAlly(allyId: string, updates: Partial<AllyRegistration>): AllyRegistration | null {
    const ally = this.registrations.find(r => r.id === allyId)
    if (!ally) return null

    Object.assign(ally, updates, { lastUpdated: new Date().toISOString() })
    this.saveToLocalStorage()

    return ally
  }

  /**
   * Añadir servicio a un aliado
   */
  addService(allyId: string, service: string): boolean {
    const ally = this.registrations.find(r => r.id === allyId)
    if (!ally) return false

    if (!ally.services.includes(service)) {
      ally.services.push(service)
      ally.lastUpdated = new Date().toISOString()
      this.saveToLocalStorage()
      return true
    }
    return false
  }

  /**
   * Eliminar servicio de un aliado
   */
  removeService(allyId: string, service: string): boolean {
    const ally = this.registrations.find(r => r.id === allyId)
    if (!ally) return false

    const index = ally.services.indexOf(service)
    if (index > -1) {
      ally.services.splice(index, 1)
      ally.lastUpdated = new Date().toISOString()
      this.saveToLocalStorage()
      return true
    }
    return false
  }

  /**
   * Actualizar horarios de operación
   */
  updateOperatingHours(allyId: string, hours: AllyRegistration['operatingHours']): boolean {
    const ally = this.registrations.find(r => r.id === allyId)
    if (!ally) return false

    ally.operatingHours = hours
    ally.lastUpdated = new Date().toISOString()
    this.saveToLocalStorage()
    return true
  }

  /**
   * Actualizar información de contacto
   */
  updateContactInfo(allyId: string, contactInfo: {
    phone?: string
    whatsapp?: string
    email?: string
    website?: string
    socialMedia?: AllyRegistration['socialMedia']
  }): boolean {
    const ally = this.registrations.find(r => r.id === allyId)
    if (!ally) return false

    if (contactInfo.phone) ally.phone = contactInfo.phone
    if (contactInfo.whatsapp !== undefined) ally.whatsapp = contactInfo.whatsapp
    if (contactInfo.email) ally.email = contactInfo.email
    if (contactInfo.website !== undefined) ally.website = contactInfo.website
    if (contactInfo.socialMedia) ally.socialMedia = contactInfo.socialMedia

    ally.lastUpdated = new Date().toISOString()
    this.saveToLocalStorage()
    return true
  }

  /**
   * Eliminar un registro
   */
  deleteAlly(allyId: string): boolean {
    const index = this.registrations.findIndex(r => r.id === allyId)
    if (index === -1) return false

    this.registrations.splice(index, 1)
    this.saveToLocalStorage()
    return true
  }

  /**
   * Incrementar métricas de un aliado
   */
  async incrementMetrics(allyId: string, metric: keyof AllyRegistration['metrics']): Promise<void> {
    if (this.useBackend) {
      try {
        const response = await fetch(`${BACKEND_URL}/api/v1/allies/${allyId}/metrics/${metric}`, {
          method: 'POST'
        })
        if (response.ok) {
          const ally = this.registrations.find(r => r.id === allyId)
          if (ally) {
            ally.metrics[metric]++
            ally.metrics.conversionRate = ally.metrics.backlinkClicks > 0 
              ? (ally.metrics.profileViews / ally.metrics.backlinkClicks) * 100 
              : 0
            ally.lastUpdated = new Date().toISOString()
            this.saveToLocalStorage()
          }
          return
        }
      } catch (error) {
        console.error('Error incrementando métrica en backend, usando fallback:', error)
      }
    }

    const ally = this.registrations.find(r => r.id === allyId)
    if (ally) {
      ally.metrics[metric]++
      ally.metrics.conversionRate = ally.metrics.backlinkClicks > 0 
        ? (ally.metrics.profileViews / ally.metrics.backlinkClicks) * 100 
        : 0
      ally.lastUpdated = new Date().toISOString()
      this.saveToLocalStorage()
    }
  }

  /**
   * Generar reporte de registros
   */
  generateRegistrationReport(): {
    total: number
    pending: number
    verified: number
    rejected: number
    byType: Record<string, number>
    recentRegistrations: AllyRegistration[]
    verificationRate: number
  } {
    const total = this.registrations.length
    const pending = this.registrations.filter(r => r.verificationStatus === 'pending').length
    const verified = this.registrations.filter(r => r.verificationStatus === 'verified').length
    const rejected = this.registrations.filter(r => r.verificationStatus === 'rejected').length

    const byType: Record<string, number> = {}
    this.registrations.forEach(r => {
      byType[r.businessType] = (byType[r.businessType] || 0) + 1
    })

    const recentRegistrations = this.registrations
      .sort((a, b) => new Date(b.registrationDate).getTime() - new Date(a.registrationDate).getTime())
      .slice(0, 10)

    const verificationRate = total > 0 ? (verified / total) * 100 : 0

    return {
      total,
      pending,
      verified,
      rejected,
      byType,
      recentRegistrations,
      verificationRate
    }
  }

  /**
   * Guardar en localStorage
   */
  private saveToLocalStorage(): void {
    try {
      localStorage.setItem('ally_registrations', JSON.stringify(this.registrations))
    } catch (error) {
      console.error('Error guardando registros en localStorage:', error)
    }
  }

  /**
   * Generar ID único
   */
  private generateId(): string {
    return `ally_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  /**
   * Exportar datos de aliados
   */
  exportAlliesData(): string {
    return JSON.stringify(this.registrations, null, 2)
  }

  /**
   * Importar datos de aliados
   */
  importAlliesData(data: string): { success: boolean; imported: number; errors: string[] } {
    try {
      const importedData = JSON.parse(data) as AllyRegistration[]
      let imported = 0
      const errors: string[] = []

      importedData.forEach(ally => {
        if (!ally.businessName || !ally.email || !ally.phone) {
          errors.push(`Datos inválidos para: ${ally.businessName || 'Sin nombre'}`)
          return
        }

        const existing = this.registrations.find(r => r.email === ally.email)
        if (existing) {
          errors.push(`Email duplicado: ${ally.email}`)
          return
        }

        if (!ally.id) {
          ally.id = this.generateId()
        }

        this.registrations.push(ally)
        imported++
      })

      this.saveToLocalStorage()

      return {
        success: imported > 0,
        imported,
        errors
      }
    } catch (error) {
      return {
        success: false,
        imported: 0,
        errors: ['Error al parsear los datos importados']
      }
    }
  }
}

export const allyRegistrationService = new AllyRegistrationService()
export default allyRegistrationService