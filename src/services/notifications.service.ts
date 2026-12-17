

export interface Notification {
  id: string
  type: 'registration' | 'verification' | 'profile_update' | 'backlink' | 'system'
  title: string
  message: string
  timestamp: string
  read: boolean
  action?: {
    label: string
    handler: () => void
  }
  priority: 'low' | 'medium' | 'high'
  allyId?: string
}

class NotificationsService {
  private notifications: Notification[] = []
  private listeners: ((notifications: Notification[]) => void)[] = []
  private initialized = false

  initialize() {
    if (this.initialized) return

    try {
      const savedNotifications = localStorage.getItem('notifications')
      if (savedNotifications) {
        this.notifications = JSON.parse(savedNotifications)
      }
    } catch (error) {
      console.error('Error cargando notificaciones:', error)
      this.notifications = []
    }

    this.initialized = true
    console.log('🔔 Servicio de Notificaciones inicializado')
  }

  subscribe(listener: (notifications: Notification[]) => void) {
    this.listeners.push(listener)
    listener(this.notifications)

    return () => {
      const index = this.listeners.indexOf(listener)
      if (index > -1) {
        this.listeners.splice(index, 1)
      }
    }
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.notifications))
  }

  createNotification(notification: Omit<Notification, 'id' | 'timestamp' | 'read'>): Notification {
    const newNotification: Notification = {
      ...notification,
      id: this.generateId(),
      timestamp: new Date().toISOString(),
      read: false
    }

    this.notifications.unshift(newNotification)
    this.saveToLocalStorage()
    this.notifyListeners()

    return newNotification
  }

  generateWeatherAlert(weatherData: any): Notification {
    const place = weatherData?.location || weatherData?.place || 'Salento'
    const condition = weatherData?.condition || weatherData?.description || 'condiciones variables'
    const temp = weatherData?.temperature ?? weatherData?.temp
    return this.createNotification({
      type: 'system',
      title: '🌤️ Actualización de clima',
      message: `${place}: ${condition}${temp !== undefined && temp !== null ? `, ${temp}°C` : ''}.`,
      priority: 'low'
    })
  }

  generateEventAlert(eventData: any): Notification {
    const title = eventData?.title || eventData?.name || 'Evento local'
    const when = eventData?.date || eventData?.startDate || eventData?.day || ''
    return this.createNotification({
      type: 'system',
      title: '🎭 Evento en Salento',
      message: `${title}${when ? ` — ${when}` : ''}.`,
      priority: 'low'
    })
  }

  notifyNewRegistration(allyId: string, businessName: string, businessType: string): Notification {
    return this.createNotification({
      type: 'registration',
      title: '🎉 Nuevo Aliado Registrado',
      message: `${businessName} (${businessType}) ha completado su registro.`,
      priority: 'high',
      allyId,
      action: {
        label: 'Ver Detalles',
        handler: () => {
          console.log('Navegar a detalles del aliado:', allyId)

        }
      }
    })
  }

  notifyVerificationRequest(allyId: string, businessName: string): Notification {
    return this.createNotification({
      type: 'verification',
      title: '📋 Solicitud de Verificación',
      message: `${businessName} ha enviado documentos para verificación.`,
      priority: 'high',
      allyId,
      action: {
        label: 'Revisar Documentos',
        handler: () => {
          console.log('Navegar a verificación del aliado:', allyId)

        }
      }
    })
  }

  notifyVerificationSuccess(allyId: string, businessName: string): Notification {
    return this.createNotification({
      type: 'verification',
      title: '✅ Verificación Aprobada',
      message: `${businessName} ha sido verificado exitosamente.`,
      priority: 'medium',
      allyId,
      action: {
        label: 'Ver Dashboard',
        handler: () => {
          console.log('Navegar al dashboard del aliado:', allyId)

        }
      }
    })
  }

  notifyVerificationRejected(allyId: string, businessName: string, reason: string): Notification {
    return this.createNotification({
      type: 'verification',
      title: '❌ Verificación Rechazada',
      message: `${businessName}: ${reason}`,
      priority: 'high',
      allyId,
      action: {
        label: 'Ver Detalles',
        handler: () => {
          console.log('Navegar a detalles del rechazo:', allyId)

        }
      }
    })
  }

  notifyProfileUpdate(allyId: string, businessName: string): Notification {
    return this.createNotification({
      type: 'profile_update',
      title: '📝 Perfil Actualizado',
      message: `${businessName} ha actualizado su información.`,
      priority: 'low',
      allyId
    })
  }

  notifyBacklinkActivity(allyId: string, businessName: string, clicks: number): Notification {
    return this.createNotification({
      type: 'backlink',
      title: '🔗 Actividad de Backlinks',
      message: `${businessName}: ${clicks} nuevos clics en backlinks.`,
      priority: 'medium',
      allyId
    })
  }

  notifySystemEvent(title: string, message: string, priority: 'low' | 'medium' | 'high' = 'low'): Notification {
    return this.createNotification({
      type: 'system',
      title,
      message,
      priority
    })
  }

  markAsRead(notificationId: string): boolean {
    const notification = this.notifications.find(n => n.id === notificationId)
    if (notification) {
      notification.read = true
      this.saveToLocalStorage()
      this.notifyListeners()
      return true
    }
    return false
  }

  markAllAsRead(): void {
    this.notifications.forEach(n => n.read = true)
    this.saveToLocalStorage()
    this.notifyListeners()
  }

  deleteNotification(notificationId: string): boolean {
    const index = this.notifications.findIndex(n => n.id === notificationId)
    if (index > -1) {
      this.notifications.splice(index, 1)
      this.saveToLocalStorage()
      this.notifyListeners()
      return true
    }
    return false
  }

  getAllNotifications(): Notification[] {
    return [...this.notifications]
  }

  getUnreadNotifications(): Notification[] {
    return this.notifications.filter(n => !n.read)
  }

  getNotificationsByType(type: Notification['type']): Notification[] {
    return this.notifications.filter(n => n.type === type)
  }

  getNotificationsByPriority(priority: Notification['priority']): Notification[] {
    return this.notifications.filter(n => n.priority === priority)
  }

  getNotificationsByAlly(allyId: string): Notification[] {
    return this.notifications.filter(n => n.allyId === allyId)
  }

  getUnreadCount(): number {
    return this.notifications.filter(n => !n.read).length
  }

  clearOldNotifications(): void {
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    this.notifications = this.notifications.filter(
      n => new Date(n.timestamp) > thirtyDaysAgo
    )

    this.saveToLocalStorage()
    this.notifyListeners()
  }

  clearAllNotifications(): void {
    this.notifications = []
    this.saveToLocalStorage()
    this.notifyListeners()
  }

  private saveToLocalStorage(): void {
    try {
      localStorage.setItem('notifications', JSON.stringify(this.notifications))
    } catch (error) {
      console.error('Error guardando notificaciones en localStorage:', error)
    }
  }

  private generateId(): string {
    return `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  getNotificationSummary(): {
    total: number
    unread: number
    byType: Record<string, number>
    byPriority: Record<string, number>
  } {
    const total = this.notifications.length
    const unread = this.notifications.filter(n => !n.read).length

    const byType: Record<string, number> = {}
    const byPriority: Record<string, number> = {}

    this.notifications.forEach(n => {
      byType[n.type] = (byType[n.type] || 0) + 1
      byPriority[n.priority] = (byPriority[n.priority] || 0) + 1
    })

    return {
      total,
      unread,
      byType,
      byPriority
    }
  }
}

export const notificationsService = new NotificationsService()
export default notificationsService