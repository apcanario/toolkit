#!/usr/bin/env python3
"""The page of AR-18.22, to press: ask-open.html, the orders of a bakery in a table whose rows open, and a small question before one of them goes, in rcl. One file, no request.

    python3 docs/plans/ar-18/build-22.py            writes
    python3 docs/plans/ar-18/build-22.py --check    exit 1 when the page is not what this script gives

What is in the order of Quay kiosk comes 0.9 seconds after it is opened, and in that of the Christmas fair it does not come the first time. To take away an order needs 0.7 seconds, and that of the harbour cannot go. The address picks: ask-open.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&open=311,313&ask=311&ticks=1&slow=1&wait=9000 (grey: the page with no colour; old: before this step, with what the library had: a table whose rows show nothing, and `danger` in the page under it; open: which rows are open; ask: for which order the question stands there; ticks: the rows have ticks too; slow: to take one away needs a minute; wait: the milliseconds until what is late comes). The pictures: node docs/plans/ar-18/pictures-22.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "table", "menu", "waiting", "work-table", "toolbar", "act-on-many", "pick-rows", "small-question", "open-rows")
SHEETS = ("components.css", "plain.css", "extra.css", "desk.css")
SIZE = '<div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls"><button type="button" data-el="item" class="btn" value="finger">For a finger</button><button type="button" data-el="item" class="btn" value="dense">Dense</button></div>'
# value, who, when, how it goes, price, what is in it, a word about it
ORDERS = (
    ("311", "Harbour café", "06:40", "By van", "84.00", ("40 loaves of rye", "12 loaves of spelt"), "The door at the yard is open from six."),
    ("312", "Quay kiosk", "07:10", "By bicycle", "31.50", ("12 loaves of rye, cut",), "The kiosk has no key: ring twice."),
    ("313", "West Clinic", "07:30", "By van", "58.20", ("20 rolls", "4 loaves of oat"), "No nuts in any of them."),
    ("314", "Christmas fair", "09:00", "They fetch it", "126.00", ("60 rolls", "8 plaits"), "They pay at the counter."),
    ("315", "Old Mill Press", "11:15", "They fetch it", "18.40", ("3 loaves of rye",), "Until noon on the shelf at the door."),
)
LATE = ("312", "314")
WAIT = '<div data-part="waiting" data-el="waiting" class="d-wait" data-after="300"><span data-el="sign" class="d-beat" aria-hidden="true" hidden></span><p data-el="said" class="d-tell" role="status"><span data-el="start" hidden>The order is on its way</span><span data-el="done" hidden>The order is there</span><span data-el="failed" class="d-bad" hidden>The order did not come</span></p></div><button type="button" data-again hidden>Load it again</button>'


def more(value, who, things, word):
    late = WAIT if value in LATE else ""
    lines = "".join(f"<li>{one}</li>" for one in things)
    return f'<tr data-more><td colspan="5"><div data-inner>{late}<div data-body><ul class="things">{lines}</ul><p>{word}</p><button type="button" class="btn away" popovertarget="sure" value="{value}" data-name="{who}">Take it away</button></div></div></td></tr>'


def row(value, who, when, how, price, things, word):
    return f'<tr data-order="{value}"><td data-tick><button type="button" value="{value}" aria-label="What is in the order of {who}"></button></td><th scope="row">{who}</th><td>{when}</td><td>{how}</td><td data-number data-value="{price}">{price}</td></tr>{more(value, who, things, word)}'


HEAD = '<tr>{first}<th scope="col"><button type="button">Customer</button></th><th scope="col" aria-sort="ascending"><button type="button">Leaves at</button></th><th scope="col">How</th><th scope="col" data-number><button type="button">Price</button></th>{last}</tr>'
TABLE = '<div data-part="work-table" data-el="work-table" class="d-work"><div data-part="table" data-el="table" class="d-scroll"><table data-el="grid" class="d-cells"><caption>Orders of today</caption><thead>{head}</thead><tbody id="rows">{rows}</tbody></table></div><div data-part="nothing-here" data-el="none" class="d-void" hidden><h2 data-el="title" class="d-lead">No order is left</h2><p data-el="text" class="d-why">The next one comes tomorrow.</p></div><div data-el="foot" class="d-under-it"></div></div>'
SURE = """<div data-part="small-question" data-el="small-question" class="d-box d-sure" id="sure" popover><p data-el="ask" class="d-name d-doubt" data-text="Take away the order of {name}?">Take away this order?</p><p data-el="text" class="d-loss">Nobody can bring it back.</p>
<p data-el="said" class="d-outcome" role="status"><span data-el="start" hidden>It is being taken away</span><span data-el="failed" class="d-bad" hidden>It is still there. Try it again</span></p>
<div data-el="foot" class="d-ends"><button type="button" data-el="keep" class="btn">Keep it</button><button type="button" data-el="act" class="btn d-heavy">Take it away</button></div></div>"""
TOLD = '<section class="goes" aria-labelledby="goes"><h2 class="also" id="goes">What the app heard</h2><ol id="told"></ol></section>'
ALL = '<td data-tick><button type="button" aria-label="What is in all orders"></button></td>'
BODY = f"""<div class="tools">{SIZE}</div><main class="page"><h1 class="h">Orders</h1>
<div data-part="open-rows" data-el="open-rows" class="d-opens" id="orders">{TABLE.format(head=HEAD.format(first=ALL, last=""), rows="".join(row(*one) for one in ORDERS))}</div>
{SURE}{TOLD}</main>"""
OLD_ROWS = "".join(f'<tr data-order="{v}"><th scope="row">{who}</th><td>{when}</td><td>{how}</td><td data-number data-value="{price}">{price}</td><td data-act><button type="button" class="old-away" value="{v}" data-name="{who}" aria-label="Take away the order of {who}"></button></td></tr>' for v, who, when, how, price, _, _ in ORDERS)
OLD = f"""<div class="tools">{SIZE}</div><main class="page"><h1 class="h">Orders</h1>
{TABLE.format(head=HEAD.format(first="", last="<td data-act></td>"), rows=OLD_ROWS)}
<div data-part="danger" data-el="danger" class="p-danger" id="danger" hidden><p data-el="text"></p><button type="button" data-el="keep" class="btn p-keep">Keep it</button><button type="button" data-el="act" class="p-act">Take it away</button></div>
{TOLD}</main>"""
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); } .root[data-grey] { filter: grayscale(1); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 20px; padding: 16px 24px 24px; font: var(--w-text) var(--t-text)/1.4 var(--sans); } .page > .h { margin: 0; }
.tools { display: flex; padding: 12px 24px 0; } .sizes { display: flex; } .sizes .btn { padding: 0 12px; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.things { margin: 0 0 6px; padding: 0; list-style: none; } .away { margin-top: 14px; }
.also { margin: 0; font: 400 17px/1.3 var(--sans); } .goes ol { display: grid; gap: 4px; min-height: 72px; align-content: start; margin: 8px 0 0; padding: 0; list-style: none; font: 400 14px/1.4 var(--mono); overflow-wrap: anywhere; }
@media (max-width: 700px) { .page { padding: 12px 16px 16px; } .tools { padding: 12px 16px 0; } .sizes { flex: 1; } .sizes .btn { flex: 1; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "table.css", "waiting.css", "toolbar.css", "act-on-many.css", "work-table.css", "open-rows.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "table-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)])
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-22.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Rows that open, and a small question</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><div class="root" id="root">{BODY}</div><template id="old">{OLD}</template></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id);
const dense = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); for (const item of $('size').children) item.setAttribute('aria-checked', item.value === value); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
for (const name of ['old', 'grey']) if (asked.has(name)) $('root').setAttribute(`data-${{name}}`, '');
if (asked.has('old')) $('root').replaceChildren($('old').content.cloneNode(true));
dense(asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger')); $('size').addEventListener('partchange', e => dense(e.detail.value));
const heard = words => {{ $('told').prepend(Object.assign(document.createElement('li'), {{ textContent: words }})); while ($('told').children.length > 3) $('told').lastChild.remove(); }};
const wait = Number(asked.get('wait') ?? 900), late = new Set({list(LATE)}), bad = new Set(['314']);
/** What is in a late order comes the first time that it is opened. */
const bring = (value, more) => {{ if (!late.delete(value)) return; more.dataset.is = 'work'; setTimeout(() => {{ const no = bad.delete(value); if (no) late.add(value); more.dataset.is = no ? 'failed' : 'done'; }}, wait); }};
const take = value => {{ const row = root.querySelector(`[data-order="${{value}}"]`), more = row.nextElementSibling; if (more?.hasAttribute('data-more')) more.remove(); row.remove(); }};
root.addEventListener('partchange', e => {{
  const {{ row, rows, open, more, again, yes, value, all: every }} = e.detail;
  if (e.target === $('orders')) {{
    heard(every ? `${{open ? 'opened' : 'closed'}} at once: ${{rows.join(', ')}}` : again ? `once more: ${{row}}` : `${{open ? 'opened' : 'closed'}}: ${{row}}`);
    if (every && open) for (const one of rows) bring(one, root.querySelector(`[data-order="${{one}}"]`).nextElementSibling); else if (again || open) bring(row, more);
  }} else if (e.target === $('sure')) {{
    if (!yes) return void (open === false && heard(`the question closed: ${{value}}`));
    heard(`taken away: ${{value}}`);
    e.detail.until = new Promise((done, no) => setTimeout(() => {{ if (value === '311') return no(new Error('it has left')); take(value); done(); }}, asked.has('slow') ? 60000 : 700));
  }}
}});
if (asked.has('ticks')) {{
  const pick = Object.assign(document.createElement('div'), {{ innerHTML: '<textarea data-el="value" hidden autocomplete="off"></textarea>' }}), table = $('orders').firstElementChild;
  for (const row of root.querySelectorAll('thead tr, [data-order]')) row.firstElementChild.insertAdjacentHTML('beforeend', `<input type="checkbox" value="${{row.dataset.order ?? ''}}" aria-label="Tick ${{row.dataset.order ? row.querySelector('th').textContent : 'all'}}">`);
  Object.assign(pick.dataset, {{ part: 'pick-rows', el: 'pick-rows' }}); pick.className = 'd-ticks'; table.before(pick); pick.prepend(table);
}}
let at = null;
root.addEventListener('click', e => {{
  const one = e.target.closest('.old-away'), answer = e.target.closest('#danger button');
  if (one) {{ at = one; $('danger').hidden = false; $('danger').querySelector('[data-el="text"]').textContent = `The order of ${{one.dataset.name}} goes away, and nobody can bring it back.`; }}
  if (answer) {{ $('danger').hidden = true; if (answer.dataset.el === 'act') {{ heard(`taken away: ${{at.value}}`); take(at.value); }} }}
}});
$core.mount(root);
for (const value of (asked.get('open') ?? '').split(',').filter(Boolean)) root.querySelector(`[data-order="${{value}}"] [data-tick] button`)?.click();
if (asked.has('ask')) {{ const one = root.querySelector(`:is(.away, .old-away)[value="${{asked.get('ask')}}"]`); one.scrollIntoView({{ block: 'center' }}); one.click(); }}
host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "ask-open.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/ask-open.html is old: python3 docs/plans/ar-18/build-22.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
