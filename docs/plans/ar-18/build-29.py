#!/usr/bin/env python3
"""The page of AR-18.29, to press: notes-grey.html, the orders of a bakery for tomorrow: grey forms until they come, and a note with its own Undo for each that is taken off, in rcl. One file, no request.

    python3 docs/plans/ar-18/build-29.py            writes
    python3 docs/plans/ar-18/build-29.py --check    exit 1 when the page is not what this script gives

The address picks: notes-grey.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&stay=1&fail=1&off=3&all=1 (grey: the page with no colour; old: before this step, a line of words for the wait and one toast; stay: the data does not come; fail: it did not come; off: so many are taken off already; all: all notes are open). The pictures: node docs/plans/ar-18/pictures-29.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "toast", "waiting", "several-notes", "grey-forms")
SHEETS = ("components.css", "plain.css", "extra.css", "desk.css")
CROSS = '<svg class="shut" viewBox="0 0 12 12" aria-hidden="true"><path d="M1 1l10 10M11 1L1 11"/></svg>'
NOTE = f'<li data-el="note" class="d-remark" hidden><span data-el="text" class="d-happened"></span><button type="button" data-el="action" class="d-undo">Undo</button><button type="button" data-el="close" class="d-dismiss" aria-label="Close">{CROSS}</button></li>'
GHOST = '<div data-el="shape" class="d-ghost"><span data-el="block" class="d-slab"></span><span data-el="lines"><span data-el="line" class="d-streak"></span><span data-el="line" class="d-streak"></span></span></div>'
SAID = '<span data-el="start" hidden>The orders are on their way</span><span data-el="done" hidden>6 orders are there</span><span data-el="failed" class="d-bad" hidden>The orders did not come. Load them again</span>'
sizes = "".join(f'<button type="button" data-el="item" class="btn" value="{v}">{w}</button>' for v, w in (("finger", "For a finger"), ("dense", "Dense")))
BODY = f"""<main class="page">
<div class="over"><h1 class="h">Orders for tomorrow</h1><div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls">{sizes}</div></div>
<div class="new d-soon" data-part="grey-forms" data-el="grey-forms" id="orders" data-is="work"><p data-el="said" class="d-tell" role="status">{SAID}</p>
<div data-el="forms" class="d-ghosts" aria-hidden="true">{GHOST * 6}</div><ul data-el="content" role="list" class="rows" aria-label="Orders"></ul></div>
<div class="old"><div data-part="waiting" data-el="waiting" class="d-wait" id="wait" data-after="0"><span data-el="sign" class="d-beat" aria-hidden="true" hidden></span><p data-el="said" class="d-tell" role="status">{SAID}</p></div><ul role="list" class="rows" id="plain" aria-label="Orders"></ul></div>
<div class="under"><p>The van leaves at 6:30.</p><button type="button" data-part="button" data-el="button" class="btn" id="load">Load again</button></div>
</main>
<section data-part="several-notes" data-el="several-notes" id="news" aria-label="Notes"><p data-el="told" role="status"></p><div data-el="box" class="d-notes" popover="manual"><ol data-el="list" role="list">{NOTE}</ol><button type="button" data-el="rest" class="d-older" aria-expanded="false" hidden><span data-el="more" data-text="{{count}} more"></span><span data-el="less" hidden>Show fewer</span></button></div></section>
<div data-part="toast" data-el="toast" id="one" data-time="0"><div data-el="note" class="status" popover="manual"><i class="load"></i><span data-el="text">Off</span><button type="button" data-el="action" class="btn">Undo</button><button type="button" data-el="close" class="icon" aria-label="Close">{CROSS}</button></div></div>"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); } .root[data-grey] { filter: grayscale(1); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 24px; max-width: 1040px; padding: 32px; font: var(--w-text) var(--t-text)/1.4 var(--sans); } .page :is(.h, p) { margin: 0; }
.over, .under { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; } .sizes { display: flex; } .sizes .btn { padding: 0 12px; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.rows { margin: 0; padding: 0; border-top: var(--hair) solid var(--line); list-style: none; } .rows:empty { border: 0; } .row-of { display: flex; align-items: center; } .row-of > i { display: grid; place-items: center; background: var(--fg); color: var(--bg); font: 400 var(--t-mono)/1 var(--mono); } .row-of > span { flex: 1; min-width: 0; } .row-of b, .row-of small { display: block; font: inherit; } .row-of small { color: var(--mut); }
.root:not([data-old]) .old, .root[data-old] .new { display: none; }
@media (max-width: 700px) { .page { padding: 16px; } .sizes { flex: 1 1 100%; } .sizes .btn { flex: 1; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "waiting.css", "several-notes.css", "grey-forms.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8")])
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)])
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-29.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Several notes, and grey forms</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><div class="root" id="root">{BODY}</div></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id), old = asked.has('old');
const dense = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); for (const item of $('size').children) item.setAttribute('aria-checked', item.value === value); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
for (const name of ['grey', 'old']) if (asked.has(name)) $('root').setAttribute(`data-${{name}}`, '');
const ORDERS = [['Mill bakery', '12 loaves'], ['North garage', '4 cakes'], ['Harbour school', '60 rolls'], ['River hotel', '30 loaves'], ['Station kiosk', '25 rolls'], ['Corner shop', '8 cakes']], away = new Set(), part = $(old ? 'wait' : 'orders'), list = old ? $('plain') : part.querySelector('[data-el="content"]');
let last;
function take(name, opener) {{
  const at = [...list.children].findIndex(row => row.contains(opener));
  away.add(name); draw(); (list.children[Math.max(at, 0)] ?? list.lastElementChild)?.querySelector('button').focus({{ preventScroll: true }});
  if (old) {{ last = name; $toast.toast($('one'), `${{name}} is off the list`); }} else $several_notes.note($('news'), `${{name}} is off the list`, {{ value: name }});
}}
function draw() {{
  list.innerHTML = ORDERS.filter(([name]) => !away.has(name)).map(([name, what]) => `<li class="row-of d-ghost"><i class="d-slab">${{name.split(' ').map(w => w[0].toUpperCase()).join('')}}</i><span><b>${{name}}</b><small>${{what}}</small></span><button type="button" class="btn" value="${{name}}" aria-label="Take ${{name}} off">Take off</button></li>`).join('');
}}
list.addEventListener('click', e => {{ const button = e.target.closest('button'); if (button) take(button.value, button); }});
for (const id of ['news', 'one']) $(id).addEventListener('partchange', e => {{ if (e.detail.why === 'action') {{ away.delete(e.detail.value ?? last); draw(); }} }});
const wait = ms => new Promise(done => setTimeout(done, ms));
async function load() {{
  part.dataset.is = 'work';
  if (asked.has('stay')) return;
  await wait(asked.has('off') || asked.has('fail') ? 0 : 2500);
  if (asked.has('fail')) {{ part.dataset.is = 'failed'; return; }}
  draw(); part.dataset.is = 'done';
}}
$('load').addEventListener('click', () => {{ asked.delete('stay'); asked.delete('fail'); asked.delete('off'); list.replaceChildren(); load(); }});
dense(asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger')); $('size').addEventListener('partchange', e => dense(e.detail.value));
$core.mount(root);
load().then(async () => {{
  for (const [name] of ORDERS.slice(0, +asked.get('off') || 0)) take(name);
  if (asked.has('off')) root.activeElement?.blur();
  if (asked.has('all')) $('news').querySelector('[data-el="rest"]').click();
  await wait(0); host.dataset.ready = '';
}});
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "notes-grey.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/notes-grey.html is old: python3 docs/plans/ar-18/build-29.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
