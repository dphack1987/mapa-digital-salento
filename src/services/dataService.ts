import { Place, MapMarker, Hotel, ProductCatalog, SystemData } from '../types'
import offlineStorage from './offlineStorage'

// Configuración del servicio de datos
const DATA_CONFIG = {
  useLocalStorage: true, // Cachear datos en localStorage
  useIndexedDB: true, // Usar IndexedDB para datos offline
  apiEndpoint: null, // Futuro: URL del backend
  defaultDataSources: {
    places: '/data/places.json',
    hotels: '/data/hotels.json',
    mapMarkers: '/data/mapMarkers.json',
    products: '/data/products.json'
  }
}

// Claves para localStorage
const CACHE_KEYS = {
  PLACES: 'salento_places_cache',
  HOTELS: 'salento_hotels_cache',
  MAP_MARKERS: 'salento_map_markers_cache',
  PRODUCTS: 'salento_products_cache',
  LAST_UPDATE: 'salento_data_last_update'
}

// Tiempo de caché en milisegundos (1 hora)
const CACHE_DURATION = 60 * 60 * 1000

/**
 * Servicio de datos para cargar y gestionar la información del sistema
 * Soporta carga desde archivos JSON locales o API externa
 */
class DataService {
  private dataCache: SystemData | null = null
  private cacheTimestamp: number = 0
  private loadingPromise: Promise<SystemData> | null = null

  /**
   * Cargar datos desde archivos JSON locales
   */
  private async loadFromJSON<T>(filePath: string): Promise<T> {
    try {
      const response = await fetch(filePath)
      if (!response.ok) {
        throw new Error(`Error loading ${filePath}: ${response.statusText}`)
      }
      return await response.json()
    } catch (error) {
      console.error(`Error loading JSON from ${filePath}:`, error)
      throw error
    }
  }

  /**
   * Cargar datos desde localStorage si están disponibles y vigentes
   */
  private loadFromCache<T>(key: string): T | null {
    if (!DATA_CONFIG.useLocalStorage) return null

    try {
      const cached = localStorage.getItem(key)
      if (!cached) return null

      const data = JSON.parse(cached)
      const lastUpdate = localStorage.getItem(CACHE_KEYS.LAST_UPDATE)
      
      if (lastUpdate && Date.now() - parseInt(lastUpdate) < CACHE_DURATION) {
        return data
      }
      
      // Caché expirado, limpiar
      localStorage.removeItem(key)
      return null
    } catch (error) {
      console.error('Error loading from cache:', error)
      return null
    }
  }

  /**
   * Guardar datos en localStorage
   */
  private saveToCache<T>(key: string, data: T): void {
    if (!DATA_CONFIG.useLocalStorage) return

    try {
      localStorage.setItem(key, JSON.stringify(data))
      localStorage.setItem(CACHE_KEYS.LAST_UPDATE, Date.now().toString())
    } catch (error) {
      console.error('Error saving to cache:', error)
    }
  }

  /**
   * Cargar todos los datos del sistema
   */
  async loadSystemData(): Promise<SystemData> {
    if (this.dataCache && Date.now() - this.cacheTimestamp < CACHE_DURATION) {
      return this.dataCache
    }
    // Deduplicar cargas concurrentes (getPlaces + getMapMarkers + getHotels
    // en Promise.all disparaban 3 veces los mismos 4 JSON)
    if (!this.loadingPromise) {
      this.loadingPromise = this.loadSystemDataInternal().finally(() => {
        this.loadingPromise = null
      })
    }
    return this.loadingPromise
  }

