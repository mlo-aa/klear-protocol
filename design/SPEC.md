# Klear — Especificación de diseño (Optical Clarity + Reveal + Space Grotesk)

Fuente única de verdad: Figma «Klear — Identidad». Todo lo de abajo está **leído del archivo** (no estimado a ojo), salvo lo marcado **«derivado»** (no existe en Figma; se dedujo de los mismos tokens).
Rama: `feat/identidad`. Esta carpeta solo agrega archivos; no toca código.

> **Antes de empezar:** las imágenes están como texto base64 (`*.png.b64`, `*.jpg.b64`) porque el conector de GitHub solo admite texto. Ejecuta `bash design/decode-assets.sh` para generar los PNG/JPG reales.

## 0. Lo esencial (por qué el prototipo no se parece)

1. **Logo: Reveal completo (3 planos) en el header.** El código actual usa `<KlearLogo size="small">` (2 planos). Small es SOLO para ≤24 px y favicon. En header, lockup, portada y tarjetas va **Reveal Default** (3 planos, tonos sólidos, sin opacidad).
2. **Degradados + grano existen en Figma, pero solo en superficies de marca** (portada, combo recomendado, tarjetas de símbolos, sección «06 Degradados atmosféricos»). **Dentro de las tarjetas del visor Figma usa superficies SÓLIDAS** («sin degradados dentro del visor», texto literal del propio Figma). Receta lista en §3 (`texture/klear-atmosphere.css`).
3. **Tokens distintos** a los del repo (bg/surface invertidos en claro, varios colores de estados en oscuro): ver §1.2.
4. **Forma distinta:** tarjeta radius 16, badge en píldora, tarjeta «raw» con borde 1 px punteado, filas de 44 px sin separadores, títulos en Medium 500: ver §4.

## 1. Tokens

CSS completo y listo: **`design/klear-tokens.css`** (primitivos, Light/Dark, spacing, radius, logo). Resumen:

### 1.1 Primitivos
| Nombre | Hex | | Nombre | Hex |
|---|---|---|---|---|
| Obsidian | `#0B1416` | | Glacier Sage | `#B8C9C7` |
| Deep Mineral | `#182629` | | Frost | `#DCE5E5` |
| Petrol Slate | `#30464D` | | Mist | `#F0F3F2` |
| Steel Blue | `#607A82` | | Porcelain | `#FAFBFA` |
| Muted Sage | `#8DA5A3` | | Mineral Sand | `#A89C85` (solo avisos) |

Prohibido: morado/neón, escudos, monedas, candados, botón «Continue to wallet». Sin botón de firmar: el prototipo no firma nada.

### 1.2 Semánticos (Figma colección «Color», modos Light/Dark) y diferencias con el repo actual (`88f0d57`)
| Variable | Light | Dark | Repo hoy |
|---|---|---|---|
| `color/bg` | Mist | Obsidian | claro: Porcelain ✗ |
| `color/surface` | Porcelain | Deep Mineral | claro: Mist ✗ |
| `color/text` | Obsidian | Mist | ok |
| `color/muted` | Petrol Slate | Glacier Sage | ok |
| `color/border` | Frost | Petrol Slate | ok |
| `color/accent` | Petrol Slate | **Muted Sage** | oscuro: Glacier ✗ |
| `described-bg` / `-text` / `-border` | Glacier / Obsidian / Glacier | **Deep Mineral / Muted Sage / Muted Sage** | oscuro: Petrol / Mist ✗ |
| `raw-bg` / `raw-text` / `raw-border` | Frost / Petrol / Frost | **Petrol / Glacier / Glacier** | oscuro raw-bg: Deep Mineral ✗ |
| `warning-bg` / `-text` / `-border` | Mineral Sand / Obsidian / Mineral Sand | **Deep Mineral / Mineral Sand / Mineral Sand** | oscuro: sand de fondo ✗ |
| `logo/back` | Glacier Sage | Petrol Slate | ok |
| `logo/mid` | Steel Blue | Steel Blue | ok |
| `logo/front` | Obsidian | Mist | ok |

Contraste medido en Figma (WCAG AA): Described 10,85:1 claro / 5,97:1 oscuro; Raw 7,77 / 5,79; Aviso 6,89 / 5,76.
Nota: el trazo del badge/tarjeta «raw» usa `raw-text` (no `raw-border`).

### 1.3 Spacing / Radius / Tipografía
- Spacing (rejilla 8): 4, 8, 16, 24, 32, 48, 64, 96 px.
- Radius: sm 8 · md 12 · **lg 16 (tarjeta)** · xl 24 (escenario) · full 999 (**badge**).
- Fuentes: **Space Grotesk** (400/500/700; Figma «600» = Bold 700) e **IBM Plex Mono** (400/500). Interletrado en % de Figma = em en CSS.

