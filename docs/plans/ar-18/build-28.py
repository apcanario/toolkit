#!/usr/bin/env python3
"""The page of AR-18.28, to press: messages.html, one order of a bakery that was not saved, and the strip over the whole app, in rcl. One file, no request.

    python3 docs/plans/ar-18/build-28.py            writes
    python3 docs/plans/ar-18/build-28.py --check    exit 1 when the page is not what this script gives

The address picks: messages.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&say=warning&vain=1 (grey: the page with no colour; old: before this step, a message with no button and no strip; say: what the strip says, fault, warning, info, success or none; vain: the second try did not work either). The pictures: node docs/plans/ar-18/pictures-28.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "message-to-close", "app-message")
SHEETS = ("components.css", "plain.css", "extra.css", "desk.css")
SEAL = '<i class="d-seal" aria-hidden="true"></i>'


def message(kind, title, text="", again="", action="", shut=True, attrs="", hidden=False):
    line = lambda name, words, off="": f'<p data-el="{name}" class="d-detail"{off}>{words}</p>' if words else ""
    body = f'<div data-el="body"><div data-el="words" class="d-news"><p data-el="title" class="d-headline">{title}</p>{line("text", text)}{line("again", again, " hidden")}</div>{action}</div>'
    cross = '<button type="button" data-el="shut" class="d-out" aria-label="Close"></button>' if shut else ""
    return f'<div data-el="message" class="d-notice" data-kind="{kind}"{attrs}{" hidden" if hidden else ""}>{SEAL}{body}{cross}</div>'


PLACE = lambda name, inner: f'<div data-part="message-to-close" data-el="message-to-close" id="{name}">{inner}</div>'
TRY = '<button type="button" data-el="action" class="d-retry">Try again</button>'
STRIP = "".join((
    message("fault", "No network", "What you write is kept on this computer.", "Still no network. What you write is kept.", TRY, False, ' data-when="offline"', True),
    message("warning", "Card payments do not work now", "Take cash until it is repaired.", "", '<a data-el="action" class="d-retry" href="#cash">What to do</a>', False, "", True),
    message("info", "Closed on Friday from 20:00 to 21:00", "We move to a new server.", "", "", True, "", True),
    message("success", "The network is back", "", "", "", False, ' data-when="back"', True)))
HERE_NOW = "".join((
    PLACE("not-saved", message("fault", "Order 1042 is not saved", "Your changes are still here.", "That did not work either. Your changes are still here.", TRY)),
    PLACE("price", message("warning", "The price of flour has changed", "This order still has the old one.")),
    PLACE("closed", message("info", "Mill Bakery is closed on Monday")),
    PLACE("sent", message("success", "The invoice is on its way", "A copy is in your mail."))))
OLD = '<div class="old plain p-alerts"><div data-el="alert" data-part="alert" data-kind="fault" class="p-alert p-fault"><svg class="p-sign" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.4 1 1 7.4v9.2L7.4 23h9.2l6.4-6.4V7.4L16.6 1zM8.6 6.6 12 10l3.4-3.4 2 2L14 12l3.4 3.4-2 2L12 14l-3.4 3.4-2-2L10 12 6.6 8.6z"/></svg><p data-el="title" class="p-title">Not saved</p><p data-el="text">No network. Try again.</p></div></div>'
choice = lambda name, label, items, cls="": f'<div data-part="choice" data-el="choice" class="sizes {cls}" id="{name}" aria-label="{label}">{"".join(f'<button type="button" data-el="item" class="btn" value="{v}">{w}</button>' for v, w in items)}</div>'
BODY = f"""<div class="new"><div data-part="app-message" data-el="app-message" class="d-overall" id="strip">{STRIP}</div></div><main class="page">
<div class="over"><h1 class="h">Order 1042</h1>{choice("size", "Size of the controls", (("finger", "For a finger"), ("dense", "Dense")))}</div>
<div class="new list">{HERE_NOW}</div>{OLD}
<div class="two"><section aria-labelledby="what"><h2 class="h" id="what">What goes out</h2><dl><div><dt>Flour</dt><dd>12 bags</dd></div><div><dt>Yeast</dt><dd>4 boxes</dd></div><div><dt>Salt</dt><dd>2 bags</dd></div></dl></section>
<section class="new" aria-labelledby="try"><h2 class="h" id="try">Try it</h2><p>What the strip over the app says:</p>{choice("say", "What the strip says", (("fault", "No network"), ("warning", "Cards"), ("info", "News"), ("success", "Back"), ("none", "Nothing")), "say")}<p><button type="button" class="btn" id="all">Bring the messages back</button></p></section></div></main>"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); } .root[data-grey] { filter: grayscale(1); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 24px; padding: 24px; font: var(--w-text) var(--t-text)/1.4 var(--sans); } .page :is(.h, p) { margin: 0; } .page section { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 16px; } .page h2.h { font: 300 var(--t-head)/1.15 var(--sans); }
.two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 32px 48px; } .list, .old.plain { display: grid; gap: 8px; max-width: 760px; } dl { margin: 0; border-bottom: var(--hair) solid var(--line); } dl > div { display: flex; justify-content: space-between; padding: 10px 0; border-top: var(--hair) solid var(--line); } dd { margin: 0; font: 400 var(--t-mono)/1.6 var(--mono); }
.over { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; } .over > .h { flex: 1; } .sizes { display: flex; flex-wrap: wrap; } .sizes .btn { padding: 0 12px; } .sizes:not(.say) .btn + .btn { border-inline-start: 0; } .say { gap: 4px; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.new:has(> .d-overall) { display: contents; } .root:not([data-old]) .old.old, .root[data-old] .new.new { display: none; }
@media (max-width: 700px) { .page { padding: 16px; } .two { grid-template-columns: minmax(0, 1fr); } .sizes:not(.say) { flex: 1 1 100%; } .sizes:not(.say) .btn { flex: 1; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "message-to-close.css", "app-message.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8")])
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)])
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-28.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Message to close, and app message</title><link rel="icon" href="data:,">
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
// your own code: a try takes a moment. For an order the third one works; the network is not there
let tries = asked.has('vain') ? 0 : 1;
const messages = root.querySelectorAll('#strip > *'), wait = good => new Promise(done => setTimeout(done, 700, good));
const say = kind => {{ for (const one of messages) one.dataset.is = one.dataset.kind === kind ? 'on' : 'off'; for (const item of $('say').children) item.setAttribute('aria-checked', item.value === kind); }};
root.addEventListener('partchange', e => {{ const {{ target, detail }} = e; if (target.id === 'size') dense(detail.value); else if (target.id === 'say') say(detail.value); else if (detail.action) detail.until = wait(target.id === 'not-saved' && ++tries > 2); else if (target.id === 'strip') queueMicrotask(() => say('none')); }});
$('all').addEventListener('click', () => {{ tries = 1; for (const one of root.querySelectorAll('.list [data-el="message"]')) one.hidden = false; }});
say(asked.get('say') ?? 'fault');
dense(asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger'));
$core.mount(root);
if (asked.has('vain')) for (const name of ['strip', 'not-saved']) $(name).querySelector('button[data-el="action"]').click();
host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "messages.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/messages.html is old: python3 docs/plans/ar-18/build-28.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
