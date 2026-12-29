#!/usr/bin/env python3
"""The page of AR-18.23, to press: cells-columns.html, the prices of a bakery in a table whose cells one edits and whose columns one makes one's own, in rcl. One file, no request.

    python3 docs/plans/ar-18/build-23.py            writes
    python3 docs/plans/ar-18/build-23.py --check    exit 1 when the page is not what this script gives

To write a value needs 0.7 seconds, and the price of the Christmas plait does not go through the first time. The address picks: cells-columns.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&box=1&cols=price:120,-shelf&ticks=1&slow=1 (grey: the page with no colour; old: before this step, the table alone; box: the box of the columns stands open; cols: the columns as they were kept, in their order, with a width after a colon and a minus before one that is away; ticks: the rows have ticks and a menu too; slow: to write needs a minute). The pictures: node docs/plans/ar-18/pictures-23.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "table", "menu", "popover", "waiting", "work-table", "toolbar", "act-on-many", "pick-rows", "own-columns", "cells-to-edit")
SHEETS = ("components.css", "plain.css", "extra.css", "desk.css")
SIZE = '<div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls"><button type="button" data-el="item" class="btn" value="finger">For a finger</button><button type="button" data-el="item" class="btn" value="dense">Dense</button></div>'
SHELVES = (("window", "Window"), ("counter", "Counter"), ("back", "Back"))
# value, name, what is in it, shelf, price, how many, when it was changed
BREADS = (
    ("rye", "Rye", "Rye flour, water, salt and a sour dough that is nine years old", "window", "5.40", "41", ("20261221", "21 Dec")),
    ("spelt", "Spelt", "Spelt, honey and sunflower seeds", "window", "6.20", "18", ("20261221", "21 Dec")),
    ("oat", "Oat", "Oats, wheat, milk", "back", "4.90", "23", ("20261209", "9 Dec")),
    ("roll", "Morning roll", "Wheat, butter, a little malt", "counter", "0.85", "260", ("20261130", "30 Nov")),
    ("plait", "Christmas plait", "Wheat, butter, eggs, raisins and candied orange", "counter", "12.50", "60", ("20261201", "1 Dec")),
    ("stick", "Bread stick", "Wheat, water, salt", "window", "2.10", "96", ("20261104", "4 Nov")),
)
COLUMNS = (("bread", "Bread"), ("what", "What is in it"), ("shelf", "Shelf"), ("price", "Price"), ("sold", "Baked"), ("day", "Changed"))
BAR = '<span data-bar aria-hidden="true"></span>'


def head(own):
    bar = BAR if own else ""
    th = lambda column, words, more="", sort=True: f'<th scope="col" data-column="{column}"{more}>{f"<button type={chr(34)}button{chr(34)}>{words}</button>" if sort else words}{bar}</th>'
    return "<tr>" + th("bread", "Bread", " data-stays") + th("what", "What is in it", sort=False) + th("shelf", "Shelf") + th("price", "Price", " data-number") + th("sold", "Baked", " data-number") + th("day", "Changed", ' aria-sort="descending"') + "</tr>"


def row(value, name, what, shelf, price, sold, day):
    td = lambda column, words, more="": f'<td data-column="{column}"{more}>{words}</td>'
    return f'<tr data-row="{value}"><th scope="row" data-column="bread">{name}</th>' + td("what", what, " data-long") + td("shelf", dict(SHELVES)[shelf], f' data-value="{shelf}"') + td("price", price, f' data-number data-value="{price}"') + td("sold", sold, f' data-number data-value="{sold}"') + td("day", day[1], f' data-value="{day[0]}"') + "</tr>"


def table(own):
    return f'<div data-part="work-table" data-el="work-table" class="d-work"><div data-part="table" data-el="table" class="d-scroll"><table data-el="grid" class="d-cells"><caption>Breads of this winter</caption><thead>{head(own)}</thead><tbody id="rows">{"".join(row(*one) for one in BREADS)}</tbody></table></div><div data-el="foot" class="d-under-it"></div></div>'


def line(column, name):
    buttons = "".join(f'<button type="button" value="{value}" aria-label="{name}: {words}"></button>' for value, words in (("narrower", "narrower"), ("wider", "wider"), ("earlier", "one place earlier"), ("later", "one place later")))
    return f'<li data-line="{column}"><label><input type="checkbox" checked autocomplete="off">{name}</label>{buttons}</li>'


OPTIONS = "".join(f'<option value="{value}">{words}</option>' for value, words in SHELVES)
FIELDS = f"""<div data-el="fields" hidden><div data-field="what"><input type="text" autocomplete="off" required data-wrong="Write what is in it"></div><div data-field="shelf"><select autocomplete="off">{OPTIONS}</select></div>
<div data-field="price"><input type="text" inputmode="decimal" autocomplete="off" required pattern="[0-9]+[.][0-9][0-9]" data-wrong="Write the price as 5.40"></div><div data-field="sold"><input type="text" inputmode="numeric" autocomplete="off" required pattern="[0-9]+" data-wrong="Write how many, as 40"></div></div>"""
CELLS = f"""<div data-part="cells-to-edit" data-el="cells-to-edit" class="d-types" id="cells">{table(True)}
<div data-el="outcome" class="d-became"><p data-el="said" class="d-went" role="status"><span data-el="start" hidden>Saving</span><span data-el="done" class="d-kept" hidden>Saved</span><span data-el="failed" class="d-bad" hidden>Not saved. What you typed is still in its cell</span></p></div>
<p data-el="error" class="d-box d-amiss" role="alert" popover="manual"></p>{FIELDS}</div>"""
BOX = f"""<div data-part="popover" data-el="box" class="d-box d-cols" id="columns" data-from="end" popover><h2 data-el="heading" class="d-name d-headed">Columns</h2><ul data-el="list" class="d-lines">{"".join(line(*one) for one in COLUMNS)}</ul>
<p data-el="said" class="d-where" role="status" data-moved="{{name}} is column {{at}} of {{of}}" data-sized="{{name}} is {{wide}} px wide"></p><button type="button" data-el="reset" class="d-tool d-as-was">As it was</button></div>"""
TOLD = '<section class="goes" aria-labelledby="goes"><h2 class="also" id="goes">What the app heard</h2><ol id="told"></ol></section>'
BODY = f"""<div class="tools">{SIZE}</div><main class="page"><h1 class="h">Breads</h1>
<div data-part="own-columns" data-el="own-columns" class="d-own" id="own"><div data-el="top" class="d-atop"><button type="button" data-el="open" class="d-tool d-more" popovertarget="columns">Columns</button></div>{CELLS}{BOX}</div>{TOLD}</main>"""
OLD = f"""<div class="tools">{SIZE}</div><main class="page"><h1 class="h">Breads</h1>{table(False)}{TOLD}</main>"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); } .root[data-grey] { filter: grayscale(1); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 20px; padding: 16px 24px 24px; font: var(--w-text) var(--t-text)/1.4 var(--sans); } .page > .h { margin: 0; }
.tools { display: flex; padding: 12px 24px 0; } .sizes { display: flex; } .sizes .btn { padding: 0 12px; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.also { margin: 0; font: 400 17px/1.3 var(--sans); } .goes ol { display: grid; gap: 4px; min-height: 72px; align-content: start; margin: 8px 0 0; padding: 0; list-style: none; font: 400 14px/1.4 var(--mono); overflow-wrap: anywhere; }
@media (max-width: 700px) { .page { padding: 12px 16px 16px; } .tools { padding: 12px 16px 0; } .sizes { flex: 1; } .sizes .btn { flex: 1; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "table.css", "waiting.css", "toolbar.css", "act-on-many.css", "work-table.css", "own-columns.css", "cells-to-edit.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "table-by-hand.css").read_text("utf-8")])
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)])
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-23.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Own columns, and cells to edit</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><div class="root" id="root">{BODY}</div><template id="old">{OLD}</template></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id);
const dense = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); for (const item of $('size').children) item.setAttribute('aria-checked', item.value === value); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
for (const name of ['old', 'grey']) if (asked.has(name)) $('root').setAttribute(`data-${{name}}`, '');
if (asked.has('old')) $('root').replaceChildren($('old').content.cloneNode(true));
dense(asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger')); $('size').addEventListener('partchange', e => dense(e.detail.value));
const heard = words => {{ $('told').prepend(Object.assign(document.createElement('li'), {{ textContent: words }})); while ($('told').children.length > 3) $('told').lastChild.remove(); }};
const bad = new Set(['plait price']);
root.addEventListener('partchange', e => {{
  const {{ row, column, value, was, hidden, wide, to, reset, columns }} = e.detail;
  if (e.target === $('cells') && value !== undefined) {{
    heard(`${{row}}, ${{column}}: ${{was}} is now ${{value}}`);
    e.detail.until = new Promise((done, no) => setTimeout(() => {{ if (bad.delete(`${{row}} ${{column}}`)) no(new Error('no network')); else done(); }}, asked.has('slow') ? 60000 : 700));
  }}
  if (e.target === $('own') && columns) heard(reset ? 'the columns are as they were' : hidden !== undefined ? `${{column}} is ${{hidden ? 'away' : 'back'}}` : to !== undefined ? `${{column}} is column ${{to + 1}}` : `${{column}}: ${{wide ? `${{wide}} px` : 'as wide as its words'}}`);
}});
if (asked.has('ticks')) {{
  const pick = Object.assign(document.createElement('div'), {{ innerHTML: '<textarea data-el="value" hidden autocomplete="off"></textarea>' }}), work = root.querySelector('.d-work');
  for (const row of root.querySelectorAll('thead tr, [data-row]')) {{
    const name = row.dataset.row ? row.firstElementChild.textContent : 'all';
    row.insertAdjacentHTML('afterbegin', `<td data-tick><input type="checkbox" value="${{row.dataset.row ?? ''}}" aria-label="Tick ${{name}}"></td>`);
    row.insertAdjacentHTML('beforeend', `<td data-act>${{row.dataset.row ? `<button type="button" value="${{row.dataset.row}}" aria-label="Actions for ${{name}}"></button>` : ''}}</td>`);
  }}
  work.insertAdjacentHTML('beforeend', '<div data-part="menu" data-el="menu" class="d-box d-menu" id="acts" popover><button type="button" data-el="item" class="d-item" value="copy">Make a copy</button><button type="button" data-el="item" class="d-item" value="stop">Bake it no more</button></div>');
  Object.assign(pick.dataset, {{ part: 'pick-rows', el: 'pick-rows' }}); pick.className = 'd-ticks'; work.before(pick); pick.prepend(work);
}}
$core.mount(root);
if (asked.has('cols')) {{ const words = Object.fromEntries({[list(c) for c in COLUMNS]}); $own_columns.setColumns($('own'), asked.get('cols').split(',').map(one => {{ const [name, wide] = one.replace('-', '').split(':'); return {{ column: name, hidden: one.startsWith('-'), wide: Number(wide) || null }}; }}).filter(one => words[one.column])); }}
if (asked.has('box')) $('columns').showPopover({{ source: root.querySelector('[popovertarget]') }});
host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "cells-columns.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/cells-columns.html is old: python3 docs/plans/ar-18/build-23.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
