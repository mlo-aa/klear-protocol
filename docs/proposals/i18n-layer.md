# Propuesta: capa de idiomas (no está en el borrador)

El borrador es solo en inglés. Esto es lo que prueba el prototipo; no es parte del SEP.

## Dos clases de archivo

1. **Mensajes del visor** (`src/i18n/locales/<idioma>.json`): claves planas (`sac.transfer.to`), con `$locale` y `$status`. Las cadenas en inglés de los SAC son las del §5.3.
2. **Traducciones de descriptores** (`src/i18n/descriptors/<idioma>/<nombre>.json`): archivo aparte, el descriptor original no se toca.

```json
{
  "$locale": "es",
  "$status": "proposal-not-in-draft; copy: provisional",
  "descriptorSha256": "<sha256 de los bytes del descriptor>",
  "functions": {
    "submit": {
      "intent": "…",
      "fields": { "requests.0.request_type": { "label": "…", "phrases": { "0": "…" } } }
    }
  }
}
```

## Reglas

- Atada al hash (idea tomada de ERC-8346, que es un borrador): si el descriptor cambia un byte, la traducción deja de valer.
- Todo o nada: mismas funciones, campos, frases y marcadores `{…}`. Si falta algo, la tarjeta entera sale en inglés con un aviso.
- Una tarjeta nunca mezcla idiomas.
- La traducción cambia palabras y formato de números; no cambia direcciones ni qué campos se ven.

## Lo que no resuelve

- Quién firma o publica una traducción. Una traducción maliciosa puede cambiar el sentido ("Retirar" por "Depositar") y pasar todas las comprobaciones.
- Identificadores de intención compartidos (propuesta de Leigh McCulloch en la discusión #2026): no hay lista acordada.
