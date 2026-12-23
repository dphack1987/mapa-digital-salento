#!/usr/bin/env python3
"""Convertir destinos-75.png a WebP en múltiples tamaños"""

from PIL import Image
import os

# Rutas
source_path = r"C:\Users\Gloria\Documents\mapa-salento-2026\salento-mapa-turistico-CLON\imagenes-salento\destinos-75.png"
output_dir = r"C:\Users\Gloria\Documents\mapa-salento-2026\salento-mapa-turistico-CLON\imagenes-salento"

# Tamaños a generar
sizes = [
    (400, "destinos-75-400.webp"),
    (800, "destinos-75-800.webp"),
    (None, "destinos-75.webp")  # Original
]

print(f"Cargando imagen: {source_path}")
img = Image.open(source_path)
print(f"Imagen original: {img.size} px")

for width, filename in sizes:
    output_path = os.path.join(output_dir, filename)
    
    if width:
        # Redimensionar manteniendo aspect ratio
        ratio = width / img.width
        new_height = int(img.height * ratio)
        resized = img.resize((width, new_height), Image.Resampling.LANCZOS)
        print(f"Guardando {filename}: {width}x{new_height}")
        resized.save(output_path, 'WEBP', quality=85, method=6)
    else:
        # Guardar original
        print(f"Guardando {filename}: original {img.size}")
        img.save(output_path, 'WEBP', quality=85, method=6)

print("\n✅ Conversión completada!")
