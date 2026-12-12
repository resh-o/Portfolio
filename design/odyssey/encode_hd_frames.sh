#!/bin/sh
# Usage: sh design/odyssey/encode_hd_frames.sh /path/to/1080p/frames
set -eu

frames=${1:?Pass the directory containing ferry_0001.png through ferry_0073.png}
destination="public/work/odyssey"
temporary=$(mktemp -d)
trap 'unlink "$temporary/sheet.png" 2>/dev/null || true; rmdir "$temporary"' EXIT
mkdir -p "$destination"

# Keep sheets within 3840 × 2160 for mobile decoders and the in-memory cache.
for sheet in $(seq 0 18); do
  start=$((sheet * 4 + 1))
  count=4
  if [ "$sheet" -eq 18 ]; then count=1; fi
  ffmpeg -nostdin -v error -y -start_number "$start" -i "$frames/ferry_%04d.png" \
    -vf "tile=2x2:nb_frames=$count" -frames:v 1 "$temporary/sheet.png"
  cwebp -quiet -m 4 -q 89 "$temporary/sheet.png" -o "$destination/hd-$sheet.webp"
done
