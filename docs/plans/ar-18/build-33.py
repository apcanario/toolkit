#!/usr/bin/env python3
"""The page of AR-18.33, to press: find-round.html, the orders of a bakery. Ctrl K finds each command and each page, and a tour shows a new person round. A list of commands and a tour, in rcl. One file, no request.

    python3 docs/plans/ar-18/build-33.py            writes
    python3 docs/plans/ar-18/build-33.py --check    exit 1 when the page is not what this script gives

The address picks: find-round.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&find=1&type=new&round=2 (grey: the page with no colour; old: before this step, a page with neither; find: the list of commands is open; type: these letters are in it; round: the tour is open at this step). The pictures: node docs/plans/ar-18/pictures-33.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "sheet", "commands", "tour")
SHEETS = ("components.css", "plain.css", "extra.css", "desk.css")
sizes = "".join(f'<button type="button" data-el="item" class="btn" value="{v}">{w}</button>' for v, w in (("finger", "For a finger"), ("dense", "Dense")))
kbd = lambda keys: f'<kbd data-el="keys" class="d-press">{keys}</kbd>' if keys else ""


def do(value: str, word: str, keys: str = "", words: str = "", why: str = "") -> str:
    more = (f' data-words="{words}"' if words else "") + (' aria-disabled="true"' if why else "")
    end = f'<span data-el="why" class="d-press">{why}</span>' if why else kbd(keys)
    return f'<button type="button" data-el="option" class="d-do" value="{value}"{more}><span data-el="word">{word}</span>{end}</button>'


go = lambda word: f'<a data-el="option" class="d-do" href="#{word.lower().replace(" ", "-")}" data-value="{word}"><span data-el="word">{word}</span></a>'
group = lambda name, inside, own="": f'<div data-el="group" class="d-lot"{own}><p data-el="name" class="k">{name}</p>{inside}</div>'
LIST = (group("Used last", do("invoice", "New invoice", "Ctrl I") + go("Customers"), " data-recent")
        + group("Do", do("order", "New order", "Ctrl O", "add create") + do("invoice", "New invoice", "Ctrl I", "add create bill") + do("print", "Print the list of today", "Ctrl P", "paper") + do("send", "Send the invoice", words="mail bill", why="None is open") + do("round", "Show me round", words="help tour"))
        + group("Go to", go("Orders") + go("Customers") + go("Price list") + go("Settings")))
COMMANDS = f"""<dialog data-part="commands" data-el="commands" id="commands" class="d-ask d-quick" data-key="k"><div data-el="head" class="d-probe"><label data-el="label" class="k" for="command">Find a command or a page</label><input data-el="input" class="q d-wish" id="command" type="text"><button type="button" data-el="close" class="d-x" aria-label="Close"></button></div>
<div data-el="list" class="d-lots">{LIST}</div>
<div data-el="said" class="d-sumline"><p data-el="none" hidden>Nothing has these words. Try fewer letters</p><p data-el="found" data-one="{{count}} found" data-text="{{count}} found"></p></div></dialog>"""
step = lambda head, text, about="", first=False: f'<div data-el="step"{f" data-about={chr(34)}{about}{chr(34)}" if about else ""}{"" if first else " hidden"}><h2 data-el="heading" class="d-name">{head}</h2><p data-el="text">{text}</p></div>'
TOUR = f"""<dialog data-part="tour" data-el="tour" id="round" class="d-ask d-round"><div data-el="head" class="d-cap"><p data-el="count" class="k d-stepno" data-text="{{at}} of {{all}}"></p><button type="button" data-el="close" class="d-x" aria-label="End the tour"></button></div>
<div data-el="steps" class="d-talk">{step("An order begins here", "It is saved as you write, so you can leave it half done.", "new-order", True)}{step("The next van", "What must be on it stands on top. Press a line to see all of it.", "first")}{step("Find anything", "A few letters are enough, for each page and each command.", "find")}</div>
<div data-el="foot" class="d-ends"><button type="button" data-part="button" data-el="back" class="btn">Back</button><button type="button" data-part="button" data-el="forward" class="btn pri d-full">Next</button><button type="button" data-part="button" data-el="done" class="btn pri d-full" hidden>Done</button></div></dialog>"""
ROWS = (("1042", "Mill Bakery", "40 loaves, 12 cakes", "9:30"), ("1043", "Quay Café", "25 rolls", "10:00"), ("1044", "Fair House", "8 loaves", "11:30"), ("1045", "North School", "120 rolls", "12:00"))
rows = "".join(f'<li{" id=" + chr(34) + "first" + chr(34) if not i else ""}><a href="#{n}"><span class="t">{t}</span><span class="who">{who}</span><span class="what">{what}</span></a></li>' for i, (n, who, what, t) in enumerate(ROWS))
BODY = f"""<main class="page">
<div class="over"><p class="brand">Bakery</p><button type="button" data-part="button" data-el="opener" class="btn d-summon new" data-opens="commands" id="find">Find {kbd("Ctrl K")}</button></div>
<div class="over"><h1 class="h">Orders for today</h1><div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls">{sizes}</div></div>
<div class="acts"><button type="button" data-part="button" data-el="thing" class="btn pri" id="new-order">New order</button><button type="button" data-part="button" data-el="opener" class="btn new" data-opens="round" id="again">Show me round</button></div>
<ul class="orders">{rows}</ul>
<label class="k" for="note">A note for the baker</label><input class="q p-in d-in" id="note" value="Not sliced, please">
<p id="did" role="status"></p>
</main>{COMMANDS}{TOUR}"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); } .root[data-grey] { filter: grayscale(1); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 24px; max-width: 1376px; padding: 32px; font: var(--w-text) var(--t-text)/1.4 var(--sans); } .page :is(.h, p, ul) { margin: 0; }
.over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; } .over:first-child { padding-bottom: 16px; border-bottom: var(--hair) solid var(--fg); } .brand { font: 300 21px/1.2 var(--sans); } .sizes { display: flex; } .sizes .btn { padding: 0 12px; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.acts { display: flex; flex-wrap: wrap; gap: 12px; } .orders { padding: 0; list-style: none; border-top: var(--hair) solid var(--line); } .orders li { border-bottom: var(--hair) solid var(--line); } .orders a { display: grid; grid-template-columns: 64px minmax(0, 1fr) minmax(0, 1fr); align-items: center; gap: 4px 16px; min-height: calc(var(--hit) + 8px); color: inherit; text-decoration: none; } .orders a:hover { background: var(--soft); } .orders a:focus-visible { outline: 2px solid var(--red); outline-offset: -2px; } .t { font: 400 var(--t-mono)/1.3 var(--mono); } .what { color: var(--mut); }
.page > .k { margin-bottom: -20px; text-transform: uppercase; letter-spacing: .12em; } #note { box-sizing: border-box; width: 100%; max-width: 420px; } #did { min-height: 1.4em; }
.root[data-old] .new { display: none; }
@media (max-width: 700px) { .page { gap: 20px; padding: 16px; } .sizes { flex: 1 1 100%; } .sizes .btn { flex: 1; } .orders a { grid-template-columns: 56px minmax(0, 1fr); padding: 8px 0; } .what { grid-column: 2; } .acts .btn { flex: 1; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "commands.css", "tour.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)])
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-33.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Commands, and a tour</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><div class="root" id="root">{BODY}</div></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id), list = $('commands'), round = $('round');
const dense = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); for (const item of $('size').children) item.setAttribute('aria-checked', item.value === value); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
for (const name of ['grey', 'old']) if (asked.has(name)) $('root').setAttribute(`data-${{name}}`, '');
dense(asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger')); $('size').addEventListener('partchange', e => dense(e.detail.value));
const DID = {{ order: 'A new order is open', invoice: 'A new invoice is open', print: 'The list of today is printed' }};
list.addEventListener('partchange', e => {{
  const {{ value, open }} = e.detail;
  if (open !== undefined || value === undefined) return;
  if (value === 'round') $('again').click(); else $('did').textContent = DID[value] ?? `You are at: ${{value}}`;
}});
$core.mount(root);
// this page is a shadow root: with the focus nowhere its key is heard here
document.addEventListener('keydown', e => {{ if (e.target === document.body && !asked.has('old') && e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) {{ e.preventDefault(); $('find').click(); }} }});
if (asked.has('find')) {{ $('find').click(); if (asked.has('type')) {{ $('command').value = asked.get('type'); $('command').dispatchEvent(new Event('input', {{ bubbles: true }})); }} }}
if (asked.has('round')) {{ $('again').click(); for (let i = 1; i < asked.get('round'); i++) round.querySelector('[data-el="forward"]').click(); }}
setTimeout(() => {{ host.dataset.ready = ''; }}, 100);
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "find-round.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/find-round.html is old: python3 docs/plans/ar-18/build-33.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
