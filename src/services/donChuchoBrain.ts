import type { Language, Place } from '../types'
import { donChuchoKnowledge, type KnowledgeItem } from './donChuchoKnowledge'
import { extraAnswerFor } from './donChuchoKnowledgeI18n'
import { buildPlaceAnswer, matchPlaceByQuery, placeFollowUpSuggestions } from './donChuchoPlaceAnswer'
import {
  detectKnowledgeIntent,
  detectQueryLanguage,
  detectSmallTalk,
  fallbackReply,
  localizedSuggestions,
  normalizeText,
  smallTalkReply
} from './donChuchoNlu'

export interface DonChuchoContext {
  lastItem?: KnowledgeItem | null
  lastQuery?: string
}

export interface DonChuchoReply {
  text: string
  suggestions: string[]
  relatedPlaceIds: number[]
  category: string | null
  intent: string
  confident: boolean
  source: 'smalltalk' | 'knowledge' | 'context' | 'fallback'
  item: KnowledgeItem | null
}

const FOLLOW_UP_WORDS = new Set([
  'precio', 'precios', 'cuanto', 'cuesta', 'cuestan', 'tarifa', 'valor',
  'horario', 'horarios', 'hora', 'horas', 'abre', 'abren', 'cierra', 'cierran',
  'donde', 'queda', 'ubicado', 'ubicada', 'direccion', 'contacto', 'whatsapp',
  'telefono', 'reservar', 'reserva', 'reservo', 'incluye', 'duracion',
  'detalle', 'detalles', 'info', 'informacion', 'mas', 'price', 'cost',
  'how', 'much', 'schedule', 'open', 'close', 'where', 'address', 'contact', 'book',
  'duration', 'details', 'preis', 'kostet', 'wann', 'offen', 'adresse',
  'prix', 'coute', 'horaire', 'ouvert', 'adresse', 'preco', 'custa',
  'horario', 'aberto', 'endereco', 'prezzo', 'costa', 'orario', 'aperto',
  'indirizzo', '多少钱', '怎么走', '怎么去', '哪里', '在哪里', '多远',
  '几点', '什么时候', '便宜', '贵', '距离'
])

const QUERY_STOPWORDS = new Set([
  'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'de', 'del', 'al',
  'que', 'y', 'o', 'en', 'por', 'para', 'con', 'sin', 'mi', 'me', 'te', 'se',
  'su', 'sus', 'es', 'esta', 'estan', 'son', 'hay', 'como', 'cuanto', 'cuanta',
  'cuantos', 'cuantas', 'the', 'a', 'an', 'of', 'to', 'in', 'on', 'at', 'is',
  'are', 'do', 'does', 'i', 'my', 'we', 'you', 'it', 'for', 'with', 'what',
  'where', 'how', 'much', 'can', 'want', 'would', 'like', 'please', 'por',
  'favor'
])

function pickAnswer(item: KnowledgeItem, language: Language): string {
  return item.answer[language] || extraAnswerFor(item, language) || item.answer.en || item.answer.es
}

function isContextFollowUp(query: string): boolean {
  const norm = normalizeText(query)
  if (!norm) return false
  const tokens = norm.split(' ')
  if (tokens.length <= 2) return true
  return tokens.length <= 5 && tokens.some(token => FOLLOW_UP_WORDS.has(token))
}

function isBareFollowUpQuery(query: string): boolean {
  const tokens = normalizeText(query).split(' ').filter(t => t && !QUERY_STOPWORDS.has(t))
  if (!tokens.length) return false
  const extra = new Set(['mas', 'otro', 'otra', 'siguiente', 'continua', 'more', 'another', 'next', 'plus'])
  return tokens.every(token => FOLLOW_UP_WORDS.has(token) || extra.has(token))
}

function isStrongContextFollowUp(query: string): boolean {
  const norm = normalizeText(query)
  if (!norm) return false
  const contentTokens = norm.split(' ').filter(token => !QUERY_STOPWORDS.has(token))
  if (contentTokens.length === 0 || contentTokens.length > 3) return false
  return contentTokens.every(token => FOLLOW_UP_WORDS.has(token))
}

