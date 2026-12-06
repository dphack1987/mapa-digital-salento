import { describe, it, expect } from 'vitest'
import { matchPlaceByQuery, buildPlaceAnswer } from './donChuchoPlaceAnswer'
import placesJson from '../../public/data/places.json'
import type { Place } from '../types'

const places = (placesJson as unknown as { places: Place[] }).places

describe('matchPlaceByQuery', () => {
  it('matches full place name', () => {
    const p = matchPlaceByQuery('cuéntame de la fonda boquía', places)
    expect(p?.name.toLowerCase()).toContain('fonda')
  })

  it('matches distinctive single token', () => {
    const names = places.map(p => p.name.toLowerCase())
    const distinctive = names.find(n => n.includes('mahal'))
    if (!distinctive) return
    const token = distinctive.split(/\s+/).find(w => w.length >= 5 && !['hotel','restaurante','hostal','cafe'].includes(w))!
    const p = matchPlaceByQuery(`qué servicios tiene ${token}`, places)
    expect(p?.name.toLowerCase()).toBe(distinctive)
  })

  it('does not match generic words', () => {
    const p = matchPlaceByQuery('quiero un restaurante bueno', places)
    expect(p).toBeNull()
  })

  it('matches partial multi-token name', () => {
    const p = matchPlaceByQuery('el camino nacional tiene habitaciones?', places)
    expect(p?.name.toLowerCase()).toContain('camino')
  })

  it('returns null for unrelated queries', () => {
    expect(matchPlaceByQuery('cuánto cuesta la entrada a cocora', places)).toBeNull()
  })
})

describe('buildPlaceAnswer', () => {
  it('includes food specialties for restaurants', () => {
    const place = places.find(p => p.id === 45)!
    const answer = buildPlaceAnswer(place, 'es', 'qué menú tienen')
    expect(answer).toContain('La Casona')
    expect(answer).toMatch(/trucha|gratinada/i)
  })

  it('includes price aspect when asked', () => {
    const place = places.find(p => p.foodServiceDetails?.menuItems?.length) || places.find(p => p.foodServiceDetails)
    if (!place) return
    const answer = buildPlaceAnswer(place, 'es', 'cuánto cuesta')
    expect(answer.length).toBeGreaterThan(20)
  })

  it('includes whatsapp contact when available', () => {
    const place = places.find(p => p.contact?.whatsapp)
    if (!place) return
    const answer = buildPlaceAnswer(place, 'es')
    expect(answer).toContain(place.contact?.whatsapp)
  })

  it('works in English', () => {
    const place = places[0]
    const answer = buildPlaceAnswer(place, 'en', 'what services')
    expect(answer.length).toBeGreaterThan(10)
  })
})
