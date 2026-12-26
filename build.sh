#!/usr/bin/env bash
set -eu -o pipefail
g++ -std=c++17 -O3 -Wall render.cpp -o render -l:libcairo.so.2
if [[ $# -eq 0 ]]; then exit 0; fi
./render | ffmpeg -hide_banner -loglevel error -nostdin -f rawvideo -pixel_format rgb24 -s 1080x1920 -framerate 30 -i - -i "$1" -map 0:v:0 -map 1:a:0 -map_metadata -1 -c:v libx264 -threads 6 -preset veryfast -crf 16 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "${2:-Fairy.mp4}"
