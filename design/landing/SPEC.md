# Klear — Landing · Especificación

Fuente: Figma «Klear — Identidad», página **Landing** (aprobada por Emilio). Claude Code no ve Figma: todo lo necesario está en esta carpeta.
Los valores están **medidos del archivo de Figma** salvo los marcados **«derivado»** (no existe frame en Figma; se dedujo de los mismos tokens). El **copy es PROVISIONAL** (voseo rioplatense/CR) y puede cambiar; no inventes métricas ni clientes.
Rama: `feat/identidad`. Esta carpeta solo agrega archivos; no toca código existente.

> **Antes de empezar:** imágenes y mockups están como texto base64 (`*.b64`) porque el conector de GitHub solo admite texto. Ejecuta `bash design/landing/decode-assets.sh` (o el `design/decode-assets.sh` general, que también los recorre) para generar los binarios.

## 0. Contenido de la carpeta

| Ruta | Qué es |
|---|---|
| `SPEC.md` | Este documento. |
| `PROMPT-CLAUDE.md` | Prompt listo para pegarle a Claude Code. |
| `landing.css` | **CSS de referencia completo** (tokens por ámbito, estilos de texto, componentes, layout, movimiento, scrollytelling, responsive). |
| `landing-motion.js` | JS vanilla de referencia (~6 KB) de «Movimiento e interacción». |
| `reference/index.html` | Página estática de referencia con todo el markup y el copy exacto. Ábrela con un servidor estático desde `design/` (`python3 -m http.server` en `design/` y visita `/landing/reference/index.html`). Usa `../../klear-tokens.css` y `../../texture/klear-atmosphere.css`. |
| `images/` | `hero-glass-1600.webp` (+`.jpg`), `hero-glass-800.webp`, `card-glass-1152.webp`, `card-glass-800.webp` (+`.jpg`). |
| `mockups/` | Capturas 2× de Figma por sección + móvil + laptop (ver §10). |
| `decode-assets.sh` | Decodifica los `.b64` de esta carpeta. |

Dependencias del repo (ya existen en `design/`): `klear-tokens.css`, `texture/klear-atmosphere.css`, `logo/*.svg`, fuentes Space Grotesk + IBM Plex Mono autoalojadas. **Cero requests externos.**

## 1. Rutas

| Ruta | Contenido |
|---|---|
| `/` | **Esta landing.** |
| `/app` | El viewer actual (el que hoy vive en `/`). Todos los CTA «Probar el viewer» apuntan a `/app`. |

«Ver en GitHub» → `https://github.com/mlo-aa/klear-protocol` (`rel="noopener"`). Anclas: `#como-funciona`, `#wallets` (nav y footer).

## 2. Modo y ámbitos de color

La página es **clara** (Mist) y tres paneles son **oscuros** (hero, producto, cierre). El tema no depende del SO: se aplica por ámbito con `.theme-light` / `.theme-dark` (definidos en `landing.css §0`, usan los primitivos de `klear-tokens.css`).

| Token | Claro (`.theme-light`) | Oscuro (`.theme-dark`) |
|---|---|---|
| `--color-bg` | Mist `#F0F3F2` | Obsidian `#0B1416` |
| `--color-surface` | Porcelain `#FAFBFA` | Deep Mineral `#182629` |
| `--color-text` | Obsidian | Mist |
| `--color-muted` | Petrol Slate `#30464D` | Glacier Sage `#B8C9C7` |
| `--color-border` | Frost `#DCE5E5` | Petrol Slate |
| `--color-accent` | Petrol Slate | Muted Sage `#8DA5A3` |
| 2.ª línea de titular (`--lp-line2`) | **Steel Blue `#607A82`** | **Muted Sage `#8DA5A3`** |
| `--logo-back / mid / front` | Glacier / Steel / Obsidian | Petrol / Steel / Mist |
| Badge «Con descripción» | bg Glacier · texto Obsidian | bg Deep Mineral · texto/trazo Muted Sage |
| Badge «Sin descripción» | bg Frost · texto Petrol | bg Petrol · texto Glacier |

Prohibido: morado/neón, escudos, monedas, candados, checks. **Los badges nunca dicen «Verificado».** Sin botón de firmar.

## 3. Estilos de texto `Landing/*`

Familia: **Space Grotesk** (`--font-body`) salvo Label/Data (**IBM Plex Mono**, `--font-mono`). Interletrado: % de Figma = `em`.

