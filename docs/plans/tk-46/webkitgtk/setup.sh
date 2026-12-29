#!/bin/sh
# The tests of ui/tests in WebKitGTK, for a machine that cannot get the WebKit of Playwright (a cloud session). Nothing in the repo changes: it works in a copy.
#   apt-get install webkit2gtk-driver xvfb gir1.2-webkit2-4.1 python3-gi gcc rsync
#   npm ci;  docs/plans/tk-46/webkitgtk/setup.sh /tmp/wk
#   cd /tmp/wk/ui && npx playwright test -c wk.config.ts lib-stars --workers 2
# Call it again after a change. What it cannot do, and where it says another thing than the run on GitHub: ../README.md.
set -eu
here=$(cd "$(dirname "$0")" && pwd); repo=$(cd "$here/../../../.." && pwd); to=${1:?where to}
rsync -a --delete --exclude node_modules --exclude .git --exclude test-results --exclude ui/gallery/out "$repo/" "$to/"
if [ ! -e "$to/node_modules" ]; then
  cp -a "$repo/node_modules" "$to/"
  python3 "$here/patch.py" "$to/node_modules/playwright-core/lib/coreBundle.js"
fi
at="$to/node_modules/@playwright/test"
cp "$here/fixtures.js" "$at/index.js"; cp "$here/fixtures.mjs" "$at/index.mjs"; cp "$here/app.py" "$at/"; cp "$here/config.ts" "$to/ui/wk.config.ts"
gcc -shared -fPIC -o "$at/ws.so" "$here/ws.c" -ldl
# take.py reads a commit
cd "$to"; [ -d .git ] || git init -q .
git add -A; git -c user.name=copy -c user.email=copy@localhost -c commit.gpgsign=false commit -qm copy --allow-empty --no-verify
python3 ui/gallery/board_build.py --one-file --files > /dev/null
