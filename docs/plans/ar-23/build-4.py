#!/usr/bin/env python3
"""The page of AR-23.4, to press: handles.html, four uses of one component: a note on a poster, the frame that crops a picture, words on a slide, and two things on a page. Drawn by the base in four themes. One file, no request.

    python3 docs/plans/ar-23/build-4.py            writes
    python3 docs/plans/ar-23/build-4.py --check    exit 1 when the page is not what this script gives

The address picks: handles.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&long=1 (look: rcl, esc, portfolio, grv; old: before this step, the stage alone, and nothing on it can be moved; long: each word 40 percent longer). The pictures: node docs/plans/ar-23/pictures-4.mjs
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

LOOKS, PARTS = ("rcl", "esc", "portfolio", "grv"), ("button", "field", "number-field", "stage", "handles")
FILES = ("core", "entry", "button", "field", "zoom", "stage", "number-field", "handles")
of = lambda name: (UI / "lib" / "parts" / f"{name}.html").read_text("utf-8")
bare = of("handles").strip()
SWITCH = "".join(f'<button type="button" data-part="button" data-look-to="{n}">{n}</button>' for n in LOOKS)
SHEET = re.search(r'<article class="sheet">.*?</article>', of("stage.page"), re.S)[0]
SLIDE = """<article class="slide"><p>The house at the corner</p><ul><li><b>7</b><span>beams are sound</span></li><li><b>2</b><span>stand in water when it rains</span></li><li><b>1</b><span>week of work now, three after the winter</span></li></ul></article>"""
CROP = re.sub(r' data-char="[^"]*"', "", re.search(r'<div data-part="handles".*?</p>\n</div>', of("handles.crop"), re.S)[0])
BOX, IMG = re.compile(r'<div data-el="box".*?</div></div>', re.S), re.compile(r'(?<=<div data-el="work">)<img [^>]*>')
SEAL = BOX.search(bare)[0]


def box(says: str, thing: str = "", more: str = "", **at: int) -> str:
    """The box of the bare markup with another name, other numbers and another thing in it."""
    out = SEAL.replace("The note on the ticket", says).replace('data-el="box"', f'data-el="box"{more}', 1)
    out = re.sub(r'<img data-el="thing".*?>(?=<div data-el="grips")', lambda m: thing or m[0], out, flags=re.S)
    return re.sub(r' data-(x|y|wide|high|turn)="[^"]*"', lambda m: f' data-{m[1]}="{at[m[1]]}"', out)


def use(name: str, says: str, work: str, boxes: str, html: str = bare) -> str:
    out = BOX.sub(lambda m: boxes, IMG.sub(lambda m: work, html, count=1), count=1).replace("The poster of the open house", says, 1)
    return re.sub(r'(id|for)="box-', rf'\1="{name}-', out).replace('data-el="handles"', f'data-el="handles" id="{name}"', 1)


TITLE = box("The title", '<p data-el="thing" class="title">Two of nine beams have to go</p>', x=80, y=130, wide=1000, high=190, turn=0)
TWO = box("The stamp of the workshop", x=520, y=800, wide=200, high=100, turn=348) + box("The mark at the two beams", '<p data-el="thing" class="mark">Ask here</p>', x=70, y=560, wide=300, high=70, turn=0).replace(' data-on=""', "")
USES = [("note", "A note on a poster", use("note", "The poster of the open house", IMG.search(bare)[0], SEAL)), ("crop", "A crop frame", re.sub(r'(id|for)="box-', r'\1="crop-', CROP).replace('data-el="handles"', 'data-el="handles" id="crop"', 1)),
        ("title", "Words on a slide", use("title", "Slide 4: two of nine beams have to go", SLIDE, TITLE)), ("two", "Two things on a page", use("two", "The report on the roof, page 1 of 6", SHEET, TWO))]
BODY = f"""<main data-place="page"><div class="over"><p>The house at the corner</p><div class="looks" role="group" aria-label="Theme">{SWITCH}</div></div>
<div class="all">{"".join(f"<section><h2>{title}</h2>{html}</section>" for _, title, html in USES)}</div></main>"""
OWN = """/* the page is no tile of the board: it has no corner */
.root > [data-place="page"] { border-radius: 0 !important; }
[data-place="page"] { container-type: normal; overflow: visible; box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 32px; min-height: 100vh; padding: 32px; background: var(--a-page); color: var(--a-ink); font: var(--a-weight) var(--a-size)/1.4 var(--a-font); }
.over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; padding-bottom: 16px; border-bottom: var(--a-hair) solid var(--a-ink); } .over p { margin: 0; font: var(--a-weight-head) 21px/1.2 var(--a-font-head); } .looks { display: flex; flex-wrap: wrap; gap: 6px; }
section > h2 { margin: 0 0 12px; font: var(--a-weight-head) var(--a-size-title)/1.25 var(--a-font-head); font-stretch: var(--a-stretch-head); text-transform: var(--a-case-head); }
.all { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 600px), 1fr)); gap: 40px 32px; align-items: start; } [data-part="stage"] { --stage-high: 460px; }
.sheet { box-sizing: border-box; width: 794px; min-height: 1123px; padding: 72px 80px; background: #fff; color: #161616; font: 400 15px/1.5 Georgia, serif; } .sheet h2 { margin: 0 0 24px; font: 700 32px/1.15 Georgia, serif; } .sheet h3 { margin: 28px 0 6px; font: 700 18px/1.3 Georgia, serif; } .sheet p { margin: 0 0 12px; } .sheet small { font-size: 11px; }
.slide { box-sizing: border-box; width: 1280px; height: 720px; padding: 72px 80px; display: grid; grid-template-rows: auto 1fr; background: #161616; color: #f4f1ea; font: 400 26px/1.3 var(--a-font); } .slide p, .slide ul { margin: 0; padding: 0; } .slide ul { display: grid; grid-template-columns: repeat(3, 1fr); gap: 40px; align-self: end; list-style: none; } .slide li { border-top: 6px solid #d9480f; padding-top: 16px; } .slide b { display: block; font-size: 96px; line-height: 1; }
.title { color: #f4f1ea; font: 700 72px/1.05 var(--a-font); } .mark { padding: 12px 16px; background: #d9480f; color: #161616; font: 700 32px/1.4 Georgia, serif; }
.root[data-old] :is([data-el="box"], [data-el="numbers"], .looks) { display: none; }
@media (max-width: 700px) { [data-place="page"] { padding: 16px; gap: 24px; } [data-part="stage"] { --stage-high: 380px; } }"""


def sheet_of(look: str) -> tuple[str, str]:
    """(the faces, the rest) of a theme: its tokens and the base."""
    home = UI / "fronts" / look
    faces = "".join(re.findall(r"@font-face\s*\{[^}]*\}\s*", (home / "components.css").read_text("utf-8")))
    faces = re.sub(r"url\([\"']?(fonts/[^)\"']+)[\"']?\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((home / m[1]).read_bytes()).decode(), faces)
    read = lambda name: (ROOT / name).read_text("utf-8")
    return faces, (home / "design" / "tokens.css").read_text("utf-8") + board_base.base_of(f"ui/fronts/{look}", sorted(PARTS), read, page=False)


def page() -> str:
    sheets = {n: sheet_of(n) for n in LOOKS}
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "number-field.css", "stage.css", "handles.css"))
    joined = board_build.joined([UI / "lib" / f"{f}.js" for f in FILES])
    styles = "".join(f'<style data-look="{n}" media="{"all" if n == "rcl" else "not all"}">{board_build.small(css)}</style>\n' for n, (_, css) in sheets.items())
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-23/build-4.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Box with handles</title><link rel="icon" href="data:,">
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
if (asked.has('long')) {{ const walk = document.createTreeWalker(root.querySelector('main'), NodeFilter.SHOW_TEXT); for (let n = walk.nextNode(); n; n = walk.nextNode()) if (!n.parentElement.closest('style, [data-el="view"], [data-el="size"], [data-el="told"]') && n.data.trim()) n.data = n.data.trim() + ' ' + 'some more words '.repeat(9).slice(0, Math.max(1, Math.ceil(n.data.trim().length * .4) - 1)).trim(); }}
look(asked.get('look') ?? 'rcl'); root.addEventListener('click', e => {{ const to = e.target.closest('[data-look-to]'); if (to) look(to.dataset.lookTo); }});
$core.mount(root); host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "handles.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-23/handles.html is old: python3 docs/plans/ar-23/build-4.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