| Uso | Familia / peso | Tamaño / alto | Interletrado |
|---|---|---|---|
| Título viewer «¿Qué estás por autorizar?» | SG 500 | 28 / 36 | −3 % |
| «Klear.» en header | SG 700 | 20 / 28 | −3 % |
| Título tarjeta («Enviar tokens») | SG 500 | 24 / 32 | −1 % |
| Monto destacado | SG 500 | 40 / 48 | −3 % |
| Etiqueta / cuerpo / pie | SG 400 | 14 / 20 | 0 |
| Valor de fila, label de badge | SG 500 | 14 / 20 | 0 |
| Direcciones / hashes | Plex Mono 400 | 14 / 20 | 0 |
| Meta «STELLAR / TESTNET», etiquetas mono | Plex Mono 500, MAYÚSCULAS | 12 / 16 | +10 % |
| Wordmark «Klear» en lockup (portada) | SG 500 | 144 / 152 | −4 % |
| Wordmark en combo recomendado | SG 500 | 112 / 120 | −4 % |

## 2. Logo — Reveal

Archivos en `design/logo/` (SVG exportados de Figma, texto del wordmark ya en trazos):
| Archivo | Uso |
|---|---|
| `reveal-default-light.svg` / `-dark.svg` | 3 planos, ≥ 32 px. viewBox ajustado al dibujo (relación 1,368:1) |
| `reveal-small-light.svg` / `-dark.svg` | 2 planos (medio + frente), **≤ 24 px y favicon** |
| `reveal-default-themed.svg` / `reveal-small-themed.svg` | para SVG **en línea** (no `<img>`): `fill="var(--logo-back/mid/front)"` |
| `lockup-reveal-klear-light.svg` / `-dark.svg` | símbolo 96 px + «Klear» (SG 500 112 px, −4 %, gap 20) |
| `favicon.svg` | Small con `prefers-color-scheme` (frente Obsidian/Mist) |

Colores del plano: atrás `--color-logo-back`, medio `--color-logo-mid`, frente `--color-logo-front` (sólidos, **opacidad 1**; en el SVG de Figma ya están resueltos a hex). Orden visual: atrás a la izquierda → medio → frente a la derecha. Misma geometría trazada del calco (no redibujar).
Header del viewer: Reveal Default a **~20 px de alto** (equivale a la caja de 28 px del Figma) + gap 8 + «Klear.». Si el símbolo baja de 24 px de caja, cambia a Small.

## 3. Degradados y grano (marca)

**Cómo está hecho en Figma (no son imágenes ni gradientes lineales):**
- Un frame de fondo (relleno sólido) + **elipses sólidas con LAYER_BLUR** (radio Figma R → CSS `blur(R/2 px)`) y opacidad propia.
- **Grano = efecto Noise de Figma**: tipo `MONOTONE`, color `#FFFFFF` a **7 %**, densidad **0,7**, tamaño **1**, sin blend mode. Va sobre el frame de fondo, no sobre el texto. No hay imagen de textura en el archivo: la textura PNG se generó calibrada contra el render de Figma (alfa blanco medio 1,4 %, máx. ≈ 7 %).
- Sin sombras (no hay `DROP_SHADOW` en el archivo), sin degradados lineales/radiales, sin blend modes.

**Receta lista:** `design/texture/klear-atmosphere.css` (grano embebido como data URI; cero requests externos). Uso:
```html
<section class="klear-atmos klear-atmos--through">   <!-- o --focus (combo recomendado) -->
  <i class="b"></i><i class="b"></i><i class="b"></i><i class="b"></i>   <!-- tantas <i> como manchas -->
  <div class="contenido">…</div>                       <!-- queda sobre manchas y grano -->
</section>
```
Variantes: `--through` y `--focus` (1440×900, ancho completo, `--u: 100vw/1440`), `--card-through`, `--card-focus`, `--card-diffusion` (tarjetas 416×560, tamaño fijo). Verificado: render Chrome vs export de Figma, error medio ≈ 2/255 en baja frecuencia; grano igual en zonas oscuras (media 0,014, σ 0,019 de alfa).

