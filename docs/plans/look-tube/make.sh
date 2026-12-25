#!/bin/sh
# All of the look and the board, after a change: sh docs/plans/look-tube/make.sh
set -e
cd "$(dirname "$0")/../../.."
python3 docs/plans/look-tube/draw.py >/dev/null
node tokens/build.mjs ui/concepts/tube/design/tokens.json ui/concepts/tube/design/tokens.css
python3 ui/gallery/board_build.py --one-file --files
# the pages that show each instrument in all looks
for page in i2 i4 i5 i6 i7 i8 i9 i10 i11 fix-f lib-r lib-em s15; do python3 docs/plans/$page/build.py & done
wait
