#!/usr/bin/env python3
"""The page of AR-18.35, to press: talk-pictures.html, one order of a bakery with its pictures and what was said about it. Comments and a large picture, drawn by the base in four themes. One file, no request.

    python3 docs/plans/ar-18/build-35.py            writes
    python3 docs/plans/ar-18/build-35.py --check    exit 1 when the page is not what this script gives

The address picks: talk-pictures.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&talk=none&write=fault&file=fault (look: rcl, esc, portfolio, grv; old: before this step, a list of words and links to the files; talk: none, nobody has said anything; write, file: fault, it does not come, or wait, it never ends). The pictures: node docs/plans/ar-18/pictures-35.mjs
"""
import base64
import re
import sys
from pathlib import Path
from urllib.parse import quote

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI = ROOT / "ui"
sys.path.insert(0, str(UI / "gallery"))
import board_base  # noqa: E402
import board_build  # noqa: E402

LOOKS, PARTS = ("rcl", "esc", "portfolio", "grv"), ("button", "person", "comments", "large-picture")
bare = lambda part: (UI / "lib" / "parts" / f"{part}.html").read_text("utf-8").strip()
words = lambda x, y, size, text, more="": f"<text x='{x}' y='{y}' font-size='{size}' {more}>{text}</text>"
svg = lambda w, h, inner: f"<svg xmlns='http://www.w3.org/2000/svg' width='{w}' height='{h}' viewBox='0 0 {w} {h}' font-family='Arial, sans-serif' fill='#16161a'>{inner}</svg>"
LINES = ("Rye, 1 kg|24", "Spelt, 750 g|12", "Rolls with seeds|80", "Butter, 250 g|10")
note = lambda x, y: "".join(words(x, y + i * 46, 24, a) + words(x + 480, y + i * 46, 24, b, "text-anchor='end'") for i, (a, b) in enumerate(line.split("|") for line in LINES))
YARD = svg(1600, 1200, "<path fill='#e9e6dc' d='M0 0h1600v1200H0z'/><path fill='#c9c4b4' d='M0 860h1600v340H0z'/><path fill='#fff' stroke='#16161a' stroke-width='6' d='M160 160h820v560H160z'/><path fill='#fff' stroke='#16161a' stroke-width='6' d='M980 360h380v360H980z'/><path stroke='#16161a' stroke-width='6' d='M560 160v300M560 580v140' fill='none'/><path fill='#d8433f' d='M1100 714h120v14h-120z'/><path fill='#7a8a6a' d='M260 940h300v130H260z'/><path fill='#16161a' d='M1180 760v90l-22-22-10 10 40 40 40-40-10-10-22 22v-90z'/>" + words(220, 230, 34, "Ovens") + words(620, 230, 34, "Counter") + words(1020, 430, 34, "Store") + words(300, 1016, 30, "Van", "fill='#fff'") + words(1060, 694, 17, "Back door, code at the bell") + words(1240, 834, 17, "From five on") + words(60, 1150, 17, "Yard of the bakery, seen from above. One step is one metre."))
LABEL = svg(900, 1200, "<path fill='#b98a55' d='M0 0h900v1200H0z'/><path fill='#a2773f' d='M0 0h900v90H0zM0 1110h900v90H0z'/><path fill='#fff' d='M150 210h600v780H150z'/><path fill='#16161a' d='M150 210h600v110H150z'/>" + words(190, 284, 46, "Order 1042", "fill='#fff'") + words(190, 400, 34, "Mill Bakery") + words(190, 440, 20, "Back door, before six") + note(210, 540) + "<path stroke='#16161a' stroke-width='2' d='M190 740h520'/>" + words(190, 790, 15, "Packed at 04:10. Keep the rye dry, it is cut on the day after.") + "".join(f"<path d='M{190 + i * 13} 840h{3 + i * 7 % 8}v90h-{3 + i * 7 % 8}z'/>" for i in range(39)))
LOAVES = svg(1600, 1200, "<path fill='#2c2620' d='M0 0h1600v1200H0z'/>" + "".join(f"<path fill='{c}' d='M{x} {y}a170 110 0 0 1 340 0v60a170 110 0 0 1-340 0z'/><path stroke='#2c2620' stroke-width='12' fill='none' d='M{x + 90} {y - 40}l40 120M{x + 170} {y - 50}l40 120'/>" for y, row in ((330, "#c98f4e #b97b3b #d3a05f"), (640, "#b97b3b #d3a05f #a86a2f"), (950, "#d3a05f #a86a2f #c98f4e")) for x, c in zip((170, 630, 1090), row.split())))
SIDEWAYS = svg(1200, 900, "<path fill='#8b8f94' d='M0 0h1200v900H0z'/><path fill='#fbf8ee' d='M130 90h940v720H130z'/><g transform='translate(200 760) rotate(-90)'>" + words(0, 0, 40, "Taken by the driver") + words(0, 60, 22, "24 December, 05:20") + note(0, 150) + "<path stroke='#16161a' stroke-width='2' d='M0 360h560'/>" + words(0, 410, 22, "One bag of rolls is missing. The rest on Monday.") + "<path fill='none' stroke='#2a4f9c' stroke-width='6' stroke-linecap='round' d='M10 560c40-90 70-90 60-20s60 20 80-20 30-20 40 20 70 10 100-30'/></g>")
PICTURES = (("yard", "The way to the back door", YARD, 1600, 1200), ("label", "The label on the crate", LABEL, 900, 1200), ("rolls", "The loaves before they were packed", LOAVES, 1600, 1200), ("note", "The note of the driver, scanned on its side", SIDEWAYS, 1200, 900))
file = lambda text: "data:image/svg+xml," + quote(text, safe=" ='/:;,()#").replace("#", "%23").replace('"', "%22")
SMALL = "".join(f'<li><a data-el="enlarge" id="{n}" href="{file(text)}"><img src="{file(text)}" alt="{alt}" width="{w}" height="{h}"></a></li>' for n, alt, text, w, h in PICTURES)
LARGE = re.sub(r'(<ul data-el="pictures"[^>]*>).*?</ul>', lambda m: m[1].replace("The tent, pictures", "Pictures of this order") + SMALL + "</ul>", bare("large-picture"), flags=re.S).replace('data-el="large-picture"', 'data-el="large-picture" id="pictures"')
TALK = bare("comments").replace('data-el="comments"', 'data-el="comments" id="talk"', 1)
SAID = (("Mill Bakery", "24 December, 10:12", "Can the rye come before six? The oven is full from seven on."), ("Pedro", "24 December, 10:40", "Yes. It leaves here at five."), ("Night Shift", "24 December, 21:05", "The back door is the one that opens at that hour."))
SWITCH = "".join(f'<button type="button" data-part="button" data-look-to="{n}">{n}</button>' for n in LOOKS)
BODY = f"""<main data-place="page"><div class="over"><p>Order 1042</p><div class="looks" role="group" aria-label="Theme">{SWITCH}</div></div>
<section><h2>Pictures</h2><div class="new">{LARGE}</div><ul class="old flat">{"".join(f'<li><a href="{file(t)}">{alt}</a></li>' for _, alt, t, _, _ in PICTURES)}</ul></section>
<section><div class="new">{TALK}</div><div class="old"><h2>Comments</h2><ul class="flat">{"".join(f"<li><b>{who}</b> <span>{when}</span><p>{text}</p></li>" for who, when, text in SAID)}</ul></div></section></main>"""
OWN = """[data-place="page"] { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: calc(48px - 16px * var(--a-dense)); min-height: 100vh; padding: 32px; background: var(--a-page); color: var(--a-ink); font: var(--a-weight) var(--a-size)/1.4 var(--a-font); }
.over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; padding-bottom: 16px; border-bottom: var(--a-hair) solid var(--a-ink); } .over p { margin: 0; font: var(--a-weight-head) 21px/1.2 var(--a-font-head); } .looks { display: flex; flex-wrap: wrap; gap: 6px; }
h2:not([data-el]) { margin: 0 0 12px; font: var(--a-weight-head) var(--a-size-head)/var(--a-leading-head) var(--a-font-head); font-stretch: var(--a-stretch-head); letter-spacing: var(--a-track-head); text-transform: var(--a-case-head); }
.flat { margin: 0; padding: 0; list-style: none; border-top: var(--a-hair) solid var(--a-ink); } .flat li { padding: 12px 0; border-bottom: var(--a-hair) solid var(--a-line); } .flat p { margin: 4px 0 0; } .flat a { color: inherit; } .flat span { color: var(--a-quiet); font: 400 var(--a-size-small)/1.3 var(--a-font-data); }
.root:not([data-old]) .old, .root[data-old] :is(.new, .looks) { display: none; }
@media (min-width: 1000px) { [data-place="page"] { grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); column-gap: 56px; } .over { grid-column: 1 / -1; } }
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
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "person.css", "comments.css", "large-picture.css"))
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in ("sheet", *PARTS))])
    styles = "".join(f'<style data-look="{n}" media="{"all" if n == "rcl" else "not all"}">{board_build.small(css)}</style>\n' for n, (_, css) in sheets.items())
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-35.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Comments, and a large picture</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small("".join(f for f, _ in sheets.values()))}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}</style>
{styles}<style>{board_build.small(OWN)}</style><div class="root" id="root" data-cell="page">{BODY}</div></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id), talk = $('talk');
const look = name => {{ for (const s of root.querySelectorAll('style[data-look]')) s.media = s.dataset.look === name ? 'all' : 'not all'; for (const b of root.querySelectorAll('[data-look-to]')) b.setAttribute('aria-pressed', b.dataset.lookTo === name); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
if ((asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : '')) === 'dense') host.dataset.size = 'dense';
if (asked.has('old')) $('root').setAttribute('data-old', '');
if (asked.get('talk') === 'none') talk.querySelector('[data-el="list"]').replaceChildren();
if (asked.get('file') === 'fault') for (const one of root.querySelectorAll('[data-el="enlarge"]')) one.href = 'data:image/png;base64,AAAA';
look(asked.get('look') ?? 'rcl'); root.addEventListener('click', e => {{ const to = e.target.closest('[data-look-to]'); if (to) look(to.dataset.lookTo); }});
// a server that takes most of a second, and gives each new comment its number
let last = 3;
const write = {{ fault: () => Promise.reject(new Error('no')), wait: () => new Promise(() => {{}}) }}[asked.get('write')] ?? (() => new Promise(done => setTimeout(done, 700, `c${{++last}}`)));
talk.addEventListener('partchange', e => {{ if (e.detail.does !== 'open') e.detail.until = write(); }});
$core.mount(root);
setTimeout(() => {{ host.dataset.ready = ''; }}, 100);
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "talk-pictures.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/talk-pictures.html is old: python3 docs/plans/ar-18/build-35.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