  private async loadSystemDataInternal(): Promise<SystemData> {
    // Verificar si tenemos caché vigente
    if (this.dataCache && Date.now() - this.cacheTimestamp < CACHE_DURATION) {
      return this.dataCache
    }

    try {
      // Solo abrir IndexedDB para lectura en modo offline. Al cargar online
      // la escritura se difiere a tiempo ocioso (ver más abajo).
      if (DATA_CONFIG.useIndexedDB && !navigator.onLine) {
        try {
          await offlineStorage.initialize()
          const offlinePlaces = await offlineStorage.getPlaces()
          const offlineHotels = await offlineStorage.getHotels()
          
          if (offlinePlaces.length > 0 && offlineHotels.length > 0) {
            console.log('Loading data from IndexedDB (offline mode)')
            // Cargar mapMarkers desde mapData store
            let offlineMarkers: MapMarker[] = []
            try {
              offlineMarkers = await offlineStorage.getMapData('mapMarkers') || []
            } catch {}
            this.dataCache = {
              places: offlinePlaces,
              mapMarkers: offlineMarkers,
              hotels: offlineHotels,
              productCatalogs: [],
              lastUpdated: new Date().toISOString(),
              version: '1.0.0'
            }
            this.cacheTimestamp = Date.now()
            return this.dataCache
          }
        } catch (error) {
          console.error('Error loading from IndexedDB, falling back to network:', error)
        }
      }

      // Intentar cargar desde caché local
      const cachedPlaces = this.loadFromCache<{ places: Place[] }>(CACHE_KEYS.PLACES)
      const cachedHotels = this.loadFromCache<{ hotels: Hotel[] }>(CACHE_KEYS.HOTELS)
      const cachedMarkers = this.loadFromCache<{ mapMarkers: MapMarker[] }>(CACHE_KEYS.MAP_MARKERS)
      const cachedProducts = this.loadFromCache<{ productCatalogs: ProductCatalog[] }>(CACHE_KEYS.PRODUCTS)

      if (
        cachedPlaces?.places?.length &&
        cachedHotels?.hotels?.length &&
        cachedMarkers?.mapMarkers?.length &&
        cachedProducts
      ) {
        this.dataCache = {
          places: cachedPlaces.places,
          mapMarkers: cachedMarkers.mapMarkers,
          hotels: cachedHotels.hotels,
          productCatalogs: cachedProducts.productCatalogs,
          lastUpdated: localStorage.getItem(CACHE_KEYS.LAST_UPDATE) || new Date().toISOString(),
          version: '1.0.0'
        }
        this.cacheTimestamp = Date.now()
        return this.dataCache
      }

      // Cargar desde archivos JSON — tolerante a fallos parciales:
      // si un JSON falla, el resto de datos sigue disponible.
      const [placesRes, hotelsRes, markersRes, productsRes] = await Promise.allSettled([
        this.loadFromJSON<{ places: Place[] }>(DATA_CONFIG.defaultDataSources.places),
        this.loadFromJSON<{ hotels: Hotel[] }>(DATA_CONFIG.defaultDataSources.hotels),
        this.loadFromJSON<{ markers?: MapMarker[]; mapMarkers?: MapMarker[] }>(DATA_CONFIG.defaultDataSources.mapMarkers),
        this.loadFromJSON<{ productCatalogs: ProductCatalog[] }>(DATA_CONFIG.defaultDataSources.products)
      ])

      const placesData = placesRes.status === 'fulfilled' ? placesRes.value : { places: [] as Place[] }
      const hotelsData = hotelsRes.status === 'fulfilled' ? hotelsRes.value : { hotels: [] as Hotel[] }
      const markersData: { markers?: MapMarker[]; mapMarkers?: MapMarker[] } = markersRes.status === 'fulfilled' ? markersRes.value : {}
      const productsData = productsRes.status === 'fulfilled' ? productsRes.value : { productCatalogs: [] as ProductCatalog[] }

      if (placesRes.status === 'rejected') console.error('places.json failed:', placesRes.reason)
      if (hotelsRes.status === 'rejected') console.error('hotels.json failed:', hotelsRes.reason)
      if (markersRes.status === 'rejected') console.error('mapMarkers.json failed:', markersRes.reason)
      if (productsRes.status === 'rejected') console.error('products.json failed:', productsRes.reason)

      this.dataCache = {
        places: placesData.places,
        mapMarkers: markersData.markers ?? markersData.mapMarkers ?? [],
        hotels: hotelsData.hotels,
        productCatalogs: productsData.productCatalogs,
        lastUpdated: new Date().toISOString(),
        version: '1.0.0'
      }
      this.cacheTimestamp = Date.now()

      // Persistencia diferida a tiempo ocioso: serializar ~200 KB en
      // localStorage y abrir IndexedDB en el camino crítico sumaba trabajo
      // de hilo principal antes del primer render.
      const persistData = () => {
        this.saveToCache(CACHE_KEYS.PLACES, placesData)
        this.saveToCache(CACHE_KEYS.HOTELS, hotelsData)
        this.saveToCache(CACHE_KEYS.MAP_MARKERS, { mapMarkers: markersData.markers ?? markersData.mapMarkers ?? [] })
        this.saveToCache(CACHE_KEYS.PRODUCTS, productsData)
        if (DATA_CONFIG.useIndexedDB) {
          void (async () => {
            try {
              await offlineStorage.initialize()
              await offlineStorage.savePlaces(placesData.places)
              await offlineStorage.saveHotels(hotelsData.hotels)
              const rawMarkers = markersData.markers ?? markersData.mapMarkers ?? []
              if (rawMarkers.length) {
                await offlineStorage.saveMapData('mapMarkers', rawMarkers)
              }
            } catch (error) {
              console.error('Error saving to IndexedDB:', error)
            }
          })()
        }
      }
      const idleWindow = typeof window !== 'undefined'
        ? (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number })
        : null
      if (idleWindow && typeof idleWindow.requestIdleCallback === 'function') {
        idleWindow.requestIdleCallback(persistData, { timeout: 3000 })
      } else {
        setTimeout(persistData, 1200)
      }

      return this.dataCache

    } catch (error) {
      console.error('Error loading system data:', error)
      throw new Error('No se pudieron cargar los datos del sistema')
    }
  }

  /**
   * Eliminar duplicados por id (protección ante JSON desactualizado en caché)
   */
  private dedupeById<T extends { id: number | string }>(items: T[]): T[] {
    const seen = new Set<number | string>()
    return items.filter(item => {
      if (seen.has(item.id)) return false
      seen.add(item.id)
      return true
    })
  }

  /**
   * Obtener todos los lugares
   */
  async getPlaces(): Promise<Place[]> {
    const data = await this.loadSystemData()
    return this.dedupeById(data.places.filter(place => place.active !== false))
  }

  /**
   * Obtener un lugar por ID
   */
  async getPlaceById(id: number): Promise<Place | undefined> {
    const places = await this.getPlaces()
    return places.find(place => place.id === id)
  }

  /**
   * Obtener lugares por categoría
   */
  async getPlacesByCategory(category: string): Promise<Place[]> {
    const places = await this.getPlaces()
    if (category === 'Todo') return places
    return places.filter(place => place.type === category)
  }

  /**
   * Buscar lugares por texto
   */
  async searchPlaces(query: string): Promise<Place[]> {
    const places = await this.getPlaces()
    const normalizedQuery = query.toLowerCase().trim()
    
    if (!normalizedQuery) return places

    return places.filter(place => {
      const searchableText = `${place.name} ${place.description} ${place.tags?.join(' ') || ''}`.toLowerCase()
      return searchableText.includes(normalizedQuery)
    })
  }

  /**
   * Obtener solo lugares verificados comercialmente
   */
  async getVerifiedPlaces(): Promise<Place[]> {
    const places = await this.getPlaces()
    return places.filter(place => place.verified)
  }

  /**
   * Obtener marcadores del mapa
   */
  async getMapMarkers(): Promise<MapMarker[]> {
    const data = await this.loadSystemData()
    // Compatible con esquema JSON real ("markers") y el esperado ("mapMarkers")
    const rawMarkers = data.markers ?? data.mapMarkers ?? []
    return Array.isArray(rawMarkers) ? rawMarkers : []
  }

  /**
   * Obtener marcadores filtrados por tipo
   */
  async getMapMarkersByType(type: string): Promise<MapMarker[]> {
    const markers = await this.getMapMarkers()
    if (type === 'Todo') return markers
    return markers.filter(marker => marker.type === type)
  }

  /**
   * Obtener hoteles para formulario de pedidos
   */
  async getHotels(): Promise<Hotel[]> {
    const data = await this.loadSystemData()
    return data.hotels
  }

  /**
   * Obtener catálogo de productos de un comercio
   */
  async getProductCatalog(commerceId: number): Promise<ProductCatalog | undefined> {
    const data = await this.loadSystemData()
    return data.productCatalogs.find(catalog => catalog.commerceId === commerceId)
  }

  /**
   * Obtener todos los catálogos de productos
   */
  async getAllProductCatalogs(): Promise<ProductCatalog[]> {
    const data = await this.loadSystemData()
    return data.productCatalogs
  }

  /**
   * Invalidar caché (forzar recarga de datos)
   */
  invalidateCache(): void {
    this.dataCache = null
    this.cacheTimestamp = 0
    this.loadingPromise = null
    
    if (DATA_CONFIG.useLocalStorage) {
      Object.values(CACHE_KEYS).forEach(key => {
        localStorage.removeItem(key)
      })
    }
  }

  /**
   * Método futuro para actualizar datos desde API
   */
  async updateFromAPI(): Promise<SystemData> {
    // Este método se implementará cuando tengamos backend
    // Por ahora solo invalida caché y recarga desde JSON
    this.invalidateCache()
    return this.loadSystemData()
  }
}

// Exportar instancia singleton
export const dataService = new DataService()
export default dataService