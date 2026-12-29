#!/usr/bin/env python3
"""The page of AR-18.16, to press: choice-tags.html, a form for a delivery round, in rcl. One file, no request.

    python3 docs/plans/ar-18/build-16.py            writes
    python3 docs/plans/ar-18/build-16.py --check    exit 1 when the page is not what this script gives

Two choices whose values go out with the form, and a field with its stops as tags. Beside the form stands what it would send now, read with FormData as a server gets it. The address picks: choice-tags.html?size=dense&mode=dark&dir=rtl&grey=1&old=1 (grey: the page with no colour; old: before this step, when a choice sent nothing and what was picked stood under the field). The pictures: node docs/plans/ar-18/pictures-16.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "field", "form", "tag", "multiselect", "tag-field")
SHEETS = ("components.css", "plain.css", "desk.css")
STOPS = [(n.lower().replace(" ", "-"), n) for n in ("Bridge Street", "Garden Museum", "Harbour School", "Mill Bakery", "North Clinic", "River Workshop", "Station Theatre", "West Library")]
PICKED = ("harbour-school", "mill-bakery")
sizes = "".join(f'<button type="button" data-el="item" class="btn" value="{v}">{w}</button>' for v, w in (("finger", "For a finger"), ("dense", "Dense")))
def choice(name, words, items, on, many=False):
    """The choice, and the textarea that sends it."""
    buttons = "".join(f'<button type="button" data-el="item" class="btn" value="{v}"{(" aria-pressed" if many else " aria-checked") + chr(61) + chr(34) + "true" + chr(34) if v in on else ""}>{w}</button>' for v, w in items)
    return f'<div class="query"><p class="k" id="{name}-name">{words}</p><div data-part="choice" data-el="choice" class="sizes" aria-labelledby="{name}-name"{" data-many" if many else ""}>{buttons}<textarea data-el="value" name="{name}" autocomplete="off" hidden>{chr(10).join(on)}</textarea></div></div>'
tag = lambda value, words: f'<li data-part="tag" data-el="tag" class="d-tag" data-value="{value}"{"" if value in PICKED else " hidden"}><span data-el="words" class="d-word">{words}</span><button type="button" data-el="remove" class="d-cut" aria-label="Remove"></button></li>'
INPUT = '<input data-el="input" class="q p-in d-in d-type" id="stops" type="text" autocomplete="off" required>'
OPEN, COUNT = '<button type="button" data-el="open" class="d-open" aria-label="Show the stops"></button>', f'<span data-el="count"%s>{len(PICKED)} picked</span>'
IN_FIELD = f'<div data-part="tag-field" data-el="tag-field" class="d-with d-tagged" data-says="{{words}} is gone"><ul data-el="tags" class="d-tags" aria-label="Stops that are picked">{"".join(tag(*s) for s in STOPS)}</ul>{INPUT}{OPEN}{COUNT % ""}<p data-el="told"></p></div>'
UNDER = f'<div class="p-hold d-hold">{INPUT}{COUNT % ' class="d-count"'}{OPEN}</div>'
def stops(field, names=""):
    return (f'<div data-part="multiselect" data-el="multiselect" class="d-field" data-text="{{count}} picked"><label data-el="label" class="k" for="stops">Stops</label>{field}<textarea data-el="value" name="stops" autocomplete="off" hidden>{chr(10).join(PICKED)}</textarea>{names}'
            '<p data-el="hint" class="k d-hint">An arrow key goes to the tags</p><p data-el="error" class="k wrong d-foot" hidden>Pick one or more stops from the list</p>'
            f'<div data-el="box" class="d-box d-picks" popover="manual"><ul data-el="list" class="d-ones">{"".join(f"""<li data-el="option" class="d-one d-tick" data-value="{v}">{w}</li>""" for v, w in STOPS)}</ul><div data-el="said"><p data-el="none" class="d-told" hidden>No stop has these letters</p></div></div></div>')
line = lambda name, words: f'<li data-el="line" hidden><a data-el="to" class="d-to" href="#{name}">{words}</a></li>'
BODY = f"""<main class="page">
<div class="over"><h1 class="h">Plan a round</h1><div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls">{sizes}</div></div>
<div class="two"><form data-part="form" data-el="form" class="d-form" id="order" aria-label="Plan a round">
<div data-el="errors" class="d-errors" hidden><h2 data-el="heading" class="d-stop">Repair this, then send it again</h2><ul data-el="list" class="d-list">{line("stops", "Stops: pick one or more")}</ul></div>
{stops(IN_FIELD)}
{choice("time", "Start", (("morning", "Morning"), ("noon", "Noon"), ("evening", "Evening")), ("noon",))}
{choice("with", "Take along", (("ladder", "Ladder"), ("cart", "Cart"), ("boxes", "Boxes")), ("cart",), True)}
<div class="ends"><button class="btn pri d-send" data-el="send">Send the round</button><button type="reset" class="btn">As it was</button></div></form>
<section class="goes" aria-labelledby="goes"><h2 class="also" id="goes">What is in the form now</h2><dl id="told"></dl><p id="done" role="status"></p></section></div>
</main>"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); } .root[data-grey] { filter: grayscale(1); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 24px; padding: 24px; font: var(--w-text) var(--t-text)/1.4 var(--sans); } .page p { margin: 0; }
.over { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; } .over > .h { flex: 1; } .sizes { display: flex; } .sizes .btn { padding: 0 12px; } .sizes .btn + .btn { border-inline-start: 0; } .sizes :is([aria-checked="true"], [aria-pressed="true"]) { background: var(--fg); color: var(--bg); } .sizes [aria-pressed="true"] + [aria-pressed="true"] { box-shadow: inset 1px 0 var(--bg); } .sizes [aria-pressed="true"] + [aria-pressed="true"]:dir(rtl) { box-shadow: inset -1px 0 var(--bg); }
.query { display: grid; gap: 6px; } .query > .k { text-transform: uppercase; letter-spacing: .12em; }
.two { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 32px 48px; align-items: start; } .ends { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; } .ends .btn { padding-inline: 16px; }
.also { margin: 0 0 8px; font: 400 17px/1.3 var(--sans); } .goes { padding-top: 10px; border-top: var(--hair) solid var(--line); } .goes dl { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 4px 16px; margin: 0 0 12px; font: 400 14px/1.4 var(--mono); } .goes dt { color: var(--mut); } .goes dd { margin: 0; overflow-wrap: anywhere; } #done { min-height: 1.4em; }
@media (max-width: 900px) { .two { grid-template-columns: minmax(0, 1fr); } } @media (max-width: 700px) { .page { padding: 16px; } .sizes { flex: 1 1 100%; } .sizes .btn { flex: 1; } }"""
# before this step a choice sent nothing, and the names of what is picked stood under the field
OLD = re.sub(r'<textarea data-el="value" name="(?:time|with)".*?</textarea>', "", BODY.replace(stops(IN_FIELD), stops(UNDER, '<p data-el="names" class="d-names" hidden></p>')), flags=re.S)


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "form.css", "multiselect.css", "tag-field.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "table-by-hand.css").read_text("utf-8"), (HERE / "form-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    files = [UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)]
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-16.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Choice in a form, and tags in a field</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><div class="root" id="root">{BODY}</div><template id="old">{OLD}</template></template></div>
<script>
'use strict';
{{
{board_build.joined(files)}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id);
const dense = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); for (const item of $('size').children) item.setAttribute('aria-checked', item.value === value); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
for (const name of ['old', 'grey']) if (asked.has(name)) $('root').setAttribute(`data-${{name}}`, '');
if (asked.has('old')) {{ const was = $('old').content.cloneNode(true); $('root').replaceChildren(was); }}
dense(asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger'));
$('size').addEventListener('partchange', e => dense(e.detail.value));
const form = $('order'), tell = () => {{ $('told').replaceChildren(...[...new FormData(form)].sort(([a], [b]) => ['stops', 'time', 'with'].indexOf(a) - ['stops', 'time', 'with'].indexOf(b)).flatMap(([name, value]) => [['dt', name], ['dd', value || '(empty)']].map(([el, text]) => Object.assign(document.createElement(el), {{ textContent: text }})))); $('done').textContent = ''; }};
for (const type of ['input', 'change']) form.addEventListener(type, tell);
form.addEventListener('reset', () => setTimeout(tell));
form.addEventListener('submit', e => {{ e.preventDefault(); $('done').textContent = 'Sent.'; }});
$core.mount(root); tell();
host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "choice-tags.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/choice-tags.html is old: python3 docs/plans/ar-18/build-16.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
