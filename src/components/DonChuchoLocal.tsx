import { useState, useEffect, useRef } from 'react'
import {
  Compass,
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Share2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { Language, Place } from '../types'
import { useTravelContext, getContextualMessage } from '../hooks/useTravelContext'
import { GenerativeUI, detectIntent, UserIntent } from './GenerativeUI'
import { VoiceInput, useSpeechSynthesis, SPEECH_LOCALES } from './VoiceInput'
import { useDetailLevel, adaptDetail } from './LODControl'
import { generateAgenticResponse, executeAction, AgentAction } from '../services/agenticDonChucho'
import { isChristmasSeason } from '../utils/season'
import { buildPlaceAnswer, matchPlaceByQuery, placeFollowUpSuggestions } from '../services/donChuchoPlaceAnswer'

// donChuchoKnowledge (161 KB) se carga bajo demanda al abrir el chat.
let _donChuchoKnowledge: any = null
let _donChuchoKnowledgePromise: Promise<any> | null = null
const loadDonChuchoKnowledge = () => {
  if (!_donChuchoKnowledgePromise) {
    _donChuchoKnowledgePromise = import('../services/donChuchoKnowledge')
      .then(m => { _donChuchoKnowledge = m.default; return m.default })
  }
  return _donChuchoKnowledgePromise
}

function formatTemp(celsius: number): string {
  return `${Math.round(celsius)}°C`
}

export default function DonChucho({ language, t, places, weather, todayEvents, open: openProp, onOpenChange, onOpenEnhanced }: { language: Language; t: (key: string, fallback?: string) => string; places: Place[]; weather: any; todayEvents: any[]; open?: boolean; onOpenChange?: (open: boolean) => void; onOpenEnhanced?: () => void }) {
  const [openInternal, setOpenInternal] = useState(false)
  const open = openProp ?? openInternal
  const setOpen = (value: boolean) => {
    if (onOpenChange) onOpenChange(value)
    setOpenInternal(value)
  }
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState(isChristmasSeason()
    ? t('donChucho.welcomeChristmas', '¡Felices fiestas! Soy Don Chucho, arriero quindiano y tu guía local en Salento. En diciembre el pueblo brilla: posadas, mercados navideños, buñuelos y el Valle de Cocora. ¿Qué plan navideño armamos?')
    : t('donChucho.welcome', '¡Hola! Soy Don Chucho, arriero quindiano y tu guía local especializado en Salento. Puedo orientarte sobre el Valle de Cocora, los caminos, el café, la cultura y lo práctico para tu visita. ¿Qué quieres descubrir?'))
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [showGreeting, setShowGreeting] = useState(true)
  const [relatedPlace, setRelatedPlace] = useState<Place | null>(null)
  const [conversationHistory, setConversationHistory] = useState<Array<{role: 'user' | 'assistant', text: string}>>([])
  const [isTyping, setIsTyping] = useState(false)
  const [showQuickActions, setShowQuickActions] = useState(true)
  const [currentIntent, setCurrentIntent] = useState<UserIntent>('general-info')
  const [pendingActions, setPendingActions] = useState<AgentAction[]>([])
  const isEnglish = language === 'en' || language === 'en-gb'
  const kbLang: Language = language
  
  // Nuevos hooks para UX avanzado
  const travelContext = useTravelContext()
  const { speak, stop: stopSpeaking, isSpeaking } = useSpeechSynthesis()
  const [detailLevel] = useDetailLevel()
  const [showGenerativeUI, setShowGenerativeUI] = useState(false)
  const [speechOn, setSpeechOn] = useState(true)
  const messagesRef = useRef<HTMLDivElement | null>(null)

  const quickActionsLabels: Record<string, { label: string; emoji: string; category: string }[]> = {
    es: [
      { label: 'Gastronomía', emoji: '🍽️', category: 'gastronomia' },
      { label: 'Historia', emoji: '📜', category: 'historia' },
      { label: 'Municipios', emoji: '🏘️', category: 'municipios' },
      { label: 'Experiencias', emoji: '🌄', category: 'experiencias' },
      { label: 'Consejos', emoji: '💡', category: 'consejos' },
      { label: 'Festivales', emoji: '🎉', category: 'festivales' }
    ],
    en: [
      { label: 'Gastronomy', emoji: '🍽️', category: 'gastronomia' },
      { label: 'History', emoji: '📜', category: 'historia' },
      { label: 'Municipalities', emoji: '🏘️', category: 'municipios' },
      { label: 'Experiences', emoji: '🌄', category: 'experiencias' },
      { label: 'Practical Tips', emoji: '💡', category: 'consejos' },
      { label: 'Festivals', emoji: '🎉', category: 'festivales' }
    ],
    de: [
      { label: 'Gastronomie', emoji: '🍽️', category: 'gastronomia' },
      { label: 'Geschichte', emoji: '📜', category: 'historia' },
      { label: 'Gemeinden', emoji: '🏘️', category: 'municipios' },
      { label: 'Erlebnisse', emoji: '🌄', category: 'experiencias' },
      { label: 'Tipps', emoji: '💡', category: 'consejos' },
      { label: 'Festivals', emoji: '🎉', category: 'festivales' }
    ],
    fr: [
      { label: 'Gastronomie', emoji: '🍽️', category: 'gastronomia' },
      { label: 'Histoire', emoji: '📜', category: 'historia' },
      { label: 'Communes', emoji: '🏘️', category: 'municipios' },
      { label: 'Expériences', emoji: '🌄', category: 'experiencias' },
      { label: 'Conseils', emoji: '💡', category: 'consejos' },
      { label: 'Festivals', emoji: '🎉', category: 'festivales' }
    ],
    pt: [
      { label: 'Gastronomia', emoji: '🍽️', category: 'gastronomia' },
      { label: 'História', emoji: '📜', category: 'historia' },
      { label: 'Municípios', emoji: '🏘️', category: 'municipios' },
      { label: 'Experiências', emoji: '🌄', category: 'experiencias' },
      { label: 'Dicas', emoji: '💡', category: 'consejos' },
      { label: 'Festivais', emoji: '🎉', category: 'festivales' }
    ],
    it: [
      { label: 'Gastronomia', emoji: '🍽️', category: 'gastronomia' },
      { label: 'Storia', emoji: '📜', category: 'historia' },
      { label: 'Comuni', emoji: '🏘️', category: 'municipios' },
      { label: 'Esperienze', emoji: '🌄', category: 'experiencias' },
      { label: 'Consigli', emoji: '💡', category: 'consejos' },
      { label: 'Festival', emoji: '🎉', category: 'festivales' }
    ],
    ja: [
      { label: 'グルメ', emoji: '🍽️', category: 'gastronomia' },
      { label: '歴史', emoji: '📜', category: 'historia' },
      { label: '町々', emoji: '🏘️', category: 'municipios' },
      { label: '体験', emoji: '🌄', category: 'experiencias' },
      { label: '旅のヒント', emoji: '💡', category: 'consejos' },
      { label: '祭り', emoji: '🎉', category: 'festivales' }
    ],
    ko: [
      { label: '미식', emoji: '🍽️', category: 'gastronomia' },
      { label: '역사', emoji: '📜', category: 'historia' },
      { label: '마을', emoji: '🏘️', category: 'municipios' },
      { label: '체험', emoji: '🌄', category: 'experiencias' },
      { label: '여행 팁', emoji: '💡', category: 'consejos' },
      { label: '축제', emoji: '🎉', category: 'festivales' }
    ],
    ar: [
      { label: 'المأكولات', emoji: '🍽️', category: 'gastronomia' },
      { label: 'التاريخ', emoji: '📜', category: 'historia' },
      { label: 'البلديات', emoji: '🏘️', category: 'municipios' },
      { label: 'التجارب', emoji: '🌄', category: 'experiencias' },
      { label: 'نصائح السفر', emoji: '💡', category: 'consejos' },
      { label: 'المهرجانات', emoji: '🎉', category: 'festivales' }
    ],
    th: [
      { label: 'อาหาร', emoji: '🍽️', category: 'gastronomia' },
      { label: 'ประวัติศาสตร์', emoji: '📜', category: 'historia' },
      { label: 'เมืองต่าง ๆ', emoji: '🏘️', category: 'municipios' },
      { label: 'ประสบการณ์', emoji: '🌄', category: 'experiencias' },
      { label: 'เคล็ดลับการเดินทาง', emoji: '💡', category: 'consejos' },
      { label: 'เทศกาล', emoji: '🎉', category: 'festivales' }
    ],
    vi: [
      { label: 'Ẩm thực', emoji: '🍽️', category: 'gastronomia' },
      { label: 'Lịch sử', emoji: '📜', category: 'historia' },
      { label: 'Các thị trấn', emoji: '🏘️', category: 'municipios' },
      { label: 'Trải nghiệm', emoji: '🌄', category: 'experiencias' },
      { label: 'Mẹo du lịch', emoji: '💡', category: 'consejos' },
      { label: 'Lễ hội', emoji: '🎉', category: 'festivales' }
    ],
    id: [
      { label: 'Kuliner', emoji: '🍽️', category: 'gastronomia' },
      { label: 'Sejarah', emoji: '📜', category: 'historia' },
      { label: 'Kota-kota', emoji: '🏘️', category: 'municipios' },
      { label: 'Pengalaman', emoji: '🌄', category: 'experiencias' },
      { label: 'Tips perjalanan', emoji: '💡', category: 'consejos' },
      { label: 'Festival', emoji: '🎉', category: 'festivales' }
    ],
    ms: [
      { label: 'Masakan', emoji: '🍽️', category: 'gastronomia' },
      { label: 'Sejarah', emoji: '📜', category: 'historia' },
      { label: 'Bandar-bandar', emoji: '🏘️', category: 'municipios' },
      { label: 'Pengalaman', emoji: '🌄', category: 'experiencias' },
      { label: 'Tip perjalanan', emoji: '💡', category: 'consejos' },
      { label: 'Festival', emoji: '🎉', category: 'festivales' }
    ]
  }
  const quickActions = quickActionsLabels[language] || quickActionsLabels.es

  useEffect(() => {
    if (weather && todayEvents.length > 0) {
      const contextualGreeting = getContextualMessage(travelContext)
      setAnswer(contextualGreeting)
    }
  }, [weather, todayEvents, isEnglish, travelContext])

  // Lectura en voz alta de la última respuesta del asistente (texto → voz).
  // Se controla con `speechOn` y respeta el idioma activo de la interfaz.
  // El ref evita repetir la lectura cuando cambian dependencias no ligadas
  // al contenido (p. ej. cuando el navegador termina de cargar las voces).
  const spokenCountRef = useRef(0)
  useEffect(() => {
    if (!speechOn) return
    if (conversationHistory.length <= spokenCountRef.current) return
    const last = conversationHistory[conversationHistory.length - 1]
    spokenCountRef.current = conversationHistory.length
    if (last && last.role === 'assistant' && last.text.trim()) {
      speak(last.text, SPEECH_LOCALES[language])
    }
  }, [conversationHistory, speechOn, language, speak])

  function decorateDonChuchoReply(text: string, baseReply: string): string {
    const query = text.toLowerCase()
    const reply = baseReply.trim()
    if (!reply) return reply

    const naturalOpeners = ['Pues mira,', 'Ay, hermano,', 'Mira nomás,', 'Eso sí te lo digo,', 'Con toda sinceridad,', 'Pues sí,', 'Aja, y aquí va la verdad,']
    const closers = ['¿Te armo la ruta del día?', '¿Quieres que te diga qué te conviene más?', 'Si quieres, te lo dejo más sencillo.', '¿Te ayudo a elegir entre varias opciones?']
    const localizedOpeners: Record<Language, string[]> = {
      es: naturalOpeners,
      en: ['Of course,', 'Here in Salento,', 'Let me help you with that,'],
      fr: ['Bien sûr,', 'À Salento,', 'Je peux vous aider,'],
      de: ['Gern,', 'Hier in Salento,', 'Ich helfe dir gern,'],
      pt: ['Claro,', 'Aqui em Salento,', 'Posso te ajudar,'],
      it: ['Certo,', 'A Salento,', 'Posso aiutarti,'],
      zh: ['当然可以，', '在萨伦托，', '我来为你介绍，'],
      ja: ['はい、', 'サレントでは、', 'お手伝いします、'],
      ko: ['물론이죠,', '살렌토에서는,', '도와드릴게요,'],
      th: ['ได้เลยครับ,', 'ที่ซาเลนโต,', 'ผมช่วยได้ครับ,'],
      vi: ['Tất nhiên,', 'Ở Salento,', 'Tôi có thể giúp bạn,'],
      id: ['Tentu,', 'Di Salento,', 'Saya bisa membantu,'],
      ms: ['Sudah tentu,', 'Di Salento,', 'Saya boleh membantu,'],
      'en-gb': ['Of course,', 'Here in Salento,', 'Let me help you with that,'],
      ar: ['بالطبع،', 'هنا في سالينتو،', 'يمكنني مساعدتك،']
    }
    const localizedClosers: Record<Language, string[]> = {
      es: closers,
      en: ['Would you like help planning your day?', 'Would you like a few options?', 'Can I help with anything else?'],
      fr: ['Souhaitez-vous préparer votre journée ?', 'Voulez-vous quelques options ?', 'Puis-je vous aider autrement ?'],
      de: ['Möchtest du deinen Tag planen?', 'Möchtest du ein paar Optionen?', 'Kann ich dir noch weiterhelfen?'],
      pt: ['Quer planejar seu dia?', 'Quer ver algumas opções?', 'Posso ajudar em mais alguma coisa?'],
      it: ['Vuoi organizzare la tua giornata?', 'Vuoi vedere alcune opzioni?', 'Posso aiutarti con altro?'],
      zh: ['需要我帮你规划一天吗？', '想看看几个选择吗？', '还需要了解其他信息吗？'],
      ja: ['一日のプランをお手伝いしましょうか？', 'いくつか選択肢を見てみますか？', '他に何かお手伝いしましょうか？'],
      ko: ['하루 일정을 도와드릴까요?', '몇 가지 옵션을 볼까요?', '더 도와드릴 게 있을까요?'],
      th: ['ให้ผมช่วยวางแผนวันของคุณไหม?', 'อยากดูตัวเลือกสักสองสามอย่างไหม?', 'มีอะไรให้ช่วยเพิ่มไหม?'],
      vi: ['Bạn có muốn tôi giúp lên kế hoạch cho ngày của bạn không?', 'Bạn có muốn xem vài lựa chọn không?', 'Tôi có thể giúp gì thêm không?'],
      id: ['Ingin saya bantu merencanakan hari Anda?', 'Ingin melihat beberapa pilihan?', 'Ada lagi yang bisa saya bantu?'],
      ms: ['Mahu saya bantu merancang hari anda?', 'Mahu lihat beberapa pilihan?', 'Ada lagi yang boleh saya bantu?'],
      'en-gb': ['Would you like help planning your day?', 'Would you like a few options?', 'Can I help with anything else?'],
      ar: ['هل تريد مساعدة في تخطيط يومك؟', 'هل تريد رؤية بعض الخيارات؟', 'هل أساعدك في شيء آخر؟']
    }
    const openers = localizedOpeners[language]
    const localizedCloserOptions = localizedClosers[language]
    const opener = openers[Math.floor(Math.random() * openers.length)]
    const closer = localizedCloserOptions[Math.floor(Math.random() * localizedCloserOptions.length)]
    const recomendacion = query.includes('recomi') || query.includes('suger') || query.includes('conviene')
    const plan = query.includes('plan') || query.includes('qué hacer') || query.includes('ruta')
    const busquedaLugar = /hotel|restaurante|mirador|cascada|finca|cabalgata|moto|boquía|salento/.test(query)

    if (recomendacion) return `${opener} ${reply} ${closer}`
    if (plan) return `${opener} ${reply} ${closer}`
    if (busquedaLugar) return `${opener} ${reply} ${closer}`
    return `${reply} ${closer}`
  }

  function buildNaturalSuggestions(text: string, isDefensive: boolean): string[] {
    const query = text.toLowerCase()
    if (isDefensive) {
      return [t('donChucho.sugSafeRoute', '¿Te ayudo con la ruta segura?'), t('donChucho.sugHotelOptions', '¿Quieres ver opciones de hoteles?'), t('donChucho.sugRelaxed', '¿Prefieres plan tranquilo?')]
    }
    const spanishSuggestions = {
      hotel: ['¿Te sirve algo más cerca del centro?', '¿Quieres opción con desayuno?', '¿Prefieres algo más tranquilo?'],
      comida: ['¿Te gusta trucha o cocina local?', '¿Quieres algo para almuerzo?', '¿Te conviene algo tipo típico?'],
      mirador: ['¿Te interesa ir al atardecer?', '¿Te lo combino con Cocora?', '¿Quieres ruta corta o más caminata?'],
      cascada: ['¿Quieres la ruta más fácil?', '¿Te interesa ir desde Boquía?', '¿Te sirve algo para ir temprano?'],
      finca: ['¿Te interesa el tour del café?', '¿Quieres reserva o sugerencia?', '¿Te sirve algo más educativo?'],
      default: ['¿Te ayudo con la ruta?', '¿Quieres plan del día?', '¿Quieres algo más tranquilo?']
    }
    const englishSuggestions = {
      hotel: ['Need something closer to town?', 'Would you like breakfast included?', 'Prefer a quieter stay?'],
      food: ['Do you want trout or local dishes?', 'Planning lunch?', 'Interested in something traditional?'],
      viewpoint: ['Do you want sunset?', 'Shall I combine it with Cocora?', 'Short route or a longer walk?'],
      waterfall: ['Want the easiest trail?', 'Do you want a Boquía route?', 'Would you like an early departure?'],
      farm: ['Interested in a coffee tour?', 'Need a reservation tip?', 'Want something more educational?'],
      default: ['Need help with the route?', 'Want a day plan?', 'Prefer a quieter option?']
    }
    if (isEnglish) {
      if (query.includes('hotel') || query.includes('stay')) return englishSuggestions.hotel
      if (query.includes('eat') || query.includes('restaurant') || query.includes('trout')) return englishSuggestions.food
      if (query.includes('mirador') || query.includes('photo') || query.includes('view')) return englishSuggestions.viewpoint
      if (query.includes('waterfall') || query.includes('trail') || query.includes('boquia')) return englishSuggestions.waterfall
      if (query.includes('farm') || query.includes('coffee')) return englishSuggestions.farm
      return englishSuggestions.default
    }
    if (query.includes('hotel') || query.includes('hospedaje')) return spanishSuggestions.hotel
    if (query.includes('comer') || query.includes('restaurante') || query.includes('trucha')) return spanishSuggestions.comida
    if (query.includes('mirador') || query.includes('fotos') || query.includes('vista')) return spanishSuggestions.mirador
    if (query.includes('cascada') || query.includes('sendero') || query.includes('boquía')) return spanishSuggestions.cascada
    if (query.includes('finca') || query.includes('cafe') || query.includes('café')) return spanishSuggestions.finca
    return spanishSuggestions.default
  }

  function ask(text: string, userMessageAlreadyAdded = false) {
    setQuestion(text)
    setShowGreeting(false)
    setRelatedPlace(null)
    setShowQuickActions(false)
    setIsTyping(true)
    if (!userMessageAlreadyAdded) {
      setConversationHistory(prev => [...prev, { role: 'user', text }])
    }
    
    // Track interaction for context-aware UI
    travelContext.trackInteraction(text, detectIntent(text))

    // Asegurar la KB antes de resolver (si aún no cargó, await aquí)
    void loadDonChuchoKnowledge().catch(() => {}).then(() => {
    setTimeout(() => {
      // Detectar intención para Generative UI
      const intent = detectIntent(text)
      setCurrentIntent(intent)
      setShowGenerativeUI(intent !== 'general-info' && intent !== 'get-weather')

      // Intentar respuesta agente primero
      const agenticResponse = generateAgenticResponse(text, places, language)
      if (agenticResponse.text && agenticResponse.actions.length > 0) {
        const naturalAnswer = decorateDonChuchoReply(text, agenticResponse.text)
        setAnswer(naturalAnswer)
        setPendingActions(agenticResponse.actions)
        setSuggestions(agenticResponse.followUp || [])
        setIsTyping(false)
        setQuestion('')
        setConversationHistory(prev => [...prev, { role: 'assistant', text: naturalAnswer }])
        return
      }

      const categoryMatch = quickActions.find(a => a.label.toLowerCase() === text.toLowerCase())
      if (categoryMatch) {
        const items = _donChuchoKnowledge?.getByCategory(categoryMatch.category) || []
        if (items.length > 0) {
          const randomItem = items[Math.floor(Math.random() * items.length)]
          const answerText = randomItem.answer[kbLang] || randomItem.answer.es
          const adaptedAnswer = adaptDetail(answerText, detailLevel)
          setAnswer(adaptedAnswer)
          setSuggestions(items.slice(0, 3).map((i: any) => i.keywords[0]))
          setIsTyping(false)
          setQuestion('')
          setConversationHistory(prev => [...prev, { role: 'assistant', text: adaptedAnswer }])
          return
        }
      }

      const weatherKeywords = ['clima', 'tiempo', 'lluvia', 'frío', 'calor', 'weather', 'rain', 'cold', 'hot']
      if (weatherKeywords.some(kw => text.toLowerCase().includes(kw)) && weather) {
        const weatherAnswer = t('donChucho.weatherAnswer', `Pues mira, el clima: Salento ${formatTemp(weather.salento.temperature)}, Valle de Cocora ${formatTemp(weather.valleCocora.temperature)}. ${weather.recommendation}`).replace('{temp}', formatTemp(weather.salento.temperature)).replace('{valleTemp}', formatTemp(weather.valleCocora.temperature)).replace('{recommendation}', weather.recommendation)
        setAnswer(weatherAnswer)
        setSuggestions([t('donChucho.sugValle', '¿Para el valle?'), t('donChucho.sugClothes', '¿Qué ropa llevar?'), t('donChucho.sugBestTime', '¿Mejor hora?')])
        setIsTyping(false)
        setQuestion('')
        setConversationHistory(prev => [...prev, { role: 'assistant', text: weatherAnswer }])
        return
      }

      const eventKeywords = ['evento', 'festival', 'actividad', 'qué hacer', 'plan', 'event', 'activity', 'what to do']
      if (eventKeywords.some(kw => text.toLowerCase().includes(kw)) && todayEvents.length > 0) {
        const eventsList = todayEvents.map(event => event.title).join(', ')
        const eventAnswer = t('donChucho.eventAnswer', `Hoy hay ${todayEvents.length} eventos: ${eventsList}. ¡Te recomiendo revisarlos!`).replace('{count}', String(todayEvents.length)).replace('{list}', eventsList)
        setAnswer(eventAnswer)
        setSuggestions([t('donChucho.sugDetails', '¿Más detalles?'), t('donChucho.sugWhere', '¿Dónde son?'), t('donChucho.sugTimes', '¿Horarios?')])
        setIsTyping(false)
        setQuestion('')
        setConversationHistory(prev => [...prev, { role: 'assistant', text: eventAnswer }])
        return
      }

      // Si la consulta nombra un lugar concreto, responder con sus datos reales
      // (productos, servicios, tarifas, contacto de pautantes).
      const matchedPlace = matchPlaceByQuery(text, places)
      if (matchedPlace) {
        const placeAnswer = decorateDonChuchoReply(text, buildPlaceAnswer(matchedPlace, kbLang, text))
        const adaptedPlaceAnswer = adaptDetail(placeAnswer, detailLevel)
        setAnswer(adaptedPlaceAnswer)
        setRelatedPlace(matchedPlace)
        setSuggestions(placeFollowUpSuggestions(kbLang, matchedPlace.name))
        setIsTyping(false)
        setQuestion('')
        setConversationHistory(prev => [...prev, { role: 'assistant', text: adaptedPlaceAnswer }])
        return
      }

      const contextHints = conversationHistory.slice(-4).map(h => h.text).join(' ').toLowerCase()
      let enrichedQuery = text
      if ((contextHints.includes('comer') || contextHints.includes('trucha')) && (text.includes('también') || text.includes('otro'))) {
        enrichedQuery = text + ' restaurante'
      }
      if ((contextHints.includes('hotel') || contextHints.includes('hospedaje')) && (text.includes('y') || text.includes('cerca'))) {
        enrichedQuery = text + ' hospedaje'
      }

      const knowledgeAnswer = _donChuchoKnowledge?.getAnswer(enrichedQuery, kbLang)
      if (knowledgeAnswer) {
        const naturalAnswer = decorateDonChuchoReply(text, knowledgeAnswer)
        const adaptedAnswer = adaptDetail(naturalAnswer, detailLevel)
        const isDefensive = _donChuchoKnowledge?.isDefensiveResponse(text)
        const defensiveActions = _donChuchoKnowledge?.getDefensiveActions(text) || []

        // Calcular el texto final (con lugares relacionados) ANTES de
        // mostrarlo y de leerlo en voz alta: display y TTS usan el mismo
        // string, así lo que se ve es lo que se oye.
        let finalAnswer = adaptedAnswer
        const relatedPlaceIds = _donChuchoKnowledge?.getRelatedPlaces(text) || []
        if (relatedPlaceIds.length > 0) {
          const relatedPlaces = places.filter(p => relatedPlaceIds.includes(p.id))
          if (relatedPlaces.length > 0) {
            const placeNames = relatedPlaces.map(p => p.name).join(', ')
            finalAnswer = `${adaptedAnswer} ${t('donChucho.relatedPlaces', 'Lugares relacionados:')} ${placeNames}`
            setRelatedPlace(relatedPlaces[0])
          }
        }

        setAnswer(finalAnswer)
        setConversationHistory(prev => [...prev, { role: 'assistant', text: finalAnswer }])

        if (isDefensive) {
          const actionSuggestions = defensiveActions.includes('redirect_routes_landing')
            ? ['Estado de vías', 'Hoteles disponibles', 'Valle de Cocora']
            : ['Ver servicios', 'Contactar comercios', 'Planear visita']
          setSuggestions(isEnglish ? ['Official info', 'Available services', 'Plan visit'] : actionSuggestions)
        } else {
          const followUpSuggestions = _donChuchoKnowledge?.getFollowUpSuggestions(text, kbLang) || []
          setSuggestions(followUpSuggestions.length > 0 ? followUpSuggestions : buildNaturalSuggestions(text, false))
        }

        setIsTyping(false)
        setQuestion('')
        return
      }

      // Fallback si no hay respuesta en base de conocimiento
      const fallbackAnswer = isEnglish 
        ? "I'm your local guide. Ask me about food, hotels, tours, or anything about Salento!"
        : "Soy tu guía local de Salento. Pregúntame sobre comida, hoteles, tours o cualquier cosa sobre Salento!"
      setAnswer(fallbackAnswer)
      setSuggestions(['Gastronomía', 'Hoteles', 'Coffee tours', 'Transporte'])
      setIsTyping(false)
      setQuestion('')
      setConversationHistory(prev => [...prev, { role: 'assistant', text: fallbackAnswer }])
    }, 500)
    })
  }

  function handleWhatsAppClick(place: Place) {
    const message = t('donChucho.whatsappMessage', `¡Hola! Estoy interesado en ${place.name}. ¿Me pueden ayudar?`).replace('{name}', place.name)
    const whatsappNumber = place.contact?.whatsapp
    if (whatsappNumber) {
      window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`, '_blank')
    }
  }

  return (
    <div className={open ? 'chucho-widget open' : 'chucho-widget'}>
      {open && (
        <div className="chucho-panel">
          <div className="chucho-head">
            <img src="/avatar-don-chucho.webp" alt="Don Chucho" className="chucho-avatar-image" width={52} height={52} />
            <div>
              <strong>{t('donChucho.title', 'Don Chucho')}</strong>
              <span>{t('donChucho.subtitle', 'Tu guía local en Salento')}</span>
            </div>
            <button
              className="chucho-close"
              onClick={() => {
                setSpeechOn(prev => {
                  if (prev) stopSpeaking()
                  return !prev
                })
              }}
              aria-label={speechOn ? t('donChucho.mute', 'Silenciar voz') : t('donChucho.unmute', 'Activar voz')}
              aria-pressed={speechOn}
            >
              {speechOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button className="chucho-close" onClick={() => setOpen(false)} aria-label={t('donChucho.close', 'Cerrar asistente')}>
              <X size={18} />
            </button>
          </div>

          <div className="chucho-messages" ref={messagesRef} aria-live="polite" role="log">
            {conversationHistory.length === 0 && answer && (
              <div className="chucho-msg chucho-msg-assistant">
                <MessageCircle size={14} className="chucho-msg-icon" />
                <div className="chucho-bubble chucho-bubble-assistant">{answer}</div>
              </div>
            )}

            {conversationHistory.length === 0 && showQuickActions && (
              <div className="chucho-quick-actions">
                <p className="chucho-quick-title">{isEnglish ? 'What interests you?' : '¿Qué te interesa?'}</p>
                <div className="chucho-quick-grid">
                  {quickActions.map((action, i) => (
                    <button key={i} className="chucho-quick-btn" onClick={() => ask(action.label)}>
                      <span className="chucho-quick-emoji">{action.emoji}</span>
                      <span>{action.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {conversationHistory.map((msg, i) => (
              <div key={i} className={`chucho-msg chucho-msg-${msg.role}`}>
                {msg.role === 'assistant' && <MessageCircle size={14} className="chucho-msg-icon" />}
                <div className={`chucho-bubble chucho-bubble-${msg.role}`}>{msg.text}</div>
              </div>
            ))}

            {showGenerativeUI && conversationHistory.length > 0 && (
              <GenerativeUI
                intent={currentIntent}
                places={places}
                language={language}
                phase={travelContext.phase}
                onPlaceSelect={(place) => {
                  setRelatedPlace(place)
                  ask(place.name)
                }}
                onWhatsApp={(phone, msg) => {
                  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank')
                }}
              />
            )}

            {pendingActions.length > 0 && (
              <div className="chucho-actions">
                {pendingActions.map((action, i) => (
                  <button key={i} className="chucho-action-btn" onClick={() => executeAction(action)}>
                    {action.type === 'whatsapp' && <><Phone size={14} /> WhatsApp</>}
                    {action.type === 'call' && <><Phone size={14} /> Llamar</>}
                    {action.type === 'open-map' && <><MapPin size={14} /> Cómo llegar</>}
                    {action.type === 'navigate' && <><Compass size={14} /> Navegar</>}
                    {action.type === 'share' && <><Share2 size={14} /> Compartir</>}
                    {action.type === 'save-favorite' && <><Heart size={14} /> Guardar</>}
                  </button>
                ))}
              </div>
            )}

            {isTyping && (
              <div className="chucho-msg chucho-msg-assistant">
                <MessageCircle size={14} className="chucho-msg-icon" />
                <div className="chucho-bubble chucho-bubble-assistant chucho-typing">
                  <span className="chucho-dot"></span>
                  <span className="chucho-dot"></span>
                  <span className="chucho-dot"></span>
                </div>
              </div>
            )}
          </div>

          {relatedPlace && relatedPlace.contact?.whatsapp && (
            <div className="chucho-whatsapp">
              <button className="whatsapp-button" onClick={() => handleWhatsAppClick(relatedPlace)}>
                <Phone size={16} />{t('donChucho.contact', 'Contactar a')} {relatedPlace.name}
              </button>
            </div>
          )}

          {suggestions.length > 0 && (
            <div className="chucho-suggestions">
              {suggestions.map((suggestion, index) => (
                <button key={index} onClick={() => { setConversationHistory(prev => [...prev, { role: 'user', text: suggestion }]); ask(suggestion, true) }}>{suggestion}</button>
              ))}
            </div>
          )}

          <form className="chucho-input-form" onSubmit={(event) => { event.preventDefault(); if (question.trim()) { setConversationHistory(prev => [...prev, { role: 'user', text: question }]); ask(question, true); setQuestion('') } }}>
            <VoiceInput onTranscript={(text) => { setQuestion(text); if (text.trim()) { setConversationHistory(prev => [...prev, { role: 'user', text }]); ask(text, true) } }} language={SPEECH_LOCALES[language]} />
            <input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder={t('donChucho.placeholder', 'Escribe tu pregunta...')} />
            <button aria-label="Enviar pregunta"><Send size={15} /></button>
          </form>
        </div>
      )}
      <button
        className="chucho-trigger"
        onClick={() => {
          if (onOpenEnhanced) onOpenEnhanced()
          else setOpen(!open)
        }}
      >
        <img src="/don-chucho-boton-128.webp" alt="Don Chucho" width={38} height={38} className="chucho-button-image" />
        {showGreeting && <span className="chucho-greeting">{isChristmasSeason() ? t('donChucho.greetingChristmas', '¡Felices fiestas, pues!') : '¡Hola, pues!'}</span>}
      </button>
    </div>
  )
}
