#!/usr/bin/env python3
"""The page of AR-18.14, to press: right-field.html, ten invented invoices, three files and one parcel in rcl. One file, no request.

    python3 docs/plans/ar-18/build-14.py            writes
    python3 docs/plans/ar-18/build-14.py --check    exit 1 when the page is not what this script gives

A right click on a row, a hold of a finger, Shift+F10 on its button and the button itself open one menu, and the line at the foot says what the app heard. The address picks: right-field.html?size=dense&mode=dark&dir=rtl&grey=1&old=1 (grey: the page with no colour; old: before this step, with no menu at the mouse and with plain fields). The pictures: node docs/plans/ar-18/pictures-14.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "field", "table", "menu", "said", "waiting", "work-table", "right-click", "field-extras")
SHEETS = ("components.css", "plain.css", "desk.css")
ROWS = (("Mill Bakery", 1042, "4 Dec", 1204, "820.00"), ("Harbour School", 1041, "3 Dec", 1203, "1,460.50"), ("North Garage", 1040, "2 Jan", 102, "96.00"), ("Old Mill Press", 1039, "9 Jan", 109, "2,310.00"), ("West Clinic", 1038, "30 Dec", 1230, "412.75"),
        ("Hill Library", 1037, "12 Jan", 112, "75.20"), ("River Theatre", 1036, "28 Nov", 1128, "640.00"), ("East Kitchens", 1035, "1 Dec", 1201, "3,005.00"), ("Quay Books", 1034, "5 Jan", 105, "58.40"), ("Field Dairy", 1033, "20 Nov", 1120, "118.00"))
FILES = (("Delivery note", "note"), ("Photo of the pallet", "photo"), ("Letter to the driver", "letter"))
row = lambda name, n, due, day, total: f'<tr data-el="thing"><th scope="row">{name}</th><td>{n}</td><td data-value="{day}">{due}</td><td data-number>{total}</td><td data-act><button type="button" value="{n}" aria-label="Actions for {name}"></button></td></tr>'
heads = "".join(f'<th scope="col"{" data-number" if w == "Sum" else ""}><button type="button">{w}</button></th>' for w in ("Customer", "Number", "Due", "Sum"))
sizes = "".join(f'<button type="button" data-el="item" class="btn" value="{v}">{w}</button>' for v, w in (("finger", "For a finger"), ("dense", "Dense")))
menu = lambda name, items: f'<div data-part="menu" data-el="menu" class="d-box d-menu" id="{name}" popover>' + "".join('<hr data-el="line" class="d-line">' if not i else f'<button type="button" data-el="item" class="d-item" value="{i[0]}">{i[1]}</button>' for i in items) + "</div>"
thing = lambda name, value: f'<li data-el="thing" class="d-thing"><span data-el="name" class="d-called">{name}</span><button type="button" data-el="opener" class="d-dots" value="{value}" popovertarget="file-menu" aria-label="Actions for {name}"></button></li>'
error = lambda words: f'<p data-el="error" class="k wrong d-foot" hidden>{words}</p>'
field = lambda name, label, inside, foot: f'<div data-part="field" data-el="field" class="d-field"><label data-el="label" class="k" for="{name}">{label}</label><div data-part="field-extras" data-el="field-extras" class="d-with">{inside}</div>{foot}</div>'
unit = lambda side, words: f'<span data-el="{side}" class="d-unit" aria-hidden="true">{words}</span>'
typed = lambda name, value, more: f'<input data-el="input" class="q p-in d-in" id="{name}" name="{name}" value="{value}" {more}>'
NUMBER = 'type="text" inputmode="decimal" autocomplete="off" required pattern="[0-9]+([.,][0-9]{1,2})?"'
BODY = f"""<main class="page">
<div class="over"><h1 class="h">Invoices</h1><div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls">{sizes}</div></div>
<div class="two"><div data-part="right-click" id="rows"><div data-part="work-table" data-el="work-table" class="d-work" id="work" data-is="done"><div data-part="table" data-el="table" class="d-scroll" id="box"><table data-el="grid" class="d-cells"><caption>December and January</caption><thead><tr>{heads}<td data-act></td></tr></thead><tbody>{"".join(row(*r) for r in ROWS)}</tbody></table></div>
{menu("row-menu", (("open", "Open"), ("remind", "Send a reminder"), ("copy", "Make a copy"), None, ("void", "Make it void")))}</div></div>
<div class="one-of"><form id="parcel" aria-labelledby="one"><h2 class="d-lead" id="one">Parcel for Mill Bakery</h2>
{field("cost", "Price in euros", unit("before", "€") + typed("cost", "240.00", NUMBER), error("Write a price, as 12.50"))}
{field("mass", "Weight in kilograms", typed("mass", "18", NUMBER) + unit("after", "kg"), error("Write a weight, as 2.5"))}
{field("secret", "Password of the driver", typed("secret", "quiet-river-9", 'type="password" autocomplete="off" required') + '<button type="button" data-el="show" class="d-eye" aria-pressed="false" aria-label="Show the password"></button>', error("Write the password"))}
<button class="btn pri" id="send">Send the parcel</button></form>
<section aria-labelledby="also"><h2 class="also" id="also">Its files</h2><div data-part="right-click" data-el="right-click" id="files"><ul data-el="things" class="d-things" aria-labelledby="also">{"".join(thing(*f) for f in FILES)}</ul>
{menu("file-menu", (("open", "Open"), ("copy", "Make a copy"), None, ("bin", "Put in the bin")))}</div></section></div></div>
<p class="told" id="told" role="status"></p>
</main>"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); } .root[data-grey] { filter: grayscale(1); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 24px; padding: 24px; font: var(--w-text) var(--t-text)/1.4 var(--sans); } .page p { margin: 0; }
.over { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; } .over > .h { flex: 1; } .sizes { display: flex; } .sizes .btn { padding: 0 12px; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.two { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 32px 48px; align-items: start; } .one-of { display: grid; gap: 32px; } #parcel { display: grid; gap: 16px; } #send { justify-self: start; } .also { margin: 0 0 8px; font: var(--w-text) var(--t-row)/1.3 var(--sans); }
.root[data-old] :is(.d-unit, .d-eye) { display: none; } .root[data-old] .d-field .d-with > .d-in { padding-inline: 0; } .page > .told { min-height: 1.4em; padding: 0; }
@media (max-width: 900px) { .two { grid-template-columns: minmax(0, 1fr); } } @media (max-width: 700px) { .page { padding: 16px; } .sizes { flex: 1 1 100%; } .sizes .btn { flex: 1; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "table.css", "waiting.css", "work-table.css", "right-click.css", "field-extras.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "table-by-hand.css").read_text("utf-8"), (HERE / "form-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    files = [UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)]
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-14.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Right click, and a field with extras</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><div class="root" id="root">{BODY}</div></template></div>
<script>
'use strict';
{{
{board_build.joined(files)}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id);
const dense = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); for (const item of $('size').children) item.setAttribute('aria-checked', item.value === value); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
for (const name of ['old', 'grey']) if (asked.has(name)) $('root').setAttribute(`data-${{name}}`, '');
if (asked.has('old')) for (const el of root.querySelectorAll('[data-part="right-click"]')) el.removeAttribute('data-part');
dense(asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger'));
$('size').addEventListener('partchange', e => dense(e.detail.value));
const words = (menu, value) => $(menu).querySelector(`[value="${{value}}"]`).textContent;
$('work').addEventListener('partchange', ({{ target, detail }}) => {{ if (target === $('work') && detail.row) $('told').textContent = `Invoice ${{detail.row}}: ${{words('row-menu', detail.value)}}`; }});
$('files').addEventListener('partchange', ({{ detail: {{ thing, value }} }}) => {{ if (thing && value) $('told').textContent = `File ${{thing}}: ${{words('file-menu', value)}}`; }});
$('parcel').addEventListener('submit', e => {{ e.preventDefault(); $('told').textContent = `The parcel is on its way: ${{$('mass').value}} kilograms, ${{$('cost').value}} euros`; }});
$core.mount(root);
host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "right-field.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/right-field.html is old: python3 docs/plans/ar-18/build-14.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