function extractContextualAnswer(item: KnowledgeItem, query: string, language: Language): string {
  const answer = pickAnswer(item, language)
  const norm = normalizeText(query)
  const sentences = answer
    .split(/(?<=[.!?])\s+|\n+/)
    .map(sentence => sentence.trim())
    .filter(Boolean)

  const pick = (patterns: RegExp[]): string[] =>
    sentences.filter(sentence => patterns.some(pattern => pattern.test(sentence)))

  let selected: string[] = []
  let askedAspect = false

  if (/(precio|cuanto|cuesta|cuestan|tarifa|valor|cost|price|preis|prix|preco|prezzo)/.test(norm)) {
    askedAspect = true
    selected = pick([/\$|cop|precio|tarifa|entrada|cuesta|cost|price|preis|prix|preco|prezzo/i])
  } else if (/(horario|hora|abre|cierra|open|schedule|offen|horaire|ouvert|orario|aperto)/.test(norm)) {
    askedAspect = true
    selected = pick([/horario|abre|cierra|am|pm|hora|open|close|schedule|offen|horaire|ouvert|orario|aperto/i])
  } else if (/(donde|queda|ubicad|direccion|where|address|wo|adresse|onde|endereco|dove|indirizzo)/.test(norm)) {
    askedAspect = true
    selected = pick([/queda|ubicad|direccion|km|calle|vereda|centro|address|located|adresse|endereco|indirizzo/i])
  } else if (/(contacto|whatsapp|telefono|reservar|reserva|book|contact)/.test(norm)) {
    askedAspect = true
    selected = pick([/whatsapp|telefono|reserva|contacto|book|contact|reserv/i])
  } else if (/(duracion|cuanto dura|how long|duration|duree|duracao|durata)/.test(norm)) {
    askedAspect = true
    selected = pick([/min|hora|dura|duration|hours|duree|duracao|durata/i])
  }

  if (selected.length === 0) {
    // Se pidió un aspecto concreto (precio, horario...) pero el tema no lo
    // menciona: decirlo en vez de soltar frases que no responden la pregunta.
    if (askedAspect) return ''
    // Follow-up genérico ("más", "y qué más", "otro"): continuar la respuesta
    // con las oraciones restantes. Si ya se agotaron, devolver '' para que el
    // llamador cierre con gracia en vez de repetir las primeras frases.
    const rest = sentences.slice(2)
    if (rest.length > 0) return rest.slice(0, 2).join(' ').trim()
    return ''
  }
  return selected.slice(0, 2).join(' ').trim()
}

// Etiqueta corta del tema para que los follow-ups digan de qué hablan
// ("Sobre el Valle del Cocora: ...") y no queden huérfanos.
function topicLabel(item: KnowledgeItem): string {
  const keyword = (item.keywords || []).find(k => k && k.length > 3 && !FOLLOW_UP_WORDS.has(k))
  return keyword ? keyword.replace(/\b\w/g, c => c.toUpperCase()) : item.category
}

const ASPECT_QUERY_RE = /(precio|cuanto|cuesta|cuestan|tarifa|valor|cost|price|preis|prix|preco|prezzo|horario|hora|abre|cierra|open|schedule|offen|horaire|ouvert|orario|aperto|donde|queda|ubicad|direccion|where|address|wo|adresse|onde|endereco|dove|indirizzo|contacto|whatsapp|telefono|reservar|reserva|book|contact|duracion|how long|duration|duree|duracao|durata)/

function asksSpecificAspect(query: string): boolean {
  return ASPECT_QUERY_RE.test(normalizeText(query))
}

