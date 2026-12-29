#!/usr/bin/env python3
"""The page of AR-23.5, to press: pages-sign.html, the pages of a report in a page strip, and a signature with the picture that the app gets. Drawn by the base in four themes. One file, no request.

    python3 docs/plans/ar-23/build-5.py            writes
    python3 docs/plans/ar-23/build-5.py --check    exit 1 when the page is not what this script gives

The address picks: pages-sign.html?look=esc&mode=dark&size=dense&dir=rtl&pages=200&long=1 (look: rcl, esc, portfolio, grv; pages: how many; long: each word 40 % longer). The pictures: node docs/plans/ar-23/pictures-5.mjs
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

LOOKS, PARTS = ("rcl", "esc", "portfolio", "grv"), ("button", "page-strip", "signature")
bare = lambda part: (UI / "lib" / "parts" / f"{part}.html").read_text("utf-8").strip()
SWITCH = "".join(f'<button type="button" data-part="button" data-look-to="{n}">{n}</button>' for n in LOOKS)
STRIP, SIGN = bare("page-strip"), bare("signature")
BODY = f"""<main data-place="page"><div class="over"><p>The report on the roof</p><div class="looks" role="group" aria-label="Theme">{SWITCH}</div></div>
<section><h2>Its pages</h2>{STRIP}</section>
<section><h2>Sign it</h2><div class="two">{SIGN}<div class="got"><p>What the app gets</p><img id="got" alt="The signature as a picture" hidden><p id="none">Nothing yet</p></div></div></section></main>"""
OWN = """/* the page is no tile of the board: it has no corner */
.root > [data-place="page"] { border-radius: 0 !important; }
[data-place="page"] { container-type: normal; overflow: visible; box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 40px; min-height: 100vh; padding: 32px; background: var(--a-page); color: var(--a-ink); font: var(--a-weight) var(--a-size)/1.4 var(--a-font); }
.over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; padding-bottom: 16px; border-bottom: var(--a-hair) solid var(--a-ink); } .over p { margin: 0; font: var(--a-weight-head) 21px/1.2 var(--a-font-head); } .looks { display: flex; flex-wrap: wrap; gap: 6px; }
section > h2 { margin: 0 0 12px; font: var(--a-weight-head) var(--a-size-title)/1.25 var(--a-font-head); font-stretch: var(--a-stretch-head); text-transform: var(--a-case-head); } section { min-width: 0; }
.two { display: grid; grid-template-columns: minmax(0, 560px) minmax(0, 1fr); gap: 32px; align-items: start; } .got p { margin: 0 0 8px; } .got img { box-sizing: border-box; display: block; max-width: 100%; max-height: 160px; padding: 12px; background: #fff; } .got img[hidden] { display: none; }
@media (min-width: 1000px) { [data-part="page-strip"] { --strip-tile: 128px; } }
@media (max-width: 700px) { [data-place="page"] { padding: 16px; gap: 28px; } .two { grid-template-columns: minmax(0, 1fr); gap: 20px; } }"""


def sheet_of(look: str) -> tuple[str, str]:
    """(the faces, the rest) of a theme: its tokens and the base."""
    home = UI / "fronts" / look
    faces = "".join(re.findall(r"@font-face\s*\{[^}]*\}\s*", (home / "components.css").read_text("utf-8")))
    faces = re.sub(r"url\([\"']?(fonts/[^)\"']+)[\"']?\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((home / m[1]).read_bytes()).decode(), faces)
    read = lambda name: (ROOT / name).read_text("utf-8")
    return faces, (home / "design" / "tokens.css").read_text("utf-8") + board_base.base_of(f"ui/fronts/{look}", sorted(PARTS), read, page=False)


def page() -> str:
    sheets = {n: sheet_of(n) for n in LOOKS}
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "page-strip.css", "signature.css"))
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)])
    styles = "".join(f'<style data-look="{n}" media="{"all" if n == "rcl" else "not all"}">{board_build.small(css)}</style>\n' for n, (_, css) in sheets.items())
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-23/build-5.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Page strip and signature</title><link rel="icon" href="data:,">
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
// more pages: the six again, each with a value of its own
const list = root.querySelector('[data-part="page-strip"] > [data-el="list"]'), six = [...list.children], many = Number(asked.get('pages') ?? 12);
for (let i = 6; i < many; i++) {{ const page = six[1 + i % 4].cloneNode(true), tick = page.querySelector('input'); page.dataset.value = tick.value = `p${{i + 1}}`; tick.checked = false; tick.removeAttribute('checked'); list.append(page); }}
// each word 40 % longer, as in a language with longer words: what one sees, and what the parts say
if (asked.has('long')) {{
  const longer = text => text.replace(/\\p{{L}}+(?![^{{]*\\}})/gu, w => w + w.slice(-Math.ceil(w.length * .4))), walk = document.createTreeWalker($('root'), NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) walk.currentNode.data = longer(walk.currentNode.data);
  for (const line of root.querySelectorAll('[data-el="said"]')) for (const name of Object.keys(line.dataset)) if (name !== 'el') line.dataset[name] = longer(line.dataset[name]);
}}
look(asked.get('look') ?? 'rcl'); root.addEventListener('click', e => {{ const to = e.target.closest('[data-look-to]'); if (to) look(to.dataset.lookTo); }});
$core.mount(root); host.dataset.ready = '';
// the app: it asks for the picture when a stroke is done
const sign = root.querySelector('[data-part="signature"]');
sign.addEventListener('partchange', async () => {{ const blob = await $signature.picture(sign), got = $('got'); if (got.src) URL.revokeObjectURL(got.src); got.hidden = !blob; $('none').hidden = !!blob; if (blob) got.src = URL.createObjectURL(blob); else got.removeAttribute('src'); }});
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "pages-sign.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-23/pages-sign.html is old: python3 docs/plans/ar-23/build-5.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
