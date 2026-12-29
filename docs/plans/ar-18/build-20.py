#!/usr/bin/env python3
"""The page of AR-18.20, to press: order-steps.html, one bill with the head of its page, and an order in four steps under it, in rcl. One file, no request.

    python3 docs/plans/ar-18/build-20.py            writes
    python3 docs/plans/ar-18/build-20.py --check    exit 1 when the page is not what this script gives

Beside the form stands what the app heard. The address picks: order-steps.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&step=3 (grey: the page with no colour; old: before this step, with what the library had: the words, the tag of the state and all buttons one after the other, and one long form; step: the form begins there, with answers in the steps before). The pictures: node docs/plans/ar-18/pictures-20.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "field", "select", "form", "breadcrumbs", "page-head", "form-steps")
SHEETS = ("components.css", "plain.css", "extra.css", "desk.css")
SIZE = '<div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls"><button type="button" data-el="item" class="btn" value="finger">For a finger</button><button type="button" data-el="item" class="btn" value="dense">Dense</button></div>'
UP = '<nav data-part="breadcrumbs" data-el="breadcrumbs" class="d-path" aria-label="Breadcrumb"><ol data-el="path" class="d-steps"><li data-el="step" class="d-step"><a data-el="link" class="d-up" href="#customers">Customers</a></li><li data-el="step" class="d-step"><a data-el="link" class="d-up" href="#mill">Mill Bakery</a></li></ol></nav>'
STATE, ABOUT = '<span data-part="state" data-el="state" class="d-state" data-kind="fault">Late</span>', '<p data-el="about" class="d-gloss">1,240 € for 40 loaves of rye, due on 14 December</p>'
ACTS = ("Edit", "Send a reminder", "Make a copy", "Download")
act = lambda word, more="": f'<button type="button" data-part="button" data-el="action" class="btn{more}">{word}</button>'
MAIN = '<button type="button" data-part="button" data-el="main" class="btn pri">Record payment</button>'
HEAD = f"""<header data-part="page-head" data-el="page-head" class="d-masthead">{UP}<div data-el="words" class="d-titled"><h1 data-el="title" class="h d-big" tabindex="-1">Invoice 1042</h1>{STATE}{ABOUT}</div>
<div data-el="actions" class="d-deeds">{MAIN}<div data-el="fold" id="others" class="d-spare">{"".join(act(a, " d-deed") for a in ACTS)}</div><button type="button" data-el="open" class="btn d-others" popovertarget="others" aria-expanded="false" data-away>More</button></div></header>"""
OLD_HEAD = f'<header class="was">{UP}<h1 class="h">Invoice 1042</h1>{STATE}{ABOUT}<div class="all">{MAIN}{"".join(map(act, ACTS))}</div></header>'


def field(name, label, error, more='type="text" required', hint=""):
    return f'<div data-part="field" data-el="field" class="d-field"><label data-el="label" class="k" for="{name}">{label}</label><input data-el="input" class="q d-in" id="{name}" name="{name}" {more} autocomplete="off">{f"<p data-el={chr(34)}hint{chr(34)} class={chr(34)}k d-hint{chr(34)}>{hint}</p>" if hint else ""}<p data-el="error" class="k wrong d-foot" hidden>{error}</p></div>'


two = lambda *fields: f'<div data-el="fields" class="d-fields" data-columns="2">{"".join(fields)}</div>'
STEPS = (  # value, name, fields, and the lines of the list of errors
    ("customer", "Customer", two(field("firm", "Firm", "Write the name of the firm"), field("person", "Person (optional)", "", 'type="text"')), {"firm": "Firm: write its name"}),
    ("delivery", "Delivery", two(field("street", "Street and number", "Write the street and the number"), field("town", "Town", "Write the town"), field("loaves", "Loaves", "Write a number from 1 to 500", 'type="number" min="1" max="500" required', "At most 500 on one day")), {"street": "Street: write it with its number", "town": "Town: write its name", "loaves": "Loaves: write a number from 1 to 500"}),
    ("bill", "Bill", two(field("mail", "Email", "Write the whole address, with its @", 'type="email" required', "The bill goes there")), {"mail": "Email: write the whole address, with its @"}),
    ("read", "Read it over", '<dl class="all-of-it" id="all"></dl>', {}),
)
WORDS = '<span data-el="done" class="d-end-word" hidden>Done</span><span data-el="wrong" class="d-end-word" hidden>To repair</span>'
stair = lambda i, value, name: f'<li data-el="step" class="d-rung" data-is="{"later" if i else "now"}"><button type="button" data-el="go" class="d-tread" value="{value}"{" disabled" if i else " aria-current=" + chr(34) + "step" + chr(34)}><span data-el="name">{name}</span> {WORDS}</button></li>'
ERRORS = lambda head: f'<div data-el="errors" class="d-errors" hidden><h2 data-el="heading" class="d-stop">{head}</h2><ul data-el="list" class="d-list">{"".join(f"<li data-el={chr(34)}line{chr(34)} hidden><a data-el={chr(34)}to{chr(34)} class={chr(34)}d-to{chr(34)} href={chr(34)}#{n}{chr(34)}>{w}</a></li>" for *_, lines in STEPS for n, w in lines.items())}</ul></div>'
FORM = f"""<div data-part="form-steps" data-el="form-steps" class="d-staged" id="staged"><nav data-el="steps" class="d-stair" aria-label="Steps of the order"><button type="button" data-el="open" class="d-stage" popovertarget="stairs" aria-expanded="false" data-away data-text="Step {{at}} of {{of}}: {{name}}">Step 1 of 4: Customer</button><ol data-el="fold" id="stairs" class="d-flight">{"".join(stair(i, v, n) for i, (v, n, *_) in enumerate(STEPS))}</ol></nav>
<form data-part="form" data-el="form" class="d-form" id="order" aria-label="Order it again">{ERRORS("Not yet: this is missing or wrong")}
{"".join(f'<section data-el="page" class="d-part"><h2 data-el="title" class="d-topic" tabindex="-1">{n}</h2>{inner}</section>' for v, n, inner, _ in STEPS)}
<div data-el="foot" class="d-foot-row"><button type="button" data-part="button" data-el="back" class="btn" hidden>Back</button><button data-part="button" data-el="ahead" class="btn pri"><span data-el="onward">Next</span><span data-el="last" hidden>Send the order</span></button></div></form></div>"""
OLD_FORM = f"""<form data-part="form" data-el="form" class="d-form" id="order" aria-label="Order it again">{ERRORS("Not sent: this is missing or wrong")}
{"".join(f'<fieldset data-el="group" class="d-group"><legend data-el="name" class="d-head">{n}</legend>{inner}</fieldset>' for v, n, inner, _ in STEPS[:3])}
<button data-part="button" data-el="send" class="btn pri d-send">Send the order</button></form>"""
frame = lambda head, form: f"""<div class="tools">{SIZE}</div><main class="page">{head}
<div class="two"><section class="again" aria-labelledby="again"><h2 class="also" id="again">Order it again</h2>{form}</section>
<section class="goes" aria-labelledby="goes"><h2 class="also" id="goes">What the app heard</h2><ol id="told"></ol></section></div></main>"""
BODY, OLD = frame(HEAD, FORM), frame(OLD_HEAD, OLD_FORM)
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); } .root[data-grey] { filter: grayscale(1); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 28px; padding: 16px 24px 24px; font: var(--w-text) var(--t-text)/1.4 var(--sans); }
.tools { display: flex; padding: 12px 24px 0; } .sizes { display: flex; } .sizes .btn { padding: 0 12px; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.two { display: grid; grid-template-columns: minmax(0, 1fr) 260px; gap: 32px 48px; align-items: start; } .again { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; } .also { margin: 0; font: 400 17px/1.3 var(--sans); } .goes { padding-top: 10px; border-top: var(--hair) solid var(--line); } .goes ol { display: grid; gap: 4px; min-height: 96px; align-content: start; margin: 8px 0 0; padding: 0; list-style: none; font: 400 14px/1.4 var(--mono); overflow-wrap: anywhere; }
.all-of-it { display: grid; grid-template-columns: minmax(96px, auto) minmax(0, 1fr); gap: 0 24px; margin: 0; } .all-of-it > * { margin: 0; padding: 9px 0; border-top: var(--hair) solid var(--line); overflow-wrap: anywhere; } .all-of-it dt { color: var(--mut); }
.was { display: grid; justify-items: start; gap: 10px; } .was > .d-path { justify-self: stretch; } .all { display: flex; flex-wrap: wrap; gap: 8px; }
@media (max-width: 1000px) { .two { grid-template-columns: minmax(0, 1fr); } } @media (max-width: 700px) { .page { padding: 12px 16px 16px; } .tools { padding: 12px 16px 0; } .sizes { flex: 1; } .sizes .btn { flex: 1; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "form.css", "breadcrumbs.css", "page-head.css", "form-steps.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "form-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)])
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-20.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Head of a page, and a form in steps</title><link rel="icon" href="data:,">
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
const heard = words => {{ $('told').prepend(Object.assign(document.createElement('li'), {{ textContent: words }})); while ($('told').children.length > 6) $('told').lastChild.remove(); }};
const form = $('order'), NAMES = {{ firm: 'Firm', person: 'Person', street: 'Street', town: 'Town', loaves: 'Loaves', mail: 'Email' }}, answers = () => [...new FormData(form)].filter(([, value]) => value);
const readOver = () => $('all')?.replaceChildren(...answers().flatMap(([name, value]) => [['dt', NAMES[name]], ['dd', value]].map(([el, text]) => Object.assign(document.createElement(el), {{ textContent: text }}))));
root.addEventListener('partchange', e => {{
  const d = e.detail;
  if (d.to) {{ heard(`${{d.by}}: ${{d.from}} to ${{d.to}}`); if (d.to === 'read') readOver(); }}
  if (d.wrong?.length) heard(`wrong: ${{d.wrong.map(one => one.name).join(', ')}}`);
}});
root.addEventListener('click', e => {{ const button = e.target.closest('[data-el="main"], [data-el="action"]'); if (button) heard(`action: ${{button.textContent}}`); if (e.target.closest('a[href^="#"]') && !e.defaultPrevented) e.preventDefault(); }});
root.addEventListener('submit', e => {{ e.preventDefault(); heard(`sent: ${{answers().map(([, value]) => value).join(', ')}}`); }});
const begin = Number(asked.get('step') ?? 1);
if (begin > 1) for (const [name, value] of Object.entries({{ firm: 'Mill Bakery', street: 'Quay 7', town: 'Porto', loaves: '40', ...begin > 3 && {{ mail: 'desk@mill.example' }} }})) $(name).value = value;
$core.mount(root);
if (begin > 1 && $('staged')) {{ $form_steps.open($('staged'), ['customer', 'delivery', 'bill', 'read'][begin - 1], {{ focus: false }}); readOver(); }}
host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "order-steps.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/order-steps.html is old: python3 docs/plans/ar-18/build-20.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
