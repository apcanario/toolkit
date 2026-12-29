#!/usr/bin/env python3
"""The page of AR-18.24, to press: huge-list.html, 10,000 orders in one table that one scrolls through, and under it messages of which one is open, in rcl. One file, no request.

    python3 docs/plans/ar-18/build-24.py            writes
    python3 docs/plans/ar-18/build-24.py --check    exit 1 when the page is not what this script gives

The address picks: huge-list.html?size=dense&mode=dark&dir=rtl&grey=1&view=list&old=1&rows=10000&at=4000&slow=600&is=work&own=1 (grey: the page with no colour; view: list, the messages alone, or table; old: before this step; old=all: before this step, with all rows in the page; rows: how many; at: the row that stands in the middle; slow: the words of the rows come so many ms after them; is: work, the first wait goes on; own: the columns can be moved too). The pictures: node docs/plans/ar-18/pictures-24.mjs. How long it takes: node docs/plans/ar-18/measure-24.mjs
"""
import base64
import json
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "table", "menu", "popover", "waiting", "work-table", "toolbar", "act-on-many", "pick-rows", "own-columns", "huge-table", "list-to-select")
SHEETS = ("components.css", "plain.css", "extra.css", "desk.css")
SIZE = '<div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls"><button type="button" data-el="item" class="btn" value="finger">For a finger</button><button type="button" data-el="item" class="btn" value="dense">Dense</button></div>'
# column, its words, the longest thing in it, and is it a number?
COLUMNS = (("customer", "Customer", "Harbour School", False), ("order", "Order", "10,000", True), ("what", "For what", "Lamps for the hall and the stairs", False), ("day", "Day", "24 Dec", False), ("state", "State", "In part", False), ("town", "Town", "Harbourtown", False), ("price", "Price", "1,019.75", True), ("open", "Open", "1,019.75", True))
BAR = '<span data-bar aria-hidden="true"></span>'


def head(column, words, longest, number):
    names = " data-names data-stays" if column == "customer" else ""
    sort = ' aria-sort="descending"' if column == "order" else ""
    return f'<th scope="col" data-column="{column}" data-longest="{longest}"{names}{" data-number" if number else ""}{sort}><button type="button">{words}</button></th>'


