#!/usr/bin/env python3
"""The page of AR-18.21, to press: tree-panes.html, the papers of a baker in a tree, and beside it the one that is chosen, with a bar between the two, in rcl. One file, no request.

    python3 docs/plans/ar-18/build-21.py            writes
    python3 docs/plans/ar-18/build-21.py --check    exit 1 when the page is not what this script gives

Under it stands what the app heard. The branch "2024" comes 0.9 seconds after it is opened. The address picks: tree-panes.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&way=down&at=45&shut=1&pick=quay&wait=9000 (grey: the page with no colour; old: before this step, with what the library had: one disclosure in another, and two columns that nobody can move; way: the panes one over the other; at: where the bar stands; shut: the first pane is closed; pick: what is chosen; wait: the milliseconds until 2024 comes). The pictures: node docs/plans/ar-18/pictures-21.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "disclosure", "tree", "two-panes")
SHEETS = ("components.css", "plain.css", "extra.css", "desk.css")
SIZE = '<div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls"><button type="button" data-el="item" class="btn" value="finger">For a finger</button><button type="button" data-el="item" class="btn" value="dense">Dense</button></div>'
# value, name, what is in it (None: a paper), and is it open?
PAPERS = (
    ("contracts", "Contracts", (("mill", "Mill Bakery", None), ("harbour", "Harbour café", None), ("ended", "Ended", (("quay", "Quay kiosk", None), ("fair", "Christmas fair", None)), False)), True),
    ("invoices", "Invoices", (("y2026", "2026", (("i1042", "1042, December", None), ("i1041", "1041, November", None)), True), ("y2025", "2025", (("i0988", "988, December", None),), False), ("y2024", "2024", (), False)), True),
    ("recipes", "Recipes", (("rye", "Rye, 40 loaves", None),), False),
    ("letter", "Letter to the bank", None),
)


def node(value, name, inside=None, is_open=False):
    more = "" if inside is None else f' aria-expanded="{"true" if is_open else "false"}"'
    waits = '<span data-el="waits" class="d-later" hidden>On its way</span>' if inside == () else ""
    group = "" if inside is None else f'<ul data-el="group" class="d-in-it">{"".join(node(*one) for one in inside)}</ul>'
    return f'<li data-el="node"><div data-el="line" class="d-entry" data-value="{value}"{more}><span data-el="turn" class="d-bend"></span><span data-el="name" class="d-its-name">{name}</span> {waits}</div>{group}</li>'


def was(value, name, inside=None, is_open=False):
    if inside is None:
        return f'<li><button type="button" class="btn old-one" value="{value}">{name}</button></li>'
    return f'<li><details data-part="disclosure"{" open" if is_open else ""}><summary data-el="summary">{name}</summary><ul>{"".join(was(*one) for one in inside)}</ul></details></li>'


PAPER = '<h2 class="h what" id="what"></h2><dl class="facts" id="facts"></dl><p class="tells" id="read"></p>'
BODY = f"""<div class="tools">{SIZE}</div><main class="page"><h1 class="h">Papers</h1>
<div data-part="two-panes" data-el="two-panes" class="d-panes whole" id="panes"><section data-el="first" class="d-pane" id="first" aria-label="Papers" data-least="230"><ul data-part="tree" data-el="tree" class="d-tree" id="tree" aria-label="Papers">{"".join(node(*one) for one in PAPERS)}</ul></section>
<div data-el="bar" class="d-seam" id="bar" aria-valuenow="30" data-text="{{value}} percent" data-shut="Closed"></div>
<section data-el="second" class="d-pane" id="second" aria-labelledby="what" data-least="280">{PAPER}</section></div>
<section class="goes" aria-labelledby="goes"><h2 class="also" id="goes">What the app heard</h2><ol id="told"></ol></section></main>"""
OLD = f"""<div class="tools">{SIZE}</div><main class="page"><h1 class="h">Papers</h1>
<div class="whole fixed"><section aria-label="Papers"><ul class="old">{"".join(was(*one) for one in PAPERS)}</ul></section><section aria-labelledby="what">{PAPER}</section></div>
<section class="goes" aria-labelledby="goes"><h2 class="also" id="goes">What the app heard</h2><ol id="told"></ol></section></main>"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); } .root[data-grey] { filter: grayscale(1); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 20px; padding: 16px 24px 24px; font: var(--w-text) var(--t-text)/1.4 var(--sans); } .page > .h, .what { margin: 0; }
.tools { display: flex; padding: 12px 24px 0; } .sizes { display: flex; } .sizes .btn { padding: 0 12px; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.whole { border-block: var(--hair) solid var(--fg); } .whole.d-panes:not([data-under]) { height: 560px; } .whole:not([data-under]) > .d-pane { padding-block: 16px; } .whole[data-under] { padding-block: 12px 24px; }
.what { font: 300 var(--t-head)/1.15 var(--sans); } .facts { display: grid; grid-template-columns: minmax(96px, auto) minmax(0, 1fr); gap: 0 24px; margin: 16px 0; } .facts > * { margin: 0; padding: 9px 0; border-top: var(--hair) solid var(--line); overflow-wrap: anywhere; } .facts dt { color: var(--mut); } .tells { margin: 0; max-width: 34em; }
.also { margin: 0; font: 400 17px/1.3 var(--sans); } .goes ol { display: grid; gap: 4px; min-height: 72px; align-content: start; margin: 8px 0 0; padding: 0; list-style: none; font: 400 14px/1.4 var(--mono); overflow-wrap: anywhere; }
.fixed { display: grid; grid-template-columns: 30% minmax(0, 1fr); gap: 44px; min-height: 560px; padding-block: 16px; box-sizing: border-box; } .old, .old ul { display: grid; gap: 4px; margin: 0; padding: 0; list-style: none; } .old ul { padding: 4px 0 4px 20px; } .old summary { min-height: var(--hit); align-content: center; cursor: pointer; } .old-one { width: 100%; justify-content: start; text-align: start; }
@media (max-width: 700px) { .page { padding: 12px 16px 16px; } .tools { padding: 12px 16px 0; } .sizes { flex: 1; } .sizes .btn { flex: 1; } .fixed { grid-template-columns: minmax(0, 1fr); gap: 24px; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "tree.css", "two-panes.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)])
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-21.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>A tree, and two panes</title><link rel="icon" href="data:,">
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
const show = (value, name) => {{ $('what').textContent = name; $('facts').replaceChildren(...Object.entries({{ With: 'Mill Bakery, Quay 7', Since: '3 March 2025', Brings: '40 loaves of rye, before seven' }}).flatMap(pair => pair.map((text, i) => Object.assign(document.createElement(i ? 'dd' : 'dt'), {{ textContent: text }})))); $('read').textContent = 'The bread comes to the door at the yard on each day but Sunday. Who wants another number says so on the day before, until noon.'; }};
const tree = $('tree'), panes = $('panes'), later = {{ i0911: '911, December', i0874: '874, June' }};
root.addEventListener('partchange', e => {{
  const {{ value, open, item, by, ends }} = e.detail;
  if (e.target === tree) {{
    heard(open === undefined ? `chosen: ${{value}}` : `${{open ? 'opened' : 'closed'}}: ${{value}}`);
    if (open === undefined) return show(value, item.querySelector('[data-el="name"]').textContent);
    const group = item.nextElementSibling;
    if (value !== 'y2024' || !open || group.children.length || item.ariaBusy === 'true') return;
    item.setAttribute('aria-busy', 'true');
    setTimeout(() => {{ group.innerHTML = Object.entries(later).map(([value, name]) => `<li data-el="node"><div data-el="line" class="d-entry" data-value="${{value}}"><span data-el="turn" class="d-bend"></span><span data-el="name" class="d-its-name">${{name}}</span></div></li>`).join(''); item.removeAttribute('aria-busy'); }}, Number(asked.get('wait') ?? 900));
  }} else if (e.target === panes && ends) heard(open ? `the bar at ${{Math.round(value)}}, by ${{by}}` : `the papers closed, by ${{by}}`);
}});
root.addEventListener('click', e => {{ const one = e.target.closest('.old-one'); if (one) {{ heard(`pressed: ${{one.value}}`); show(one.value, one.textContent); }} }});
const pick = asked.get('pick') ?? 'mill', line = tree?.querySelector(`[data-value="${{pick}}"]`) ?? root.querySelector(`.old-one[value="${{pick}}"]`);
line.setAttribute(tree ? 'aria-selected' : 'aria-current', 'true'); show(pick, (line.querySelector('[data-el="name"]') ?? line).textContent);
if (panes) {{ if (asked.has('way')) panes.dataset.way = asked.get('way'); if (asked.has('at')) $('bar').setAttribute('aria-valuenow', asked.get('at')); panes.toggleAttribute('data-folded', asked.has('shut')); if (asked.get('way') === 'down') {{ $('first').dataset.least = 120; $('second').dataset.least = 120; }} }}
$core.mount(root);
host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "tree-panes.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/tree-panes.html is old: python3 docs/plans/ar-18/build-21.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
