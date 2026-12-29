#!/usr/bin/env python3
"""The page of AR-18.3, to press: tag-pick.html, an invented invoice program in rcl with tags and two fields to search and pick in, for a finger or dense. One file, no request.

    python3 docs/plans/ar-18/build-3.py            writes
    python3 docs/plans/ar-18/build-3.py --check    exit 1 when the page is not what this script gives

The first field has 500 answers in the page. The second one asks an app that needs 1.2 s for each answer; ?wait=<ms> is another time.
The address picks: tag-pick.html?size=dense&mode=dark&dir=rtl. The pictures: node docs/plans/ar-18/pictures-3.mjs
"""
import base64
import json
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "tag", "combobox")
SHEETS = ("components.css", "plain.css", "desk.css")
FIRST = ("Harbour", "North", "Évora", "Mill", "Garden", "River", "Station", "Old Town", "Hill", "Market")
KIND = ("School", "Bakery", "Press", "Clinic", "Library", "Workshop", "Theatre", "Print Shop", "Museum", "Bike Hire")
FIRMS = [f"{a} {b}{f' {n}' if n > 1 else ''}" for n in range(1, 6) for a in FIRST for b in KIND]        # 500, and no two are the same
GOODS = ["Paper, 80 g", "Paper, 120 g", "Paper, recycled", "Envelopes, small", "Envelopes, large", "Ink, black", "Ink, blue", "Binding, thread", "Binding, wire", "Posters, A2", "Posters, A1", "Labels, round", "Labels, square"]


def seek(name, words, wrong, wait, none, options="", more="", hint="") -> str:
    return (f'<div data-part="combobox" data-el="combobox" class="d-field"{more}><label data-el="label" class="k" for="{name}">{words}</label>'
            f'<div class="p-hold d-hold"><input data-el="input" class="q p-in d-in d-type" id="{name}" type="text" autocomplete="off" required><button type="button" data-el="open" class="d-open" aria-label="Show the list"></button></div><input data-el="value" name="{name}" autocomplete="off" hidden>'
            f'<p data-el="hint" class="k d-hint">{hint}</p><p data-el="error" class="k wrong d-foot" hidden>{wrong}</p>'
            f'<div data-el="box" class="d-box d-picks" popover="manual"><ul data-el="list" class="d-ones">{options}</ul><div data-el="said"><p data-el="wait" class="d-told" hidden>{wait}</p><p data-el="none" class="d-told" hidden>{none}</p></div></div></div>')


TAGS = "".join(f'<li data-part="tag" data-el="tag" class="d-tag"{f""" data-value="{value}" """.rstrip() if value else ""}><span data-el="words" class="d-word">{words}</span>{"""<button type="button" data-el="remove" class="d-cut" aria-label="Remove"></button>""" if value else ""}</li>'
               for value, words in ((None, "12 invoices"), ("late", "Late"), ("year", "This year"), ("big", "Over 1,000")))
OPTIONS = "".join(f'<li data-el="option" class="d-one" data-value="c{i}">{n}</li>' for i, n in enumerate(FIRMS, 1))
BODY = f"""
<header><h1 class="h">Invoices</h1>
<div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls"><button type="button" data-el="item" class="btn" value="finger" aria-checked="true">For a finger</button><button type="button" data-el="item" class="btn" value="dense">Dense</button></div></header>
<section id="tags"><ul data-el="tags" class="d-tags" aria-label="Filters that are on">{TAGS}</ul></section>
<section id="pick"><h2 class="d-name">New invoice</h2><form id="invoice" class="lines">
{seek("customer", "Customer", "Choose a customer from the list", "Looking for customers…", "No customer has these letters", OPTIONS, hint=f"One of {len(FIRMS)}")}
{seek("goods", "Goods", "Choose goods from the list", "Looking for goods…", "No goods have these letters", more=" data-asks", hint="From a slow server")}
<div class="ends"><button data-part="button" class="btn pri">Save</button><button data-part="button" class="btn" type="reset">Empty the form</button></div></form></section>
<p role="status" id="said" class="k"></p>
"""
OWN = """.page { box-sizing: border-box; min-height: 100vh; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 20px; padding: 20px 24px; background: var(--bg); color: var(--fg); font: var(--w-text) var(--t-text)/1.4 var(--sans); --back: color-mix(in srgb, var(--fg) 34%, var(--bg)); }
header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; } .sizes { display: flex; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
#pick, .lines { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; max-width: 420px; } .ends { display: flex; flex-wrap: wrap; gap: 8px; } #said { overflow-wrap: anywhere; }
@media (max-width: 600px) { .page { padding: 16px; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "combobox.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "table-by-hand.css").read_text("utf-8"), (HERE / "form-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    files = [UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)]
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-3.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Tags, and fields to search and pick in</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><main class="page">{BODY}</main></template></div>
<script>
'use strict';
{{
{board_build.joined(files)}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), size = root.getElementById('size'), said = root.getElementById('said');
const set = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
const first = asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger'); set(first); for (const item of size.children) item.setAttribute('aria-checked', item.value === first);
size.addEventListener('partchange', e => set(e.detail.value));
root.getElementById('tags').addEventListener('partchange', e => {{ said.textContent = `Taken away: ${{e.detail.value}}`; }});
// the slow server: it knows its goods by their words, and an answer to an old question writes nothing
const GOODS = {json.dumps(GOODS, ensure_ascii=False)}, WAIT = +(asked.get('wait') ?? 1200), list = root.querySelector('[data-asks] [data-el="list"]');
root.querySelector('[data-asks]').addEventListener('partchange', ({{ detail: {{ text, signal }} }}) => {{
  if (text !== undefined) setTimeout(() => {{
    if (signal.aborted) return;
    list.replaceChildren(...GOODS.filter(g => g.toLowerCase().includes(text.trim().toLowerCase())).map(g => {{ const li = document.createElement('li'); li.dataset.el = 'option'; li.className = 'd-one'; li.dataset.value = g.toLowerCase().replace(/\\W+/g, '-'); li.textContent = g; return li; }}));
    list.removeAttribute('aria-busy');
  }}, WAIT);
}});
root.getElementById('invoice').addEventListener('submit', e => {{ e.preventDefault(); said.textContent = `Sent: ${{new URLSearchParams(new FormData(e.target))}}`; }});
$core.mount(root);
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "tag-pick.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/tag-pick.html is old: python3 docs/plans/ar-18/build-3.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
