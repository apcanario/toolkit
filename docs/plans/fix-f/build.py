#!/usr/bin/env python3
"""One form of an invented studio, made of the plain set alone (select, checkbox, radio, link, danger, search, alert, table) and the main button, live in each look. One file, no request.

    python3 docs/plans/fix-f/build.py            writes docs/plans/fix-f/form.html
    python3 docs/plans/fix-f/build.py --check    exit 1 when the file is not the one that the sources give

The words are here, the parts are those of ui/lib, and the drawing is that of the look: its markup and its styles as they are on the board. Needs Python 3.11, and Node for the tokens.
"""
import json
import re
import sys
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent
UI = HERE.parents[2] / "ui"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402
import board_still  # noqa: E402

# the main button of each look that draws it by hand, as its sheet or its board has it
MAIN = {"ram": "btn primary", "wado": "hajime", "rdr": "btn main", "academy": "fill", "rstr": "main", "rlx": "body coral", 
        "minimal": "act", "fantasy": "inked", "scifi": "hold start", "eightbit": "arch plate main", "tube": "face key done"}
BOOKED = [("Bell and rain", "2026-12-28", "28 Dec", 20), ("Drum circle", "2027-01-09", "9 Jan", 90), ("Handpan solo", "2026-12-30", "30 Dec", 45), ("Rain on a roof", "2027-01-02", "2 Jan", 120), ("Sea at six", "2027-01-05", "5 Jan", 30)]

box = lambda kind, name, value, words, more="": f'<label data-el="item"><input data-el="box" type="{kind}" name="{name}" value="{value}"{more}><span data-el="words">{words}</span></label>'
PARTS = [
    ("search", '<form data-part="search" data-el="search" role="search"><label data-el="label" for="find">Find a session</label><input data-el="input" id="find" type="search" autocomplete="off"><button type="button" data-el="clear" aria-label="Clear the search"></button><p data-el="found">5 sessions</p></form>'),
    ("table", '<div data-part="table" data-el="table"><table data-el="grid"><caption>Sessions that are booked</caption><thead><tr><th scope="col"><button type="button">Name</button></th><th scope="col"><button type="button">Day</button></th><th scope="col" data-number><button type="button">Minutes</button></th></tr></thead><tbody>'
     + "".join(f'<tr><th scope="row">{n}</th><td data-value="{v}">{d}</td><td data-number>{m}</td></tr>' for n, v, d, m in BOOKED) + "</tbody></table></div>"),
    ("select", '<div data-part="select" data-el="select"><label data-el="label" for="room">Room</label><select data-el="input" id="room" required><option value="">Choose a room</option><option>Attic</option><option>Cellar</option><option>Garden</option><option>Hall</option></select><p data-el="hint">The garden has no power.</p><p data-el="error" hidden>Choose one of the rooms.</p></div>'),
    ("radio", '<fieldset data-part="radio" data-el="set"><legend data-el="label">How long</legend>' + box("radio", "long", "30", "Half an hour") + box("radio", "long", "60", "1 hour", " checked") + box("radio", "long", "120", "2 hours") + "</fieldset>"),
    ("checkbox", '<fieldset data-part="checkbox" data-el="set"><legend data-el="label">Have ready for me</legend>' + '<label data-el="item"><input data-el="box" type="checkbox" data-all><span data-el="words">All three</span></label>' + box("checkbox", "have", "mats", "Mats") + box("checkbox", "have", "tea", "Tea", " checked") + box("checkbox", "have", "blankets", "Blankets") + "</fieldset>"),
    ("link", '<div data-el="group"><p data-el="text">Shoes stay at the door: see <a data-part="link" data-el="link" href="#rules">the rules of the house</a></p><a data-part="link" data-el="link" href="#way">The way to the studio</a><a data-part="link" data-el="link" href="#prices" data-visited>Prices</a><a data-part="link" data-el="link" href="https://www.w3.org/WAI/" rel="external">Help for all at w3.org</a></div>'),
    ("danger", '<div data-part="danger" data-el="danger"><p data-el="text">All 5 booked sessions go away, and nobody can bring them back.</p><button type="button" data-part="button" data-el="keep">Keep them</button><button type="button" data-part="button" data-kind="danger" data-el="act">Delete 5 sessions</button></div>'),
]
# the words of info, success and warning come from what a person did
ALERTS = {"success": ("Booked", "-"), "fault": ("Not booked", "A room is missing. Choose one."), "warning": ("All sessions are gone", "The list is empty now."), "info": ("Not booked yet", "Choose a room, then book it.")}


def tile(look, part: str, bare: str) -> str:
    return f'<div data-cell="{part}">{board_still.dress(bare, look.markup[part])}</div>'


