import io
p = 'src/components/LandingPageHoteles.tsx'
s = io.open(p, encoding='utf8').read()
s = s.replace("import { useState, useEffect } from 'react'",
"import { useState, useEffect } from 'react'\nimport translationService from '../services/translationService'\n\nconst tr = (key: string, fallback?: string): string => translationService.translate(key, fallback)")

# categorias first (before svc swallows "Económico")
s = s.replace('{ nombre: "Lujo", count: 2', "{ nombre: tr('lph.catLuxury','Lujo'), count: 2")
s = s.replace('{ nombre: "Premium", count: 3', "{ nombre: tr('lph.catPremium','Premium'), count: 3")
s = s.replace('{ nombre: "Económico", count: 1', "{ nombre: tr('lph.catBudget','Económico'), count: 1")

# service name mapping -> shared keys
svc = {
 '"Spa"': "tr('lph.svcSpa','Spa')",
 '"Restaurante"': "tr('lph.svcRestaurant','Restaurante')",
 '"Desayuno incluido"': "tr('lph.svcBreakfastInc','Desayuno incluido')",
 '"Vista montaña"': "tr('lph.svcMountainView','Vista montaña')",
 '"Bienestar"': "tr('lph.svcWellness','Bienestar')",
 '"Naturaleza"': "tr('lph.svcNature','Naturaleza')",
 '"Gastronomía"': "tr('lph.svcGastronomy','Gastronomía')",
 '"Río privado"': "tr('lph.svcPrivateRiver','Río privado')",
 '"Masajes"': "tr('lph.svcMassages','Masajes')",
 '"Plan Pareja"': "tr('lph.svcCouplePlan','Plan Pareja')",
 '"Desayuno"': "tr('lph.svcBreakfast','Desayuno')",
 '"Chimenea"': "tr('lph.svcFireplace','Chimenea')",
 '"Cafetera"': "tr('lph.svcCoffeeFarm','Cafetera')",
 '"Senderismo"': "tr('lpvc.hiking','Senderismo')",
 '"Vista panorámica"': "tr('lph.svcPanoramic','Vista panorámica')",
 '"Jacuzzi"': "tr('lph.svcJacuzzi','Jacuzzi')",
 '"Vista Valle"': "tr('lph.svcValleyView','Vista Valle')",
 '"Terraza"': "tr('lph.svcTerrace','Terraza')",
 '"Parqueadero"': "tr('lph.svcParking','Parqueadero')",
 '"Económico"': "tr('lph.svcBudget','Económico')",
 '"Cocina compartida"': "tr('lph.svcSharedKitchen','Cocina compartida')",
 '"Jardín"': "tr('lph.svcGarden','Jardín')",
}
for a, b in svc.items():
    s = s.replace(a, b)

s = s.replace('estado: "Abierto"', "estado: tr('lph.open','Abierto')")

