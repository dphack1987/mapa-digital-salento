# Instrucciones para Google Search Console

## 🎯 ¿Por qué configurar Google Search Console?

Google Search Console (GSC) es una herramienta gratuita de Google que te permite:
- **Monitorear el rendimiento** de tu sitio en la búsqueda de Google
- **Identificar problemas** de SEO y crawling
- **Ver qué keywords** te posicionan y cuánto tráfico generan
- **Enviar sitemaps** para mejorar la indexación
- **Recibir alertas** sobre problemas técnicos

**Beneficio directo para Salento a la Mano**:
- SEO orgánico actualmente bajo (26 usuarios)
- GSC mostrará qué keywords funcionan y cuáles no
- Permite optimizar basado en datos reales, no suposiciones

---

## 📋 Paso 1: Crear Cuenta en Google Search Console

### Requisitos previos:
- Una cuenta de Google (Gmail o Google Workspace)
- Acceso para verificar la propiedad del dominio

### Registro:
1. Visita: https://search.google.com/search-console/
2. Click en "Comenzar ahora" o "Add property"
3. Tienes dos opciones de verificación:

---

## 🔐 Paso 2: Verificar la Propiedad

### Opción A: Verificación por Prefijo de URL (Recomendado)

1. **Seleccionar "Prefijo de URL"**
2. **Ingresar**: `https://www.salentoalamano.com/`
3. **Click en "Continuar"**

4. **Método de verificación**: Seleccionar "Etiqueta HTML"
   - Google te proporcionará un meta tag como:
   ```html
   <meta name="google-site-verification" content="XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX" />
   ```

5. **Agregar código a index.html**
   - Abre: `index.html` en la raíz del proyecto
   - Agrega el meta tag en el `<head>` (línea ~127, junto con otras verificaciones):
   ```html
   <!-- Google Search Console Verification -->
   <meta name="google-site-verification" content="TU_CODIGO_AQUI" />
   ```

6. **Hacer commit y deploy**
   ```bash
   git add index.html
   git commit -m "Agregar verificación Google Search Console"
   git push origin master
   ```

7. **Click en "Verificar"** en GSC
   - Espera a que GitHub Pages actualice (usualmente 1-2 minutos)
   - Click en "Verificar"
   - Si el código está presente, la verificación será exitosa

### Opción B: Verificación por Dominio (Alternativa)

1. **Seleccionar "Dominio"**
2. **Ingresar**: `salentoalamano.com`
3. **Click en "Continuar"**

4. **Método de verificación**: DNS TXT
   - Google te proporcionará un registro TXT
   - Debes agregarlo a tu proveedor de DNS (GitHub Pages usa DNS externo)

5. **Nota**: Esta opción es más compleja si usas GitHub Pages. Recomendamos Opción A.

---

## 🗺️ Paso 3: Enviar Sitemap

### ¿Qué es un sitemap?
Un sitemap es un archivo XML que lista todas las páginas de tu sitio, ayudando a Google a descubrirlas más rápido.

### Enviar sitemap en GSC:

