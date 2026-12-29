#!/usr/bin/env python3
"""The page of AR-23.6, to press: undo.html, a small tool in which one puts a room in order, with undo over it: things come in, move, go away and get a name. Under it a second tool whose steps take time, or fail. Drawn by the base in four themes. One file, no request.

    python3 docs/plans/ar-23/build-6.py            writes
    python3 docs/plans/ar-23/build-6.py --check    exit 1 when the page is not what this script gives

The address picks: undo.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&long=1&wait=900 (look: rcl, esc, portfolio, grv; old: before this step, the tool with no way back; long: words that are longer by 40 percent; wait: ms that a step of the second tool takes). The pictures: node docs/plans/ar-23/pictures-6.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI = ROOT / "ui"
sys.path.insert(0, str(UI / "gallery"))
import board_base  # noqa: E402
import board_build  # noqa: E402

LOOKS, PARTS = ("rcl", "esc", "portfolio", "grv"), ("button", "field", "undo")
bare = lambda part: (UI / "lib" / "parts" / f"{part}.html").read_text("utf-8").strip()
SWITCH = "".join(f'<button type="button" data-part="button" data-look-to="{n}">{n}</button>' for n in LOOKS)
UNDO = lambda name, more: bare("undo").replace('data-el="undo"', f'data-el="undo" id="{name}" {more}', 1)
BODY = f"""<main data-place="page"><div class="over"><h1>The room</h1><div class="looks" role="group" aria-label="Theme">{SWITCH}</div></div>
<section class="tool" aria-label="The plan of the room">{UNDO("steps", 'data-most="50"')}
<div class="two"><div class="floor" id="floor" role="group" aria-label="The floor"></div>
<div class="side"><div class="set"><h2>Put in</h2><div class="row"><button type="button" data-part="button" data-put="Table">A table</button><button type="button" data-part="button" data-put="Chair">A chair</button><button type="button" data-part="button" data-put="Lamp">A lamp</button></div></div>
<div class="set"><h2>The one that is picked</h2><div class="row"><button type="button" data-part="button" data-go="-1,0">Left</button><button type="button" data-part="button" data-go="1,0">Right</button><button type="button" data-part="button" data-go="0,-1">Up</button><button type="button" data-part="button" data-go="0,1">Down</button><button type="button" data-part="button" id="away">Take it away</button></div></div>
<div data-part="field" data-el="field"><label data-el="label">Name of the room</label><input data-el="input" id="name" value="Kitchen" autocomplete="off"><p data-el="hint">In here Ctrl Z takes back the letters</p></div></div></div></section>
<section class="tool" id="late" aria-label="Steps that take time"><h2>Steps that take time</h2>{UNDO("slow", 'data-of="late"').replace('aria-label="Steps"', 'aria-label="Steps of the shelf"')}
<div class="row"><button type="button" data-part="button" id="book">Order a shelf</button><button type="button" data-part="button" id="stuck">Order one that cannot go back</button></div></section></main>"""
OWN = """/* the page is no tile of the board: it has no corner */
.root > [data-place="page"] { border-radius: 0 !important; }
[data-place="page"] { container-type: normal; overflow: visible; box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 32px; min-height: 100vh; padding: 32px; background: var(--a-page); color: var(--a-ink); font: var(--a-weight) var(--a-size)/1.4 var(--a-font); }
.over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; padding-bottom: 16px; border-bottom: var(--a-hair) solid var(--a-ink); } h1 { margin: 0; font: var(--a-weight-head) var(--a-size-head)/1.2 var(--a-font-head); font-stretch: var(--a-stretch-head); text-transform: var(--a-case-head); } .looks, .row { display: flex; flex-wrap: wrap; gap: 6px; }
h2 { margin: 0 0 8px; font: var(--a-weight-head) var(--a-size-title)/1.25 var(--a-font-head); font-stretch: var(--a-stretch-head); text-transform: var(--a-case-head); } .tool { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; } .tool > h2 { margin: 0; } #late { padding-top: 24px; border-top: var(--a-hair) solid var(--a-line); }
.two { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); gap: 24px; align-items: start; } .side { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; }
/* the plan: a grid of lines, and each thing fills a square of it */
.floor { --step: calc(100% / 6); position: relative; aspect-ratio: 6 / 4; border: var(--a-hair) solid var(--a-ink); background: repeating-linear-gradient(to right, transparent 0 calc(100% / 6 - 1px), var(--a-line) 0 calc(100% / 6)), repeating-linear-gradient(to bottom, transparent 0 calc(100% / 4 - 1px), var(--a-line) 0 calc(100% / 4)), var(--a-over); direction: ltr; }
.floor > button { position: absolute; left: calc(var(--x) * 100% / 6); top: calc(var(--y) * 100% / 4); width: calc(100% / 6); height: 25%; margin: 0; padding: 0; border: var(--a-hair) solid var(--a-ink); border-radius: 0; background: var(--a-over); color: var(--a-ink); font: 400 var(--a-size-small)/1.2 var(--a-font-data); cursor: pointer; } .floor > button[aria-pressed="true"] { background: var(--a-full); color: var(--a-on-full); } .floor > button:focus-visible { outline: 2px solid var(--a-focus); outline-offset: 2px; z-index: 1; }
.root[data-old] [data-part="undo"], .root[data-old] :is(.looks, #late) { display: none; }
@media (max-width: 700px) { [data-place="page"] { padding: 16px; gap: 24px; } .two { grid-template-columns: minmax(0, 1fr); } }"""
APP = """
const { did } = $undo, name = $('name'), floor = $('floor'), steps = $('steps'), slow = $('slow'), LONG = { 'Undo': 'Take it back', 'Redo': 'Do it again', 'Undone': 'It was taken back', 'Redone': 'It was done again' };
if (asked.has('long')) for (const one of root.querySelectorAll('[data-part="undo"]')) { for (const b of one.querySelectorAll('button')) b.textContent = LONG[b.textContent]; for (const k of ['undone', 'redone']) one.lastElementChild.dataset[k] = one.lastElementChild.dataset[k].replace(/^\\w+/, w => LONG[w]); }
let picked = null;
const pick = one => { picked?.setAttribute('aria-pressed', false); picked = one; one?.setAttribute('aria-pressed', true); };
const at = one => [+one.style.getPropertyValue('--x'), +one.style.getPropertyValue('--y')], put = (one, [x, y]) => { one.style.setProperty('--x', x); one.style.setProperty('--y', y); };
const taken = (x, y) => [...floor.children].some(one => { const [a, b] = at(one); return a === x && b === y; }), word = one => 'the ' + one.textContent.toLowerCase();
const comes = one => { floor.append(one); pick(one); }, goes = one => { one.remove(); if (picked === one) pick(floor.lastElementChild); };
const make = (what, x, y) => { const one = document.createElement('button'); one.type = 'button'; one.textContent = what; put(one, [x, y]); one.addEventListener('click', () => pick(one)); comes(one); return one; };
make('Table', 2, 1); make('Chair', 1, 1);
for (const b of root.querySelectorAll('[data-put]')) b.addEventListener('click', () => { for (let i = 0; i < 24; i++) if (!taken(i % 6, Math.floor(i / 6))) { const one = make(b.dataset.put, i % 6, Math.floor(i / 6)); return did(steps, { words: 'Put in ' + word(one), back: () => goes(one), forward: () => comes(one) }); } });
const move = (one, x, y) => { const was = at(one), to = [was[0] + x, was[1] + y]; if (to[0] < 0 || to[0] > 5 || to[1] < 0 || to[1] > 3 || taken(...to)) return; put(one, to); did(steps, { words: 'Move ' + word(one), back: () => { put(one, was); pick(one); }, forward: () => { put(one, to); pick(one); } }); };
for (const b of root.querySelectorAll('[data-go]')) b.addEventListener('click', () => { if (picked) move(picked, ...b.dataset.go.split(',').map(Number)); });
floor.addEventListener('keydown', e => { const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (way && e.target !== floor) { e.preventDefault(); pick(e.target); move(e.target, ...way); } });
$('away').addEventListener('click', () => { const one = picked; if (!one) return; goes(one); did(steps, { words: 'Take ' + word(one) + ' away', back: () => comes(one), forward: () => goes(one) }); });
let old = name.value;
name.addEventListener('change', () => { const from = old, to = name.value, set = value => { name.value = old = value; }; old = to; did(steps, { words: 'Call the room ' + to, back: () => set(from), forward: () => set(to) }); });
const later = good => () => new Promise(done => setTimeout(done, Number(asked.get('wait') ?? 900), good));
$('book').addEventListener('click', () => did(slow, { words: 'Order a shelf', back: later(true), forward: later(true) })); $('stuck').addEventListener('click', () => did(slow, { words: 'Order one that cannot go back', back: later(false), forward: later(true) }));
"""


def sheet_of(look: str) -> tuple[str, str]:
    """(the faces, the rest) of a theme: its tokens and the base."""
    home = UI / "fronts" / look
    faces = "".join(re.findall(r"@font-face\s*\{[^}]*\}\s*", (home / "components.css").read_text("utf-8")))
    faces = re.sub(r"url\([\"']?(fonts/[^)\"']+)[\"']?\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((home / m[1]).read_bytes()).decode(), faces)
    read = lambda name: (ROOT / name).read_text("utf-8")
    return faces, (home / "design" / "tokens.css").read_text("utf-8") + board_base.base_of(f"ui/fronts/{look}", sorted(PARTS), read, page=False)


def page() -> str:
    sheets = {n: sheet_of(n) for n in LOOKS}
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "undo.css"))
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)])
    styles = "".join(f'<style data-look="{n}" media="{"all" if n == "rcl" else "not all"}">{board_build.small(css)}</style>\n' for n, (_, css) in sheets.items())
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-23/build-6.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Undo</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small("".join(f for f, _ in sheets.values()))}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}</style>
{styles}<style>{board_build.small(OWN)}</style><div class="root" id="root" data-cell="page">{BODY}</div></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id);
const look = name => {{ for (const s of root.querySelectorAll('style[data-look]')) s.media = s.dataset.look === name ? 'all' : 'not all'; for (const b of root.querySelectorAll('[data-look-to]')) b.setAttribute('aria-pressed', b.dataset.lookTo === name); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
if ((asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : '')) === 'dense') host.dataset.size = 'dense';
if (asked.has('old')) $('root').setAttribute('data-old', '');
look(asked.get('look') ?? 'rcl'); root.addEventListener('click', e => {{ const to = e.target.closest('[data-look-to]'); if (to) look(to.dataset.lookTo); }});
$core.mount(root);{APP}host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "undo.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-23/undo.html is old: python3 docs/plans/ar-23/build-6.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
