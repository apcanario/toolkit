#!/usr/bin/env python3
"""The page of AR-18.7, to press: dialog-panel.html, an invented list of customers in rcl with a panel beside it, a dialog and a question over it, for a finger or dense. One file, no request.

    python3 docs/plans/ar-18/build-7.py            writes
    python3 docs/plans/ar-18/build-7.py --check    exit 1 when the page is not what this script gives

The address picks: dialog-panel.html?size=dense&mode=dark&dir=rtl&open=panel,change,question. `open`, from the lowest one: panel, change, question, rules, new. The pictures: node docs/plans/ar-18/pictures-7.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "field", "sheet", "dialog", "side-panel")
SHEETS = ("components.css", "plain.css", "desk.css")
NAMES = ("Mill Bakery", "North Garage", "Lake School", "Green Pharmacy", "Harbour Hotel", "Old Print Shop", "River Dairy", "Station Books")
choice = lambda name, label, items: f'<div data-part="choice" data-el="list" class="sizes" id="{name}" aria-label="{label}">{"".join(f"<button type=\"button\" data-el=\"item\" class=\"btn\" value=\"{v}\">{w}</button>" for v, w in items)}</div>'
CROSS = '<button type="button" data-el="close" class="d-x" aria-label="Close"></button>'
field = lambda name, label, value="": f'<div data-part="field" data-el="field" class="d-field"><label data-el="label" class="k" for="{name}">{label}</label><input data-el="input" class="q d-in" id="{name}" type="text" value="{value}" autocomplete="off"></div>'
button = lambda name, words, more="", kind="": f'<button type="button" data-part="button" class="btn{kind}" id="{name}"{more}>{words}</button>'
OUT = lambda words: f'<button type="button" data-part="button" data-el="close" class="btn">{words}</button>'
def box(part, name, heading, body, foot, more="", cross=CROSS):
    return (f'<dialog data-part="{part}" data-el="{part}" class="{"d-ask" if part == "dialog" else "d-beside"}" id="{name}"{more}><div data-el="head" class="d-cap"><h2 data-el="heading" class="h d-title">{heading}</h2>{cross}</div>'
            f'<div data-el="body" class="d-said">{body}</div><div data-el="foot" class="d-ends">{foot}</div></dialog>')


RULES = ("An invoice is paid within 30 days.", "After 30 days we write one time, and after 45 days we ring.", "Bread is ordered before noon of the day before.", "What is ordered later comes a day later.", "A box that comes back in one piece costs nothing.",
         "A box that does not come back costs 4.00.", "Prices change on the first day of a month, and we write two weeks before.", "Who orders each day pays 3 % less.", "Who stops writes to us a month before.", "An order can be changed until noon.", "On a holiday nothing is baked and nothing is brought.", "The van comes to the back door.")
LIST = "".join(f'<button type="button" class="d-row" data-opens="panel" id="row-{i}">{n}</button>' for i, n in enumerate(NAMES))
BODY = f"""<div data-el="frame" class="d-both"><main data-el="page" class="page">
<div class="over"><h1 class="h">Customers</h1>{choice("size", "Size of the controls", (("finger", "For a finger"), ("dense", "Dense")))}</div>
<div class="over"><label class="k find">Find <input class="q d-in" id="find" type="text" autocomplete="off"></label><div class="tools">{button("to-rules", "Rules", ' data-opens="rules"')}{button("to-new", "New customer", ' data-opens="new"', " pri")}</div></div>
<div class="d-rest" id="rows">{LIST}</div><p id="said" role="status"></p></main>
{box("side-panel", "panel", "Mill Bakery", '<p data-el="text" id="about"></p>' + field("note", "Note"), button("to-change", "Change", ' data-opens="change"'), ' data-side="(min-width: 900px)"')}</div>
{box("dialog", "change", "Mill Bakery", '<p data-el="text">The new name is on each invoice from now on.</p>' + field("name", "Name") + field("mail", "Mail"), button("to-question", "Delete", ' data-opens="question"') + button("save", "Save", "", " pri d-full"))}
{box("dialog", "question", "Delete Mill Bakery?", '<p data-el="text"></p>', OUT("Keep it") + button("drop", "Delete it", "", " d-heavy"), ' role="alertdialog" data-wide="small"', "")}
{box("dialog", "rules", "Rules", "".join(f"<p>{r}</p>" for r in RULES), OUT("Done"))}
{box("dialog", "new", "New customer", '<p data-el="text">The number of the customer comes by itself.</p>' + field("new-name", "Name") + field("new-mail", "Mail"), OUT("Cancel") + button("add", "Save", "", " pri d-full"))}"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); }
.root > .d-both { min-height: 100vh; height: auto; } .page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 20px; padding: 24px; font: var(--w-text) var(--t-row)/1.4 var(--sans); } .page p { margin: 0; min-height: 1.4em; }
.over { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end; gap: 12px 24px; } .sizes, .tools { display: flex; } .sizes .btn + .btn, .tools .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); } .find { display: grid; } #rows { border-top: var(--hair) solid var(--fg); }
@media (max-width: 600px) { .page { gap: 16px; padding: 16px; } .page .over > * { flex: 1 1 100%; } .page .btn { flex: 1 1 0; padding-inline: 8px; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "dialog.css", "side-panel.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    files = [UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)]
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-7.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Dialog, and a panel beside the page</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><div class="root">{BODY}</div></template></div>
<script>
'use strict';
{{
{board_build.joined(files)}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id), size = $('size'), said = $('said');
const pick = value => {{ for (const item of size.children) item.setAttribute('aria-checked', item.value === value); }};
const dense = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
const first = asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger'); dense(first); pick(first);
size.addEventListener('partchange', e => dense(e.detail.value));
// the page behind a dialog in a shadow root: the app writes this rule itself
new MutationObserver(() => {{ document.documentElement.style.overflow = root.querySelector('dialog:modal') ? 'hidden' : ''; }}).observe(root, {{ subtree: true, attributeFilter: ['open'] }});
const notes = new Map(); let row = null;
const head = id => $(id).querySelector('[data-el="heading"]'), about = el => [el.textContent, `A customer since ${{2015 + el.textContent.length % 9}}. ${{el.textContent.length * 4 - 3}} invoices, 2 not paid.`];
root.addEventListener('partchange', e => {{
  if (!e.detail.open) return;
  const {{ item }} = e.detail;
  if (e.target.id === 'panel') {{ if (row) notes.set(row.id, $('note').value); row = item; [head('panel').textContent, $('about').textContent] = about(row); $('note').value = notes.get(row.id) ?? ''; }}
  if (e.target.id === 'change') {{ head('change').textContent = $('name').value = row.textContent; $('mail').value = `office@${{row.textContent.toLowerCase().replaceAll(' ', '-')}}.example`; }}
  if (e.target.id === 'question') {{ head('question').textContent = `Delete ${{row.textContent}}?`; $('question').querySelector('p').textContent = `Its ${{row.textContent.length * 4 - 3}} invoices go away too, and nobody can bring them back.`; }}
}});
const list = $('rows');
$('save').addEventListener('click', () => {{ row.textContent = $('name').value.trim() || row.textContent; head('panel').textContent = row.textContent; said.textContent = 'It is saved.'; $('change').close(); }});
$('drop').addEventListener('click', () => {{ const next = row.nextElementSibling ?? row.previousElementSibling, name = row.textContent; $('question').close(); $('change').close(); $('panel').close(); row.remove(); row = null; next?.focus(); said.textContent = `${{name}} is deleted.`; }});
$('add').addEventListener('click', () => {{ const name = $('new-name').value.trim(); if (!name) return $('new-name').focus(); const one = list.firstElementChild.cloneNode(); one.id = `row-new-${{list.children.length}}`; one.textContent = name; list.prepend(one); $('new').close(); said.textContent = `${{name}} is there.`; }});
$('find').addEventListener('input', () => {{ for (const one of list.children) one.hidden = !one.textContent.toLowerCase().includes($('find').value.trim().toLowerCase()); }});
$core.mount(root);
for (const name of asked.get('open')?.split(',') ?? []) (name === 'panel' ? $('row-0') : $(`to-${{name}}`)).click();
host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "dialog-panel.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/dialog-panel.html is old: python3 docs/plans/ar-18/build-7.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
