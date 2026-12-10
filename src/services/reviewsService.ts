// Sistema de reseñas y calificaciones
// Permite que los turistas califiquen lugares y servicios

interface Review {
  id: string
  placeId: string
  placeName: string
  placeType: string
  userId: string
  userName: string
  rating: number // 1-5
  title: string
  comment: string
  photos?: string[]
  createdAt: Date
  updatedAt?: Date
  verified: boolean // Si el usuario realmente visitó el lugar
  helpful: number // Número de usuarios que marcaron la reseña como útil
  language: 'es' | 'en'
}

interface ReviewStats {
  averageRating: number
  totalReviews: number
  ratingDistribution: Record<number, number> // Distribución de calificaciones 1-5
  recentReviews: Review[]
  topRatedReviews: Review[]
}

class ReviewsService {
  private reviews: Map<string, Review> = new Map()
  private reviewCounter = 0
  private readonly storageKey = 'salento-alm-reviews-v1'

  constructor() {
    this.hydrate()
  }

  /** Carga reseñas persistidas (sobrevive recargas; antes vivían solo en memoria) */
  private hydrate(): void {
    try {
      const raw = localStorage.getItem(this.storageKey)
      if (!raw) return
      const list = JSON.parse(raw) as Array<Record<string, unknown>>
      for (const r of list) {
        if (!r || typeof r.id !== 'string' || typeof r.placeId !== 'string') continue
        this.reviews.set(r.id, {
          ...r,
          createdAt: new Date(r.createdAt as string),
          updatedAt: r.updatedAt ? new Date(r.updatedAt as string) : undefined,
        } as Review)
      }
    } catch {
      // Datos corruptos o storage no disponible: empezar limpio
      try { localStorage.removeItem(this.storageKey) } catch { /* noop */ }
    }
  }

