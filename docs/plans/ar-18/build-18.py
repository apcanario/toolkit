#!/usr/bin/env python3
"""The page of AR-18.18, to press: from-to.html, a form that asks for a report of some days and some prices, in rcl. One file, no request.

    python3 docs/plans/ar-18/build-18.py            writes
    python3 docs/plans/ar-18/build-18.py --check    exit 1 when the page is not what this script gives

A first and a last day with one calendar, and a least and a most price on one track. Beside the form stands what it would send now, read with FormData as a server gets it. The address picks: from-to.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&words=pt&today=2026-12-28 (grey: the page with no colour; old: before this step, with two date fields and two sliders; words: the calendar in Portuguese, with Sunday first, as an app there would write it; today: the clock of the page). The pictures: node docs/plans/ar-18/pictures-18.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "field", "form", "slider", "date-range", "range-slider")
SHEETS = ("components.css", "plain.css", "extra.css", "desk.css")
sizes = "".join(f'<button type="button" data-el="item" class="btn" value="{v}">{w}</button>' for v, w in (("finger", "For a finger"), ("dense", "Dense")))
MONTHS = "January, February, March, April, May, June, July, August, September, October, November, December"
WEEK = (("1", "Mo", "Monday"), ("2", "Tu", "Tuesday"), ("3", "We", "Wednesday"), ("4", "Th", "Thursday"), ("5", "Fr", "Friday"), ("6", "Sa", "Saturday"), ("7", "Su", "Sunday"))
PT = {"first": 7, "week": {"1": ("seg", "segunda-feira"), "2": ("ter", "terça-feira"), "3": ("qua", "quarta-feira"), "4": ("qui", "quinta-feira"), "5": ("sex", "sexta-feira"), "6": ("sáb", "sábado"), "7": ("dom", "domingo")},
      "table": {"months": "janeiro, fevereiro, março, abril, maio, junho, julho, agosto, setembro, outubro, novembro, dezembro", "title": "{month} de {year}", "name": "{weekday}, {day} de {month} de {year}", "from": "{date}, primeiro dia", "to": "{date}, último dia", "both": "{date}, primeiro e último dia", "today": "{date}, hoje"},
      "says": {"before": "Mês anterior", "after": "Mês seguinte", "pick-from": "Escolha o primeiro dia", "pick-to": "Escolha o último dia"}}
day = lambda name, label, value, error, held: f'<div data-part="field" data-el="{name}" class="d-field"><label data-el="label" class="k" for="{name}">{label}</label><input data-el="input" class="q p-in d-in" id="{name}" name="{name}" type="date" min="2026-01-01" max="2027-12-31" value="{value}" required autocomplete="off"><p data-el="error" class="k wrong d-foot" hidden>{error}</p></div>'
DAYS = day("from", "From", "2026-12-07", "Write a day in 2026 or 2027", "") + day("to", "To", "2026-12-18", "Write the first day or a later one", "")
CALENDAR = f"""<button type="button" data-el="opener" class="d-cal" aria-label="Show the calendar"></button>
<div data-el="box" class="d-box d-days" popover data-from="end" aria-label="Days of the report"><div data-el="top" class="d-moon"><button type="button" data-el="before" class="d-flick d-back" aria-label="Month before"></button><p data-el="month" class="d-name" aria-live="polite"></p><button type="button" data-el="after" class="d-flick" aria-label="Next month"></button></div>
<table data-el="days" class="d-grid" aria-label="Days" data-months="{MONTHS}" data-title="{{month}} {{year}}" data-name="{{weekday}}, {{day}} {{month}} {{year}}" data-from="{{date}}, first day" data-to="{{date}}, last day" data-both="{{date}}, first and last day" data-today="{{date}}, today"><thead><tr>{"".join(f'<th scope="col" data-el="weekday" class="d-week" data-day="{d}" abbr="{full}">{short}</th>' for d, short, full in WEEK)}</tr></thead><tbody>{("<tr>" + '<td><button type="button" data-el="day" class="d-day"></button></td>' * 7 + "</tr>") * 6}</tbody></table>
<div data-el="said" class="d-hear" role="status"><p data-el="pick-from">Pick the first day</p><p data-el="pick-to" hidden>Pick the last day</p></div></div>"""
RANGE = f'<div data-part="date-range" data-el="date-range" class="d-span"><p data-el="name" class="d-head">Days</p>{DAYS}{CALENDAR}</div>'
thumb = lambda name, value: f'<input data-el="{name}" class="d-thumb" id="price-{name}" name="price-{name}" type="range" min="0" max="100" value="{value}" autocomplete="off">'
says = lambda name, word, value: f'<label data-el="{name}-label" for="price-{name}">{word}</label><output data-el="{name}-says" class="d-much" for="price-{name}" data-text="{{value}} €">{value} €</output>'
SLIDER = f'<div data-part="range-slider" data-el="range-slider" class="d-reach"><span data-el="name" class="k d-of">Price</span><span data-el="words" class="d-amount">{says("low", "from", 10)}{says("high", "to", 50)}</span><div data-el="track" class="d-track">{thumb("low", 10)}{thumb("high", 50)}</div></div>'
line = lambda name, words: f'<li data-el="line" hidden><a data-el="to" class="d-to" href="#{name}">{words}</a></li>'
BODY = f"""<main class="page">
<div class="over"><h1 class="h">Ask for a report</h1><div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls">{sizes}</div></div>
<div class="two"><form data-part="form" data-el="form" class="d-form" id="order" aria-label="Ask for a report">
<div data-el="errors" class="d-errors" hidden><h2 data-el="heading" class="d-stop">Repair this, then send it again</h2><ul data-el="list" class="d-list">{line("from", "From: a day in 2026 or 2027")}{line("to", "To: the first day or a later one")}</ul></div>
{RANGE}
{SLIDER}
<div class="ends"><button class="btn pri d-send" data-el="send">Make the report</button><button type="reset" class="btn">As it was</button></div></form>
<section class="goes" aria-labelledby="goes"><h2 class="also" id="goes">What is in the form now</h2><dl id="told"></dl><p id="done" role="status"></p></section></div>
</main>"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); } .root[data-grey] { filter: grayscale(1); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 24px; padding: 24px; font: var(--w-text) var(--t-text)/1.4 var(--sans); } .page p { margin: 0; }
.over { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; } .over > .h { flex: 1; } .sizes { display: flex; } .sizes .btn { padding: 0 12px; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.pair { display: grid; grid-template-columns: 1fr 1fr; gap: 0 12px; } #order { gap: 24px; max-width: 520px; }
.two { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 32px 48px; align-items: start; } .ends { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; } .ends .btn { padding-inline: 16px; }
.also { margin: 0 0 8px; font: 400 17px/1.3 var(--sans); } .goes { padding-top: 10px; border-top: var(--hair) solid var(--line); } .goes dl { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 4px 16px; margin: 0 0 12px; font: 400 14px/1.4 var(--mono); } .goes dt { color: var(--mut); } .goes dd { margin: 0; overflow-wrap: anywhere; } #done { min-height: 1.4em; }
@media (max-width: 900px) { .two { grid-template-columns: minmax(0, 1fr); } } @media (max-width: 700px) { .page { padding: 16px; } .sizes { flex: 1 1 100%; } .sizes .btn { flex: 1; } }"""
# before this step: two date fields of the browser, and two sliders
alone = lambda name, word, value: f'<div data-part="slider" data-el="slider" class="x-slide"><label data-el="label" class="x-name" for="price-{name}">{word}</label><output data-el="output" class="x-value" for="price-{name}">{value} €</output><div class="x-way"><input data-el="input" class="x-range" id="price-{name}" name="price-{name}" type="range" min="0" max="100" value="{value}" autocomplete="off"></div></div>'.replace('class="x-slide"', 'class="x-slide" data-text="{value} €"')
OLD = BODY.replace(RANGE, f'<div class="pair">{DAYS}</div>').replace(SLIDER, f'<div>{alone("low", "Price from", 10)}{alone("high", "Price to", 50)}</div>')


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "form.css", "date-range.css", "range-slider.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "form-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    files = [UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)]
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-18.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>From, to, and a two-end slider</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><div class="root" id="root">{BODY}</div><template id="old">{OLD}</template></template></div>
<script>
'use strict';
{{ // the clock of the page, for a picture that is the same each day
const day = new URLSearchParams(location.search).get('today'), Real = Date;
if (day) globalThis.Date = class extends Real {{ constructor(...all) {{ super(...all.length ? all : [`${{day}}T12:00`]); }} }};
}}
{{
{board_build.joined(files)}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id);
const dense = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); for (const item of $('size').children) item.setAttribute('aria-checked', item.value === value); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
for (const name of ['old', 'grey']) if (asked.has(name)) $('root').setAttribute(`data-${{name}}`, '');
if (asked.has('old')) {{ const was = $('old').content.cloneNode(true); $('root').replaceChildren(was); }}
dense(asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger'));
$('size').addEventListener('partchange', e => dense(e.detail.value));
const form = $('order'), tell = () => {{ $('told').replaceChildren(...[...new FormData(form)].flatMap(([name, value]) => [['dt', name], ['dd', value || '(empty)']].map(([el, text]) => Object.assign(document.createElement(el), {{ textContent: text }})))); $('done').textContent = ''; }};
for (const type of ['input', 'change']) form.addEventListener(type, tell);
form.addEventListener('reset', () => setTimeout(tell));
form.addEventListener('submit', e => {{ e.preventDefault(); $('done').textContent = 'Sent.'; }});
if (asked.get('words') === 'pt') {{ // what an app writes for another country: the names, and the day that a week begins with
  const words = {__import__("json").dumps(PT, ensure_ascii=False)}, table = root.querySelector('[data-el="days"]'), heads = [...table.querySelectorAll('th')];
  heads.sort((a, b) => (a.dataset.day - words.first + 7) % 7 - (b.dataset.day - words.first + 7) % 7).forEach(th => {{ th.textContent = words.week[th.dataset.day][0]; th.abbr = words.week[th.dataset.day][1]; th.parentElement.append(th); }});
  Object.assign(table.dataset, words.table);
  for (const [name, text] of Object.entries(words.says)) {{ const el = root.querySelector(`[data-el="${{name}}"]`); if (el.localName === 'button') el.setAttribute('aria-label', text); else el.textContent = text; }}
}}
$core.mount(root); tell();
host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "from-to.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/from-to.html is old: python3 docs/plans/ar-18/build-18.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
