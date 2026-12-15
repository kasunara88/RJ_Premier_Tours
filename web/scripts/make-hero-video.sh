#!/bin/zsh
# Rebuilds the home hero video (public/videos/hero-journey*.mp4) from five clips.
# Needs ffmpeg:  brew install ffmpeg
#
# Usage:  scripts/make-hero-video.sh <folder containing c1.mp4 … c5.mp4>
#
# Clips in story order (free under the Pexels licence):
#   c1  plane window   https://www.pexels.com/video/10691579/
#   c2  highland road  https://www.pexels.com/video/32629785/
#   c3  tea hills      https://www.pexels.com/video/29979273/
#   c4  Ella train     https://www.pexels.com/video/32629871/
#   c5  Sigiriya       https://www.pexels.com/video/34100436/
#
# To use your own footage, name your clips c1…c5 and adjust the -ss (start)
# times below. If you change clip lengths, update SCENES in
# src/components/home/hero-video.tsx so the route chip stays in sync.
set -e

CLIPS=${1:?Give the folder that holds c1.mp4 … c5.mp4}
OUT="$(cd "$(dirname "$0")/.." && pwd)/public/videos"
FADE=0.6

build() { # <scale/crop filter> <crf> <output file>
  local VF=$1
  ffmpeg -v error -y \
    -ss 3.5 -t 3.2 -i "$CLIPS/c1.mp4" \
    -ss 0.4 -t 3.6 -i "$CLIPS/c2.mp4" \
    -ss 6.0 -t 3.4 -i "$CLIPS/c3.mp4" \
    -ss 4.0 -t 3.6 -i "$CLIPS/c4.mp4" \
    -ss 0.2 -t 4.2 -i "$CLIPS/c5.mp4" \
    -filter_complex "
      [0:v]$VF,fps=30,format=yuv420p,setpts=PTS-STARTPTS[a];
      [1:v]$VF,fps=30,format=yuv420p,setpts=PTS-STARTPTS[b];
      [2:v]$VF,fps=30,format=yuv420p,setpts=PTS-STARTPTS[c];
      [3:v]$VF,fps=30,format=yuv420p,setpts=PTS-STARTPTS[d];
      [4:v]$VF,fps=30,format=yuv420p,setpts=PTS-STARTPTS[e];
      [a][b]xfade=transition=fade:duration=$FADE:offset=2.6[ab];
      [ab][c]xfade=transition=fade:duration=$FADE:offset=5.6[abc];
      [abc][d]xfade=transition=fade:duration=$FADE:offset=8.4[abcd];
      [abcd][e]xfade=transition=fade:duration=$FADE:offset=11.4,fade=t=out:st=14.8:d=0.8:color=0x04212a[v]" \
    -map "[v]" -an -c:v libx264 -preset slow -crf "$2" -profile:v high -pix_fmt yuv420p -movflags +faststart "$3"
}

mkdir -p "$OUT"
build "scale=1280:720" 30 "$OUT/hero-journey.mp4"                          # landscape, tablets and up
build "crop=ih*9/16:ih,scale=540:960" 28 "$OUT/hero-journey-mobile.mp4"   # phones (9:16 centre crop)
ls -lh "$OUT"/hero-journey*.mp4
