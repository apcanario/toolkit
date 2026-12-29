#!/usr/bin/env python3
"""The page of AR-23.1, to press: doors-compare.html, a small house: its two wings, its three floors, the five rooms of a day, and its front before and after. Doors and compare, drawn by the base in four themes. One file, no request.

    python3 docs/plans/ar-23/build-1.py            writes
    python3 docs/plans/ar-23/build-1.py --check    exit 1 when the page is not what this script gives

The address picks: doors-compare.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&at=30 (look: rcl, esc, portfolio, grv; old: before this step, a list and two pictures; at: where the line stands, 0 to 100). The pictures: node docs/plans/ar-23/pictures-1.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI = ROOT / "ui"
sys.path.insert(0, str(UI / "gallery"))
import board_base  # noqa: E402
import board_build  # noqa: E402

LOOKS, PARTS = ("rcl", "esc", "portfolio", "grv"), ("button", "doors", "compare")
bare = lambda part: (UI / "lib" / "parts" / f"{part}.html").read_text("utf-8").strip()
SWITCH = "".join(f'<button type="button" data-part="button" data-look-to="{n}">{n}</button>' for n in LOOKS)
WINGS = [("Street side", "The shop and its two windows. Bread comes out at seven, and the door stays open until noon."), ("Yard side", "The kitchen, with two ovens and one long table. Flour comes in here, once a week.")]
FLOORS = [("Ground", "The shop, open to the street on two sides. Bread comes out at seven."), ("First floor", "Four rooms to rent, each with a window to the yard. The stairs are at the back."), ("Roof", "Herbs in boxes, and the water for them. Nobody goes up in the wind.")]
DAY = [("Mix", "Flour, water and salt go together at ten in the evening."), ("Rest", "The dough stands for seven hours, cold and covered. Nobody has to be there."), ("Shape", "Forty loaves, all by hand, on the long table."), ("Bake", "Both ovens, forty minutes. The first loaves are for the hotel."), ("Sell", "The door opens at seven. What is left at noon goes to the kitchen.")]


def doors(name: str, all_: list, open_: int) -> str:
    one = lambda i, d: f'<section data-el="door"><h3 data-el="head"><button type="button" data-el="name" aria-expanded="{"true" if i == open_ else "false"}">{d[0]}</button></h3>\n<div data-el="body"><p>{d[1]}</p></div></section>'
    return f'<div data-part="doors" data-el="doors" id="{name}">\n' + "\n".join(one(i, d) for i, d in enumerate(all_)) + "\n</div>"


IMAGES = re.findall(r"<img [^>]*>", bare("compare"))
LISTS = "".join(f"<section><h2>{title}</h2><dl>{''.join(f'<dt>{n}</dt><dd>{t}</dd>' for n, t in all_)}</dl></section>" for title, all_ in (("Two wings", WINGS), ("Three floors", FLOORS), ("Five steps of a day", DAY)))
OLD = f'{LISTS}<section><h2>The front, before and after</h2><div class="pair">{"".join(IMAGES)}</div></section>'
NEW = "".join(f"<section><h2>{title}</h2>{html}</section>" for title, html in (("Two wings", doors("two", WINGS, 0)), ("Three floors", doors("three", FLOORS, 0)), ("Five steps of a day", doors("five", DAY, 1)), ("The front, before and after", bare("compare").replace('data-el="compare"', 'data-el="compare" id="front"', 1))))
BODY = f"""<main data-place="page"><div class="over"><p>The house at the corner</p><div class="looks" role="group" aria-label="Theme">{SWITCH}</div></div>
<div class="new">{NEW}</div><div class="old">{OLD}</div></main>"""
OWN = """/* the page is no tile of the board: it has no corner */
.root > [data-place="page"] { border-radius: 0 !important; }
[data-place="page"] { container-type: normal; overflow: visible; box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 32px; min-height: 100vh; padding: 32px; background: var(--a-page); color: var(--a-ink); font: var(--a-weight) var(--a-size)/1.4 var(--a-font); }
.over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; padding-bottom: 16px; border-bottom: var(--a-hair) solid var(--a-ink); } .over p { margin: 0; font: var(--a-weight-head) 21px/1.2 var(--a-font-head); } .looks { display: flex; flex-wrap: wrap; gap: 6px; }
h2 { margin: 0 0 12px; font: var(--a-weight-head) var(--a-size-title)/1.25 var(--a-font-head); font-stretch: var(--a-stretch-head); text-transform: var(--a-case-head); }
.new, .old { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 560px), 1fr)); gap: 32px; align-items: start; } .old dl { margin: 0; } .old dt { font-weight: var(--a-weight-control); } .old dd { margin: 0 0 8px; } .old img { display: block; width: 100%; height: auto; } .pair { display: grid; gap: 8px; }
.root:not([data-old]) .old, .root[data-old] :is(.new, .looks) { display: none; }
@media (max-width: 700px) { [data-place="page"] { padding: 16px; gap: 24px; } }"""


def sheet_of(look: str) -> tuple[str, str]:
    """(the faces, the rest) of a theme: its tokens and the base."""
    home = UI / "fronts" / look
    faces = "".join(re.findall(r"@font-face\s*\{[^}]*\}\s*", (home / "components.css").read_text("utf-8")))
    faces = re.sub(r"url\([\"']?(fonts/[^)\"']+)[\"']?\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((home / m[1]).read_bytes()).decode(), faces)
    read = lambda name: (ROOT / name).read_text("utf-8")
    return faces, (home / "design" / "tokens.css").read_text("utf-8") + board_base.base_of(f"ui/fronts/{look}", sorted(PARTS), read, page=False)


def page() -> str:
    sheets = {n: sheet_of(n) for n in LOOKS}
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "doors.css", "compare.css"))
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)])
    styles = "".join(f'<style data-look="{n}" media="{"all" if n == "rcl" else "not all"}">{board_build.small(css)}</style>\n' for n, (_, css) in sheets.items())
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-23/build-1.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Doors and compare</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small("".join(f for f, _ in sheets.values()))}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}</style>
{styles}<style>{board_build.small(OWN)}</style><div class="root" id="root" data-cell="page">{BODY}</div></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id);
const look = name => {{ for (const s of root.querySelectorAll('style[data-look]')) s.media = s.dataset.look === name ? 'all' : 'not all'; for (const b of root.querySelectorAll('[data-look-to]')) b.setAttribute('aria-pressed', b.dataset.lookTo === name); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
if ((asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : '')) === 'dense') host.dataset.size = 'dense';
if (asked.has('old')) $('root').setAttribute('data-old', '');
look(asked.get('look') ?? 'rcl'); root.addEventListener('click', e => {{ const to = e.target.closest('[data-look-to]'); if (to) look(to.dataset.lookTo); }});
if (asked.has('at')) root.querySelector('#front [data-el="line"]').value = asked.get('at');
$core.mount(root); host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "doors-compare.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-23/doors-compare.html is old: python3 docs/plans/ar-23/build-1.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
