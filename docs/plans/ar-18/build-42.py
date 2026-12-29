#!/usr/bin/env python3
"""The page of AR-18.42, to press: phone-code.html, four codes in a bakery: the menu, an order whose code gets old, a network, and a long address. QR code, drawn by the base in four themes. One file, no request.

    python3 docs/plans/ar-18/build-42.py            writes
    python3 docs/plans/ar-18/build-42.py --check    exit 1 when the page is not what this script gives

The address picks: phone-code.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&is=old&stay=1 (look: rcl, esc, portfolio, grv; old: before this step, the addresses alone; is: the order is waits, old, read or long; stay: no new code comes). In the page a new code comes one second after the press. The pictures: node docs/plans/ar-18/pictures-42.mjs. Three decoders read them: docs/plans/ar-18/read-42.py
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI = ROOT / "ui"
sys.path.insert(0, str(UI / "gallery"))
import board_base  # noqa: E402
import board_build  # noqa: E402

LOOKS, PARTS = ("rcl", "esc", "portfolio", "grv"), ("button", "qr-code")
bare = lambda part: (UI / "lib" / "parts" / f"{part}.html").read_text("utf-8").strip()
SWITCH = "".join(f'<button type="button" data-part="button" data-look-to="{n}">{n}</button>' for n in LOOKS)
LINK = 'href="https://example.org/menu"'
goes = lambda html: re.sub(r'href="(https://[^"]+)"', r'data-goes="\1"', html)  # the script of the page writes the addresses: a page of a plan has none that begins with //
def code(name, title, more, link="", shown="", text="", was="", label=""):
    """The bare markup with other words."""
    html = bare("qr-code").replace("menu-code", f"{name}-code").replace("QR code with the link to the menu", label or f"QR code: {title}").replace("The menu on your phone", title)
    html = re.sub(r'(<span data-el="more">).*?</span>', lambda m: f"{m[1]}{more}</span>", html)
    html = re.sub(r'<a data-el="link".*?</a>', f'<a data-el="link" href="{link}">{shown}</a>' if link else "", html)
    return html.replace('data-el="qr-code"', f'data-el="qr-code" id="{name}"' + (f' data-text="{text}"' if text else "") + (f' data-is="{was}"' if was else ""), 1)
LONG = "https://example.org/orders/2026/12/29/pick-up?" + "&amp;".join(f"loaf-{i}=rye-with-seeds" for i in range(1, 13))
MENU = code("menu", "The menu on your phone", "Point the camera of the phone at the code, or open the link.", "https://example.org/menu", "example.org/menu")
ORDER = code("order", "Go on with the order", "The code holds for five minutes.", "https://example.org/order/7f3a", "example.org/order/7f3a").replace("A phone has read it. Go on there", "Your phone has the order. Go on there")
NET = code("net", "Network for guests", "Name: Bakery guests. It has no password.", text="WIFI:T:nopass;S:Bakery guests;;")
MANY = code("many", "A long list", "Twelve loaves in one address: finer squares, and a larger code.", LONG, "example.org/orders/2026/12/29")
ALL = (("Menu", MENU), ("Order", ORDER), ("Network", NET), ("Long", MANY))
OLD = "".join(f"<section><h2>{title}</h2><p>{more}</p>{link}</section>" for title, more, link in (("The menu on your phone", "Type this address into the phone.", f'<a {LINK}>example.org/menu</a>'), ("Go on with the order", "Type this address into the phone.", '<a href="https://example.org/order/7f3a">example.org/order/7f3a</a>'), ("Network for guests", "Name: Bakery guests. It has no password.", ""), ("A long list", "Twelve loaves in one address.", f'<a href="{LONG}">example.org/orders/2026/12/29</a>')))
BODY = goes(f"""<main data-place="page"><div class="over"><p>Bakery</p><div class="looks" role="group" aria-label="Theme">{SWITCH}</div></div>
<h1>Take it with you</h1><div class="new">{"".join(f"<section>{html}</section>" for _, html in ALL)}</div><div class="old">{OLD}</div></main>""")
OWN = """/* the page is no tile of the board: it has no corner */
.root > [data-place="page"] { border-radius: 0 !important; }
[data-place="page"] { container-type: normal; overflow: visible; box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 32px; min-height: 100vh; padding: 32px; background: var(--a-page); color: var(--a-ink); font: var(--a-weight) var(--a-size)/1.4 var(--a-font); }
.over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; padding-bottom: 16px; border-bottom: var(--a-hair) solid var(--a-ink); } .over p { margin: 0; font: var(--a-weight-head) 21px/1.2 var(--a-font-head); } .looks { display: flex; flex-wrap: wrap; gap: 6px; }
h1 { margin: 0; font: var(--a-weight-head) var(--a-size-head)/var(--a-leading-head) var(--a-font-head); font-stretch: var(--a-stretch-head); letter-spacing: var(--a-track-head); text-transform: var(--a-case-head); }
.new, .old { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 440px), 1fr)); gap: 32px; } .old h2 { margin: 0 0 8px; font: var(--a-weight-head) var(--a-size-title)/1.25 var(--a-font-head); } .old p { margin: 0 0 8px; } .old a { color: inherit; }
.root:not([data-old]) .old, .root[data-old] :is(.new, .looks) { display: none; }
@media (max-width: 700px) { [data-place="page"] { padding: 16px; } }"""


def sheet_of(look: str) -> tuple[str, str]:
    """(the faces, the rest) of a theme: its tokens and the base."""
    home = UI / "fronts" / look
    faces = "".join(re.findall(r"@font-face\s*\{[^}]*\}\s*", (home / "components.css").read_text("utf-8")))
    faces = re.sub(r"url\([\"']?(fonts/[^)\"']+)[\"']?\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((home / m[1]).read_bytes()).decode(), faces)
    read = lambda name: (ROOT / name).read_text("utf-8")
    return faces, (home / "design" / "tokens.css").read_text("utf-8") + board_base.base_of(f"ui/fronts/{look}", sorted(PARTS), read, page=False)


def page() -> str:
    sheets = {n: sheet_of(n) for n in LOOKS}
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "qr-code.css"))
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)])
    styles = "".join(f'<style data-look="{n}" media="{"all" if n == "rcl" else "not all"}">{board_build.small(css)}</style>\n' for n, (_, css) in sheets.items())
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-42.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>QR code</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small("".join(f for f, _ in sheets.values()))}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}</style>
{styles}<style>{board_build.small(OWN)}</style><div class="root" id="root" data-cell="page">{BODY}</div></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id), order = $('order');
const look = name => {{ for (const s of root.querySelectorAll('style[data-look]')) s.media = s.dataset.look === name ? 'all' : 'not all'; for (const b of root.querySelectorAll('[data-look-to]')) b.setAttribute('aria-pressed', b.dataset.lookTo === name); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
if ((asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : '')) === 'dense') host.dataset.size = 'dense';
if (asked.has('old')) $('root').setAttribute('data-old', '');
look(asked.get('look') ?? 'rcl'); root.addEventListener('click', e => {{ const to = e.target.closest('[data-look-to]'); if (to) look(to.dataset.lookTo); }});
for (const a of root.querySelectorAll('[data-goes]')) a.href = a.dataset.goes;
root.addEventListener('click', e => {{ if (e.target.closest('[data-goes]')) e.preventDefault(); }}); // an invented bakery: nobody is there
let many = 0; root.addEventListener('partchange', e => {{ if (e.detail.again && !asked.has('stay')) setTimeout(() => {{ const link = order.querySelector('[data-goes]'), at = `example.org/order/${{(0x7f3b + many++).toString(16)}}`; link.href = `https://${{at}}`; link.textContent = at; delete order.dataset.is; }}, 1000); }});
if (asked.get('is') === 'long') order.dataset.text = 'x'.repeat(900); else if (asked.has('is')) order.dataset.is = asked.get('is');
$core.mount(root); host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "phone-code.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/phone-code.html is old: python3 docs/plans/ar-18/build-42.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
