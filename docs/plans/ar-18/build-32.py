#!/usr/bin/env python3
"""The page of AR-18.32, to press: levels-products.html, a van of a firm that brings and fetches things: one visit, with the street that it goes to, and the way to the other products. Pick in levels and the product menu, in rcl. One file, no request.

    python3 docs/plans/ar-18/build-32.py            writes
    python3 docs/plans/ar-18/build-32.py --check    exit 1 when the page is not what this script gives

The address picks: levels-products.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&open=1&none=1&far=1&wrong=1&menu=1&all=1 (grey: the page with no colour; old: before this step, three selects one after the other and a line of links; open: the levels are open; none: no street yet; far: Lisbon was opened and its streets do not come; wrong: the form went with no street; menu: the products are open; all: all of them). The pictures: node docs/plans/ar-18/pictures-32.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "field", "top-bar", "pick-in-levels", "product-menu")
SHEETS = ("components.css", "plain.css", "extra.css", "desk.css")
PLACES = {
    "Portugal": {"Braga": ("Avenida Central", "Rua do Souto"), "Coimbra": ("Rua Ferreira Borges", "Rua Larga"), "Évora": ("Rua Cinco de Outubro",), "Faro": ("Rua de Santo António",), "Lisbon": (),
                 "Porto": ("Avenida dos Aliados", "Rua de Cedofeita", "Rua das Flores", "Rua Formosa", "Rua de Miragaia", "Rua do Almada", "Rua de Santa Catarina", "Rua de São Bento")},
    "Spain": {"Madrid": ("Calle de Alcalá", "Calle Mayor"), "Seville": ("Calle Sierpes",), "Vigo": ("Rúa do Príncipe",)},
    "France": {"Lyon": ("Rue de la République",), "Paris": ("Rue de Rivoli", "Rue Mouffetard")},
    "Italy": {"Rome": ("Via Appia", "Via del Corso")},
}
OFF = {"Rua de Miragaia"}
MINE = (("Tern", "Visits and vans", True), ("Kite", "Orders of the shop", False), ("Heron", "Goods in the store", False), ("Wren", "Pay and holidays", False))
REST = (("Plover", "Letters to customers", False), ("Swift", "Trips and receipts", False), ("Avocet", "Contracts", False))
option = lambda w: f'<button type="button" data-el="option" class="d-tread-in" value="{w}"{" aria-disabled=" + chr(34) + "true" + chr(34) if w in OFF else ""}>{w}</button>'
level = lambda name, of, words: f'<div data-el="level" class="d-tier"{f" data-of={chr(34)}{of}{chr(34)}" if of else ""}><p data-el="head" class="d-tier-name">{name}</p>{"".join(map(option, words))}</div>'
LEVELS = level("Country", "", PLACES) + "".join(level("Town", c, towns) + "".join(level("Street", t, streets) for t, streets in towns.items()) for c, towns in PLACES.items())
ware = lambda n, about, now: f'<li data-el="entry"><a data-el="link" class="d-ware" href="#{n.lower()}"{" aria-current=" + chr(34) + "true" + chr(34) if now else ""}><span data-el="name" class="d-ware-name">{n}</span><span data-el="about" class="d-ware-for">{about}</span></a></li>'
sizes = "".join(f'<button type="button" data-el="item" class="btn" value="{v}">{w}</button>' for v, w in (("finger", "For a finger"), ("dense", "Dense")))
picked = lambda w, on: f"<option{' selected' if w == on else ''}>{w}</option>"
old = lambda name, words, on: f'<label class="k">{name}<select class="q p-in">{"".join(picked(w, on) for w in words)}</select></label>'
BODY = f"""<header data-part="top-bar" data-el="top-bar" class="d-top" id="bar">
<a data-el="skip" class="d-skip" href="#content">To the content</a>
<div class="new" data-part="product-menu" data-el="product-menu" id="products"><button type="button" data-el="opener" class="d-nine" aria-label="Products"></button><nav data-el="box" class="d-box d-house" popover><ul data-el="list" class="d-wares">{"".join(ware(*p) for p in MINE)}</ul><button type="button" data-el="more" class="d-all-wares">All 7 products</button><ul data-el="rest" class="d-wares" hidden>{"".join(ware(*p) for p in REST)}</ul></nav></div>
<a data-el="name" class="d-home" href="#tern">Tern</a>
<button type="button" data-el="open" class="d-tab d-fold" popovertarget="pages" data-away>Pages: <span data-el="now" class="d-here"></span></button>
<nav data-el="fold" id="pages" class="d-pages" aria-label="Pages"><a data-el="link" class="d-tab" href="#visits" aria-current="page">Visits</a><a data-el="link" class="d-tab" href="#vans">Vans</a><a data-el="link" class="d-tab" href="#people">People</a></nav>
</header>
<nav class="old others" aria-label="Other products"><a href="#kite">Kite</a><a href="#heron">Heron</a><a href="#wren">Wren</a><a href="#plover">Plover</a><a href="#swift">Swift</a><a href="#avocet">Avocet</a></nav>
<main class="page" id="content">
<div class="over"><h1 class="h">Visit 318</h1><div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls">{sizes}</div></div>
<form id="visit" novalidate>
<div class="new d-field" data-part="field" data-el="field"><label data-el="label" class="k" for="street">Street</label>
<div data-part="pick-in-levels" data-el="pick-in-levels" id="levels"><input data-el="input" id="street" name="street" type="text" value="Rua das Flores" required><button type="button" data-el="opener" class="d-descent"><span data-el="empty" class="d-not-yet" hidden>Choose a street</span><span data-el="way" class="d-route"></span> <span data-el="last" class="d-finish"></span></button>
<div data-el="box" class="d-box d-stairs" popover><button type="button" data-el="back" class="d-ascend" hidden>Back from <span data-el="up"></span></button><div data-el="list">{LEVELS}</div><div data-el="said"><p data-el="wait" class="d-told" hidden>One moment</p><p data-el="fault" class="d-told" hidden>They did not come. Go back and open it again</p></div></div></div>
<p data-el="hint" class="k d-hint">Where the van goes</p><p data-el="error" class="k wrong d-foot" hidden>Choose the street where the van goes</p></div>
<div class="old three">{old("Country", PLACES, "Portugal")}{old("Town", PLACES["Portugal"], "Porto")}{old("Street", PLACES["Portugal"]["Porto"], "Rua das Flores")}</div>
<div class="ends"><button class="btn pri" id="save">Save the visit</button><p id="said" role="status"></p></div>
</form>
</main>"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); } .root[data-grey], .root[data-grey] .d-box { filter: grayscale(1); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 28px; max-width: 760px; padding: 32px; font: var(--w-text) var(--t-text)/1.4 var(--sans); } .page :is(.h, .ends p) { margin: 0; }
.over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; } .sizes { display: flex; } .sizes .btn { padding: 0 12px; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
#visit { display: grid; gap: 28px; margin: 0; } #visit > .d-field { max-width: 480px; } .ends { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; } .three { display: grid; gap: 16px; max-width: 480px; } .three label { display: grid; gap: 4px; }
.others { display: flex; flex-wrap: wrap; gap: 4px 20px; padding: 10px 16px; border-bottom: var(--hair) solid var(--line); font: 400 var(--t-text)/1.4 var(--sans); } .others a { color: inherit; text-underline-offset: 4px; }
.root:not([data-old]) .old, .root[data-old] .new { display: none; }
@media (max-width: 700px) { .page { gap: 22px; padding: 16px; } .sizes { flex: 1 1 100%; } .sizes .btn { flex: 1; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "top-bar.css", "pick-in-levels.css", "product-menu.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)])
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-32.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Pick in levels, and product menu</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><div class="root" id="root">{BODY}</div></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id);
const dense = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); for (const item of $('size').children) item.setAttribute('aria-checked', item.value === value); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
for (const name of ['grey', 'old']) if (asked.has(name)) $('root').setAttribute(`data-${{name}}`, '');
// the streets of Lisbon come from far away
root.addEventListener('partchange', e => {{
  if (e.detail.into !== 'Lisbon' || root.querySelector('[data-of="Lisbon"] button')) return;
  e.detail.until = new Promise(done => {{ if (!asked.has('far')) setTimeout(done, 1200); }}).then(() => root.querySelector('[data-of="Lisbon"]').insertAdjacentHTML('beforeend', ['Rua Augusta', 'Rua da Prata', 'Rua do Carmo'].map(w => `<button type="button" data-el="option" class="d-tread-in" value="${{w}}">${{w}}</button>`).join('')));
}});
$('visit').addEventListener('submit', e => {{ e.preventDefault(); if ($('root').hasAttribute('data-old') || e.target.checkValidity()) $('said').textContent = `The van goes to ${{$('street').value}}`; else $('street').focus(); }});
if (asked.has('none') || asked.has('wrong')) $('street').removeAttribute('value');
dense(asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger')); $('size').addEventListener('partchange', e => dense(e.detail.value));
$core.mount(root);
const press = s => root.querySelector(s).click();
if (asked.has('wrong')) press('#save');
if (asked.has('open') || asked.has('far')) press('#levels [data-el="opener"]');
if (asked.has('far')) press('[value="Lisbon"]');
if (asked.has('menu')) press('#products [data-el="opener"]');
if (asked.has('all')) press('#products [data-el="more"]');
setTimeout(() => {{ host.dataset.ready = ''; }}, 100);
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "levels-products.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/levels-products.html is old: python3 docs/plans/ar-18/build-32.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
