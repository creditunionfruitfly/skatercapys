#!/bin/sh
set -eu
# Two identically timed camera passes, cropped without resampling the wall.
test "$#" = 2 || { echo "Usage: $0 FRAMES_DIRECTORY OUTPUT.mp4" >&2; exit 1; }
"${FFMPEG:-ffmpeg}" -y -hide_banner -loglevel error -framerate 30 -i "$1"/4803-high/%03d.png -framerate 30 -i "$1"/4805-high/%03d.png -filter_complex "[0:v]crop=1280:346:0:0,pad=1280:392:0:46:color=0x161627,drawtext=fontfile='/System/Library/Fonts/Supplemental/Arial Bold.ttf':text='BEFORE     /     NEON LOUNGE     /     4803':fontcolor=0xffbd72:fontsize=21:x=20:y=13[a];[1:v]crop=1280:346:0:0,pad=1280:392:0:46:color=0x161627,drawtext=fontfile='/System/Library/Fonts/Supplemental/Arial Bold.ttf':text='FIXED     /     NEON LOUNGE     /     4805':fontcolor=0x71ead2:fontsize=21:x=20:y=13[b];[a][b]vstack=2[out]" -map "[out]" -an -crf 22 -preset medium -pix_fmt yuv420p -movflags +faststart -c:v libx264 "$2"
