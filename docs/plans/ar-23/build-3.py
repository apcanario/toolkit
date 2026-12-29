#!/usr/bin/env python3
"""The page of AR-23.3, to press: stage.html, four works that are larger than their room: a page of a report, a slide, a picture and a poster, each on a stage. Drawn by the base in four themes. One file, no request.

    python3 docs/plans/ar-23/build-3.py            writes
    python3 docs/plans/ar-23/build-3.py --check    exit 1 when the page is not what this script gives

The address picks: stage.html?look=esc&mode=dark&size=dense&dir=rtl&old=1 (look: rcl, esc, portfolio, grv; old: before this step, the four as they lie in a page, as wide as it). The pictures: node docs/plans/ar-23/pictures-3.mjs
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

LOOKS, PARTS = ("rcl", "esc", "portfolio", "grv"), ("button", "stage")
bare = lambda part: (UI / "lib" / "parts" / f"{part}.html").read_text("utf-8").strip()
SWITCH = "".join(f'<button type="button" data-part="button" data-look-to="{n}">{n}</button>' for n in LOOKS)
SHEET = re.search(r'<article class="sheet">.*?</article>', (UI / "lib" / "parts" / "stage.page.html").read_text("utf-8"), re.S)[0]
SLIDE = """<article class="slide"><p>The house at the corner</p><h3>Two of nine beams have to go</h3><ul><li><b>7</b><span>beams are sound</span></li><li><b>2</b><span>stand in water when it rains</span></li><li><b>1</b><span>week of work now, three after the winter</span></li></ul><small>Measured on four days in March, from the yard and from the floor under the roof</small></article>"""
IMAGE = re.findall(r"<img [^>]*>", bare("compare"))[1].replace('width="320" height="240"', 'width="800" height="600"')
POSTER = re.search(r"<img [^>]*>", bare("stage"))[0]
WORKS = [("report", "A page of a report", "The report on the roof, page 1 of 6", SHEET), ("slide", "A slide", "Slide 4: two of nine beams have to go", SLIDE), ("picture", "A picture", "The front of the house in 2026", IMAGE), ("poster", "A poster", "The poster of the open house", POSTER)]


def stage(name: str, says: str, work: str) -> str:
    return re.sub(r"<img [^>]*>", lambda m: work, bare("stage")).replace('data-el="stage"', f'data-el="stage" id="{name}"', 1).replace("The poster of the open house", says, 1)


NEW = "".join(f"<section><h2>{title}</h2>{stage(name, says, work)}</section>" for name, title, says, work in WORKS)
OLD = "".join(f'<section><h2>{title}</h2><div class="as">{work}</div></section>' for name, title, says, work in WORKS)
BODY = f"""<main data-place="page"><div class="over"><p>The house at the corner</p><div class="looks" role="group" aria-label="Theme">{SWITCH}</div></div>
<div class="new">{NEW}</div><div class="old">{OLD}</div></main>"""
OWN = """/* the page is no tile of the board: it has no corner */
.root > [data-place="page"] { border-radius: 0 !important; }
[data-place="page"] { container-type: normal; overflow: visible; box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 32px; min-height: 100vh; padding: 32px; background: var(--a-page); color: var(--a-ink); font: var(--a-weight) var(--a-size)/1.4 var(--a-font); }
.over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; padding-bottom: 16px; border-bottom: var(--a-hair) solid var(--a-ink); } .over p { margin: 0; font: var(--a-weight-head) 21px/1.2 var(--a-font-head); } .looks { display: flex; flex-wrap: wrap; gap: 6px; }
section > h2 { margin: 0 0 12px; font: var(--a-weight-head) var(--a-size-title)/1.25 var(--a-font-head); font-stretch: var(--a-stretch-head); text-transform: var(--a-case-head); }
.new, .old { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 440px), 1fr)); gap: 32px; align-items: start; } [data-part="stage"] { --stage-high: 460px; } .as { height: 460px; overflow: hidden; } .as > img { display: block; max-width: 100%; height: 100%; } .as > article { zoom: .42; }
.sheet { box-sizing: border-box; width: 794px; min-height: 1123px; padding: 72px 80px; background: #fff; color: #161616; font: 400 15px/1.5 Georgia, serif; } .sheet h2 { margin: 0 0 24px; font: 700 32px/1.15 Georgia, serif; } .sheet h3 { margin: 28px 0 6px; font: 700 18px/1.3 Georgia, serif; } .sheet p { margin: 0 0 12px; } .sheet small { font-size: 11px; }
.slide { box-sizing: border-box; width: 1280px; height: 720px; padding: 72px 80px; display: grid; grid-template-rows: auto auto 1fr auto; background: #161616; color: #f4f1ea; font: 400 26px/1.3 var(--a-font); } .slide p, .slide h3, .slide ul { margin: 0; padding: 0; } .slide h3 { margin-top: 12px; font: 700 72px/1.05 var(--a-font); } .slide ul { display: grid; grid-template-columns: repeat(3, 1fr); gap: 40px; align-self: center; list-style: none; } .slide li { border-top: 6px solid #d9480f; padding-top: 16px; } .slide b { display: block; font-size: 96px; line-height: 1; } .slide small { font-size: 16px; }
.root:not([data-old]) .old, .root[data-old] :is(.new, .looks) { display: none; }
@media (max-width: 700px) { [data-place="page"] { padding: 16px; gap: 24px; } .as > .slide { zoom: .279; } [data-part="stage"] { --stage-high: 380px; } }"""


def sheet_of(look: str) -> tuple[str, str]:
    """(the faces, the rest) of a theme: its tokens and the base."""
    home = UI / "fronts" / look
    faces = "".join(re.findall(r"@font-face\s*\{[^}]*\}\s*", (home / "components.css").read_text("utf-8")))
    faces = re.sub(r"url\([\"']?(fonts/[^)\"']+)[\"']?\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((home / m[1]).read_bytes()).decode(), faces)
    read = lambda name: (ROOT / name).read_text("utf-8")
    return faces, (home / "design" / "tokens.css").read_text("utf-8") + board_base.base_of(f"ui/fronts/{look}", sorted(PARTS), read, page=False)


def page() -> str:
    sheets = {n: sheet_of(n) for n in LOOKS}
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "stage.css"))
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)])
    styles = "".join(f'<style data-look="{n}" media="{"all" if n == "rcl" else "not all"}">{board_build.small(css)}</style>\n' for n, (_, css) in sheets.items())
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-23/build-3.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Stage</title><link rel="icon" href="data:,">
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
$core.mount(root); host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "stage.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-23/stage.html is old: python3 docs/plans/ar-23/build-3.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
