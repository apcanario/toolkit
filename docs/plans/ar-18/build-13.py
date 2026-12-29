#!/usr/bin/env python3
"""The page of AR-18.13, to press: help-split.html, an invented invoice with help at three fields and two split buttons in rcl, for a finger or dense. One file, no request.

    python3 docs/plans/ar-18/build-13.py            writes
    python3 docs/plans/ar-18/build-13.py --check    exit 1 when the page is not what this script gives

The address picks: help-split.html?size=dense&mode=dark&dir=rtl. "Send" takes 1.5 s, and its arrow is off for that time.
The pictures: node docs/plans/ar-18/pictures-13.mjs. With &old=1 the page is as it was before: a hint under each field and one button for each way.
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "menu", "field", "form", "help-button", "split-button")
SHEETS = ("components.css", "plain.css", "desk.css")


def field(name, words, value="", help_=None) -> str:
    more = ""
    if help_:
        text, link = help_
        more = f'<div data-part="help-button" data-el="help-button" class="d-help"><button type="button" data-el="opener" class="d-query" id="{name}-sign" popovertarget="{name}-help" aria-label="Help: {words}">?</button><div data-el="box" class="d-box d-note" id="{name}-help" popover data-from="end"><p data-el="text">{text}</p><a data-el="link" class="d-to d-more-of" href="#{name}">{link}</a></div></div><p class="k d-hint old">{text}</p>'
    return f'<div data-part="field" data-el="field" class="d-field"><label data-el="label" class="k" for="{name}">{words}</label><input data-el="input" class="q d-in" id="{name}" name="{name}" type="text" autocomplete="off" value="{value}">{more}</div>'


def split(name, kind, main, more, *items) -> str:
    ways = "".join('<hr data-el="line" class="d-line">' if not i else f'<button type="button" data-el="item" class="d-item" value="{i}">{i}</button>' for i in items)
    olds = "".join(f'<button type="button" class="btn old">{i}</button>' for i in items if i)
    return f'<div data-part="split-button" data-el="split-button" class="d-duo{" d-loud" if kind else ""}" id="{name}"><button type="button" data-part="button" data-el="main" class="btn{kind}">{main}</button><button type="button" data-part="button" data-el="more" class="btn{kind} d-arm" popovertarget="{name}-ways" aria-label="{more}"></button><div data-part="menu" data-el="menu" class="d-box d-menu" id="{name}-ways" popover>{ways}</div></div>{olds}'


BODY = f"""
<header><h1 class="h">Invoice 1042</h1>
<div data-part="choice" data-el="choice" class="sizes" id="size" aria-label="Size of the controls"><button type="button" data-el="item" class="btn" value="finger" aria-checked="true">For a finger</button><button type="button" data-el="item" class="btn" value="dense">Dense</button></div></header>
<form data-part="form" data-el="form" class="d-form" id="form" aria-label="Invoice 1042"><div data-el="fields" class="d-fields" data-columns="2">
{field("firm", "Customer", "Mill Bakery")}
{field("vat", "VAT number", "501 442 600", ("The tax office gave it to the firm. It stands on each invoice, at the foot.", "Where to find it"))}
{field("ref", "Order", "", ("The number that the customer gave to this order. Their books look for it.", "What an order is"))}
{field("days", "Days to pay", "30", ("The days run from the date of the invoice, and Sundays count.", "How days are counted"))}
</div></form>
<div class="acts">{split("send", " pri", "Send", "Other ways to send", "Send tomorrow", "Send with a copy to me", "", "Keep as a draft")}{split("get", "", "Print", "Other ways to print", "Print two copies", "Save as a file")}</div>
<p id="told" class="told" role="status"></p>
"""
OWN = """.page { box-sizing: border-box; min-height: 100vh; display: grid; grid-template-columns: minmax(0, 880px); align-content: start; gap: 28px; padding: 24px; background: var(--bg); color: var(--fg); font: var(--w-text) var(--t-text)/1.4 var(--sans); }
header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; } .sizes { display: flex; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.acts { display: flex; flex-wrap: wrap; gap: 12px; } .told { min-height: 1.4em; margin: 0; }
.old, .page.was :is(.d-help, .d-arm) { display: none; } .page.was .old { display: block; } .page.was .btn.old { display: inline-flex; } .page.was .d-in { padding-inline-end: 0; }
@media (max-width: 600px) { .page { padding: 16px; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "hang.css", "form.css", "split-button.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "table-by-hand.css").read_text("utf-8"), (HERE / "form-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    files = [UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)]
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-13.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Help button and split button</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><main class="page">{BODY}</main></template></div>
<script>
'use strict';
{{
{board_build.joined(files)}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), one = id => root.getElementById(id), size = one('size');
const set = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
const first = asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger'); set(first); for (const item of size.children) item.setAttribute('aria-checked', item.value === first);
size.addEventListener('partchange', e => set(e.detail.value));
root.querySelector('.page').classList.toggle('was', asked.has('old'));
// an invented app: it says what it did
const say = words => {{ one('told').textContent = words; }}, send = one('send').querySelector('[data-el="main"]');
send.addEventListener('click', () => {{ if (send.ariaBusy === 'true') return; send.ariaBusy = 'true'; say('Sending'); setTimeout(() => {{ send.ariaBusy = 'false'; say('Sent'); }}, 1500); }});
one('get').querySelector('[data-el="main"]').addEventListener('click', () => say('Print'));
for (const id of ['send-ways', 'get-ways']) one(id).addEventListener('partchange', ({{ detail }}) => {{ if (detail.value) say(detail.value); }});
root.addEventListener('click', e => {{ if (e.target.closest('a')) e.preventDefault(); }});
$core.mount(root);
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "help-split.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/help-split.html is old: python3 docs/plans/ar-18/build-13.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
