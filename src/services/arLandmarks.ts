// Historias AR: contenido curado para los lugares icónicos de Salento.
// Se ancla a placeIds reales de places.json; la AR los muestra como
// tarjetas ✨ cuando el usuario apunta hacia ellos (GPS + brújula).

export interface ARLandmark {
  placeId: number
  kicker: string
  title: string
  image: string
  story: string
  facts: string[]
  species?: { common: string; scientific: string }
}

export const AR_LANDMARKS: ARLandmark[] = [
  {
    placeId: 103,
    kicker: 'Patrimonio colonial',
    title: 'Iglesia de Nuestra Señora del Carmen',
    image: '/imagenes-salento/iglesia-400.webp',
    story:
      'Esta es la iglesia de Nuestra Señora del Carmen, el ícono de Salento. ' +
      'Su fachada amarilla y verde contrasta con el azul del cielo quindiano. ' +
      'Fíjate en la torre y las columnas: es una herencia de la arquitectura ' +
      'religiosa que llegó con los colonizadores antioqueños en el siglo XIX. ' +
      'Durante las fiestas, la plaza se llena de música frente a sus puertas.',
    facts: [
      'Fachada amarilla y verde',
      'Patrimonio del casco histórico',
      'Fiel testigo de las fiestas de Salento'
    ]
  },
  {
    placeId: 101,
    kicker: 'Corazón del pueblo',
    title: 'Plaza de Bolívar',
    image: '/imagenes-salento/pueblo-400.webp',
    story:
      'Estás en la Plaza de Bolívar, el corazón de Salento. Desde aquí salen ' +
      'todos los caminos: los jeeps hacia el Valle del Cocora, los senderos a ' +
      'Boquía y las calles del casco histórico. Fíjate en el kiosco central ' +
      'y en las palmas de cera que enmarcan la plaza. Aquí se reúnen los ' +
      'campesinos del corregimiento a vender café y productos típicos.',
    facts: [
      'Punto de encuentro de locales y visitantes',
      'Salida de jeeps Willys al Cocora',
      'Mercado de productos típicos los fines de semana'
    ]
  },
  {
    placeId: 109,
    kicker: 'Árbol nacional de Colombia',
    title: 'Palma de Cera (Ceroxylon quindioense)',
    image: '/imagenes-salento/colombia-palms-400.webp',
    story:
      'Esa palma alta que ves es la palma de cera, el árbol nacional de ' +
      'Colombia. Es la palma más alta del mundo: puede superar los sesenta ' +
      'metros. Solo crece en la cordillera andina entre mil y dos mil metros, ' +
      'y el valle del Cocora es su hogar por excelencia. Antiguamente su ' +
      'cera se usaba para velas y sus hojas para techos. Hoy es símbolo ' +
      'de protección del paisaje quindiano.',
    facts: [
      'Especie: Ceroxylon quindioense',
      'Hasta 60 m de altura',
      'Endémica de los Andes colombianos',
      'Declarada árbol nacional en 1985'
    ],
    species: { common: 'Palma de cera', scientific: 'Ceroxylon quindioense' }
  },
  {
    placeId: 105,
    kicker: 'Avistamiento de aves',
    title: 'Cóndor de los Andes',
    image: '/pautas/mirador_mano_de_dios/imagenes/condor.webp',
    story:
      'Si ves un ave enorme planeando en círculos sobre el valle, es muy ' +
      'probablemente el cóndor de los Andes, el ave voladora más grande de ' +
      'Sudamérica. Su envergadura puede superar los tres metros. No es un ' +
      'buitre cualquiera: el cóndor es carroñero pero también símbolo de ' +
      'los Andes y está en peligro por la caza y la pérdida de hábitat. ' +
      'Guarda silencio y distancia: es un animal silvestre protegido.',
    facts: [
      'Envergadura: hasta 3,3 m',
      'Puede volar a más de 6.000 m',
      'Vuelo silencioso gracias a las plumas primarias separadas',
      'Peso: 8 a 15 kg'
    ],
    species: { common: 'Cóndor de los Andes', scientific: 'Vultur gryphus' }
  },
  {
    placeId: 110,
    kicker: 'Historia del pueblo',
    title: 'Salento: casonas y arquitectura de colonización',
    image: '/imagenes-salento/calle-400.webp',
    story:
      'Salento nació en 1852, fundado por colonos venidos de Antioquia y ' +
      'Caldas que buscaban tierras en las montañas del Quindío. Por eso su ' +
      'arquitectura se parece a la de esos departamentos: casas de bahareque ' +
      'y adobe, techos de teja de barro y balcones de madera. Camina despacio ' +
      'por estas calles y verás fachadas que llevan más de cien años contando ' +
      'la misma historia.',
    facts: [
      'Fundado en 1852',
      'Colonos de Antioquia y Caldas',
      'Casas de bahareque y adobe del siglo XIX',
      'Eje del Paisaje Cultural Cafetero (UNESCO)'
    ]
  }
]

const LANDMARK_BY_PLACE = new Map(AR_LANDMARKS.map(l => [l.placeId, l]))

export function landmarkForPlace(placeId: number): ARLandmark | null {
  return LANDMARK_BY_PLACE.get(placeId) ?? null
}

// Info de avistamiento para la detección visual (coco-ssd) en modo AR.
export const BIRD_SPOTLIGHT = {
  title: 'Avistamiento: ave detectada en cámara',
  story:
    'La cámara está detectando un ave en este momento. En el Valle del Cocora ' +
    'y sus miradores las especies más comunes son el cóndor de los Andes, el ' +
    'tororoi y el tapaculo. Si es un ave grande que planea en círculos sin ' +
    'batir alas, casi seguro es un cóndor: el ave voladora más grande de ' +
    'Sudamérica, con envergadura de hasta tres metros y tres.',
  facts: [
    'Cóndor de los Andes: Vultur gryphus',
    'Envergadura hasta 3,3 m',
    'Vuela a más de 6.000 m de altura',
    'Silencioso: plumas primarias separadas'
  ],
  species: { common: 'Cóndor de los Andes', scientific: 'Vultur gryphus' }
}

export const HORSE_SPOTLIGHT = {
  title: 'Posible cabalgata cerca',
  story:
    'La cámara detecta un caballo. En Salento y el Valle del Cocora las ' +
    'cabalgatas son una de las experiencias más queridas: caballos criollos ' +
    'con guías locales que recorren fincas, cafetales y miradores del valle. ' +
    'Pregunta en la plaza por los paseos disponibles del día.',
  facts: [
    'Cabalgatas en Cocora y fincas cafeteras',
    'Guías locales certificados',
    'Rutas de 1 a 4 horas'
  ]
}
