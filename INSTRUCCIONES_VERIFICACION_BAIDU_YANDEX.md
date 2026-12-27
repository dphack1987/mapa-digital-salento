# Instrucciones de Verificación - Baidu y Yandex

## 🇨🇳 Verificación en Baidu (China)

### ¿Por qué verificar en Baidu?
- Baidu es el motor de búsqueda #1 en China (70%+ del mercado)
- Miles de turistas chinos visitan Colombia anualmente
- Esencial para SEO internacional en el mercado asiático

### Paso 1: Registro en Baidu Webmaster Tools

1. **Crear cuenta Baidu**
   - Visita: https://ziyuan.baidu.com/
   - Necesitarás un número de teléfono chino para SMS de verificación
   - Si no tienes número chino, considera usar un servicio virtual o contactar a un partner en China

2. **Verificar identidad**
   - Sube documento de identidad (pasaporte o cédula)
   - Espera aprobación (usualmente 1-2 días hábiles)

### Paso 2: Agregar tu sitio

1. **Inicia sesión en Baidu Webmaster Tools**
   - URL: https://ziyuan.baidu.com/site/

2. **Agregar propiedad**
   - Click en "添加网站" (Agregar sitio)
   - Ingresa: `https://www.salentoalamano.com`
   - Método de verificación: **Código HTML** (recomendado)

### Paso 3: Obtener código de verificación

1. **Selecciona método de verificación HTML**
   - Baidu te proporcionará un código como: `baidu-site-verification: código_xxxxxxxxxx`

2. **Agregar código a index.html**
   - Abre: `index.html` en la raíz del proyecto
   - Agrega el meta tag en el `<head>` (línea ~127, junto con Google verification):

```html
<!-- Baidu Verification -->
<meta name="baidu-site-verification" content="TU_CODIGO_AQUI" />
```

### Paso 4: Confirmar verificación

1. **Hacer commit y deploy**
   ```bash
   git add index.html
   git commit -m "Agregar verificación Baidu"
   git push origin master
   ```

2. **Verificar en Baidu**
   - Vuelve a Baidu Webmaster Tools
   - Click en "验证" (Verificar)
   - Baidu verificará que el código está presente

### Paso 5: Configurar sitemap

1. **Enviar sitemap a Baidu**
   - URL: https://ziyuan.baidu.com/linksubmit/index
   - Ingresa: `https://www.salentoalamano.com/sitemap.xml`
   - Baidu crawlerá tu sitemap automáticamente

### Recursos Adicionales

- **Documentación oficial**: https://ziyuan.baidu.com/college/courseinfo?id=267
- **Soporte Baidu**: https://ziyuan.baidu.com/support/
- **Guía en inglés**: https://www.beyondbeijing.com/how-to-verify-website-on-baidu/

---

## 🇷🇺 Verificación en Yandex (Rusia)

### ¿Por qué verificar en Yandex?
- Yandex es el motor de búsqueda #1 en Rusia y países de habla rusa
- Turistas rusos visitan Colombia cada año
- Importante para SEO en Europa del Este

### Paso 1: Registro en Yandex Webmaster

1. **Crear cuenta Yandex**
   - Visita: https://webmaster.yandex.com/
   - Puedes usar tu cuenta de Google/Apple para registro rápido
   - O crear cuenta Yandex con email

2. **Verificar email**
   - Yandex enviará código de verificación a tu email
   - Ingresa el código para activar la cuenta

### Paso 2: Agregar tu sitio

1. **Inicia sesión en Yandex Webmaster**
   - URL: https://webmaster.yandex.com/

2. **Agregar propiedad**
   - Click en "Agregar sitio"
   - Ingresa: `https://www.salentoalamano.com`
   - Selecciona método de verificación: **Meta tag** (recomendado)

### Paso 3: Obtener código de verificación

1. **Seleccionar método de verificación Meta tag**
   - Yandex te proporcionará un código como: `<meta name="yandex-verification" content="xxxxxxxxxxxx" />`

