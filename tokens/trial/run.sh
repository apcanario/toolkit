#!/usr/bin/env bash
# The builder trial on a copy of a CSS file:  ./run.sh path/to/theme.css work-folder
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
css=$(realpath "$1"); mkdir -p "$2"; work=$(realpath "$2")
[ -d "$here/node_modules" ] || (cd "$here" && npm ci)
[ -d "$here/../../node_modules/style-dictionary" ] || (cd "$here/../.." && npm ci)
cp "$css" "$work/original.css"
python3 "$here/../extract.py" "$work/original.css" --out "$work/design" --force
python3 "$here/../extract.py" --check "$work/design/tokens.json"
for mode in stock spelled; do
  export TOKENS="$work/design/tokens.json" STOCK=$([ $mode = stock ] && echo 1 || true)
  (cd "$here" && OUT="$work/$mode-terrazzo" npx tz build --config terrazzo.config.mjs --quiet)
  node "$here/../build.mjs" "$TOKENS" "$work/$mode-style-dictionary/index.css" $([ $mode = stock ] && echo --stock || true)
  for tool in terrazzo style-dictionary; do
    echo "== $tool, $mode"
    python3 "$here/compare.py" "$work/original.css" "$work/$mode-$tool/index.css" || true
  done
done
echo "== lines (not blank, not comment)"
for f in "$here/terrazzo.config.mjs" "$here/../build.mjs"; do echo "$(basename "$f") $(grep -cvE '^\s*($|//)' "$f")"; done
echo "node $(node -v)"
