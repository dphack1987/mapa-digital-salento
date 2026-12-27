# Panoramas 360° - Configuración y Guía

## Estado Actual
Los panoramas 360° están usando imágenes placeholder. Para reemplazar con panoramas reales, sigue esta guía.

## Directorio de Panoramas
```
public/panoramas-360/
├── README.md (este archivo)
├── calle-real-360.jpg (placeholder)
├── valle-cocora-360.jpg (placeholder)
├── mirador-cruz-360.jpg (placeholder)
├── plaza-bolivar-360.jpg (placeholder)
└── finca-cafe-360.jpg (placeholder)
```

## Cómo Capturar Panoramas 360°

### Opción 1: Usar Smartphone (iPhone/Android)
1. Abre la app de cámara
2. En iPhone: Usa el modo "Panorama" (Pano)
3. En Android: Usa el modo "Panorama 360°" (varía por modelo)
4. Gira lentamente 360° para capturar
5. Guarda como JPG de alta calidad

### Opción 2: Usar App de 360°
Apps recomendadas:
- **Google Street View** (gratis)
- **360 Panorama** (gratis)
- **Insta360** (si tienes cámara 360)
- **Photosynth** (Microsoft)

### Opción 3: Usar Cámara 360°
Cámaras recomendadas:
- Insta360 One X2 (~$300)
- Ricoh Theta V (~$200)
- Samsung Gear 360 (~$100 usado)

## Procesamiento de Imágenes

### Requisitos Técnicos
- **Formato**: JPG o PNG
- **Resolución**: Mínimo 4096x2048 (4K recomendado)
- **Relación de aspecto**: 2:1 (equirectangular)
- **Tamaño máximo**: 10MB (optimizado para web)

### Optimización
```bash
# Usar ImageMagick para optimizar
convert input.jpg -resize 4096x2048 -quality 85 output.jpg
```

### Conversión a Equirectangular
Si tu imagen no es equirectangular, usa:
- **Hugin** (gratis): Herramienta de stitching
- **PTGui** (pago): Software profesional
- **PhotoSphere Converter** (gratis): Para fotos de Android

## Mapeo de Capítulos a Panoramas

| Capítulo | Panorama | Ubicación Sugerida | Hora Ideal |
|----------|-----------|-------------------|-------------|
| Origen Arriero | calle-real-360.jpg | Calle Real, desde la plaza | 7:00 AM (luz dorada) |
| Arquitectura Bahareque | calle-real-360.jpg | Calle Real, medio de la calle | 10:00 AM |
| Miradores y Cordillera | mirador-cruz-360.jpg | Mirador Alto de la Cruz | 5:00 PM (atardecer) |
| Valle de Cocora | valle-cocora-360.jpg | Valle del Cocora, inicio del sendero | 8:00 AM (despejado) |
| Plaza Bolívar | plaza-bolivar-360.jpg | Plaza Bolívar, centro | 6:00 PM (iluminado) |
| Finca Cafetera | finca-cafe-360.jpg | Finca cafetera, patio | 9:00 AM |

## Hotspots por Panorama

### Calle Real
- Plaza Bolívar (centro)
- Iglesia (al fondo)
- Balcones tradicionales (ambos lados)
- Tiendas de artesanía

### Valle del Cocora
- Inicio del sendero
- Palmas de cera (al fondo)
- Río Quindío
- Mirador natural

### Mirador Alto de la Cruz
- Pueblo (vista hacia abajo)
- Valle del Quindío
- Cordillera Central
- Sendero de acceso

### Plaza Bolívar
- Monumento
- Jeeps Willys
- Restaurantes alrededor
- Iglesia principal

### Finca Cafetera
- Área de secado
- Cafetal
- Beneficiadero
- Área de catación

## Coordenadas para Hotspots

Para convertir coordenadas de latitud/longitud a yaw/pitch para Three.js:

```javascript
// Ejemplo para Calle Real
const salentoPlaza = { lat: 4.6370, lng: -75.5705 }
const lugarHotspot = { lat: 4.6372, lng: -75.5708 }

// Calcular bearing (yaw)
const bearing = calculateBearing(salentoPlaza, lugarHotspot)

// Calcular pitch
const pitch = calculatePitch(salentoPlaza, lugarHotspot)
```

## Verificación de Panoramas

### Checklist
- [ ] La imagen cubre 360° horizontal
- [ ] No hay costuras visibles
- [ ] La exposición es uniforme
- [ ] No hay ghosting (personas moviéndose)
- [ ] El horizonte está recto
- [ ] El tamaño es < 10MB
- [ ] La resolución es ≥ 4096x2048

### Testing
1. Abre el panorama en PanoramaViewer
2. Verifica que la esfera se ve correcta
3. Verifica que no hay distorsión
4. Verifica que hotspots aparecen en posición correcta
5. Verifica en mobile y desktop

## Reemplazo de Imágenes

1. Captura tu panorama 360°
2. Optimiza la imagen (sigue el proceso arriba)
3. Nombra el archivo según el mapeo (ej: calle-real-360.jpg)
4. Reemplaza el archivo en `public/panoramas-360/`
5. Actualiza las URLs en `src/components/Salento360Editorial.tsx`
6. Commit y deploy

## Recursos

### Tutoriales
- [Google Street View - Capturar panoramas](https://www.google.com/streetview/hands-on/)
- [Three.js - Panoramas 360](https://threejs.org/docs/#manual/en/introduction/Creating-a-scene)
- [ImageMagick - Optimización](https://imagemagick.org/)

### Herramientas
- [Hugin](https://hugin.sourceforge.io/) - Stitching gratuito
- [PTGui](https://www.ptgui.com/) - Stitching profesional
- [Krpano](https://krpano.com/) - Viewer avanzado (opcional)

## Notas Importantes

- **Legal**: Asegúrate de tener permiso para capturar y publicar panoramas de propiedades privadas
- **Copyright**: Si usas panoramas de otros, da atribución
- **Calidad**: Mejor calidad baja que alta que carga lento
- **Múltiples versiones**: Considera capturar 2-3 versiones (mañana, tarde, noche) para diferenciar

## Soporte

Si tienes problemas con:
- Captura de panoramas
- Procesamiento de imágenes
- Integración con PanoramaViewer
- Coordenadas de hotspots

Contacta al equipo de desarrollo o revisa la documentación de Three.js.
