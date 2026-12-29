#!/usr/bin/env python3
"""The page of AR-18.10, to press: pick-rows.html, 214 invented invoices on pages of 25 in rcl, for a finger or dense. One file, no request.

    python3 docs/plans/ar-18/build-10.py            writes
    python3 docs/plans/ar-18/build-10.py --check    exit 1 when the page is not what this script gives

The address picks: pick-rows.html?size=dense&mode=dark&dir=rtl&ticked=1206,1198 (or ticked=page, ticked=all)&old=1 (old: the work table with no ticks, as it was before). The pictures: node docs/plans/ar-18/pictures-10.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "table", "menu", "waiting", "work-table", "toolbar", "act-on-many", "pick-rows", "pagination")
SHEETS = ("components.css", "plain.css", "desk.css")
COLUMNS = (("Customer", ""), ("Number", ""), ("For what", "long"), ("Day", ""), ("Town", ""), ("Pieces", "number"), ("Sum", "number"))
TOOLS = (("remind", "Remind"), ("paid", "Mark as paid"), ("file", "Take as a file"), ("void", "Make void"))
choice = lambda name, label, items: f'<div data-part="choice" data-el="choice" class="sizes" id="{name}" aria-label="{label}">{"".join(f"<button type=\"button\" data-el=\"item\" class=\"btn\" value=\"{v}\">{w}</button>" for v, w in items)}</div>'
head = lambda words, kind: f'<th scope="col"{" data-number" if kind == "number" else ""}{" aria-sort=\"descending\"" if words == "Number" else ""}>{words if kind == "long" else f"<button type=\"button\">{words}</button>"}</th>'
TABLE = f'<div data-part="table" data-el="table" class="d-scroll" id="box"><table data-el="grid" class="d-cells" id="grid"><caption>Open invoices</caption><thead><tr><td data-tick><input type="checkbox" id="lead" aria-label="Tick all on this page"></td>{"".join(head(*c) for c in COLUMNS)}<td data-act></td></tr></thead><tbody id="rows"></tbody></table></div>'
LINE = f"""<div data-part="act-on-many" data-el="acts" class="d-doing" data-none="Tick rows to act on them" data-one="1 ticked" data-text="{{count}} ticked"><p data-el="said" class="d-sum" role="status">Tick rows to act on them</p><button type="button" data-el="clear" class="d-tool d-off" aria-label="Take all ticks away" hidden></button><button type="button" data-el="every" class="d-tool d-every" id="every" hidden>All 214</button><div data-part="toolbar" data-el="toolbar" class="d-bar" aria-label="For the ticked invoices" hidden>{"".join(f'<button type="button" data-el="tool" class="d-tool" value="{v}">{w}</button>' for v, w in TOOLS)}<button type="button" data-el="more" class="d-tool d-more" popovertarget="rest" data-away>More</button><div data-part="menu" data-el="menu" class="d-box d-menu" id="rest" popover>{"".join(f'<button type="button" data-el="item" class="d-item" value="{v}">{w}</button>' for v, w in TOOLS)}</div></div></div>"""
PAGES = (f'<nav data-part="pagination" data-el="pagination" class="d-turns" id="pages" data-at="1" data-count="9" aria-label="Pages of invoices"><button type="button" data-el="step" class="d-turn" data-step="-1" aria-label="Page before"></button><button type="button" data-el="step" class="d-turn" data-step="1" aria-label="Page after"></button>'
         f'<div data-el="pages" class="d-nums" data-text="Page {{at}}">{"".join("<span data-el=\"gap\" class=\"d-left\" aria-hidden=\"true\" hidden>…</span>" if n in (1, 7) else "<button type=\"button\" data-el=\"page\" class=\"d-num\"></button>" for n in range(9))}</div><output data-el="output" class="d-place"></output></nav>')
BODY = f"""<main class="page">
<div class="over"><h1 class="h">Invoices</h1>{choice("size", "Size of the controls", (("finger", "For a finger"), ("dense", "Dense")))}</div>
<div data-part="pick-rows" data-el="pick-rows" class="d-ticks" id="pick" data-total="214"><div data-part="work-table" data-el="work-table" class="d-work" id="work" data-fixed="2">{TABLE}
<section data-part="nothing-here" data-el="none" class="d-void" aria-labelledby="none-title" hidden><h2 data-el="title" class="d-lead" id="none-title">No open invoice</h2><p data-el="text" class="d-why">All of them are paid.</p></section>
<div data-el="foot" class="d-under-it"><div data-part="waiting" data-el="waiting" class="d-wait"><span data-el="sign" class="d-beat" aria-hidden="true" hidden></span><p data-el="said" class="d-tell" role="status"><span data-el="start" hidden>The invoices are on their way</span><span data-el="done" hidden>The invoices are there</span><span data-el="failed" class="d-bad" hidden>The invoices did not come</span></p></div><button type="button" data-el="whole" class="d-tool d-whole" aria-pressed="false">Whole words</button></div>
<div data-part="menu" data-el="menu" class="d-box d-menu" id="row-menu" popover><button type="button" data-el="item" class="d-item" value="open">Open</button><button type="button" data-el="item" class="d-item" value="remind">Send a reminder</button></div></div>
<textarea data-el="value" autocomplete="off" hidden></textarea><input type="checkbox" data-el="entire" autocomplete="off" hidden>{LINE}</div>
{PAGES}
<p class="heard" id="heard" role="status"></p>
</main>"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 16px; padding: 24px; font: var(--w-text) var(--t-row)/1.4 var(--sans); } .page p { margin: 0; }
.over { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; } .over > .h { flex: 1; } .sizes { display: flex; } .sizes .btn { padding: 0 12px; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
#box { max-height: calc(100vh - 290px); } .heard:empty { display: none; }
@media (max-width: 700px) { .page { padding: 16px; } .sizes .btn { padding: 0 8px; letter-spacing: 0; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "table.css", "waiting.css", "work-table.css", "toolbar.css", "act-on-many.css", "pagination.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "table-by-hand.css").read_text("utf-8")])
    files = [UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)]
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-10.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Rows to tick, and one line to act on many</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><div class="root">{BODY}</div></template></div>
<script>
'use strict';
{{
{board_build.joined(files)}
const {{ pick, picksOf }} = $pick_rows, host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id), el = $('pick'), rows = $('rows'), pages = $('pages'), PAGE = 25, old = asked.has('old');
const choose = (box, value) => {{ for (const item of box.children) item.setAttribute('aria-checked', item.value === value); }};
const dense = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
const first = asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger'); dense(first); choose($('size'), first);
$('size').addEventListener('partchange', e => dense(e.detail.value));
const of = (list, n) => list[n % list.length], MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const NAMES = ['Mill Bakery', 'Harbour School', 'North Garage', 'Old Mill Press', 'West Clinic', 'Hill Library', 'River Theatre', 'East Kitchens'], WHAT = ['Oven mitts, four trays and the long shelf for the shop window', 'Chairs', 'Paint for the doors and the gate, in two colours', 'Paper', 'Lamps for the hall and the two rooms behind it'];
/** What a server has: all invoices, in the order of now. */
let list = Array.from({{ length: 214 }}, (_, i) => {{ const n = 1214 - i, day = 1 + n * 5 % 28, month = n * 11 % 6, pieces = 1 + n * 7 % 40; return {{ n: `${{n}}`, name: of(NAMES, n * 3), what: of(WHAT, n), day, month, town: of(['Harbourtown', 'Millford', 'Northbridge'], n), pieces, sum: 20 + n * 37 % 900 + n % 4 / 4 }}; }}), at = 1;
const BY = [null, x => x.name, x => +x.n, x => x.what, x => x.month * 100 + x.day, x => x.town, x => x.pieces, x => x.sum];
function draw() {{
  const count = Math.max(1, Math.ceil(list.length / PAGE));
  at = Math.min(at, count);
  rows.innerHTML = list.slice((at - 1) * PAGE, at * PAGE).map(x => `<tr><td data-tick><input type="checkbox" value="${{x.n}}" aria-label="Tick invoice ${{x.n}}"></td><th scope="row">${{x.name}}</th><td>${{x.n}}</td><td data-long>${{x.what}}</td><td>${{x.day}} ${{MONTHS[x.month]}}</td><td>${{x.town}}</td><td data-number>${{x.pieces}}</td><td data-number>${{x.sum.toFixed(2)}}</td><td data-act><button type="button" value="${{x.n}}" aria-label="Actions for invoice ${{x.n}}"></button></td></tr>`).join('');
  if (old) for (const cell of root.querySelectorAll('[data-tick]')) cell.remove();
  el.dataset.total = list.length; $('every').textContent = `All ${{list.length}}`;
  pages.dataset.count = count; pages.dataset.at = at; pages.querySelector('output').textContent = list.length ? `${{(at - 1) * PAGE + 1}} to ${{Math.min(at * PAGE, list.length)}} of ${{list.length}}` : '';
}}
const say = words => {{ $('heard').textContent = words; }}, many = n => n === 1 ? '1 invoice' : `${{n}} invoices`;
// the server sorts and turns the pages, and what is ticked stays
root.addEventListener('partchange', e => {{
  const {{ target, detail }} = e;
  if (target === $('box')) {{ e.preventDefault(); const key = BY[old ? detail.column + 1 : detail.column], down = detail.order === 'descending' ? -1 : 1; for (const th of root.querySelectorAll('thead th')) if (th.cellIndex === detail.column) th.setAttribute('aria-sort', detail.order); else th.removeAttribute('aria-sort'); list = [...list].sort((a, b) => (key(a) > key(b) ? 1 : key(a) < key(b) ? -1 : 0) * down); at = 1; draw(); }}
  if (target === pages) {{ at = detail.at; draw(); }}
  if (target === $('work') && detail.row) say(`${{detail.item.textContent}}: invoice ${{detail.row}}`);
  if (target === el && detail.act) {{
    const listed = new Set(detail.all ? detail.except : detail.values), has = x => listed.has(x.n) !== detail.all, count = list.filter(has).length;
    if (detail.act === 'paid' || detail.act === 'void') {{ list = list.filter(x => !has(x)); draw(); }}
    pick(el); // the work is done: the ticks go
    say({{ remind: `A reminder goes out for ${{many(count)}}`, paid: `${{many(count)}} marked as paid`, file: `A file with ${{many(count)}}`, void: `${{many(count)}} made void` }}[detail.act]);
  }}
}});
if (old) root.querySelector('[data-part="act-on-many"]').remove();
draw();
$core.mount(root);
const ticked = asked.get('ticked');
if (ticked) pick(el, ticked === 'all' ? [] : ticked === 'page' ? list.slice(0, PAGE).map(x => x.n) : ticked.split(','), {{ all: ticked === 'all' }});
Object.assign(window, {{ pickRows: el, picksOf }});
host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "pick-rows.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/pick-rows.html is old: python3 docs/plans/ar-18/build-10.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