2. **Agregar código a index.html**
   - Abre: `index.html` en la raíz del proyecto
   - Agrega el meta tag en el `<head>` (línea ~138, junto con otras verificaciones):

```html
<!-- Yandex Verification -->
<meta name="yandex-verification" content="TU_CODIGO_AQUI" />
```

### Paso 4: Confirmar verificación

1. **Hacer commit y deploy**
   ```bash
   git add index.html
   git commit -m "Agregar verificación Yandex"
   git push origin master
   ```

2. **Verificar en Yandex**
   - Vuelve a Yandex Webmaster
   - Click en "Verificar"
   - Yandex verificará que el código está presente

### Paso 5: Configurar sitemap

1. **Enviar sitemap a Yandex**
   - En Yandex Webmaster, ve a "Sitemaps"
   - Ingresa: `https://www.salentoalamano.com/sitemap.xml`
   - Yandex crawlerá tu sitemap automáticamente

### Paso 6: Configurar robots.txt

Asegúrate que `robots.txt` permite a Yandex:

```txt
User-agent: Yandex
Allow: /

User-agent: *
Allow: /
```

### Recursos Adicionales

- **Documentación oficial**: https://yandex.com/support/webmaster/
- **Guía de verificación**: https://yandex.com/support/webmaster/verification.html
- **Soporte Yandex**: https://yandex.com/support/webmaster/general/

---

## 📋 Checklist Completo de Verificación

### Baidu Checklist
- [ ] Crear cuenta Baidu con número chino
- [ ] Verificar identidad en Baidu
- [ ] Agregar sitio en Baidu Webmaster Tools
- [ ] Obtener código de verificación HTML
- [ ] Agregar meta tag a index.html
- [ ] Deploy cambios a GitHub Pages
- [ ] Confirmar verificación en Baidu
- [ ] Enviar sitemap a Baidu
- [ ] Configurar robots.txt para Baidu

### Yandex Checklist
- [ ] Crear cuenta Yandex
- [ ] Verificar email
- [ ] Agregar sitio en Yandex Webmaster
- [ ] Obtener código de verificación meta tag
- [ ] Agregar meta tag a index.html
- [ ] Deploy cambios a GitHub Pages
- [ ] Confirmar verificación en Yandex
- [ ] Enviar sitemap a Yandex
- [ ] Configurar robots.txt para Yandex

---

## ⚠️ Notas Importantes

### Baidu
- **Requiere número chino**: Si no tienes, considera servicios virtuales o partner local
- **Lenguaje**: La interfaz está en chino, usa traductor del navegador
- **Tiempo de aprobación**: Puede tomar 1-3 días hábiles
- **Content restrictions**: Baidu puede bloquear contenido considerado "sensible"

### Yandex
- **No requiere número especial**: Cualquier email funciona
- **Lenguaje**: Interfaz disponible en inglés y ruso
- **Tiempo de verificación**: Generalmente instantáneo
- **Más flexible**: Menos restricciones de contenido que Baidu

---

## 🚀 Próximos Pasos Después de Verificación

### Para ambos motores:
1. **Monitorear indexing**
   - Revisa qué páginas están indexadas
   - Identifica errores de crawling

2. **Optimizar para SEO local**
   - Asegúrate que la información de contacto esté en chino/ruso
   - Considera versión localizada del sitio

3. **Monitorear tráfico**
   - Usa los analytics de cada plataforma
   - Identifica qué keywords funcionan

4. **Ajustar estrategia**
   - Basa decisiones en datos reales
   - Optimiza contenido según comportamiento de usuarios

---

## 📞 Soporte

Si encuentras problemas:

- **Baidu**: https://ziyuan.baidu.com/support/
- **Yandex**: https://yandex.com/support/webmaster/
- **Comunidad**: Foros de SEO internacional

---

**Fecha de creación**: 27 de diciembre de 2026
**Última actualización**: 27 de diciembre de 2026
**Versión**: 1.0
