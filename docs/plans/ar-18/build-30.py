#!/usr/bin/env python3
"""The page of AR-18.30, to press: no-page-space.html, an app of a bakery that comes to a page that does not open, and its page of the used space, in rcl. One file, no request.

    python3 docs/plans/ar-18/build-30.py            writes
    python3 docs/plans/ar-18/build-30.py --check    exit 1 when the page is not what this script gives

The address picks: no-page-space.html?at=space&size=dense&mode=dark&dir=rtl&grey=1&old=1&vain=1 (at: missing, closed, fault or space; grey: the page with no colour; old: before this step, a number in the place of a page and numbers with no bar; vain: a second try was in vain). The pictures: node docs/plans/ar-18/pictures-30.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "error-page", "used-space")
SHEETS = ("components.css", "plain.css", "extra.css", "desk.css")
choice = lambda of, name, items: f'<div data-part="choice" data-el="choice" class="picks" id="{of}" aria-label="{name}">' + "".join(f'<button type="button" data-el="item" class="btn" value="{v}">{w}</button>' for v, w in items) + "</div>"


def lost(kind, title, text, ways, again="", trace="", old=""):
    more = f'<p data-el="again" hidden>{again}</p>' if again else ""
    line = f'<p data-el="trace" class="d-trace">When you write to us, send this number: <span data-el="number" class="d-cipher">{trace}</span></p>' if trace else ""
    return f"""<div data-view="{kind}" hidden><section class="new d-halt" data-part="error-page" data-el="error-page" data-kind="{kind}"><i data-el="sign" class="d-wall" aria-hidden="true"></i><h1 data-el="title" class="d-fact" tabindex="-1">{title}</h1><div data-el="said" class="d-because" role="status"><p data-el="text">{text}</p>{more}</div><div data-el="ways" class="d-ahead">{ways}</div>{line}</section><div class="old was"><h1 class="h">{old}</h1></div></div>"""


def space(at, label, value, most, now, lines=(), offer="", small=False, unit="GB"):
    high = most * .9
    bar = f'<meter data-el="bar" class="d-blocks" id="{at}" min="0" max="{most}" high="{high:g}"' + (f' value="{now}"' if now is not None else "") + "></meter>"
    said = '<p data-el="said" class="d-tightness">' + "".join(f'<span data-el="{n}" class="d-tight{c}" hidden>{w}</span>' for n, c, w in zip(("near", "full", "over"), ("", " d-shut-in", " d-too-much"), lines)) + "</p>" if lines else ""
    way = f'<a data-el="offer" class="d-make-room" href="#{at}">{offer}</a>' if offer else ""
    return f'<div data-part="used-space" data-el="used-space" class="d-store"{" data-small" if small else ""}><label data-el="label" class="d-kind-of" for="{at}">{label}</label><span data-el="value" class="d-so-much">{value}</span>{bar}{said}{way}</div>'


a = lambda words, main=False: f'<a data-el="offer" class="btn{" pri" if main else ""}" href="#on">{words}</a>'
PAGES = (lost("missing", "We cannot find order 1042", "It may be deleted, or a letter of the address is wrong.", a("See all orders", True), old="Error 404")
         + lost("closed", "You cannot open the invoices", "Only the office sees them. You are signed in as Front Desk.", a("Ask the office", True) + a("Sign in as somebody else"), old="Error 403")
         + lost("fault", "The orders do not open", "The fault is ours. What you wrote is saved.", '<button type="button" data-part="button" data-el="action" class="btn pri">Try again</button>' + a("Go to the start"), "It still does not open. We know about it. Try again in some minutes.", "7F3-19", "Error 500"))
BIG = (space("files", "Files", "6.2 of 10 GB", 10, 6.2, ("Nearly full", "Full. New files do not come in", "Over the limit. New files do not come in")),
       space("mail", "Mail", "9.4 of 10 GB", 10, 9.4, ("Nearly full. Soon no mail comes in", "Full. No mail comes in", "Over the limit. No mail comes in"), "Show the largest mails"),
       space("photos", "Photos", "5 of 5 GB", 5, 5, ("Nearly full", "Full. New photos do not come in", "Over the limit. New photos do not come in"), "Show the largest photos"),
       space("copies", "Copies", "2.6 of 2 GB", 2, 2.6, ("Nearly full", "Full. No new copy is made", "Over the limit. No new copy is made")))
ROWS = (("Shop", "1.1 of 2 GB", 1.1), ("Office", "1.9 of 2 GB", 1.9), ("Bakery", "2 of 2 GB", 2), ("Van", "0.2 of 2 GB", .2), ("Archive", "Not counted yet", None))
TABLE = "".join(f"<tr><th scope=\"row\">{n}</th><td>{space(f'at-{i}', n, w, 2, v, ('Nearly full', 'Full', 'Over the limit'), small=True)}</td></tr>" for i, (n, w, v) in enumerate(ROWS))
OLD_SPACE = '<dl class="old plain-ones">' + "".join(f"<div><dt>{n}</dt><dd>{w}</dd></div>" for n, w in (("Files", "6.2 GB"), ("Mail", "9.4 GB"), ("Photos", "5 GB"), ("Copies", "2.6 GB"), *((n, w.replace(" of 2", "")) for n, w, _ in ROWS))) + "</dl>"
SPACE = f"""<div data-view="space" hidden><h1 class="h">Used space</h1><div class="new half"><section aria-label="The whole shop" class="each">{"".join(BIG)}<p class="add"><button type="button" class="btn" id="more">Add a file</button><button type="button" class="btn" id="less">Take one away</button></p></section><section><h2 class="h">Each computer</h2><table><tbody>{TABLE}</tbody></table></section></div>{OLD_SPACE}</div>"""
BODY = f"""<header class="over"><p class="app">Bakery</p>{choice("at", "Page", (("missing", "Not found"), ("closed", "No right"), ("fault", "A fault"), ("space", "Space")))}{choice("size", "Size of the controls", (("finger", "For a finger"), ("dense", "Dense")))}</header>
<main class="page">{PAGES}{SPACE}</main>"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); font: var(--w-text) var(--t-text)/1.4 var(--sans); } .root[data-grey] { filter: grayscale(1); } :where(.root) :where(.h, p, table) { margin: 0; }
.over { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; padding: 12px 32px; border-bottom: var(--hair) solid var(--line); } .app { flex: 1; font: 400 var(--t-mono)/1.2 var(--mono); }
.picks { display: flex; padding: 0; margin: 0; } .picks .btn { padding: 0 12px; } .picks .btn + .btn { border-inline-start: 0; } .picks [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.page { box-sizing: border-box; padding: 32px; container-type: inline-size; } .was { padding-block: 120px; text-align: center; } [data-view="space"] > .h { margin-bottom: 24px; }
.half { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 32px 64px; } .each { display: grid; align-content: start; gap: 28px; } .add { display: flex; flex-wrap: wrap; gap: 8px; } h2.h { margin-bottom: 8px; font: 300 var(--t-head)/1.15 var(--sans); }
table { width: 100%; border-collapse: collapse; } :is(th, td) { height: var(--hit); padding: 4px 0; border-bottom: var(--hair) solid var(--line); font-weight: inherit; text-align: start; } th { width: 34%; padding-inline-end: 12px; } td .d-store { grid-template-columns: 9.6em minmax(3em, 1fr); }
.plain-ones { display: grid; gap: 8px; margin: 0; } .plain-ones > div { display: flex; gap: 16px; } .plain-ones dt { width: 8em; } .plain-ones dd { margin: 0; }
.root:not([data-old]) .old, .root[data-old] .new, .root [hidden] { display: none; }
@media (max-width: 800px) { .half { grid-template-columns: minmax(0, 1fr); } } @media (max-width: 700px) { .page { padding: 16px; } .over { padding: 12px 16px; } .over .picks { flex: 1 1 100%; } .picks .btn { flex: 1; padding: 0 4px; letter-spacing: 0; text-transform: none; } td .d-store { grid-template-columns: 8.9em minmax(3em, 1fr); } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "error-page.css", "used-space.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8")])
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)])
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-30.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Error page, and used space</title><link rel="icon" href="data:,">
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
const wait = ms => new Promise(done => setTimeout(done, ms)), views = [...root.querySelectorAll('[data-view]')];
function go(name, moved = true) {{
  for (const view of views) view.hidden = view.dataset.view !== name;
  for (const item of $('at').children) item.setAttribute('aria-checked', item.value === name);
  const title = views.find(view => !view.hidden).querySelector(old ? '.old h1, h1.h' : 'h1');
  document.title = `${{title.textContent}} - Bakery`;
  if (moved) {{ title.tabIndex = -1; title.focus({{ focusVisible: false }}); }}
}}
let tries = 0;
root.addEventListener('partchange', e => {{ if (e.detail.action) e.detail.until = wait(700).then(() => ++tries % 2 === 0 && (go('space'), true)); }});
const bar = $('files'), put = by => {{ const now = Math.round(Math.min(11, Math.max(0, +bar.getAttribute('value') + by)) * 10) / 10; bar.setAttribute('value', now); bar.parentElement.querySelector('[data-el="value"]').textContent = `${{now}} of 10 GB`; }};
$('more').addEventListener('click', () => put(.8)); $('less').addEventListener('click', () => put(-.8));
root.addEventListener('click', e => {{ if (e.target.closest('a')) e.preventDefault(); }});
go(asked.get('at') ?? 'missing', false); $('at').addEventListener('partchange', e => go(e.detail.value, false));
dense(asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger')); $('size').addEventListener('partchange', e => dense(e.detail.value));
$core.mount(root);
if (asked.has('vain')) root.querySelector('[data-el="action"]').click();
host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "no-page-space.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/no-page-space.html is old: python3 docs/plans/ar-18/build-30.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