HEAD = f'<tr><td data-tick><input type="checkbox" aria-label="Tick all orders"></td>{"".join(head(*one) for one in COLUMNS)}<td data-act></td></tr>'
TOOLS = (("send", "Send"), ("paid", "Mark as paid"), ("void", "Make void"))
MENU = "".join(f'<button type="button" data-el="item" class="d-item" value="{v}">{w}</button>' for v, w in TOOLS)
WAIT = '<div data-part="waiting" data-el="waiting" class="d-wait"><span data-el="sign" class="d-beat" aria-hidden="true" hidden></span><p data-el="said" class="d-tell" role="status"><span data-el="start" hidden>The orders are on their way</span><span data-el="done" hidden>The orders are there</span><span data-el="failed" class="d-bad" hidden>The orders did not come</span></p></div>'
NONE = '<div data-part="nothing-here" data-el="none" class="d-void" hidden><h2 data-el="title" class="d-lead">No orders</h2></div>'
WORK = f"""<div data-part="work-table" data-el="work-table" class="d-work" id="work"><div data-part="table" data-el="table" class="d-scroll" id="box"><table data-el="grid" class="d-cells" id="grid"><caption>Orders of 2026</caption><thead>{HEAD}</thead><tbody id="rows"></tbody></table></div>{NONE}
<div data-el="foot" class="d-under-it"><p data-el="place" class="d-spot" id="place" data-text="{{from}} to {{to}} of {{total}}">0</p>{WAIT}</div><div data-part="menu" data-el="menu" class="d-box d-menu" id="acts" popover>{MENU}</div></div>"""
LINE = f"""<textarea data-el="value" name="orders" hidden autocomplete="off" id="value"></textarea><input type="checkbox" data-el="entire" name="all" autocomplete="off" hidden>
<div data-part="act-on-many" data-el="acts" class="d-doing" id="many" data-none="Nothing is ticked" data-one="1 ticked" data-text="{{count}} ticked"><p data-el="said" class="d-sum" role="status">Nothing is ticked</p><button type="button" data-el="clear" class="d-tool d-off" aria-label="Take all ticks away"></button><button type="button" data-el="every" class="d-tool d-every" hidden>All of them</button>
<div data-part="toolbar" data-el="toolbar" class="d-bar" aria-label="With the ticked orders">{"".join(f'<button type="button" data-el="tool" class="d-tool" value="{v}">{w}</button>' for v, w in TOOLS)}<button type="button" data-el="more" class="d-tool d-more" popovertarget="rest" data-away>More</button><div data-part="menu" data-el="menu" class="d-box d-menu" id="rest" popover>{MENU}</div></div></div>"""
TABLE = f"""<div data-part="huge-table" data-el="huge-table" class="d-huge" id="huge" data-total="0"><div data-part="pick-rows" data-el="pick-rows" class="d-ticks" id="pick">{WORK}{LINE}</div></div>"""
# value, name, when, one line, all of it
MESSAGES = (
    ("mill", "Mill Bakery", "9:40", "The oven is here", "The oven is here, and it fits through the door. Can your man come on Tuesday to join the pipe? We bake from four in the morning, so after ten is best."),
    ("harbour", "Harbour School", "8:15", "Twelve chairs, or fourteen?", "We counted again. Two of the old chairs do not stand straight any more, so please make it fourteen."),
    ("garage", "North Garage", "Sunday", "Paint for the gate", "Two colours, please: red for the gate and grey for the doors."),
    ("press", "Old Mill Press", "Saturday", "Paper, the heavy one", "The last one was too thin and the ink went through. Do you have the heavy one in the same size?"),
    ("clinic", "West Clinic", "Friday", "Lamps for the hall", "Four lamps, and one more for the stairs."),
    ("theatre", "River Theatre", "Friday", "The invoice of November", "We have it two times, with two numbers. Which one is right?"),
)
ROWS = "".join(f'<li data-el="item" class="d-each" data-value="{v}"{" aria-selected=" + chr(34) + "true" + chr(34) if v == "mill" else ""}><span data-el="name" class="d-who">{name}</span> <span data-el="end" class="d-tail">{when}</span> <span data-el="about" class="d-nth">{about}</span></li>' for v, name, when, about, _ in MESSAGES)
PAPER = f'<section class="open" aria-labelledby="who"><h3 class="h" id="who">{MESSAGES[0][1]}</h3><p class="when" id="when">{MESSAGES[0][2]}</p><p id="text">{MESSAGES[0][4]}</p></section>'
LIST = f'<section id="messages" aria-labelledby="mail"><h2 class="h" id="mail">Messages</h2><div class="beside"><ul data-part="list-to-select" data-el="list-to-select" class="d-ones" id="list" aria-labelledby="mail">{ROWS}</ul>{PAPER}</div></section>'
WAS = "".join(f'<li><button type="button" class="btn was" value="{v}">{name}</button></li>' for v, name, *_ in MESSAGES)
BODY = f"""<div class="tools">{SIZE}</div><main class="page"><section id="orders" aria-labelledby="top"><h1 class="h" id="top">Orders</h1><div class="room" id="room">{TABLE}</div></section>{LIST}</main>"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); } .root[data-grey] { filter: grayscale(1); } [data-gone] { display: none !important; }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 40px; padding: 16px 24px 24px; font: var(--w-text) var(--t-text)/1.4 var(--sans); } .page .h { margin: 0; } .page > section { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; } .page section > .h:is(h1, h2) { font: 300 var(--t-head)/1.15 var(--sans); }
.tools { display: flex; padding: 12px 24px 0; } .sizes { display: flex; } .sizes .btn { padding: 0 12px; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.room > * { height: 560px; } .room .d-huge, .room .d-ticks { display: grid; grid-template-rows: minmax(0, 1fr) auto; } .room .d-huge { grid-template-rows: minmax(0, 1fr); } .room .d-own { display: grid; grid-template: auto minmax(0, 1fr) / minmax(0, 1fr); }
.beside { display: grid; grid-template-columns: 320px minmax(0, 1fr); gap: 32px; align-items: start; } .open { border-top: var(--hair) solid var(--fg); padding-top: 12px; max-width: 40em; } .open p { margin: 8px 0 0; } .open .when { color: var(--mut); font: 400 var(--t-mono)/1.3 var(--mono); }
.old { display: grid; gap: 4px; margin: 0; padding: 0; list-style: none; } .was { width: 100%; justify-content: start; text-align: start; }
@media (max-width: 700px) { .page { padding: 12px 16px 16px; gap: 28px; } .tools { padding: 12px 16px 0; } .sizes { flex: 1; } .sizes .btn { flex: 1; } .beside { grid-template-columns: minmax(0, 1fr); gap: 20px; } .room > * { height: 600px; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "table.css", "waiting.css", "toolbar.css", "act-on-many.css", "work-table.css", "own-columns.css", "huge-table.css", "list-to-select.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "table-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)])
    texts = {v: [name, when, text] for v, name, when, _, text in MESSAGES}
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-24.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Huge table, and a list to select</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><div class="root" id="root">{BODY}</div><template id="was"><ul class="old">{WAS}</ul></template></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id);
const dense = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); for (const item of $('size').children) item.setAttribute('aria-checked', item.value === value); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
if (asked.has('grey')) $('root').setAttribute('data-grey', '');
if (asked.has('view')) $(asked.get('view') === 'list' ? 'orders' : 'messages').setAttribute('data-gone', '');
dense(asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger')); $('size').addEventListener('partchange', e => dense(e.detail.value));

const many = +(asked.get('rows') ?? 10000), of = (list, n) => list[n % list.length], money = n => n.toLocaleString('en', {{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}), MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const NAMES = ['Mill Bakery', 'Harbour School', 'North Garage', 'Old Mill Press', 'West Clinic', 'Hill Library', 'River Theatre', 'East Kitchens'], WHAT = ['Oven mitts and four trays', 'Chairs', 'Paint for the doors and the gate', 'Paper', 'Lamps for the hall and the stairs'];
let orders = Array.from({{ length: many }}, (_, i) => {{ const n = many - i, price = 20 + n * 37 % 4000 / 4, state = n % 3, day = 1 + n * 5 % 28, month = 11 - Math.floor(i * 12 / many); return {{ number: n, name: of(NAMES, n * 3), what: of(WHAT, n), day: month * 100 + day, date: `${{day}} ${{MONTHS[month]}}`, state: ['Open', 'Paid', 'In part'][state], town: of(['Harbourtown', 'Millford', 'Northbridge'], n), price, open: [price, 0, price / 2][state] }}; }});
const words = (a, b) => a.localeCompare(b, 'en'), by = {{ customer: (a, b) => words(a.name, b.name), order: (a, b) => a.number - b.number, what: (a, b) => words(a.what, b.what), day: (a, b) => a.day - b.day, state: (a, b) => words(a.state, b.state), town: (a, b) => words(a.town, b.town), price: (a, b) => a.price - b.price, open: (a, b) => a.open - b.open }};
/** One row as text. An app with words from people makes them safe here. */
const cells = ({{ number, name, what, date, state, town, price, open }}) => `<td data-tick><input type="checkbox" value="${{number}}" aria-label="Tick order ${{number}}"></td><th scope="row" data-column="customer">${{name}}</th><td data-column="order" data-number>${{number.toLocaleString('en')}}</td><td data-column="what">${{what}}</td><td data-column="day">${{date}}</td><td data-column="state">${{state}}</td><td data-column="town">${{town}}</td><td data-column="price" data-number>${{money(price)}}</td><td data-column="open" data-number>${{money(open)}}</td><td data-act><button type="button" value="${{number}}" aria-label="Actions for order ${{number}}"></button></td>`;
const EMPTY = `<td data-tick></td><th scope="row" data-column="customer"></th>${{['order', 'what', 'day', 'state', 'town', 'price', 'open'].map(n => `<td data-column="${{n}}"${{['order', 'price', 'open'].includes(n) ? ' data-number' : ''}}></td>`).join('')}}<td data-act></td>`;
const make = at => {{
  const row = document.createElement('tr'), slow = asked.has('slow');
  row.innerHTML = slow ? EMPTY : cells(orders[at]);
  if (slow) {{ row.setAttribute('aria-busy', 'true'); const order = orders[at]; setTimeout(() => {{ row.innerHTML = cells(order); row.removeAttribute('aria-busy'); }}, +asked.get('slow') || 600); }}
  return row;
}};
const huge = $('huge'), old = asked.get('old');
if (old) {{ // before this step: the work table, with 50 rows of many, or with all of them
  huge.replaceWith($('pick')); $('place').remove(); $('pick').dataset.total = many;
  $('rows').innerHTML = orders.slice(0, old === 'all' ? many : 50).map(one => `<tr>${{cells(one)}}</tr>`).join('');
  $('list').replaceWith($('was').content.cloneNode(true));
}} else {{
  huge.addEventListener('partchange', ({{ detail }}) => {{
    if (detail.rows) $huge_table.putRows(huge, detail, make);
    if (detail.order) {{ const sort = by[$('grid').tHead.rows[0].cells[detail.column].dataset.column]; orders.sort((a, b) => sort(a, b) * (detail.order === 'ascending' ? 1 : -1)); }}
    if (detail.span) {{ const [from, to] = detail.span.map(v => orders.findIndex(o => String(o.number) === v)).sort((a, b) => a - b); detail.values = orders.slice(from, to + 1).map(o => o.number); }}
    if (['void'].includes(detail.value) && detail.row) {{ const now = $pick_rows.picksOf($('pick')); $pick_rows.pick($('pick'), (now.all ? now.except : now.values).filter(v => v !== detail.row), {{ all: now.all }}); orders = orders.filter(o => String(o.number) !== detail.row); $huge_table.showRows(huge, orders.length); }}
  }});
  if (asked.has('own')) {{
    const BAR = '{BAR}', line = th => {{ const c = th.dataset.column, name = th.textContent; return `<li data-line="${{c}}"><label><input type="checkbox" checked autocomplete="off">${{name}}</label>${{['narrower', 'wider', 'earlier', 'later'].map(v => `<button type="button" value="${{v}}" aria-label="${{name}}: ${{v}}"></button>`).join('')}}</li>`; }}, heads = [...root.querySelectorAll('thead [data-column]')], own = Object.assign(document.createElement('div'), {{ className: 'd-own', id: 'own' }});
    own.dataset.part = own.dataset.el = 'own-columns'; huge.replaceWith(own);
    own.innerHTML = `<div data-el="top" class="d-atop"><button type="button" data-el="open" class="d-tool d-more" popovertarget="columns">Columns</button></div><div data-part="popover" data-el="box" class="d-box d-cols" id="columns" data-from="end" popover><h2 data-el="heading" class="d-name d-headed">Columns</h2><ul data-el="list" class="d-lines">${{heads.map(line).join('')}}</ul><button type="button" data-el="reset" class="d-tool d-as-was">As it was</button></div>`;
    own.firstElementChild.after(huge); for (const th of heads) th.insertAdjacentHTML('beforeend', BAR);
  }}
  if (asked.get('is') === 'work') $('work').dataset.is = 'work'; else huge.dataset.total = many;
}}
const TEXTS = {json.dumps(texts)}, tell = value => {{ [$('who').textContent, $('when').textContent, $('text').textContent] = TEXTS[value]; }};
$('messages').addEventListener('partchange', e => tell(e.detail.value));
$('messages').addEventListener('click', e => {{ const one = e.target.closest('.was'); if (one) tell(one.value); }});
Object.assign(window, {{ root, huge, table: $huge_table, picks: () => $pick_rows.picksOf($('pick')) }});
$core.mount(root);
if (asked.has('at') && !old) $huge_table.goToRow(huge, +asked.get('at'));
host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "huge-list.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/huge-list.html is old: python3 docs/plans/ar-18/build-24.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
