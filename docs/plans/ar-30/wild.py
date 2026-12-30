#!/usr/bin/env python3
"""The wild theme of AR-30 from its four files here and the starter, an app with it, and a page that shows it. No markup of the library is changed.

    python3 docs/plans/ar-30/wild.py <empty folder>       writes signal/ (the theme), app/ (ui/example/ and the library, from HEAD), and app/show.html
    node ui/front-check.mjs <folder>/signal               0 faults
    node docs/plans/ar-30/pictures.mjs <folder>/app       the pictures here
"""
import re
import shutil
import subprocess
import sys
from pathlib import Path

HERE, UI, to = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3] / "ui", Path(sys.argv[1]).resolve()
theme, app = to / "signal", to / "app"
shutil.copytree(UI / "concepts/starter", theme)
shutil.copytree(HERE / "signal", theme, dirs_exist_ok=True)
for f in (UI / "lib/draw").glob("*.css"):                      # what the library draws, as "Make a theme" says
    for folder in ("markup", "instruments"):
        (theme / folder / f"{f.stem}.html").unlink(missing_ok=True)
for name in ("text-field", "typed-fields", "fixed-fields", "form-buttons"):
    (theme / "markup" / f"{name}.html").unlink(missing_ok=True)
for name in ("plain.css", "extra.css", "reader.css"):
    (theme / name).unlink(missing_ok=True)
sheet = theme / "components.css"
sheet.write_text(sheet.read_text("utf-8").replace('"starter/', '"signal/'), "utf-8")
subprocess.run(["node", UI.parent / "tokens/build.mjs", theme / "design/tokens.json", theme / "design/tokens.css"], check=True)
shutil.copytree(UI / "example", app)
parts = re.search(r"take\.py ([\w -]+?) --look", (UI / "example/README.md").read_text("utf-8"))[1].split()
subprocess.run([sys.executable, UI / "take.py", *parts, "sheet", "button", "nothing-here", "tabs", "--look", str(theme), "--into", app / "lib"], check=True, stdout=subprocess.DEVNULL)
SHOWN = ["page-head", "button", "sheet", "dialog", "nothing-here", "form"]
body = "\n".join(f"<div>\n{(UI / 'lib/parts' / f'{p}.html').read_text('utf-8')}</div>" for p in SHOWN)
(app / "show.html").write_text(f"""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>signal</title><link rel="stylesheet" href="lib/look/look.css">
<style>body {{ margin: 0; background: var(--a-page); color: var(--a-ink); font: var(--a-weight) var(--a-size)/1.45 var(--a-font); }} main {{ box-sizing: border-box; max-width: 1280px; margin: auto; padding: 24px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 32px; }}</style>
<main>{body}</main>
<script type="module">{"".join(f"import './lib/{p}.js';" for p in [*SHOWN, "breadcrumbs", "field"] if (app / f"lib/{p}.js").exists())} import {{ mount }} from './lib/core.js'; mount(document);
const open = new URLSearchParams(location.search).get('open'); if (open) document.querySelector(`[data-opens="${{open}}"]`).click();</script></html>
""", "utf-8")
print(theme, app)
