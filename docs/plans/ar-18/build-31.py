#!/usr/bin/env python3
"""The page of AR-18.31, to press: answer-time.html, one order of a bakery that somebody must answer: when it is picked up, and yes, back or no. A group of buttons and a time, in rcl. One file, no request.

    python3 docs/plans/ar-18/build-31.py            writes
    python3 docs/plans/ar-18/build-31.py --check    exit 1 when the page is not what this script gives

The address picks: answer-time.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&open=1&busy=1&wrong=1&said=1 (grey: the page with no colour; old: before this step, three loose buttons and the time field of the browser; open: the times are open; busy: Decline was pressed and its answer does not come; wrong: a taken time was typed; said: it is approved). The pictures: node docs/plans/ar-18/pictures-31.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "field", "button-group", "time-field")
SHEETS = ("components.css", "plain.css", "extra.css", "desk.css")
TAKEN = ("08:30", "10:30", "11:00", "14:00")
TIMES = "".join(f'<button type="button" data-el="option" class="d-slot" value="{t}"{off}></button>' for t, off in ((f"{m // 60:02d}:{m % 60:02d}", ' aria-disabled="true"' if f"{m // 60:02d}:{m % 60:02d}" in TAKEN else "") for m in range(480, 1080, 30)))
sizes = "".join(f'<button type="button" data-el="item" class="btn" value="{v}">{w}</button>' for v, w in (("finger", "For a finger"), ("dense", "Dense")))
answers = lambda own: "".join(f'<button type="button" data-part="button" data-el="{own}" class="btn{loud}" value="{v}">{w}</button>' for v, w, loud in (("approved", "Approve", " pri"), ("sent back", "Send back", ""), ("declined", "Decline", "")))
field = lambda n, inside: f'<div class="d-field" data-part="field" data-el="field"><label data-el="label" class="k" for="{n}">Pick-up</label>{inside}<p data-el="hint" class="k d-hint">We are open from 8:00 to 17:00</p><p data-el="error" class="k wrong d-foot" hidden>Take a free time from 8:00 to 17:00</p></div>'
entry = lambda n: f'<input data-el="input" class="q p-in d-in" id="{n}" name="{n}" type="time" min="08:00" max="17:00" value="09:30" required>'
BODY = f"""<main class="page">
<div class="over"><h1 class="h">Order 1042</h1><div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls">{sizes}</div></div>
<dl class="facts"><div><dt>From</dt><dd>Mill Bakery</dd></div><div><dt>What</dt><dd>40 loaves, 12 cakes</dd></div><div><dt>For</dt><dd>Tomorrow</dd></div></dl>
<div class="new when">{field("time", f'<div data-part="time-field" data-el="time-field" class="d-with">{entry("time")}<button type="button" data-el="opener" class="d-clock" aria-label="Show the free times"></button><div data-el="box" class="d-box d-times" popover data-from="end"><div data-el="list">{TIMES}</div></div></div>')}</div>
<div class="old when">{field("plain", entry("plain"))}</div>
<div class="ends"><div class="new"><div data-part="button-group" data-el="button-group" class="d-joint" id="answer" aria-label="Your answer to order 1042">{answers("button")}</div></div><div class="old loose" id="loose">{answers("loose")}</div><p id="said" role="status"></p></div>
</main>"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); } .root[data-grey] { filter: grayscale(1); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 28px; max-width: 760px; padding: 32px; font: var(--w-text) var(--t-text)/1.4 var(--sans); } .page :is(.h, .ends p, dl, dd) { margin: 0; }
.over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; } .sizes { display: flex; } .sizes .btn { padding: 0 12px; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.facts { display: grid; border-top: var(--hair) solid var(--line); } .facts > div { display: flex; gap: 16px; padding: 10px 0; border-bottom: var(--hair) solid var(--line); } .facts dt { flex: none; width: 72px; color: var(--mut); font: 400 var(--t-mono)/1.6 var(--mono); }
.when { max-width: 320px; } .ends { display: grid; justify-items: start; gap: 12px; } .ends > .new { width: 100%; } .ends p { min-height: 1.4em; } .loose { display: flex; flex-wrap: wrap; gap: 12px; }
.root:not([data-old]) .old, .root[data-old] .new { display: none; }
@media (max-width: 700px) { .page { gap: 22px; padding: 16px; } .sizes { flex: 1 1 100%; } .sizes .btn { flex: 1; } .when { max-width: none; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "button-group.css", "time-field.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "form-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)])
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-31.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Button group, and time</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><div class="root" id="root">{BODY}</div></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id), old = asked.has('old');
const dense = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); for (const item of $('size').children) item.setAttribute('aria-checked', item.value === value); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
for (const name of ['grey', 'old']) if (asked.has(name)) $('root').setAttribute(`data-${{name}}`, '');
const TAKEN = {list(TAKEN)}, time = $(old ? 'plain' : 'time'), said = $('said');
// the shop knows what is taken, and on the way down it says so before the field looks
const rule = () => time.setCustomValidity(TAKEN.includes(time.value) ? 'Somebody has this time' : '');
for (const type of ['input', 'change']) time.addEventListener(type, rule, true);
$(old ? 'loose' : 'answer').addEventListener('click', async e => {{
  const button = e.target.closest('button');
  if (!button || !time.reportValidity()) return;
  button.setAttribute('aria-busy', 'true'); said.textContent = 'One moment';
  await new Promise(done => {{ if (!asked.has('busy')) setTimeout(done, asked.has('said') ? 0 : 1800); }});
  button.setAttribute('aria-busy', 'false'); said.textContent = `Order 1042 is ${{button.value}}, pick-up at ${{time.value}}`;
}});
dense(asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger')); $('size').addEventListener('partchange', e => dense(e.detail.value));
$core.mount(root);
if (asked.has('wrong')) {{ time.value = '10:30'; for (const type of ['input', 'change']) time.dispatchEvent(new Event(type, {{ bubbles: true }})); }}
if (asked.has('busy')) $(old ? 'loose' : 'answer').lastElementChild.click();
if (asked.has('said')) $(old ? 'loose' : 'answer').firstElementChild.click();
if (asked.has('open') && !old) root.querySelector('[data-el="opener"]').click();
setTimeout(() => {{ host.dataset.ready = ''; }}, 100);
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "answer-time.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/answer-time.html is old: python3 docs/plans/ar-18/build-31.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
