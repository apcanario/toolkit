#!/usr/bin/env python3
"""The page of AR-18.17, to press: one-day.html, a repair shop that comes to the house: the day of the visit, and the first day of work of a new colleague. Month and date, drawn by the base in four themes. One file, no request.

    python3 docs/plans/ar-18/build-17.py            writes
    python3 docs/plans/ar-18/build-17.py --check    exit 1 when the page is not what this script gives

The address picks: one-day.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&open=1&week=7&lang=pt&typed=2026-12-20 (look: rcl, esc, portfolio, grv; old: before this step, two native fields; open: the calendar of the date; week: the first day of the week, 7 is Sunday; lang: pt, the words in Portuguese; typed: what stands in the date, and one leaves it). The pictures: node docs/plans/ar-18/pictures-17.mjs
"""
import base64
import json
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI = ROOT / "ui"
sys.path.insert(0, str(UI / "gallery"))
import board_base  # noqa: E402
import board_build  # noqa: E402

LOOKS, PARTS = ("rcl", "esc", "portfolio", "grv"), ("button", "field", "month", "date")
bare = lambda part: (UI / "lib" / "parts" / f"{part}.html").read_text("utf-8").strip()
SWITCH = "".join(f'<button type="button" data-part="button" data-look-to="{n}">{n}</button>' for n in LOOKS)
BODY = f"""<main data-place="page"><div class="over"><p>Harbour Repairs</p><div class="looks" role="group" aria-label="Theme">{SWITCH}</div></div>
<section><h2>When can we come?</h2><p class="why">We are closed on Sundays, on 24 and on 25 December.</p><div class="new">{bare("month")}</div><p class="old"><label>Day of the visit <input type="date" value="2026-12-16"></label></p><p class="says" id="says"></p></section>
<section><h2>New colleague</h2><div class="new">{bare("date")}</div><p class="old"><label>First day of work <input type="date" value="2026-12-14"></label></p>
<dl><div><dt>Name</dt><dd>Ada Novak</dd></div><div><dt>Work</dt><dd>Boilers and pumps</dd></div><div><dt>Begins</dt><dd id="begins-says"></dd></div></dl></section></main>"""
OWN = """/* the page is no tile of the board: it has no corner */
.root > [data-place="page"] { border-radius: 0 !important; }
[data-place="page"] { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: calc(48px - 16px * var(--a-dense)); min-height: 100vh; padding: 32px; background: var(--a-page); color: var(--a-ink); font: var(--a-weight) var(--a-size)/1.4 var(--a-font); }
.over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; padding-bottom: 16px; border-bottom: var(--a-hair) solid var(--a-ink); } .over p { margin: 0; font: var(--a-weight-head) 21px/1.2 var(--a-font-head); } .looks { display: flex; flex-wrap: wrap; gap: 6px; }
h2 { margin: 0 0 16px; font: var(--a-weight-head) var(--a-size-head)/var(--a-leading-head) var(--a-font-head); font-stretch: var(--a-stretch-head); letter-spacing: var(--a-track-head); text-transform: var(--a-case-head); }
p { margin: 0 0 12px; } .why { margin-bottom: 20px; } .says { margin: 16px 0 0; } dl { margin: 24px 0 0; border-top: var(--a-hair) solid var(--a-ink); } dl > div { display: flex; align-items: center; justify-content: space-between; min-height: var(--a-hit); border-bottom: var(--a-hair) solid var(--a-line); } dt { color: var(--a-quiet); } dd { margin: 0; }
.root:not([data-old]) .old, .root[data-old] :is(.new, .looks) { display: none; }
@media (min-width: 1000px) { [data-place="page"] { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 56px; } .over { grid-column: 1 / -1; } }
@media (max-width: 700px) { [data-place="page"] { padding: 16px; } }"""
PT = {"months": "janeiro, fevereiro, março, abril, maio, junho, julho, agosto, setembro, outubro, novembro, dezembro", "days": "Segunda-feira Terça-feira Quarta-feira Quinta-feira Sexta-feira Sábado Domingo"}


