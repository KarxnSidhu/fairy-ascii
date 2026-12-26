# Fairy · Veltrix
A 35-second, portrait-format ASCII film. The picture is entirely procedural. Each frame draws on a 180 by 240 character grid with a custom 5 by 7 glyph atlas, supersampled vector shapes, a soft light pass and a 30 fps clock.

## Render
Run these commands from the extracted project directory on Linux. Use a C++17 compiler, Cairo 2 ABI (libcairo.so.2), FFmpeg with libx264, and the Cormorant Garamond Italic and DejaVu Sans fonts. The piano recording is a separate input. Use the original 35-second Fairy MP3 from the project.

```sh
bash build.sh "/path/to/original.mp3" "Fairy.mp4"
```

## Preview
Build without arguments to compile only. The review script accepts 12 times in seconds and writes a contact sheet one directory up.

```sh
bash build.sh
bash review.sh 0.2 2.72 4.76 6.51 9.1 12.7 15.45 17.6 19.01 21.45 28 33
```

## Edit
The shot function in render.cpp controls the sequence. The individual objects have their own drawing functions. Change the RGB mix in raster to adjust the palette. The first column of cues.txt gives the attack time and the second gives its strength. These cues drive short pulses. Change the scene times as well if you replace the recording.

| Seconds | Action |
| --- | --- |
| 0.00–2.72 | A star falls through a crescent |
| 2.72–8.48 | A silkmoth rises from the reflection |
| 8.48–15.82 | A lotus opens on the water |
| 15.82–18.29 | A spiral of moths closes in |
| 18.29–25.90 | The fairy unfolds her wings |
| 25.90–31.42 | The lake returns and the moon contracts |
| 31.42–35.03 | Title and fade |

To make the smaller delivery copy after rendering the master, run the following command.

```sh
bash compact.sh Fairy.mp4 Fairy-ASCII.mp4
```

## Browser edition
The web directory contains the interactive player. Supply your own 35-second piano recording as web/fairy.mp3 and run `python -m http.server 8000 -d web`. Open http://localhost:8000. The audio file stays outside Git.
