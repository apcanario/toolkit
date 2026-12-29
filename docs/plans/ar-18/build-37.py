#!/usr/bin/env python3
"""The page of AR-18.37, to press: main-lists.html, the orders of a bakery. A floating button and two lists, drawn by the base in four themes. One file, no request.

    python3 docs/plans/ar-18/build-37.py            writes
    python3 docs/plans/ar-18/build-37.py --check    exit 1 when the page is not what this script gives

The address picks: main-lists.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&only=columns&open=1&down=300&lists=moved (look: rcl, esc, portfolio, grv; old: before this step; only: orders or columns; open: the menu; down: px that the page is scrolled; lists: moved, two went over; none, a search that finds nothing; empty, nothing is chosen). The pictures: node docs/plans/ar-18/pictures-37.mjs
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

LOOKS, PARTS = ("rcl", "esc", "portfolio", "grv"), ("button", "menu", "floating-button", "two-lists")
bare = lambda part: (UI / "lib" / "parts" / f"{part}.html").read_text("utf-8").strip()
MORE = '<li data-el="item" data-value="currency"><span data-el="words">Currency</span></li><li data-el="item" data-value="reminder"><span data-el="words">Last reminder</span></li><li data-el="item" data-value="by"><span data-el="words">Made by</span></li><li data-el="item" data-value="note"><span data-el="words">Note</span></li>'  # so the first list scrolls
ORDERS = (("Mill Bakery", "Twelve rye loaves", "Friday"), ("Harbour School", "Forty rolls", "Friday"), ("North Garage", "Two butter cakes", "Saturday"), ("West Clinic", "Twenty oat loaves", "Saturday"), ("Old Mill Hotel", "Sixty rolls, cut", "Sunday"), ("River Kindergarten", "Eight spelt loaves", "Monday"), ("Town Hall", "One large cake", "Monday"), ("Station Kiosk", "Thirty rolls", "Tuesday"), ("Print Shop", "Six rye loaves", "Tuesday"), ("Garden Centre", "Four fruit cakes", "Wednesday"), ("Night Shift", "Ten oat loaves", "Thursday"), ("Lake Camping", "Fifty rolls", "Thursday"))
SWITCH = "".join(f'<button type="button" data-part="button" data-look-to="{n}">{n}</button>' for n in LOOKS)
BODY = f"""<div class="new">{bare("floating-button")}</div><main data-place="page"><div class="over"><p>Bakery</p></div>
<div class="looks" role="group" aria-label="Theme">{SWITCH}</div>
<section id="orders"><h2>Orders</h2><ul class="flat">{"".join(f"<li><b>{who}</b><span>{day}</span><em>{what}</em></li>" for who, what, day in ORDERS)}</ul><button type="button" data-part="button" class="old">New order</button></section>
<section id="columns"><h2>Columns of the invoice list</h2><div class="new">{bare("two-lists").replace("</ul>", MORE + "</ul>", 1)}</div>
<div class="old ticks">{"".join(f'<label><input type="checkbox"{" checked" if on else ""}> {name}</label>' for name, on in (("Invoice number", 1), ("Customer", 1), ("Address", 0), ("Sum", 1), ("Due date", 0), ("State", 1), ("Tax", 0), ("Phone", 0), ("Order number", 0)))}</div></section></main>"""
OWN = """[data-place="page"] { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: calc(40px - 12px * var(--a-dense)); min-height: 100vh; padding: 32px 32px 96px; background: var(--a-page); color: var(--a-ink); font: var(--a-weight) var(--a-size)/1.4 var(--a-font); }
.over { display: flex; align-items: center; min-height: var(--a-hit); padding-bottom: 16px; border-bottom: var(--a-hair) solid var(--a-ink); } .over > p { margin: 0; font: var(--a-weight-head) 21px/1.2 var(--a-font-head); } .looks { display: flex; flex-wrap: wrap; gap: 6px; }
h2 { margin: 0 0 12px; font: var(--a-weight-head) var(--a-size-head)/1.2 var(--a-font-head); font-stretch: var(--a-stretch-head); text-transform: var(--a-case-head); } .flat { margin: 0; padding: 0; list-style: none; border-top: var(--a-hair) solid var(--a-ink); } .flat li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0 12px; align-items: baseline; padding: calc(12px - 6px * var(--a-dense)) 0; border-bottom: var(--a-hair) solid var(--a-line); } .flat b { font-weight: var(--a-weight-control); } .flat :is(span, em) { color: var(--a-quiet); font: 400 var(--a-size-small)/1.35 var(--a-font-data); }
button.old { margin-top: 16px; } .ticks { display: grid; gap: 0; } .ticks label { display: flex; align-items: center; gap: 10px; min-height: var(--a-hit); }
.root { --floating-edge: 32px; } .root:not([data-old]) .old, .root[data-old] :is(.new, .looks) { display: none; } .root[data-only="columns"] #orders, .root[data-only="orders"] #columns { display: none; }
@media (min-width: 1300px) { [data-place="page"] { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); column-gap: 56px; } .over, .looks { grid-column: 1 / -1; } .root[data-only] #columns, .root[data-only] #orders { grid-column: 1 / -1; } }
@media (max-width: 700px) { .root { --floating-edge: 16px; } [data-place="page"] { padding: 16px 16px 92px; } }"""


def sheet_of(look: str) -> tuple[str, str]:
    """(the faces, the rest) of a theme: its tokens and the base."""
    home = UI / "fronts" / look
    faces = "".join(re.findall(r"@font-face\s*\{[^}]*\}\s*", (home / "components.css").read_text("utf-8")))
    faces = re.sub(r"url\([\"']?(fonts/[^)\"']+)[\"']?\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((home / m[1]).read_bytes()).decode(), faces)
    read = lambda name: (ROOT / name).read_text("utf-8")
    return faces, (home / "design" / "tokens.css").read_text("utf-8") + board_base.base_of(f"ui/fronts/{look}", sorted(PARTS), read, page=False)


def page() -> str:
    sheets = {n: sheet_of(n) for n in LOOKS}
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "floating-button.css", "two-lists.css"))
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in ("hang", "letters", "plural", "said", "button", "menu", "floating-button", "two-lists"))])
    styles = "".join(f'<style data-look="{n}" media="{"all" if n == "rcl" else "not all"}">{board_build.small(css)}</style>\n' for n, (_, css) in sheets.items())
    return f"""<!doctype html>
