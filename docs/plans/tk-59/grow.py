#!/usr/bin/env python3
"""The board with more components than there are, to see what one more costs a change of look: python3 docs/plans/tk-59/grow.py <checkout> <folder, new> [how many, 10]
A copy of the checkout, and in it so many copies of `tree` under other names, with all that a new component of the base brings: its files, its import, its tile, its lines in the look of esc, grv, portfolio and rcl, and two names more
(131 drawings have 292 names). It is in no commit. Prints the page; measure it beside the page of the checkout with busy.mjs."""
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

at, to, many = Path(sys.argv[1]), Path(sys.argv[2]), int(sys.argv[3]) if len(sys.argv) > 3 else 10
shutil.copytree(at / "ui", to / "ui", ignore=shutil.ignore_patterns("out", "node_modules", "test-results"))
for more in ("tokens", "package.json"):
    (shutil.copytree if (at / more).is_dir() else shutil.copy)(at / more, to / more)
(to / "node_modules").symlink_to(Path(__file__).resolve().parents[3] / "node_modules")
ui, names = to / "ui", [f"zz-{chr(97 + i // 26)}{chr(97 + i % 26)}" for i in range(many)]
for path in [p for p in (ui / "lib").rglob("tree.*")]:
    for n in names:
        path.with_name(path.name.replace("tree", n, 1)).write_text(re.sub(r"\btree\b", n, path.read_text("utf-8")), "utf-8")
order = json.loads((ui / "gallery/board.json").read_text("utf-8"))
order["desk"] |= {n: n for n in names}
(ui / "gallery/board.json").write_text(json.dumps(order), "utf-8")
script = ui / "gallery/board.js"
script.write_text(script.read_text("utf-8").replace("import './tree.js';", "\n".join(f"import './{n}.js';" for n in ("tree", *names))), "utf-8")
sheet = ui / "lib/draw/names.css"
sheet.write_text(sheet.read_text("utf-8").replace("{", "{ " + " ".join(f"--a-{n}: var(--a-line); --a-{n}-two: calc(2px * var(--a-dense));" for n in names), 1), "utf-8")
for look in ("esc", "grv", "portfolio", "rcl"):
    path = ui / "fronts" / look / "theme.css"
    text = path.read_text("utf-8")
    own = [line for line in text.splitlines() if '"tree"' in line and line.count("{") == line.count("}")]
    path.write_text(text + "\n" + "\n".join(line.replace('"tree"', f'"{n}"') for n in names for line in own) + "\n", "utf-8")
subprocess.run([sys.executable, "ui/gallery/board_build.py", "--one-file"], cwd=to, check=True, stderr=subprocess.DEVNULL)