| Estilo | Familia / peso | Tamaño / alto | Interletrado | Clase |
|---|---|---|---|---|
| Landing/Display | SG 400 | 88 / 92 | −4 % | `.t-display` |
| Landing/Display Mobile | SG 400 | 38 / 42 | −3,5 % | `.t-display-m` |
| Landing/H2 | SG 400 | 56 / 60 | −3,5 % | `.t-h2` |
| Landing/H2 Mobile | SG 400 | 34 / 38 | −3 % | `.t-h2-m` |
| Landing/Lead | SG 400 | 20 / 30 | −1 % | `.t-lead` |
| Landing/Stat | SG 400 | 44 / 48 | −3 % | `.t-stat` |
| Landing/Card Title | SG 500 | 22 / 28 | −1,5 % | `.t-card` |
| Landing/Number | SG 400 | 96 / 96 | −5 % | `.t-number` |
| Landing/Button | SG 500 | 15 / 20 | −0,5 % | `.t-button` |
| Body/Default | SG 400 | 16 / 24 | 0 | `.t-body` |
| Body/Small | SG 400 | 14 / 20 | 0 | `.t-small` |
| Label/Mono | Plex Mono 500 | 12 / 16 | +10 %, MAYÚSCULAS | `.t-label` |
| Data/Mono | Plex Mono 400 | 14 / 20 | 0 | `.t-data` |

Titulares de **2 tonos**: línea 1 = `--color-text`, línea 2 = `--lp-line2`. Markup: `<h2 class="t-h2 two-tone"><span>Línea 1</span><span>Línea 2</span></h2>`.

## 4. Radios, sombra, grilla, atmósfera

- **Radios:** tarjetas del viewer 16 · Stat card 20 · Step card 24 (la destacada 28) · compare card 28 · paneles hero/producto/cierre **28** (móvil 24) · botones, tags y nav **999**.
- **Sombra `Landing/Card shadow`** (2 capas, medida de Figma: y1 blur2 4 % + y16 blur40 spread −8 7 %, color Obsidian):
  `--shadow-card: 0 1px 2px rgba(11,20,22,.04), 0 16px 40px -8px rgba(11,20,22,.07);`
  Hover (derivado): `--shadow-card-hover: 0 2px 4px rgba(11,20,22,.05), 0 28px 56px -12px rgba(11,20,22,.16);`
- **Grilla sutil** (solo «Cómo funciona»): 1 px de Frost cada **80 px** (`background-size:80px 80px`), lienzo 1440×960 centrado, desvanecida con máscara radial elíptica (derivado: elipse 720×480 desde el centro, alfa .8 → .5 al 55 % → 0). Detrás del contenido, `pointer-events:none`.
- **Atmósfera** (hero, producto, cierre): receta de `texture/klear-atmosphere.css` (`.klear-atmos` + 4 `<i class="b">`). Figma usa clones de «Gradient / Through» (hero y cierre, lienzo 1440×900) y «Gradient / Focus» (producto, 1440×1592). Se fija el lienzo en px con `.atmos.klear-atmos {--u:1px; width:1440px}`, centrado en el panel (`left:50%; margin-left:-720px`) y recortado por el panel (`overflow:hidden`); desplazamiento vertical con `--ay` (hero −20, producto −120, cierre −170). Grano incluido en la receta.
- **Imagen hero:** `mix-blend-mode:screen`, opacidad .95, 1600×900, anclada a la derecha (`right:-288px; top:-24px`), + velo `linear-gradient(to right, rgba(11,20,22,.92) 0, rgba(11,20,22,.55) 45%, rgba(11,20,22,0) 80%)`.

## 5. Layout (desktop 1440)

Contenedor: `max-width:1440px; margin:0 auto`. Paneles oscuros con margen exterior 16 px.

