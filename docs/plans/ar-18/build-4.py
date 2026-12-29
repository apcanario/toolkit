#!/usr/bin/env python3
"""The page of AR-18.4, to press: many-bar.html, an invented invoice program in rcl with a bar at its top and two fields to pick many in, for a finger or dense. One file, no request.

    python3 docs/plans/ar-18/build-4.py            writes
    python3 docs/plans/ar-18/build-4.py --check    exit 1 when the page is not what this script gives

The first field has 500 answers in the page. The second one asks an app that needs 1.2 s for each answer; ?wait=<ms> is another time.
The address picks: many-bar.html?size=dense&mode=dark&dir=rtl. The pictures: node docs/plans/ar-18/pictures-4.mjs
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

PARTS = ("button", "choice", "menu", "tooltip", "multiselect", "top-bar")
SHEETS = ("components.css", "plain.css", "desk.css")
FIRST = ("Harbour", "North", "Évora", "Mill", "Garden", "River", "Station", "Old Town", "Hill", "Market")
KIND = ("School", "Bakery", "Press", "Clinic", "Library", "Workshop", "Theatre", "Print Shop", "Museum", "Bike Hire")
FIRMS = [f"{a} {b}{f' {n}' if n > 1 else ''}" for n in range(1, 6) for a in FIRST for b in KIND]        # 500, and no two are the same
GOODS = ["Paper, 80 g", "Paper, 120 g", "Paper, recycled", "Envelopes, small", "Envelopes, large", "Ink, black", "Ink, blue", "Binding, thread", "Binding, wire", "Posters, A2", "Posters, A1", "Labels, round", "Labels, square"]


def many(name, words, wrong, wait, none, options="", more="", hint="", value="") -> str:
    return (f'<div data-part="multiselect" data-el="multiselect" class="d-field" data-text="{{count}} picked"{more}><label data-el="label" class="k" for="{name}">{words}</label>'
            f'<div class="p-hold d-hold"><input data-el="input" class="q p-in d-in d-type" id="{name}" type="text" autocomplete="off" required><span data-el="count" class="d-count" hidden>0 picked</span><button type="button" data-el="open" class="d-open" aria-label="Show the list"></button></div><textarea data-el="value" name="{name}" autocomplete="off" hidden>{value}</textarea>'
            f'<p data-el="names" class="d-names" hidden></p><p data-el="hint" class="k d-hint">{hint}</p><p data-el="error" class="k wrong d-foot" hidden>{wrong}</p>'
            f'<div data-el="box" class="d-box d-picks" popover="manual"><ul data-el="list" class="d-ones">{options}</ul><div data-el="said"><p data-el="wait" class="d-told" hidden>{wait}</p><p data-el="none" class="d-told" hidden>{none}</p></div>'
            f'<div data-el="acts" class="d-acts"><button type="button" data-el="all" class="d-act">Pick all of these</button><button type="button" data-el="clear" class="d-act">Pick none</button></div></div></div>')


PAGES = ("Today", "Invoices", "Customers", "Goods", "Reports")
LINKS = "".join(f'<a data-el="link" class="d-tab" href="#{p.lower()}"{""" aria-current="page" """.rstrip() if p == "Reports" else ""}>{p}</a>' for p in PAGES)
OPTIONS = "".join(f'<li data-el="option" class="d-one d-tick" data-value="c{i}">{n}</li>' for i, n in enumerate(FIRMS, 1))
BODY = f"""
<header data-part="top-bar" data-el="top-bar" class="d-top" id="bar"><a data-el="skip" class="d-skip" href="#content">To the content</a><a data-el="name" class="d-home" href="#today">Tern</a>
<button type="button" data-el="open" class="d-tab d-fold" popovertarget="pages" data-away>Pages: <span data-el="now" class="d-here"></span></button><nav data-el="fold" class="d-pages" id="pages" aria-label="Pages">{LINKS}</nav>
<button type="button" data-el="open" class="d-tab d-sign" popovertarget="find" aria-label="Search" data-away><i class="p-lens"></i></button><form data-el="fold" class="d-find" id="find" role="search" aria-label="All of Tern"><div class="p-hold"><input data-el="input" class="q p-in p-find d-in" type="search" name="words" aria-label="Search"><i class="p-lens"></i></div></form>
<div data-el="end" class="d-end"><button type="button" data-el="tool" class="d-tab" id="help" aria-label="Help" aria-describedby="help-words">?</button><button type="button" data-el="tool" class="d-tab" popovertarget="account">Account</button></div></header>
<div data-part="tooltip" data-el="tooltip" class="d-box d-tip" id="help-words" popover="manual">How a report is made</div>
<div data-part="menu" data-el="menu" class="d-box d-menu" id="account" popover><button type="button" data-el="item" class="d-item" value="settings">Settings</button><button type="button" data-el="item" class="d-item" value="out">Sign out</button></div>
<main class="page" id="content">
<div class="over"><h1 class="h" id="title">Reports</h1><div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls"><button type="button" data-el="item" class="btn" value="finger" aria-checked="true">For a finger</button><button type="button" data-el="item" class="btn" value="dense">Dense</button></div></div>
<section id="pick"><h2 class="d-name">New report</h2><form id="report" class="lines">
{many("customers", "Customers", "Pick one or more customers from the list", "Looking for customers…", "No customer has these letters", OPTIONS, hint=f"Some of {len(FIRMS)}")}
{many("goods", "Goods", "Pick one or more goods from the list", "Looking for goods…", "No goods have these letters", more=" data-asks", hint="From a slow server")}
<div class="ends"><button data-part="button" class="btn pri">Make the report</button><button data-part="button" class="btn" type="reset">Empty the form</button></div></form></section>
<p role="status" id="said" class="k"></p>
</main>
"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); --back: color-mix(in srgb, var(--fg) 34%, var(--bg)); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 20px; padding: 20px 24px; font: var(--w-text) var(--t-text)/1.4 var(--sans); } .page:focus-visible { outline: 2px solid var(--red); outline-offset: -4px; }
.over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; } .sizes { display: flex; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
#pick, .lines { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; max-width: 420px; } .ends { display: flex; flex-wrap: wrap; gap: 8px; } #said { overflow-wrap: anywhere; }
@media (max-width: 600px) { .page { padding: 16px; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "multiselect.css", "top-bar.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "form-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    files = [UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)]
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-4.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>A bar at the top, and fields to pick many in</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><div class="root">{BODY}</div></template></div>
<script>
'use strict';
{{
{board_build.joined(files)}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), size = root.getElementById('size'), said = root.getElementById('said');
const set = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
const first = asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger'); set(first); for (const item of size.children) item.setAttribute('aria-checked', item.value === first);
size.addEventListener('partchange', e => set(e.detail.value));
// an app that draws its pages itself: it moves the mark, and the bar follows
root.getElementById('pages').addEventListener('click', e => {{
  const link = e.target.closest('a');
  if (!link) return;
  e.preventDefault();
  for (const one of root.querySelectorAll('#pages a')) if (one === link) one.setAttribute('aria-current', 'page'); else one.removeAttribute('aria-current');
  root.getElementById('title').textContent = link.textContent;
}});
root.querySelector('[data-el="name"]').addEventListener('click', e => e.preventDefault());
root.getElementById('find').addEventListener('submit', e => {{ e.preventDefault(); said.textContent = `You look for: ${{new FormData(e.target).get('words')}}`; }});
root.getElementById('account').addEventListener('partchange', e => {{ if (e.detail.value) said.textContent = `You took: ${{e.detail.value}}`; }});
// the slow server: it knows its goods by their words, and an answer to an old question writes nothing
const GOODS = {json.dumps(GOODS, ensure_ascii=False)}, WAIT = +(asked.get('wait') ?? 1200), list = root.querySelector('[data-asks] [data-el="list"]');
root.querySelector('[data-asks]').addEventListener('partchange', ({{ detail: {{ text, signal }} }}) => {{
  if (text !== undefined) setTimeout(() => {{
    if (signal.aborted) return;
    list.replaceChildren(...GOODS.filter(g => g.toLowerCase().includes(text.trim().toLowerCase())).map(g => {{ const li = document.createElement('li'); li.dataset.el = 'option'; li.className = 'd-one d-tick'; li.dataset.value = g.toLowerCase().replace(/\\W+/g, '-'); li.textContent = g; return li; }}));
    list.removeAttribute('aria-busy');
  }}, WAIT);
}});
root.getElementById('report').addEventListener('submit', e => {{ e.preventDefault(); said.textContent = `Sent: ${{new URLSearchParams(new FormData(e.target))}}`; }});
host.dataset.ready = ''; $core.mount(root);
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "many-bar.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/many-bar.html is old: python3 docs/plans/ar-18/build-4.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
