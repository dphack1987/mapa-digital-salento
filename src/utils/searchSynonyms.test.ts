import { describe, expect, it } from 'vitest'
import { searchQueryWords, searchWordMatches } from './searchSynonyms'

const text = (value: string) =>
  value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

describe('searchSynonyms', () => {
  it('matches intent synonyms in Spanish', () => {
    expect(searchWordMatches('comer', text('Restaurante La Trucha'))).toBe(true)
    expect(searchWordMatches('dormir', text('Alojamientos en Salento'))).toBe(true)
    expect(searchWordMatches('llegar', text('Servicios de transporte'))).toBe(true)
    expect(searchWordMatches('noche', text('Bar La Ruana'))).toBe(true)
  })

  it('matches multilingual intent words', () => {
    expect(searchWordMatches('waterfall', text('Cascada Santa Rita'))).toBe(true)
    expect(searchWordMatches('schlafen', text('Hotel El Ocaso'))).toBe(true)
    expect(searchWordMatches('eat', text('Restaurante'))).toBe(true)
    expect(searchWordMatches('horse', text('Cabalgata'))).toBe(true)
  })

  it('matches plurals and stems', () => {
    expect(searchWordMatches('restaurantes', text('Restaurante bar'))).toBe(true)
    expect(searchWordMatches('cafes', text('Café de origen'))).toBe(true)
  })

  it('does not match unrelated words', () => {
    expect(searchWordMatches('xyz', text('Restaurante La Trucha'))).toBe(false)
  })

  it('filters stopwords from the query', () => {
    expect(searchQueryWords('comer en la plaza')).toEqual(['comer', 'plaza'])
    expect(searchQueryWords('where to eat')).toEqual(['where', 'eat'])
  })

  it('keeps stopwords when the query only has stopwords', () => {
    expect(searchQueryWords('de la')).toEqual(['de', 'la'])
  })
})