| Sección | Caja | Detalle |
|---|---|---|
| Nav | `fixed`, 1360×64 (`top:36`, centrada, `width:min(1360px, 100% − 80px)`), padding `0 8px 0 24px` | Ver §6.4 |
| Hero | panel 1408×860 (mín.), radio 28, padding `84 24 64`, contenido abajo-izquierda, columna de 820, `gap:32` | tag → H1 → lead → CTAs (`gap:12`). Altura total medida: **892** con margen. |
| Problema | padding `160 64 80`, `gap:72` | Cabecera: izquierda tag+H2 (`gap:28`), derecha columna de **400** (cuerpo, `gap:28`), alineadas al fondo. Luego 2 tarjetas 1fr/1fr, `gap:24`, alto **760**, padding `36 40 40`, radio 28, `gap:28`. Altura total **1250**. |
| Cómo funciona | padding `128 64 160`, `gap:80` | Cabecera igual (derecha: cuerpo + botón Primary). Pasos: 3 tarjetas, `gap:24`, alineadas al centro: **392×440** / **480** (destacada, imagen 456×280 + texto) / **392×440**. Altura total **1064**. |
| Producto | panel 1408×1360, radio 28, padding `120 0 96`, `gap:72` | Cabecera centrada (tag + H2 2 tonos) → laptop 1260 (tapa 1088×728) → leyenda 2 ítems de 440, `gap:64`. Altura total **1392**. |
| Para wallets | padding `160 64`, `gap:72` | Cabecera (columna derecha: cuerpo + botón Primary «Ver en GitHub»). 4 Stat cards (`grid 4×1fr`, `gap:24`), alto **232**, padding `24 28 28`, radio 20. Altura total **802**. |
| Cierre + footer | panel 1408×600, centrado, `gap:40` | Footer alto 180, padding `68 64 0`, 3 bloques (lockup · enlaces `gap:40` · etiqueta). Altura total **804**. |

Página completa medida: **1440 × 6204** (desktop) — la implementación de referencia da exactamente 6204.

### Breakpoints
| Rango | Estado |
|---|---|
| **≥ 1280** | Diseño desktop de Figma (medido). |
| 768–1279 (`landing.css §8`; el scrollytelling anclado solo se activa con ancho ≥ 1024 y alto ≥ 820) | **Tablet — derivado**: H1 68/72, H2 44/48, compare en 1 columna, pasos en 2 columnas (destacada a ancho completo y primera), stats 2×2, laptop `scale(.82)`. |
| **≤ 767** | **Móvil 390**: hero y «Cómo funciona» **medidos de Figma**; Problema, Producto, Wallets, Cierre y Footer **derivados** (columna única, un solo visor dentro del laptop, stats 2×2). |

Móvil medido: hero panel margen 8, radio 24, min-alto 780, padding `68 12 28`; nav 56 px (`top:20`, `width: 100% − 40`) con botón de menú circular 44 (el menú es solo un icono: no hay panel definido → decide uno); H1 38/42; lead 16/24; CTAs apiladas a ancho completo; imagen 880×495 (`right:-134`, `top:48`). Cómo funciona: padding `88 20`, `gap:40`, pasos a ancho completo, min-alto 300, `gap:16`; la destacada: padding `10 10 28`, imagen alto 200, título 22/28 Medium.

## 6. Componentes

### 6.1 Tag (`Landing/Tag`)
Píldora de 30 px: padding `6 14 6 12`, `gap:8`, fondo `--color-surface`, trazo 1 px `--color-border`, texto `Label/Mono` en `--color-muted`, punto de 6 px en `--color-accent` a la izquierda.

### 6.2 Button (`Landing/Button`)
Alto 48, padding `0 24` (Primary `0 20 0 24`), radio 999, `Landing/Button`.
- **Primary:** fondo `--color-text`, texto `--color-bg` (claro: obsidian/mist; sobre oscuro: mist/obsidian). Sombra `0 8px 20px -6px rgba(11,20,22,.20)`.
- **Secondary:** transparente, trazo 1 px `--color-border`, texto `--color-text`.
- Estados (derivados): ver §9.6.
- ⚠️ El texto del Primary debe ganar a `a{color:inherit}` — en la referencia `.landing a:not(.btn):not(.lockup)`.

### 6.3 Step Card / Stat Card
- **Step Card:** superficie + `Landing/Card shadow`, radio 24. Número `Landing/Number` en `--color-border` (Frost) arriba; abajo, `icon chip` 36×36 radio 8 (fondo `--color-bg`, icono 16 px `--color-accent`) + título `Landing/Card Title` + descripción `Body/Small` en `--color-muted`. La **destacada** (02): imagen `card-glass` 456×280 radio 16 arriba, fila icono + «02.» (`Label/Mono`), título `Landing/H2 Mobile` (34/38), cuerpo `Body/Default`.
- **Stat Card:** superficie + sombra, radio 20, alto 232. Arriba `Label/Mono` en `--color-muted`; abajo valor `Landing/Stat` (color `--color-text`) + descripción `Body/Small` (muted), `gap:8`.

