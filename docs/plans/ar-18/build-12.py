#!/usr/bin/env python3
"""The page of AR-18.12, to press: state.html, ten invented invoices and one record in rcl, each with its state. One file, no request.

    python3 docs/plans/ar-18/build-12.py            writes
    python3 docs/plans/ar-18/build-12.py --check    exit 1 when the page is not what this script gives

In the menu of a row "Mark as paid" changes its state, and the line at the foot is what a screen reader hears. The address picks: state.html?size=dense&mode=dark&dir=rtl&grey=1&old=1 (grey: the page with no colour; old: the words alone, as they stood before). The pictures: node docs/plans/ar-18/pictures-12.mjs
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
# the kind, its words, and its place when the column is sorted: what needs a hand comes first
KINDS = {"fault": ("Late", 1), "warning": ("Due soon", 2), "work": ("On its way", 3), "info": ("New", 4), "": ("Draft", 5), "success": ("Paid", 6)}
ROWS = (("Mill Bakery", "fault", 1042, "4 Dec", 1204, "820.00"), ("Harbour School", "success", 1041, "3 Dec", 1203, "1,460.50"), ("North Garage", "work", 1040, "2 Jan", 102, "96.00"), ("Old Mill Press", "", 1039, "9 Jan", 109, "2,310.00"), ("West Clinic", "warning", 1038, "30 Dec", 1230, "412.75"),
        ("Hill Library", "info", 1037, "12 Jan", 112, "75.20"), ("River Theatre", "success", 1036, "28 Nov", 1128, "640.00"), ("East Kitchens", "fault", 1035, "1 Dec", 1201, "3,005.00"), ("Quay Books", "work", 1034, "5 Jan", 105, "58.40"), ("Field Dairy", "success", 1033, "20 Nov", 1120, "118.00"))
state = lambda kind, more="": f'<span data-part="state" data-el="state" class="d-state"{f" data-kind=\"{kind}\"" if kind else ""}{more}>{KINDS[kind][0]}</span>'
row = lambda name, kind, n, due, day, total: f'<tr><th scope="row">{name}</th><td data-value="{KINDS[kind][1]}">{state(kind)}</td><td>{n}</td><td data-value="{day}">{due}</td><td data-number>{total}</td><td data-act><button type="button" value="{n}" aria-label="Actions for {name}"></button></td></tr>'
heads = "".join(f'<th scope="col"{" data-number" if w == "Sum" else ""}><button type="button">{w}</button></th>' for w in ("Customer", "State", "Number", "Due", "Sum"))
sizes = "".join(f'<button type="button" data-el="item" class="btn" value="{v}">{w}</button>' for v, w in (("finger", "For a finger"), ("dense", "Dense")))
BODY = f"""<main class="page">
<div class="over"><h1 class="h">Invoices</h1><div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls">{sizes}</div></div>
<div class="two"><div data-part="work-table" data-el="work-table" class="d-work" id="work" data-is="done"><div data-part="table" data-el="table" class="d-scroll" id="box"><table data-el="grid" class="d-cells"><caption>December and January</caption><thead><tr>{heads}<td data-act></td></tr></thead><tbody>{"".join(row(*r) for r in ROWS)}</tbody></table></div>
<div data-part="menu" data-el="menu" class="d-box d-menu" id="row-menu" popover><button type="button" data-el="item" class="d-item" value="success">Mark as paid</button><button type="button" data-el="item" class="d-item" value="work">Mark as sent</button></div></div>
<section class="one-of" aria-labelledby="one"><h2 class="d-lead" id="one">Invoice 1042</h2><p>{state("fault", ' id="own"')}</p><p>Mill Bakery, 820.00, due on 4 December.</p>
<h3 class="also">The six kinds</h3><ul data-el="group" class="d-stands" aria-label="What an invoice can be">{"".join(state(k).replace("span", "li") for k in ("", "info", "work", "success", "warning", "fault"))}</ul></section></div>
<p class="told" id="told" role="status"></p>
</main>"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); } .root[data-grey] { filter: grayscale(1); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 24px; padding: 24px; font: var(--w-text) var(--t-text)/1.4 var(--sans); } .page p { margin: 0; }
.over { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; } .over > .h { flex: 1; } .sizes { display: flex; } .sizes .btn { padding: 0 12px; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.two { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 24px 48px; align-items: start; } .one-of { display: grid; gap: 12px; } .also { margin: 20px 0 0; font: var(--w-text) var(--t-mono)/1.2 var(--mono); }
.root[data-old] .d-state { padding: 0; } .root[data-old] .d-state::before { display: none; } .told { min-height: 1.4em; }
@media (max-width: 900px) { .two { grid-template-columns: minmax(0, 1fr); } } @media (max-width: 700px) { .page { padding: 16px; } .sizes { flex: 1 1 100%; } .sizes .btn { flex: 1; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "table.css", "waiting.css", "work-table.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "table-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    files = [UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)]
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-12.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>State</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><div class="root" id="root">{BODY}</div></template></div>
<script>
'use strict';
{{
{board_build.joined(files)}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id);
const dense = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); for (const item of $('size').children) item.setAttribute('aria-checked', item.value === value); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
for (const name of ['old', 'grey']) if (asked.has(name)) $('root').setAttribute(`data-${{name}}`, '');
dense(asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger'));
$('size').addEventListener('partchange', e => dense(e.detail.value));
const WORDS = {{ success: ['Paid', 6], work: ['On its way', 3] }};
$('work').addEventListener('partchange', ({{ target, detail }}) => {{
  if (target !== $('work') || !detail.row) return;
  const tr = detail.act.closest('tr'), [words, place] = WORDS[detail.value], all = [tr.querySelector('[data-part="state"]'), ...detail.row === '1042' ? [$('own')] : []];
  for (const el of all) {{ el.dataset.kind = detail.value; el.textContent = words; }}
  tr.cells[1].dataset.value = place; $('told').textContent = `Invoice ${{detail.row}}: ${{words.toLowerCase()}}`;
}});
$core.mount(root);
host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "state.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/state.html is old: python3 docs/plans/ar-18/build-12.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
