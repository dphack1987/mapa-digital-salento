


export interface VisitorAttribution {
  source: string
  medium: string
  campaign: string
  content: string

  tracked: boolean
}

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'] as const

export function getVisitorAttribution(search?: string): VisitorAttribution {
  const params = new URLSearchParams(search ?? (typeof window !== 'undefined' ? window.location.search : ''))
  const get = (k: string) => (params.get(k) || '').trim()


  const source = get('utm_source') || get('origen') || get('src') || (params.get('qr') ? 'qr' : '')
  const medium = get('utm_medium') || get('medio') || (params.get('qr') ? 'qr' : '')
  const campaign = get('utm_campaign') || get('campana') || 'campo_2026'
  const content = get('utm_content') || get('punto') || get('qr') || ''

  const tracked = Boolean(source || medium || params.get('qr'))
  return { source, medium, campaign, content, tracked }
}


export function trackedUrl(point: string, base = 'https://www.salentoalamano.com/'): string {
  const slug = point.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '')
  const u = new URL(base)
  u.searchParams.set('utm_source', 'pendon')
  u.searchParams.set('utm_medium', 'qr')
  u.searchParams.set('utm_campaign', 'campo_2026')
  u.searchParams.set('utm_content', slug)
  return u.toString()
}
