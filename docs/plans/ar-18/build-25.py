#!/usr/bin/env python3
"""The page of AR-18.25, to press: numbers-history.html, one file, no request. How December went in six numbers, and what happened to one invoice, in rcl.

    python3 docs/plans/ar-18/build-25.py            writes
    python3 docs/plans/ar-18/build-25.py --check    exit 1 when the page is not what this script gives

"Show earlier" brings the first days after a second. The address picks: numbers-history.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&late=1&bad=1 (grey: the page with no colour; old: before this step, the same with record-facts and row; late: the numbers are on their way; bad: the earlier events do not come). The pictures: node docs/plans/ar-18/pictures-25.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "said", "history")
SHEETS = ("components.css", "plain.css", "desk.css")
# the name, the number, its unit, the way and if it is bad, the words
NUMBERS = (("Sales", "12,480", "€", "up", False, "8 % more than in November"), ("Late invoices", "7", "", "up", True, "3 more than in November"), ("Orders sent back", "4", "", "down", False, "2 fewer than in November"),
           ("Time until paid", "19", "days", "same", False, "The same as in November"), ("New customers", "3", "", "down", True, "5 fewer than in November"), ("Orders from the shop", "", "", "", False, "The shop opens in January"))
# the day, and in it: the hour, the kind, who did it, what, and more words
DAYS = (("Today, 28 December", "2026-12-28", (("14:05", "work", "", "The bank checks the payment", ""), ("09:12", "", "Mill Bakery", " paid 240.00", "By bank, with the number of the invoice"))),
        ("Monday, 21 December", "2026-12-21", (("08:30", "fault", "", "The reminder did not reach Mill Bakery", "The address of the office is wrong"), ("08:29", "", "The office", " sent a reminder", ""))))
EARLIER = (("Friday, 4 December", "2026-12-04", (("16:40", "", "The office", " changed the day of payment", "From 11 to 18 December"), ("10:02", "", "The office", " sent the invoice", ""), ("09:55", "", "The office", " wrote the invoice", ""))),)


def number(name, value, unit, way, bad, words) -> str:
    tag, more = ("a", ' href="#late"') if name == "Late invoices" else ("div", "")
    shown = f'<p data-el="value" class="d-digits" data-none>{words}</p>' if not value else f'<p data-el="value" class="d-digits">{value}{f" <span data-el=\"unit\" class=\"d-measure\">{unit}</span>" if unit else ""}</p><p data-el="trend" class="d-moved" data-way="{way}"{" data-bad" if bad else ""}>{words}</p>'
    return f'<li data-el="place"><{tag}{more} data-part="large-number" data-el="large-number" class="d-sum-up"><p data-el="name" class="d-number-of">{name}</p>{shown}</{tag}></li>'


def day(name, date, events) -> str:
    one = lambda hour, kind, who, what, note: f'<li data-el="event" class="d-event"{f" data-kind=\"{kind}\"" if kind else ""}><time data-el="when" class="d-when" datetime="{date}T{hour}">{hour}</time><div data-el="what"><p data-el="line">{f"<b data-el=\"who\" class=\"d-doer\">{who}</b>" if who else ""}{what}</p>{f"<p data-el=\"note\" class=\"d-aside\">{note}</p>" if note else ""}</div></li>'
    return f'<h3 data-el="day" class="d-date">{name}</h3><ol data-el="events" class="d-events">{"".join(one(*e) for e in events)}</ol>'


# before this step: the parts that were there
fact = lambda name, value, unit, way, bad, words: f'<div data-el="fact" class="d-pair"><dt data-el="name" class="d-call">{name}</dt><dd data-el="value" class="d-told-of">{f"{value} {unit}".strip() or words}</dd></div>'
OLD = f"""<div data-part="record-facts" data-el="record-facts" class="d-facts old"><dl data-el="facts" class="d-pairs">{"".join(fact(*n) for n in NUMBERS)}</dl></div>"""
OLD_LIST = '<ul class="old rows">' + "".join(f"<li>{name.split(', ')[-1]}, {e[0]}: {e[2]}{e[3]}</li>" for name, _, events in DAYS for e in events) + "</ul>"
sizes = "".join(f'<button type="button" data-el="item" class="btn" value="{v}">{w}</button>' for v, w in (("finger", "For a finger"), ("dense", "Dense")))
BODY = f"""<main class="page">
<div class="over"><h1 class="h">December</h1><div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls">{sizes}</div></div>
<ul data-el="group" role="list" class="d-band new" id="band" aria-label="December in numbers">{"".join(number(*n) for n in NUMBERS)}</ul>
{OLD}
<section data-part="history" data-el="history" class="d-past" id="past" aria-labelledby="past-title"><h2 data-el="title" class="d-tale" id="past-title">History of invoice 1042</h2>
<div class="new">{"".join(day(*d) for d in DAYS)}<button type="button" data-part="button" data-el="more" class="btn d-earlier" id="more">Show earlier</button>
<p data-el="said" class="d-heard"><span data-el="start" hidden>The earlier ones are on their way</span><span data-el="failed" class="d-lost" hidden>The earlier ones did not come. Try it again.</span></p></div>
{OLD_LIST}</section>
<template id="earlier">{"".join(day(*d) for d in EARLIER)}</template>
</main>"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); } .root[data-grey] { filter: grayscale(1); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 28px; padding: 24px; font: var(--w-text) var(--t-text)/1.4 var(--sans); }
.over { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; } .over > .h { flex: 1; } .sizes { display: flex; } .sizes .btn { padding: 0 12px; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.d-past { max-width: 640px; } .root:not([data-old]) .old, .root[data-old] .new { display: none; }
.rows { margin: 14px 0 0; padding: 0; list-style: none; } .rows > li { padding: 10px 0; border-top: var(--hair) solid var(--line); }
@media (max-width: 700px) { .page { padding: 16px; } .sizes { flex: 1 1 100%; } .sizes .btn { flex: 1; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "record-facts.css", "large-number.css", "history.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "table-by-hand.css").read_text("utf-8")])
    files = [UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)]
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-25.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Large number, and history</title><link rel="icon" href="data:,">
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
dense(asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger'));
$('size').addEventListener('partchange', e => dense(e.detail.value));
if (asked.has('late')) for (const part of $('band').querySelectorAll('[data-part="large-number"]')) {{ part.dataset.is = 'work'; const value = part.querySelector('[data-el="value"]'); value.textContent = 'On its way'; value.removeAttribute('data-none'); part.querySelector('[data-el="trend"]')?.remove(); }}
$('past').addEventListener('partchange', ({{ target, detail }}) => {{
  if (target !== $('past')) return;
  detail.until = new Promise(done => setTimeout(done, 1000)).then(() => {{ if (asked.has('bad')) return false; $('more').before($('earlier').content); $('more').hidden = true; }});
}});
$core.mount(root);
host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "numbers-history.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/numbers-history.html is old: python3 docs/plans/ar-18/build-25.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
