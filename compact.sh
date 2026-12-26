#!/usr/bin/env bash
set -eu
ffmpeg -loglevel error -i "$1" -c:v libx264 -threads 8 -preset veryfast -crf 23 -maxrate 16M -bufsize 20M -pix_fmt yuv420p -movflags +faststart -c:a copy "${2:-Fairy-ASCII.mp4}"
