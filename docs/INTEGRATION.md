<!-- copy: provisional -->
# Integrar Klear / Integrating Klear

[Español](#español) · [English](#english)

---

## Español

### Introducción

Klear lee un XDR y devuelve qué se está por autorizar, para mostrarlo **antes** de firmar. No firma, no maneja claves, no se conecta a wallets ni a ninguna red. Es un prototipo: *una lectura* de un borrador de SEP que todavía cambia, no una implementación de referencia.

### Cómo funciona

1. **Decodifica** el XDR a XDR-JSON, en tu dispositivo.
2. **Busca** qué sabe de cada contrato en su estado congelado (y en lo que le pases por `context`).
3. **Comprueba** que haya una descripción que coincida con la llamada y sus valores.
4. **Devuelve** una tarjeta por cada operación y autorización: descrita, o con los datos originales.

### Instalación

Todavía no está en npm. Se instala desde GitHub; el repositorio es privado, así que `git` tiene que tener acceso.

```
npm install git+https://github.com/mlo-aa/klear-protocol.git#main
```

La instalación compila la librería (script `prepare`). Requisitos: Node 22.12 o superior para compilar y para usarla en Node; el paquete es solo ESM. React es opcional (peer dependency, `^18.3` o `^19`; probado con 19).

### Motor (describe/init)

```ts
import { describe, init, KlearError } from "klear-protocol";

await init(); // opcional: precarga el wasm; describe() lo hace solo si hace falta

try {
  const result = await describe(xdr, { network: "mainnet", lang: "es" });
  for (const card of result.cards) {
    console.log(card.badge, card.intent, card.rows, card.warnings, card.notices);
  }
} catch (e) {
  // KlearError: "empty" | "invalid" | "failed". No hay nada leído: no lo trates como seguro.
}
```

Acepta `TransactionEnvelope` (incluido fee bump), `SorobanAuthorizationEntry` y `HashIdPreimage`, en base64. `network`: `"mainnet"` o `"testnet"`. `lang`: `"es"`, `"pt-BR"` o `"en"`.

Si dibujás tu propia interfaz, mostrá **todo** esto:

| Campo | Qué es |
| --- | --- |
| `result.warnings` | Avisos sobre la entrada completa |
| `result.transaction` | Cuenta de origen, comisión y memo (`null` para autorizaciones sueltas) |
| `result.cards` | **Todas** las operaciones y autorizaciones, en orden. No muestres solo la primera |
| `card.state`, `card.badge` | `"described"` o `"raw"`, y su texto |
| `card.intent`, `card.rows` | Qué hace y con qué valores. No acortes direcciones ni emisores |
| `card.warnings`, `card.notices`, `card.hint`, `card.origin` | Avisos y contexto |
| `card.reason` | Por qué no hay descripción, cuando se sabe |
| `card.rawRows` | Los datos originales |
| `card.authorization`, `card.depth` | A qué autorización pertenece y su nivel en el árbol |
| `card.lang` | Idioma real de la tarjeta; puede no ser el pedido |

Los textos que vienen del XDR o de un descriptor no son confiables: insertalos como texto, nunca como HTML.

#### Agregar tu propio contexto

```ts
await describe(xdr, {
  network: "testnet",
  lang: "es",
  context: {
    contracts: { "C…": { kind: "wasm", wasmHash: "…", spec: { contractspecv0: "…" } } },
    tokens: { "C…": { decimals: 7, symbol: "ABC", source: "contract" } },
    descriptors: [{ name: "mi-descriptor.json", json: textoTalCual }],
  },
});
```

Tiene prioridad sobre el estado incluido. Solo pasá datos en los que tu wallet confía. Revisá `result.ignoredDescriptors`.

### Componente React (KlearView)

```tsx
import { KlearView } from "klear-protocol/react";
import "klear-protocol/styles.css";

<KlearView
  xdr={xdr}
  network="mainnet"
  lang="es"
  theme="auto" // "light" | "dark" | "auto"
  onResult={(result) => setCanConfirm(true)}
  onError={() => setCanConfirm(false)}
/>;
```

- Habilitá "Firmar" recién con `onResult`, y volvé a deshabilitarlo cuando cambie `xdr`.
- El CSS está limitado a `.klear`. No incluye fuentes: usa Space Grotesk e IBM Plex Mono si tu app las carga, y si no, las del sistema.

<!-- docs:demo -->

#### El wasm y los empaquetadores

El wasm de `stellar-xdr-json` viaja con la librería y se carga desde tu propio sitio; no hay pedidos a terceros. Con Vite, agregá esto para que el servidor de desarrollo no separe el código de su wasm:

```ts
optimizeDeps: { exclude: ["klear-protocol", "@stellar/stellar-xdr-json"], include: ["@stellar/stellar-sdk"] }
```

Si servís el wasm desde otra ruta: `await init({ wasmUrl: "/assets/klear_xdr.wasm" })` (el archivo se exporta como `klear-protocol/klear_xdr.wasm`). Probado con Vite y con Node; otros empaquetadores no se probaron.

### Estados

| Estado | Texto en pantalla | `card.state` |
| --- | --- | --- |
| Descrita | "Con descripción" | `"described"` |
| Sin descripción | "Sin descripción — vista técnica" | `"raw"` |

Klear no tiene una descripción que coincida con esa llamada y pase las comprobaciones: contrato desconocido, sin descriptor, descriptor que no corresponde, datos que no cuadran, u operaciones clásicas. La tarjeta muestra solo los datos originales.

**No** significa que sea malicioso, y "Con descripción" **no** significa que sea seguro: solo dice que hay una descripción que coincide. No dice nada sobre la honestidad del contrato ni de quien escribió el descriptor. Tu wallet decide qué hacer con una tarjeta `"raw"`; lo prudente es que la persona la vea antes de firmar.

### Referencia de tipos (KlearResult)

Los tipos públicos están en [`src/lib/types.ts`](https://github.com/mlo-aa/klear-protocol/blob/main/src/lib/types.ts).

<!-- docs:types -->

### Ejemplo de wallet

Hay un ejemplo completo en [`examples/wallet-demo`](https://github.com/mlo-aa/klear-protocol/tree/main/examples/wallet-demo): `npm run demo` dentro del repositorio. La firma es simulada.

### Límites actuales

- **El estado de la red está congelado** (mainnet al 2026-11-18). Si un contrato se actualizó después, Klear no se entera y podría mostrar una descripción que ya no corresponde. Antes de usarlo con usuarios reales, pasá en `context.contracts` el `wasmHash` actual que lea tu wallet.
- Mainnet conoce solo unos pocos contratos y descriptores; testnet, solo el XLM nativo. Casi todo lo demás sale "Sin descripción".
- No hay modo online ni simulación: no se muestran efectos ni cambios de saldo.
- El peso es considerable: wasm de unos 3,6 MB (0,75 MB con gzip) más `@stellar/stellar-sdk`.
- Textos en español y portugués provisionales, sin validar con usuarios. La API es 0.x y puede cambiar.

### Licencia

El código propio es Apache-2.0. Esa licencia **no** cubre el esquema del Appendix A del borrador, que está por verificar. Los avisos de terceros están en [`THIRD_PARTY_NOTICES.md`](https://github.com/mlo-aa/klear-protocol/blob/main/THIRD_PARTY_NOTICES.md).

---

## English

### Introduction

Klear reads an XDR and returns what is about to be authorized, so you can show it **before** signing. It does not sign, handle keys, or connect to wallets or any network. It is a prototype: *one reading* of a draft SEP that is still changing, not a reference implementation.

### How it works

1. It **decodes** the XDR to XDR-JSON, on your device.
2. It **looks up** what it knows about each contract in its frozen state (and in what you pass in `context`).
3. It **checks** that a description matches the call and its values.
4. It **returns** one card per operation and authorization: described, or with the original data.

### Install

Not on npm yet. Install from GitHub; the repository is private, so `git` needs access to it.

```
npm install git+https://github.com/mlo-aa/klear-protocol.git#main
```

Installing builds the library (`prepare` script). Requires Node 22.12+ to build and to run it in Node; the package is ESM only. React is optional (peer dependency, `^18.3` or `^19`; tested with 19).

### Engine (describe/init)

```ts
import { describe, init, KlearError } from "klear-protocol";

await init(); // optional: preloads the wasm; describe() does it if needed

try {
  const result = await describe(xdr, { network: "mainnet", lang: "en" });
  for (const card of result.cards) {
    console.log(card.badge, card.intent, card.rows, card.warnings, card.notices);
  }
} catch (e) {
  // KlearError: "empty" | "invalid" | "failed". Nothing was read: do not treat it as safe.
}
```

Accepts base64 `TransactionEnvelope` (fee bump included), `SorobanAuthorizationEntry` and `HashIdPreimage`. `network`: `"mainnet"` or `"testnet"`. `lang`: `"es"`, `"pt-BR"` or `"en"`.

If you draw your own UI, show **all** of this:

| Field | What it is |
| --- | --- |
| `result.warnings` | Warnings about the input as a whole |
| `result.transaction` | Source account, fee and memo (`null` for standalone authorizations) |
| `result.cards` | **Every** operation and authorization, in order. Never only the first one |
| `card.state`, `card.badge` | `"described"` or `"raw"`, and its label |
| `card.intent`, `card.rows` | What it does and with which values. Do not shorten addresses or issuers |
| `card.warnings`, `card.notices`, `card.hint`, `card.origin` | Warnings and context |
| `card.reason` | Why there is no description, when known |
| `card.rawRows` | The original data |
| `card.authorization`, `card.depth` | Which authorization it belongs to and its level in the tree |
| `card.lang` | The card's actual language; it may differ from the one requested |

Text coming from the XDR or from a descriptor is untrusted: insert it as text, never as HTML.

#### Adding your own context

```ts
await describe(xdr, {
  network: "testnet",
  lang: "en",
  context: {
    contracts: { "C…": { kind: "wasm", wasmHash: "…", spec: { contractspecv0: "…" } } },
    tokens: { "C…": { decimals: 7, symbol: "ABC", source: "contract" } },
    descriptors: [{ name: "my-descriptor.json", json: exactText }],
  },
});
```

It takes priority over the bundled state. Only pass data your wallet trusts. Check `result.ignoredDescriptors`.

### React component (KlearView)

```tsx
import { KlearView } from "klear-protocol/react";
import "klear-protocol/styles.css";

<KlearView
  xdr={xdr}
  network="mainnet"
  lang="en"
  theme="auto" // "light" | "dark" | "auto"
  onResult={(result) => setCanConfirm(true)}
  onError={() => setCanConfirm(false)}
/>;
```

- Enable "Sign" only after `onResult`, and disable it again when `xdr` changes.
- The CSS is scoped to `.klear`. No fonts are included: it uses Space Grotesk and IBM Plex Mono if your app loads them, system fonts otherwise.

<!-- docs:demo -->

#### The wasm and bundlers

The `stellar-xdr-json` wasm ships with the library and loads from your own site; there are no third-party requests. With Vite, add this so the dev server does not separate the code from its wasm:

```ts
optimizeDeps: { exclude: ["klear-protocol", "@stellar/stellar-xdr-json"], include: ["@stellar/stellar-sdk"] }
```

To serve the wasm from elsewhere: `await init({ wasmUrl: "/assets/klear_xdr.wasm" })` (the file is exported as `klear-protocol/klear_xdr.wasm`). Tested with Vite and Node; other bundlers have not been tried.

### States

| State | On screen | `card.state` |
| --- | --- | --- |
| Described | "Described" | `"described"` |
| No description | "No description — technical view" | `"raw"` |

Klear has no description that matches that call and passes its checks: unknown contract, no descriptor, a descriptor that does not apply, inconsistent data, or classic operations. The card shows only the original data.

It does **not** mean the call is malicious, and "Described" does **not** mean it is safe: it only says a matching description exists. It says nothing about the honesty of the contract or of the descriptor's author. Your wallet decides what to do with a `"raw"` card; the prudent choice is to make sure the person sees it before signing.

### Type reference (KlearResult)

The public types live in [`src/lib/types.ts`](https://github.com/mlo-aa/klear-protocol/blob/main/src/lib/types.ts).

<!-- docs:types -->

### Wallet example

A full example lives in [`examples/wallet-demo`](https://github.com/mlo-aa/klear-protocol/tree/main/examples/wallet-demo): run `npm run demo` inside the repository. Signing is simulated.

### Current limits

- **Network state is frozen** (mainnet as of 2026-11-18). If a contract was upgraded later, Klear cannot know and might show a description that no longer applies. Before using it with real users, pass the current `wasmHash` your wallet reads in `context.contracts`.
- Mainnet knows only a few contracts and descriptors; testnet only native XLM. Nearly everything else comes out as "No description".
- No online mode and no simulation: no effects or balance changes are shown.
- It is heavy: about 3.6 MB of wasm (0.75 MB gzipped) plus `@stellar/stellar-sdk`.
- Spanish and Portuguese copy is provisional and not user-tested. The API is 0.x and may change.

### License

The project’s own code is Apache-2.0. That license does **not** cover the draft’s Appendix A schema, whose license is still to be verified. Third-party notices are in [`THIRD_PARTY_NOTICES.md`](https://github.com/mlo-aa/klear-protocol/blob/main/THIRD_PARTY_NOTICES.md).
