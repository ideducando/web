#!/usr/bin/env bash
# Prepara la carpeta de trabajo de un reel de IdEducando:
#   bash preparar.sh <carpeta> [ejemplo]
# <carpeta>: mejor en el scratchpad de la sesión, nunca dentro del repositorio (los fotogramas y la voz no se suben).
# [ejemplo]: nombre de una carpeta de ejemplos/ para partir de un reel ya hecho (por ejemplo, lo-necesitas-montado).
#
# Copia la plantilla (index.html, estilos.css, biblioteca.js, guion.py), las herramientas, la música, las letras de
# Fontsource (hace falta haber hecho npm install en la web), el símbolo y el logo. Si está el repositorio privado
# material-de-pago al lado de la web, copia también los cuatro bocetos de RORESMO que ya se han enseñado en público.
# Crea una vez el entorno de Python para alinear la voz (faster-whisper): <carpeta>/../venv-reels, o VENV_REELS.
set -euo pipefail
HERR="$(cd "$(dirname "$0")" && pwd)"
SKILL="$(dirname "$HERR")"
WEB="$(cd "$SKILL/../../.." && pwd)"
DEST="${1:?Di la carpeta de trabajo: bash preparar.sh /ruta/al/scratchpad/reel-nombre}"
EJEMPLO="${2:-}"

mkdir -p "$DEST/recursos/letras"
FS="$WEB/node_modules/@fontsource"
if [ ! -d "$FS/outfit" ]; then echo "Faltan las letras: haz npm install en $WEB" >&2; exit 1; fi
cp "$FS"/outfit/files/outfit-latin-{700,800,900}-normal.woff2 \
   "$FS"/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-{400,700}-normal.woff2 \
   "$FS"/young-serif/files/young-serif-latin-400-normal.woff2 "$DEST/recursos/letras/"
cp "$WEB/marca/simbolo.svg" "$WEB/marca/09-logo-horizontal-transparente.png" "$DEST/recursos/"
cp "$SKILL"/plantilla/{estilos.css,biblioteca.js} "$DEST/"
if [ -n "$EJEMPLO" ]; then
  cp "$SKILL/ejemplos/$EJEMPLO"/{index.html,guion.py} "$DEST/"
else
  cp "$SKILL"/plantilla/{index.html,guion.py} "$DEST/"
fi
cp "$HERR"/{alinear.py,grabar.cjs,muestras.cjs,capturar-web.cjs,mezclar.py} "$DEST/"
cp "$SKILL/musica/musica-1.mp3" "$DEST/"

# RORESMO: solo los bocetos ya enseñados en público (carrusel de RORESMO), y nunca al repositorio público.
PRIV="${MATERIAL_DE_PAGO:-$WEB/../material-de-pago}/generadores/roresmo/dibujos/salida/svg"
if [ -d "$PRIV" ]; then
  for p in hola jugar agua ayudar; do cp "$PRIV/$p-a.svg" "$DEST/recursos/roresmo-$p.svg"; done
  echo "RORESMO: copiados hola, jugar, agua y ayudar"
else
  echo "RORESMO: no encuentro el repositorio privado; las escenas con tablero usarán dibujos propios"
fi

VENV="${VENV_REELS:-$(dirname "$DEST")/venv-reels}"
if [ ! -x "$VENV/bin/python" ] || ! "$VENV/bin/python" -c "import faster_whisper, soundfile, scipy" 2>/dev/null; then
  echo "Creando el entorno de Python para alinear la voz en $VENV (unos minutos, solo la primera vez)…"
  python3 -m venv "$VENV"
  "$VENV/bin/pip" install -q faster-whisper soundfile scipy numpy
fi
echo "Listo: $DEST"
echo "Alinear con: cd \"$DEST\" && \"$VENV/bin/python\" alinear.py toma-1.mp3"
