import io
p = 'src/components/LandingPageValleCocora.tsx'
s = io.open(p, encoding='utf8').read()
s = s.replace("import { useState, useEffect } from 'react'",
"import { useState, useEffect } from 'react'\nimport translationService from '../services/translationService'\n\nconst tr = (key: string, fallback?: string): string => translationService.translate(key, fallback)")

repl = [
('{ nombre: "Ruta Principal", distancia: "6 km", dificultad: "Media", tiempo: "2-3 horas", estado: "100% accesible" }',
 '{ nombre: tr(\'lpvc.r1name\',\'Ruta Principal\'), distancia: "6 km", dificultad: tr(\'lpvc.diffMed\',\'Media\'), tiempo: "2-3 horas", estado: tr(\'lpvc.accessible100\',\'100% accesible\') }'),
('{ nombre: "Ruta Acolmonada", distancia: "12 km", dificultad: "Alta", tiempo: "4-5 horas", estado: "100% accesible" }',
 '{ nombre: tr(\'lpvc.r2name\',\'Ruta Acolmonada\'), distancia: "12 km", dificultad: tr(\'lpvc.diffHigh\',\'Alta\'), tiempo: "4-5 horas", estado: tr(\'lpvc.accessible100\',\'100% accesible\') }'),
('{ nombre: "Ruta Bosque Nublado", distancia: "8 km", dificultad: "Media", tiempo: "3 horas", estado: "100% accesible" }',
 '{ nombre: tr(\'lpvc.r3name\',\'Ruta Bosque Nublado\'), distancia: "8 km", dificultad: tr(\'lpvc.diffMed\',\'Media\'), tiempo: "3 horas", estado: tr(\'lpvc.accessible100\',\'100% accesible\') }'),
('{ nombre: "Tour Jeep Willys", duracion: "30 min", precio: "$8.000", estado: "Operativo" }',
 '{ nombre: tr(\'lpvc.t1name\',\'Tour Jeep Willys\'), duracion: "30 min", precio: "$8.000", estado: tr(\'lpvc.operational\',\'Operativo\') }'),
('{ nombre: "Tour Caballo", duracion: "2 horas", precio: "$25.000", estado: "Operativo" }',
 '{ nombre: tr(\'lpvc.t2name\',\'Tour Caballo\'), duracion: "2 horas", precio: "$25.000", estado: tr(\'lpvc.operational\',\'Operativo\') }'),
('{ nombre: "Tour Fotográfico", duracion: "3 horas", precio: "$15.000", estado: "Operativo" }',
 '{ nombre: tr(\'lpvc.t3name\',\'Tour Fotográfico\'), duracion: "3 horas", precio: "$15.000", estado: tr(\'lpvc.operational\',\'Operativo\') }'),
('"Llevar ropa cómoda y calzado adecuado para senderismo"', "tr('lpvc.rec1','Llevar ropa cómoda y calzado adecuado para senderismo')"),
('"Protector solar y repelente de insectos"', "tr('lpvc.rec2','Protector solar y repelente de insectos')"),
('"Cámara para fotografiar las palmas de cera"', "tr('lpvc.rec3','Cámara para fotografiar las palmas de cera')"),
('"Agua y snacks para la caminata"', "tr('lpvc.rec4','Agua y snacks para la caminata')"),
('"Llegar temprano (7:00-10:00 AM) para evitar multitudes"', "tr('lpvc.rec5','Llegar temprano (7:00-10:00 AM) para evitar multitudes')"),
('<p>Cargando información del Valle del Cocora...</p>', "<p>{tr('lpvc.loading','Cargando información del Valle del Cocora...')}</p>"),
('<h1>Valle del Cocora Accesible 100%: Palmas de Cera y Senderismo</h1>', "<h1>{tr('lpvc.title','Valle del Cocora Accesible 100%: Palmas de Cera y Senderismo')}</h1>"),
('<p className="subtitle">El Valle del Cocora está completamente accesible para turismo. Disfruta de las palmas de cera más altas del mundo en condiciones óptimas.</p>',
 "<p className=\"subtitle\">{tr('lpvc.subtitle','El Valle del Cocora está completamente accesible para turismo. Disfruta de las palmas de cera más altas del mundo en condiciones óptimas.')}</p>"),
('<span>Última actualización: {valleData.ultimaActualizacion}</span>', "<span>{tr('lpvc.lastUpdate','Última actualización:')} {valleData.ultimaActualizacion}</span>"),
('aria-label="Cerrar"', "aria-label={tr('intl.close','Cerrar')}"),
('<span className="summary-label">Accesible</span>', "<span className=\"summary-label\">{tr('lpvc.accessible','Accesible')}</span>"),
('<span className="summary-value">Sí</span>', "<span className=\"summary-value\">{tr('lpvc.yes','Sí')}</span>"),
('<span className="summary-label">Senderismo</span>', "<span className=\"summary-label\">{tr('lpvc.hiking','Senderismo')}</span>"),
('<span className="summary-label">Fotografía</span>', "<span className=\"summary-label\">{tr('lpvc.photo','Fotografía')}</span>"),
('<span className="summary-label">Tours</span>', "<span className=\"summary-label\">{tr('lpvc.tours','Tours')}</span>"),
('<h2>🌴 Las Palmas de Cera del Quindío</h2>', "<h2>{tr('lpvc.palmsTitle','🌴 Las Palmas de Cera del Quindío')}</h2>"),
('''            El Valle del Cocora es hogar de la palma de cera del Quindío (Ceroxylon quindiuense), 
            el árbol nacional de Colombia y la palma más alta del mundo, alcanzando hasta 60 metros de altura. 
            Este espectacular paisaje es parte del Parque Nacional Natural Los Nevados y es accesible en su totalidad.''',
 "            {tr('lpvc.palmsText','El Valle del Cocora es hogar de la palma de cera del Quindío (Ceroxylon quindiuense), el árbol nacional de Colombia y la palma más alta del mundo, alcanzando hasta 60 metros de altura. Este espectacular paisaje es parte del Parque Nacional Natural Los Nevados y es accesible en su totalidad.')}"),
('<span>Altura máxima: 60 metros</span>', "<span>{tr('lpvc.maxHeight','Altura máxima: 60 metros')}</span>"),
('<span>Altitud: 2.400 - 3.000 m s.n.m.</span>', "<span>{tr('lpvc.altitude','Altitud: 2.400 - 3.000 m s.n.m.')}</span>"),
('<span>Ideal para fotografía</span>', "<span>{tr('lpvc.idealPhoto','Ideal para fotografía')}</span>"),
('<h2>🥾 Rutas de Senderismo Disponibles</h2>', "<h2>{tr('lpvc.routesTitle','🥾 Rutas de Senderismo Disponibles')}</h2>"),
('<p className="section-description">Todas las rutas están 100% accesibles y en condiciones óptimas</p>',
 "<p className=\"section-description\">{tr('lpvc.routesDesc','Todas las rutas están 100% accesibles y en condiciones óptimas')}</p>"),
('<span className="detail-label">Distancia:</span>', "<span className=\"detail-label\">{tr('lpvc.distance','Distancia:')}</span>"),
('<span className="detail-label">Dificultad:</span>', "<span className=\"detail-label\">{tr('lpvc.difficulty','Dificultad:')}</span>"),
('<span className="detail-label">Tiempo:</span>', "<span className=\"detail-label\">{tr('lpvc.time','Tiempo:')}</span>"),
('<span>Ver Ruta</span>', "<span>{tr('lpvc.viewRoute','Ver Ruta')}</span>"),
('<h2>🚙 Tours Operativos</h2>', "<h2>{tr('lpvc.toursTitle','🚙 Tours Operativos')}</h2>"),
('<p className="section-description">Experiencias guiadas disponibles en el Valle del Cocora</p>',
 "<p className=\"section-description\">{tr('lpvc.toursDesc','Experiencias guiadas disponibles en el Valle del Cocora')}</p>"),
('<span>Reservar</span>', "<span>{tr('nav.book','Reservar')}</span>"),
('<h2>📋 Recomendaciones para tu Visita</h2>', "<h2>{tr('lpvc.recTitle','📋 Recomendaciones para tu Visita')}</h2>"),
('<h2>🚗 Cómo Llegar al Valle del Cocora</h2>', "<h2>{tr('lpvc.howTitle','🚗 Cómo Llegar al Valle del Cocora')}</h2>"),
('<p>Desde la plaza principal de Salento. Sale cada 30 minutos.</p>', "<p>{tr('lpvc.jeepDesc','Desde la plaza principal de Salento. Sale cada 30 minutos.')}</p>"),
('<span className="transport-price">$8.000 COP por trayecto</span>', "<span className=\"transport-price\">{tr('lpvc.jeepPrice','$8.000 COP por trayecto')}</span>"),
('<h3>Vehículo Propio</h3>', "<h3>{tr('lpvc.ownVehicle','Vehículo Propio')}</h3>"),
('<p>20 minutos desde Salento. Parqueadero disponible.</p>', "<p>{tr('lpvc.carDesc','20 minutos desde Salento. Parqueadero disponible.')}</p>"),
('<span className="transport-price">Combustible aprox. $10.000 COP</span>', "<span className=\"transport-price\">{tr('lpvc.carPrice','Combustible aprox. $10.000 COP')}</span>"),
('<h3>Caminata Ecológica</h3>', "<h3>{tr('lpvc.ecoWalk','Caminata Ecológica')}</h3>"),
('<p>2 horas desde Salento. Ruta pintoresca.</p>', "<p>{tr('lpvc.walkDesc','2 horas desde Salento. Ruta pintoresca.')}</p>"),
('<span className="transport-price">Gratuito</span>', "<span className=\"transport-price\">{tr('lpvc.free','Gratuito')}</span>"),
('<h2>¿Listo para el Valle del Cocora?</h2>', "<h2>{tr('lpvc.ctaTitle','¿Listo para el Valle del Cocora?')}</h2>"),
('''            El Valle del Cocora está 100% accesible y listo para recibir visitantes. 
            Disfruta de este paisaje único y las majestuosas palmas de cera.''',
 "            {tr('lpvc.ctaText','El Valle del Cocora está 100% accesible y listo para recibir visitantes. Disfruta de este paisaje único y las majestuosas palmas de cera.')}"),
('<span>Ver Mapa</span>', "<span>{tr('lpvc.viewMap','Ver Mapa')}</span>"),
('<span>Información</span>', "<span>{tr('lpvc.info','Información')}</span>"),
('<h3>Valle del Cocora - Salento a la Mano</h3>', "<h3>{tr('lpvc.footerTitle','Valle del Cocora - Salento a la Mano')}</h3>"),
('''            Información actualizada sobre el estado del Valle del Cocora, senderismo, tours y 
            accesibilidad. El paraíso de las palmas de cera está abierto y listo para recibirte.''',
 "            {tr('lpvc.footerText','Información actualizada sobre el estado del Valle del Cocora, senderismo, tours y accesibilidad. El paraíso de las palmas de cera está abierto y listo para recibirte.')}"),
]

miss = 0
for a, b in repl:
    if a not in s:
        print('MISS:', a[:70].replace('\n', ' '))
        miss += 1
    s = s.replace(a, b)
io.open(p, 'w', encoding='utf8').write(s)
print('misses:', miss)
