#!/usr/bin/env python3
"""The page of AR-18.1, to press: desk.html, a list of invented invoices in rcl with the menu, the hanging box and the tooltip, for a finger or dense. One file, no request.

    python3 docs/plans/ar-18/build.py            writes
    python3 docs/plans/ar-18/build.py --check    exit 1 when the page is not what this script gives

The address picks: desk.html?size=dense&mode=dark&dir=rtl. The pictures: node docs/plans/ar-18/pictures.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

ROWS = [("118", "Harbour School", "2 Dec", "1,240.00", "Open"), ("117", "North Mill", "28 Nov", "86.50", "Late"), ("116", "The Paper Shop", "21 Nov", "412.00", "Paid"), ("115", "Ferry Office", "19 Nov", "2,030.10", "Paid"),
        ("114", "Harbour School", "11 Nov", "95.00", "Paid"), ("113", "Lamp and Co", "4 Nov", "731.25", "Open"), ("112", "North Mill", "30 Oct", "58.00", "Paid"), ("111", "Garden Centre", "22 Oct", "1,005.00", "Paid"),
        ("110", "Ferry Office", "16 Oct", "340.40", "Paid"), ("109", "The Paper Shop", "9 Oct", "77.90", "Paid"), ("108", "Lamp and Co", "2 Oct", "615.00", "Paid"), ("107", "Garden Centre", "25 Sep", "48.00", "Paid")]
PARTS = ("button", "choice", "table", "search", "popover", "tooltip", "menu")

row = lambda no, who, day, sum_, state: (f'<tr><th scope="row">{no}</th><td>{who}</td><td>{day}</td><td data-number>{sum_}</td><td>{state}</td>'
                                         f'<td><button type="button" class="d-item more" popovertarget="row-{no}" aria-label="Actions for {no}">···</button></td></tr>')
rows_menu = lambda no: (f'<div data-part="menu" class="d-box d-menu" id="row-{no}" popover><button type="button" data-el="item" class="d-item" value="open">Open</button><button type="button" data-el="item" class="d-item" value="copy">Make a copy</button>'
                        f'<hr data-el="line" class="d-line"><button type="button" data-el="item" class="d-item" value="credit" aria-disabled="true">Credit note</button></div>')
BODY = f"""
<header><h1 class="h">Invoices</h1>
<div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls"><button type="button" data-el="item" class="btn" value="finger" aria-checked="true">For a finger</button><button type="button" data-el="item" class="btn" value="dense">Dense</button></div></header>
<div class="tools">
<button type="button" data-part="button" class="btn pri">New</button>
<button type="button" data-part="button" class="btn" popovertarget="actions" id="act">Actions</button>
<button type="button" data-part="button" class="btn" popovertarget="due" id="info">Due</button>
<button type="button" data-part="button" class="icon d-sign" aria-labelledby="away" id="tip"><svg class="d-pic" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 1.5h13v3h-13zM2.5 4.5v10h11v-10M6 7.5h4"/></svg></button>
<div class="form find"><form data-part="search" data-el="search" class="form-line" role="search"><label data-el="label" class="k" for="q">Find</label><div class="p-hold"><input data-el="input" class="q p-in p-find" id="q" type="search" value="mill"><i class="p-lens"></i><button type="button" data-el="clear" class="p-clear" aria-label="Clear"><i class="p-cross"></i></button></div></form></div>
</div>
<div class="p-ground sheet-of"><div data-part="table" data-el="table" class="p-table" tabindex="0" role="region" aria-label="Invoices"><table data-el="grid" class="p-grid">
<thead><tr><th scope="col" aria-sort="descending"><button type="button">No</button></th><th scope="col"><button type="button">Customer</button></th><th scope="col"><button type="button">Date</button></th><th scope="col" data-number><button type="button">Sum, €</button></th><th scope="col"><button type="button">State</button></th><th scope="col"><span class="unseen">Actions</span></th></tr></thead>
<tbody>{"".join(row(*r) for r in ROWS)}</tbody></table></div></div>
{"".join(rows_menu(r[0]) for r in ROWS)}
<div data-part="menu" class="d-box d-menu" id="actions" popover>
<button type="button" data-el="item" class="d-item" value="rename">Rename</button><button type="button" data-el="item" class="d-item" value="move" aria-disabled="true">Move</button>
<button type="button" data-el="item" class="d-item" popovertarget="send">Send to</button><div data-part="menu" class="d-box d-menu" id="send" popover><button type="button" data-el="item" class="d-item" value="customer">The customer</button><button type="button" data-el="item" class="d-item" value="books">The bookkeeper</button></div>
<hr data-el="line" class="d-line"><button type="button" data-el="item" class="d-item" value="grid" aria-checked="true">Show the grid</button><button type="button" data-el="item" class="d-item" value="sums" aria-checked="false">Show the sums</button></div>
<div data-part="popover" class="d-box d-note" id="due" popover><h2 data-el="heading" class="d-name">Three are open</h2><p data-el="text">1,240.00 is due in 12 days. North Mill is late by five.</p><button type="button" data-part="button" class="btn" popovertarget="due" popovertargetaction="hide">Done</button></div>
<div data-part="tooltip" class="d-box d-tip" id="away" popover="manual">Put away</div>
"""
OWN = """.page { box-sizing: border-box; min-height: 100vh; display: flex; flex-direction: column; gap: 16px; padding: 20px 24px; background: var(--bg); color: var(--fg); font: var(--w-text) var(--t-text)/1.4 var(--sans); --back: color-mix(in srgb, var(--fg) 34%, var(--bg)); }
header, .tools { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; } header { justify-content: space-between; } .sizes { display: flex; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.tools .find.form, :host([data-size="dense"]) .tools .find.form { padding: 0; gap: 0; } .find { flex: 1 1 200px; max-width: 320px; margin-inline-start: auto; } .find .k { position: absolute; clip-path: inset(50%); } .sheet-of { flex: none; height: 600px; border: 1px solid var(--line); } :host([data-size="dense"]) .sheet-of { height: 400px; }
.p-grid { width: 100%; border-collapse: separate; border-spacing: 0; } .more { justify-content: center; width: var(--hit); padding: 0; margin-inline-start: auto; } .p-grid .more { font: 400 var(--t-mono)/1 var(--mono); border: 0; } .p-grid .more::after { content: none; } .unseen { position: absolute; clip-path: inset(50%); } .p-grid td:last-child { padding: 0; }
@media (max-width: 600px) { .page { padding: 16px 12px; } .find { max-width: none; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = "".join(css(f)[0] for f in ("components.css", "plain.css", "desk.css"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), faces)
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "table.css", "hang.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in ("components.css", "plain.css", "desk.css")), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "table-by-hand.css").read_text("utf-8"), (HERE / "form-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    files = [UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)]
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Invoices, for a finger and dense</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><main class="page">{BODY}</main></template></div>
<script>
'use strict';
{{
{board_build.joined(files)}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), size = root.getElementById('size');
const set = value => {{ host.toggleAttribute('data-size', value === 'dense'); if (value === 'dense') host.dataset.size = 'dense'; }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
// the page begins with what the hand is, and the person can change it
const first = asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger'); set(first); for (const item of size.children) item.setAttribute('aria-checked', item.value === first);
size.addEventListener('partchange', e => set(e.detail.value));
$core.mount(root);
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "desk.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/desk.html is old: python3 docs/plans/ar-18/build.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
