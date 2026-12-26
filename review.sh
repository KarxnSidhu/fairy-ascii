#!/usr/bin/env bash
./render "$@" | ffmpeg -v error -y -f rawvideo -pixel_format rgb24 -s 1080x1920 -framerate 30 -i - -vf "scale=324:576:flags=lanczos,tile=4x3" -frames:v 1 ../check.png
