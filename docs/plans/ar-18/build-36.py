#!/usr/bin/env python3
"""The page of AR-18.36, to press: mark-notes.html, the week of a bakery. A machine mark and the old notes, drawn by the base in four themes. One file, no request.

    python3 docs/plans/ar-18/build-36.py            writes
    python3 docs/plans/ar-18/build-36.py --check    exit 1 when the page is not what this script gives

The address picks: mark-notes.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&open=notes&notes=none (look: rcl, esc, portfolio, grv; old: before this step, words with no mark and no list; open: notes, week or sales, the box that is open; notes: none, or many, for a list that scrolls). The pictures: node docs/plans/ar-18/pictures-36.mjs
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

LOOKS, PARTS = ("rcl", "esc", "portfolio", "grv"), ("button", "count", "machine-mark", "old-notes")
bare = lambda part: (UI / "lib" / "parts" / f"{part}.html").read_text("utf-8").strip()
SOLD = (("Rye bread", "812"), ("Spelt rolls", "640"), ("Butter cake", "118"), ("Oat bread", "96"))
MARK = bare("machine-mark")
WEEK, SALES = MARK[:MARK.index('<div data-el="line">')], MARK[MARK.index('<div data-el="line">'):]
NOTES = bare("old-notes").replace('data-el="old-notes"', 'data-el="old-notes" id="past" data-takes="told"').replace("popover>", 'popover data-from="end">', 1)
SWITCH = "".join(f'<button type="button" data-part="button" data-look-to="{n}">{n}</button>' for n in LOOKS)
BODY = f"""<main data-place="page"><div class="over"><p>Bakery</p><div class="new">{NOTES}</div></div>
<div class="looks" role="group" aria-label="Theme">{SWITCH}</div>
<div class="new one">{WEEK}</div>
<section class="old"><h3>The week in two lines</h3><p>Flour costs 12 percent more than last year. Rye bread sold best on Friday.</p></section>
<section><h2>Sold this week</h2><ul class="flat">{"".join(f"<li><b>{name}</b><span>{n}</span></li>" for name, n in SOLD)}</ul><div class="new">{SALES}</div><p class="old">Sales in January: 48,200</p></section>
<div class="do"><button type="button" data-part="button" data-toasts="told" data-text="Rye bread is off the list" data-value="rye">Take rye bread off</button><button type="button" data-part="button" class="new" id="night">A note from the night</button></div>
<div data-part="toast" data-el="toast" id="told"><div data-el="note" popover="manual"><span data-el="text">Done</span><button type="button" data-part="button" data-el="action">Undo</button><button type="button" data-part="button" data-sign="cross" data-el="close" aria-label="Close"></button></div></div></main>"""
OWN = """[data-place="page"] { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: calc(40px - 12px * var(--a-dense)); min-height: 100vh; padding: 32px; background: var(--a-page); color: var(--a-ink); font: var(--a-weight) var(--a-size)/1.4 var(--a-font); }
.over { display: flex; align-items: center; justify-content: space-between; gap: 24px; min-height: var(--a-hit); padding-bottom: 16px; border-bottom: var(--a-hair) solid var(--a-ink); } .over > p { margin: 0; font: var(--a-weight-head) 21px/1.2 var(--a-font-head); } .looks, .do { display: flex; flex-wrap: wrap; gap: 6px; }
h2, h3 { margin: 0 0 12px; font: var(--a-weight-head) var(--a-size-head)/1.2 var(--a-font-head); } p { margin: 0; } .flat { margin: 0; padding: 0; list-style: none; border-top: var(--a-hair) solid var(--a-ink); } .flat li { display: flex; align-items: center; justify-content: space-between; min-height: var(--a-hit); border-bottom: var(--a-hair) solid var(--a-line); } .flat b { font-weight: var(--a-weight); } .flat span { font: 400 var(--a-size-small)/1 var(--a-font-data); } p.old { margin-top: 20px; }
[data-el="toast"] [data-el="note"] { position: fixed; inset: auto auto 16px 16px; box-sizing: border-box; max-width: calc(100vw - 32px); margin: 0; padding: 8px 8px 8px 16px; border: var(--a-control-line) solid var(--a-ink); background: var(--a-over); color: var(--a-ink); font: inherit; } [data-el="toast"] [data-el="note"]:popover-open { display: flex; align-items: center; gap: 8px; }
.root:not([data-old]) .old, .root[data-old] .new, .root[data-old] .looks { display: none; }
@media (min-width: 1000px) { [data-place="page"] { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 56px; } .over, .looks { grid-column: 1 / -1; } }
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
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "count.css", "machine-mark.css", "old-notes.css"))
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in ("hang", "plural", "said", *PARTS, "toast"))])
    styles = "".join(f'<style data-look="{n}" media="{"all" if n == "rcl" else "not all"}">{board_build.small(css)}</style>\n' for n, (_, css) in sheets.items())
    return f"""<!doctype html>
<html lang="en-GB">
<!-- Written by docs/plans/ar-18/build-36.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Machine mark, and old notes</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small("".join(f for f, _ in sheets.values()))}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}</style>
{styles}<style>{board_build.small(OWN)}</style><div class="root" id="root" data-cell="page">{BODY}</div></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), past = root.getElementById('past');
const look = name => {{ for (const s of root.querySelectorAll('style[data-look]')) s.media = s.dataset.look === name ? 'all' : 'not all'; for (const b of root.querySelectorAll('[data-look-to]')) b.setAttribute('aria-pressed', b.dataset.lookTo === name); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
if ((asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : '')) === 'dense') host.dataset.size = 'dense';
if (asked.has('old')) root.getElementById('root').setAttribute('data-old', '');
look(asked.get('look') ?? 'rcl'); root.addEventListener('click', e => {{ const to = e.target.closest('[data-look-to]'); if (to) look(to.dataset.lookTo); }});
if (asked.get('notes') === 'none') past.querySelector('[data-el="list"]').replaceChildren();
$core.mount(root);
if (asked.get('notes') === 'many') for (let i = 0; i < 12; i++) $old_notes.add(past, `Invoice ${{1050 + i}} is paid`, {{ value: 1050 + i, kind: 'success', when: new Date(2026, 11, 28, 15, i) }});
root.getElementById('night').addEventListener('click', () => $old_notes.add(past, 'The oven report of the night is there', {{ kind: 'info', value: 'ovens' }}));
for (const link of root.querySelectorAll('[data-el="go"], [data-el="link"], [data-el="settings"]')) link.addEventListener('click', e => e.preventDefault()); // an invented shop: they lead nowhere
const box = {{ notes: 'notes-kept', week: 'week-mark', sales: 'sales-mark' }}[asked.get('open')];
if (box) root.querySelector(`[popovertarget="${{box}}"]`).click();
setTimeout(() => {{ host.dataset.ready = ''; }}, 100);
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "mark-notes.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/mark-notes.html is old: python3 docs/plans/ar-18/build-36.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
