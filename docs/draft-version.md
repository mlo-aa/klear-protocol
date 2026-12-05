# Versión del borrador seguida

- SEP *Contract Display Descriptors* (número sin asignar), versión 0.0.1, estado Draft.
- Texto: rama `sep-contract-display-descriptors` de `overcat/stellar-protocol`, **commit `b9142bc`** (1 dic 2026).
- **PR #2** (https://github.com/overcat/stellar-protocol/pull/2): exige mostrar el emisor junto al código del activo. **Sin fusionar al 4 dic 2026.** El prototipo ya lo muestra; es una decisión propia hasta que se fusione.
- Casos: `KHADEVS/soroban-clear-sign-cases`, commit `0a7d466`.
- `third_party/sep-appendix-a/descriptor.schema.json` es el esquema del Appendix A, extraído del texto. La licencia del texto del borrador no está verificada: revisar antes de publicar. La licencia Apache-2.0 del prototipo no cubre ese contenido.

Regla: si el borrador y KHADEVS discrepan, gana el texto en `b9142bc` y la discrepancia se anota en `open-questions.md`.
