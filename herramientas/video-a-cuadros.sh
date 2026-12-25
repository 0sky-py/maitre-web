#!/bin/sh
# Convierte un video en los cuadros de una página Max. Necesita ffmpeg (https://ffmpeg.org).
#
#   sh herramientas/video-a-cuadros.sh producto.mp4 nombre 120
#
# Deja en public/max/nombre/ dos juegos: g (1600x1000, computadora) y c (1000x1000, celular, el centro del cuadro).
# Consejos para grabar: producto al centro, fondo negro o blanco parejo, cámara en trípode y que gire despacio
# entre 6 y 12 segundos. Si vas a usar un video de otra persona, revisa que su licencia lo permita.
set -e
video="$1"; nombre="$2"; total="${3:-120}"
if [ -z "$video" ] || [ -z "$nombre" ]; then echo "Uso: sh herramientas/video-a-cuadros.sh video.mp4 nombre [cuadros]"; exit 1; fi
case "$nombre" in *[!a-z0-9-]*) echo "El nombre va en minúsculas, números y guiones."; exit 1;; esac
salida="$(dirname "$0")/../public/max/$nombre"
dura=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$video")
fps=$(awk "BEGIN { printf \"%.6f\", $total / $dura }")
rm -rf "$salida/g" "$salida/c"; mkdir -p "$salida/g" "$salida/c"
ffmpeg -v error -y -i "$video" -an -filter_complex \
  "[0:v]fps=$fps,scale=1600:1000:force_original_aspect_ratio=increase:flags=lanczos,crop=1600:1000,split[a][b];[b]crop=1000:1000[c]" \
  -map "[a]" -frames:v "$total" -c:v libwebp -q:v 78 -f image2 -start_number 0 "$salida/g/%03d.webp" \
  -map "[c]" -frames:v "$total" -c:v libwebp -q:v 70 -f image2 -start_number 0 "$salida/c/%03d.webp"
echo "Listo: $(ls "$salida/g" | wc -l) cuadros en public/max/$nombre"
du -sh "$salida/g" "$salida/c"
