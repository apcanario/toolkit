#!/bin/sh
# Copies the shared material into material/. Usage: sh prepare.sh <checkout of apcanario/esc at 92eda08>
set -eu
esc=$(cd "$1" && pwd); cd "$(dirname "$0")"; mkdir -p material
for f in listen unwind settings; do cp "$esc/portfolio/shots/$f.jpg" material/; done
for f in inter-latin-500-normal inter-latin-600-normal instrument-serif-latin-400-normal; do cp "$esc/fonts/$f.woff2" material/; done
git fetch -q origin restructure/F3-clip
git show FETCH_HEAD:media/clips/esc-rings.mp4 > material/rings.mp4
rm -rf hyperframes/material remotion/public; cp -r material hyperframes/; mkdir -p remotion/public; cp -r material remotion/public/; cp look.css hyperframes/
