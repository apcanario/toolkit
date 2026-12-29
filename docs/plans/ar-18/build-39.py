#!/usr/bin/env python3
"""The page of AR-18.39, to press: name-foot.html, the day of a bakery: a note in which one names people and orders, and the four places of the app at the foot. Name with @ and foot bar, drawn by the base in four themes. One file, no request.

    python3 docs/plans/ar-18/build-39.py            writes
    python3 docs/plans/ar-18/build-39.py --check    exit 1 when the page is not what this script gives

The address picks: name-foot.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&text=Ask%20%40mi&at=orders (look: rcl, esc, portfolio, grv; old: before this step, a list to pick one name and links at the top; text: what is typed in the note, sign by sign; at: the place that is open). The pictures: node docs/plans/ar-18/pictures-39.mjs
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

LOOKS, PARTS = ("rcl", "esc", "portfolio", "grv"), ("button", "field", "count", "person", "at-name", "foot-bar")
bare = lambda part: (UI / "lib" / "parts" / f"{part}.html").read_text("utf-8").strip()
SWITCH = "".join(f'<button type="button" data-part="button" data-look-to="{n}">{n}</button>' for n in LOOKS)
ORDERS = (("Mill Bakery", "12 rye loaves", "7:10"), ("Harbour School", "40 rolls", "8:00"), ("North Garage", "2 butter cakes", "9:15"), ("West Clinic", "20 oat loaves", "10:30"), ("Old Harbour", "8 spelt rolls", "11:00"), ("Town Hall", "60 rolls", "12:20"))
BODY = f"""<main data-place="page"><div class="over"><p>Mill Bakery</p><div class="looks" role="group" aria-label="Theme">{SWITCH}</div></div>
<p class="old links"><a href="#today">Today</a> <a href="#orders">Orders</a> <a href="#stock">Stock</a> <a href="#shop">Shop</a></p>
<section><h1 id="title">Today</h1><div class="new">{bare("at-name")}</div>
<p class="old"><label>For whom <select><option>Mill Bakery</option></select></label></p><p class="old"><label>Note <textarea rows="3">The oven is ready at six.</textarea></label></p>
<div class="foot"><button type="button" data-part="button" data-kind="main" id="send">Send</button><p id="who" class="new"></p></div></section>
<section><h2>Goes out today</h2><ul class="flat">{"".join(f'<li><span><b>{n}</b><span>{what}</span></span><time>{at}</time></li>' for n, what, at in ORDERS)}</ul></section></main>
<div class="new" id="bar">{bare("foot-bar")}</div>"""
OWN = """/* the page is no tile of the board: it has no corner */
.root > [data-place="page"] { border-radius: 0 !important; }
[data-place="page"] { container-type: normal; overflow: visible; box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: calc(48px - 16px * var(--a-dense)); min-height: 100vh; padding: 32px 32px calc(32px + var(--foot, 0px)); background: var(--a-page); color: var(--a-ink); font: var(--a-weight) var(--a-size)/1.4 var(--a-font); }
.over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; padding-bottom: 16px; border-bottom: var(--a-hair) solid var(--a-ink); } .over p { margin: 0; font: var(--a-weight-head) 21px/1.2 var(--a-font-head); } .looks { display: flex; flex-wrap: wrap; gap: 6px; }
:is(h1, h2) { margin: 0 0 16px; font: var(--a-weight-head) var(--a-size-head)/var(--a-leading-head) var(--a-font-head); font-stretch: var(--a-stretch-head); letter-spacing: var(--a-track-head); text-transform: var(--a-case-head); }
.foot { display: flex; align-items: center; gap: 16px; margin-top: 8px; } .foot p { margin: 0; color: var(--a-quiet); }
.flat { margin: 0; padding: 0; list-style: none; border-top: var(--a-hair) solid var(--a-ink); } .flat li { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: calc(var(--a-hit) + 16px); border-bottom: var(--a-hair) solid var(--a-line); } .flat li > span { display: grid; } .flat b { font-weight: var(--a-weight-control); } .flat li span span, time { color: var(--a-quiet); } time { font: 400 var(--a-size-small)/1.3 var(--a-font-data); }
.links { display: flex; gap: 16px; margin: 0; } .links a { color: inherit; } .old label { display: grid; gap: 4px; } .old :is(select, textarea) { font: inherit; }
.root:not([data-old]) .old, .root[data-old] :is(.new, .looks) { display: none; }
@media (min-width: 1000px) { [data-place="page"] { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 56px; } :is(.over, .links) { grid-column: 1 / -1; } }
@media (max-width: 700px) { [data-place="page"] { padding: 16px 16px calc(24px + var(--foot, 0px)); } }"""


def sheet_of(look: str) -> tuple[str, str]:
    """(the faces, the rest) of a theme: its tokens and the base."""
    home = UI / "fronts" / look
    faces = "".join(re.findall(r"@font-face\s*\{[^}]*\}\s*", (home / "components.css").read_text("utf-8")))
    faces = re.sub(r"url\([\"']?(fonts/[^)\"']+)[\"']?\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((home / m[1]).read_bytes()).decode(), faces)
    read = lambda name: (ROOT / name).read_text("utf-8")
    return faces, (home / "design" / "tokens.css").read_text("utf-8") + board_base.base_of(f"ui/fronts/{look}", sorted(PARTS), read, page=False)


def page() -> str:
    sheets = {n: sheet_of(n) for n in LOOKS}
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "count.css", "at-name.css", "foot-bar.css"))
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in ("hang", "said", "plural", "entry", "pick-list", *PARTS))])
    styles = "".join(f'<style data-look="{n}" media="{"all" if n == "rcl" else "not all"}">{board_build.small(css)}</style>\n' for n, (_, css) in sheets.items())
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-39.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Name with @, and foot bar</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small("".join(f for f, _ in sheets.values()))}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}</style>
{styles}<style>{board_build.small(OWN)}</style><div class="root" id="root" data-cell="page">{BODY}</div></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id), note = $('note'), part = root.querySelector('[data-part="at-name"]'), bar = root.querySelector('[data-part="foot-bar"]');
const look = name => {{ for (const s of root.querySelectorAll('style[data-look]')) s.media = s.dataset.look === name ? 'all' : 'not all'; for (const b of root.querySelectorAll('[data-look-to]')) b.setAttribute('aria-pressed', b.dataset.lookTo === name); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
if ((asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : '')) === 'dense') host.dataset.size = 'dense';
if (asked.has('old')) $('root').setAttribute('data-old', '');
look(asked.get('look') ?? 'rcl'); root.addEventListener('click', e => {{ const to = e.target.closest('[data-look-to]'); if (to) look(to.dataset.lookTo); }});
const open = link => {{ for (const one of bar.querySelectorAll('[aria-current]')) one.removeAttribute('aria-current'); link.setAttribute('aria-current', 'page'); $('title').textContent = link.lastElementChild.textContent; }};
if (asked.has('at')) open(bar.querySelector(`[href="#${{asked.get('at')}}"]`));
bar.addEventListener('click', e => {{ const link = e.target.closest('[data-el="link"]'); if (link) {{ e.preventDefault(); open(link); }} }}); // an invented app: one page, and its name changes
if (asked.has('text')) note.value = note.defaultValue = '';
$core.mount(root);
const who = () => {{ const all = $at_name.namesIn(part).filter(one => one.sign === '@').map(one => one.words); $('who').textContent = all.length ? `Tells ${{all.join(', ')}}` : 'Tells nobody'; }};
part.addEventListener('input', who); who();
$('send').addEventListener('click', () => {{ note.value = ''; $core.sync(part); who(); }});
if (asked.has('text')) {{ note.focus(); for (const sign of asked.get('text')) document.execCommand('insertText', false, sign); }}
setTimeout(() => {{ host.dataset.ready = ''; }}, 100);
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "name-foot.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/name-foot.html is old: python3 docs/plans/ar-18/build-39.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
