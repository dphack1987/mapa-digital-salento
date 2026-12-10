#!/usr/bin/env python3
"""SEO polish para guias, landings, servicios y categorias (indexables).

Mapa explicito archivo -> (title|None, description|None).
Uso: python scripts/seo-polish-pages.py [--dry-run]
"""
import os, re, sys

ROOT = os.path.join(os.path.dirname(__file__), '..', 'public')
DRY = '--dry-run' in sys.argv

T = ' | Salento a la Mano'
EDITS = {
    # ---- categorias ----
    'categorias/index.html': (None,
        'Explora Salento por categorías: alojamientos, restaurantes, cafés, coffee tours, atractivos, artesanías, camping y servicios con contacto directo.'),
    'categorias/alojamientos.html': ('Hoteles y alojamientos en Salento, Quindío' + T,
        'Hoteles, hostales y alojamientos verificados en Salento, Quindío: precios, ubicación, contacto directo y reservas cerca del Valle del Cocora.'),
    'categorias/artesanias.html': ('Artesanías en Salento, Quindío' + T,
        'Artesanías en Salento: ruanas de lana virgen, tejidos, sombreros aguadeños y productos típicos con contacto directo de cada taller.'),
    'categorias/atractivos-turisticos.html': ('Atractivos turísticos en Salento, Quindío' + T,
        'Qué visitar en Salento y alrededores: Valle del Cocora, Santa Rita, cascadas, miradores y experiencias con operadores locales verificados.'),
    'categorias/cafes.html': ('Cafés en Salento, Quindío' + T,
        'Cafés en Salento, Quindío: desde el Café Jesús Martín hasta cafeterías de especialidad con vista a la montaña. Ubicación y contacto.'),
    'categorias/camping.html': ('Camping y glamping en Salento' + T,
        'Camping y glamping en Salento y la vía al Cocora: parcelas, cabañas y hospedaje en la naturaleza con contacto directo.'),
    'categorias/coffee-tours.html': ('Coffee tours en Salento, Quindío' + T,
        'Coffee tours en Salento: recorridos por fincas cafeteras con cata, proceso del grano y alojamiento incluido. Precios y reserva directa.'),
    'categorias/eventos.html': ('Eventos en Salento, Quindío' + T,
        'Agenda de eventos en Salento, Quindío: ferias, festivales, mercados navideños y actividades culturales con fecha, lugar y entrada.'),
    'categorias/postres-y-dulces-tipicos.html': ('Postres y dulces típicos en Salento' + T,
        'Postres y dulces típicos de Salento: brevas con dulce de leche, cocadas, panelitas y pastelería quindiana en restaurantes y panaderías.'),
    'categorias/reservas-naturales.html': ('Reservas naturales cerca de Salento' + T,
        'Reservas naturales cerca de Salento: Cocora, Santa Rita, Toche y ecoturismo con senderos, cascadas y avistamiento de palmas de cera.'),
    'categorias/restaurante-bar.html': ('Restaurantes y bares en Salento, Quindío' + T,
        'Restaurantes y bares en la Calle Real de Salento: trucha, bandeja paisa, comida quindiana y vida nocturna con contacto directo.'),
    'categorias/restaurantes.html': ('Restaurantes en Salento, Quindío' + T,
        'Restaurantes en Salento, Quindío: comida típica, trucha de la región, opciones vegetarianas y locales con contacto directo.'),
    'categorias/servicios.html': ('Servicios en Salento, Quindío' + T,
        'Servicios en Salento: transporte en jeep Willys, envíos, dinero, artesanías y todo lo que el viajero necesita durante su estadía.'),
    'categorias/tiendas.html': ('Tiendas en Salento, Quindío' + T,
        'Tiendas en Salento: cafés de origen, productos típicos, souvenir y abastecimiento local con ubicación y contacto directo.'),
    # ---- guias top-level ----
    'faq-salento-preguntas-frecuentes-turistas-informacion-oficial.html': (None,
        'FAQ de Salento: respuestas oficiales sobre acceso, hoteles, Valle del Cocora, clima y seguridad para turistas que planean su viaje.'),
    'hoteles-abiertos-salento.html': ('Hoteles abiertos en Salento' + T,
        'Explora hoteles, hostales y fincas hoteleras de Salento, Quindío con información de ubicación, servicios, precios y contacto directo para reservar.'),
    'restaurantes-salento-abiertos-servicio-gastronomico-operativo.html': ('Restaurantes abiertos en Salento' + T,
        'Restaurantes abiertos en Salento con servicio gastronómico operativo: menús, trucha, comida típica y reservas directas con cada local.'),
    'valle-cocora-accesible-100.html': ('Valle del Cocora: guía de acceso y rutas' + T,
        'Planifica tu visita al Valle del Cocora desde Salento: acceso, transporte en jeep, rutas de senderismo, clima y operadores locales verificados.'),
    'vias-salento-libres-acceso.html': ('Cómo llegar a Salento: rutas y transporte' + T,
        'Cómo llegar a Salento, Quindío: rutas desde Armenia, Pereira y Bogotá, terminal de buses, jeeps Willys y mapa interactivo con distancias.'),
    'wsa-world-summit-awards-nominacion-salento.html': (None,
        'Qué son los World Summit Awards, por qué importa la nominación de Salento a la Mano como Candidato Nacional WSA 2026 y cómo funciona la selección global.'),
    'don-chucho-asistente.html': (None,
        'Consulta información turística de Salento, Quindío con Don Chucho: lugares, rutas, servicios, horarios y recomendaciones locales verificadas.'),
    # ---- landings ----
    'landing/mejor-trucha-salento/index.html': (None,
        'Mejor trucha en Salento: restaurantes con trucha frita y a la plancha, precios, horarios y reservas directas con cada local de la región.'),
    'landing/turismo-salento/index.html': (None,
        'Turismo en Salento, Quindío 2026: guía completa para viajar al Valle del Cocora, coffee tours, gastronomía, hoteles y experiencias con contacto directo.'),
}

changed = 0
for rel, (title_new, desc_new) in EDITS.items():
    f = os.path.join(ROOT, rel.replace('/', os.sep))
    h = open(f, encoding='utf-8').read()
    h2 = h
    if title_new:
        t = re.search(r'<title>([^<]*)</title>', h2)
        if t and t.group(1) != title_new:
            h2 = h2.replace(f'<title>{t.group(1)}</title>', f'<title>{title_new}</title>', 1)
            print(f'{rel}: T -> {title_new}')
    if desc_new:
        d = re.search(r'<meta name="description" content="([^"]*)"', h2)
        if d and d.group(1) != desc_new:
            h2 = h2.replace(f'<meta name="description" content="{d.group(1)}"',
                            f'<meta name="description" content="{desc_new}"', 1)
            print(f'{rel}: D ({len(d.group(1))} -> {len(desc_new)})')
        elif not d:
            h2 = h2.replace('</head>', f'<meta name="description" content="{desc_new}">\n</head>', 1)
            print(f'{rel}: D insertada')
    if h2 != h:
        changed += 1
        if not DRY:
            open(f, 'w', encoding='utf-8').write(h2)

print(f'\n{"DRY-RUN " if DRY else ""}archivos modificados: {changed}')
