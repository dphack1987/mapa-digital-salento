import type { KnowledgeItem } from './donChuchoKnowledge'

export type LearnedEntry = { target: string; hits: number }

const STORAGE_KEY = 'salento_chucho_vocab'
const MAX_ENTRIES = 400
const MIN_HITS = 3

const STOPWORDS = new Set([
  'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'de', 'del', 'al',
  'que', 'y', 'o', 'en', 'por', 'para', 'con', 'sin', 'mi', 'me', 'te', 'se',
  'su', 'sus', 'es', 'esta', 'estan', 'son', 'hay', 'como', 'donde', 'cuando',
  'cuanto', 'quien', 'cual', 'muy', 'mas', 'pero', 'porque', 'desde', 'hasta',
  'entre', 'sobre', 'tambien', 'aqui', 'alli', 'the', 'and', 'or', 'in', 'on',
  'at', 'is', 'are', 'do', 'does', 'i', 'my', 'we', 'you', 'it', 'to', 'of',
  'for', 'with', 'can', 'how', 'what', 'where', 'when', 'much', 'there', 'this',
  'that', 'una', 'uno', 'del', 'les', 'des', 'du', 'et', 'est', 'und', 'der',
  'die', 'das', 'und', 'ist', 'wo', 'was', 'wie'
])

const normalize = (s: string): string =>
  String(s || '').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim()

const hasStorage = (): boolean => {
  try { return typeof localStorage !== 'undefined' } catch { return false }
}

function read(): Record<string, LearnedEntry> {
  if (!hasStorage()) return {}
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch { return {} }
}

function write(dict: Record<string, LearnedEntry>): void {
  if (!hasStorage()) return
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(dict)) } catch { }
}

export function getLearnedVocab(): Record<string, LearnedEntry> {
  return read()
}

export function resetLearnedVocab(): void {
  if (!hasStorage()) return
  try { localStorage.removeItem(STORAGE_KEY) } catch { }
}

export function learnedExpansions(token: string): string | undefined {
  const entry = read()[normalize(token)]
  return entry && entry.hits >= MIN_HITS ? entry.target : undefined
}

export function learnFromInteraction(query: string, item: Pick<KnowledgeItem, 'keywords'> | null | undefined): void {
  if (!item || !item.keywords || !item.keywords.length) return
  const primary = normalize(item.keywords[0])
  if (!primary) return
  const itemKeywords = new Set(item.keywords.map((k) => normalize(k)))
  const tokens = normalize(query).split(' ').filter((t) => t.length >= 3 && !/\d/.test(t) && !STOPWORDS.has(t))
  if (!tokens.length) return
  const dict = read()
  let dirty = false
  for (const token of tokens) {
    if (itemKeywords.has(token)) continue
    const cur = dict[token]
    if (!cur) { dict[token] = { target: primary, hits: 1 }; dirty = true }
    else if (cur.target === primary && cur.hits < MIN_HITS) { cur.hits++; dirty = true }
  }
  if (!dirty) return
  const entries = Object.entries(dict)
  if (entries.length > MAX_ENTRIES) {
    entries.sort((a, b) => b[1].hits - a[1].hits)
    write(Object.fromEntries(entries.slice(0, MAX_ENTRIES)))
  } else write(dict)
}