### 6.4 Nav glass
Fixed, `z-index:50`, `top:36`, centrada con `translate:-50% 0`, 1360×64, radio 999. **Relleno blanco 5,9 %, trazo blanco 12 %, `backdrop-filter: blur(12px)`** (Figma BACKGROUND_BLUR 24 = CSS 12). Siempre en ámbito oscuro. Contenido: lockup (Reveal Default 28,8×21 + «Klear» 22/28 Medium −2 %, `gap:10`), enlaces centrados (`gap:40`, 14/20) y botón Primary «Probar el viewer» (38–48 px). Compacta al scrollear: ver §9.7.

### 6.5 Lockup
`logo/` del repo: **Reveal Default (3 planos)**, viewBox `1.08 9.34 61.45 44.91`. En nav/hero oscuro: back Petrol, mid Steel, front Mist; en footer claro: Glacier/Steel/Obsidian. Nunca el logo «small» de 2 planos.

### 6.6 Visor de muestra (Producto y «Con Klear»)
HTML estático con la forma del viewer de `design/SPEC.md` (tarjeta radio 16, badge píldora, filas de 44, tarjeta «raw» con borde punteado). **Superficies sólidas**, sin degradados dentro del visor. Ejemplos del copy en §7. En `landing.css §5` hay una versión escopada `.kv*` (420 px) para no chocar con los selectores globales de `klear-viewer.css` (`body`, `main`, `header`, `h1`…): **no incluyas `klear-viewer.css` en la landing**.

### 6.7 Laptop (en CSS, no hay imagen)
Tapa 1088×728, padding 16, radio 26, fondo `#141C1E`, trazo 1,5 px `#3A474B`; pantalla radio 10 (barra de ventana 44 px: 3 puntos de 10 px Frost + «píldora» con `klear · viewer`); base 1260×22 con degradado `#3D4A4F → #171F21`, radio `2 2 22 22` y muesca 160×7 `#1A2225`. Dentro: dos visores de 420 px (Con descripción / Sin descripción) separados 40 px. En móvil: sin base ni barra y solo el primer visor. `mockups/laptop-mockup.png` es la referencia visual 1260×750 (2×).

## 7. Estructura y copy exacto por sección (provisional)

Etiquetas (`Label/Mono`) van en MAYÚSCULAS.

**Nav:** Klear · Cómo funciona · Para wallets · GitHub · [Probar el viewer]

**1 · Hero** (oscuro)
- Tag: `CLEAR SIGNING PARA STELLAR`
- H1 (2 tonos): «Sabé qué firmás.» / «Antes de firmar.»
- Lead: «Klear traduce cada transacción de Stellar a palabras claras, antes de la firma.»
- CTAs: [Probar el viewer] (Primary → `/app`) · [Ver en GitHub] (Secondary)

**2 · Problema** (claro)
- Tag `EL PROBLEMA` · H2: «Las wallets muestran XDR.» / «La gente firma a ciegas.»
- Texto (columna derecha): «Antes de firmar, la mayoría de las wallets te muestra una cadena codificada. Como nadie puede leerla, se firma por confianza.»
- Tarjeta **HOY** — «Lo que muestra la wallet»: bloque Frost con XDR crudo en Plex Mono (14/26, ~19 líneas, se desvanece a Frost abajo) · título «Una cadena codificada.» · «Ni monto, ni destinatario, ni contrato a la vista.»
- Tarjeta **CON KLEAR** — «La misma transacción, en palabras»: escenario Mist con el visor: «Klear.» + `STELLAR / TESTNET` · «¿Qué estás por autorizar?» · tarjeta «Enviar tokens», badge «Con descripción», Monto **250,00 USDC**, filas Red *Stellar · Testnet* / Operación *Pago* / Destinatario `GBX4…7K2A` / Comisión *0,00001 XLM*, nota «Hay una descripción que coincide con esta llamada. Eso no garantiza que el contrato sea honesto.»

