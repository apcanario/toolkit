#!/usr/bin/env python3
"""The page of AR-18.45, to press: points.html, the numbers of a bakery as points: cold and hot drinks by the degrees of the day, with one day that stands apart and one whose degrees nobody wrote down; how long a delivery takes by its way, with two places at one point; and the weight of a loaf, day by day, on a scale that does not start at 0. Chart, drawn by the base in four themes. One file, no request.

    python3 docs/plans/ar-18/build-45.py            writes
    python3 docs/plans/ar-18/build-45.py --check    exit 1 when the page is not what this script gives

The address picks: points.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&at=10&open=1&grey=1 (look: rcl, esc, portfolio, grv; old: before this step, the tables alone; at: the hand of the first chart stands at the row with this number in the table, from 0; open: its table is open; grey: the page with no colour). The pictures: node docs/plans/ar-18/pictures-45.mjs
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
DAY = ("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")
# degrees at noon, cold drinks, hot drinks: 24 days of June; None: closed, or nobody counted
JUNE = ((19, 34, 71), (21, 41, 66), (24, 58, 49), (22, 47, 58), (18, 28, 78), (17, 25, 88), (23, 52, 57), (26, 74, 41), (28, 83, 37), (31, 104, 22), (33, 118, 19), (30, 41, 20), (27, 79, 39), (24, 58, 49), (20, 38, 70), (16, 19, 92), (18, 31, 75), (22, 49, None), (25, 66, 44), (29, 90, 30), (32, 109, 24), (None, 61, 47), (26, 70, 43), (23, 55, 52))
WAYS = (("Hotel at the river", 2.1, 11), ("School of the old town", .8, 6), ("Café in the station, by the back door", 1.2, 31), ("Hospital", 4.6, 19), ("Office on the hill", 3.4, 17), ("Home for old people", 5.8, 24), ("Kiosk in the park", 1.6, 9), ("Restaurant by the bridge", 2.1, 11), ("Harbour", 7.2, 28), ("Library", .5, 4), ("Theatre", 1.9, 10), ("Airport", 11.5, 37))
LOAF = ((1, 752), (2, 749), (3, 751), (6, 748), (7, 755), (8, 753), (9, 750), (10, 741), (13, 751), (14, 752))


def chart(name: str, on: str, title: str, text: str, unit: str, row: str, heads: tuple, rows: list, lost: str = "") -> str:
    """The bare component with another table and other words. The first head can say where each row stands: "along Degrees"."""
    head = lambda h, i: f'<th scope="col"{" data-kind=along" if h.startswith("along ") else " data-kind=main" if i == heads.index(next(x for x in heads if not x.startswith("along "))) else ""}>{h.removeprefix("along ")}</th>'
    table = f'<thead><tr><th scope="col">{row}</th>' + "".join(head(h, i) for i, h in enumerate(heads)) + "</tr></thead>\n<tbody>\n" + "".join(f'<tr><th scope="row">{n}</th>' + "".join(f"<td>{'' if c is None else c}</td>" for c in cells) + "</tr>\n" for n, *cells in rows) + "</tbody>"
    html = re.sub(r"<thead>.*</tbody>", lambda _: table, bare("chart"), flags=re.S).replace('data-el="chart" data-kind="lines"', f'data-el="chart" id="{name}" data-kind="points"{on}', 1).replace("orders-name", f"{name}-name")
    if lost:
        html = html.replace("hidden></span></p>", f'hidden></span><span data-el="lost" data-text="{lost}" hidden></span></p>', 1)
    return html.replace("Orders each month, 2026", title).replace("From May on the shop has more orders than the market. In August the market was closed.", text).replace('data-el="unit">Orders<', f'data-el="unit">{unit}<').replace('aria-label="Month"', f'aria-label="{row}"')


CHARTS = [
    chart("drinks", "", "Drinks and the weather, June 2026", "The warmer the day, the more cold drinks and the fewer hot ones. On 12 June it was 30 degrees and only 41 cold ones were sold: the fridge was broken.", "Drinks sold", "Day", ("along Degrees at noon", "Cold", "Hot"), [(f"{DAY[i % 7]} {i + 1} June", *d) for i, d in enumerate(JUNE)], ". Not drawn, for nobody wrote down the degrees: {n}"),
    chart("ways", "", "How long a delivery takes", "A longer way takes more minutes. The café in the station is near and takes 31: the back door is hard to find.", "Minutes", "Place", ("along Kilometres from the bakery", "Minutes"), [*WAYS]),
    chart("loaf", "", "Weight of one loaf", "A loaf should have 750 grams. On 10 June it was light.", "Grams", "Day", ("Weight",), [(f'<time datetime="2026-06-{d:02}">{d} June</time>', g) for d, g in LOAF]),
]
table = lambda part: re.sub(r' data-(el|part)="[^"]*"| data-kind=main', "", re.search(r"<table.*?</table>", part, re.S)[0]).replace("-name", "-old")
name_of = lambda part: re.search(r"<h3[^>]*>(.*?)</h3>", part)[1]
BODY = f"""<main data-place="page"><div class="over"><p>Mill Bakery</p><div class="looks" role="group" aria-label="Theme">{SWITCH}</div></div>
<h1>Numbers</h1><section class="new">{"".join(f"<div>{c}</div>" for c in CHARTS)}</section>
<section class="old">{"".join(f'<div><h2 id="{re.search("id=.([a-z]+)-name", c)[1]}-old">{name_of(c)}</h2>{table(c)}</div>' for c in CHARTS)}</section></main>"""
OWN = """[data-place="page"] { container-type: normal; overflow: visible; box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: calc(28px - 8px * var(--a-dense)); min-height: 100vh; padding: 32px; background: var(--a-page); color: var(--a-ink); font: var(--a-weight) var(--a-size)/1.4 var(--a-font); }
.over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; padding-bottom: 16px; border-bottom: var(--a-hair) solid var(--a-ink); } .over p { margin: 0; font: var(--a-weight-head) 21px/1.2 var(--a-font-head); } .looks { display: flex; flex-wrap: wrap; gap: 6px; }
h1 { margin: 0; font: var(--a-weight-head) var(--a-size-head)/var(--a-leading-head) var(--a-font-head); font-stretch: var(--a-stretch-head); letter-spacing: var(--a-track-head); text-transform: var(--a-case-head); } h2:not([data-el]) { margin: 0 0 12px; font: var(--a-weight-head) var(--a-size-title)/1.25 var(--a-font-head); }
.new, .old { display: grid; grid-template-columns: minmax(0, 1fr); gap: 40px 32px; align-items: start; } .old table { width: 100%; border-collapse: collapse; } .old :is(th, td) { padding: 4px 0 4px 12px; border-bottom: 1px solid var(--a-line); font-weight: inherit; text-align: end; } .old :is(th, td):first-child { padding-left: 0; text-align: start; }
/* English words on a page from right to left */
[data-el="text"]:dir(rtl), [data-el="unit"]:dir(rtl) { unicode-bidi: plaintext; text-align: right; }
.root[data-grey] { filter: grayscale(1); }
.root:not([data-old]) .old, .root[data-old] :is(.new, .looks) { display: none; }
@media (min-width: 1000px) { .new, .old { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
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
<!-- Written by docs/plans/ar-18/build-45.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Points</title><link rel="icon" href="data:,">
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
const drinks = $('drinks'), el = name => drinks.querySelector(`[data-el="${{name}}"]`);
if (asked.has('grey')) $('root').setAttribute('data-grey', '');
if (asked.has('open')) el('numbers').setAttribute('data-open', '');
$core.mount(root);
if (asked.has('at')) $chart.show(drinks, el('table').tBodies[0].rows[asked.get('at')]);
document.fonts.ready.then(() => setTimeout(() => {{ host.dataset.ready = ''; }}, 50));
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "points.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/points.html is old: python3 docs/plans/ar-18/build-45.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
