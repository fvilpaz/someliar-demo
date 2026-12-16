#!/usr/bin/env bash
# Regenera la demo desde la app real:  bash tools/generar.sh [ruta de SoMeliaR]
# Necesita un Python con los requisitos de SoMeliaR (variable PY; por defecto "python").
# Trabaja en una carpeta temporal: la app real no se toca y aquí solo se sustituyen las páginas generadas.
set -euo pipefail

APP="${1:-../SoMeliaR}"
PY="${PY:-python}"
HERE="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

"$PY" "$HERE/tools/cargar_datos.py" "$APP" "$TMP/copia"
"$PY" "$HERE/tools/capturar.py" "$TMP/copia" "$TMP/sitio"

cd "$HERE"
rm -f -- *.html assets/vinos.js assets/pedidos.js assets/en.js   # solo lo que genera capturar.py
rm -rf -- static
cp "$TMP"/sitio/*.html .
cp -r "$TMP/sitio/static" .
cp "$TMP/sitio/assets/vinos.js" "$TMP/sitio/assets/pedidos.js" "$TMP/sitio/assets/en.js" assets/
touch .nojekyll
echo "Demo regenerada en $HERE"