1. **Inicia sesión en GSC**
2. **Selecciona tu propiedad** (https://www.salentoalamano.com/)
3. **Click en "Sitemaps"** en el menú izquierdo
4. **Ingresar la URL del sitemap**:
   - Si tienes un sitemap generado: `sitemap.xml`
   - Si no, puedes usar: `sitemap.xml` (debes crearlo primero)

5. **Click en "Enviar"**

### Crear sitemap (si no existe):

1. **Crear archivo sitemap.xml** en la raíz del proyecto:
   ```xml
   <?xml version="1.0" encoding="UTF-8"?>
   <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
     <url>
       <loc>https://www.salentoalamano.com/</loc>
       <lastmod>2026-12-27</lastmod>
       <changefreq>daily</changefreq>
       <priority>1.0</priority>
     </url>
     <!-- Agregar más URLs según sea necesario -->
   </urlset>
   ```

2. **Agregar al repo y deploy**
   ```bash
   git add sitemap.xml
   git commit -m "Agregar sitemap.xml"
   git push origin master
   ```

---

## 📊 Paso 4: Configurar Configuración Internacional

### Configurar idiomas en GSC:

1. **Click en "Configuración"** en el menú izquierdo
2. **Seleccionar "Idiomas"**
3. **Agregar regiones de idioma**:
   - `es-CO` (Español - Colombia) - Predeterminado
   - `en` (Inglés)
   - `de` (Alemán)
   - `fr` (Francés)
   - `pt-BR` (Portugués - Brasil)
   - `it` (Italiano)
   - `zh-CN` (Chino simplificado)
   - `ru` (Ruso)

4. **Configurar hreflang**:
   - GSC detectará automáticamente los links hreflang en tu index.html
   - Verifica que no haya errores en la configuración

---

## 🔍 Paso 5: Explorar el Dashboard de GSC

### Secciones principales:

#### 1. Rendimiento (Performance)
- **Puntuación clave**: Clics, Impresiones, CTR, Posición promedio
- **Útil para**: Ver qué keywords generan tráfico
- **Acción**: Optimizar páginas con alta impresión pero bajo CTR

#### 2. Cobertura (Coverage)
- **Puntuación clave**: Páginas indexadas, errores de indexación
- **Útil para**: Detectar páginas que Google no encuentra
- **Acción**: Corregir errores de crawling

#### 3. Mejoras (Enhancements)
- **Puntuación clave**: Core Web Vitals, AMP, datos estructurados
- **Útil para**: Verificar SEO técnico
- **Acción**: Optimizar tiempo de carga y datos estructurados

#### 4. Experiencia de la página (Page Experience)
- **Puntuación clave**: Core Web Vitals, HTTPS, seguridad
- **Útil para**: Verificar experiencia de usuario
- **Acción**: Mejorar tiempos de carga si son lentos

---

## 🎯 Paso 6: Acciones Recomendadas para Salento a la Mano

### Semana 1:
- [ ] Verificar dominio en GSC
- [ ] Enviar sitemap
- [ ] Configurar idiomas
- [ ] Revisar cobertura inicial

### Semana 2:
- [ ] Analizar rendimiento de keywords
- [ ] Identificar páginas con alta impresión/bajo CTR
- [ ] Optimizar títulos y meta descriptions
- [ ] Revisar errores de crawling

### Semana 3:
- [ ] Monitorear cambios en tráfico orgánico
- [ ] Ajustar estrategia según datos
- [ ] Revisar datos estructurados (FAQ schema)
- [ ] Verificar que nuevas páginas Q&A están indexadas

### Semana 4:
- [ ] Evaluar impacto de cambios
- [ ] Planear siguientes optimizaciones
- [ ] Documentar aprendizajes

---

## 📈 Métricas Clave a Monitorear

### Para Salento a la Mano:

| Métrica | Actual | Meta 30 días | Meta 90 días |
|---------|--------|--------------|--------------|
| SEO orgánico (usuarios) | 26 | 50 (+92%) | 100 (+285%) |
| Impresiones totales | - | +50% | +100% |
| CTR promedio | - | 3% | 5% |
| Páginas indexadas | - | +20% | +50% |

---

## ⚠️ Problemas Comunes y Soluciones

### Problema: Verificación falla
**Solución**:
- Verifica que el meta tag esté exactamente como GSC lo proporciona
- Espera 1-2 minutos después del deploy
- Verifica que el código esté en el `<head>`, no en el `<body>`

### Problema: Sitemap no se envía
**Solución**:
- Verifica que el archivo sitemap.xml exista en la raíz
- Verifica que el XML sea válido (usa validador online)
- Verifica permisos de acceso al archivo

### Problema: Páginas no indexadas
**Solución**:
- Revisa "Cobertura" en GSC para ver errores
- Verifica que no haya `noindex` en meta tags
- Verifica que robots.txt permita el crawling

### Problema: Bajo CTR
**Solución**:
- Optimiza títulos de página
- Mejora meta descriptions
- Verifica que el contenido sea relevante para la keyword

---

## 📞 Soporte y Recursos

- **Documentación oficial**: https://developers.google.com/search/docs
- **Foro de ayuda**: https://support.google.com/webmasters/
- **YouTube Channel**: https://www.youtube.com/channel/UCw7FzT1DkQpOY8ZPd8yf0Q
- **Twitter**: @searchliaison

---

## 🔄 Próximos Pasos

### Después de configurar GSC:

1. **Monitorear semanalmente**:
   - Revisar rendimiento de keywords
   - Detectar nuevos errores de crawling
   - Ajustar estrategia según datos

2. **Optimizar continuamente**:
   - Basar cambios en datos reales
   - No adivinar, usar datos de GSC
   - Priorizar páginas con mayor potencial

3. **Expandir sitemap**:
   - Agregar nuevas páginas a sitemap.xml
   - Enviar sitemap actualizado
   - Monitorear indexación

---

## 📋 Checklist Completo

### Configuración Inicial:
- [ ] Crear cuenta GSC
- [ ] Verificar dominio (meta tag en index.html)
- [ ] Deploy cambios
- [ ] Confirmar verificación exitosa
- [ ] Enviar sitemap
- [ ] Configurar idiomas
- [ ] Revisar cobertura inicial

### Optimización:
- [ ] Analizar rendimiento de keywords
- [ ] Identificar páginas con alta impresión/bajo CTR
- [ ] Optimizar títulos y meta descriptions
- [ ] Revisar errores de crawling
- [ ] Monitorear Core Web Vitals
- [ ] Verificar datos estructurados

### Monitoreo Continuo:
- [ ] Revisar GSC semanalmente
- [ ] Ajustar estrategia según datos
- [ ] Documentar cambios y resultados
- [ ] Agregar nuevas páginas a sitemap

---

**Fecha de creación**: 27 de diciembre de 2026
**Última actualización**: 27 de diciembre de 2026
**Versión**: 1.0
