#!/usr/bin/env python3
"""The page of AR-18.41, to press: day-report.html, the report of a day in a bakery, written with headings, lists and links, and beside it the same text as the next shift reads it. The text editor, drawn by the base in four themes. One file, no request.

    python3 docs/plans/ar-18/build-41.py            writes
    python3 docs/plans/ar-18/build-41.py --check    exit 1 when the page is not what this script gives

The address picks: day-report.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&empty=1&paste=1&link=1&menu=1&state=readonly (look: rcl, esc, portfolio, grv; old: before this step, a plain text area; empty: nothing is written yet; paste: a mail with a picture, a script and colours is pasted at the end; link: the box for a link is open; menu: the tools with no room; state: readonly, disabled or missing). The pictures: node docs/plans/ar-18/pictures-41.mjs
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

LOOKS, PARTS = ("rcl", "esc", "portfolio", "grv"), ("button", "field", "menu", "toolbar", "text-editor")
bare = lambda part: (UI / "lib" / "parts" / f"{part}.html").read_text("utf-8").strip()
SWITCH = "".join(f'<button type="button" data-part="button" data-look-to="{n}">{n}</button>' for n in LOOKS)
BODY = f"""<main data-place="page"><div class="over"><p>Mill Bakery</p><div class="looks" role="group" aria-label="Theme">{SWITCH}</div></div>
<section><h1>Thursday</h1><div class="new">{bare("text-editor")}</div>
<p class="old"><label>Report of the day <textarea rows="9">MORNING SHIFT

The new oven is two degrees too hot. Bake ten minutes less.

