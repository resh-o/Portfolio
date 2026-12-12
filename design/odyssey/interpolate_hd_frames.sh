#!/bin/sh
# Fill the frames between the 13 native Blender renders.
# Usage: sh design/odyssey/interpolate_hd_frames.sh <keyframes> <output>
set -eu

source=${1:?Pass the folder containing the 1080p renders at frames 1, 7, 13, and so on}
destination=${2:?Pass the destination for all 73 frames}
temporary=$(mktemp -d)
trap 'find "$temporary" -type l -exec unlink {} \; ; rmdir "$temporary"' EXIT
mkdir -p "$destination"
source=$(cd "$source" && pwd)

for index in $(seq 0 12); do
  original=$(printf 'ferry_%04d.png' "$((index * 6 + 1))")
  numbered=$(printf 'key_%04d.png' "$index")
  test -s "$source/$original"
  ln -s "$source/$original" "$temporary/$numbered"
done

ffmpeg -nostdin -v error -y -framerate 4 -start_number 0 -i "$temporary/key_%04d.png" \
  -vf 'tpad=stop_mode=clone:stop_duration=0.6,format=yuv444p,minterpolate=fps=24:mi_mode=mci:mc_mode=obmc:me_mode=bidir:me=epzs:search_param=32' \
  -frames:v 73 -pix_fmt rgb24 -start_number 1 "$destination/ferry_%04d.png"

# Use Blender's exact pixels at every authored frame.
for frame in $(seq 1 6 73); do
  original=$(printf 'ferry_%04d.png' "$frame")
  cp "$source/$original" "$destination/$original"
done
