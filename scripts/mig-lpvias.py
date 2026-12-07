import io
p = 'src/components/LandingPageVias.tsx'
s = io.open(p, encoding='utf8').read()
s = s.replace("import { useState, useEffect } from 'react'",
"import { useState, useEffect } from 'react'\nimport translationService from '../services/translationService'\n\nconst tr = (key: string, fallback?: string): string => translationService.translate(key, fallback)")

repl = [
# road entries: estado + observaciones + mantenimiento
('estado: "Libre", \n      observaciones: "Tránsito normal, vía pavimentada",\n      mantenimiento: "Sin mantenimiento programado"',
 'estado: tr(\'lpvias.statusOpen\',\'Libre\'), \n      observaciones: tr(\'lpvias.obs1\',\'Tránsito normal, vía pavimentada\'),\n      mantenimiento: tr(\'lpvias.noMaint\',\'Sin mantenimiento programado\')'),
('estado: "Libre", \n      observaciones: "Jeeps operativos, vía en buen estado",\n      mantenimiento: "Sin mantenimiento programado"',
 'estado: tr(\'lpvias.statusOpen\',\'Libre\'), \n      observaciones: tr(\'lpvias.obs2\',\'Jeeps operativos, vía en buen estado\'),\n      mantenimiento: tr(\'lpvias.noMaint\',\'Sin mantenimiento programado\')'),
('estado: "Libre", \n      observaciones: "Vía pavimentada, tránsito fluido",\n      mantenimiento: "Sin mantenimiento programado"',
 'estado: tr(\'lpvias.statusOpen\',\'Libre\'), \n      observaciones: tr(\'lpvias.obs3\',\'Vía pavimentada, tránsito fluido\'),\n      mantenimiento: tr(\'lpvias.noMaint\',\'Sin mantenimiento programado\')'),
('estado: "Con precaución", \n      observaciones: "Algunos tramos en mantenimiento",\n      mantenimiento: "Mantenimiento leve programado"',
 'estado: tr(\'lpvias.statusCaution\',\'Con precaución\'), \n      observaciones: tr(\'lpvias.obs4\',\'Algunos tramos en mantenimiento\'),\n      mantenimiento: tr(\'lpvias.maintScheduled\',\'Mantenimiento leve programado\')'),
('estado: "Libre", \n      observaciones: "Ruta turística operativa",\n      mantenimiento: "Sin mantenimiento programado"',
 'estado: tr(\'lpvias.statusOpen\',\'Libre\'), \n      observaciones: tr(\'lpvias.obs5\',\'Ruta turística operativa\'),\n      mantenimiento: tr(\'lpvias.noMaint\',\'Sin mantenimiento programado\')'),
# transport options
('tipo: "Jeep Willys", \n      disponibilidad: "Alta",', 'tipo: tr(\'lpvias.tJeep\',\'Jeep Willys\'), \n      disponibilidad: tr(\'lpvias.availHigh\',\'Alta\'),'),
('tipo: "Bus Intermunicipal", \n      disponibilidad: "Media",', 'tipo: tr(\'lpvias.tBus\',\'Bus Intermunicipal\'), \n      disponibilidad: tr(\'lpvias.availMed\',\'Media\'),'),
('tipo: "Taxi/Moto", \n      disponibilidad: "Alta",', 'tipo: tr(\'lpvias.tTaxi\',\'Taxi/Moto\'), \n      disponibilidad: tr(\'lpvias.availHigh\',\'Alta\'),'),
('tipo: "Vehículo Propio", \n      disponibilidad: "N/A",', 'tipo: tr(\'lpvias.tCar\',\'Vehículo Propio\'), \n      disponibilidad: "N/A",'),
('estado: "Operativo",\n      ruta: "Salento - Valle Cocora"', 'estado: tr(\'lpvias.operational\',\'Operativo\'),\n      ruta: "Salento - Valle Cocora"'),
('estado: "Operativo",\n      ruta: "Armenia - Salento"', 'estado: tr(\'lpvias.operational\',\'Operativo\'),\n      ruta: "Armenia - Salento"'),
('estado: "Operativo",\n      ruta: "Todas las rutas"', 'estado: tr(\'lpvias.operational\',\'Operativo\'),\n      ruta: tr(\'lpvias.allRoutes\',\'Todas las rutas\')'),
('estado: "Recomendado",\n      ruta: "Todas las rutas"', 'estado: tr(\'lpvias.recommended\',\'Recomendado\'),\n      ruta: tr(\'lpvias.allRoutes\',\'Todas las rutas\')'),
('precio: "Combustible",', 'precio: tr(\'lpvias.fuel\',\'Combustible\'),'),
# recommendations
('"Verifica el estado de las vías antes de viajar"', "tr('lpvias.rec1','Verifica el estado de las vías antes de viajar')"),
('"Usa transporte oficial y reconocido"', "tr('lpvias.rec2','Usa transporte oficial y reconocido')"),
('"Lleva suficiente combustible para rutas largas"', "tr('lpvias.rec3','Lleva suficiente combustible para rutas largas')"),
('"Conduce con precaución en zonas montañosas"', "tr('lpvias.rec4','Conduce con precaución en zonas montañosas')"),
('"Respecta las señales de tránsito y velocidades"', "tr('lpvias.rec5','Respecta las señales de tránsito y velocidades')"),
('"Tiene a mano números de emergencia"', "tr('lpvias.rec6','Tiene a mano números de emergencia')"),
# jsx
('<p>Cargando información de vías...</p>', "<p>{tr('lpvias.loading','Cargando información de vías...')}</p>"),
('<h1>Vías Salento Libres: Acceso Total y Transporte Operativo</h1>', "<h1>{tr('lpvias.title','Vías Salento Libres: Acceso Total y Transporte Operativo')}</h1>"),
('<p className="subtitle">Todas las vías principales hacia Salento están libres y operativas. Información actualizada sobre estado de carreteras, transporte y acceso.</p>',
 "<p className=\"subtitle\">{tr('lpvias.subtitle','Todas las vías principales hacia Salento están libres y operativas. Información actualizada sobre estado de carreteras, transporte y acceso.')}</p>"),
('<span>Última actualización: {viasData.ultimaActualizacion}</span>', "<span>{tr('lpvias.lastUpdate','Última actualización:')} {viasData.ultimaActualizacion}</span>"),
('aria-label="Cerrar"', "aria-label={tr('intl.close','Cerrar')}"),
('<span className="summary-label">Vías Libres</span>', "<span className=\"summary-label\">{tr('lpvias.roadsFree','Vías Libres')}</span>"),
('<span className="summary-label">Acceso Total</span>', "<span className=\"summary-label\">{tr('lpvias.fullAccess','Acceso Total')}</span>"),
('<span className="summary-label">Transporte</span>', "<span className=\"summary-label\">{tr('lpvias.transport','Transporte')}</span>"),
('<span className="summary-label">Rutas</span>', "<span className=\"summary-label\">{tr('lpvias.routes','Rutas')}</span>"),
('<h2>🛣️ Estado de Vías Principales</h2>', "<h2>{tr('lpvias.statusTitle','🛣️ Estado de Vías Principales')}</h2>"),
('<p className="section-description">Información actualizada sobre las carreteras principales</p>',
 "<p className=\"section-description\">{tr('lpvias.statusDesc','Información actualizada sobre las carreteras principales')}</p>"),
('<th>Ruta</th>', "<th>{tr('lpvias.colRoute','Ruta')}</th>"),
('<th>Distancia</th>', "<th>{tr('lpvias.colDistance','Distancia')}</th>"),
('<th>Tiempo</th>', "<th>{tr('lpvias.colTime','Tiempo')}</th>"),
('<th>Estado</th>', "<th>{tr('lpvias.colStatus','Estado')}</th>"),
('<th>Observaciones</th>', "<th>{tr('lpvias.colNotes','Observaciones')}</th>"),
('via.estado === \'Libre\' ? \'open\' : via.estado === \'Con precaución\' ? \'caution\' : \'closed\'',
 "via.estado === tr('lpvias.statusOpen','Libre') ? 'open' : via.estado === tr('lpvias.statusCaution','Con precaución') ? 'caution' : 'closed'"),
('via.mantenimiento !== "Sin mantenimiento programado"', "via.mantenimiento !== tr('lpvias.noMaint','Sin mantenimiento programado')"),
('<h2>🚗 Opciones de Transporte</h2>', "<h2>{tr('lpvias.transportTitle','🚗 Opciones de Transporte')}</h2>"),
('<p className="section-description">Transporte disponible y operativo para llegar a Salento</p>',
 "<p className=\"section-description\">{tr('lpvias.transportDesc','Transporte disponible y operativo para llegar a Salento')}</p>"),
('option.estado === \'Operativo\' || option.estado === \'Recomendado\' ? \'operational\' : \'warning\'',
 "option.estado === tr('lpvias.operational','Operativo') || option.estado === tr('lpvias.recommended','Recomendado') ? 'operational' : 'warning'"),
('<h2>📋 Recomendaciones para el Viaje</h2>', "<h2>{tr('lpvias.recTitle','📋 Recomendaciones para el Viaje')}</h2>"),
('<h2>📍 Puntos de Control y Ayuda</h2>', "<h2>{tr('lpvias.pointsTitle','📍 Puntos de Control y Ayuda')}</h2>"),
('<h3>Puesto de Control Armenia</h3>', "<h3>{tr('lpvias.point1','Puesto de Control Armenia')}</h3>"),
('<p>Información vial y asistencia en la entrada al Quindío</p>', "<p>{tr('lpvias.point1desc','Información vial y asistencia en la entrada al Quindío')}</p>"),
('<span className="point-status">Operativo 24/7</span>', "<span className=\"point-status\">{tr('lpvias.open247','Operativo 24/7')}</span>"),
('<h3>Puesto Salento</h3>', "<h3>{tr('lpvias.point2','Puesto Salento')}</h3>"),
('<p>Información turística y asistencia en el municipio</p>', "<p>{tr('lpvias.point2desc','Información turística y asistencia en el municipio')}</p>"),
('<span className="point-status">Operativo 8am-8pm</span>', "<span className=\"point-status\">{tr('lpvias.open8','Operativo 8am-8pm')}</span>"),
('<h3>INVIAS Quindío</h3>', "<h3>{tr('lpvias.point3','INVIAS Quindío')}</h3>"),
('<p>Coordinación vial departamental</p>', "<p>{tr('lpvias.point3desc','Coordinación vial departamental')}</p>"),
('<h2>¿Listo para Viajar a Salento?</h2>', "<h2>{tr('lpvias.ctaTitle','¿Listo para Viajar a Salento?')}</h2>"),
('''            Las vías están libres y el transporte operativo. Salento es accesible 
            y listo para recibir visitantes. Planifica tu viaje con tranquilidad.''',
 "            {tr('lpvias.ctaText','Las vías están libres y el transporte operativo. Salento es accesible y listo para recibir visitantes. Planifica tu viaje con tranquilidad.')}"),
('<span>Ver Rutas</span>', "<span>{tr('lpvias.viewRoutes','Ver Rutas')}</span>"),
('<span>Información Vial</span>', "<span>{tr('lpvias.roadInfo','Información Vial')}</span>"),
('<h3>Vías Salento - Salento a la Mano</h3>', "<h3>{tr('lpvias.footerTitle','Vías Salento - Salento a la Mano')}</h3>"),
('''            Información actualizada sobre el estado de vías y transporte hacia Salento. 
            Acceso garantizado, carreteras libres y opciones de transporte operativo.''',
 "            {tr('lpvias.footerText','Información actualizada sobre el estado de vías y transporte hacia Salento. Acceso garantizado, carreteras libres y opciones de transporte operativo.')}"),
]
miss = 0
for a, b in repl:
    if a not in s:
        print('MISS:', a[:70].replace('\n', ' '))
        miss += 1
    s = s.replace(a, b)
io.open(p, 'w', encoding='utf8').write(s)
print('misses:', miss)