**3 · Cómo funciona** (claro, grilla)
- Tag `CÓMO FUNCIONA` · H2: «De XDR a palabras.» / «En tres pasos.»
- Derecha: «Sin instalar nada: pegás, leés y decidís si firmás.» + [Probar el viewer]
- 01. **Pegás la transacción** — «Copiás el XDR desde tu wallet o dApp y lo pegás en el viewer.» (icono portapapeles)
- 02. **Klear la traduce** — «Lee la operación y te la muestra en palabras: qué hacés, cuánto y a quién.» (imagen `card-glass`, icono documento)
- 03. **Te avisa cuando no puede describirla** — «Si no hay descripción, lo dice y te muestra los datos originales. No adivina.» (icono `</>`)

**4 · Producto** (oscuro, atmósfera Focus)
- Tag `PRODUCTO` · H2 (centrado): «El viewer, tal cual.» / «Lo que firmás, en claro.»
- Laptop con dos visores: (a) «Enviar tokens» · «Con descripción» · 250,00 USDC · …; (b) «Llamar a contrato» · «Sin descripción — vista técnica» · Datos **Sin descripción** · Red *Stellar · Testnet*, Función *transfer*, Contrato `CDLZ…YSC5`, Argumentos *3 (ver datos originales)* · «No hay una descripción para esta llamada. Estás viendo los datos originales: revisalos con cuidado antes de firmar.» (tarjeta con borde punteado 1 px).
- Leyenda: [Con descripción] «Hay una descripción que coincide con la llamada.» · [Sin descripción — vista técnica] «No hay descripción: ves los datos originales, sin adornos.»

**5 · Para wallets** (claro)
- Tag `PARA WALLETS` · H2: «Integralo en tu wallet.» / «Abierto y sin red.»
- Derecha: «Tu wallet le pasa el XDR a Klear y recibe una descripción lista para mostrar, o el aviso de que no la hay. Corre en el dispositivo.» + [Ver en GitHub] (Primary)
- Stats (valores reales del repo, no inventar otros): `LICENCIA` **Apache-2.0** «Open source» · `RED` **Sin red** «No hace llamadas a la red» · `IDIOMAS` **3** «es · pt-BR · en» · `PRUEBAS` **161** «Pruebas automatizadas».

**6 · Cierre** (oscuro, atmósfera Through)
- H1 centrado (2 tonos): «Sabé qué firmás.» / «Probalo ahora.» · Lead: «Pegá una transacción de Stellar y mirá qué dice.» · [Probar el viewer] · [Ver en GitHub]

**Footer:** lockup Klear · Cómo funciona · Para wallets · GitHub · `OPEN SOURCE · APACHE-2.0`

## 8. CSS listo

Archivo completo: **`landing.css`** (≈ 33 KB, comentado, con las referencias a las secciones de este documento). Orden de carga: `klear-tokens.css` → `texture/klear-atmosphere.css` → `landing.css`. Fragmentos clave:

```css
.landing { --shadow-card: 0 1px 2px rgba(11,20,22,.04), 0 16px 40px -8px rgba(11,20,22,.07);
  --ease-out: cubic-bezier(.16,1,.3,1); --ease-soft: cubic-bezier(.2,.8,.2,1);
  max-width: 1440px; margin: 0 auto; background: var(--color-bg); color: var(--color-text); font: 400 16px/24px var(--font-body); }

.nav { position: fixed; z-index: 50; top: 36px; left: 50%; translate: -50% 0; width: min(1360px, calc(100% - 80px)); height: 64px;
  display: flex; align-items: center; justify-content: space-between; padding: 0 8px 0 24px; border-radius: 999px;
  background: rgba(255,255,255,.059); border: 1px solid rgba(255,255,255,.12);
  -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); }

.tag { display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px 6px 12px; border-radius: 999px;
  background: var(--color-surface); border: 1px solid var(--color-border); color: var(--color-muted); }
.btn { height: 48px; padding: 0 24px; border-radius: 999px; font: 500 15px/20px var(--font-body); letter-spacing: -.005em; }
.btn--primary { background: var(--color-text); color: var(--color-bg); }
.btn--secondary { background: transparent; color: var(--color-text); border: 1px solid var(--color-border); }
.card-l { background: var(--color-surface); box-shadow: var(--shadow-card); border-radius: 24px; }
.grid-bg { background-image: linear-gradient(to right, var(--color-border) 1px, transparent 1px), linear-gradient(to bottom, var(--color-border) 1px, transparent 1px); background-size: 80px 80px; }
```

## 9. Movimiento e interacción

