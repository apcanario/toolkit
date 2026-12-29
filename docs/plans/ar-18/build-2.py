#!/usr/bin/env python3
"""The page of AR-18.2, to press: tools-form.html, an invented invoice program in rcl with a toolbar and a long form, for a finger or dense. One file, no request.

    python3 docs/plans/ar-18/build-2.py            writes
    python3 docs/plans/ar-18/build-2.py --check    exit 1 when the page is not what this script gives

The address picks: tools-form.html?size=dense&mode=dark&dir=rtl. The pictures: node docs/plans/ar-18/pictures-2.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "field", "select", "checkbox", "popover", "menu", "toolbar", "form")
SHEETS = ("components.css", "plain.css", "desk.css")

# value, words, more attributes of the tool, more attributes of its item. None: a line between two groups
TOOLS = [("line", "New line", "", ""), ("grid", "Grid", ' aria-pressed="true"', ' aria-checked="true"'), ("sums", "Sums", ' aria-pressed="false"', ' aria-checked="false"'), None,
         ("undo", "Undo", "", ""), ("redo", "Redo", ' aria-disabled="true"', ' aria-disabled="true"'), None, ("copy", "Make a copy", "", ""), ("mail", "Send", "", ""), ("print", "Print", "", "")]
tools = "".join('<hr data-el="line" class="d-rule">' if t is None else f'<button type="button" data-part="button" data-el="tool" class="d-tool" value="{t[0]}"{t[2]}>{t[1]}</button>' for t in TOOLS)
items = "".join('<hr data-el="line" class="d-line">' if t is None else f'<button type="button" data-el="item" class="d-item" value="{t[0]}"{t[3]}>{t[1]}</button>' for t in TOOLS)

label = lambda name, words, more="": f'<label data-el="label" class="k" for="{name}">{words}{f""" <span data-el="mark" class="d-mark">({more})</span>""" if more else ""}</label>'
error = lambda words: f'<p data-el="error" class="k wrong d-foot" hidden>{words}</p>' if words else ""
hint = lambda words: f'<p data-el="hint" class="k d-hint">{words}</p>' if words else ""


def field(name, words, wrong="", more="", say="", kind="text", wide=False, rule=" required") -> str:
    return (f'<div data-part="field" data-el="field" class="d-field"{" data-wide" if wide else ""}>{label(name, words, more)}<input data-el="input" class="q d-in" id="{name}" name="{name}" type="{kind}"{"" if more else rule} autocomplete="off">{hint(say)}{error(wrong)}</div>')


def group(name, *fields) -> str:
    return f'<fieldset data-el="group" class="d-group"><legend data-el="name" class="d-head">{name}</legend><div data-el="fields" class="d-fields" data-columns="2">{"".join(fields)}</div></fieldset>'


LINES = [("firm", "Name: write the name of the firm"), ("street", "Street: write the street and the number"), ("town", "Town: write the town"), ("mail", "Email: write the whole address, with its @"), ("days", "Days to pay: choose a number"), ("terms", "Terms: say that the firm has them")]
FORM = f"""<form data-part="form" data-el="form" class="d-form" id="customer" aria-labelledby="new">
<div data-el="errors" class="d-errors" hidden><h3 data-el="heading" class="d-stop">Not saved: some answers are missing or wrong</h3>
<ul data-el="list" class="d-list">{"".join(f'<li data-el="line" hidden><a data-el="to" class="d-to" href="#{to}">{words}</a></li>' for to, words in LINES)}</ul></div>
<p data-el="note">Fill in each field that does not say “optional”.</p>
{group("The firm", field("firm", "Name", "Write the name of the firm"), field("tax", "Tax number", more="optional"), field("street", "Street", "Write the street and the number", wide=True), field("code", "Post code", more="optional"), field("town", "Town", "Write the town"))}
{group("Its invoices", field("mail", "Email", "Write the whole address, with its @", say="Each invoice goes there", kind="email"),
       '<div data-part="select" data-el="select" class="d-field">' + label("days", "Days to pay") + '<div class="p-hold d-hold"><select data-el="input" class="q p-in p-pick d-in" id="days" name="days" required><option value="">Choose</option><option>14</option><option>30</option><option>60</option></select><i class="p-open"></i></div>' + error("Choose a number of days") + '</div>')}
<label class="p-row"><input type="checkbox" class="p-mark" id="terms" name="terms" required><span class="p-words">The firm has our terms</span></label>
<div class="ends"><button data-part="button" data-el="send" class="btn pri d-send">Save the customer</button><button data-part="button" class="btn" type="reset">Empty the form</button></div>
</form>"""
BODY = f"""
<header><h1 class="h">Invoice 118</h1>
<div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls"><button type="button" data-el="item" class="btn" value="finger" aria-checked="true">For a finger</button><button type="button" data-el="item" class="btn" value="dense">Dense</button></div></header>
<section id="bar"><div data-part="toolbar" data-el="toolbar" class="d-bar" aria-label="Tools for the invoice">{tools}<button type="button" data-part="button" data-el="more" class="d-tool d-more" popovertarget="rest" data-away>More</button><div data-part="menu" data-el="menu" class="d-box d-menu" id="rest" popover>{items}</div></div></section>
<p role="status" id="said" class="k">Harbour School, 2 December, 1,240.00</p>
<section id="long"><h2 class="d-name" id="new">New customer</h2>{FORM}</section>
"""
OWN = """.page { box-sizing: border-box; min-height: 100vh; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 16px; padding: 20px 24px; background: var(--bg); color: var(--fg); font: var(--w-text) var(--t-text)/1.4 var(--sans); --back: color-mix(in srgb, var(--fg) 34%, var(--bg)); }
header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; } .sizes { display: flex; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
#long { max-width: 860px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; } .ends { display: flex; flex-wrap: wrap; gap: 8px; }
@media (max-width: 600px) { .page { padding: 16px; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "toolbar.css", "form.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "table-by-hand.css").read_text("utf-8"), (HERE / "form-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    files = [UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)]
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-2.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>A toolbar and a long form</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><main class="page">{BODY}</main></template></div>
<script>
'use strict';
{{
{board_build.joined(files)}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), size = root.getElementById('size'), said = root.getElementById('said');
const set = value => {{ host.toggleAttribute('data-size', value === 'dense'); if (value === 'dense') host.dataset.size = 'dense'; }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
const first = asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger'); set(first); for (const item of size.children) item.setAttribute('aria-checked', item.value === first);
size.addEventListener('partchange', e => set(e.detail.value));
root.addEventListener('click', e => {{ const tool = e.target.closest('[data-el="tool"]'); if (tool && tool.getAttribute('aria-disabled') !== 'true') said.textContent = `You took: ${{tool.textContent}}`; }});
root.getElementById('customer').addEventListener('submit', e => {{ e.preventDefault(); said.textContent = `Saved: ${{new FormData(e.target).get('firm')}}`; }});
$core.mount(root);
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "tools-form.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/tools-form.html is old: python3 docs/plans/ar-18/build-2.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
