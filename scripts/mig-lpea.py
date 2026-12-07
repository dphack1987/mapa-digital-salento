import io
p = 'src/components/LandingPageEstadoActual.tsx'
s = io.open(p, encoding='utf8').read()
s = s.replace("import { useState, useEffect } from 'react'",
"import { useState, useEffect } from 'react'\nimport translationService from '../services/translationService'\n\nconst tr = (key: string, fallback?: string): string => translationService.translate(key, fallback)")

repl = [
# hoteles
('estado: "Abierto", capacidad: "80%", servicios: ["Spa", "Restaurante", "WiFi"]',
 'estado: tr(\'lpea.open\',\'Abierto\'), capacidad: "80%", servicios: [tr(\'lpea.spa\',\'Spa\'), tr(\'lpea.restaurant\',\'Restaurante\'), "WiFi"]'),
('estado: "Abierto", capacidad: "90%", servicios: ["Bienestar", "Naturaleza", "Gastronomía"]',
 'estado: tr(\'lpea.open\',\'Abierto\'), capacidad: "90%", servicios: [tr(\'lpea.wellness\',\'Bienestar\'), tr(\'lpea.nature\',\'Naturaleza\'), tr(\'lpea.gastronomy\',\'Gastronomía\')]'),
('estado: "Abierto", capacidad: "75%", servicios: ["Masajes", "Plan Pareja", "Desayuno"]',
 'estado: tr(\'lpea.open\',\'Abierto\'), capacidad: "75%", servicios: [tr(\'lpea.massages\',\'Masajes\'), tr(\'lpea.couplePlan\',\'Plan Pareja\'), tr(\'lpea.breakfast\',\'Desayuno\')]'),
('estado: "Abierto", capacidad: "85%", servicios: ["Cafetera", "Senderismo", "Yoga"]',
 'estado: tr(\'lpea.open\',\'Abierto\'), capacidad: "85%", servicios: [tr(\'lpea.coffeeFarm\',\'Cafetera\'), tr(\'lpea.hiking\',\'Senderismo\'), "Yoga"]'),
# actividades
('estado: "100% Accesible", descripcion: "Senderismo y palmas de cera"',
 'estado: tr(\'lpvc.accessible100\',\'100% accesible\'), descripcion: tr(\'lpea.act1desc\',\'Senderismo y palmas de cera\')'),
('estado: "Operativo", descripcion: "Ruta ecológica tradicional"',
 'estado: tr(\'lpea.operational\',\'Operativo\'), descripcion: tr(\'lpea.act2desc\',\'Ruta ecológica tradicional\')'),
('estado: "Disponible", descripcion: "Experiencias en fincas cafeteras"',
 'estado: tr(\'lpea.available\',\'Disponible\'), descripcion: tr(\'lpea.act3desc\',\'Experiencias en fincas cafeteras\')'),
('estado: "Limitado", descripcion: "Rutas ajustadas por seguridad"',
 'estado: tr(\'lpea.limited\',\'Limitado\'), descripcion: tr(\'lpea.act4desc\',\'Rutas ajustadas por seguridad\')'),
# vias
('estado: "Libre", observaciones: "Tránsito normal"', 'estado: tr(\'lpvias.statusOpen\',\'Libre\'), observaciones: tr(\'lpea.obs1\',\'Tránsito normal\')'),
('estado: "Libre", observaciones: "Jeeps operativos"', 'estado: tr(\'lpvias.statusOpen\',\'Libre\'), observaciones: tr(\'lpea.obs2\',\'Jeeps operativos\')'),
('estado: "Libre", observaciones: "Vía pavimentada"', 'estado: tr(\'lpvias.statusOpen\',\'Libre\'), observaciones: tr(\'lpea.obs3\',\'Vía pavimentada\')'),
('estado: "Con precaución", observaciones: "Algunos tramos en mantenimiento"', 'estado: tr(\'lpvias.statusCaution\',\'Con precaución\'), observaciones: tr(\'lpea.obs4\',\'Algunos tramos en mantenimiento\')'),
# jsx
('<p>Cargando información actualizada...</p>', "<p>{tr('lpea.loading','Cargando información actualizada...')}</p>"),
('<h1>Estado Actual Salento 2026: Hoteles Abiertos, Vías Libres y Turismo Seguro</h1>', "<h1>{tr('lpea.title','Estado Actual Salento 2026: Hoteles Abiertos, Vías Libres y Turismo Seguro')}</h1>"),
('<p className="subtitle">Información actualizada sobre la situación de Salento tras el terremoto de agosto 2026</p>',
 "<p className=\"subtitle\">{tr('lpea.subtitle','Información actualizada sobre la situación de Salento tras el terremoto de agosto 2026')}</p>"),
('<span>Última actualización: {actualData.ultimaActualizacion}</span>', "<span>{tr('lpea.lastUpdate','Última actualización:')} {actualData.ultimaActualizacion}</span>"),
('aria-label="Cerrar"', "aria-label={tr('intl.close','Cerrar')}"),
('<span className="summary-label">Hoteles Abiertos</span>', "<span className=\"summary-label\">{tr('lpea.openHotels','Hoteles Abiertos')}</span>"),
('<span className="summary-label">Vías Libres</span>', "<span className=\"summary-label\">{tr('lpvias.roadsFree','Vías Libres')}</span>"),
('<span className="summary-label">Restaurantes</span>', "<span className=\"summary-label\">{tr('lpea.restaurants','Restaurantes')}</span>"),
('<span className="summary-label">Actividades</span>', "<span className=\"summary-label\">{tr('lpea.activities','Actividades')}</span>"),
('<h2>Salento Está Activo y Seguro</h2>', "<h2>{tr('lpea.msgTitle','Salento Está Activo y Seguro')}</h2>"),
('''            La Alcaldía de Salento confirma que la actividad comercial y turística continúa con normalidad 
            y no existen restricciones para su funcionamiento. Visitar, consumir y apoyar el comercio local 
            es otra forma de contribuir a la reactivación del municipio.''',
 "            {tr('lpea.msgText','La Alcaldía de Salento confirma que la actividad comercial y turística continúa con normalidad y no existen restricciones para su funcionamiento. Visitar, consumir y apoyar el comercio local es otra forma de contribuir a la reactivación del municipio.')}"),
('<span className="authority">Alcaldía de Salento</span>', "<span className=\"authority\">{tr('lpea.authority','Alcaldía de Salento')}</span>"),
('<h2>🏨 Hoteles Abiertos en Salento</h2>', "<h2>{tr('lpea.hotelsTitle','🏨 Hoteles Abiertos en Salento')}</h2>"),
('<p className="section-description">Alojamiento disponible y operativo para tu visita</p>',
 "<p className=\"section-description\">{tr('lpea.hotelsDesc','Alojamiento disponible y operativo para tu visita')}</p>"),
("hotel.estado === 'Abierto' ? 'open' : 'closed'", "hotel.estado === tr('lpea.open','Abierto') ? 'open' : 'closed'"),
('<span className="detail-label">Capacidad:</span>', "<span className=\"detail-label\">{tr('lpea.capacity','Capacidad:')}</span>"),
('<span className="detail-label">Servicios:</span>', "<span className=\"detail-label\">{tr('lpea.services','Servicios:')}</span>"),
('<span>Contactar</span>', "<span>{tr('lpea.contact','Contactar')}</span>"),
('<h2>🛣️ Estado de Vías y Acceso</h2>', "<h2>{tr('lpea.roadsTitle','🛣️ Estado de Vías y Acceso')}</h2>"),
('<p className="section-description">Información actualizada sobre las carreteras principales</p>',
 "<p className=\"section-description\">{tr('lpvias.statusDesc','Información actualizada sobre las carreteras principales')}</p>"),
('<th>Ruta</th>', "<th>{tr('lpvias.colRoute','Ruta')}</th>"),
('<th>Estado</th>', "<th>{tr('lpvias.colStatus','Estado')}</th>"),
('<th>Observaciones</th>', "<th>{tr('lpvias.colNotes','Observaciones')}</th>"),
("via.estado === 'Libre' ? 'open' : via.estado === 'Con precaución' ? 'caution' : 'closed'",
 "via.estado === tr('lpvias.statusOpen','Libre') ? 'open' : via.estado === tr('lpvias.statusCaution','Con precaución') ? 'caution' : 'closed'"),
('<h2>🎯 Actividades y Experiencias Disponibles</h2>', "<h2>{tr('lpea.actTitle','🎯 Actividades y Experiencias Disponibles')}</h2>"),
('<p className="section-description">Planes turísticos operativos y seguros</p>',
 "<p className=\"section-description\">{tr('lpea.actDesc','Planes turísticos operativos y seguros')}</p>"),
("actividad.estado === '100% Accesible' || actividad.estado === 'Operativo' || actividad.estado === 'Disponible' ? 'available' : 'limited'",
 "actividad.estado === tr('lpvc.accessible100','100% accesible') || actividad.estado === tr('lpea.operational','Operativo') || actividad.estado === tr('lpea.available','Disponible') ? 'available' : 'limited'"),
('<h2>📋 Recomendaciones para tu Visita</h2>', "<h2>{tr('lpea.recTitle','📋 Recomendaciones para tu Visita')}</h2>"),
('<p>Verifica disponibilidad de alojamiento con anticipación</p>', "<p>{tr('lpea.rec1','Verifica disponibilidad de alojamiento con anticipación')}</p>"),
('<p>Consulta el estado de las vías antes de viajar</p>', "<p>{tr('lpea.rec2','Consulta el estado de las vías antes de viajar')}</p>"),
('<p>Apoya el comercio local consumiendo en restaurantes y tiendas</p>', "<p>{tr('lpea.rec3','Apoya el comercio local consumiendo en restaurantes y tiendas')}</p>"),
('<p>Mantente informado sobre comunicados oficiales</p>', "<p>{tr('lpea.rec4','Mantente informado sobre comunicados oficiales')}</p>"),
('<p>Disfruta de la experiencia Salento con normalidad</p>', "<p>{tr('lpea.rec5','Disfruta de la experiencia Salento con normalidad')}</p>"),
('<h2>¿Listo para visitar Salento?</h2>', "<h2>{tr('lpea.ctaTitle','¿Listo para visitar Salento?')}</h2>"),
('''            El municipio está activo, seguro y recibiendo visitantes. Tu visita contribuye 
            directamente a la reactivación económica de la comunidad.''',
 "            {tr('lpea.ctaText','El municipio está activo, seguro y recibiendo visitantes. Tu visita contribuye directamente a la reactivación económica de la comunidad.')}"),
('<span>Ver Mapa Interactivo</span>', "<span>{tr('lpea.viewMap','Ver Mapa Interactivo')}</span>"),
('<span>Información Turística</span>', "<span>{tr('lpea.touristInfo','Información Turística')}</span>"),
('<h3>Salento a la Mano - Tu Guía Digital 2026</h3>', "<h3>{tr('lpea.footerTitle','Salento a la Mano - Tu Guía Digital 2026')}</h3>"),
('''            Información actualizada sobre el estado actual de Salento Quindío tras el terremoto de agosto 2026. 
            Hoteles abiertos, vías libres, actividades disponibles y turismo seguro. 
            Apoya la reactivación visitando Salento.''',
 "            {tr('lpea.footerText','Información actualizada sobre el estado actual de Salento Quindío tras el terremoto de agosto 2026. Hoteles abiertos, vías libres, actividades disponibles y turismo seguro. Apoya la reactivación visitando Salento.')}"),
]
miss = 0
for a, b in repl:
    if a not in s:
        print('MISS:', a[:70].replace('\n', ' '))
        miss += 1
    s = s.replace(a, b)
io.open(p, 'w', encoding='utf8').write(s)
print('misses:', miss)
