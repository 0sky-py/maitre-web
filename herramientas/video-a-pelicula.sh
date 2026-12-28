#!/bin/sh
# Convierte un video en la película de una página Max. Necesita ffmpeg (https://ffmpeg.org) y Python con
# numpy, opencv-python-headless y pillow.
#
#   sh herramientas/video-a-pelicula.sh producto.mp4 nombre
#
# Deja en public/max/nombre/ dos videos: g.mp4 (1600x1000, computadora) y c.mp4 (1000x1000, celular: el centro del cuadro),
# en g/ y c/ 120 fotos de respaldo para los navegadores que no abren video cuadro por cuadro, y los mapas de movimiento
# (g-mapa.webp y c-mapa.webp), con los que la página arma los momentos de en medio.
# Consejos para grabar: producto al centro, fondo negro o blanco parejo, cámara en trípode, 60 cuadros por segundo y que
# gire despacio entre 6 y 12 segundos. Si vas a usar un video de otra persona, revisa que su licencia lo permita.
set -e
video="$1"; nombre="$2"; total="${3:-480}"
if [ -z "$video" ] || [ -z "$nombre" ]; then echo "Uso: sh herramientas/video-a-pelicula.sh video.mp4 nombre [cuadros]"; exit 1; fi
case "$nombre" in *[!a-z0-9-]*) echo "El nombre va en minúsculas, números y guiones."; exit 1;; esac
salida="$(dirname "$0")/../public/max/$nombre"
dura=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$video")
tiene=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$video" | tr -dc 0-9)
fps=$(awk "BEGIN { printf \"%.6f\", $total / $dura }")
# Si el video trae menos cuadros de los que se piden, los de en medio se calculan siguiendo el movimiento.
paso="fps=$fps"
if [ "$tiene" -lt "$total" ]; then echo "El video trae $tiene cuadros: se calculan los que faltan. Puede tardar varios minutos."; paso="minterpolate=fps=$fps:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1"; fi
rm -rf "$salida/g" "$salida/c"; mkdir -p "$salida/g" "$salida/c"
maestro="$salida/maestro.mkv"
ffmpeg -v error -y -i "$video" -an -vf "scale=1600:1000:force_original_aspect_ratio=increase:flags=lanczos,crop=1600:1000,$paso,tpad=stop_mode=clone:stop=30,setpts=N/30/TB" -r 30 -frames:v "$total" -c:v libx264 -qp 8 -preset ultrafast -pix_fmt yuv444p "$maestro"
arma() { # corte, archivo, calidad. Lleva un cuadro completo de cada ocho, para poder avanzar y regresar sin esperar.
  ffmpeg -v error -y -i "$maestro" -an -vf "$1scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -profile:v high -level 4.0 -crf "$3" \
    -x264-params "keyint=8:min-keyint=8:scenecut=0:bframes=0:aq-mode=3:ref=3" -colorspace bt709 -color_primaries bt709 -color_trc iec61966-2-1 -color_range tv -movflags +faststart "$salida/$2.mp4"
}
arma "" g 21
arma "crop=1000:1000," c 22
ffmpeg -v error -y -i "$maestro" -an -filter_complex "[0:v]select='lt(mod(n*120\,$total)\,120)',split[a][b];[b]crop=1000:1000[c]" -fps_mode passthrough \
  -map "[a]" -frames:v 120 -c:v libwebp -q:v 78 -f image2 -start_number 0 "$salida/g/%03d.webp" \
  -map "[c]" -fps_mode passthrough -frames:v 120 -c:v libwebp -q:v 70 -f image2 -start_number 0 "$salida/c/%03d.webp"
rm -f "$maestro"
python3 "$(dirname "$0")/ordena.py" "$salida/g.mp4" "$salida/c.mp4"
echo "Falta el mapa de movimiento. Tarda unos minutos."
python3 "$(dirname "$0")/movimiento.py" "$salida"
echo "Listo: public/max/$nombre"
du -h "$salida/g.mp4" "$salida/c.mp4"
