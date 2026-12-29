#!/usr/bin/env python3
"""The page of AR-18.11, to press: table-facts.html, a bar over 240 invented invoices and the facts of one of them, in rcl, for a finger or dense. One file, no request.

    python3 docs/plans/ar-18/build-11.py            writes
    python3 docs/plans/ar-18/build-11.py --check    exit 1 when the page is not what this script gives

The search and the filters work, and "Open" in the menu of a row shows its facts. The address picks: table-facts.html?size=dense&mode=dark&dir=rtl&on=late,harbourtown&q=mill&open=1230&names=side&old=1 (old: what there was before: a search and a list of rows). The pictures: node docs/plans/ar-18/pictures-11.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "checkbox", "popover", "table", "menu", "said", "waiting", "work-table", "search", "tag", "toolbar", "table-bar")
SHEETS = ("components.css", "plain.css", "desk.css")
STATES, TOWNS = (("open", "Open"), ("late", "Late"), ("paid", "Paid")), (("harbourtown", "Harbourtown"), ("millford", "Millford"), ("northbridge", "Northbridge"))
COLUMNS = (("Customer", ""), ("Number", ""), ("State", ""), ("Town", ""), ("Day", ""), ("For what", "long"), ("Price", "number"))
choice = lambda name, label, items: f'<div data-part="choice" data-el="choice" class="sizes" id="{name}" aria-label="{label}">{"".join(f"<button type=\"button\" data-el=\"item\" class=\"btn\" value=\"{v}\">{w}</button>" for v, w in items)}</div>'
head = lambda words, kind: f'<th scope="col"{" data-number" if kind == "number" else ""}{" aria-sort=\"descending\"" if words == "Number" else ""}>{words if kind == "long" else f"<button type=\"button\">{words}</button>"}</th>'
ticks = lambda words, items: f'<fieldset class="ticks"><legend class="k">{words}</legend>{"".join(f"<label class=\"tick\"><input type=\"checkbox\" value=\"{v}\"><span>{w}</span></label>" for v, w in items)}</fieldset>'
tool = lambda value, words, more="": f'<button type="button" data-part="button" data-el="tool" class="d-tool" value="{value}"{more}>{words}</button>'
item = lambda value, words: f'<button type="button" data-el="item" class="d-item" value="{value}">{words}</button>'
fact = lambda name, key, more="": f'<div data-el="fact" class="d-pair"{more}><dt data-el="name" class="d-call">{name}</dt><dd data-el="value" class="d-told-of" data-is="{key}"></dd></div>'
BAR = f"""<div data-part="table-bar" data-el="table-bar" class="d-sift" id="bar" aria-label="Search and filters of the invoices">
<div data-el="upper" class="d-upper"><form data-part="search" data-el="search" class="d-hunt" role="search"><div class="p-hold"><input data-el="input" class="q p-in p-find d-in" id="q" type="search" aria-label="Find an invoice" placeholder="Name or number" autocomplete="off" enterkeyhint="search"><i class="p-lens" aria-hidden="true"></i><button type="button" data-el="clear" class="p-clear d-wipe" aria-label="Clear the search" hidden><i class="p-cross"></i></button></div></form>
<div data-part="toolbar" data-el="toolbar" class="d-bar" aria-label="Tools for the invoices">{tool("filter", "Filters", " popovertarget=\"filters\"")}{tool("columns", "Columns")}{tool("export", "Export")}{tool("print", "Print")}<button type="button" data-part="button" data-el="tool" class="btn" value="new">New invoice</button><button type="button" data-part="button" data-el="more" class="d-tool d-more" popovertarget="bar-rest" data-away>More</button><div data-part="menu" data-el="menu" class="d-box d-menu" id="bar-rest" popover>{item("columns", "Columns")}{item("export", "Export")}{item("print", "Print")}</div></div></div>
<div data-el="lower" class="d-lower"><p data-el="count" class="d-tally" id="count"></p><ul data-el="tags" class="d-tags" id="tags" aria-label="Filters that are on"></ul><button type="button" data-el="all-off" class="d-tool d-all-off" hidden>Take all away</button></div></div>
<div data-part="popover" data-el="popover" class="d-box d-note" id="filters" popover aria-label="Filters">{ticks("State", STATES)}{ticks("Town", TOWNS)}</div>"""
TABLE = f"""<div data-part="work-table" data-el="work-table" class="d-work" id="work"><div data-part="table" data-el="table" class="d-scroll" id="box"><table data-el="grid" class="d-cells" id="grid"><caption>Invoices of 2026</caption><thead><tr>{"".join(head(*c) for c in COLUMNS)}<td data-act></td></tr></thead><tbody id="rows"></tbody></table></div>
<section data-part="nothing-here" data-el="none" class="d-void" aria-labelledby="none-title" hidden><h2 data-el="title" class="d-lead" id="none-title">No invoice is like this</h2><p data-el="text" class="d-why">Take a filter away, or look for fewer letters.</p></section>
<div data-el="foot" class="d-under-it"><button type="button" data-el="whole" class="d-tool d-whole" aria-pressed="false">Whole words</button></div>
<div data-part="menu" data-el="menu" class="d-box d-menu" id="row-menu" popover>{item("open", "Open")}{item("remind", "Send a reminder")}</div></div>"""
FACTS = f"""<section data-part="record-facts" data-el="record-facts" class="d-facts" id="facts" aria-labelledby="facts-title"><div data-el="head" class="d-crown"><h2 data-el="title" class="d-lead" id="facts-title" tabindex="-1"></h2><button type="button" data-part="button" data-el="act" class="btn">Change</button></div>
<dl data-el="facts" class="d-pairs">{fact("Customer", "customer")}{fact("State", "state")}{fact("Day", "day")}{fact("Price", "price")}{fact("Town", "town")}{fact("Person", "person")}{fact("Letters", "letters")}{fact("Paid on", "paid")}{fact("For what", "what", " data-wide")}</dl></section>"""
BODY = f"""<main class="page"><div class="over"><h1 class="h">Invoices</h1>{choice("size", "Size of the controls", (("finger", "For a finger"), ("dense", "Dense")))}</div>
<div class="list" id="list">{BAR}{TABLE}</div>{FACTS}<p class="heard" id="heard" role="status"></p></main>"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 28px; padding: 24px; font: var(--w-text) var(--t-row)/1.4 var(--sans); } .page p { margin: 0; }
.over { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; } .over > .h { flex: 1; font-weight: 400; } .sizes { display: flex; } .sizes .btn { padding: 0 12px; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; } .d-cells caption { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); padding: 0; } #box { max-height: 346px; } .heard:empty { display: none; }
.ticks { margin: 0; padding: 0; border: 0; } .ticks + .ticks { margin-top: 8px; } .ticks legend { padding: 0; } .tick { display: flex; align-items: center; gap: 10px; min-height: var(--hit); } .tick input { width: 18px; height: 18px; margin: 0; accent-color: var(--fg); } .tick input:focus-visible { outline: 2px solid var(--red); outline-offset: 2px; }
.old .old-rows { margin: 0; padding: 0; list-style: none; border-bottom: 1px solid var(--line); } .old .old-rows > li { display: flex; justify-content: space-between; align-items: center; min-height: var(--hit); border-top: 1px solid var(--line); }
@media (max-width: 700px) { .page { gap: 20px; padding: 16px; } .sizes { flex: 1 1 100%; } .sizes .btn { flex: 1; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "toolbar.css", "table.css", "waiting.css", "work-table.css", "table-bar.css", "record-facts.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "table-by-hand.css").read_text("utf-8"), (HERE / "form-by-hand.css").read_text("utf-8")])
    files = [UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in ("hang", *PARTS))]
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-11.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>A bar over a table, and the facts of a record</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><div class="root">{BODY}</div></template></div>
<script>
'use strict';
{{
{board_build.joined(files)}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id), bar = $('bar'), tags = $('tags'), rows = $('rows'), boxes = [...$('filters').querySelectorAll('input')];
const pick = (el, value) => {{ for (const item of el.children) item.setAttribute('aria-checked', item.value === value); }};
const dense = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
const first = asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger'); dense(first); pick($('size'), first);
$('size').addEventListener('partchange', e => dense(e.detail.value));
const of = (list, n) => list[n % list.length], MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], money = n => n.toLocaleString('en', {{ minimumFractionDigits: 2, maximumFractionDigits: 2 }});
const NAMES = ['Mill Bakery', 'Harbour School', 'North Garage', 'Old Mill Press', 'West Clinic', 'Hill Library', 'River Theatre'], WHAT = ['Oven mitts, four trays and the long shelf for the shop window', 'Chairs', 'Paint for the doors and the gate, in two colours', 'Paper', 'Lamps for the hall and the two rooms behind it'], TOWNS = ['Harbourtown', 'Millford', 'Northbridge'], STATES = ['Paid', 'Late', 'Paid', 'Open'];
const ALL = Array.from({{ length: 240 }}, (_, i) => {{ const n = 1240 - i, day = 1 + n * 5 % 28, month = Math.floor((n - 1001) / 20); return {{ n, customer: of(NAMES, n * 3), state: of(STATES, n), town: of(TOWNS, n), day: `${{day}} ${{MONTHS[month]}} 2026`, by: `2026${{String(month).padStart(2, '0')}}${{String(day).padStart(2, '0')}}`, what: of(WHAT, n), price: 20 + n * 37 % 900 + n % 4 / 4, person: n % 5 ? 'The office' : '', letters: n % 4, paid: of(STATES, n) === 'Paid' ? `${{1 + day % 28}} ${{MONTHS[month]}} 2026` : '' }}; }});
const on = () => [...tags.children].map(tag => tag.dataset.value);
/** The rows for the words in the search and the filters that are on: one of the states, and one of the towns. */
function draw() {{
  const words = $('q').value.trim().toLowerCase(), all = on(), is = (list, value) => {{ const some = all.filter(v => list.includes(v)); return !some.length || some.includes(value.toLowerCase()); }};
  const left = ALL.filter(one => (one.customer.toLowerCase().includes(words) || `${{one.n}}`.includes(words)) && is(['open', 'late', 'paid'], one.state) && is(['harbourtown', 'millford', 'northbridge'], one.town));
  rows.innerHTML = left.map(one => `<tr><th scope="row">${{one.customer}}</th><td>${{one.n}}</td><td>${{one.state}}</td><td>${{one.town}}</td><td data-value="${{one.by}}">${{one.day.slice(0, -5)}}</td><td data-long>${{one.what}}</td><td data-number data-value="${{one.price}}">${{money(one.price)}}</td><td data-act><button type="button" value="${{one.n}}" aria-label="Actions for invoice ${{one.n}}"></button></td></tr>`).join('');
  $('count').textContent = left.length === ALL.length ? `${{ALL.length}} invoices` : `${{left.length}} of ${{ALL.length}} invoices`;
  for (const box of boxes) box.checked = all.includes(box.value);
}}
function put(value) {{
  const words = boxes.find(box => box.value === value)?.nextElementSibling.textContent; if (!words) return;
  const tag = document.createElement('li'); Object.assign(tag.dataset, {{ part: 'tag', el: 'tag', value }}); tag.className = 'd-tag'; tag.innerHTML = `<span data-el="words" class="d-word">${{words}}</span><button type="button" data-el="remove" class="d-cut" aria-label="Remove"></button>`; tags.append(tag);
}}
/** The facts of one invoice. What is not there says so in words. */
function open(n) {{
  const one = ALL.find(one => one.n === n), says = {{ ...one, price: money(one.price), person: one.person || 'Nobody named', letters: one.letters ? `${{one.letters}}` : 'None sent', paid: one.paid || 'Not paid yet' }}, none = {{ person: !one.person, letters: !one.letters, paid: !one.paid }};
  $('facts-title').textContent = `Invoice ${{n}}`;
  for (const value of $('facts').querySelectorAll('[data-el="value"]')) {{ value.textContent = says[value.dataset.is]; value.toggleAttribute('data-none', !!none[value.dataset.is]); }}
}}
$('filters').addEventListener('change', e => {{ if (e.target.checked) put(e.target.value); else tags.querySelector(`[data-value="${{e.target.value}}"]`)?.remove(); draw(); }});
$('q').addEventListener('input', draw); bar.querySelector('form').addEventListener('submit', e => e.preventDefault());
// a filter goes after the app has heard it, so the rows are drawn in the next task
tags.addEventListener('partchange', () => setTimeout(draw)); bar.addEventListener('partchange', e => {{ if (e.detail.clear) setTimeout(draw); }});
bar.addEventListener('click', e => {{ const tool = e.target.closest('[data-el="tool"]'); if (tool && tool.value !== 'filter') $('heard').textContent = `${{tool.textContent}}: this page only shows it`; }});
$('work').addEventListener('partchange', ({{ target, detail }}) => {{ if (target !== $('work') || !detail.row) return; if (detail.value === 'open') {{ open(+detail.row); setTimeout(() => $('facts-title').focus()); }} else $('heard').textContent = `A reminder for invoice ${{detail.row}}: this page only shows it`; }});
for (const value of (asked.get('on') ?? 'late,harbourtown').split(',')) put(value);
$('q').value = asked.get('q') ?? ''; if (asked.has('names')) $('facts').dataset.names = asked.get('names');
draw(); open(+(asked.get('open') ?? 1233));
if (asked.has('old')) {{ // what there was before: the part search, and the part row with a name and one small fact
  const page = $('list').parentElement; page.classList.add('old'); bar.outerHTML = '<form data-part="search" data-el="search" class="form-line" role="search"><label data-el="label" class="k" for="q">Find an invoice</label><div class="p-hold"><input data-el="input" class="q p-in p-find" id="q" type="search"><i class="p-lens" aria-hidden="true"></i></div></form>';
  $('facts').innerHTML = `<h2 class="h">Invoice 1233</h2><ul class="old-rows">${{[...$('facts').querySelectorAll('[data-el="fact"]')].slice(0, 6).map(one => `<li><span>${{one.firstChild.textContent}}</span><span class="k">${{one.lastChild.textContent}}</span></li>`).join('')}}</ul>`;
}}
$core.mount(root);
host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "table-facts.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/table-facts.html is old: python3 docs/plans/ar-18/build-11.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
