

interface HotelQRCode {
  id: string
  hotelId: string
  hotelName: string
  secret: string
  generatedAt: Date
  expiresAt: Date
  isActive: boolean
  scanCount: number
  lastScannedAt?: Date
  metadata: {
    location: string
    floor?: string
    zone?: string
  }
}

interface QRSession {
  sessionId: string
  hotelId: string
  hotelName: string
  roomNumber?: string
  checkInDate: Date
  scannedAt: Date
  userAgent: string
  ipAddress?: string
}

interface HotelQRConfig {
  metadata?: { location: string; [key: string]: any }
  id: string
  hotelId: string
  hotelName: string
  allowedRooms: string[]
  logoUrl?: string
  primaryColor: string
  secondaryColor: string
  welcomeMessage: {
    es: string
    en: string
  }
}

class HotelQRService {
  private qrCodes: Map<string, HotelQRCode> = new Map()
  private hotelConfigs: Map<string, HotelQRConfig> = new Map()
  private activeSessions: Map<string, QRSession> = new Map()

  generateHotelQR(config: HotelQRConfig): HotelQRCode {
    const qrId = `hotel-${config.hotelId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    const secret = this.generateSecret()

    const qrCode: HotelQRCode = {
      id: qrId,
      hotelId: config.hotelId,
      hotelName: config.hotelName,
      secret,
      generatedAt: new Date(),
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      isActive: true,
      scanCount: 0,
      metadata: config.metadata || { location: 'Recepción' }
    }

    this.qrCodes.set(qrId, qrCode)
    this.hotelConfigs.set(config.hotelId, config)

    console.log(`Generated QR code for ${config.hotelName}:`, qrId)
    return qrCode
  }

  private generateSecret(): string {
    const array = new Uint32Array(2)
    crypto.getRandomValues(array)
    return Array.from(array, (dec) => dec.toString(16)).join('')
  }

  validateQRCode(qrId: string, secret: string): { valid: boolean; hotelConfig?: HotelQRConfig } {
    const qrCode = this.qrCodes.get(qrId)

    if (!qrCode) {
      return { valid: false }
    }

    if (qrCode.secret !== secret) {
      console.warn('Invalid QR secret for:', qrId)
      return { valid: false }
    }

    if (!qrCode.isActive) {
      console.warn('QR code is inactive:', qrId)
      return { valid: false }
    }

    if (new Date() > qrCode.expiresAt) {
      console.warn('QR code expired:', qrId)
      return { valid: false }
    }

    qrCode.scanCount++
    qrCode.lastScannedAt = new Date()
    this.qrCodes.set(qrId, qrCode)

    const hotelConfig = this.hotelConfigs.get(qrCode.hotelId)

    return { valid: true, hotelConfig }
  }

  createQRSession(qrId: string, roomNumber?: string): QRSession {
    const qrCode = this.qrCodes.get(qrId)

    if (!qrCode) {
      throw new Error('QR code not found')
    }

    const sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    const session: QRSession = {
      sessionId,
      hotelId: qrCode.hotelId,
      hotelName: qrCode.hotelName,
      roomNumber,
      checkInDate: new Date(),
      scannedAt: new Date(),
      userAgent: navigator.userAgent,
      ipAddress: 'pending'
    }

    this.activeSessions.set(sessionId, session)

    this.saveSessionToStorage(session)

    console.log('Created QR session:', session)
    return session
  }

  getActiveSession(): QRSession | null {
    const sessionId = localStorage.getItem('salento_qr_session')
    if (!sessionId) return null

    const session = this.activeSessions.get(sessionId)
    return session || null
  }

  closeSession(): void {
    const sessionId = localStorage.getItem('salento_qr_session')
    if (sessionId) {
      this.activeSessions.delete(sessionId)
      localStorage.removeItem('salento_qr_session')
      console.log('Closed QR session:', sessionId)
    }
  }

  getActiveHotelConfig(): HotelQRConfig | null {
    const session = this.getActiveSession()
    if (!session) return null

    return this.hotelConfigs.get(session.hotelId) || null
  }

  generateQRURL(qrId: string): string {
    const qrCode = this.qrCodes.get(qrId)
    if (!qrCode) {
      return ''
    }

    const baseUrl = window.location.origin
    return `${baseUrl}/qr/${qrId}`
  }

  private generateSecretHash(secret: string): string {

    const chars = secret.split('')
    const sum = chars.reduce((acc, char) => acc + char.charCodeAt(0), 0)
    const len = secret.length
    const first = secret.charCodeAt(0)
    const last = secret.charCodeAt(secret.length - 1)
    return `${sum}-${len}-${first}-${last}`
  }

  generateQRPayload(qrId: string): string {
    const qrCode = this.qrCodes.get(qrId)
    if (!qrCode) {
      return ''
    }

    const payload = {
      id: qrId,
      h: qrCode.hotelId,
      s: this.generateSecretHash(qrCode.secret),
      v: '2.0'
    }

    return JSON.stringify(payload)
  }

  parseQRPayload(payload: string): { valid: boolean; hotelId?: string; qrId?: string } {
    try {
      const data = JSON.parse(payload)

      if (!data.id || !data.h || !data.s) {
        return { valid: false }
      }

      if (typeof data.id !== 'string' || typeof data.h !== 'string' || typeof data.s !== 'string') {
        return { valid: false }
      }

      const sanitizedId = data.id.trim()
      const sanitizedHotelId = data.h.trim()
      const sanitizedSecret = data.s.trim()

      if (!sanitizedId || !sanitizedHotelId || !sanitizedSecret) {
        return { valid: false }
      }

      const qrCode = this.qrCodes.get(sanitizedId)
      if (!qrCode) {
        return { valid: false }
      }

      const expectedHash = this.generateSecretHash(qrCode.secret)
      if (expectedHash !== sanitizedSecret) {
        return { valid: false }
      }

      return {
        valid: true,
        hotelId: sanitizedHotelId,
        qrId: sanitizedId
      }
    } catch (error) {
      console.error('Error parsing QR payload:', error)
      return { valid: false }
    }
  }

  getQRStats(qrId: string): { scans: number; lastScanned?: Date; isActive: boolean } | null {
    const qrCode = this.qrCodes.get(qrId)
    if (!qrCode) return null

    return {
      scans: qrCode.scanCount,
      lastScanned: qrCode.lastScannedAt,
      isActive: qrCode.isActive
    }
  }

  getHotelStats(hotelId: string): { totalScans: number; activeSessions: number } {
    let totalScans = 0
    let activeSessions = 0

    for (const [id, qrCode] of this.qrCodes.entries()) {
      if (qrCode.hotelId === hotelId) {
        totalScans += qrCode.scanCount
      }
    }

    for (const session of this.activeSessions.values()) {
      if (session.hotelId === hotelId) {
        activeSessions++
      }
    }

    return { totalScans, activeSessions }
  }

  deactivateQRCode(qrId: string): boolean {
    const qrCode = this.qrCodes.get(qrId)
    if (!qrCode) return false

    qrCode.isActive = false
    this.qrCodes.set(qrId, qrCode)

    console.log('Deactivated QR code:', qrId)
    return true
  }

  reactivateQRCode(qrId: string): boolean {
    const qrCode = this.qrCodes.get(qrId)
    if (!qrCode) return false

    qrCode.isActive = true
    qrCode.expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
    this.qrCodes.set(qrId, qrCode)

    console.log('Reactivated QR code:', qrId)
    return true
  }

  private saveSessionToStorage(session: QRSession): void {
    try {
      localStorage.setItem('salento_qr_session', session.sessionId)
      localStorage.setItem('salento_qr_session_data', JSON.stringify(session))
    } catch (error) {
      console.error('Error saving session to storage:', error)
    }
  }

  loadSessionFromStorage(): QRSession | null {
    try {
      const sessionId = localStorage.getItem('salento_qr_session')
      const sessionData = localStorage.getItem('salento_qr_session_data')

      if (sessionId && sessionData) {
        const session = JSON.parse(sessionData) as QRSession
        this.activeSessions.set(sessionId, session)
        return session
      }
    } catch (error) {
      console.error('Error loading session from storage:', error)
    }
    return null
  }

  initializeWithHotels(hotels: Array<{ id: string; name: string }>): void {
    hotels.forEach(hotel => {
      const config: HotelQRConfig = {
        id: `config-${hotel.id}`,
        hotelId: hotel.id,
        hotelName: hotel.name,
        allowedRooms: [],
        primaryColor: '#27362b',
        secondaryColor: '#e76c52',
        welcomeMessage: {
          es: `Bienvenido a ${hotel.name}. Escanea el QR para acceder a tu sesión personalizada.`,
          en: `Welcome to ${hotel.name}. Scan the QR to access your personalized session.`
        },
        metadata: {
          location: 'Recepción'
        }
      }

      this.hotelConfigs.set(hotel.id, config)

      this.generateHotelQR(config)
    })

    console.log(`Initialized ${hotels.length} hotels with QR system`)
  }

  getAllActiveQRCodes(): HotelQRCode[] {
    return Array.from(this.qrCodes.values()).filter(qr => qr.isActive)
  }

  getQRByHotel(hotelId: string): HotelQRCode | null {
    for (const qrCode of this.qrCodes.values()) {
      if (qrCode.hotelId === hotelId && qrCode.isActive) {
        return qrCode
      }
    }
    return null
  }
}

export const hotelQRService = new HotelQRService()
export default hotelQRService