  private persist(): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(Array.from(this.reviews.values())))
    } catch { /* storage lleno o no disponible: la sesión sigue funcionando */ }
  }

  /**
   * Crear nueva reseña
   */
  createReview(reviewData: {
    placeId: string
    placeName: string
    placeType: string
    userId: string
    userName: string
    rating: number
    title: string
    comment: string
    photos?: string[]
    verified?: boolean
    language?: 'es' | 'en'
  }): Review {
    // Validar datos
    if (reviewData.rating < 1 || reviewData.rating > 5) {
      throw new Error('La calificación debe estar entre 1 y 5')
    }

    if (!reviewData.title || reviewData.title.trim().length === 0) {
      throw new Error('El título es requerido')
    }

    if (!reviewData.comment || reviewData.comment.trim().length === 0) {
      throw new Error('El comentario es requerido')
    }

    this.reviewCounter++
    const reviewId = this.generateReviewId()

    const review: Review = {
      id: reviewId,
      placeId: reviewData.placeId,
      placeName: reviewData.placeName,
      placeType: reviewData.placeType,
      userId: reviewData.userId,
      userName: reviewData.userName,
      rating: reviewData.rating,
      title: reviewData.title,
      comment: reviewData.comment,
      photos: reviewData.photos || [],
      createdAt: new Date(),
      verified: reviewData.verified || false,
      helpful: 0,
      language: reviewData.language || 'es'
    }

    this.reviews.set(reviewId, review)
    this.persist()
    return review
  }

  /**
   * Obtener reseña por ID
   */
  getReview(reviewId: string): Review | undefined {
    return this.reviews.get(reviewId)
  }

  /**
   * Obtener reseñas de un lugar
   */
  getReviewsByPlace(placeId: string): Review[] {
    return Array.from(this.reviews.values())
      .filter(review => review.placeId === placeId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }

  /**
   * Obtener reseñas de un usuario
   */
  getReviewsByUser(userId: string): Review[] {
    return Array.from(this.reviews.values())
      .filter(review => review.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }

  /**
   * Obtener estadísticas de reseñas de un lugar
   */
  getPlaceStats(placeId: string): ReviewStats {
    const placeReviews = this.getReviewsByPlace(placeId)

    if (placeReviews.length === 0) {
      return {
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        recentReviews: [],
        topRatedReviews: []
      }
    }

    const totalRating = placeReviews.reduce((sum, review) => sum + review.rating, 0)
    const averageRating = totalRating / placeReviews.length

    const ratingDistribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    placeReviews.forEach(review => {
      ratingDistribution[review.rating]++
    })

    const recentReviews = placeReviews.slice(0, 5)
    const topRatedReviews = [...placeReviews]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 3)

    return {
      averageRating: Math.round(averageRating * 10) / 10, // Redondear a 1 decimal
      totalReviews: placeReviews.length,
      ratingDistribution,
      recentReviews,
      topRatedReviews
    }
  }

  /**
   * Obtener estadísticas generales
   */
  getOverallStats(): {
    totalReviews: number
    averageRating: number
    reviewsByType: Record<string, number>
    reviewsByLanguage: Record<string, number>
    verifiedReviews: number
  } {
    const allReviews = Array.from(this.reviews.values())

    const totalReviews = allReviews.length
    const totalRating = allReviews.reduce((sum, review) => sum + review.rating, 0)
    const averageRating = totalReviews > 0 ? totalRating / totalReviews : 0

    const reviewsByType: Record<string, number> = {}
    const reviewsByLanguage: Record<string, number> = {}
    let verifiedReviews = 0

    allReviews.forEach(review => {
      reviewsByType[review.placeType] = (reviewsByType[review.placeType] || 0) + 1
      reviewsByLanguage[review.language] = (reviewsByLanguage[review.language] || 0) + 1
      if (review.verified) verifiedReviews++
    })

    return {
      totalReviews,
      averageRating: Math.round(averageRating * 10) / 10,
      reviewsByType,
      reviewsByLanguage,
      verifiedReviews
    }
  }

  /**
   * Marcar reseña como útil
   */
  markAsHelpful(reviewId: string): boolean {
    const review = this.reviews.get(reviewId)
    if (review) {
      review.helpful++
      this.reviews.set(reviewId, review)
      this.persist()
      return true
    }
    return false
  }

  /**
   * Actualizar reseña
   */
  updateReview(reviewId: string, updates: Partial<Omit<Review, 'id' | 'createdAt' | 'userId'>>): boolean {
    const review = this.reviews.get(reviewId)
    if (review) {
      Object.assign(review, updates, { updatedAt: new Date() })
      this.reviews.set(reviewId, review)
      this.persist()
      return true
    }
    return false
  }

  /**
   * Eliminar reseña
   */
  deleteReview(reviewId: string): boolean {
    const ok = this.reviews.delete(reviewId)
    if (ok) this.persist()
    return ok
  }

  /**
   * Obtener reseñas destacadas (altamente calificadas)
   */
  getFeaturedReviews(limit: number = 10): Review[] {
    return Array.from(this.reviews.values())
      .filter(review => review.rating >= 4 && review.verified)
      .sort((a, b) => {
        // Primero por calificación, luego por número de helpful
        if (b.rating !== a.rating) return b.rating - a.rating
        return b.helpful - a.helpful
      })
      .slice(0, limit)
  }

  /**
   * Obtener reseñas recientes
   */
  getRecentReviews(limit: number = 20): Review[] {
    return Array.from(this.reviews.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit)
  }

  /**
   * Buscar reseñas por texto
   */
  searchReviews(query: string, language?: 'es' | 'en'): Review[] {
    const normalizedQuery = query.toLowerCase()
    
    return Array.from(this.reviews.values())
      .filter(review => {
        const matchesLanguage = !language || review.language === language
        const matchesQuery = 
          review.title.toLowerCase().includes(normalizedQuery) ||
          review.comment.toLowerCase().includes(normalizedQuery) ||
          review.placeName.toLowerCase().includes(normalizedQuery)
        
        return matchesLanguage && matchesQuery
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }

  /**
   * Generar resumen de reseñas para mostrar en UI
   */
  generateReviewSummary(placeId: string, placeName: string): {
    rating: number
    count: number
    distribution: Record<number, number>
    latestReviews: Array<{ userName: string; rating: number; comment: string; date: string }>
  } {
    const stats = this.getPlaceStats(placeId)
    
    return {
      rating: stats.averageRating,
      count: stats.totalReviews,
      distribution: stats.ratingDistribution,
      latestReviews: stats.recentReviews.map(review => ({
        userName: review.userName,
        rating: review.rating,
        comment: review.comment.substring(0, 100) + (review.comment.length > 100 ? '...' : ''),
        date: review.createdAt.toLocaleDateString()
      }))
    }
  }

  /**
   * Validar si un usuario puede reseñar un lugar
   */
  canUserReview(userId: string, placeId: string): boolean {
    const existingReview = Array.from(this.reviews.values()).find(
      review => review.userId === userId && review.placeId === placeId
    )
    return !existingReview
  }

  /** Todas las reseñas (para sync con backend) */
  getAllReviews(): Review[] {
    return Array.from(this.reviews.values())
  }

  /**
   * Importa reseñas remotas: unión por id; en conflicto gana la más
   * reciente (updatedAt ?? createdAt). Persiste si hubo cambios.
   */
  importReviews(remote: Review[]): number {
    let changed = 0
    for (const r of remote) {
      if (!r || typeof r.id !== 'string' || typeof r.placeId !== 'string') continue
      const local = this.reviews.get(r.id)
      const remoteTime = new Date(r.updatedAt ?? r.createdAt ?? 0).getTime()
      const localTime = local ? new Date(local.updatedAt ?? local.createdAt).getTime() : -1
      if (!local || remoteTime > localTime) {
        this.reviews.set(r.id, { ...r, createdAt: new Date(r.createdAt), updatedAt: r.updatedAt ? new Date(r.updatedAt) : undefined })
        changed++
      }
    }
    if (changed) this.persist()
    return changed
  }

  /**
   * Generar ID de reseña
   */
  private generateReviewId(): string {
    return `REV-${Date.now().toString().slice(-6)}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`
  }

  /**
   * Generar datos de ejemplo para desarrollo
   */
  generateSampleReviews(): void {
    // Intencionalmente vacío: las muestras anteriores referenciaban negocios
    // inexistentes ('Café Quindío', 'La Fogata') y nunca coincidían con el
    // catálogo real, por lo que todos los lugares mostraban 0 reseñas igual.
    // Publicar testimonios ficticios como verificados violaría la fuente de
    // la verdad. Las reseñas reales se crean con createReview() desde el
    // formulario del componente Reviews. Se conserva el método para no romper
    // la llamada existente en la inicialización de la app.
  }
}

// Exportar instancia singleton
export const reviewsService = new ReviewsService()
export default reviewsService