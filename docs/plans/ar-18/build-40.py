#!/usr/bin/env python3
"""The page of AR-18.40, to press: picture-row.html, a tent in a shop: what goes with it, in a row, and pictures of a trip that nobody can press. Picture row, drawn by the base in four themes. One file, no request.

    python3 docs/plans/ar-18/build-40.py            writes
    python3 docs/plans/ar-18/build-40.py --check    exit 1 when the page is not what this script gives

The address picks: picture-row.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&on=1&few=1 (look: rcl, esc, portfolio, grv; old: before this step, all of it under each other; on: so many times the button of the first row is pressed; few: two things alone, and no button). The pictures: node docs/plans/ar-18/pictures-40.mjs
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

LOOKS, PARTS = ("rcl", "esc", "portfolio", "grv"), ("button", "picture-row")
bare = lambda part: (UI / "lib" / "parts" / f"{part}.html").read_text("utf-8").strip()
SWITCH = "".join(f'<button type="button" data-part="button" data-look-to="{n}">{n}</button>' for n in LOOKS)
svg = lambda body, sky, floor: "data:image/svg+xml," + f"<svg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 16 9'><path fill='{sky}' d='M0 0h16v9H0z'/><path fill='{floor}' d='M0 6.500h16V9H0z'/>{body}</svg>".replace("<", "%3C").replace(">", "%3E").replace("#", "%23")
TENT = lambda x, light="#c2641d", dark="#8f430f": f"<path fill='{light}' d='M{x} 2.500l3 4.500h-6z'/><path fill='{dark}' d='M{x} 2.500l3 4.500h-3z'/>"
TRIP = (("The tent on a meadow, early in the morning", svg(TENT(5), "#d3e4ea", "#6d8052")), ("Two tents beside a lake", svg(TENT(4) + TENT(10) + "<path fill='#7fa3b3' d='M0 7.800h16V9H0z'/>", "#d3e4ea", "#6d8052")), ("The tent in front of a mountain", svg("<path fill='#8b99a0' d='M6 6.500L11 1l5 5.500z'/>" + TENT(5), "#e2dccf", "#7c8f63")), ("The tent at night, with a light in it", svg(TENT(8, "#f3bd63", "#dd9440"), "#1f2a44", "#18202f")), ("The tent in snow", svg(TENT(9), "#c3ccd2", "#f4f4f2")))
ROW = bare("picture-row").replace('data-el="picture-row"', 'data-el="picture-row" id="with"', 1)
VIEW = re.sub(r'(<ul data-el="list" role="list">).*?</ul>', lambda m: m[1] + "".join(f'<li data-el="item"><img src="{file}" alt="{alt}" width="800" height="450"></li>' for alt, file in TRIP) + "</ul>", bare("picture-row"), flags=re.S)
VIEW = re.sub(r'<a data-el="all".*?</a>', "", VIEW).replace('data-el="picture-row"', 'data-el="picture-row" id="trip"', 1).replace("goes-with", "trip-name").replace("Goes with the tent", "On a trip").replace('aria-label="Pictures before"', 'aria-label="Trip: back"').replace('aria-label="More pictures"', 'aria-label="Trip: on"')
OLD = re.sub(r' data-(el|part)="[^"]*"', "", re.search(r'<ul data-el="list" role="list">(.*?)</ul>', ROW, re.S)[1])
BODY = f"""<main data-place="page"><div class="over"><p>Tents</p><div class="looks" role="group" aria-label="Theme">{SWITCH}</div></div>
<section class="thing"><img src="{TRIP[0][1]}" alt="{TRIP[0][0]}" width="800" height="450"><div><h1>Tent for two</h1><p>2.1 kg. Stands in five minutes. It keeps the rain out for a whole night, and one person can carry it.</p><p class="price">289 €</p><button type="button" data-part="button" data-kind="main">Put in the basket</button></div></section>
<section class="new">{ROW}</section><section class="new">{VIEW}</section>
<section class="old"><h2>Goes with the tent</h2><ul class="flat">{OLD}</ul></section></main>"""
OWN = """/* the page is no tile of the board: it has no corner */
.root > [data-place="page"] { border-radius: 0 !important; }
[data-place="page"] { container-type: normal; overflow: visible; box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: calc(48px - 12px * var(--a-dense)); min-height: 100vh; padding: 32px; background: var(--a-page); color: var(--a-ink); font: var(--a-weight) var(--a-size)/1.4 var(--a-font); }
.over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; padding-bottom: 16px; border-bottom: var(--a-hair) solid var(--a-ink); } .over p { margin: 0; font: var(--a-weight-head) 21px/1.2 var(--a-font-head); } .looks { display: flex; flex-wrap: wrap; gap: 6px; }
h1, h2:not([data-el]) { margin: 0 0 12px; font: var(--a-weight-head) var(--a-size-head)/var(--a-leading-head) var(--a-font-head); font-stretch: var(--a-stretch-head); letter-spacing: var(--a-track-head); text-transform: var(--a-case-head); }
.thing { display: grid; gap: 16px; } .thing img { display: block; width: 100%; height: auto; } .thing p { margin: 0 0 12px; max-width: 34em; } .thing .price { font: 400 var(--a-size)/1.3 var(--a-font-data); } #trip { --row-view: 1; --row-shape: 16 / 9; }
/* English words on a page from right to left: they begin with a number */
[data-el="at"]:dir(rtl) { unicode-bidi: plaintext; text-align: right; }
.flat { display: grid; gap: 16px; margin: 0; padding: 0; list-style: none; } .flat a { color: inherit; } .flat img { display: block; width: 100%; height: auto; } .flat span { display: block; }
.root:not([data-old]) .old, .root[data-old] :is(.new, .looks) { display: none; }
@media (min-width: 700px) { .thing { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: 32px; align-items: start; } #trip { --row-view: 3; } .flat { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 700px) { [data-place="page"] { padding: 16px; gap: 32px; } }"""


def sheet_of(look: str) -> tuple[str, str]:
    """(the faces, the rest) of a theme: its tokens and the base."""
    home = UI / "fronts" / look
    faces = "".join(re.findall(r"@font-face\s*\{[^}]*\}\s*", (home / "components.css").read_text("utf-8")))
    faces = re.sub(r"url\([\"']?(fonts/[^)\"']+)[\"']?\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((home / m[1]).read_bytes()).decode(), faces)
    read = lambda name: (ROOT / name).read_text("utf-8")
    return faces, (home / "design" / "tokens.css").read_text("utf-8") + board_base.base_of(f"ui/fronts/{look}", sorted(PARTS), read, page=False)


def page() -> str:
    sheets = {n: sheet_of(n) for n in LOOKS}
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "picture-row.css"))
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in ("said", *PARTS))])
    styles = "".join(f'<style data-look="{n}" media="{"all" if n == "rcl" else "not all"}">{board_build.small(css)}</style>\n' for n, (_, css) in sheets.items())
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-40.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Picture row</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small("".join(f for f, _ in sheets.values()))}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}</style>
{styles}<style>{board_build.small(OWN)}</style><div class="root" id="root" data-cell="page">{BODY}</div></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id), row = $('with');
const look = name => {{ for (const s of root.querySelectorAll('style[data-look]')) s.media = s.dataset.look === name ? 'all' : 'not all'; for (const b of root.querySelectorAll('[data-look-to]')) b.setAttribute('aria-pressed', b.dataset.lookTo === name); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
if ((asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : '')) === 'dense') host.dataset.size = 'dense';
if (asked.has('old')) $('root').setAttribute('data-old', '');
look(asked.get('look') ?? 'rcl'); root.addEventListener('click', e => {{ const to = e.target.closest('[data-look-to]'); if (to) look(to.dataset.lookTo); }});
root.addEventListener('click', e => {{ if (e.target.closest('a[href^="#"]')) e.preventDefault(); }}); // an invented shop: one page
if (asked.has('few')) for (const item of [...row.querySelectorAll('[data-el="item"]')].slice(2)) item.remove();
$core.mount(root);
(async () => {{ for (let i = +(asked.get('on') ?? 0); i > 0; i--) {{ row.querySelector('[data-el="after"]').click(); await new Promise(done => setTimeout(done, 700)); }} host.dataset.ready = ''; }})();
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "picture-row.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/picture-row.html is old: python3 docs/plans/ar-18/build-40.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
