#!/usr/bin/env python3
"""The page of AR-18.9, to press: work-table.html, 500 invented invoices in 20 columns in rcl, for a finger or dense. One file, no request.

    python3 docs/plans/ar-18/build-9.py            writes
    python3 docs/plans/ar-18/build-9.py --check    exit 1 when the page is not what this script gives

Four states: the rows are there, on their way, nothing here, failed. The address picks: work-table.html?size=dense&mode=dark&dir=rtl&is=work&whole=1&rows=500&old=1 (old: the part `table`, as it was before). The pictures: node docs/plans/ar-18/pictures-9.mjs. The times: node docs/plans/ar-18/measure-9.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "table", "menu", "said", "waiting", "work-table")
SHEETS = ("components.css", "plain.css", "desk.css")
# the head, and what the column is: a number, long words, a head with no button
COLUMNS = (("Customer", ""), ("Number", ""), ("For what", "long"), ("State", ""), ("Day", ""), ("Due", ""), ("Town", ""), ("Person", ""), ("Goods", ""), ("Pieces", "number"), ("Weight, kg", "number"), ("Price", "number"), ("Tax", "number"), ("Sum", "number"), ("Paid", "number"), ("Left", "number"), ("Letters", "number"), ("Way", ""), ("Note", "long"))
STATES = (("done", "There"), ("work", "Waiting"), ("none", "Nothing"), ("failed", "Failed"))
choice = lambda name, label, items: f'<div data-part="choice" data-el="choice" class="sizes" id="{name}" aria-label="{label}">{"".join(f"<button type=\"button\" data-el=\"item\" class=\"btn\" value=\"{v}\">{w}</button>" for v, w in items)}</div>'
head = lambda words, kind: f'<th scope="col"{" data-number" if kind == "number" else ""}{" aria-sort=\"descending\"" if words == "Number" else ""}>{words if kind == "long" else f"<button type=\"button\">{words}</button>"}</th>'
TABLE = f'<div data-part="table" data-el="table" class="d-scroll" id="box"><table data-el="grid" class="d-cells" id="grid"><caption>Invoices of 2026</caption><thead><tr>{"".join(head(*c) for c in COLUMNS)}<td data-act></td></tr></thead><tbody id="rows"></tbody></table></div>'
BODY = f"""<main class="page">
<div class="over"><h1 class="h">Invoices</h1>{choice("state", "What the table shows", STATES)}{choice("size", "Size of the controls", (("finger", "For a finger"), ("dense", "Dense")))}</div>
<div data-part="work-table" data-el="work-table" class="d-work" id="work" data-fixed="2" data-is="work">{TABLE}
<section data-part="nothing-here" data-el="none" class="d-void" id="none" aria-labelledby="none-title" hidden><h2 data-el="title" class="d-lead" id="none-title">No invoice of 2025</h2><p data-el="text" class="d-why">The first one was written in January 2026.</p><button type="button" data-part="button" data-el="offer" class="btn" id="all">Show all years</button></section>
<div data-el="foot" class="d-under-it"><div data-part="waiting" data-el="waiting" class="d-wait"><span data-el="sign" class="d-beat" aria-hidden="true" hidden></span><p data-el="said" class="d-tell" role="status"><span data-el="start" hidden>The invoices are on their way</span><span data-el="done" hidden></span><span data-el="failed" class="d-bad" hidden>The invoices did not come</span></p></div><button type="button" data-el="again" class="d-tool d-again" hidden>Load again</button><button type="button" data-el="whole" class="d-tool d-whole" id="whole" aria-pressed="false">Whole words</button></div>
<div data-part="menu" data-el="menu" class="d-box d-menu" id="row-menu" popover><button type="button" data-el="item" class="d-item" value="open">Open</button><button type="button" data-el="item" class="d-item" value="remind">Send a reminder</button><hr data-el="line" class="d-line"><button type="button" data-el="item" class="d-item" value="void">Make it void</button></div></div>
<p class="heard" id="heard" role="status"></p>
</main>"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 20px; padding: 24px; font: var(--w-text) var(--t-row)/1.4 var(--sans); } .page p { margin: 0; }
.over { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; } .over > .h { flex: 1; } .sizes { display: flex; } .sizes .btn { padding: 0 12px; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
#box { max-height: calc(100vh - 196px); } .heard:empty { display: none; }
@media (max-width: 700px) { .page { gap: 16px; padding: 16px; } .over > .h { flex: 1 1 100%; } .sizes { flex: 1 1 100%; } .sizes .btn { flex: 1; padding: 0 4px; letter-spacing: 0; } #box { max-height: calc(100vh - 300px); } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "table.css", "waiting.css", "work-table.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "table-by-hand.css").read_text("utf-8")])
    files = [UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)]
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-9.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>A table for work, and nothing here</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><div class="root">{BODY}</div></template></div>
<script>
'use strict';
{{
{board_build.joined(files)}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id), work = $('work'), rows = $('rows'), many = +(asked.get('rows') ?? 500);
const pick = (el, value) => {{ for (const item of el.children) item.setAttribute('aria-checked', item.value === value); }};
const dense = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
const first = asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger'); dense(first); pick($('size'), first);
$('size').addEventListener('partchange', e => dense(e.detail.value));
const of = (list, n) => list[n % list.length], MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], money = n => n.toLocaleString('en', {{ minimumFractionDigits: 2, maximumFractionDigits: 2 }});
const NAMES = ['Mill Bakery', 'Harbour School', 'North Garage', 'Old Mill Press', 'West Clinic', 'Hill Library', 'River Theatre', 'East Kitchens and Gardens'], WHAT = ['Oven mitts, four trays and the long shelf for the shop window', 'Chairs', 'Paint for the doors and the gate, in two colours', 'Paper', 'Lamps for the hall and the two rooms behind it'], NOTES = ['Ring before you come, the gate is shut until nine', '', 'By the back door', 'They want one invoice for both orders, with the old address'];
/** The cells of one invoice: [words, what it is sorted by, what it is]. */
function cells(i) {{
  const n = 1000 + many - i, pieces = 1 + n * 7 % 40, price = 20 + n * 37 % 900 + n % 4 / 4, tax = price * .2, sum = price + tax, paid = n % 3 ? sum : n % 2 ? sum / 2 : 0, day = 1 + n * 5 % 28, month = n * 11 % 12, at = (m, d) => `2026${{String(m).padStart(2, '0')}}${{String(d).padStart(2, '0')}}`;
  return [[of(NAMES, n * 3)], [`${{n}}`], [of(WHAT, n), , 'long'], [paid === sum ? 'Paid' : paid ? 'In part' : 'Open'], [`${{day}} ${{MONTHS[month]}}`, at(month, day)], [`${{day}} ${{MONTHS[(month + 1) % 12]}}`, at((month + 1) % 12, day)], [of(['Harbourtown', 'Millford', 'Northbridge'], n)], [of(['The office', 'The kitchen', 'The front desk'], n * 5)], [of(['House', 'Paper', 'Tools', 'Light'], n)],
    [`${{pieces}}`, pieces, 'number'], [(pieces * 1.4).toFixed(1), pieces * 1.4, 'number'], ...[price, tax, sum, paid, sum - paid].map(v => [money(v), v, 'number']), [`${{n % 4}}`, n % 4, 'number'], [of(['By van', 'By post', 'Fetched'], n)], [of(NOTES, n), , 'long']];
}}
/** The rows as one text: the quick way to bring 10,000 cells into a page. An app with words from people makes them safe here. */
const markup = (from, to) => {{ let out = ''; for (let i = from; i < to; i++) {{ const c = cells(i), n = c[1][0]; out += `<tr>${{c.map(([words, by, kind], at) => `<${{at ? 'td' : 'th scope="row"'}}${{kind ? ` data-${{kind}}` : ''}}${{by === undefined ? '' : ` data-value="${{by}}"`}}>${{words}}</${{at ? 'td' : 'th'}}>`).join('')}}<td data-act><button type="button" value="${{n}}" aria-label="Actions for invoice ${{n}}"></button></td></tr>`; }} return out; }};
const say = words => {{ work.querySelector('[data-el="done"]').textContent = words; }};
let timer;
function show(is, slow = 0) {{
  clearTimeout(timer); pick($('state'), is);
  if (is === 'work') {{ rows.replaceChildren(); work.dataset.is = 'work'; if (slow) timer = setTimeout(() => show('done'), slow); return; }}
  rows.innerHTML = is === 'done' ? markup(0, many) : '';
  say(is === 'done' ? `${{many}} invoices are there` : 'No invoice of 2025');
  work.dataset.is = is === 'none' ? 'done' : is;
}}
$('state').addEventListener('partchange', e => show(e.detail.value));
work.querySelector('[data-el="again"]').addEventListener('click', () => show('work', 2500));
$('all').addEventListener('click', () => show('work', 2500));
work.addEventListener('partchange', ({{ target, detail }}) => {{ if (target !== work || !detail.row) return; if (detail.value === 'void') detail.act.closest('tr').remove(); $('heard').textContent = `${{detail.item.textContent}}: invoice ${{detail.row}}`; }});
if (asked.has('old')) {{ // the part that was there before: the same rows, and what plain.css draws
  const box = $('box'); work.replaceWith(box); box.className = 'p-table'; $('grid').className = 'p-grid'; rows.innerHTML = markup(0, many); for (const cell of root.querySelectorAll('[data-act]')) cell.remove(); pick($('state'), 'done');
}} else show(asked.get('is') ?? 'done');
if (asked.has('whole')) $('whole').setAttribute('aria-pressed', 'true');
Object.assign(window, {{ show, markup, work }});
$core.mount(root);
host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "work-table.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/work-table.html is old: python3 docs/plans/ar-18/build-9.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
