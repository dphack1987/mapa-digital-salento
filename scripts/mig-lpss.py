import io
p = 'src/components/LandingPageSalentoSeguro.tsx'
s = io.open(p, encoding='utf8').read()
s = s.replace("import { useState, useEffect } from 'react'",
"import { useState, useEffect } from 'react'\nimport translationService from '../services/translationService'\n\nconst tr = (key: string, fallback?: string): string => translationService.translate(key, fallback)")

repl = [
('estado: "Operativo" },','estado: tr(\'lpss.operational\',\'Operativo\') },'),
('horario: "24 horas"','horario: tr(\'lpss.h24\',\'24 horas\')'),
('horario: "Lun-Vie 8am-5pm"','horario: tr(\'lpss.hWork\',\'Lun-Vie 8am-5pm\')'),
('"Presencia policial en zonas turísticas"', "tr('lpss.m1','Presencia policial en zonas turísticas')"),
('"Iluminación adecuada en calles principales"', "tr('lpss.m2','Iluminación adecuada en calles principales')"),
('"Cámaras de seguridad en puntos estratégicos"', "tr('lpss.m3','Cámaras de seguridad en puntos estratégicos')"),
('"Coordinación con hoteles y negocios"', "tr('lpss.m4','Coordinación con hoteles y negocios')"),
('"Protocolos de emergencia establecidos"', "tr('lpss.m5','Protocolos de emergencia establecidos')"),
('"Monitoreo constante por autoridades locales"', "tr('lpss.m6','Monitoreo constante por autoridades locales')"),
('"Mantener pertenencias seguras y visibles"', "tr('lpss.r1','Mantener pertenencias seguras y visibles')"),
('"Usar cajeros automáticos solo en horarios diurnos"', "tr('lpss.r2','Usar cajeros automáticos solo en horarios diurnos')"),
('"Informar a alguien sobre tus planes de viaje"', "tr('lpss.r3','Informar a alguien sobre tus planes de viaje')"),
('"Llevar copia de documentos importantes"', "tr('lpss.r4','Llevar copia de documentos importantes')"),
('"Usar transporte oficial y reconocido"', "tr('lpss.r5','Usar transporte oficial y reconocido')"),
('"Seguir recomendaciones de locales"', "tr('lpss.r6','Seguir recomendaciones de locales')"),
('<p>Cargando información de seguridad...</p>', "<p>{tr('lpss.loading','Cargando información de seguridad...')}</p>"),
('<h1>Salento Seguro: Turismo Seguro y Autoridades Operativas</h1>', "<h1>{tr('lpss.title','Salento Seguro: Turismo Seguro y Autoridades Operativas')}</h1>"),
('<p className="subtitle">Salento es un destino seguro para el turismo. Conoce las medidas de seguridad, contactos de emergencia y recomendaciones para tu visita.</p>',
 "<p className=\"subtitle\">{tr('lpss.subtitle','Salento es un destino seguro para el turismo. Conoce las medidas de seguridad, contactos de emergencia y recomendaciones para tu visita.')}</p>"),
('<span>Última actualización: {seguridadData.ultimaActualizacion}</span>', "<span>{tr('lpss.lastUpdate','Última actualización:')} {seguridadData.ultimaActualizacion}</span>"),
('aria-label="Cerrar"', "aria-label={tr('intl.close','Cerrar')}"),
('<span className="summary-label">Nivel Seguridad</span>', "<span className=\"summary-label\">{tr('lpss.secLevel','Nivel Seguridad')}</span>"),
('<span className="summary-label">Turismo Activo</span>', "<span className=\"summary-label\">{tr('lpss.tourismActive','Turismo Activo')}</span>"),
('<span className="summary-label">Autoridades</span>', "<span className=\"summary-label\">{tr('lpss.authorities','Autoridades')}</span>"),
('<span className="summary-label">Monitoreo</span>', "<span className=\"summary-label\">{tr('lpss.monitoring','Monitoreo')}</span>"),
('<h2>Salento es un Destino Seguro</h2>', "<h2>{tr('lpss.msgTitle','Salento es un Destino Seguro')}</h2>"),
('''            La Alcaldía de Salento confirma que el municipio es seguro para el turismo. 
            Las autoridades locales están operativas y trabajando para garantizar la seguridad 
            de visitantes y residentes. No existen restricciones para el turismo.''',
 "            {tr('lpss.msgText','La Alcaldía de Salento confirma que el municipio es seguro para el turismo. Las autoridades locales están operativas y trabajando para garantizar la seguridad de visitantes y residentes. No existen restricciones para el turismo.')}"),
('<span className="authority">Alcaldía de Salento</span>', "<span className=\"authority\">{tr('lpea.authority','Alcaldía de Salento')}</span>"),
('<h2>📞 Contactos de Emergencia</h2>', "<h2>{tr('lpss.contactsTitle','📞 Contactos de Emergencia')}</h2>"),
('<p className="section-description">Autoridades y servicios de emergencia disponibles 24/7</p>',
 "<p className=\"section-description\">{tr('lpss.contactsDesc','Autoridades y servicios de emergencia disponibles 24/7')}</p>"),
("contacto.estado === 'Operativo' ? 'operational' : 'warning'", "contacto.estado === tr('lpss.operational','Operativo') ? 'operational' : 'warning'"),
('<span>Llamar</span>', "<span>{tr('lpss.call','Llamar')}</span>"),
('<h2>🛡️ Medidas de Seguridad Implementadas</h2>', "<h2>{tr('lpss.measuresTitle','🛡️ Medidas de Seguridad Implementadas')}</h2>"),
('<h2>📋 Recomendaciones para Turistas</h2>', "<h2>{tr('lpss.recTitle','📋 Recomendaciones para Turistas')}</h2>"),
('<h2>📍 Zonas Seguras en Salento</h2>', "<h2>{tr('lpss.zonesTitle','📍 Zonas Seguras en Salento')}</h2>"),
('<h3>Centro Histórico</h3>', "<h3>{tr('lpss.z1name','Centro Histórico')}</h3>"),
('<p>Zona principal con alta presencia policial y comercio seguro.</p>', "<p>{tr('lpss.z1desc','Zona principal con alta presencia policial y comercio seguro.')}</p>"),
('<span className="zone-status">Muy Seguro</span>', "<span className=\"zone-status\">{tr('lpss.verySafe','Muy Seguro')}</span>"),
('<h3>Zona Hotelera</h3>', "<h3>{tr('lpss.z2name','Zona Hotelera')}</h3>"),
('<p>Área de hoteles y hostales con vigilancia 24 horas.</p>', "<p>{tr('lpss.z2desc','Área de hoteles y hostales con vigilancia 24 horas.')}</p>"),
('<h3>Valle del Cocora</h3>', "<h3>{tr('lpss.z3name','Valle del Cocora')}</h3>"),
('<p>Área natural con guardaparques y rutas monitoreadas.</p>', "<p>{tr('lpss.z3desc','Área natural con guardaparques y rutas monitoreadas.')}</p>"),
('<span className="zone-status">Seguro</span>', "<span className=\"zone-status\">{tr('lpss.safe','Seguro')}</span>"),
('<h2>¿Visita Segura Garantizada?</h2>', "<h2>{tr('lpss.ctaTitle','¿Visita Segura Garantizada?')}</h2>"),
('''            Salento cuenta con todas las medidas de seguridad necesarias para garantizar 
            una visita segura y placentera. Las autoridades están comprometidas con el bienestar de los turistas.''',
 "            {tr('lpss.ctaText','Salento cuenta con todas las medidas de seguridad necesarias para garantizar una visita segura y placentera. Las autoridades están comprometidas con el bienestar de los turistas.')}"),
('<span>Emergencias</span>', "<span>{tr('lpss.emergencies','Emergencias')}</span>"),
('<span>Mapa Seguro</span>', "<span>{tr('lpss.safeMap','Mapa Seguro')}</span>"),
('<h3>Salento Seguro - Salento a la Mano</h3>', "<h3>{tr('lpss.footerTitle','Salento Seguro - Salento a la Mano')}</h3>"),
('''            Información oficial sobre seguridad en Salento. Medidas implementadas, 
            contactos de emergencia y recomendaciones para un turismo seguro.''',
 "            {tr('lpss.footerText','Información oficial sobre seguridad en Salento. Medidas implementadas, contactos de emergencia y recomendaciones para un turismo seguro.')}"),
]
miss = 0
for a, b in repl:
    if a not in s:
        print('MISS:', a[:70].replace('\n', ' '))
        miss += 1
    s = s.replace(a, b)
io.open(p, 'w', encoding='utf8').write(s)
print('misses:', miss)