def sheet_of(look: str) -> tuple[str, str]:
    """(the faces, the rest) of a theme: its tokens and the base."""
    home = UI / "fronts" / look
    faces = "".join(re.findall(r"@font-face\s*\{[^}]*\}\s*", (home / "components.css").read_text("utf-8")))
    faces = re.sub(r"url\([\"']?(fonts/[^)\"']+)[\"']?\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((home / m[1]).read_bytes()).decode(), faces)
    read = lambda name: (ROOT / name).read_text("utf-8")
    return faces, (home / "design" / "tokens.css").read_text("utf-8") + board_base.base_of(f"ui/fronts/{look}", sorted(PARTS), read, page=False)


def page() -> str:
    sheets = {n: sheet_of(n) for n in LOOKS}
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "month.css", "date.css"))
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in ("hang", "said", "entry", "calendar", *PARTS))])
    styles = "".join(f'<style data-look="{n}" media="{"all" if n == "rcl" else "not all"}">{board_build.small(css)}</style>\n' for n, (_, css) in sheets.items())
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-17.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Month, and date</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small("".join(f for f, _ in sheets.values()))}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}</style>
{styles}<style>{board_build.small(OWN)}</style><div class="root" id="root" data-cell="page">{BODY}</div></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id), begins = $('begins'), visit = root.querySelector('[name="visit"]');
const look = name => {{ for (const s of root.querySelectorAll('style[data-look]')) s.media = s.dataset.look === name ? 'all' : 'not all'; for (const b of root.querySelectorAll('[data-look-to]')) b.setAttribute('aria-pressed', b.dataset.lookTo === name); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
if ((asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : '')) === 'dense') host.dataset.size = 'dense';
if (asked.has('old')) $('root').setAttribute('data-old', '');
look(asked.get('look') ?? 'rcl'); root.addEventListener('click', e => {{ const to = e.target.closest('[data-look-to]'); if (to) look(to.dataset.lookTo); }});
// the words and the first day of the week are of the app: here it writes them before the library looks
const pt = {json.dumps(PT, ensure_ascii=False)}, week = +(asked.get('week') ?? 1);
for (const days of root.querySelectorAll('[data-el="days"]')) {{
  const heads = [...days.querySelectorAll('th')];
  if (asked.get('lang') === 'pt') {{ heads.forEach((th, i) => {{ th.abbr = pt.days.split(' ')[i]; th.textContent = th.abbr.slice(0, 3); }}); Object.assign(days.dataset, {{ months: pt.months, title: '{{month}} de {{year}}', name: '{{weekday}}, {{day}} de {{month}} de {{year}}', picked: '{{date}}, escolhido', today: '{{date}}, hoje' }}); }}
  heads[0].parentElement.append(...heads.slice(0, week - 1)); // 7: Sunday is the first one
}}
$core.mount(root);
const long = day => day && new Date(`${{day}}T00:00Z`).toLocaleDateString('en-GB', {{ weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }});
const tell = () => {{ $('says').textContent = visit.value ? `We come on ${{long(visit.value)}}.` : ''; $('begins-says').textContent = begins.validity.valid && begins.value ? long(begins.value) : 'Not decided'; }};
for (const type of ['input', 'change']) root.addEventListener(type, tell);
if (asked.has('typed')) {{ begins.value = asked.get('typed'); for (const type of ['input', 'change']) begins.dispatchEvent(new Event(type, {{ bubbles: true }})); }}
tell();
if (asked.has('open')) root.querySelector('[data-part="date"] > [data-el="opener"]').click();
setTimeout(() => {{ host.dataset.ready = ''; }}, 100);
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "one-day.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/one-day.html is old: python3 docs/plans/ar-18/build-17.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
