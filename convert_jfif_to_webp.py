#!/usr/bin/env python3
"""Convertir todas las imagenes .jfif a WebP para mejor rendimiento"""

from PIL import Image
import os
from pathlib import Path

# Directorio de imagenes
source_dir = r"C:\Users\Gloria\Documents\mapa-salento-2026\salento-mapa-turistico-CLON\imagenes-salento"

# Encontrar todos los archivos .jfif
jfif_files = list(Path(source_dir).glob("*.jfif"))

print(f"Encontrados {len(jfif_files)} archivos .jfif para convertir\n")

converted = 0
skipped = 0

for jfif_path in jfif_files:
    webp_path = jfif_path.with_suffix('.webp')
    
    # Si ya existe WebP, saltar
    if webp_path.exists():
        print(f"OMITIDO: {jfif_path.name} -> WebP ya existe")
        skipped += 1
        continue
    
    try:
        img = Image.open(jfif_path)
        
        # Convertir a RGB si es necesario (para JFIF que puede ser CMYK)
        if img.mode in ('RGBA', 'P', 'LA'):
            img = img.convert('RGB')
        elif img.mode == 'CMYK':
            img = img.convert('RGB')
        
        # Guardar como WebP
        img.save(webp_path, 'WEBP', quality=85, method=6)
        
        # Comparar tamaños
        original_size = jfif_path.stat().st_size
        new_size = webp_path.stat().st_size
        savings = (1 - new_size / original_size) * 100
        
        print(f"OK: {jfif_path.name} -> {webp_path.name}")
        print(f"   Tamanio: {original_size/1024:.1f}KB -> {new_size/1024:.1f}KB ({savings:.1f}% ahorro)")
        converted += 1
        
    except Exception as e:
        print(f"ERROR: {jfif_path.name} - {e}")

print(f"\nResumen:")
print(f"  Convertidos: {converted}")
print(f"  Omitidos (ya existian): {skipped}")
print(f"  Total procesados: {len(jfif_files)}")