**Manchas** (x, y, w, h en px de diseño; color; opacidad; blur Figma):
| Variante (fondo) | Mancha | x, y | w × h | Color | Op. | Blur |
|---|---|---|---|---|---|---|
| **Through** · portada (#0B1416) | steel | 520, 380 | 1200×760 | #30464D | 1 | 220 |
| | sage | 860, 300 | 640×520 | #607A82 | .8 | 200 |
| | glacier | 1040, 520 | 360×280 | #B8C9C7 | .55 | 160 |
| | deep | −260, −200 | 900×600 | #182629 | 1 | 200 |
| **Focus** · combo recomendado (#0B1416) | halo outer | 560, 160 | 1100×760 | #30464D | 1 | 200 |
| | halo mid | 860, 260 | 520×420 | #607A82 | .85 | 160 |
| | core | 1040, 380 | 240×200 | #B8C9C7 | .5 | 110 |
| | deep | −300, −200 | 900×520 | #182629 | 1 | 160 |
| Card Through 416×560 (#0B1416) | steel | 60, 260 | 520×420 | #30464D | 1 | 120 |
| | sage | 150, 330 | 300×240 | #607A82 | .85 | 100 |
| | deep | −140, −100 | 420×360 | #182629 | 1 | 90 |
| | streak | −60, 80 | 560×70 | #B8C9C7 | .75 | 50 |
| | streak core | −20, 100 | 480×16 | #F0F3F2 | .55 | 14 |
| Card Focus (#0B1416) | halo outer | −60, 100 | 540×480 | #30464D | 1 | 130 |
| | halo mid | 90, 190 | 240×240 | #607A82 | .9 | 80 |
| | core | 140, 240 | 140×140 | #B8C9C7 | .85 | 60 |
| Card Diffusion (#182629) | steel | −120, −80 | 460×400 | #607A82 | 1 | 130 |
| | petrol | 160, 120 | 420×360 | #30464D | 1 | 120 |
| | sage | −60, 330 | 380×300 | #8DA5A3 | .8 | 120 |
| | glacier | 210, 380 | 300×260 | #B8C9C7 | .35 | 110 |

Textos sobre fondos atmosféricos: meta en Plex Mono 500 12 px +16 % (#B8C9C7 / #DCE5E5), título blanco Porcelain `#FAFBFA`, pie Frost `#DCE5E5`. Todos los degradados de Figma son **oscuros**; no hay variante atmosférica para modo claro (claro = Mist sólido).

**Grano alternativo (inline, sin PNG)** — equivalente aproximado con `feTurbulence` (media 0,0125, σ 0,018):
```css
.klear-atmos::after{
  background-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%27256%27%20height%3D%27256%27%3E%3Cfilter%20id%3D%27n%27%20x%3D%270%27%20y%3D%270%27%20width%3D%27100%25%27%20height%3D%27100%25%27%3E%3CfeTurbulence%20type%3D%27fractalNoise%27%20baseFrequency%3D%270.9%27%20numOctaves%3D%271%27%20seed%3D%277%27%20stitchTiles%3D%27stitch%27/%3E%3CfeColorMatrix%20values%3D%270%200%200%200%201%200%200%200%200%201%200%200%200%200%201%200.3%200%200%200%20-0.15%27/%3E%3C/filter%3E%3Crect%20width%3D%27100%25%27%20height%3D%27100%25%27%20filter%3D%27url%28%23n%29%27/%3E%3C/svg%3E");
  background-size:128px 128px;
}
```
Textura PNG suelta (si prefieres `<img>`/`url()` propio): `design/texture/noise-256.png` (256×256, blanco con alfa, tileable; usar `background-size:128px` en pantallas 2x, 256px en 1x). Muestra 2x del grano real de Figma: `texture/grain-sample-2x.png`.
Fondos listos como imagen (fallback si algo no renderiza el blur): `texture/bg-through-2x.jpg` (2880×1800, sin texto, grano incluido).

**Uso recomendado en el prototipo (derivado):** el visor y sus tarjetas siguen sólidos. Si quieres que la página «respire» como la portada, pon `klear-atmos--focus` como fondo fijo de la página **solo en modo oscuro** (`position:fixed; inset:0; z-index:-1`), y deja las tarjetas con `--color-surface` sólido encima. Claro: `--color-bg` sólido.

## 4. Viewer — elemento por elemento

CSS listo: **`design/klear-viewer.css`** (requiere `klear-tokens.css`). Medidas del Figma: columna del viewer **420 px**; escenario 64 px de padding, radius 24, borde 1 px (`border`), fondo `bg`; separación 24 px entre header · título · tarjeta. Verificado: render de ese CSS vs export de Figma de la tarjeta, diferencia media ≈ 3,5/255 (solo antialiasing de texto).

| Parte del viewer (repo) | Estilo (Figma) | Imagen de referencia |
|---|---|---|
| `header` / `.brand` | Reveal **Default** ~20 px + gap 8 + «Klear.» SG 700 20/28 −3 %; a la derecha `STELLAR / TESTNET` Plex Mono 500 12/16 +10 % color `muted`; `space-between`, alto 28 | `mockups/header-light.png`, `header-dark.png` (840×200) |
| `h1` título | SG 500 28/36 −3 %, color `text` | `mockups/viewer-*-described.png` |
| `.muted` subtítulo | SG 400 14/20, `muted` | idem |
| `select` ×3–4 (idioma, red, caso, parte) | **derivado** (no hay selects en Figma): `surface`, borde 1 px `border`, radius 12, padding 12/16, 44 px alto, SG 500 14/20; label SG 400 14/20 `muted`; foco: outline 2 px `accent` | — (tokens de la tarjeta) |
| `textarea` XDR | **derivado**: igual que select pero Plex Mono 400 14/20, radius 12, ≥ 96 px alto | — |
| Banner «Caso de ejemplo, sin transacción real» (`.warning`) | **derivado** del estado Aviso: Claro fondo+borde Mineral Sand, texto Obsidian; Oscuro fondo Deep Mineral, borde+texto Mineral Sand; radius 12, padding 12/16, SG 500 14/20. Etiqueta mono de Figma: `CONTENIDO DE EJEMPLO · DATOS FICTICIOS` (12/16, +10 %, `raw-text`) | `mockups/stage-light.png` (columna «Notes») y estados en `mockups/product-section.png` |
| Tarjeta «Con descripción» (`.card`) | fondo `surface`, borde 1 px `border`, **radius 16**, padding 24, gap 16, ancho 420 | `viewer-light-described.png`, `viewer-dark-described.png` |
| Tarjeta «Sin descripción» (`.card-raw`) | igual pero borde **1 px punteado** (dash 6/gap 4) color `raw-text`; el punteado distingue sin depender del color | `viewer-light-raw.png`, `viewer-dark-raw.png` |
| Badge (`.badge`) | **píldora** (radius 999), padding 8/16/8/12, gap 8, icono 16 px trazo 1,33 (documento / `</>` / triángulo), SG 500 14/20. Described: bg/borde/texto `described-*`. Raw: bg `raw-bg`, borde 1 px punteado (4/3) y texto `raw-text`. Aviso: `warning-*` | `mockups/stage-*.png` |
| Título tarjeta / `.intent` | SG 500 24/32 −1 % | viewer-* |
| Monto («Monto» + «250,00 USDC») | etiqueta SG 400 14/20 `muted`; valor SG 500 **40/48 −3 %**; gap 4; luego divisor 1 px `border` | viewer-* |
| Filas de datos (`.row`, dl) | alto **44** (padding 12/0), `space-between`, **sin separadores entre filas**; label SG 400 14/20 `muted`; valor SG 500 14/20 `text`; direcciones/hash Plex Mono 400 14/20 | viewer-* |
| Pie / hint | SG 400 14/20 `muted` («Hay una descripción que coincide…») | viewer-* |
| `details`/`summary`, copiar, árbol de autorizaciones, panel crudo | **derivado**: `summary` SG 500 14/20 color `accent`; contenedores como la tarjeta (radius 16, borde 1 px) | — |

Notas de Figma que también aplican: «Todos los fondos, textos, bordes y badges están ligados a las variables de la colección Color; el modo cambia solo»; sin botón de firma.

## 5. Mapa de imágenes (`design/mockups/`, 2x salvo indicación)
| Archivo | Qué es |
|---|---|
| `product-section.png` | Sección completa «08 Visor — mockup» (claro + oscuro, 2880×3684) |
| `stage-light.png` / `stage-dark.png` | Escenario claro / oscuro con las 2 tarjetas + notas (2624×1502) |
| `viewer-light-described.png`, `viewer-light-raw.png`, `viewer-dark-described.png`, `viewer-dark-raw.png` | Pantalla completa de cada estado (840×1202 / 1242) |
| `header-light.png` / `header-dark.png` | Recorte header + título (840×200). El header del Figma ya usa Reveal **Default** a 28 px (se cambió de Small a Default al preparar este paquete; en oscuro el plano de atrás Petrol Slate sobre Obsidian es sutil por diseño) |
| `cover.jpg` | Portada (lockup Reveal + degradado Through + grano), JPEG q88 (el PNG pesaba 7 MB) |
| `recommended.jpg` | Combo recomendado Optical Clarity + Reveal + Space Grotesk (degradado Focus) |
| `reveal-card.png` | Ficha de Reveal (fila 05 · RECOMENDADO): fondo oscuro, lockup claro, app icon |
| `texture/gradients-section-2x.jpg` | Sección 06 con las 3 tarjetas Through / Focus / Diffusion |

## 6. Qué NO pude leer / no existe en Figma
- Selects, textarea XDR, banner «Caso de ejemplo», `details`, botón copiar, estados hover/focus/disabled: **no existen en el archivo** → §4 los marca como derivados.
- Breakpoints/responsive: Figma solo tiene el viewer a 420 px y escenarios de 1312 px; el repo usa `main` de 44 rem. Para fidelidad usa `--viewer-w: 420px`; ampliar es decisión de producto.
- No hay modo claro atmosférico ni animaciones.
- El Noise de Figma no expone semilla ni PNG: el grano CSS es una réplica estadística, no píxel a píxel.
- Dentro del SVG exportado por Figma los colores van resueltos a hex (no variables); usa los `*-themed.svg` para variables.
