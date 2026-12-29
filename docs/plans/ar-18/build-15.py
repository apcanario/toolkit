#!/usr/bin/env python3
"""The page of AR-18.15, to press: number-switch.html, a form that sends some boxes, in rcl. One file, no request.

    python3 docs/plans/ar-18/build-15.py            writes
    python3 docs/plans/ar-18/build-15.py --check    exit 1 when the page is not what this script gives

Two numbers with minus and plus, and three switches. Beside the form stands what it would send now, read with FormData as a server gets it. The address picks: number-switch.html?size=dense&mode=dark&dir=rtl&grey=1&old=1 (grey: the page with no colour; old: before this step, with plain numbers and checkboxes). The pictures: node docs/plans/ar-18/pictures-15.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "field", "select", "form", "number-field", "switch-field")
SHEETS = ("components.css", "plain.css", "desk.css")
sizes = "".join(f'<button type="button" data-el="item" class="btn" value="{v}">{w}</button>' for v, w in (("finger", "For a finger"), ("dense", "Dense")))
under = lambda hint, error: (f'<p data-el="hint" class="k d-hint">{hint}</p>' if hint else "") + (f'<p data-el="error" class="k wrong d-foot" hidden>{error}</p>' if error else "")
field = lambda name, label, inside, hint="", error="": f'<div data-part="field" data-el="field" class="d-field"><label data-el="label" class="k" for="{name}">{label}</label>{inside}{under(hint, error)}</div>'
number = lambda name, value, less, more, rest: f'<div data-part="number-field" data-el="number-field" class="d-with"><input data-el="input" class="q p-in d-in" type="number" id="{name}" name="{name}" value="{value}" autocomplete="off" {rest}><button type="button" data-el="less" class="d-pm" tabindex="-1" aria-label="{less}"></button><button type="button" data-el="more" class="d-pm d-up-one" tabindex="-1" aria-label="{more}"></button></div>'
switch = lambda name, words, hint="", error="", rest="": f'<div data-part="switch-field" data-el="switch-field" class="d-field"><label data-el="item" class="d-flip"><span data-el="words">{words}</span><input data-el="input" class="d-roll" type="checkbox" role="switch" id="{name}" name="{name}" value="yes" {rest}></label>{under(hint, error)}</div>'
line = lambda name, words: f'<li data-el="line" hidden><a data-el="to" class="d-to" href="#{name}">{words}</a></li>'
group = lambda name, inside: f'<fieldset data-el="group" class="d-group"><legend data-el="name" class="d-head">{name}</legend><div data-el="fields" data-columns="2" class="d-fields">{inside}</div></fieldset>'
BODY = f"""<main class="page">
<div class="over"><h1 class="h">Send boxes</h1><div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls">{sizes}</div></div>
<div class="two"><form data-part="form" data-el="form" class="d-form" id="order" aria-label="Send boxes">
<div data-el="errors" class="d-errors" hidden><h2 data-el="heading" class="d-stop">Repair this, then send it again</h2><ul data-el="list" class="d-list">{line("boxes", "Boxes: 1 to 12")}{line("load", "Weight: 30 kilograms or less")}{line("home", "Someone must be there to sign")}</ul></div>
{group("What", field("boxes", "Boxes", number("boxes", 3, "One box less", "One box more", 'min="1" max="12" required'), "1 to 12", "Write a whole number, 1 to 12") + field("load", "Weight of one in kilograms", number("load", "2.5", "Half a kilogram less", "Half a kilogram more", 'inputmode="decimal" min="0" max="30" step="0.1" data-by="0.5" required'), "Up to 30", "Write a weight, up to 30") + field("ref", "Your reference", '<input data-el="input" class="q p-in d-in" id="ref" name="ref" value="Mill Bakery" autocomplete="off">'))}
{group("On the day", switch("home", "Someone is at home", "The driver rings one time", "Someone must be there to sign", "required checked") + switch("message", "Send me a message", "One hour before") + switch("insure", "Insure it", "From 5 boxes on", rest="disabled"))}
<div class="ends"><button class="btn pri d-send" data-el="send">Send the boxes</button><button type="reset" class="btn">As it was</button></div></form>
<section class="goes" aria-labelledby="goes"><h2 class="also" id="goes">What is in the form now</h2><dl id="told"></dl><p id="done" role="status"></p></section></div>
</main>"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); } .root[data-grey] { filter: grayscale(1); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 24px; padding: 24px; font: var(--w-text) var(--t-text)/1.4 var(--sans); } .page p { margin: 0; }
.over { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; } .over > .h { flex: 1; } .sizes { display: flex; } .sizes .btn { padding: 0 12px; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.two { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 32px 48px; align-items: start; } .ends { display: flex; flex-wrap: wrap; gap: 8px; } .ends .btn { padding-inline: 16px; }
.also { margin: 0 0 8px; font: 400 17px/1.3 var(--sans); } .goes { padding-top: 10px; border-top: var(--hair) solid var(--line); } .goes dl { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 4px 16px; margin: 0 0 12px; font: 400 14px/1.4 var(--mono); } .goes dt { color: var(--mut); } .goes dd { margin: 0; overflow-wrap: anywhere; } #done { min-height: 1.4em; }
/* before this step: a plain number, and a checkbox */
.root[data-old] .d-pm { display: none; } .root[data-old] .d-field > .p-row { font: var(--w-text) var(--t-text)/1.3 var(--sans); letter-spacing: 0; text-transform: none; }
@media (max-width: 900px) { .two { grid-template-columns: minmax(0, 1fr); } } @media (max-width: 700px) { .page { padding: 16px; } .sizes { flex: 1 1 100%; } .sizes .btn { flex: 1; } }"""
# before this step a setting in a form was a checkbox, and a number a plain field
OLD = re.sub(r'<label data-el="item" class="d-flip"><span data-el="words">(.*?)</span><input data-el="input" class="d-roll"(.*?) role="switch"(.*?)></label>', r'<label data-el="item" class="p-row"><input data-el="input" class="p-mark"\2\3><span data-el="words" class="p-words">\1</span></label>', BODY)


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "form.css", "number-field.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "form-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    files = [UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)]
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-15.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Number, and switch in a form</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><div class="root" id="root">{BODY}</div><template id="old">{OLD}</template></template></div>
<script>
'use strict';
{{
{board_build.joined(files)}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id);
const dense = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); for (const item of $('size').children) item.setAttribute('aria-checked', item.value === value); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
for (const name of ['old', 'grey']) if (asked.has(name)) $('root').setAttribute(`data-${{name}}`, '');
if (asked.has('old')) {{ const was = $('old').content.cloneNode(true); $('root').replaceChildren(was); }}
dense(asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger'));
$('size').addEventListener('partchange', e => dense(e.detail.value));
const form = $('order'), tell = () => {{ $('told').replaceChildren(...[...new FormData(form)].flatMap(([name, value]) => [['dt', name], ['dd', value || '(empty)']].map(([el, text]) => Object.assign(document.createElement(el), {{ textContent: text }})))); $('done').textContent = ''; }};
for (const type of ['input', 'change']) form.addEventListener(type, tell);
form.addEventListener('reset', () => setTimeout(tell));
form.addEventListener('submit', e => {{ e.preventDefault(); $('done').textContent = 'Sent.'; }});
$core.mount(root); tell();
host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "number-switch.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/number-switch.html is old: python3 docs/plans/ar-18/build-15.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
