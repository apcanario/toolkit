#!/usr/bin/env python3
"""The page of AR-18.46, to press: plan.html, the work of a pottery: a plan of three weeks that one moves, and one of a year that one only reads. Drawn by the base in four themes. One file, no request.

    python3 docs/plans/ar-18/build-46.py            writes
    python3 docs/plans/ar-18/build-46.py --check    exit 1 when the page is not what this script gives

The address picks: plan.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&held=bowls&at=fire&open=1&grey=1&none=1 (look: rcl, esc, portfolio, grv; old: before this step, the lists alone; held: this one is in the hand; at: this one is read; open: the list of the first plan is open; grey: with no colour; none: no work). The pictures: node docs/plans/ar-18/pictures-46.mjs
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

LOOKS, PARTS = ("rcl", "esc", "portfolio", "grv"), ("button", "plan")
SWITCH = "".join(f'<button type="button" data-part="button" data-look-to="{n}">{n}</button>' for n in LOOKS)
bare = (UI / "lib" / "parts" / "plan.html").read_text("utf-8").strip()
WORK = (("clay", "Order the clay", "2026-01-05", "2026-01-06", "done", "Potter", "Done"), ("kiln", "Repair the kiln", "2026-01-05", "2026-01-07", "late", "Kiln team", "Late"), ("bowls", "Make 40 bowls", "2026-01-08", "2026-01-13", "", "Potter", ""), ("photo", "Take photos for the shop", "2026-01-09", "2026-01-09", "", "Shop", ""),
        ("fire", "Fire the bowls", "2026-01-14", "2026-01-15", "", "Kiln team", ""), ("glaze", "Glaze and fire again", "2026-01-16", "2026-01-21", "", "Potter", ""), ("boxes", "Fold 40 boxes", "2026-01-19", "2026-01-22", "", "Shop", ""), ("market", "Market day", "2026-01-24", None, "fixed", "", "Fixed"))
YEAR = (("rooms", "Find new rooms", "2025-10-06", "2025-12-19", "done", "Potter", "Done"), ("money", "Ask the bank for money", "2025-11-03", "2026-01-16", "late", "Potter", "Late"), ("builder", "Work of the builder", "2026-02-02", "2026-05-29", "", "", ""), ("move", "Move the kiln", "2026-06-08", "2026-06-12", "", "Kiln team", ""), ("open", "The new shop opens", "2026-09-01", None, "", "", ""))
MONTHS = "January February March April May June July August September October November December".split()


def days(first: str, last: str | None, year: bool) -> str:
    """The days as the library writes them in English, so the page says the same with no script."""
    (y, m, d), (y2, m2, d2) = ((int(n) for n in (t or first).split("-")) for t in (first, last))
    one, end = f"{MONTHS[m - 1]} {d}", f", {y2}" if year else ""
    return one + end if (y, m, d) == (y2, m2, d2) else f"{one}, {y} – {MONTHS[m2 - 1]} {d2}{end}" if y != y2 else f"{one} – {d2}{end}" if m == m2 else f"{one} – {MONTHS[m2 - 1]} {d2}{end}"


def plan(name: str, title: str, text: str, today: str, work, year=False) -> str:
    rows = "".join(f'<li data-el="item" data-value="{key}" data-from="{a}"{f' data-to="{b}"' if b else ""}{" data-fixed" if kind == "fixed" else f' data-is="{kind}"' if kind else ""}><b data-el="name">{what}</b> <span data-el="days">{days(a, b, year)}</span>{f' <span data-el="who">{who}</span>' if who else ""}{f' <span data-el="state">{state}</span>' if state else ""}</li>\n' for key, what, a, b, kind, who, state in work)
    html = re.sub(r'(<ul data-el="list"[^>]*>\n).*?(</ul>)', lambda m: m[1] + rows + m[2], bare, flags=re.S)
    html = re.sub(r'(<h3[^>]*>).*?(</h3>)', lambda m: m[1] + title + m[2], html).replace("The kiln is late, so the bowls wait.", text)
    return html.replace("week-name", f"{name}-name").replace("2026-01-08", today, 1).replace('data-el="plan"', f'data-el="plan" id="{name}"', 1)


JANUARY, SHOP = plan("january", "Work in January", "The kiln is late. Press a piece of work, or drag its bar, to move it.", "2026-01-08", WORK), plan("shop", "The new shop", "From the first search to the day it opens.", "2026-01-08", YEAR, True)
SHOP = re.sub(r'<div data-el="tools".*?</div>', "", SHOP, flags=re.S)  # one that nobody moves
listed = lambda part, name, title: f'<h2 id="{name}-old">{title}</h2><ul aria-labelledby="{name}-old">' + re.sub(r' data-[\w-]+(="[^"]*")?', "", re.search(r'<ul data-el="list"[^>]*>(.*?)</ul>', part, re.S)[1]) + "</ul>"
BODY = f"""<main data-place="page"><div class="over"><p>Hill Pottery</p><div class="looks" role="group" aria-label="Theme">{SWITCH}</div></div>
<h1>Plan</h1><section class="new"><div>{JANUARY}</div><div>{SHOP}</div></section>
<section class="old"><div>{listed(JANUARY, "january", "Work in January")}</div><div>{listed(SHOP, "shop", "The new shop")}</div></section></main>"""
OWN = """[data-place="page"] { container-type: normal; overflow: visible; box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: calc(28px - 8px * var(--a-dense)); min-height: 100vh; padding: 32px; background: var(--a-page); color: var(--a-ink); font: var(--a-weight) var(--a-size)/1.4 var(--a-font); }
.over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; padding-bottom: 16px; border-bottom: var(--a-hair) solid var(--a-ink); } .over p { margin: 0; font: var(--a-weight-head) 21px/1.2 var(--a-font-head); } 
h1 { margin: 0; font: var(--a-weight-head) var(--a-size-head)/var(--a-leading-head) var(--a-font-head); font-stretch: var(--a-stretch-head); letter-spacing: var(--a-track-head); text-transform: var(--a-case-head); } h2:not([data-el]) { margin: 0 0 12px; font: var(--a-weight-head) var(--a-size-title)/1.25 var(--a-font-head); }
.new, .old { display: grid; grid-template-columns: minmax(0, 1fr); gap: 40px 32px; align-items: start; } .old ul { margin: 0; padding: 0; list-style: none; } .old li { padding: 8px 0; border-bottom: 1px solid var(--a-line); } .old b { font-weight: inherit; }
/* English words on a page from right to left */
[data-el="text"]:dir(rtl) { unicode-bidi: plaintext; text-align: right; }
.root[data-grey] { filter: grayscale(1); }
.looks { display: flex; flex-wrap: wrap; gap: 6px; }
.root:not([data-old]) .old, .root[data-old] :is(.new, .looks) { display: none; }
@media (min-width: 1000px) { .new, .old { grid-template-columns: minmax(0, 1fr); } }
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
    styles = "".join(f'<style data-look="{n}" media="{"all" if n == "rcl" else "not all"}">{board_build.small(css)}</style>\n' for n, (_, css) in sheets.items())
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "plan.css"))
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in ("said", "strokes", "plural", *PARTS))])
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-46.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Plan with bars</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small("".join(f for f, _ in sheets.values()))}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}</style>
{styles}<style>{board_build.small(OWN)}</style><div class="root" id="root" data-cell="page">{BODY}</div></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id);
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
if ((asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : '')) === 'dense') host.dataset.size = 'dense';
for (const name of ['old', 'grey']) if (asked.has(name)) $('root').setAttribute(`data-${{name}}`, '');
const look = name => {{ for (const s of root.querySelectorAll('style[data-look]')) s.media = s.dataset.look === name ? 'all' : 'not all'; for (const b of root.querySelectorAll('[data-look-to]')) b.setAttribute('aria-pressed', b.dataset.lookTo === name); }};
look(asked.get('look') ?? 'rcl'); root.addEventListener('click', e => {{ const to = e.target.closest('[data-look-to]'); if (to) look(to.dataset.lookTo); }});
const january = $('january'), el = name => january.querySelector(`[data-el="${{name}}"]`);
if (asked.has('none')) el('list').replaceChildren();
if (asked.has('open')) el('facts').setAttribute('data-open', '');
$core.mount(root);
if (asked.has('at')) $plan.show(january, asked.get('at'));
if (asked.has('held')) january.querySelector(`[data-key="${{asked.get('held')}}"]`).click();
document.fonts.ready.then(() => setTimeout(() => {{ host.dataset.ready = ''; }}, 50));
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "plan.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/plan.html is old: python3 docs/plans/ar-18/build-46.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