**Todos los valores de esta sección son propuestas «derivadas»** (no hay animación en Figma); están implementados y probados en `landing.css §6–§7` y `landing-motion.js`. Ajústalos con criterio, pero respeta las reglas.

### 9.0 Reglas
1. **`prefers-reduced-motion: reduce`** → sin animaciones ni transiciones de movimiento: el JS sale al inicio, todo queda en su estado final (`--p:1`, sin `.is-scrolly`, contadores con su valor, sin parallax). Los `@keyframes`/transiciones viven dentro de `@media (prefers-reduced-motion: no-preference)`.
2. **Sin librerías pesadas** (nada de GSAP/Lenis/Three/Framer…): CSS + ~6 KB de JS vanilla. **Sin requests externos** (fuentes, imágenes, scripts: todo en el repo).
3. **Progressive enhancement:** una clase `js` en `<html>` (script inline) condiciona los estados iniciales ocultos; sin JS no se esconde nada.
4. **Rendimiento:** animar solo `transform`, `opacity` y las propiedades individuales `translate`/`scale` (excepciones: un `blur()` pequeño en la entrada de los titulares del hero y en la imagen del paso 02). Pausar las animaciones fuera de pantalla (`IntersectionObserver` → `.is-paused`) y con la pestaña oculta (`visibilitychange` → `.tab-hidden`). Listeners de scroll `passive` + `requestAnimationFrame`.
5. **Accesible:** nada comunica solo con movimiento; foco visible (`outline: 2px solid var(--color-accent); outline-offset:3px`); el movimiento no depende de `hover` (ver táctil).
6. Easings: `--ease-out: cubic-bezier(.16,1,.3,1)` (entradas) · `--ease-soft: cubic-bezier(.2,.8,.2,1)` (hover/UI).

### 9.1 Atmósfera en movimiento (hero y cierre; también producto)
Los 4 blobs de `.klear-atmos` derivan lentamente con **solo `translate` + `scale`** (el blur es estático → barato en GPU), `ease-in-out infinite alternate`:

| Blob | Δx / Δy | Escala final | Duración | Delay |
|---|---|---|---|---|
| 1 | +70 / −34 px | 1,06 | 38 s | 0 |
| 2 | −90 / +40 px | 1,10 | 31 s | −9 s |
| 3 | +60 / +52 px | 1,14 | 26 s | −4 s |
| 4 | +44 / +30 px | 1,05 | 44 s | −15 s |

Periodos distintos para que nunca se repita el mismo cuadro. En el hero, además, la capa se desplaza ±6 px / ±4 px con el puntero (§9.2).
**Táctil/puntero reactivo:** un resplandor radial (`360px circle`, `rgba(184,201,199,.14)`, `mix-blend-mode:screen`) sigue al cursor o al dedo dentro del hero (`--gx/--gy`, aparece con 500 ms de fade).

### 9.2 Parallax suave del vidrio (hero)
- `--px/--py ∈ [−1, 1]` en `.hero`. La imagen se mueve `translate3d(px·−18px, py·−12px, 0) scale(1.04)` (el `scale` oculta el borde; dirección opuesta al puntero → profundidad).
- **Desktop (puntero fino):** `pointermove` → objetivo; lerp **0,08 por frame** (inercia ≈ 90 ms) con `rAF` que se detiene al converger; `pointerleave` vuelve a 0.
- **Móvil:** `touchstart/touchmove` (pasivos, no interfieren con el scroll) mueven el objetivo y el resplandor; `touchend` vuelve a 0. **Giroscopio** (`deviceorientation`: `x = gamma/25`, `y = (beta−45)/25`) donde el navegador lo entrega sin permiso (Android). En iOS pide permiso con un gesto: solo se activa si existe un `<button data-motion-enable>` (no pedirlo automáticamente).

### 9.3 Reveal del logo (carga)
Los 3 planos del Reveal entran en cascada: `translateX` desde su desfase (back +34 px, mid −17 px, front −34 px) a 0 y `opacity 0→1`, **760 ms**, `--ease-out`, **delays 80 / 200 / 320 ms**. Después, el titular del hero entra línea a línea: `translateY(26px)` + `blur(8px)` → 0, **900 ms**, `--ease-out`, delay `280 ms + i·110 ms`. Tag, lead y CTAs: usa la misma entrada con `[data-reveal]` (700 ms, delay `i·90 ms`) si lo deseas.

