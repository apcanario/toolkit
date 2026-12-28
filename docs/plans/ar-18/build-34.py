#!/usr/bin/env python3
"""The page of AR-18.34, to press: levels-rules.html, the costs and the invoices of a bakery. A table in levels and filter rules, drawn by the base in four themes. One file, no request.

    python3 docs/plans/ar-18/build-34.py            writes
    python3 docs/plans/ar-18/build-34.py --check    exit 1 when the page is not what this script gives

The address picks: levels-rules.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&open=flour,vans&rules=none&late=fault (look: rcl, esc, portfolio, grv; old: before this step, a flat table and a list with no filter; open: these rows are open; rules: none; late: what is in "Vans" never comes, or does not come). The pictures: node docs/plans/ar-18/pictures-34.mjs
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

LOOKS, PARTS = ("rcl", "esc", "portfolio", "grv"), ("button", "table-in-levels", "filter-rules")
bare = lambda part: (UI / "lib" / "parts" / f"{part}.html").read_text("utf-8").strip()
COSTS = (("kitchen", 1, "Kitchen", 9400, 7150), ("flour", 2, "Flour", 6200, 4900), ("rye", 3, "Rye", 3800, 3100), ("spelt", 3, "Spelt", 2400, 1800), ("butter", 2, "Butter", 3200, 2250), ("vans", 1, "Vans", 4000, 4380), ("rent", 1, "Rent", 12000, 9000), ("people", 1, "People", 48000, 41200), ("ovens", 2, "At the ovens", 31000, 26900), ("counter", 2, "At the counter", 17000, 14300))
INVOICES = (("1042", "Mill Bakery", "open", 240), ("1041", "Harbour School", "paid", 75.5), ("1039", "North Garage", "open", 1180), ("1036", "Mill Bakery", "paid", 310), ("1034", "West Clinic", "late", 96.2), ("1031", "Quay kiosk", "open", 42), ("1028", "West Clinic", "open", 128.4))
money = lambda n: f"{n:,.0f}".replace("-", "−")
cells = lambda plan, spent: "".join(f"<td data-number>{money(n)}</td>" for n in (plan, spent, plan - spent))
LATE = ' <span data-el="waits" hidden>On its way</span><span data-el="fault" hidden>It did not come</span>'


def row(value: str, level: int, name: str, plan: int, spent: int) -> str:
    parent = value in ("kitchen", "flour", "vans", "people")
    return f'<tr data-el="row" data-value="{value}" aria-level="{level}"{" aria-expanded=" + chr(34) + "false" + chr(34) if parent else ""}><th scope="row" data-el="name"><span data-el="turn"></span>{name}{LATE if value == "vans" else ""}</th>{cells(plan, spent)}</tr>'


TABLE = re.sub(r"<tbody>.*</tbody>", lambda _: "<tbody>" + "".join(row(*c) for c in COSTS) + "</tbody>", bare("table-in-levels"), flags=re.S).replace('data-el="table-in-levels"', 'data-el="table-in-levels" id="costs"')
RULES = bare("filter-rules").replace('data-el="filter-rules"', 'data-el="filter-rules" id="rules"')
LIST = "".join(f'<li data-price="{p}" data-state="{s}" data-customer="{c}"><span>{n}</span><b>{c}</b><span>{s}</span><span>{p:,.2f}</span></li>' for n, c, s, p in INVOICES)
SWITCH = "".join(f'<button type="button" data-part="button" data-look-to="{n}">{n}</button>' for n in LOOKS)
BODY = f"""<main data-place="page"><div class="over"><p>Bakery</p><div class="looks" role="group" aria-label="Theme">{SWITCH}</div></div>
<section class="new">{TABLE}</section>
<section class="old"><h2>Costs of this year</h2><ul class="flat">{"".join(f"<li><b>{name}</b><span>{money(plan)}</span><span>{money(spent)}</span></li>" for _, _, name, plan, spent in COSTS)}</ul></section>
<section><h2 class="old">Invoices</h2><div class="new">{RULES}</div><ul class="found" id="found">{LIST}</ul></section></main>"""
OWN = """[data-place="page"] { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: calc(48px - 16px * var(--a-dense)); min-height: 100vh; padding: 32px; background: var(--a-page); color: var(--a-ink); font: var(--a-weight) var(--a-size)/1.4 var(--a-font); }
.over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; padding-bottom: 16px; border-bottom: var(--a-hair) solid var(--a-ink); } .over p { margin: 0; font: var(--a-weight-head) 21px/1.2 var(--a-font-head); } .looks { display: flex; flex-wrap: wrap; gap: 6px; }
h2 { margin: 0 0 12px; font: var(--a-weight-head) var(--a-size-head)/1.2 var(--a-font-head); } .found, .flat { margin: 24px 0 0; padding: 0; list-style: none; border-top: var(--a-hair) solid var(--a-ink); } .flat { margin-top: 0; } .found li, .flat li { display: grid; grid-template-columns: 4em minmax(0, 1fr) 4em 6em; align-items: center; min-height: var(--a-hit); border-bottom: var(--a-hair) solid var(--a-line); } .flat li { grid-template-columns: minmax(0, 1fr) 5em 5em; } li[hidden] { display: none !important; }
:is(.found, .flat) :is(span, b) { font-weight: var(--a-weight); } :is(.found, .flat) span { font-family: var(--a-font-data); font-size: var(--a-size-small); } :is(.found, .flat) span:last-child, .flat span { text-align: end; font-variant-numeric: tabular-nums; }
.root:not([data-old]) .old, .root[data-old] :is(.new, .looks) { display: none; }
@media (min-width: 1200px) { [data-place="page"] { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 56px; } .over { grid-column: 1 / -1; } }
@media (max-width: 700px) { [data-place="page"] { padding: 16px; } .found li { grid-template-columns: 3.4em minmax(0, 1fr) 3em 5.4em; } }"""


def sheet_of(look: str) -> tuple[str, str]:
    """(the faces, the rest) of a theme: its tokens and the base."""
    home = UI / "fronts" / look
    faces = "".join(re.findall(r"@font-face\s*\{[^}]*\}\s*", (home / "components.css").read_text("utf-8")))
    faces = re.sub(r"url\([\"']?(fonts/[^)\"']+)[\"']?\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((home / m[1]).read_bytes()).decode(), faces)
    read = lambda name: (ROOT / name).read_text("utf-8")
    return faces, (home / "design" / "tokens.css").read_text("utf-8") + board_base.base_of(f"ui/fronts/{look}", sorted(PARTS), read, page=False)


def page() -> str:
    sheets = {n: sheet_of(n) for n in LOOKS}
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "table-in-levels.css", "filter-rules.css"))
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)])
    styles = "".join(f'<style data-look="{n}" media="{"all" if n == "rcl" else "not all"}">{board_build.small(css)}</style>\n' for n, (_, css) in sheets.items())
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-34.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Table in levels, and filter rules</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small("".join(f for f, _ in sheets.values()))}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}</style>
{styles}<style>{board_build.small(OWN)}</style><div class="root" id="root">{BODY}</div></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id), costs = $('costs'), rules = $('rules');
const look = name => {{ for (const s of root.querySelectorAll('style[data-look]')) s.media = s.dataset.look === name ? 'all' : 'not all'; for (const b of root.querySelectorAll('[data-look-to]')) b.setAttribute('aria-pressed', b.dataset.lookTo === name); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
if ((asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : '')) === 'dense') host.dataset.size = 'dense';
if (asked.has('old')) $('root').setAttribute('data-old', '');
look(asked.get('look') ?? 'rcl'); root.addEventListener('click', e => {{ const to = e.target.closest('[data-look-to]'); if (to) look(to.dataset.lookTo); }});
// the rows of the vans come when somebody asks for them
const later = {{ fault: () => Promise.reject(new Error('no')), wait: () => new Promise(() => {{}}) }}[asked.get('late')] ?? (() => new Promise(done => setTimeout(done, 900)));
costs.addEventListener('partchange', e => {{
  const {{ value, open, item }} = e.detail;
  if (value !== 'vans' || !open || item.dataset.here) return;
  e.detail.until = later().then(() => {{
    item.dataset.here = '';
    for (const [name, ...numbers] of [['Repairs', '1,400', '1,480', '−80'], ['Fuel', '2,600', '2,900', '−300']]) {{
      const row = item.cloneNode(true);
      for (const at of ['aria-expanded', 'aria-busy', 'data-here', 'hidden']) row.removeAttribute(at);
      row.dataset.value = name; row.setAttribute('aria-level', '2'); row.cells[0].replaceChildren(row.cells[0].firstElementChild, name); numbers.forEach((n, i) => {{ row.cells[i + 1].textContent = n; }});
      item.after(row);
    }}
  }});
}});
const TESTS = {{ more: (has, v) => +has > +v, less: (has, v) => +has < +v, is: (has, v) => has.toLowerCase() === v.toLowerCase(), not: (has, v) => has !== v, has: (has, v) => has.toLowerCase().includes(v.toLowerCase()), none: has => has === '' }};
const show = groups => {{ for (const one of $('found').children) one.hidden = groups.length > 0 && !groups.some(group => group.every(({{ what, test, value }}) => TESTS[test](one.dataset[what], value))); }};
rules.addEventListener('partchange', e => {{ if (e.detail.does !== 'add') show(e.detail.rules); }});
$core.mount(root);
if (!asked.has('old')) show($filter_rules.read(rules));
if (asked.get('rules') === 'none') {{ $filter_rules.fill(rules, []); show([]); }}
for (const value of (asked.get('open') ?? 'kitchen,flour').split(',').filter(Boolean)) costs.querySelector(`[data-value="${{value}}"] > th`).click();
setTimeout(() => {{ host.dataset.ready = ''; }}, 100);
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "levels-rules.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/levels-rules.html is old: python3 docs/plans/ar-18/build-34.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
