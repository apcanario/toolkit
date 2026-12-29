#!/usr/bin/env python3
"""The page of AR-18.43, to press: chart.html, the numbers of a bakery: three lines with a gap, and the price of flour, whose scale does not start at 0 and whose days are not equally far apart. Chart, drawn by the base in four themes. One file, no request.

    python3 docs/plans/ar-18/build-43.py            writes
    python3 docs/plans/ar-18/build-43.py --check    exit 1 when the page is not what this script gives

The address picks: chart.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&at=May&is=work&open=1&grey=1 (look: rcl, esc, portfolio, grv; old: before this step, the tables alone; at: the hand of the first chart stands at this row; is: work, failed or none, on the first chart; open: its table is open; grey: the page with no colour). The pictures: node docs/plans/ar-18/pictures-43.mjs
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

LOOKS, PARTS = ("rcl", "esc", "portfolio", "grv"), ("button", "chart")
bare = lambda part: (UI / "lib" / "parts" / f"{part}.html").read_text("utf-8").strip()
SWITCH = "".join(f'<button type="button" data-part="button" data-look-to="{n}">{n}</button>' for n in LOOKS)
MONTHS = "January February March April May June July August September October November December".split()
SHOP, MARKET, PHONE = (180, 204, 251, 298, 362, 391, 377, 402, 433, 468, 455, 512), (310, 296, 322, 340, 331, 318, 287, None, 270, 302, 315, 344), (92, 88, 104, 97, 110, 121, 116, 108, 131, 126, 139, 152)
FLOUR = (("2026-10-02", "0.92"), ("2026-10-09", "0.94"), ("2026-10-12", "0.99"), ("2026-10-30", "0.97"), ("2026-11-06", "1.02"), ("2026-11-27", "1.05"), ("2026-12-04", "1.04"), ("2026-12-28", "1.08"))
short = lambda m: f' abbr="{m[:3]}"' if len(m) > 3 else ""
day = lambda iso: f"{int(iso[8:])} {MONTHS[int(iso[5:7]) - 1]}"
ORDERS = re.sub(r"<thead>.*</tbody>", lambda _: '<thead><tr><th scope="col">Month</th><th scope="col" data-kind="main">Shop</th><th scope="col">Market</th><th scope="col">By phone</th></tr></thead>\n<tbody>\n' + "".join(f'<tr><th scope="row"{short(m)}>{m}</th>' + "".join(f"<td>{'closed' if n is None else n}</td>" for n in row) + "</tr>\n" for m, *row in zip(MONTHS, SHOP, MARKET, PHONE)) + "</tbody>", bare("chart"), flags=re.S).replace('data-el="chart"', 'data-el="chart" id="orders"', 1)
PRICE = re.sub(r"<thead>.*</tbody>", lambda _: '<thead><tr><th scope="col">Day</th><th scope="col">Price</th></tr></thead>\n<tbody>\n' + "".join(f'<tr><th scope="row" abbr="{int(d[8:])} {MONTHS[int(d[5:7]) - 1][:3]}"><time datetime="{d}">{day(d)}</time></th><td><data value="{n}">{n} €</data></td></tr>\n' for d, n in FLOUR) + "</tbody>", bare("chart"), flags=re.S)
PRICE = PRICE.replace('data-el="chart"', 'data-el="chart" id="flour"', 1).replace("orders-name", "flour-name").replace("Orders each month, 2026", "Price of flour, 2026").replace("From May on the shop has more orders than the market. In August the market was closed.", "A kilogram costs 16 cents more than in October. One point for each order.").replace('data-el="unit">Orders<', 'data-el="unit">Euros for a kilogram<').replace('aria-label="Month"', 'aria-label="Day of the order"').replace("No orders yet. The first one brings the chart.", "No flour ordered yet")
table = lambda part: re.sub(r' data-(el|part|kind)="[^"]*"', "", re.search(r"<table.*?</table>", part, re.S)[0]).replace("-name", "-old")
BODY = f"""<main data-place="page"><div class="over"><p>Mill Bakery</p><div class="looks" role="group" aria-label="Theme">{SWITCH}</div></div>
<h1>Numbers</h1><section class="new"><div>{ORDERS}</div><div>{PRICE}</div></section>
<section class="old"><div><h2 id="orders-old">Orders each month, 2026</h2>{table(ORDERS)}</div><div><h2 id="flour-old">Price of flour, 2026</h2>{table(PRICE)}</div></section></main>"""
OWN = """[data-place="page"] { container-type: normal; overflow: visible; box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: calc(28px - 8px * var(--a-dense)); min-height: 100vh; padding: 32px; background: var(--a-page); color: var(--a-ink); font: var(--a-weight) var(--a-size)/1.4 var(--a-font); }
.over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; padding-bottom: 16px; border-bottom: var(--a-hair) solid var(--a-ink); } .over p { margin: 0; font: var(--a-weight-head) 21px/1.2 var(--a-font-head); } .looks { display: flex; flex-wrap: wrap; gap: 6px; }
h1 { margin: 0; font: var(--a-weight-head) var(--a-size-head)/var(--a-leading-head) var(--a-font-head); font-stretch: var(--a-stretch-head); letter-spacing: var(--a-track-head); text-transform: var(--a-case-head); } h2:not([data-el]) { margin: 0 0 12px; font: var(--a-weight-head) var(--a-size-title)/1.25 var(--a-font-head); }
.new, .old { display: grid; grid-template-columns: minmax(0, 1fr); gap: 40px 32px; align-items: start; } .old table { width: 100%; border-collapse: collapse; } .old :is(th, td) { padding: 4px 0 4px 12px; border-bottom: 1px solid var(--a-line); font-weight: inherit; text-align: end; } .old :is(th, td):first-child { padding-left: 0; text-align: start; }
/* English words on a page from right to left */
[data-el="text"]:dir(rtl), [data-el="unit"]:dir(rtl) { unicode-bidi: plaintext; text-align: right; }
.root[data-grey] { filter: grayscale(1); }
.root:not([data-old]) .old, .root[data-old] :is(.new, .looks) { display: none; }
@media (min-width: 1000px) { .new, .old { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); } }
@media (max-width: 700px) { [data-place="page"] { padding: 16px; } }"""


def sheet_of(look: str) -> tuple[str, str]:
    """(the faces, the rest) of a theme: its tokens and the base."""
    home = UI / "fronts" / look
    faces = "".join(re.findall(r"@font-face\s*\{[^}]*\}\s*", (home / "components.css").read_text("utf-8")))
    faces = re.sub(r"url\([\"']?(fonts/[^)\"']+)[\"']?\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((home / m[1]).read_bytes()).decode(), faces)
    read = lambda name: (ROOT / name).read_text("utf-8")
    return faces, (home / "design" / "tokens.css").read_text("utf-8") + board_base.base_of(f"ui/fronts/{look}", sorted(PARTS), read, page=False)


def page() -> str:
    sheets = {n: sheet_of(n) for n in LOOKS}
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "chart.css"))
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in ("said", *PARTS))])
    styles = "".join(f'<style data-look="{n}" media="{"all" if n == "rcl" else "not all"}">{board_build.small(css)}</style>\n' for n, (_, css) in sheets.items())
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-43.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Chart</title><link rel="icon" href="data:,">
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
const orders = $('orders'), is = asked.get('is'), el = name => orders.querySelector(`[data-el="${{name}}"]`);
if (asked.has('grey')) $('root').setAttribute('data-grey', '');
if (is === 'none') orders.querySelector('tbody').replaceChildren(); else if (is) orders.dataset.is = is;
if (asked.has('open')) el('numbers').setAttribute('data-open', '');
$core.mount(root);
if (asked.has('at')) $chart.show(orders, asked.get('at'));
document.fonts.ready.then(() => setTimeout(() => {{ host.dataset.ready = ''; }}, 50));
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "chart.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/chart.html is old: python3 docs/plans/ar-18/build-43.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