### 9.4 Aparición al scroll
`[data-reveal]`: `opacity 0→1` + `translateY(18px → 0)`, **700 ms**, `--ease-out`, delay `--i · 90 ms` (cascada en stats). `IntersectionObserver` con `threshold .15`, `rootMargin 0 0 −8% 0`, una sola vez.

### 9.5 Scrollytelling
Con viewport **≥ 1024 × 820** la sección se **ancla** (`position: sticky; top: 96px` dentro de `.scrolly`, de altura `100svh + 170svh`). Con menos, mantiene el efecto sin anclar: el progreso se calcula por la posición en pantalla (`p = clamp((0,9·vh − top) / (0,85·alto))`). El JS escribe el progreso y el CSS hace el resto.

**Problema** (`--p` 0→1 en `<section class="problema">`):
| Tramo de `--p` | Efecto |
|---|---|
| 0,10–0,84 | Una **línea de barrido** (2 px, degradado transparente→Steel Blue→transparente, glow `0 0 24px 4px rgba(96,122,130,.45)`) baja por el bloque XDR: `top = clamp((p−.12)/.66)·100 %`. Lo que queda por encima se **atenúa a 16 %** (máscara): el XDR crudo se «consume». |
| 0,26–0,84 | El visor Klear se **arma pieza a pieza** con `.kv-step` (`--s` = umbral de cada pieza: .26 cabecera, .32 título, .38 tarjeta, .42 título tarjeta, .48 badge, .54 monto, .60/.66/.72/.78 filas, .84 nota). Cada pieza: `opacity 0→1` y `translateY(14px→0)` en una ventana de 1/9 de `--p`. |
| 1 | Estado final = el diseño de Figma. Sin JS / reduced-motion el estado por defecto es `--p:1`. |

**Cómo funciona** (índice de paso 0·1·2 según `p`: `<0,34` · `<0,67` · resto):
- El paso activo recibe `.is-active`: `opacity 1`, `scale 1`, `--shadow-card-hover`, número en Glacier Sage. Los demás: `opacity .5`, `scale .975`. Transición **500 ms** `--ease-out`.
- En la tarjeta 02 la imagen pasa de `scale(1.07) blur(5px) saturate(.8)` a nítida en **900 ms** (el vidrio «se aclara» cuando Klear traduce).
- Barra de progreso de 3 segmentos (400 px, 2 px, Steel Blue, `scaleX(--f)`) bajo el botón, solo anclado.
- Móvil / sin ancla: misma activación por posición.

### 9.6 Hover / foco / táctil (solo con `@media (hover:hover)`; en táctil el feedback es `:active`)
| Elemento | Efecto |
|---|---|
| **Tarjetas** (`.tilt`: pasos, stats) | `perspective(900px) translateY(−6px) rotateX/rotateY` con **±3°** según la posición del puntero (`--rx/--ry`, 120 ms lineal mientras se mueve) + `--shadow-card-hover` (420 ms `--ease-soft`). Al salir vuelve a 0. |
| **Botón Primary** | `translateY(−1px)`, sombra más profunda `0 14px 28px −8px rgba(11,20,22,.32)`, brillo radial de 120 px que sigue al puntero (`--mx/--my`, `rgba(255,255,255,.28)`), flecha `translate(2px,−2px)` si la tiene. |
| **Botón Secondary** | borde pasa a `--color-muted`, brillo `rgba(255,255,255,.10)` (claro: `rgba(11,20,22,.06)`). |
| `:active` (todos) | `scale(.98)` en 90 ms. |
| **Enlaces de nav/footer** | opacidad .82 → 1 y subrayado de 1 px que crece de izquierda a derecha en **240 ms** (`background-size 0→100 %`). |

### 9.7 Nav glass que se compacta
Al pasar `scrollY > 24 px` → `.is-compact`: `top 36→12 px`, `width 1360 → min(760px, 100% − 32px)`, `height 64→52`, botón 48→38, fondo `rgba(11,20,22,.72)` (para leerse sobre las secciones claras), `blur(16px) saturate(1.2)`, sombra `0 12px 32px −12px rgba(11,20,22,.45)`. **420 ms** `--ease-out` (el fondo 300 ms). Móvil: `top 20→8`, ancho `100% − 40 → 100% − 24`, alto `56→48`.

