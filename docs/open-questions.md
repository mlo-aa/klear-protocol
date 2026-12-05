# Preguntas abiertas y decisiones provisionales

## Para Emilio

1. Resuelto: el código propio es Apache-2.0 (`LICENSE`). El material de KHADEVS sigue siendo MIT (`THIRD_PARTY_NOTICES.md`). El esquema del Appendix A se movió a `third_party/sep-appendix-a/`, marcado "licencia por verificar" y excluido de Apache-2.0. No se reescribió porque ya se había leído el original y una reescritura no sería independiente. Pendiente: verificar la licencia del borrador antes de hacer público el repositorio (el historial de git conserva el archivo en su ruta anterior). Las cadenas cortas del §5.3 en `sac.ts` y `en.json` siguen en su sitio.
2. Los estados son "Con descripción" / "Sin descripción — vista técnica" (provisional, falta validarlo con usuarios). Reemplazan a "Descrito" / "No verificado" del brief: "Verificado" prometería algo que el visor no comprueba.
3. Formato de números en español: se usa `es-CR` (agrupa con espacio, coma decimal: `1 250,5`). `es-419` usa punto decimal, contra lo pedido en el brief.
4. Claves de traducción: ¿por nombre de función (`sac.transfer.*`) o esperar identificadores de intención?
5. ¿Modo online de solo lectura? No se implementó.
6. Árboles de autorización profundos en móvil: hoy se indentan; no se probó con árboles de más de dos niveles en pantalla.
7. ¿Con qué wallets o personas validar?
8. Resuelto: en los casos con XDR derivado no se muestra la tarjeta "Transacción" (su cuenta y comisión son de relleno); arriba sale el aviso "Caso de ejemplo, sin transacción real" (texto provisional). El panel de datos crudos sigue mostrando el XDR completo.

## Sobre el borrador y KHADEVS

- PR #2 sin fusionar: se muestra el emisor igual. Para comparar con los `expected`, la capa de pruebas omite el emisor dentro de los montos (`tests/compat.ts`).
- Textos de las razones de fallback, conteo de campos omitidos y forma de mostrar valores crudos siguen la lectura de KHADEVS.
- Los símbolos crudos conservan el escape de XDR-JSON; KHADEVS usa UTF-8 con pérdida.
- JavaScript no distingue `1.0` de `1` en la versión o los índices de un descriptor; KHADEVS rechaza los decimales.
- `documents_ignored` se compara sin línea ni columna.
- CAP-84 (direcciones de contrato muxed): `TODO(draft)` en `src/engine/render.ts`.

## Decisiones que van más allá del brief

- La decodificación usa `@stellar/stellar-xdr-json` (el brief sugería el SDK): el motor trabaja en XDR-JSON, la misma forma que los casos.
- Se admite pegar una preimagen. Una entrada de autorización suelta se lee como la de `signAuthEntry`; con credenciales antiguas sale cruda.
- Se muestran las entradas de autorización de otras operaciones de host; las operaciones clásicas salen con aviso y su JSON.
- En tokens Wasm, el símbolo va seguido del ID abreviado del contrato.

## Límites de lo comprobado

- La prueba de procedencia cubre la pantalla de resultado, no los controles del visor, el panel de datos crudos ni la lista de descriptores ignorados.
- Los casos propios (`fixtures/crafted`) tienen `expected` escritos a mano: no son validación independiente.
- La compilación avisa de un bloque de más de 500 kB.
