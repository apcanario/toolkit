#!/usr/bin/env python3
"""The page of AR-18.38, to press: paint-stars.html, the page of a bakery: its colour, and what people say of its bread. Any colour and stars, drawn by the base in four themes. One file, no request.

    python3 docs/plans/ar-18/build-38.py            writes
    python3 docs/plans/ar-18/build-38.py --check    exit 1 when the page is not what this script gives

The address picks: paint-stars.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&open=1&paint=teal&stars=0 (look: rcl, esc, portfolio, grv; old: before this step, a native field and a list of numbers; open: the box of the colour; paint: what stands in the field, and one leaves it; stars: 0 to 5). The pictures: node docs/plans/ar-18/pictures-38.mjs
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

LOOKS, PARTS = ("rcl", "esc", "portfolio", "grv"), ("button", "field", "any-colour", "stars")
bare = lambda part: (UI / "lib" / "parts" / f"{part}.html").read_text("utf-8").strip()
GIVE, SHOWN, SMALL = re.fullmatch(r"(<fieldset.*</fieldset>)\n(<div.*</div>)\n(<div.*</div>)", bare("stars"), re.S).groups()
BREADS = (("Spelt rolls", "4.8"), ("Oat bread", "3.5"), ("Butter cake", "2.1"))
small = lambda at: SMALL.replace("4.3", at)
SWITCH = "".join(f'<button type="button" data-part="button" data-look-to="{n}">{n}</button>' for n in LOOKS)
BODY = f"""<main data-place="page"><div class="over"><p>Mill Bakery</p><div class="looks" role="group" aria-label="Theme">{SWITCH}</div></div>
<section><h2>Your page</h2><div class="pair"><div class="new">{bare("any-colour")}</div><p class="old"><label>Colour of the shop <input type="color" value="#2f6f8f"></label></p>
<div class="front" id="front"><i></i><b>Mill Bakery</b><span>Open from six</span></div></div></section>
<section><h2>Rye bread</h2><div class="new">{SHOWN}{GIVE}</div><div class="old"><p>4.3 of 5, 128 opinions</p><p><label>How was the rye bread? <select><option>4</option></select></label></p></div>
<ul class="flat">{"".join(f'<li><b>{n}</b><span class="new">{small(at)}</span><span class="old">{at} of 5</span></li>' for n, at in BREADS)}</ul></section></main>"""
OWN = """[data-place="page"] { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: calc(48px - 16px * var(--a-dense)); min-height: 100vh; padding: 32px; background: var(--a-page); color: var(--a-ink); font: var(--a-weight) var(--a-size)/1.4 var(--a-font); }
.over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; padding-bottom: 16px; border-bottom: var(--a-hair) solid var(--a-ink); } .over p { margin: 0; font: var(--a-weight-head) 21px/1.2 var(--a-font-head); } .looks { display: flex; flex-wrap: wrap; gap: 6px; }
h2 { margin: 0 0 16px; font: var(--a-weight-head) var(--a-size-head)/var(--a-leading-head) var(--a-font-head); font-stretch: var(--a-stretch-head); letter-spacing: var(--a-track-head); text-transform: var(--a-case-head); }
.pair { display: grid; gap: 24px; } .front { display: grid; gap: 4px; padding-bottom: 12px; border: var(--a-hair) solid var(--a-ink); } .front i { height: 120px; margin-bottom: 8px; background: #2f6f8f; forced-color-adjust: none; } .front :is(b, span) { padding: 0 12px; } .front b { font: var(--a-weight-head) 21px/1.2 var(--a-font-head); } .front span { color: var(--a-quiet); }
.new > [data-part="stars"] + [data-part="stars"] { margin-top: calc(16px - 6px * var(--a-dense)); max-width: 360px; }
.flat { margin: 24px 0 0; padding: 0; list-style: none; border-top: var(--a-hair) solid var(--a-ink); } .flat li { display: flex; align-items: center; justify-content: space-between; min-height: var(--a-hit); border-bottom: var(--a-hair) solid var(--a-line); } .flat b { font-weight: var(--a-weight); } p { margin: 0 0 12px; }
.root:not([data-old]) .old, .root[data-old] :is(.new, .looks) { display: none; }
@media (min-width: 1000px) { [data-place="page"] { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 56px; } .over { grid-column: 1 / -1; } .pair { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } }
@media (max-width: 700px) { [data-place="page"] { padding: 16px; } }"""


def sheet_of(look: str) -> tuple[str, str]:
    """(the faces, the rest) of a theme: its tokens and the base."""
    home = UI / "fronts" / look
    faces = "".join(re.findall(r"@font-face\s*\{[^}]*\}\s*", (home / "components.css").read_text("utf-8")))
    faces = re.sub(r"url\([\"']?(fonts/[^)\"']+)[\"']?\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((home / m[1]).read_bytes()).decode(), faces)
    read = lambda name: (ROOT / name).read_text("utf-8")
    return faces, (home / "design" / "tokens.css").read_text("utf-8") + board_base.base_of(f"ui/fronts/{look}", sorted(PARTS), read, page=False)


def page() -> str:
    sheets = {n: sheet_of(n) for n in LOOKS}
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "any-colour.css", "stars.css"))
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in ("hang", "said", "entry", "strokes", *PARTS))])
    styles = "".join(f'<style data-look="{n}" media="{"all" if n == "rcl" else "not all"}">{board_build.small(css)}</style>\n' for n, (_, css) in sheets.items())
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-38.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Any colour, and stars</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small("".join(f for f, _ in sheets.values()))}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}</style>
{styles}<style>{board_build.small(OWN)}</style><div class="root" id="root" data-cell="page">{BODY}</div></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id), paint = $('paint'), breads = [...root.querySelectorAll('[name="rye"]')];
const look = name => {{ for (const s of root.querySelectorAll('style[data-look]')) s.media = s.dataset.look === name ? 'all' : 'not all'; for (const b of root.querySelectorAll('[data-look-to]')) b.setAttribute('aria-pressed', b.dataset.lookTo === name); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
if ((asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : '')) === 'dense') host.dataset.size = 'dense';
if (asked.has('old')) $('root').setAttribute('data-old', '');
look(asked.get('look') ?? 'rcl'); root.addEventListener('click', e => {{ const to = e.target.closest('[data-look-to]'); if (to) look(to.dataset.lookTo); }});
if (asked.has('stars')) for (const one of breads) one.checked = one.value === asked.get('stars');
$core.mount(root);
const front = () => {{ const now = $any_colour.read(paint.value); if (now) $('front').firstElementChild.style.background = now; }};
paint.addEventListener('input', front);
for (const link of root.querySelectorAll('[data-el="votes"]')) link.addEventListener('click', e => e.preventDefault()); // an invented shop: they lead nowhere
if (asked.has('paint')) {{ paint.value = asked.get('paint'); for (const type of ['input', 'change']) paint.dispatchEvent(new Event(type, {{ bubbles: true }})); }}
if (asked.has('open')) root.querySelector('[popovertarget="paint-box"]').click();
setTimeout(() => {{ host.dataset.ready = ''; }}, 100);
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "paint-stars.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/paint-stars.html is old: python3 docs/plans/ar-18/build-38.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
