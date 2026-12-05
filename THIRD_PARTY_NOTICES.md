# Avisos de terceros

## KHADEVS/soroban-clear-sign-cases

Commit `0a7d466`. Copiado en `vendor/khadevs-cases/`. Además, la validación y el render de `src/engine/validate.ts` y `src/engine/render.ts` siguen su lectura del borrador.

```
MIT License

Copyright (c) 2026 Khadim

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Esquema del Appendix A del borrador SEP (licencia por verificar)

`third_party/sep-appendix-a/descriptor.schema.json` viene del borrador (`b9142bc`). Se decidió separarlo, no reescribirlo, y excluirlo de la licencia Apache-2.0 del repositorio. Ver `third_party/sep-appendix-a/LICENCIA-POR-VERIFICAR.md`.

Las etiquetas en inglés de las llamadas a Stellar Asset Contracts (§5.3), en `src/engine/sac.ts` y `src/i18n/locales/en.json`, también reproducen cadenas cortas del borrador.

## Fuentes (SIL Open Font License 1.1)

Space Grotesk e IBM Plex Mono, vía `@fontsource` 5.3.0, servidas desde el propio sitio. Texto y copyright: `node_modules/@fontsource/*/LICENSE`. Se debe incluir al redistribuir una compilación.

## Dependencias Apache-2.0

- `@stellar/stellar-sdk` 17.5.0. Texto: `node_modules/@stellar/stellar-sdk/LICENSE`.
- `@stellar/stellar-xdr-json` 30.0.0 (https://github.com/stellar/js-stellar-xdr-json). El paquete de npm no declara licencia ni la incluye; Apache-2.0 se comprobó en el repositorio.

Texto de la licencia: https://www.apache.org/licenses/LICENSE-2.0

Si se publica una compilación (`dist/`), hay que incluir el texto completo de Apache-2.0 y revisar los avisos de las demás dependencias empaquetadas (React, MIT, entre otras).

## La librería compilada (`dist-lib/`)

Incluye una copia sin cambios del wasm de `@stellar/stellar-xdr-json` 30.0.0, con el nombre `klear_xdr.wasm` (Apache-2.0), y las especificaciones, descriptores y datos de KHADEVS (MIT, arriba) con los que se leen los XDR. `@stellar/stellar-sdk` y React no se copian: son dependencias.
