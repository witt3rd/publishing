#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
scratch=$(mktemp -d)
trap 'rm -f "$scratch/clock.wav"; rmdir "$scratch"' EXIT
# Derive shutter attacks and edit accents from the actual timeline.
node --input-type=module -e 'import {events} from "./film.mjs"; console.log(JSON.stringify(events()))' | python3 clock.py "$scratch/clock.wav"
node film.mjs film | ffmpeg -v error -n -f rawvideo -pix_fmt rgba -s 1920x1080 -r 30 -i pipe:0 -i "$scratch/clock.wav" \
 -vf scale=out_color_matrix=bt709,format=yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
 -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -c:v libx264 -threads 5 -crf 16 -movflags +faststart backward-wheel-v1.mp4