repl = [
('<p>Cargando información de hoteles...</p>', "<p>{tr('lph.loading','Cargando información de hoteles...')}</p>"),
('<h1>Hoteles Abiertos en Salento: Alojamiento Disponible y Reservas</h1>', "<h1>{tr('lph.title','Hoteles Abiertos en Salento: Alojamiento Disponible y Reservas')}</h1>"),
('<p className="subtitle">Encuentra el alojamiento perfecto en Salento. Hoteles, hostales y posadas operativos con disponibilidad confirmada.</p>',
 "<p className=\"subtitle\">{tr('lph.subtitle','Encuentra el alojamiento perfecto en Salento. Hoteles, hostales y posadas operativos con disponibilidad confirmada.')}</p>"),
('<span>Última actualización: {hotelesData.ultimaActualizacion}</span>', "<span>{tr('lph.lastUpdate','Última actualización:')} {hotelesData.ultimaActualizacion}</span>"),
('aria-label="Cerrar"', "aria-label={tr('intl.close','Cerrar')}"),
('<span className="summary-label">Hoteles Abiertos</span>', "<span className=\"summary-label\">{tr('lpea.openHotels','Hoteles Abiertos')}</span>"),
('<span className="summary-value">Sí</span>', "<span className=\"summary-value\">{tr('lpvc.yes','Sí')}</span>"),
('<span className="summary-label">Camas Disponibles</span>', "<span className=\"summary-label\">{tr('lph.availableBeds','Camas Disponibles')}</span>"),
('<span className="summary-label">Reserva Online</span>', "<span className=\"summary-label\">{tr('lph.onlineBooking','Reserva Online')}</span>"),
('<span className="summary-label">Opciones</span>', "<span className=\"summary-label\">{tr('lph.options','Opciones')}</span>"),
('<h2>🏨 Categorías de Alojamiento</h2>', "<h2>{tr('lph.catsTitle','🏨 Categorías de Alojamiento')}</h2>"),
('<span className="category-count">{cat.count} hoteles</span>', "<span className=\"category-count\">{cat.count} {tr('lph.hotelsWord','hoteles')}</span>"),
('<h2>🏠 Hoteles Disponibles</h2>', "<h2>{tr('lph.availableTitle','🏠 Hoteles Disponibles')}</h2>"),
('<p className="section-description">Alojamiento operativo con disponibilidad confirmada</p>',
 "<p className=\"section-description\">{tr('lph.availableDesc','Alojamiento operativo con disponibilidad confirmada')}</p>"),
("hotel.estado === 'Abierto' ? 'open' : 'closed'", "hotel.estado === tr('lph.open','Abierto') ? 'open' : 'closed'"),
('<span className="price-period">por noche</span>', "<span className=\"price-period\">{tr('lph.perNight','por noche')}</span>"),
('<span>Capacidad: {hotel.capacidad}</span>', "<span>{tr('lpea.capacity','Capacidad:')} {hotel.capacidad}</span>"),
('<h4>Servicios:</h4>', "<h4>{tr('lpea.services','Servicios:')}</h4>"),
('{servicio === \'WiFi\' && <Wifi size={12} />}', "{servicio === 'WiFi' && <Wifi size={12} />}"),
('{servicio === \'Desayuno incluido\' && <Coffee size={12} />}', "{servicio === tr('lph.svcBreakfastInc','Desayuno incluido') && <Coffee size={12} />}"),
('{servicio === \'Spa\' && <Star size={12} />}', "{servicio === tr('lph.svcSpa','Spa') && <Star size={12} />}"),
('{servicio === \'Vista montaña\' && <MapPin size={12} />}', "{servicio === tr('lph.svcMountainView','Vista montaña') && <MapPin size={12} />}"),
('<span>Contactar</span>', "<span>{tr('lpea.contact','Contactar')}</span>"),
('<span>Reservar</span>', "<span>{tr('nav.book','Reservar')}</span>"),
('<h2>📋 Recomendaciones para Reserva</h2>', "<h2>{tr('lph.recTitle','📋 Recomendaciones para Reserva')}</h2>"),
('<p>Reserva con anticipación, especialmente en temporadas altas</p>', "<p>{tr('lph.rec1','Reserva con anticipación, especialmente en temporadas altas')}</p>"),
('<p>Verifica políticas de cancelación antes de reservar</p>', "<p>{tr('lph.rec2','Verifica políticas de cancelación antes de reservar')}</p>"),
('<p>Confirma disponibilidad directamente con el hotel</p>', "<p>{tr('lph.rec3','Confirma disponibilidad directamente con el hotel')}</p>"),
('<p>Pregunta por paquetes especiales o descuentos</p>', "<p>{tr('lph.rec4','Pregunta por paquetes especiales o descuentos')}</p>"),
('<h2>¿Listo para Reservar tu Alojamiento?</h2>', "<h2>{tr('lph.ctaTitle','¿Listo para Reservar tu Alojamiento?')}</h2>"),
('''            Salento cuenta con variedad de opciones de alojamiento para todos los presupuestos. 
            Desde hoteles de lujo hasta hostales económicos, encuentra el lugar perfecto para tu estadía.''',
 "            {tr('lph.ctaText','Salento cuenta con variedad de opciones de alojamiento para todos los presupuestos. Desde hoteles de lujo hasta hostales económicos, encuentra el lugar perfecto para tu estadía.')}"),
('<span>Contactar Hoteles</span>', "<span>{tr('lph.contactHotels','Contactar Hoteles')}</span>"),
('<span>Ver en Mapa</span>', "<span>{tr('lph.viewOnMap','Ver en Mapa')}</span>"),
('<h3>Hoteles Salento - Salento a la Mano</h3>', "<h3>{tr('lph.footerTitle','Hoteles Salento - Salento a la Mano')}</h3>"),
('''            Guía completa de alojamiento en Salento. Hoteles abiertos, disponibilidad, 
            precios y servicios. Encuentra el lugar perfecto para tu estadía en el Eje Cafetero.''',
 "            {tr('lph.footerText','Guía completa de alojamiento en Salento. Hoteles abiertos, disponibilidad, precios y servicios. Encuentra el lugar perfecto para tu estadía en el Eje Cafetero.')}"),
]
miss = 0
for a, b in repl:
    if a not in s:
        print('MISS:', a[:70].replace('\n', ' '))
        miss += 1
    s = s.replace(a, b)
io.open(p, 'w', encoding='utf8').write(s)
print('misses:', miss)
