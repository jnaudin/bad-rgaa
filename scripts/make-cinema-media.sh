#!/bin/sh
# Builds the media of « Le grand départ » and the decorative embers, from the site's drawings and free Piper voices.
# Needs ffmpeg, rsvg-convert, curl and piper (uv tool install piper-tts). Run from the repository root: sh scripts/make-cinema-media.sh
set -eu

OUT=static/videos
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT

# The drawing without its own <svg> wrapper, background and ground shadow, to place it in a scene.
inner() { sed -e '1d' -e '$d' -e '/<rect width="320"/d' -e '/cy="218"/d' "static/images/$1"; }

cat > "$WORK/sol.svg" <<EOF
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360" width="480" height="360">
	<rect width="480" height="360" fill="#1d2340"/>
	<path d="M0 300l120-90 70 40 50-60 80 70 160-40v140H0z" fill="#3a2a2a"/>
	<g transform="translate(80 80) scale(1)">$(inner josiane.svg)</g>
</svg>
EOF

cat > "$WORK/envol.svg" <<EOF
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360" width="480" height="360">
	<rect width="480" height="360" fill="#1d2340"/>
	<circle cx="400" cy="70" r="34" fill="#f6e3cb"/>
	<path d="M0 330l120-60 70 30 50-40 80 50 160-30v70H0z" fill="#3a2a2a"/>
	<g transform="translate(150 10) scale(0.6)">$(inner josiane.svg)</g>
</svg>
EOF

rsvg-convert -w 480 -h 360 "$WORK/sol.svg" -o "$WORK/sol.png"
rsvg-convert -w 480 -h 360 "$WORK/envol.svg" -o "$WORK/envol.png"

# Free voices only, since the films are CC BY-SA: LJSpeech is public domain, Siwis is CC BY 4.0.
VOICES=${PIPER_VOICES:-$HOME/.cache/bad-rgaa/voices}
mkdir -p "$VOICES"
for voice in en/en_US/ljspeech/medium/en_US-ljspeech-medium fr/fr_FR/siwis/medium/fr_FR-siwis-medium; do
	for ext in .onnx .onnx.json; do
		[ -f "$VOICES/$(basename "$voice")$ext" ] || curl -fsSL -o "$VOICES/$(basename "$voice")$ext" "https://huggingface.co/rhasspy/piper-voices/resolve/main/$voice$ext"
	done
done
speak() { echo "$2" | piper -m "$VOICES/$1.onnx" --length-scale "${4:-1}" -f "$3" 2>/dev/null; }

# Josiane speaks English at 1 s; the French dub says the same; the audio description speaks while she flies, at 4.5 s.
speak en_US-ljspeech-medium "Goodbye, volcano. I will be back for dinner." "$WORK/vo-voice.wav"
# A touch faster, to end with its subtitle at 4 s.
speak fr_FR-siwis-medium "Au revoir, volcan. Je rentre pour le dîner." "$WORK/vf-voice.wav" 0.85
speak fr_FR-siwis-medium "Josiane s'envole au-dessus du volcan, vers la lune." "$WORK/ad-voice.wav"

voice_at() { ffmpeg -v error -y -i "$1" -af "adelay=$2|$2,apad" -t 8 -ar 48000 -ac 2 "$3"; }
voice_at "$WORK/vo-voice.wav" 1000 "$WORK/vo.wav"
voice_at "$WORK/vf-voice.wav" 1000 "$WORK/vf.wav"
voice_at "$WORK/ad-voice.wav" 4500 "$WORK/ad.wav"
ffmpeg -v error -y -i "$WORK/vo.wav" -i "$WORK/ad.wav" -filter_complex amix=inputs=2:normalize=0 "$WORK/vo-ad.wav"

ffmpeg -v error -y -loop 1 -t 4 -i "$WORK/sol.png" -loop 1 -t 4 -i "$WORK/envol.png" \
	-filter_complex "[0][1]concat=n=2:v=1:a=0,format=yuv420p,fps=12" -c:v libvpx-vp9 -b:v 200k "$WORK/image.webm"

film() { ffmpeg -v error -y -i "$WORK/image.webm" -i "$1" -map 0:v -map 1:a -c:v copy -c:a libopus -b:a 48k -shortest "$OUT/$2"; }
film "$WORK/vo.wav" grand-depart.webm
film "$WORK/vf.wav" grand-depart-doublage.webm
film "$WORK/vo-ad.wav" grand-depart-audiodescription.webm

# What a download keeps: the film, its audio description as a second audio track, and its subtitles.
ffmpeg -v error -y -i "$WORK/image.webm" -i "$WORK/vo.wav" -i "$WORK/vo-ad.wav" -i "$OUT/grand-depart.vtt" \
	-map 0:v -map 1:a -map 2:a -map 3:s -c:v copy -c:a libopus -b:a 48k -c:s webvtt \
	-metadata:s:a:0 title="Version originale" -metadata:s:a:1 title="Audiodescription" -metadata:s:a:1 language=fra \
	-metadata:s:s:0 language=fra -shortest "$OUT/grand-depart-complet.webm"

# Four seconds of embers rising, played once: decoration, not information.
cat > "$WORK/braises.svg" <<EOF
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 60" width="480" height="60">
	<rect width="480" height="60" fill="#1d2340"/>
	<g fill="#ff9d4d"><circle cx="40" cy="50" r="3"/><circle cx="130" cy="44" r="2"/><circle cx="220" cy="52" r="3"/><circle cx="310" cy="46" r="2"/><circle cx="400" cy="50" r="3"/></g>
</svg>
EOF
rsvg-convert -w 480 -h 60 "$WORK/braises.svg" -o "$WORK/braises.png"
ffmpeg -v error -y -loop 1 -t 4 -i "$WORK/braises.png" -vf "scroll=vertical=-0.004,format=yuv420p,fps=12" -c:v libvpx-vp9 -b:v 60k -an "$OUT/braises.webm"

ls -la "$OUT"/grand-depart* "$OUT"/braises.webm
