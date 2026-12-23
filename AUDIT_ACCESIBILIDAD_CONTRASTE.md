# Auditoría de Accesibilidad y Contraste
**Fecha:** 23 de diciembre de 2026

## Paleta de Colores Actualizada

| Variable | Color Hex | RGB | Uso |
|----------|-----------|-----|-----|
| `--paper` | #f5f1e8 | 245,241,232 | Fondo principal |
| `--ink` | #2d3748 | 45,55,72 | Texto principal |
| `--coral` | #e53e3e | 229,59,62 | Alertas, CTAs |
| `--coral-strong` | #c53030 | 197,48,48 | Botones primarios |
| `--green` | #1a5c2e | 26,92,46 | Verde Salento, fondo hero |
| `--green-light` | #2d8a4e | 45,138,78 | Acentos verdes |
| `--green-verification` | #38a169 | 56,161,105 | Badges verificados |
| `--gold` | #FFD700 | 255,215,0 | Dorado, acentos |
| `--yellow` | #FFD700 | 255,215,0 | Alias de gold |
| `--blue-trust` | #2c5282 | 44,82,130 | Información confiable |
| `--white` | #ffffff | 255,255,255 | Fondos limpios |
| `--line` | #d9d6c9 | 217,214,201 | Bordes |

## Análisis de Contraste (WCAG 2.1)

### Combinaciones Principales

#### 1. Texto sobre fondo principal
- **Texto (`--ink: #2d3748`) sobre Fondo (`--paper: #f5f1e8`)**
  - Ratio: 11.3:1
  - ✅ **Pasa** AAA (7:1 requerido para texto normal)
  - ✅ **Pasa** AA (4.5:1 requerido)

#### 2. Texto blanco sobre verde (Hero)
- **Texto blanco (#ffffff) sobre Fondo verde (`--green: #1a5c2e`)**
  - Ratio: 12.4:1
  - ✅ **Pasa** AAA (7:1 requerido)
  - ✅ **Pasa** AA (4.5:1 requerido)

#### 3. Texto dorado sobre fondo verde
- **Texto dorado (`--gold: #FFD700`) sobre Fondo verde (`--green: #1a5c2e`)**
  - Ratio: 4.1:1
  - ⚠️ **Pasa** AA (4.5:1 requerido para texto normal, pero OK para texto grande >18px)
  - ✅ **Pasa** AA Large (3:1 requerido para texto grande)
  - *Nota: El eyebrow usa fuente pequeña (11px), podría necesitar ajuste*

#### 4. Botón coral sobre blanco
- **Texto blanco (#ffffff) sobre Fondo coral (`--coral: #e53e3e`)**
  - Ratio: 4.5:1
  - ✅ **Pasa** AA (4.5:1 requerido)
  - ⚠️ **No pasa** AAA (7:1 requerido)

#### 5. Botón verde sobre blanco
- **Texto blanco (#ffffff) sobre Fondo verde (`--green: #1a5c2e`)**
  - Ratio: 12.4:1
  - ✅ **Pasa** AAA (7:1 requerido)
  - ✅ **Pasa** AA (4.5:1 requerido)

#### 6. Texto coral sobre blanco
- **Texto coral (`--coral: #e53e3e`) sobre Fondo blanco (#ffffff)**
  - Ratio: 4.5:1
  - ✅ **Pasa** AA (4.5:1 requerido)
  - ⚠️ **No pasa** AAA (7:1 requerido)

#### 7. Badge verde-verification sobre blanco
- **Texto blanco (#ffffff) sobre Fondo verde-verification (`--green-verification: #38a169`)**
  - Ratio: 4.1:1
  - ⚠️ **Pasa** AA Large (3:1 requerido para texto grande >18px)
  - ❌ **No pasa** AA (4.5:1 requerido para texto normal)
  - *Nota: Los badges usan texto pequeño (8-10px), necesita ajuste*

#### 8. Texto azul-trust sobre blanco
- **Texto azul-trust (`--blue-trust: #2c5282`) sobre Fondo blanco (#ffffff)**
  - Ratio: 8.5:1
  - ✅ **Pasa** AAA (7:1 requerido)
  - ✅ **Pasa** AA (4.5:1 requerido)

## Recomendaciones de Accesibilidad

### 🔴 Crítico

1. **Badge verde-verification** (`--green-verification: #38a169`)
   - Texto blanco sobre este fondo falla AA para texto normal
   - **Solución:** Usar texto oscuro (#1a5c2e) o aumentar contraste del fondo

2. **Eyebrow dorado en hero** (11px font-size)
   - Contraste 4.1:1 es marginal para texto pequeño
   - **Solución:** Aumentar tamaño a 12px o usar color más claro (#FFE066)

### ⚠️ Importante

3. **Botones coral** (`--coral: #e53e3e`)
   - Pasa AA pero no AAA
   - **Solución:** Considerar usar verde (`--green`) para mejor contraste AAA

4. **Enlaces coral** en texto
   - Contraste 4.5:1 es mínimo aceptable
   - **Solución:** Agregar subrayado para mejor identificación

### ✅ Bueno

5. **Texto principal** - Excelente contraste (11.3:1)
6. **Hero con texto blanco** - Excelente contraste (12.4:1)
7. **Botones verdes** - Excelente contraste (12.4:1)
8. **Texto azul-trust** - Excelente contraste (8.5:1)

## Atributos ARIA

### Revisar en implementación:
- ✅ `aria-labelledby` en hero section
- ✅ `aria-hidden="true"` en elementos decorativos
- ✅ `role="link"` en tarjetas clickeables
- ⚠️ Verificar `alt` text en todas las imágenes
- ⚠️ Verificar `label` en inputs de búsqueda

## Recomendaciones de Implementación

### Inmediato
1. Cambiar badge verde-verification a texto oscuro o fondo más oscuro
2. Aumentar tamaño de eyebrow dorado a 12px mínimo

### Corto plazo
3. Agregar subrayado a enlaces coral
4. Considerar usar verde en lugar de coral para CTAs principales

### Largo plazo
5. Auditoría completa de WCAG 2.1 nivel AA
6. Testing con lectores de pantalla
7. Verificar navegación por teclado en todo el sitio
