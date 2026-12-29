#!/usr/bin/env python3
"""The page of AR-18.26, to press: order-count.html, the work of a day that a person puts in order, and under it what the app heard and what was said; over it the counts of an office, in rcl. One file, no request.

    python3 docs/plans/ar-18/build-26.py            writes
    python3 docs/plans/ar-18/build-26.py --check    exit 1 when the page is not what this script gives

The address picks: order-count.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&bad=1 (grey: the page with no colour; old: before this step, a list with two buttons in each row and words with no number; bad: the app cannot save, so a row goes back after a second). The pictures: node docs/plans/ar-18/pictures-26.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "edit-list", "count", "move-by-hand")
SHEETS = ("components.css", "plain.css", "extra.css", "desk.css")
WORK = (("glaze", "Glaze the bowls for the school", "2 h"), ("oven", "Heat the oven", "40 min"), ("boxes", "Fold the boxes", "1 h"), ("van", "Load the van", "20 min"), ("call", "Call the mill about the flour", "10 min"), ("shelf", "Put up the shelf in the shop", "1 h"))
ONE = lambda value, name, time: f'<li data-el="row" class="d-rank" data-value="{value}"><button type="button" data-el="handle" class="d-grip" aria-label="Move {name}"></button><span data-el="name" class="d-task">{name}</span><span data-el="end" class="d-long">{time}</span><button type="button" data-el="up" class="d-nudge" aria-label="{name}: up"></button><button type="button" data-el="down" class="d-nudge d-sinks" aria-label="{name}: down"></button></li>'
SAYS = 'data-taken="{name} is in your hand, place {at} of {total}" data-text="Place {at} of {total}" data-put="{name} is at place {at} of {total} now, it was at {from}" data-back="{name} is back at place {at}"'
NEW = f'<div data-part="move-by-hand" data-el="move-by-hand" class="d-order new" id="order"><ol data-el="list" class="d-ranks" role="list" aria-labelledby="work">{"".join(ONE(*w) for w in WORK)}</ol><p data-el="told" {SAYS}></p></div>'
WAS = lambda value, name, _: f'<div data-el="row" class="x-line" data-value="{value}"><input type="text" data-el="name" class="x-field" autocomplete="off" aria-label="Name" value="{name}"><button type="button" data-el="up" class="x-sq" aria-label="Move {name} up"></button><button type="button" data-el="down" class="x-sq x-down" aria-label="Move {name} down"></button><button type="button" data-el="remove" class="x-sq x-gone" aria-label="Remove {name}"></button></div>'
OLD = f'<div data-part="edit-list" data-el="edit-list" class="x-lines old" aria-labelledby="work">{"".join(WAS(*w) for w in WORK)}</div>'
SVG = {"bell": "M4 14.500h12M5.500 14.500V9a4.500 4.500 0 0 1 9 0v5.500M8.500 17h3", "file": "M5 2.500h7l3 3v12H5zM12 2.500v3h3"}
COUNT = lambda n, seen, words, more="", point=False: f'<span data-part="count" data-el="count" class="d-mote new{" d-point" if point else ""}" data-count="{n}" data-one="{"something new" if point else words.replace("{count}", "1")}" data-text="{words}"{more}>{"" if point else f"""<span data-el="number" aria-hidden="true">{seen}</span>"""}<span data-el="words">{words.replace("{count}", str(n))}</span></span>'
THING = lambda value, inner: f'<li data-el="entry"><button type="button" data-el="thing" class="d-post" value="{value}">{inner}</button></li>'
MARK = lambda sign, name, count: f'<span data-el="mark" class="d-sight"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="{SVG[sign]}"/></svg><span data-el="name">{name}</span> {count}</span>'
THINGS = "".join((
    THING("messages", "Messages " + COUNT(3, 3, "{count} new")),
    THING("orders", "Orders " + COUNT(128, "99+", "{count} new")),
    THING("customers", "Customers " + COUNT(12, 12, "{count} in all", " data-quiet")),
    THING("notices", MARK("bell", "Notices", COUNT(7, 7, "{count} new"))),
    THING("files", MARK("file", "Files", COUNT(1, "", "something new", "", True))),
))
sizes = "".join(f'<button type="button" data-el="item" class="btn" value="{v}">{w}</button>' for v, w in (("finger", "For a finger"), ("dense", "Dense")))
BODY = f"""<main class="page">
<div class="over"><h1 class="h">Workshop</h1><div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls">{sizes}</div></div>
<ul data-el="group" role="list" class="d-posts" id="things" aria-label="Office">{THINGS}</ul>
<section aria-labelledby="work"><h2 class="h" id="work">Work of today</h2>{NEW}{OLD}
<dl class="log new"><dt>Said</dt><dd id="said">-</dd><dt>Heard by the app</dt><dd id="heard">-</dd></dl></section>
</main>"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); } .root[data-grey] { filter: grayscale(1); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 24px; padding: 24px; font: var(--w-text) var(--t-text)/1.4 var(--sans); } .page .h { margin: 0; } .page section { display: grid; gap: 12px; max-width: 640px; } .page h2.h { font: 300 var(--t-head)/1.15 var(--sans); }
.over { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; } .over > .h { flex: 1; } .sizes { display: flex; } .sizes .btn { padding: 0 12px; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.page .d-posts { margin-inline: -12px; } :host([data-size="dense"]) .page .d-posts { margin-inline: -8px; } .root:not([data-old]) .old, .root[data-old] .new { display: none; }
.log { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 4px 16px; margin: 4px 0 0; font: 400 var(--t-mono)/1.4 var(--mono); } .log dt { color: var(--mut); } .log dd { margin: 0; min-height: 2.8em; }
@media (max-width: 700px) { .page { padding: 16px; } .sizes { flex: 1 1 100%; } .sizes .btn { flex: 1; } .log { grid-template-columns: minmax(0, 1fr); } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "count.css", "move-by-hand.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)])
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-26.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Move by hand, and count</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><div class="root" id="root">{BODY}</div></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id);
const dense = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); for (const item of $('size').children) item.setAttribute('aria-checked', item.value === value); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
for (const name of ['grey', 'old']) if (asked.has(name)) $('root').setAttribute(`data-${{name}}`, '');
dense(asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger')); $('size').addEventListener('partchange', e => dense(e.detail.value));
$('things').addEventListener('click', e => {{ const count = e.target.closest('.d-post')?.querySelector('.d-mote:not([data-quiet])'); if (count) count.dataset.count = 0; }});
$('order').addEventListener('partchange', e => {{
  const {{ value, from, to, order }} = e.detail;
  $('heard').textContent = `${{value}} from ${{from}} to ${{to}}: ${{order.join(', ')}}`;
  if (asked.has('bad')) e.detail.until = new Promise((_, no) => setTimeout(no, 1000));
}});
new MutationObserver(() => {{ $('said').textContent = root.querySelector('[data-el="told"]').textContent; }}).observe(root.querySelector('[data-el="told"]'), {{ childList: true, characterData: true, subtree: true }});
$core.mount(root);
host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "order-count.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/order-count.html is old: python3 docs/plans/ar-18/build-26.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
