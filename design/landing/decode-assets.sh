#!/usr/bin/env bash
# Las imágenes/mockups de la landing se subieron como texto base64 (<nombre>.<ext>.b64) porque el conector de GitHub solo admite texto.
# Uso (desde la raíz del repo):  bash design/landing/decode-assets.sh
# Genera los binarios (WebP/JPG/PNG) junto a cada .b64 de design/landing/. Después puedes borrar los .b64 si quieres.
set -euo pipefail
cd "$(dirname "$0")"
find . -name '*.b64' -print0 | while IFS= read -r -d '' f; do
  out="${f%.b64}"
  base64 -d "$f" > "$out" 2>/dev/null || base64 -D -i "$f" -o "$out"
  echo "ok  $out"
done
