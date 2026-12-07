
import { Currency } from '../types'
import logger from '../utils/logger'

interface ExchangeRates {
  COP: number
  USD: number
  EUR: number
}

interface CurrencyInfo {
  code: Currency
  symbol: string
  name: string
  flag: string
}

const CURRENCY_INFO: Record<Currency, CurrencyInfo> = {
  COP: { code: 'COP', symbol: '$', name: 'Peso colombiano', flag: '🇨🇴' },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', flag: '🇺🇸' },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', flag: '🇪🇺' }
}

const FALLBACK_RATES: ExchangeRates = {
  COP: 1,
  USD: 0.00025,
  EUR: 0.00021
}

class CurrencyService {
  private rates: ExchangeRates = FALLBACK_RATES
  private lastUpdate: number = 0
  private updateInterval = 60 * 60 * 1000
  private isUpdating = false
  private intervalId: number | null = null

  
  private async fetchRatesFromAPI(): Promise<ExchangeRates> {
    try {
      const response = await fetch('https://api.exchangerate-api.com/v4/latest/COP')
      
      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`)
      }

      const data = await response.json()

      const usd = Number(data?.rates?.USD)
      const eur = Number(data?.rates?.EUR)
      if (!usd || !eur || usd <= 0 || eur <= 0) {
        throw new Error('Invalid exchange rates payload')
      }

      return {
        COP: 1,
        USD: usd,
        EUR: eur
      }
    } catch (error) {
      logger.error('Error fetching exchange rates:', error)
      return FALLBACK_RATES
    }
  }

  
  async updateRates(): Promise<void> {
    if (this.isUpdating) return
    
    this.isUpdating = true

    try {
      const newRates = await this.fetchRatesFromAPI()
      this.rates = newRates
      this.lastUpdate = Date.now()
      
      this.saveRatesToStorage()
      
      logger.log('Exchange rates updated:', this.rates)
    } catch (error) {
      logger.error('Error updating exchange rates:', error)
    } finally {
      this.isUpdating = false
    }
  }

  
  getRates(): ExchangeRates {
    if (Date.now() - this.lastUpdate > this.updateInterval) {
      this.updateRates()
    }
    
    return this.rates
  }

  
  convertFromCOP(amount: number, toCurrency: Currency): number {
    const rates = this.getRates()
    const rate = rates[toCurrency]
    return Math.round(amount * rate * 100) / 100
  }

  
  convertToCOP(amount: number, fromCurrency: Currency): number {
    const rates = this.getRates()
    const rate = rates[fromCurrency]
    return Math.round((amount / rate) * 100) / 100
  }

  
  formatAmount(amount: number, currency: Currency): string {
    const info = CURRENCY_INFO[currency]
    const isForeign = currency !== 'COP'
    const formatted = amount.toLocaleString(isForeign ? 'en-US' : 'es-CO', {
      minimumFractionDigits: 0,
      maximumFractionDigits: isForeign && amount < 100 ? 2 : 0
    })
    return `${info.symbol}${formatted}`
  }

  
  formatAmountWithInfo(amount: number, currency: Currency): string {
    const info = CURRENCY_INFO[currency]
    const formatted = this.formatAmount(amount, currency)
    return `${formatted} ${info.code}`
  }

  
  getCurrencyInfo(currency: Currency): CurrencyInfo {
    return CURRENCY_INFO[currency]
  }

  
  getAvailableCurrencies(): CurrencyInfo[] {
    return Object.values(CURRENCY_INFO)
  }

  
  private saveRatesToStorage(): void {
    try {
      localStorage.setItem('salento_exchange_rates', JSON.stringify({
        rates: this.rates,
        lastUpdate: this.lastUpdate
      }))
    } catch (error) {
      console.error('Error saving rates to storage:', error)
    }
  }

  
  private loadRatesFromStorage(): void {
    try {
      const stored = localStorage.getItem('salento_exchange_rates')
      if (stored) {
        const data = JSON.parse(stored)
        if (data?.rates?.USD > 0 && data.rates.USD < 1 && data?.rates?.EUR > 0 && data.rates.EUR < 1) {
          this.rates = data.rates
          this.lastUpdate = data.lastUpdate
        }
      }
    } catch (error) {
      console.error('Error loading rates from storage:', error)
    }
  }

  
  getLastUpdate(): Date {
    return new Date(this.lastUpdate)
  }

  
  areRatesFresh(): boolean {
    return Date.now() - this.lastUpdate < this.updateInterval
  }

  
  initialize(): void {
    this.loadRatesFromStorage()
    
    if (!this.areRatesFresh() || this.lastUpdate === 0) {
      this.updateRates()
    }

    this.intervalId = window.setInterval(() => {
      this.updateRates()
    }, this.updateInterval)
  }

  
  cleanup(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
  }

  
  formatPriceRange(range: string | undefined, currency: Currency): string {
    if (!range) return ''
    const text = String(range)
    if (/gratis|consultar|n\/a|a confirmar/i.test(text) || !/\d/.test(text)) return text
    const numbers = text.match(/\d[\d.,]*/g)
    if (!numbers || numbers.length === 0) return text
    const convert = (raw: string) => {
      const cop = Number(raw.replace(/[.,]/g, '')) || 0
      if (!cop) return text
      return this.formatAmount(this.convertFromCOP(cop, currency), currency)
    }
    if (currency === 'COP') {
      return text.replace(/\s*COP\s*$/i, '')
    }
    const ALREADY_FOREIGN = /usd|dolar|\$/i.test(text) && !/cop/i.test(text)
    if (ALREADY_FOREIGN) return text
    let i = 0
    const converted = text.replace(/\d[\d.,]*/g, () => convert(numbers[i++] ?? '0'))
    return converted.replace(/COP/gi, currency)
  }

  
  getQuickReference(amountCOP: number): Record<Currency, string> {
    return {
      COP: this.formatAmount(amountCOP, 'COP'),
      USD: this.formatAmount(this.convertFromCOP(amountCOP, 'USD'), 'USD'),
      EUR: this.formatAmount(this.convertFromCOP(amountCOP, 'EUR'), 'EUR')
    }
  }
}

export const currencyService = new CurrencyService()
export default currencyService