### 9.8 Contadores (Stats)
`[data-count]` (los números **3** y **161**): al entrar la tarjeta (`threshold .6`), cuenta de 0 al valor con `easeOutCubic` (`1 − (1−t)³`) en **900 ms** (≤100) o **1400 ms** (>100); `tabular-nums` y `min-width` fijado al ancho final para que no salte el layout. «Apache-2.0» y «Sin red» no cuentan (son texto).

### 9.9 Checklist de verificación del movimiento
- [ ] Con «Reducir movimiento» del SO activo: nada se mueve, todo visible, sin saltos de layout.
- [ ] Sin JS: se ve la página completa (estado final).
- [ ] 60 fps en scroll del anclado (solo `transform`/`opacity`/máscara); sin requests de red extra (pestaña Network vacía salvo archivos del repo).
- [ ] Pestaña oculta / panel fuera de pantalla → blobs en pausa.
- [ ] Táctil: ningún efecto depende de `hover`; el parallax por dedo no bloquea el scroll.

## 10. Mockups y qué sección es cada uno

Capturas **2×** del archivo de Figma (JPG para pesar menos; `laptop-mockup.png` en PNG). El copy y la tipografía son la verdad visual a igualar; las posiciones están medidas arriba.

| Archivo | Contenido | Tamaño (px, 2×) |
|---|---|---|
| `mockups/desktop-01-nav-hero.jpg` | Nav + Hero | 2880 × 1784 |
| `mockups/desktop-02-problema.jpg` | Problema | 2880 × 2500 |
| `mockups/desktop-03-como-funciona.jpg` | Cómo funciona | 2880 × 2128 |
| `mockups/desktop-04-producto.jpg` | Producto (laptop + leyenda) | 2880 × 2784 |
| `mockups/desktop-05-wallets.jpg` | Para wallets | 2880 × 1604 |
| `mockups/desktop-06-cierre-footer.jpg` | Cierre + Footer | 2880 × 1608 |
| `mockups/mobile-01-hero.jpg` | Móvil 390: nav + hero | 780 × 1592 |
| `mockups/mobile-03-como-funciona.jpg` | Móvil 390: Cómo funciona | 780 × 2864 |
| `mockups/mobile-full.jpg` | Móvil 390: ambos unidos (vista general) | 780 × 4456 |
| `mockups/laptop-mockup.png` | Laptop de referencia | 2520 × 1500 |

En móvil **no existe diseño de Figma** para Problema, Producto, Wallets, Cierre y Footer (derivado en `landing.css §8`).

## 11. Imágenes finales

| Archivo | Uso | Tamaño |
|---|---|---|
| `images/hero-glass-1600.webp` (+`.jpg`) | Hero desktop, `1600×900`, `mix-blend-mode:screen` | ~20 KB (jpg ~91 KB) |
| `images/hero-glass-800.webp` | Hero en `srcset` / móvil | ~7 KB |
| `images/card-glass-1152.webp` | Tarjeta 02 (alta densidad) | ~19 KB |
| `images/card-glass-800.webp` (+`.jpg`) | Tarjeta 02, 456×280 | ~12 KB (jpg ~37 KB) |

**Derivado:** los originales generados miden 1280×720 (hero) y 1152×864 (tarjeta): el `hero-glass-1600` es un **reescalado leve** de 1280→1600 (sin pérdida visible por el blur del vidrio) y el 800 es una reducción. Usa `width/height` explícitos, `decoding="async"` y `loading="lazy"` en la tarjeta (el hero con `fetchpriority="high"`).
Alternativa si no hay `.webp`: los `.jpg`.

## 12. Valores derivados (resumen)
Tablet entera · móvil de Problema/Producto/Wallets/Cierre/Footer · nav compacta · hover de sombra (`--shadow-card-hover`) · máscara de la grilla · alto del recorrido del scrollytelling (`100svh + 170svh`) y umbrales de pasos · todos los valores de §9 · iconos del markup de referencia (aproximados de los `Icon/*` de Figma) · reescalado del hero a 1600.

## 13. Cosas que NO hacer
- No mostrar «Verificado», escudos, checks, candados ni monedas.
- No inventar métricas, clientes ni logos.
- No incluir `klear-viewer.css` en la landing (rompe con selectores globales); usa `.kv*` escopado.
- No usar el logo «small» de 2 planos en el nav/footer.
- No añadir fuentes ni scripts externos.
- No tocar el viewer existente: la landing es `/`, el viewer se mueve a `/app`.