<html lang="en-GB">
<!-- Written by docs/plans/ar-18/build-37.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Floating button, and two lists</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small("".join(f for f, _ in sheets.values()))}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}</style>
{styles}<style>{board_build.small(OWN)}</style><div class="root" id="root" data-cell="page">{BODY}</div></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search);
const look = name => {{ for (const s of root.querySelectorAll('style[data-look]')) s.media = s.dataset.look === name ? 'all' : 'not all'; for (const b of root.querySelectorAll('[data-look-to]')) b.setAttribute('aria-pressed', b.dataset.lookTo === name); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
if ((asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : '')) === 'dense') host.dataset.size = 'dense';
if (asked.has('old')) root.getElementById('root').setAttribute('data-old', '');
look(asked.get('look') ?? 'rcl'); root.addEventListener('click', e => {{ const to = e.target.closest('[data-look-to]'); if (to) look(to.dataset.lookTo); }});
if (asked.has('only')) root.getElementById('root').dataset.only = asked.get('only');
const lists = root.querySelector('[data-part="two-lists"]'), to = lists.querySelector('[data-el="to"]');
if (asked.get('lists') === 'empty') to.querySelector('[data-el="list"]').replaceChildren();
$core.mount(root);
if (asked.get('lists') === 'moved') lists.querySelector('[data-el="add"]').click();
if (asked.get('lists') === 'none') {{ const search = to.querySelector('[data-el="search"]'); search.value = 'xyz'; search.dispatchEvent(new Event('input', {{ bubbles: true }})); }}
if (asked.has('down')) scrollTo(0, +asked.get('down'));
if (asked.has('open')) root.querySelector('[popovertarget="begin"]').click();
setTimeout(() => {{ host.dataset.ready = ''; }}, 100);
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "main-lists.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/main-lists.html is old: python3 docs/plans/ar-18/build-37.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
