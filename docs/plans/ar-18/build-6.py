#!/usr/bin/env python3
"""The page of AR-18.6, to press: tabs-pages.html, an invented customer in rcl with ten tabs and the pages of its invoices, for a finger or dense. One file, no request.

    python3 docs/plans/ar-18/build-6.py            writes
    python3 docs/plans/ar-18/build-6.py --check    exit 1 when the page is not what this script gives

Four lists: 1 page, 7, 400, and one whose end nobody knows (it has 12 pages, and says so when one is there). The address picks: tabs-pages.html?size=dense&mode=dark&dir=rtl&list=open&at=7&tab=history. The pictures: node docs/plans/ar-18/pictures-6.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "tabs", "menu", "many-tabs", "pagination")
SHEETS = ("components.css", "plain.css", "desk.css")
TABS = {
    "Facts": "A customer since 2019. The shop opens at five.", "People": "Two people to write to: one for the goods, one for the money.", "Invoices": "", "Orders": "One order each Monday, for the whole week.",
    "Prices": "The prices of the year 2026.", "Letters": "The last letter is of May.", "Deliveries": "Each day at six, by the back door.", "Agreements": "One agreement, until 2028.", "Notes": "Ring before you come.", "History": "The address was changed in March.",
}
LISTS = (("1", "1 page"), ("7", "7 pages"), ("400", "400 pages"), ("open", "No known end"))
ident = str.lower
tab = lambda n: f'<button type="button" data-el="tab" class="d-leaf" value="{ident(n)}" aria-controls="of-{ident(n)}"{" aria-selected=\"true\"" if n == "Invoices" else ""}>{n}</button>'
panel = lambda n, inner: f'<div data-el="panel" id="of-{ident(n)}"{"" if n == "Invoices" else " hidden"}>{inner}</div>'
choice = lambda name, label, items: f'<div data-part="choice" data-el="choice" class="sizes" id="{name}" aria-label="{label}">{"".join(f"<button type=\"button\" data-el=\"item\" class=\"btn\" value=\"{v}\">{w}</button>" for v, w in items)}</div>'
PAGE, GAP = '<button type="button" data-el="page" class="d-num"></button>', '<span data-el="gap" class="d-left" aria-hidden="true">…</span>'
PAGES = (f'<nav data-part="pagination" data-el="pagination" class="d-turns" id="pages" aria-label="Pages of invoices"><button type="button" data-el="step" class="d-turn" data-step="-1" aria-label="Page before"></button><button type="button" data-el="step" class="d-turn" data-step="1" aria-label="Page after"></button>'
         f'<div data-el="pages" class="d-nums" data-text="Page {{at}}">{PAGE}{GAP}{PAGE * 5}{GAP}{PAGE}</div>'
         f'<div data-el="go" class="d-jump"><label data-el="label" for="to-page">Go to page</label><input data-el="input" class="d-to-page" id="to-page" type="number" inputmode="numeric"><button type="button" data-el="take" class="d-tool">Go</button></div>'
         f'<label data-el="rows" class="d-rows">Rows <span class="d-pick"><select data-el="size" class="d-size"><option>5</option><option>10</option><option>20</option></select></span></label><output data-el="output" class="d-place"></output></nav>')
LIST = f'{choice("list", "Which list", LISTS)}<table class="lines"><caption>Invoices of Mill Bakery</caption><thead><tr><th scope="col">Invoice</th><th scope="col">Day</th><th scope="col">Price</th></tr></thead><tbody id="rows"></tbody></table>{PAGES}'
BODY = f"""<main class="page">
<div class="over"><h1 class="h">Mill Bakery</h1>{choice("size", "Size of the controls", (("finger", "For a finger"), ("dense", "Dense")))}</div>
<div><div data-part="many-tabs" data-el="many-tabs" class="d-many" id="many"><div data-part="tabs" data-el="tabs" class="d-leaves" id="tabs" aria-label="Mill Bakery">{"".join(map(tab, TABS))}</div><button type="button" data-el="more" class="d-tool d-more" id="more" popovertarget="rest" data-away>More</button>
<div data-part="menu" data-el="menu" class="d-box d-menu" id="rest" popover>{"".join(f'<button type="button" data-el="item" class="d-item" value="{ident(n)}">{n}</button>' for n in TABS)}</div></div>
{"".join(panel(n, LIST if n == "Invoices" else f'<p class="d-view">{words}</p>') for n, words in TABS.items())}</div>
</main>"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 20px; padding: 24px; font: var(--w-text) var(--t-row)/1.4 var(--sans); } .page p { margin: 0; }
.over { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px 24px; } .sizes { display: flex; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
#of-invoices { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; padding-top: 16px; } #list { justify-self: start; }
.lines { border-collapse: collapse; } .lines caption { padding-bottom: 8px; text-align: start; } .lines :is(th, td) { padding: 10px 0; border-top: var(--hair) solid var(--line); text-align: end; font-weight: var(--w-text); font-variant-numeric: tabular-nums; } .lines thead th { border-top-color: var(--fg); font-weight: 400; } .lines :is(th, td):first-child { text-align: start; } :host([data-size="dense"]) .lines :is(th, td) { padding: 4px 0; }
@media (max-width: 600px) { .page { gap: 16px; padding: 16px; } #list { display: grid; grid-template-columns: 1fr 1fr; justify-self: stretch; } #list .btn + .btn { border-inline-start: var(--hair) solid; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "many-tabs.css", "pagination.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "table-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    files = [UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)]
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-6.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Many tabs, and the pages of a list</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><div class="root">{BODY}</div></template></div>
<script>
'use strict';
{{
{board_build.joined(files)}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id), size = $('size'), list = $('list'), pages = $('pages'), rows = $('rows');
const pick = (el, value) => {{ for (const item of el.children) item.setAttribute('aria-checked', item.value === value); }};
const dense = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
const first = asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger'); dense(first); pick(size, first);
size.addEventListener('partchange', e => dense(e.detail.value));
// the four lists: how many invoices each has. The last one does not say it before its last page
const ALL = {{ 1: 4, 7: 33, 400: 1998, open: 58 }}; let which = asked.get('list') ?? '400', many = 5;
const say = n => n.toLocaleString('en');
function show(at) {{
  const all = ALL[which], from = (at - 1) * many + 1, to = Math.min(at * many, all), end = Math.ceil(all / many), known = which !== 'open' || at >= end;
  if (known) pages.dataset.count = end; else pages.removeAttribute('data-count');
  rows.replaceChildren(...Array.from({{ length: Math.max(0, to - from + 1) }}, (_, i) => {{ const n = all - from - i + 1, row = document.createElement('tr'); for (const words of [`${{1000 + n}}`, `${{1 + n * 7 % 28}} ${{['Jan', 'Mar', 'May', 'Oct'][n % 4]}}`, `${{(40 + n * 37 % 300).toFixed(2)}}`]) row.append(Object.assign(document.createElement('td'), {{ textContent: words }})); return row; }}));
  pages.querySelector('output').textContent = `${{say(from)}} to ${{say(to)}}${{known ? ` of ${{say(all)}}` : ''}}`;
}}
pages.addEventListener('partchange', e => {{ if (e.detail.size) many = e.detail.size; show(e.detail.at); }});
list.addEventListener('partchange', e => {{ which = e.detail.value; pages.dataset.at = 1; show(1); }});
pick(list, which); pages.dataset.at = asked.get('at') ?? 1; show(+pages.dataset.at);
$core.mount(root);
if (asked.get('tab')) $('tabs').querySelector(`[value="${{CSS.escape(asked.get('tab'))}}"]`).click();
host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "tabs-pages.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/tabs-pages.html is old: python3 docs/plans/ar-18/build-6.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
