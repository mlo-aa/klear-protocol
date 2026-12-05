<!-- copy: provisional -->
# Klear Protocol — prototipo de validación

Un visor web local y una librería para wallets y dApps ([guía de integración](docs/INTEGRATION.md), en español e inglés). Pegás un XDR en base64 y te muestra, en español, portugués (BR) o inglés, qué se está por autorizar. Sigue el borrador del SEP *Contract Display Descriptors* en el commit fijado en [docs/draft-version.md](docs/draft-version.md).

## Cómo correrlo

Requiere Node 22.12 o superior.

```
npm install
npm run dev      # landing en http://localhost:5173/es (o /en), docs en /es/docs y visor en /es/app; funciona sin internet después de instalar
npm test
npm run build    # tests (de ahí sale el número de la landing), tipos, la web y la librería (dist-lib/)
npm run test:lib # compila la librería y la prueba en Node, importándola por su nombre
npm run demo     # wallet de ejemplo (firma simulada) en http://127.0.0.1:5174
```

Se puede abrir un caso directo por URL: `/es/app?caso=sac-usdc-transfer` (`/en/app` en inglés; `?lang=pt-BR` en portugués).

Acepta: `TransactionEnvelope` (incluido fee bump), `SorobanAuthorizationEntry` y la preimagen que firma una wallet (`HashIdPreimage`).

## Qué NO hace

No firma nada, no maneja claves ni passkeys, no se conecta a wallets ni a ninguna red, y no envía transacciones. No es la implementación de referencia del SEP: es *una lectura* de un borrador que todavía cambia, igual que la de KHADEVS. El estado "Con descripción" significa que hay una descripción que coincide con la llamada y pasó las comprobaciones; **no** significa que el contrato sea honesto ni que el descriptor sea confiable. No tiene modo online: solo conoce los contratos, specs y descriptores congelados en `vendor/` y `fixtures/` (en testnet, solo el XLM nativo), y todo lo demás sale como "Sin descripción". Los textos en español y portugués son provisionales y nadie los validó con usuarios.

## Dónde está cada cosa

| Carpeta | Contenido |
| --- | --- |
| `src/decode` | XDR → XDR-JSON |
| `src/lib` | API pública: `klear-protocol`, `klear-protocol/react` y `styles.css` |
| `src/context` | Estado congelado contra el que se lee un XDR |
| `examples/wallet-demo` | Wallet de ejemplo |
| `src/engine` | Reglas del borrador (las secciones se citan en comentarios) |
| `src/i18n` | Idiomas. Es una **propuesta**, no está en el borrador: [docs/proposals/i18n-layer.md](docs/proposals/i18n-layer.md) |
| `src/site`, `src/i18n/site` | Rutas `/es` y `/en`, nav y textos del sitio |
| `src/docs` | `/docs`, generada desde [docs/INTEGRATION.md](docs/INTEGRATION.md) |
| `src/landing` | La landing, según [design/landing/SPEC.md](design/landing/SPEC.md) |
| `src/view`, `src/ui` | Modelo de pantalla y componentes. Buscar `// DESIGN: Emilio` y `// copy: provisional` |
| `vendor/khadevs-cases` | Casos de KHADEVS, sin cambios |
| `fixtures/crafted` | Casos propios |
| `tests` | Casos, procedencia de cada valor, i18n |

Decisiones y dudas pendientes: [docs/open-questions.md](docs/open-questions.md). Licencia del código propio: Apache-2.0 ([LICENSE](LICENSE)), que **no** cubre [third_party/sep-appendix-a](third_party/sep-appendix-a/LICENCIA-POR-VERIFICAR.md) (licencia por verificar). Licencias de terceros: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
