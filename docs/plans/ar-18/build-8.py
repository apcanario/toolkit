#!/usr/bin/env python3
"""The page of AR-18.8, to press: waiting.html, two jobs with a bar and two waits with no known end in rcl, for a finger or dense. One file, no request.

    python3 docs/plans/ar-18/build-8.py            writes
    python3 docs/plans/ar-18/build-8.py --check    exit 1 when the page is not what this script gives

"Let it fail" gives the next ones a bad end. The line at the foot says what a screen reader hears.
The address picks: waiting.html?size=dense&mode=dark&dir=rtl. The pictures: node docs/plans/ar-18/pictures-8.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "progress", "waiting")
SHEETS = ("components.css", "plain.css", "desk.css")


def said(start, done, failed) -> str:
    return f'<p data-el="said" class="d-tell" role="status"><span data-el="start" hidden>{start}</span><span data-el="done" hidden>{done}</span><span data-el="failed" class="d-bad" hidden>{failed}</span></p>'


def way(name, words, amount, *lines) -> str:
    return f'<div data-part="progress" data-el="progress" class="d-way" id="{name}"><label data-el="label" class="d-what" for="{name}-bar">{words}</label><span data-el="value" class="d-far"></span><progress data-el="bar" class="d-fill" id="{name}-bar"{amount}></progress>{said(*lines)}</div>'


def wait(name, more, *lines) -> str:
    return f'<div data-part="waiting" data-el="waiting" class="d-wait" id="{name}"{more}><span data-el="sign" class="d-beat" aria-hidden="true" hidden></span>{said(*lines)}</div>'


go = lambda name, words: f'<button type="button" data-part="button" class="btn" data-go="{name}">{words}</button>'
BODY = f"""
<header><h1 class="h">Progress and waiting</h1>
<div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls"><button type="button" data-el="item" class="btn" value="finger" aria-checked="true">For a finger</button><button type="button" data-el="item" class="btn" value="dense">Dense</button></div></header>
<button type="button" data-part="button" class="btn rep" id="bad" aria-pressed="false">Let it fail</button>
<section id="known">{way("files", "Files for July", ' max="12" value="0"', "Sending 12 files", "12 files are sent", "Stopped after 5 files. The others are still here")}{go("files", "Send 12 files")}</section>
<section id="unknown">{way("report", "Report for the year", "", "Making the report", "The report is there", "The report was not made. Try it again")}{go("report", "Make the report")}</section>
<section id="row"><div class="beside">{go("address", "Look for the address")}{wait("address", "", "Looking for the address", "The address is there", "No answer. Try it again")}</div><p id="found" class="d-tell"></p></section>
<section id="area">{go("invoices", "Load the invoices")}{wait("invoices", ' data-area data-region="list"', "The invoices are on their way", "3 invoices are there", "The invoices did not come. Load them again")}<ul id="list" class="rows" aria-label="Invoices"></ul></section>
<p id="heard" class="k">A screen reader says: <span></span></p>
"""
OWN = """.page { box-sizing: border-box; min-height: 100vh; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 28px; padding: 24px; background: var(--bg); color: var(--fg); font: var(--w-text) var(--t-text)/1.4 var(--sans); --back: color-mix(in srgb, var(--fg) 34%, var(--bg)); }
header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; } .sizes { display: flex; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
section { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; } .btn { justify-self: start; } .beside { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; } #found:empty { display: none; }
.rows { margin: 0; padding: 0; list-style: none; } .rows > li { display: flex; justify-content: space-between; gap: 16px; padding: 10px 0; border-top: var(--hair) solid var(--line); font-size: var(--t-row); } .rows > li:last-child { border-bottom: var(--hair) solid var(--line); } .rows:empty { display: none; } #heard { min-height: 3em; }
@media (max-width: 600px) { .page { padding: 16px; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "waiting.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8")])
    files = [UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)]
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-8.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Progress and waiting</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><main class="page">{BODY}</main></template></div>
<script>
'use strict';
{{
{board_build.joined(files)}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), size = root.getElementById('size');
const set = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
const first = asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger'); set(first); for (const item of size.children) item.setAttribute('aria-checked', item.value === first);
size.addEventListener('partchange', e => set(e.detail.value));
// an invented app: it says how far it is and what became of it, and nothing else
const one = id => root.getElementById(id), bad = one('bad'), fails = () => bad.getAttribute('aria-pressed') === 'true', SLOW = +(asked.get('slow') ?? 1), after = (ms, f) => setTimeout(f, ms * SLOW), end = (id, no) => {{ one(id).dataset.is = no ? 'failed' : 'done'; }};
const count = n => {{ one('files-bar').value = n; one('files').querySelector('[data-el="value"]').textContent = `${{n}} of 12`; }};
const DO = {{
  files() {{ count(0); const no = fails(), next = n => {{ count(n); if (no && n === 5 || n === 12) end('files', no); else after(400, () => next(n + 1)); }}; after(400, () => next(1)); }},
  report() {{ one('report-bar').removeAttribute('value'); after(5000, () => end('report', fails())); }},
  address() {{ one('found').textContent = ''; after(2600, () => {{ if (!fails()) one('found').textContent = '14 Mill Lane, Porto'; end('address', fails()); }}); }},
  invoices() {{ one('list').replaceChildren(); after(3000, () => {{ if (!fails()) one('list').replaceChildren(...[['Mill Bakery', '240'], ['North Garage', '1,180'], ['Harbour School', '75']].map(words => {{ const li = document.createElement('li'); li.append(...words.map(w => {{ const s = document.createElement('span'); s.textContent = w; return s; }})); return li; }})); end('invoices', fails()); }}); }},
}};
root.addEventListener('click', e => {{ const id = e.target.closest('[data-go]')?.dataset.go; if (!id || one(id).dataset.is === 'work') return; DO[id](); one(id).dataset.is = 'work'; }});
const said = one('heard').querySelector('span'), last = new Map();
new MutationObserver(() => {{ for (const el of root.querySelectorAll('[role="status"]')) {{ const now = [...el.children].filter(e => !e.hidden).map(e => e.textContent).join(' '); if (now !== (last.get(el) ?? '')) {{ last.set(el, now); if (now) said.textContent = `“${{now}}”`; }} }} }}).observe(root, {{ subtree: true, attributes: true, attributeFilter: ['hidden'] }});
count(0);
$core.mount(root);
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "waiting.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/waiting.html is old: python3 docs/plans/ar-18/build-8.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
