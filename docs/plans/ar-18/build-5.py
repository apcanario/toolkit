#!/usr/bin/env python3
"""The page of AR-18.5, to press: side-crumbs.html, an invented invoice program in rcl with its main menu at the side and the way back up, for a finger or dense. One file, no request.

    python3 docs/plans/ar-18/build-5.py            writes
    python3 docs/plans/ar-18/build-5.py --check    exit 1 when the page is not what this script gives

From 1200 px the menu stands in full, from 700 px as a rail, and under that it lies over the page; what a person chose is kept. The address picks: side-crumbs.html?size=dense&mode=dark&dir=rtl&rail=1. The pictures: node docs/plans/ar-18/pictures-5.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "menu", "tooltip", "top-bar", "side-nav", "breadcrumbs")
SHEETS = ("components.css", "plain.css", "desk.css")
SIGNS = {
    "Menu": "M3 3.5h14v13H3zM8 3.5v13", "Today": "M3 5h14v12H3zM3 9h14M7 2.5V5M13 2.5V5", "Invoices": "M5 2.5h10v15H5zM8 7h4M8 10h4", "Customers": "M10 3a3.2 3.2 0 1 1 0 6.4A3.2 3.2 0 0 1 10 3zM3.5 17v-4.5h13V17",
    "Goods": "M3 6.5 10 3l7 3.5v7L10 17l-7-3.5zM3 6.5l7 3.5 7-3.5M10 10v7", "Reports": "M3 17V9h4v8M8 17V3h4v14M13 17v-6h4v6", "Settings": "M3 6h14M3 14h14M7 3.5v5M13 11.5v5",
}
MENU = ("Today", "Invoices", ("Customers", ("All customers", "Groups", "Letters")), "Goods", ("Reports", ("By month", "By customer", "Not paid")), "Settings")
HERE_IS = "Groups"  # the invoice stands under it, so the mark is "true" and not "page"


def row(name: str) -> str:
    return f'<span data-el="sign" class="d-draw" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="{SIGNS[name]}"/></svg></span><span data-el="words" class="d-say">{name}</span>'


def link(name: str, inner: str, more: str = "") -> str:
    current = ' aria-current="true"' if name == HERE_IS else ""
    return f'<li data-el="entry"><a data-el="link" class="d-go{more}" href="#{name.lower().replace(" ", "-")}"{current}>{inner}</a></li>'


def entry(one) -> str:
    if isinstance(one, str):
        return link(one, row(one))
    name, under = one
    return (f'<li data-el="group"><button type="button" data-el="head" class="d-go d-lid" aria-expanded="{str(HERE_IS in under).lower()}">{row(name)}</button>'
            f'<div data-el="body" class="d-under" id="of-{name.lower()}"><p data-el="title" class="d-lede">{name}</p><ul data-el="list">{"".join(link(n, n, " d-sub") for n in under)}</ul></div></li>')


UP = ("Tern", "Customers", "Groups", "Bakeries", "Mill Bakery")
up = lambda name: f'<li data-el="step" class="d-step"><a data-el="link" class="d-up" href="#{name.lower().replace(" ", "-")}">{name}</a></li>'
CRUMBS = (f'<nav data-part="breadcrumbs" data-el="breadcrumbs" class="d-path" id="way" aria-label="Breadcrumb"><ol data-el="path" class="d-steps">{up(UP[0])}'
          f'<li data-el="step" class="d-step"><button type="button" data-el="open" class="d-gap" popovertarget="between" aria-label="3 steps between" aria-expanded="false" data-away></button><ol data-el="fold" class="d-mid" id="between">{"".join(up(n) for n in UP[1:4])}</ol></li>'
          f'{up(UP[4])}<li data-el="step" class="d-step"><span data-el="here" class="d-now" aria-current="page">Invoice 1042</span></li></ol></nav>')
LINES = (("Bread, rye", "40", "118.00"), ("Rolls, white", "120", "66.00"), ("Cake, plum", "6", "92.40"), ("Delivery", "1", "12.00"))
BODY = f"""
<header data-part="top-bar" data-el="top-bar" class="d-top" id="bar"><a data-el="skip" class="d-skip" href="#content">To the content</a><button type="button" data-el="opener" class="d-tab" id="opener" popovertarget="menu" aria-label="Menu" aria-expanded="false" data-away><i class="bars"></i></button><a data-el="name" class="d-home" href="#today">Tern</a>
<div data-el="end" class="d-end"><button type="button" data-el="tool" class="d-tab" popovertarget="account">Account</button></div></header>
<div data-part="menu" data-el="menu" class="d-box d-menu" id="account" popover><button type="button" data-el="item" class="d-item" value="settings">Settings</button><button type="button" data-el="item" class="d-item" value="out">Sign out</button></div>
<div class="frame">
<nav data-part="side-nav" data-el="side-nav" class="d-side" id="menu" aria-label="Main" data-side="(min-width: 700px)"><button type="button" data-el="rail" class="d-go d-thin" aria-expanded="true">{row("Menu")}</button><button type="button" data-el="close" class="d-go d-shut">Close</button>
<ul data-el="list" class="d-list-in">{"".join(entry(one) for one in MENU)}</ul></nav>
<main class="page" id="content">
<div class="over">{CRUMBS}<div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls"><button type="button" data-el="item" class="btn" value="finger" aria-checked="true">For a finger</button><button type="button" data-el="item" class="btn" value="dense">Dense</button></div></div>
<h1 class="h">Invoice 1042</h1>
<table class="lines"><caption>What Mill Bakery sold</caption><thead><tr><th scope="col">Goods</th><th scope="col">Number</th><th scope="col">Price</th></tr></thead><tbody>{"".join(f"<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>" for a, b, c in LINES)}</tbody></table>
<p role="status" id="said"></p>
</main></div>
"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); --side-nav-top: 57px; } :host([data-size="dense"]) .root { --side-nav-top: 37px; }
.frame { display: grid; grid-template-columns: auto minmax(0, 1fr); }
@media (max-width: 699.98px) { .frame { grid-template-columns: minmax(0, 1fr); } }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 20px; padding: 20px 24px; font: var(--w-text) var(--t-row)/1.4 var(--sans); } .page:focus-visible { outline: 2px solid var(--red); outline-offset: -4px; }
.over { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 8px 24px; } .over > .d-path { margin-inline-start: -8px; } .sizes { display: flex; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.bars { width: 20px; height: 14px; background: linear-gradient(currentColor, currentColor) 0 0 / 100% 2px no-repeat, linear-gradient(currentColor, currentColor) 0 50% / 100% 2px no-repeat, linear-gradient(currentColor, currentColor) 0 100% / 100% 2px no-repeat; }
.lines { max-width: 640px; border-collapse: collapse; } .lines caption { padding-bottom: 8px; text-align: start; } .lines :is(th, td) { padding: 10px 0; border-top: var(--hair) solid var(--line); text-align: end; font-weight: var(--w-text); } .lines thead th { border-top-color: var(--fg); font-weight: 400; } .lines :is(th, td):first-child { text-align: start; } #said { margin: 0; }
@media (max-width: 899.98px) { .over { grid-template-columns: minmax(0, 1fr); } } @media (max-width: 600px) { .page { padding: 16px; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "top-bar.css", "side-nav.css", "breadcrumbs.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    files = [UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)]
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-5.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>A menu at the side, and the way back up</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><div class="root">{BODY}</div></template></div>
<script>
'use strict';
{{
{board_build.joined(files)}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), size = root.getElementById('size'), said = root.getElementById('said'), menu = root.getElementById('menu');
const set = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
const first = asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger'); set(first); for (const item of size.children) item.setAttribute('aria-checked', item.value === first);
size.addEventListener('partchange', e => set(e.detail.value));
// the rail: what a person chose is kept, else the width of the window says it
const KEY = 'tern-rail', wide = matchMedia('(min-width: 1200px)'), kept = () => asked.get('rail') ?? localStorage.getItem(KEY), rail = () => menu.toggleAttribute('data-rail', kept() === null ? !wide.matches : kept() === '1');
rail(); wide.addEventListener('change', rail);
menu.addEventListener('partchange', e => {{ if (e.target === menu && 'rail' in e.detail) {{ asked.delete('rail'); localStorage.setItem(KEY, e.detail.rail ? '1' : '0'); }} }});
// an app that draws its pages itself: it moves the mark, and the menu follows
root.addEventListener('click', e => {{
  const link = e.target.closest('a:not([data-el="skip"])');
  if (!link) return;
  e.preventDefault();
  if (menu.contains(link)) for (const one of menu.querySelectorAll('a')) if (one === link) one.setAttribute('aria-current', 'page'); else one.removeAttribute('aria-current');
  said.textContent = `You went to: ${{link.textContent.trim()}}`;
}});
host.dataset.ready = ''; $core.mount(root);
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "side-crumbs.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/side-crumbs.html is old: python3 docs/plans/ar-18/build-5.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
