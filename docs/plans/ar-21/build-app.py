#!/usr/bin/env python3
"""The page of AR-21.8, to press: app.html, the example app (ui/example/) in one file, with the 14 themes that the base draws in it. A change of the theme changes which style sheet counts, and nothing else.

    python3 docs/plans/ar-21/build-app.py            writes
    python3 docs/plans/ar-21/build-app.py --check    exit 1 when the page is not what this script gives

The address picks: app.html?theme=tube&mode=dark&size=dense. With bare=1 the strip at the top is away, for a picture.
"""
import base64
import json
import re
import sys
from pathlib import Path

HERE, UI = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3] / "ui"
sys.path.insert(0, str(UI))
import take  # noqa: E402

APP = UI / "example"
THEMES = ["rcl", "esc", "portfolio", "grv", "academy", "ram", "rdr", "rlx", "wado", "minimal", "scifi", "eightbit", "fantasy", "tube"]
OWN = """.strip { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; padding: 8px 16px; background: #000; color: #fff; font: 16px/1.4 system-ui, sans-serif; }
.strip label { display: flex; align-items: center; gap: 8px; } .strip select, .strip button { box-sizing: border-box; min-height: 44px; margin: 0; padding: 0 12px; border: 1px solid #fff; border-radius: 0; background: #000; color: #fff; font: inherit; } .strip button { cursor: pointer; } .strip :is(select, button):focus-visible { outline: 2px solid #fff; outline-offset: 2px; }"""
STRIP = """<div class="strip"><label>Theme <select id="theme">{}</select></label><button type="button" id="next">Next theme</button><button type="button" id="mode">Light or dark</button><button type="button" id="size">Large or dense</button></div>"""
SCRIPT = """const asked = new URLSearchParams(location.search), root = document.documentElement, pick = document.getElementById('theme'), sheets = [...document.querySelectorAll('style[data-theme]')];
const wear = name => { for (const s of sheets) s.media = s.dataset.theme === name ? 'all' : 'not all'; pick.value = name; };
wear(sheets.some(s => s.dataset.theme === asked.get('theme')) ? asked.get('theme') : 'rcl'); if (asked.get('mode') === 'dark') root.dataset.mode = 'dark'; if (asked.get('size') === 'dense') root.dataset.size = 'dense'; if (asked.get('bare')) document.querySelector('.strip').hidden = true;
pick.addEventListener('change', () => wear(pick.value));
document.getElementById('next').addEventListener('click', () => wear(pick.options[(pick.selectedIndex + 1) % pick.options.length].value));
document.getElementById('mode').addEventListener('click', () => { root.dataset.mode = root.dataset.mode === 'dark' ? 'light' : 'dark'; });
document.getElementById('size').addEventListener('click', () => { if (root.dataset.size) delete root.dataset.size; else root.dataset.size = 'dense'; });"""


class Here:
    """The files of this folder, as take.py reads them."""
    name = "this folder"
    there = {f"ui/{p.relative_to(UI).as_posix()}" for d in ("lib", "concepts", "fronts") for p in (UI / d).rglob("*") if p.is_file()}

    @staticmethod
    def read(name: str) -> bytes:
        return (UI.parent / name).read_bytes()


def page() -> str:
    html, js = (APP / "index.html").read_text("utf-8"), (APP / "app.js").read_text("utf-8")
    names = re.search(r"take\.py ([\w -]+?) --look", (APP / "README.md").read_text("utf-8"))[1].split()
    parts, files = take.made_of(names, Here), take.files_of(take.made_of(names, Here), Here)
    layout = "".join(Here.read(files[n]).decode() for n in ["lib.css", *sorted(f for f in files if f.endswith(".css") and f != "lib.css")])
    # what the 14 have in one: the base, one time. `field` stands in the form, and has no markup of its own here
    mine = [n for n in names if n != "field"]
    looks = {t: take.look_of(t, mine, Here) for t in THEMES}
    home = lambda t: next(d for d in ("fronts", "concepts") if (UI / d / t).is_dir())
    used = sorted({*mine, *(p for n in mine for p in re.findall(r'data-part="([\w-]+)"', Here.read(f"ui/lib/parts/{n}.html").decode()) if p in take.based(Here.there))})
    base = "".join(take.weighed(Here.read(f"{take.DRAW}/{p}.css").decode()) for p in ["names", *take.drawings(used)])
    themes = ""
    for t in THEMES:
        css = re.sub(r'^@import "[^"]+";\n', "", looks[t]["look/look.css"].decode(), flags=re.M)
        if css.count(base) != 1:
            raise SystemExit(f"{t}: the base is not the same in it")
        css = re.sub(r"url\((fonts/[^)]+)\)", lambda m: f"url(data:font/woff2;base64,{base64.b64encode((UI / home(t) / t / m[1]).read_bytes()).decode()})", css.replace(base, ""))
        themes += f'<style data-theme="{t}" media="not all">\n{css}</style>\n'
    code = {n[:-3]: Here.read(p).decode() for n, p in files.items() if n.endswith(".js")}
    bare = lambda text, begins: re.sub(rf"(['\"]){begins}([\w-]+)\.js\1", r"'tern/\2'", text)
    links = {f"tern/{n}": "data:text/javascript;base64," + base64.b64encode(bare(text, r"\./").encode()).decode() for n, text in code.items()}
    head = f'<style>\n{layout}{base}</style>\n{themes}<style>\n{(APP / "app.css").read_text("utf-8")}{OWN}\n</style>\n<script type="importmap">{json.dumps({"imports": links})}</script>\n'
    html = re.sub(r"<!-- the theme is.*?-->\n<link[^>]*>\n<link[^>]*>\n", lambda _: head, html, flags=re.S)
    html = html.replace('<header data-part="top-bar"', STRIP.format("".join(f"<option>{t}</option>" for t in THEMES)) + '\n<header data-part="top-bar"', 1)
    return html.replace('<script type="module" src="app.js"></script>', f'<script>{SCRIPT}</script>\n<script type="module">\n{bare(js, r"\./lib/")}</script>')


if __name__ == "__main__":
    new, out = page(), HERE / "app.html"
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text("utf-8") == new else "app.html is old: run this script")
    out.write_text(new, "utf-8")
    print(f"{out.name}: {len(new.encode()) // 1000} kB")
