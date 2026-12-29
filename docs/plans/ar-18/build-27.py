#!/usr/bin/env python3
"""The page of AR-18.27, to press: people-notes.html, one order of a bakery: who has it, who is on it, a long note and the names of two files, in rcl. One file, no request.

    python3 docs/plans/ar-18/build-27.py            writes
    python3 docs/plans/ar-18/build-27.py --check    exit 1 when the page is not what this script gives

The address picks: people-notes.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&none=1&open=1 (grey: the page with no colour; old: before this step, names alone and all of the note; none: no picture comes, so each one has letters; open: all of the words are shown). The pictures: node docs/plans/ar-18/pictures-27.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "popover", "person", "cut-words")
SHEETS = ("components.css", "plain.css", "extra.css", "desk.css")
PIC = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='88' height='88'%3E%3Cpath fill='%23d8433f' d='M0 0h88v88H0z'/%3E%3Cpath fill='%23101014' d='M60 30a19 19 0 1 1-38 0a19 19 0 0 1 38 0zM6 88V60h70v28z'/%3E%3C/svg%3E"


def who(name, more="", attrs="", face=True):
    pic = f'<img data-el="picture" class="d-photo" alt="" width="88" height="88" src="{PIC}">' if name == "Pedro" else ""
    letters = '<span data-el="letters" class="d-init"></span>' if face else ""
    under = f'<span data-el="more" class="d-role">{more}</span>' if more else ""
    return f'<span data-part="person" data-el="person" class="d-human"{attrs}><span data-el="face" class="d-face" aria-hidden="true">{letters}{pic}</span><span data-el="text"><span data-el="name" class="d-goes-by">{name}</span>{under}</span></span>'


ALL = (("Pedro", "Owner"), ("Night Shift", "Bakes"), ("Front Desk", "Answers the phone"), ("Mill Bakery", "Customer"), ("River Transport", "Drives"), ("Store Room", "Packs"))
CREW = "".join(f'<li data-el="entry">{who(n, "", " data-alone")}</li>' for n, _ in ALL[:3]) + '<li data-el="entry"><button type="button" data-el="rest" class="d-plus" popovertarget="all" aria-label="+3, show all 6">+3</button></li>'
BOX = "".join(f"<li>{who(n, m)}</li>" for n, m in ALL)
NOTE = "The bakery is closed on Monday, so bring the flour on Tuesday before seven. The door at the back is open then. Ring two times, and put the bags on the wooden boards and not on the floor, for it is wet in the morning. The invoice goes to the office and not with the driver. When nobody opens, call the front desk, and wait ten minutes before you go on to the next one."
FILES = (("Quotation for the kitchen of the school by the river, second version, ", "2026-1104.pdf"), ("Quotation for the kitchen of the school by the river, second version, ", "2026-1187.pdf"))
SHOW = lambda of: f'<button type="button" data-el="all" class="d-unfold" aria-describedby="{of}"><span data-el="more">Show all</span><span data-el="less" hidden>Show less</span></button>'
CUT = lambda lines, inner, of: f'<div data-part="cut-words" data-el="cut-words" class="d-clip" data-lines="{lines}"><p data-el="words" class="d-prose"{' dir="auto"' if lines == 1 else ""}>{inner}</p>{SHOW(of)}</div>'
sizes = "".join(f'<button type="button" data-el="item" class="btn" value="{v}">{w}</button>' for v, w in (("finger", "For a finger"), ("dense", "Dense")))
BODY = f"""<main class="page">
<div class="over"><h1 class="h">Order 1042</h1><div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls">{sizes}</div></div>
<div class="two">
<section aria-labelledby="has"><h2 class="h" id="has">Who has it</h2>
<div class="new list">{who("Pedro", "Owner of the shop", " data-large")}{who("Mill Bakery", "Customer since 2019")}{who("Nobody yet", "Who drives?", " data-nobody", False)}</div>
<ul data-el="group" role="list" class="d-crew new" aria-label="On this order">{CREW}</ul>
<div class="old list"><p>Pedro, owner of the shop</p><p>Mill Bakery, customer since 2019</p><p>Driver: -</p><p>On this order: {", ".join(n for n, _ in ALL)}</p></div>
<div data-part="popover" data-el="popover" class="d-box d-note" id="all" popover aria-label="All on order 1042"><ul role="list" class="six">{BOX}</ul></div></section>
<section aria-labelledby="note"><h2 class="h" id="note">Note</h2><div class="new">{CUT(3, NOTE, "note")}</div><p class="old">{NOTE}</p>
<h2 class="h" id="files">Files</h2><div class="new">{"".join(CUT(1, f'<span data-el="start">{a}</span><span data-el="end">{b}</span>', "files") for a, b in FILES)}</div><div class="old list">{"".join(f"<p>{a}{b}</p>" for a, b in FILES)}</div></section>
</div></main>"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); } .root[data-grey] { filter: grayscale(1); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 24px; padding: 24px; font: var(--w-text) var(--t-text)/1.4 var(--sans); } .page :is(.h, p) { margin: 0; } .page section { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 16px; } .page h2.h { font: 300 var(--t-head)/1.15 var(--sans); }
.two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 32px 48px; max-width: 1040px; } .list { display: grid; gap: 12px; justify-items: start; } .six { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; } section > h2:not(:first-child) { margin-top: 8px; }
.over { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; } .over > .h { flex: 1; } .sizes { display: flex; } .sizes .btn { padding: 0 12px; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.root:not([data-old]) .old, .root[data-old] .new { display: none; }
@media (max-width: 700px) { .page { padding: 16px; } .two { grid-template-columns: minmax(0, 1fr); } .sizes { flex: 1 1 100%; } .sizes .btn { flex: 1; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "person.css", "cut-words.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8")])
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)])
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-27.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Person, and cut words</title><link rel="icon" href="data:,">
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
if (asked.has('none')) for (const img of root.querySelectorAll('img')) img.src = 'data:,';
if (asked.has('open')) for (const el of root.querySelectorAll('.d-clip')) el.toggleAttribute('data-open', true);
dense(asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger')); $('size').addEventListener('partchange', e => dense(e.detail.value));
$core.mount(root);
host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "people-notes.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/people-notes.html is old: python3 docs/plans/ar-18/build-27.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
