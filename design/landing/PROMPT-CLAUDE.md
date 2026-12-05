# Prompt para Claude Code — Landing de Klear

Copia y pega esto en Claude Code (en el repo `mlo-aa/klear-protocol`, rama `feat/identidad`).

---

Vas a implementar la **landing de Klear** en la ruta `/` y mover el viewer actual a `/app`. Claude no ve Figma, así que todo está en `design/landing/`. **Lee primero `design/landing/SPEC.md` completo** y abre los mockups (`design/landing/mockups/*`, tras correr `bash design/landing/decode-assets.sh`). Después mira `design/landing/reference/index.html` + `landing.css` + `landing-motion.js`: es una implementación estática de referencia que ya reproduce los mockups a 1440 px (página de 6204 px de alto) y se puede portar a tu framework.

## Qué construir
1. **Landing en `/`** con las 6 secciones del SPEC (nav glass fijo, hero, problema, cómo funciona, producto, para wallets, cierre + footer) y el **copy exacto** de SPEC §7 (provisional: voseo; no lo reescribas ni inventes métricas, clientes ni logos).
2. **Viewer existente en `/app`**. Todos los CTA «Probar el viewer» → `/app`; «Ver en GitHub» → `https://github.com/mlo-aa/klear-protocol`. No cambies la lógica del viewer, solo su ruta.
3. Reutiliza `design/klear-tokens.css`, `design/texture/klear-atmosphere.css` y `design/logo/*.svg`. **No uses `klear-viewer.css` en la landing** (tiene selectores globales); usa el visor escopado `.kv*` de `landing.css`.
4. Imágenes de `design/landing/images/` (hero 1600/800, tarjeta 800/1152; WebP con JPG de respaldo). El laptop se construye **en CSS** (SPEC §6.7).
5. Responsive: desktop 1440 (medido), tablet y móvil según SPEC §5. Móvil medido solo para hero y «Cómo funciona»; el resto está derivado: aplica el mismo criterio visual.

## Y además, agrega vida a la página (importante)
Quiero que la landing se **sienta viva y premium**. Añade, siguiendo **SPEC §9 «Movimiento e interacción»** (ya trae duraciones, easings y umbrales concretos; ajústalos si mejora el resultado):
- **Hovers** en todo lo interactivo: tarjetas con lift + sombra + ligero tilt 3D que sigue al puntero, botones con brillo que sigue al cursor, enlaces con subrayado animado.
- **Scrollytelling**: en *Problema*, el XDR crudo se «traduce» a la vista Klear mientras haces scroll (barrido que consume el XDR y visor que se arma pieza a pieza); en *Cómo funciona*, los pasos 01 → 02 → 03 se activan con el scroll (sección anclada con `position: sticky`).
- **Animaciones**: reveal del logo armando sus 3 planos al cargar, titular del hero entrando línea a línea, aparición al scroll en cascada, contadores en las stats, nav glass que se compacta al scrollear.
- **Moving gradients**: los blobs de la atmósfera (hero, producto, cierre) derivan lentamente, cada uno con su periodo, sin repetirse.
- **Cosas touch / pointer reactive**: parallax suave del vidrio del hero con el puntero, con el dedo y con el giroscopio (donde no pida permiso), y un resplandor que sigue al cursor/dedo. Nada debe depender de `hover` en pantallas táctiles.
Puedes **proponer extras** (microinteracciones, magnetismo en CTAs, etc.) siempre que respeten las reglas de abajo; sé generoso con el pulido, no con el peso.

## Reglas no negociables
- **`prefers-reduced-motion: reduce`**: sin movimiento; todo en su estado final y legible.
- **Sin librerías pesadas** (nada de GSAP, Lenis, Three, Framer Motion…): CSS + JS vanilla (la referencia pesa ~6 KB). Si tu framework ya trae algo ligero para esto, ok.
- **Sin requests externos**: ni fuentes, ni imágenes, ni scripts de terceros, ni analytics. Fuentes autoalojadas.
- Animar solo `transform`/`opacity`/`translate`/`scale`; pausar animaciones fuera de pantalla y con la pestaña oculta; scroll listeners `passive` + `requestAnimationFrame`.
- Progressive enhancement: sin JS la página se ve completa.
- Marca: nada de «Verificado», escudos, checks, candados, monedas, morado/neón. Logo Reveal de 3 planos (nunca el «small» en nav/footer).
- Solo agrega/modifica lo necesario para la landing y la ruta `/app`; no refactorices el resto.

## Verificación (antes de dar por terminado)
1. Compara cada sección a 1440 px con su mockup (`desktop-01…06`) y a 390 px con `mobile-*`. Diferencias de ≤ 2 px están bien.
2. Verifica la lista de SPEC §9.9 (reduced-motion, sin JS, 60 fps, Network sin requests externos, táctil).
3. Comprueba `/` y `/app` y que los CTA navegan bien.
4. Resume al final qué valores del SPEC «derivados» ajustaste y por qué.
