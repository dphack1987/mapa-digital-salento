import io, re

T = {
'en': {'svcStrip.aria':'Services available in Salento','svcStrip.label':'Services','svcStrip.delivery':'Deliveries','svcStrip.transport':'Transport','svcStrip.booking':'Bookings','svcStrip.coffee':'Premium coffee','svcStrip.directory':'Directory','svcStrip.map':'Map + AR','svcStrip.assistant':'Assistant'},
'fr': {'svcStrip.aria':'Services disponibles à Salento','svcStrip.label':'Services','svcStrip.delivery':'Livraisons','svcStrip.transport':'Transport','svcStrip.booking':'Réservations','svcStrip.coffee':'Café premium','svcStrip.directory':'Annuaire','svcStrip.map':'Carte + RA','svcStrip.assistant':'Assistant'},
'de': {'svcStrip.aria':'Verfügbare Dienste in Salento','svcStrip.label':'Dienste','svcStrip.delivery':'Lieferungen','svcStrip.transport':'Transport','svcStrip.booking':'Buchungen','svcStrip.coffee':'Premium-Kaffee','svcStrip.directory':'Verzeichnis','svcStrip.map':'Karte + AR','svcStrip.assistant':'Assistent'},
'pt': {'svcStrip.aria':'Serviços disponíveis em Salento','svcStrip.label':'Serviços','svcStrip.delivery':'Entregas','svcStrip.transport':'Transporte','svcStrip.booking':'Reservas','svcStrip.coffee':'Café premium','svcStrip.directory':'Diretório','svcStrip.map':'Mapa + RA','svcStrip.assistant':'Assistente'},
'it': {'svcStrip.aria':'Servizi disponibili a Salento','svcStrip.label':'Servizi','svcStrip.delivery':'Consegne','svcStrip.transport':'Trasporti','svcStrip.booking':'Prenotazioni','svcStrip.coffee':'Caffè premium','svcStrip.directory':'Elenco','svcStrip.map':'Mappa + RA','svcStrip.assistant':'Assistente'},
'zh': {'svcStrip.aria':'萨伦托可用服务','svcStrip.label':'服务','svcStrip.delivery':'外送','svcStrip.transport':'交通','svcStrip.booking':'预订','svcStrip.coffee':'精品咖啡','svcStrip.directory':'名录','svcStrip.map':'地图+AR','svcStrip.assistant':'助手'},
}
tsx = io.open('src/App.tsx', encoding='utf8').read()
es = {}
for m in re.finditer(r"t\('((?:svcStrip)\.[^']+)',\s*'([^']*)'\)", tsx):
    es[m.group(1)] = m.group(2)
print('es keys:', len(es))
T['es'] = es

p = 'src/services/translationGaps.ts'
s = io.open(p, encoding='utf8').read()
dictRe = re.compile(r"const (es|en|fr|de|pt|it|zh): TranslationDict = \{([\s\S]*?)\n\}")
count = 0
def repl(m):
    global count
    lang, body = m.group(1), m.group(2)
    entries = T.get(lang)
    if not entries:
        return m.group(0)
    lines = []
    for k, v in entries.items():
        if re.search(r"'" + re.escape(k) + r"'\s*:", body):
            continue
        esc = v.replace('\\', '\\\\').replace("'", "\\'")
        lines.append("  '%s': '%s'," % (k, esc))
    count += len(lines)
    return "const %s: TranslationDict = {%s\n%s\n}" % (lang, body, '\n'.join(lines))
s2 = dictRe.sub(repl, s)
io.open(p, 'w', encoding='utf8').write(s2)
print('injected', count)