def alert(look, kind: str) -> str:
    """One alert: the look draws four in a tile."""
    four = "".join(f'<div data-part="alert" data-el="alert" data-kind="{k}"><p data-el="title">{t}</p><p data-el="text">{w}</p></div>' for k, (t, w) in ((k, ALERTS[k]) for k in ("info", "success", "warning", "fault")))
    drawn = board_still.Tree(board_still.dress(f'<div data-el="group">{four}</div>', look.markup["alert"])).top
    for node in board_still.every(drawn):
        node[2] = [c for c in node[2] if isinstance(c, str) or c[1].get("data-kind") in (None, kind)]
    html = board_still.text_of(drawn)
    return f'<div data-cell="alert">{html}</div>' if "data-place=" in html else html


def page() -> str:
    board, looks = board_build.read(UI), {}
    for name, look in board.looks.items():
        look.markup = {**look.markup, **(own := board_build.drawn_by(look.folder, [*(p for p, _ in PARTS), "alert"]))[0]}
        css = look.css if ".p-ground" in look.css else look.css + board_build.small((look.folder / "plain.css").read_text("utf-8"))
        css += "" if "/*part:names*/" in look.css else own[1]
        tiles = dict((p, tile(look, p, bare)) for p, bare in PARTS)
        lock = '<i class="echo"></i><i class="charge"></i>' if name == "scifi" else ""
        send = (f'<div class="send p-ground{" red" if name == "academy" else ""}"><div class="plain"><button type="submit" class="{MAIN[name]}">{lock}Book the room</button></div></div>' if name in MAIN else
                '<div data-cell="button"><div data-place="send"><button type="submit" data-part="button" data-kind="main">Book the room</button></div></div>')
        looks[name] = {"word": look.word, "css": css, "html": tiles["search"] + tiles["table"] + '<form id="book" novalidate>' + tiles["select"] + tiles["radio"] + tiles["checkbox"] + tiles["link"] + f'{send}<div id="said" role="status" tabindex="-1"></div></form>' + tiles["danger"],
                       "alerts": {k: alert(look, k) for k in ALERTS}}
    lib = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in ("button", "select", "checkbox", "search", "table"))])
    choose = "".join(f"<option value={n}>{escape(k['word'])}</option>" for n, k in looks.items())
    data = json.dumps({"base": board.lib + board_build.small((UI / "lib" / "table.css").read_text("utf-8")) + FRAME, "looks": looks}, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    return PAGE.format(faces="".join(board_build.inside(k) for k in board.looks.values()), choose=choose, data=data, lib=lib)


# a page and not a board: a tile is as high as what is in it
FRAME = """
:host { all: initial; display: block; }
[data-cell], .send { all: initial; display: block; }
[data-cell] > .p-ground, #said > .p-ground { display: block; padding: 0; container-type: inline-size; height: auto; }
[data-cell] > .p-ground :is(.plain, .form, .cells) { position: static !important; height: auto; }
[data-cell] > .p-ground > .cells { width: auto; margin: 0; }
[data-cell] > .p-ground.form, [data-cell] > .p-ground .form { padding: 16px; }
[data-cell] > .p-ground > .plain { padding-bottom: 24px; }
[data-cell="table"] > .p-ground > .p-table { position: static; max-height: 420px; }
[data-cell] > [data-place][data-place] { height: auto; overflow: visible; container-type: inline-size; }
#book { display: grid; gap: 12px; } .all { display: grid; gap: 12px; }
#said:empty { display: none; }
.send > .plain { display: grid; padding: 0; background: none; border-radius: 0; } .send button { width: auto; min-height: 56px; } .send .arch { padding-inline: 16px; } .send .block { font-size: 24px !important; line-height: 1 !important; }
"""
PAGE = """<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>A form of the plain set</title><link rel="icon" href="data:,">
<style>
{faces}
body {{ margin: 0; padding: 12px 16px 40px; background: #e4e4e4; color: #171717; font: 400 14px/1.4 system-ui, sans-serif; }} body[data-mode="dark"] {{ background: #191919; color: #f2f2f2; }}
header {{ display: flex; gap: 12px; align-items: center; max-width: 440px; margin: 0 auto 12px; }} header > select, header > button {{ min-height: 44px; font: inherit; }} header > select {{ flex: 1; }}
#host {{ max-width: 440px; margin: 0 auto; }}
</style>
<header><select id="look" aria-label="Look">{choose}</select><button id="mode" type="button" aria-pressed="false">Dark</button></header>
<main id="host"></main>
<script type="application/json" id="data">{data}</script>
<script>
'use strict';
{{
{lib}
const {{ base, looks }} = JSON.parse(document.getElementById('data').textContent), host = document.getElementById('host'), root = host.attachShadow({{ mode: 'open' }}), $ = s => root.querySelector(s);
const asked = new URLSearchParams(location.search), look = document.getElementById('look'), mode = document.getElementById('mode');
let stop = () => {{}};
const say = (kind, title, words) => {{
  $('#said').innerHTML = looks[look.value].alerts[kind];
  if (title) {{ $('#said [data-el="title"]').textContent = title; $('#said [data-el="text"]').textContent = words; }}
}};
const count = () => root.querySelectorAll('tbody tr').length;
const told = () => {{ $('[data-el="danger"] > [data-el="text"]').textContent = count() ? `All ${{count()}} booked sessions go away, and nobody can bring them back.` : 'No session is booked, so there is nothing to delete.'; $('[data-el="act"]').textContent = count() ? `Delete ${{count()}} sessions` : 'Delete sessions'; for (const b of root.querySelectorAll('[data-el="act"], [data-el="keep"]')) b.disabled = !count(); }};
function show() {{
  stop();
  host.dataset.mode = document.body.dataset.mode = mode.getAttribute('aria-pressed') === 'true' ? 'dark' : 'light';
  const sheet = css => {{ const s = new CSSStyleSheet(); s.replaceSync(css); return s; }};
  root.adoptedStyleSheets = [sheet(base), sheet(looks[look.value].css), sheet('.p-ground > :is(.plain, .form) {{ position: static !important; }}')];
  root.innerHTML = `<div class="all">${{looks[look.value].html}}</div>`;
  stop = $core.mount(root);
  say('info');
}}
root.addEventListener('submit', e => {{
  e.preventDefault();
  if (e.target.id !== 'book') return;
  // the first one that is not valid takes the focus, and its error shows (checkValidity sends `invalid`)
  if (!e.target.checkValidity()) {{ say('fault'); $(':invalid:not(form, fieldset)').focus(); return; }}
  const room = $('#room').value, long = root.querySelector('[name="long"]:checked'), have = [...root.querySelectorAll('[name="have"]:checked')].map(b => b.value), row = document.createElement('tr');
  row.innerHTML = `<th scope="row">${{room}}</th><td data-value="2027-01-12">12 Jan</td><td data-number>${{long.value}}</td>`;
  $('tbody').prepend(row);
  say('success', 'Booked', `${{room}}, ${{long.closest('label').textContent.toLowerCase()}}${{have.length ? `, with ${{have.join(' and ')}}` : ''}}.`);
  $('[data-el="found"]').textContent = `${{count()}} sessions`; told();
}});
root.addEventListener('change', e => {{ if (e.target.id === 'room' && e.target.value && $('#said [data-kind="fault"]')) say('info', 'Not booked yet', `The room is there: ${{e.target.value}}. Now book it.`); }});
root.addEventListener('input', e => {{
  if (e.target.id !== 'find') return;
  const rows = [...root.querySelectorAll('tbody tr')], word = e.target.value.trim().toLowerCase();
  for (const row of rows) row.hidden = !row.cells[0].textContent.toLowerCase().includes(word);
  const left = rows.filter(row => !row.hidden).length;
  $('[data-el="found"]').textContent = !word ? `${{rows.length}} sessions` : left ? `${{left}} of ${{rows.length}} sessions` : 'No session has this word';
}});
root.addEventListener('click', e => {{
  if (e.target.closest('[data-el="keep"]')) say('info', 'Nothing changed', `All ${{count()}} sessions are still here.`);
  if (e.target.closest('[data-el="act"]')) {{ $('tbody').replaceChildren(); $('[data-el="found"]').textContent = 'No session is booked'; say('warning'); told(); $('#said').focus(); }}
  if (e.target.closest('a[href^="#"]')) e.preventDefault();
}});
look.value = asked.get('look') in looks ? asked.get('look') : 'esc';
mode.setAttribute('aria-pressed', asked.get('mode') === 'dark');
look.addEventListener('change', show);

const turned = () => {{ mode.textContent = mode.getAttribute('aria-pressed') === 'true' ? 'Light' : 'Dark'; }};
mode.addEventListener('click', () => {{ mode.setAttribute('aria-pressed', mode.getAttribute('aria-pressed') !== 'true'); turned(); show(); }});
turned();
show();
}}
</script></html>
"""

if __name__ == "__main__":
    out, now = HERE / "form.html", page()
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text("utf-8") == now else f"{out.name} is old: python3 docs/plans/fix-f/build.py")
    out.write_text(now, "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")