- Rye bread: sold out at ten
- Oat rolls: order more flour (https://mill.example/oats)</textarea></label></p>
<div class="foot"><button type="button" data-part="button" data-kind="main" id="send">Save</button><p id="says" class="new" role="status"></p></div></section>
<section class="new"><h2>As the next shift reads it</h2><div id="reads"></div></section></main>"""
OWN = """[data-place="page"] { container-type: normal; overflow: visible; box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: calc(48px - 16px * var(--a-dense)); min-height: 100vh; padding: 32px 32px 32px; background: var(--a-page); color: var(--a-ink); font: var(--a-weight) var(--a-size)/1.4 var(--a-font); }
.over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; padding-bottom: 16px; border-bottom: var(--a-hair) solid var(--a-ink); } .over p { margin: 0; font: var(--a-weight-head) 21px/1.2 var(--a-font-head); } .looks { display: flex; flex-wrap: wrap; gap: 6px; }
:is(h1, h2) { margin: 0 0 16px; font: var(--a-weight-head) var(--a-size-head)/var(--a-leading-head) var(--a-font-head); font-stretch: var(--a-stretch-head); letter-spacing: var(--a-track-head); text-transform: var(--a-case-head); }
.foot { display: flex; align-items: center; gap: 16px; margin-top: 8px; } .foot p { margin: 0; color: var(--a-quiet); }
#reads { max-width: 68ch; line-height: 1.5; } :where(#reads) :is(p, h3, ul, ol, li) { margin: 0; } #reads > :not(:first-child) { margin-top: 10px; } #reads h3 { font: var(--a-weight-head) var(--a-size-title)/1.25 var(--a-font-head); } #reads > h3:not(:first-child) { margin-top: 20px; } #reads :is(ul, ol) { padding-inline-start: 1.5em; } #reads a { color: inherit; }
.old label { display: grid; gap: 4px; } .old textarea { font: inherit; box-sizing: border-box; width: 100%; padding: 8px; }
.root:not([data-old]) .old, .root[data-old] :is(.new, .looks) { display: none; }
@media (min-width: 1000px) { [data-place="page"] { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 56px; } :is(.over) { grid-column: 1 / -1; } }
@media (max-width: 700px) { [data-place="page"] { padding: 16px 16px 24px; } }"""


def sheet_of(look: str) -> tuple[str, str]:
    """(the faces, the rest) of a theme: its tokens and the base."""
    home = UI / "fronts" / look
    faces = "".join(re.findall(r"@font-face\s*\{[^}]*\}\s*", (home / "components.css").read_text("utf-8")))
    faces = re.sub(r"url\([\"']?(fonts/[^)\"']+)[\"']?\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((home / m[1]).read_bytes()).decode(), faces)
    read = lambda name: (ROOT / name).read_text("utf-8")
    return faces, (home / "design" / "tokens.css").read_text("utf-8") + board_base.base_of(f"ui/fronts/{look}", sorted(PARTS), read, page=False)


def page() -> str:
    sheets = {n: sheet_of(n) for n in LOOKS}
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "toolbar.css", "text-editor.css"))
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in ("hang", "entry", "rich-text", *PARTS))])
    styles = "".join(f'<style data-look="{n}" media="{"all" if n == "rcl" else "not all"}">{board_build.small(css)}</style>\n' for n, (_, css) in sheets.items())
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-41.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Text editor</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small("".join(f for f, _ in sheets.values()))}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}</style>
{styles}<style>{board_build.small(OWN)}</style><div class="root" id="root" data-cell="page">{BODY}</div></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id), part = root.querySelector('[data-part="text-editor"]'), input = $('report'), area = root.querySelector('[data-el="area"]'), tool = name => root.querySelector(`[data-el="tool"][value="${{name}}"]`);
const look = name => {{ for (const s of root.querySelectorAll('style[data-look]')) s.media = s.dataset.look === name ? 'all' : 'not all'; for (const b of root.querySelectorAll('[data-look-to]')) b.setAttribute('aria-pressed', b.dataset.lookTo === name); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
if ((asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : '')) === 'dense') host.dataset.size = 'dense';
if (asked.has('old')) $('root').setAttribute('data-old', '');
if (asked.has('empty')) input.value = input.defaultValue = '';
look(asked.get('look') ?? 'rcl'); root.addEventListener('click', e => {{ const to = e.target.closest('[data-look-to]'); if (to) look(to.dataset.lookTo); }});
$core.mount(root);
// the reader gets clean nodes too: from the same function, and not from the area
const show = () => $('reads').replaceChildren($rich_text.cleanNodes($text_editor.htmlOf(part)));
part.addEventListener('input', () => {{ show(); $('says').textContent = 'Not saved yet'; }}); show();
$('send').addEventListener('click', () => {{ if (input.checkValidity()) $('says').textContent = 'Saved'; else area.focus(); }}); // an invented app: it stores nothing
const mark = words => {{ const walk = document.createTreeWalker(area, NodeFilter.SHOW_TEXT); for (let n = walk.nextNode(); n; n = walk.nextNode()) if (n.data.includes(words)) {{ area.focus(); (root.getSelection?.() ?? getSelection()).setBaseAndExtent(n, n.data.indexOf(words), n, n.data.indexOf(words) + words.length); return; }} }};
if (asked.has('mark')) mark(asked.get('mark'));
if (asked.has('paste')) {{
  const mail = '<div style="background: yellow; font: 30px cursive" onclick="alert(1)"><script>alert(1)</scr' + 'ipt><img src="x" onerror="alert(1)"><h2 style="color: red">From the mill</h2><p>The flour comes at <b>seven</b>, <a href="javascript:alert(1)">not later</a>.</p><ol><li>Oats, 40 kg</li><li>Rye, 80 kg</li></ol></div>', data = new DataTransfer();
  data.setData('text/html', mail); data.setData('text/plain', 'From the mill'); area.focus(); (root.getSelection?.() ?? getSelection()).setPosition(area.lastElementChild.lastElementChild, area.lastElementChild.lastElementChild.childNodes.length);
  area.dispatchEvent(new InputEvent('beforeinput', {{ inputType: 'insertParagraph', bubbles: true, cancelable: true, composed: true }})); area.dispatchEvent(new InputEvent('beforeinput', {{ inputType: 'insertParagraph', bubbles: true, cancelable: true, composed: true }}));
  area.dispatchEvent(new ClipboardEvent('paste', {{ clipboardData: data, bubbles: true, cancelable: true, composed: true }}));
}}
if (asked.has('link')) setTimeout(() => {{ mark('order more flour'); setTimeout(() => tool('link').click()); }});
if (asked.has('menu')) setTimeout(() => root.querySelector('[data-el="more"]').click(), 60);
if (asked.get('state') === 'readonly') input.readOnly = true; if (asked.get('state') === 'disabled') input.disabled = true; if (asked.get('state') === 'missing') input.checkValidity();
setTimeout(() => {{ host.dataset.ready = ''; }}, 200);
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "day-report.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/day-report.html is old: python3 docs/plans/ar-18/build-41.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
