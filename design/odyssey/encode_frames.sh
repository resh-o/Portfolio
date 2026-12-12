#!/bin/sh
# Convert the 73 numbered 768 x 432 renders into five 4 x 4 WebP frame sheets.
# Usage: sh design/odyssey/encode_frames.sh /path/to/rendered/frames
set -eu

frames=${1:?Pass the directory containing ferry_0001.png through ferry_0073.png}
destination="public/work/odyssey"
temporary=$(mktemp -d)
trap 'unlink "$temporary/sheet.png" 2>/dev/null || true; rmdir "$temporary"' EXIT
mkdir -p "$destination"

for sheet in 0 1 2 3 4; do
  start=$((sheet * 16 + 1))
  count=16
  if [ "$sheet" -eq 4 ]; then count=9; fi
  ffmpeg -nostdin -v error -y -start_number "$start" -i "$frames/ferry_%04d.png" \
    -vf "tile=4x4:nb_frames=$count" -frames:v 1 "$temporary/sheet.png"
  cwebp -quiet -m 5 -q 78 "$temporary/sheet.png" -o "$destination/frames-$sheet.webp"
done
