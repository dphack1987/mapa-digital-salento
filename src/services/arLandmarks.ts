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
  },
  {
    placeId: 104,
    kicker: 'El Valle del Cocora',
    title: 'Valle del Cocora — el bosque de palmas de cera',
    image: '/imagenes-salento/valle-cocora-palmas-2-400.webp',
    story:
      'Estás frente al Valle del Cocora, el paisaje más famoso del Quindío. ' +
      'Imagina un mar verde de palmas de cera que se pierde entre las ' +
      'montañas andinas. Este valle es el hábitat natural de la palma más ' +
      'alta del mundo y fue declarado Patrimonio Natural de Colombia. La ' +
      'entrada al sendero es libre: solo necesitas buen calzado y agua. ' +
      'Los jeeps Willys salen de la plaza de Salento cada mañana.',
    facts: [
      'Entrada al sendero gratuita',
      'A ~40 min en jeep desde la plaza',
      'Mejor época: diciembre a marzo (menos lluvia)',
      'Lleva agua y calzado de montaña'
    ]
  },
  {
    placeId: 15,
    kicker: 'Naturaleza cerca del pueblo',
    title: 'Cascadas de Santa Rita',
    image: '/pautas/reserva-natural-cascadas-de-santa-rita/imagenes/santa-rita-1.webp',
    story:
      'A pocos minutos de Salento está la reserva natural de Santa Rita, ' +
      'famosa por sus cascadas y pozos naturales de agua fría. El sendero ' +
      'cruza puentes colgantes, cuevas y bosque de guadua. Es la caminata ' +
      'perfecta para una mañana: dos kilómetros entre la naturaleza más ' +
      'verde del corregimiento. El camping junto a la reserva permite ' +
      'quedarse a dormir entre el sonido del río.',
    facts: [
      'Sendero de ~2,5 km (ida y vuelta)',
      'Puentes colgantes y cuevas en el recorrido',
      'Pozos naturales de agua fría',
      'Camping disponible en la reserva'
    ]
  },
  {
    placeId: 14,
    kicker: 'Mirador icónico',
    title: 'Mirador Las Manos de Dios',
    image: '/pautas/mirador_mano_de_dios/imagenes/atardecer-mirador-400.webp',
    story:
      'Este mirador es uno de los rincones más fotografiados de Salento. ' +
      'Desde la terraza de piedra se ve el valle completo del Quindío con ' +
      'sus fincas cafeteras en escalera hasta perderse en la cordillera. ' +
      'Al atardecer el cielo se pinta de naranja y violeta sobre las ' +
      'palmas de cera. Es el lugar ideal para cerrar el día después de ' +
      'caminar por el casco histórico.',
    facts: [
      'Vista panorámica del valle del Quindío',
      'Atardecer espectacular',
      'Acceso caminando desde el centro',
      'Ideal para fotos de viaje'
    ]
  },
  {
    placeId: 113,
    kicker: 'La experiencia Willys',
    title: 'Punto de encuentro de los jeeps Willys',
    image: '/pautas/cootracocora_ltda/imagenes/artecootracoocora-400.webp',
    story:
      'En esta plaza se reúnen los famosos jeeps Willys, los vehículos ' +
      'azules y blancos que son el transporte tradicional del Quindío. ' +
      'Cada mañana salen convoyes hacia el Valle del Cocora, Boquía y las ' +
      'fincas cafeteras. El Willys es más que un carro: es la forma en que ' +
      'los quindianos han movido personas y café por las montañas durante ' +
      'décadas. Toma el tuyo temprano: el camino se llena de niebla y ' +
      'paisaje.',
    facts: [
      'Salidas hacia el Cocora cada mañana',
      'Operados por la cooperativa Cootracocora',
      'El transporte emblemático del Quindío',
      'Viaje de ~40-50 min hasta el valle'
    ]
  },
  {
    placeId: 20,
    kicker: 'Tradición cafetera',
    title: 'Cabalgatas Cocora Magic',
    image: '/pautas/cabalgatas_cocora_magica/imagenes/Caballos-400.webp',
    story:
      'Las cabalgatas son la forma más antigua de recorrer las montañas ' +
      'del Quindío. A lomos de caballos criollos, los guías locales ' +
      'conducen por fincas cafeteras, miradores y senderos donde no ' +
      'llega ningún vehículo. Es la experiencia que más se repite en las ' +
      'reseñas de los viajeros: ver el valle desde arriba, escuchar el ' +
      'canto de los pájaros y sentir el ritmo lento de la montaña.',
    facts: [
      'Paseos de 1 a 4 horas con guía local',
      'Rutas por fincas y miradores del Cocora',
      'Caballos criollos adiestrados',
      'Reserva directa sin intermediarios'
    ]
  },
  {
    placeId: 36,
    kicker: 'Aventura en dos ruedas',
    title: 'Downhill Bike Salento',
    image: '/pautas/downhill_bike_salento/imagenes/downhill-bike-salento-1-400.webp',
    story:
      'Si buscas adrenalina, el downhill en Salento baja por senderos de ' +
      'montaña entre cafetales y bosque de montana. Las bicicletas de ' +
      'montaña bajan por rutas de dificultad variada: desde bajadas ' +
      'suaves para familias hasta trazados técnicos para riders ' +
      'experimentados. Es la forma más rápida de sentir la velocidad del ' +
      'valle — con casco, guantes y la mejor vista al final de la bajada.',
    facts: [
      'Bicicletas de montaña y equipo incluido',
      'Rutas para todos los niveles',
      'Guías locales en cada salida',
      'Ideal para tardes activas'
    ]
  },
  {
    placeId: 42,
    kicker: 'Mirador del Cocora',
    title: 'Mirador Manos de Cocora',
    image: '/pautas/mirador-manos-de-cocora/imagenes/14. colores-manos-de-cocora-1-400.webp',
    story:
      'En lo alto del Valle del Cocora, este mirador ofrece la vista más ' +
      'imponente del paisaje quindiano: las palmas de cera alineadas como ' +
      'un ejército verde frente a las paredes de roca de la cordillera. ' +
      'Es el punto donde las cabalgatas y las caminatas se detienen a ' +
      'descansar. Si el cielo está despejado, se alcanzan a ver los ' +
      'nevados del Quindío a lo lejos.',
    facts: [
      'Vista directa al mar de palmas de cera',
      'Parada típica de cabalgatas',
      'Nevados visibles en días claros',
      'Acceso por sendero o a caballo'
    ]
  },
  {
    placeId: 33,
    kicker: 'Mirador del casco urbano',
    title: 'Parque Mirador La Vida es Bella',
    image: '/pautas/parque-mirador-la-vida-bella/imagenes/IMG_0769-400.webp',
    story:
      'Sube a este mirador y entenderás por qué los salentinos lo llaman ' +
      '"La Vida es Bella": desde arriba se ve todo el pueblo de Salento ' +
      'con sus techos de teja, la iglesia del Carmen y la plaza de ' +
      'Bolívar, rodeados de montañas verdes. Es el lugar perfecto para ' +
      'orientarte al llegar: aquí se entiende la escala del pueblo y por ' +
      'dónde salen los caminos hacia el Cocora y Boquía.',
    facts: [
      'Vista panorámica de todo Salento',
      'Ideal para ubicarse al llegar al pueblo',
      'Acceso a pie en ~15 min desde la plaza',
      'Parque con zonas de descanso'
    ]
  },
  {
    placeId: 23,
    kicker: 'Cultura del café',
    title: 'Finca Don Eduardo Coffee Tour',
    image: '/pautas/coffee-tour-finca-don-eduardo/imagenes/37871343_700885936911553_5359681979212103680_n-400.webp',
    story:
      'El Quindío es la tierra del café y las fincas familiares son sus ' +
      'bibliotecas vivientes. En un coffee tour visitas una finca real: ' +
      'ves los cafetales en producción, aprendes cómo se cosecha el grano ' +
      'rojo y pruebas el café recién colado en la propia finca. Cada ' +
      'finca tiene su historia — don Eduardo cuenta la suya entre ' +
      'tazas. Es la experiencia más auténtica para entender de dónde ' +
      'viene el café que tomas en casa.',
    facts: [
      'Recorrido por cafetal en producción',
      'Demostración de tostión y preparación',
      'Cata de café de origen en la finca',
      'Familias caficultoras locales'
    ]
  },
  {
    placeId: 100,
    kicker: 'Calle principal',
    title: 'Calle Real de Salento',
    image: '/imagenes-salento/calle-400.webp',
    story:
      'La Calle Real es la arteria comercial y social de Salento. Aquí se ' +
      'concentran los cafés con mejor vista, las tiendas de artesanías ' +
      'quindianas y los restaurantes donde los locales desayunan arepas ' +
      'y bandeja paisa. Al atardecer la calle se llena de música y gente ' +
      'que baja de los miradores. Camina despacio: cada fachada cuenta ' +
      'una década de historia del pueblo.',
    facts: [
      'Eje comercial y gastronómico del pueblo',
      'Cafés con vista a la cordillera',
      'Artesanías y productos típicos',
      'Ambiente familiar al atardecer'
    ]
  },
  {
    placeId: 112,
    kicker: 'Transporte tradicional',
    title: 'Terminal de Transporte — salida de jeeps',
    image: '/pautas/cootracocora_ltda/imagenes/artecootracoocora-400.webp',
    story:
      'La terminal de Salento es el punto de partida hacia todos los ' +
      'rincones del Quindío: jeeps Willys a Boquía y el Cocora, buses a ' +
      'Armenia, Pereira y Manizales, y transporte intermunicipal a toda ' +
      'la región. Los jeeps Willys son el medio más pintoresco: carros ' +
      'azul y blanco, abiertos, que suben las montañas como lo hacían ' +
      'hace sesenta años. Compra tu pasaje temprano en la plaza.',
    facts: [
      'Jeeps Willys a Cocora y Boquía',
      'Buses a Armenia, Pereira y Manizales',
      'Pasajes en la plaza de Bolívar',
      'Salidas cada mañana desde temprano'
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