export function answerDonChucho(
  query: string,
  language: Language,
  context: DonChuchoContext = {},
  places: Place[] = []
): DonChuchoReply {
  const cleaned = query.trim()
  if (!cleaned) {
    return {
      text: fallbackReply(language),
      suggestions: localizedSuggestions('general', language),
      relatedPlaceIds: [],
      category: 'general',
      intent: 'fallback',
      confident: false,
      source: 'fallback',
      item: null
    }
  }

  const replyLanguage = detectQueryLanguage(cleaned) || language
  const smallTalk = detectSmallTalk(cleaned)
  if (smallTalk) {
    return {
      text: smallTalkReply(smallTalk, replyLanguage),
      suggestions: localizedSuggestions('general', replyLanguage),
      relatedPlaceIds: [],
      category: 'general',
      intent: smallTalk,
      confident: true,
      source: 'smalltalk',
      item: null
    }
  }

  const contextReply = (item: KnowledgeItem): DonChuchoReply => {
    const extracted = extractContextualAnswer(item, cleaned, replyLanguage)
    const topic = topicLabel(item)
    const prefixes: Partial<Record<Language, string>> = {
      es: `Sobre ${topic}:`, en: `About ${topic}:`, de: `Zu ${topic}:`,
      fr: `À propos de ${topic} :`, pt: `Sobre ${topic}:`, it: `Su ${topic}:`,
      zh: `关于${topic}：`, ru: `Про ${topic}:`, ja: `${topic}について：`, ko: `${topic}에 대해:`, th: `เกี่ยวกับ ${topic}:`, vi: `Về ${topic}:`, id: `Tentang ${topic}:`, ms: `Tentang ${topic}:`
    }
    const prefix = prefixes[replyLanguage] || prefixes.en!
    const noData: Partial<Record<Language, string>> = {
      es: `No tengo ese dato puntual sobre ${topic}, pero esto es lo que sé:`,
      en: `I don't have that specific detail on ${topic}, but here's what I know:`,
      de: `Dazu habe ich kein genaues Detail zu ${topic}, aber hier ist, was ich weiß:`,
      fr: `Je n'ai pas ce détail précis sur ${topic}, mais voici ce que je sais :`,
      pt: `Não tenho esse dado exato sobre ${topic}, mas eis o que sei:`,
      it: `Non ho quel dato preciso su ${topic}, ma ecco cosa so:`,
      zh: `关于${topic}我没有这个具体数据，但我知道的是：`, ru: `У меня нет точных данных о ${topic}, но вот что я знаю:`, ja: `${topic}について正確な情報はありませんが、わかっていることはこちらです：`, ko: `${topic}에 대한 정확한 정보는 없지만, 제가 아는 것은 이렇습니다:`, th: `ฉันไม่มีข้อมูลเฉพาะเรื่อง ${topic} แต่มีสิ่งนี้ที่ฉันรู้:`, vi: `Tôi không có thông tin cụ thể về ${topic}, nhưng đây là những gì tôi biết:`, id: `Saya tidak punya detail spesifik tentang ${topic}, tapi ini yang saya tahu:`, ms: `Saya tiada butiran khusus tentang ${topic}, tetapi ini yang saya tahu:`
    }
    const done: Partial<Record<Language, string>> = {
      es: `Con eso te doy lo esencial de ${topic}. Si quieres profundizar en algo o pasamos a otro tema, dime.`,
      en: `That's the essentials on ${topic}. Tell me if you want to dig deeper or move to another topic.`,
      de: `Das ist das Wesentliche zu ${topic}. Sagen Sie mir, wenn Sie mehr erfahren oder das Thema wechseln wollen.`,
      fr: `Voilà l'essentiel sur ${topic}. Dites-moi si vous voulez approfondir ou changer de sujet.`,
      pt: `Isso é o essencial sobre ${topic}. Me diga se quer aprofundar ou mudar de assunto.`,
      it: `Ecco l'essenziale su ${topic}. Dimmi se vuoi approfondire o cambiare argomento.`,
      zh: `以上是关于${topic}的要点。想深入了解或换个话题，告诉我。`, ru: `Это главное о ${topic}. Скажите, если хотите углубиться или сменить тему.`, ja: `${topic}の要点は以上です。詳しく知りたい場合や別の話題に変えたい場合は教えてください。`, ko: `${topic}에 대한 핵심은 이것입니다. 더 깊이 알고 싶거나 다른 주제로 넘어가고 싶으면 말해 주세요.`, th: `นี่คือสาระสำคัญเกี่ยวกับ ${topic} หากต้องการรายละเอียดเพิ่มเติมหรือเปลี่ยนหัวข้อ บอกได้เลย`, vi: `Đó là những điều cốt yếu về ${topic}. Cho tôi biết nếu bạn muốn tìm hiểu sâu hơn hoặc chuyển chủ đề.`, id: `Itu inti tentang ${topic}. Beri tahu saya jika ingin lebih dalam atau ganti topik.`, ms: `Itu inti tentang ${topic}. Beritahu saya jika ingin lebih mendalam atau tukar topik.`
    }
    const text = extracted
      ? `${prefix} ${extracted}`
      : asksSpecificAspect(cleaned)
        ? `${noData[replyLanguage] || noData.en!} ${pickAnswer(item, replyLanguage)}`
        : (done[replyLanguage] || done.en!)
    return {
      text,
      suggestions: donChuchoKnowledge.getFollowUpSuggestions(item.keywords[0], replyLanguage),
      relatedPlaceIds: item.relatedPlaces || [],
      category: item.category,
      intent: 'followup',
      confident: true,
      source: 'context',
      item
    }
  }

  if (context.lastItem && isStrongContextFollowUp(cleaned)) {
    return contextReply(context.lastItem)
  }

  // "precio", "cuánto cuesta", "dónde" sin tema previo: pedir aclaración
  // en vez de inventar una respuesta sobre un tema aleatorio.
  if (!context.lastItem && isBareFollowUpQuery(cleaned)) {
    return {
      text: replyLanguage === 'es'
        ? '¿Precio, horario o dirección de qué? Dime el tema — Cocora, un restaurante, un tour, un hotel — y te doy el dato exacto.'
        : replyLanguage === 'zh'
          ? '想问什么的价格、时间或地址？告诉我主题——科科拉谷、餐厅、旅游或酒店——我给你准确答案。'
          : 'Price, hours or address of what? Tell me the topic — Cocora, a restaurant, a tour, a hotel — and I\'ll give you the exact detail.',
      suggestions: localizedSuggestions('general', replyLanguage),
      relatedPlaceIds: [],
      category: 'general',
      intent: 'clarify',
      confident: false,
      source: 'fallback',
      item: null
    }
  }

  // Si la consulta nombra un lugar concreto, responder con sus datos reales
  // (productos, servicios, tarifas, contacto) antes de la base temática.
  if (places.length) {
    const matchedPlace = matchPlaceByQuery(cleaned, places)
    if (matchedPlace) {
      return {
        text: buildPlaceAnswer(matchedPlace, replyLanguage, cleaned),
        suggestions: placeFollowUpSuggestions(replyLanguage, matchedPlace.name),
        relatedPlaceIds: [matchedPlace.id],
        category: matchedPlace.type || 'place',
        intent: 'place',
        confident: true,
        source: 'knowledge',
        item: null
      }
    }
  }

  const results = donChuchoKnowledge.searchWithScore(cleaned, replyLanguage)
  const top = results[0]
  const second = results[1]
  const margin = top && second ? top.score - second.score : Number.POSITIVE_INFINITY
  const sameCategory = top && second ? top.item.category === second.item.category : false
  const confident = Boolean(top) && top.score >= 8 && (margin >= 2 || sameCategory || top.score >= 30)

  if (confident && top) {
    const item = top.item
    return {
      text: pickAnswer(item, replyLanguage),
      suggestions: donChuchoKnowledge.getFollowUpSuggestions(cleaned, replyLanguage),
      relatedPlaceIds: item.relatedPlaces || [],
      category: item.category,
      intent: detectKnowledgeIntent(cleaned) || item.category,
      confident: true,
      source: 'knowledge',
      item
    }
  }

  if (context.lastItem && isContextFollowUp(cleaned)) {
    return contextReply(context.lastItem)
  }

  if (top && top.score >= 6) {
    const item = top.item
    return {
      text: pickAnswer(item, replyLanguage),
      suggestions: donChuchoKnowledge.getFollowUpSuggestions(cleaned, replyLanguage),
      relatedPlaceIds: item.relatedPlaces || [],
      category: item.category,
      intent: detectKnowledgeIntent(cleaned) || item.category,
      confident: false,
      source: 'knowledge',
      item
    }
  }

  return {
    text: fallbackReply(replyLanguage),
    suggestions: localizedSuggestions('general', replyLanguage),
    relatedPlaceIds: [],
    category: 'general',
    intent: 'fallback',
    confident: false,
    source: 'fallback',
    item: null
  }
}
