import { Place, MapMarker, Hotel, ProductCatalog, SystemData } from '../types'
import offlineStorage from './offlineStorage'

const DATA_CONFIG = {
  useLocalStorage: true,
  useIndexedDB: true,
  apiEndpoint: null,
  defaultDataSources: {
    places: '/data/places.json',
    hotels: '/data/hotels.json',
    mapMarkers: '/data/mapMarkers.json',
    products: '/data/products.json'
  }
}

const CACHE_KEYS = {
  PLACES: 'salento_places_cache',
  HOTELS: 'salento_hotels_cache',
  MAP_MARKERS: 'salento_map_markers_cache',
  PRODUCTS: 'salento_products_cache',
  LAST_UPDATE: 'salento_data_last_update'
}

const CACHE_DURATION = 60 * 60 * 1000

class DataService {
  private dataCache: SystemData | null = null
  private cacheTimestamp: number = 0
  private loadingPromise: Promise<SystemData> | null = null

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

      localStorage.removeItem(key)
      return null
    } catch (error) {
      console.error('Error loading from cache:', error)
      return null
    }
  }

  private saveToCache<T>(key: string, data: T): void {
    if (!DATA_CONFIG.useLocalStorage) return

    try {
      localStorage.setItem(key, JSON.stringify(data))
      localStorage.setItem(CACHE_KEYS.LAST_UPDATE, Date.now().toString())
    } catch (error) {
      console.error('Error saving to cache:', error)
    }
  }

  async loadSystemData(): Promise<SystemData> {
    if (this.dataCache && Date.now() - this.cacheTimestamp < CACHE_DURATION) {
      return this.dataCache
    }

    if (!this.loadingPromise) {
      this.loadingPromise = this.loadSystemDataInternal().finally(() => {
        this.loadingPromise = null
      })
    }
    return this.loadingPromise
  }

  private async loadSystemDataInternal(): Promise<SystemData> {

    if (this.dataCache && Date.now() - this.cacheTimestamp < CACHE_DURATION) {
      return this.dataCache
    }

    try {

      if (DATA_CONFIG.useIndexedDB && !navigator.onLine) {
        try {
          await offlineStorage.initialize()
          const offlinePlaces = await offlineStorage.getPlaces()
          const offlineHotels = await offlineStorage.getHotels()

          if (offlinePlaces.length > 0 && offlineHotels.length > 0) {
            console.log('Loading data from IndexedDB (offline mode)')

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

  private dedupeById<T extends { id: number | string }>(items: T[]): T[] {
    const seen = new Set<number | string>()
    return items.filter(item => {
      if (seen.has(item.id)) return false
      seen.add(item.id)
      return true
    })
  }

  async getPlaces(): Promise<Place[]> {
    const data = await this.loadSystemData()
    return this.dedupeById(data.places.filter(place => place.active !== false))
  }

  async getPlaceById(id: number): Promise<Place | undefined> {
    const places = await this.getPlaces()
    return places.find(place => place.id === id)
  }

  async getPlacesByCategory(category: string): Promise<Place[]> {
    const places = await this.getPlaces()
    if (category === 'Todo') return places
    return places.filter(place => place.type === category)
  }

  async searchPlaces(query: string): Promise<Place[]> {
    const places = await this.getPlaces()
    const normalizedQuery = query.toLowerCase().trim()

    if (!normalizedQuery) return places

    return places.filter(place => {
      const searchableText = `${place.name} ${place.description} ${place.tags?.join(' ') || ''}`.toLowerCase()
      return searchableText.includes(normalizedQuery)
    })
  }

  async getVerifiedPlaces(): Promise<Place[]> {
    const places = await this.getPlaces()
    return places.filter(place => place.verified)
  }

  async getMapMarkers(): Promise<MapMarker[]> {
    const data = await this.loadSystemData()

    const rawMarkers = data.markers ?? data.mapMarkers ?? []
    return Array.isArray(rawMarkers) ? rawMarkers : []
  }

  async getMapMarkersByType(type: string): Promise<MapMarker[]> {
    const markers = await this.getMapMarkers()
    if (type === 'Todo') return markers
    return markers.filter(marker => marker.type === type)
  }

  async getHotels(): Promise<Hotel[]> {
    const data = await this.loadSystemData()
    return data.hotels
  }

  async getProductCatalog(commerceId: number): Promise<ProductCatalog | undefined> {
    const data = await this.loadSystemData()
    return data.productCatalogs.find(catalog => catalog.commerceId === commerceId)
  }

  async getAllProductCatalogs(): Promise<ProductCatalog[]> {
    const data = await this.loadSystemData()
    return data.productCatalogs
  }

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

  async updateFromAPI(): Promise<SystemData> {

    this.invalidateCache()
    return this.loadSystemData()
  }
}

export const dataService = new DataService()
export default dataService