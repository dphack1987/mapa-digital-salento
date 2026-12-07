const fs = require('fs')
const edits = {
  'src/components/FeaturedHomeMenus.tsx': [
    ['<h2 id="home-featured-menus-title">Restaurantes con carta</h2>', '<h2 id="home-featured-menus-title">{tr(\'menus.title\', \'Restaurantes con carta\')}</h2>'],
    ['Ver todos <ArrowRight size={16} />', '{tr(\'menus.viewAll\', \'Ver todos\')} <ArrowRight size={16} />'],
    ['<Utensils size={14} aria-hidden="true" /> Menú destacado', '<Utensils size={14} aria-hidden="true" /> {tr(\'menus.featured\', \'Menú destacado\')}'],
  ],
  'src/components/home/HomeMap.tsx': [
    ['aria-label="Usar mi ubicación"', 'aria-label={tr(\'map.myLocation\', \'Usar mi ubicación\')}'],
    ['aria-label="Acercar mapa"', 'aria-label={tr(\'map.zoomIn\', \'Acercar mapa\')}'],
    ['aria-label="Alejar mapa"', 'aria-label={tr(\'map.zoomOut\', \'Alejar mapa\')}'],
  ],
  'src/components/NotificationsPanel.tsx': [
    ['aria-label="Marcar todas como leídas"', 'aria-label={tr(\'notif.markAll\', \'Marcar todas como leídas\')}'],
    ['aria-label="Marcar como leída"', 'aria-label={tr(\'notif.markRead\', \'Marcar como leída\')}'],
  ],
  'src/components/SupportCenter.tsx': [
    ['<h4>Acciones Rápidas</h4>', '<h4>{tr(\'support.quickActions\', \'Acciones Rápidas\')}</h4>'],
    ['placeholder="Ej: Hotel Camino Nacional, Plaza Principal"', 'placeholder={tr(\'support.locationPh\', \'Ej: Hotel Camino Nacional, Plaza Principal\')}'],
  ],
  'src/components/ErrorBoundary.tsx': [
    ['Algo salió mal', '{tr(\'error.title\', \'Algo salió mal\')}'],
  ],
  'src/components/FeatureCards.tsx': [
    ['Cómo funciona', '{tr(\'feature.how\', \'Cómo funciona\')}'],
  ],
}
for (const [f, subs] of Object.entries(edits)) {
  let s = fs.readFileSync(f, 'utf8')
  for (const [a, b] of subs) {
    if (!s.includes(a)) console.log('MISS', f, a.slice(0, 60))
    else s = s.split(a).join(b)
  }
  fs.writeFileSync(f, s)
  console.log('done', f)
}
