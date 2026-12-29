#!/usr/bin/env python3
"""The page of AR-18.19, to press: edit-files.html, one bill whose values are edited in their place, with its files, in rcl. One file, no request.

    python3 docs/plans/ar-18/build-19.py            writes
    python3 docs/plans/ar-18/build-19.py --check    exit 1 when the page is not what this script gives

Behind it stands a net that is made up: a value is written in 0.7 seconds, a file goes in small pieces. "Gone" lets each value and each file fail. Beside it stands what the app heard. The address picks: edit-files.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&net=gone&quick=1 (grey: the page with no colour; old: before this step, with fields that are always open and the file input of the browser; net: gone from the start; quick: no waiting, for a picture that is the same each time). The pictures: node docs/plans/ar-18/pictures-19.mjs
"""
import base64
import re
import sys
from pathlib import Path

HERE, ROOT = Path(__file__).resolve().parent, Path(__file__).resolve().parents[3]
UI, LOOK = ROOT / "ui", ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

PARTS = ("button", "choice", "field", "progress", "edit-in-place", "file-preview", "upload")
SHEETS = ("components.css", "plain.css", "extra.css", "desk.css")
ROOM = 5  # files
group = lambda name, label, items: f'<div data-part="choice" data-el="choice" class="sizes" id="{name}" aria-label="{label}">' + "".join(f'<button type="button" data-el="item" class="btn" value="{v}">{w}</button>' for v, w in items) + "</div>"
SIGNS = '<button type="button" data-el="save" class="d-yes" aria-label="Save"></button><button type="button" data-el="cancel" class="d-nay" aria-label="Cancel"></button>'
SAID = '<p data-el="said" class="d-became" role="status"><span data-el="start" hidden>Saving</span><span data-el="done" class="d-kept" hidden>Saved</span><span data-el="failed" class="d-bad" hidden>Not saved. Your words are still here</span></p>'
VALUES = (  # name, label, value, how it is read, attributes of the input, hint, error, words for no value
    ("company", "Company", "North Mill", "", 'type="text" required maxlength="60"', "As it stands on the bill", "Write the name of the company", ""),
    ("amount", "Amount", "1240", "{value} €", 'type="number" min="1" max="99999" required', "In euros, with no cents", "Write a number from 1 to 99999", ""),
    ("contact", "Contact", "", "", 'type="email" maxlength="80"', "", "Write an address, as desk@mill.example", "No address yet"),
    ("note", "Note", "Paid in two parts.\nThe second one is due in June.", "", "", "", "", "No note yet"),
)


def value(name, label, now, text, more, hint, error, none):
    entry = f'<textarea data-el="input" class="q p-in d-in" id="{name}" rows="2" autocomplete="off">{now}</textarea>' if name == "note" else f'<input data-el="input" class="q p-in d-in" id="{name}" {more} value="{now}" autocomplete="off">'
    under = (f'<p data-el="hint" class="k d-hint">{hint}</p>' if hint else "") + (f'<p data-el="error" class="k wrong d-foot" hidden>{error}</p>' if error else "")
    head = f'<label data-el="label" class="k" for="{name}">{label}</label>'
    words = (text or "{value}").replace("{value}", now) if now else ""
    round_it = f' data-text="{text}"' if text else ""
    blank = f'<span data-el="none" class="d-blank"{" hidden" if now else ""}>{none}</span>' if none else ""
    new = f'<div data-part="edit-in-place" data-el="edit-in-place" class="d-put"{round_it}><div data-part="field" data-el="field" class="d-field">{head}<button type="button" data-el="show" class="d-gist"><span data-el="words">{words}</span>{blank}<span data-el="sign" class="d-pen" role="img" aria-label="Change"></span></button><div data-el="edit" class="d-with" hidden>{entry}{SIGNS}</div>{under}{SAID}</div></div>'
    return new, f'<div data-part="field" data-el="field" class="d-field">{head}{entry}{under}</div>'


OF = '<span data-el="of"></span>'
ROW = f'<li data-el="row" class="d-file" hidden><div data-part="progress" data-el="progress" class="d-way"><span data-el="label" class="d-what"></span><span data-el="value" class="d-far"></span><progress data-el="bar" class="d-fill" max="100" value="0" hidden></progress><p data-el="said" class="d-tell" role="status"><span data-el="start" hidden>{OF} On its way</span><span data-el="done" hidden>{OF} Is here</span><span data-el="failed" class="d-bad" hidden>{OF} <span data-el="why"></span></span></p></div><span data-el="size" class="d-heft"></span><button type="button" data-el="again" class="d-anew" aria-label="Try again" hidden></button><button type="button" data-el="remove" class="d-bin" aria-label="Remove"></button></li>'
HINT = f'<p data-el="hint" class="k d-hint">PDF or picture, up to 5 MB. At most {ROOM} files</p>'
UPLOAD = f"""<div data-part="upload" data-el="upload" class="d-load" data-most="5000000" data-wrong-type="This is no PDF and no picture" data-too-large="Larger than 5 MB" data-failed="Did not arrive. Try it again">
<div data-part="field" data-el="field" class="d-field"><label data-el="label" class="k" for="files">Files</label><div data-el="area" class="d-land"><input data-el="input" id="files" type="file" multiple accept=".pdf,image/*"><label data-el="call" class="d-drop" for="files">Choose files, or drop them here</label></div>{HINT}</div>
<p data-el="full" class="d-most" role="status" data-text="There is room for {ROOM} files. Left out: {{count}}"></p>
<ul data-el="rows" class="d-files" aria-label="Files" hidden>{ROW * ROOM}</ul></div>"""
NATIVE = f'<div data-part="field" data-el="field" class="d-field"><label data-el="label" class="k" for="files">Files</label><input data-el="input" id="files" type="file" multiple accept=".pdf,image/*">{HINT}</div>'
new, old = zip(*(value(*one) for one in VALUES))
HEAD = lambda more: f'<div class="over"><h1 class="h">Bill 7</h1>{more}{group("size", "Size of the controls", (("finger", "For a finger"), ("dense", "Dense")))}</div>'
frame = lambda head, values, files: f"""<main class="page">{head}
<div class="two"><div class="bill"><section class="values" aria-label="The bill">{values}</section><section aria-label="Its files">{files}</section></div>
<section class="goes" aria-labelledby="goes"><h2 class="also" id="goes">What the app heard</h2><ol id="told"></ol></section></div></main>"""
BODY = frame(HEAD(group("net", "The net", (("good", "Net: good"), ("gone", "Gone")))), "".join(new), UPLOAD)
OLD = frame(HEAD(""), "".join(old), NATIVE)
OWN = """.root { min-height: 100vh; background: var(--bg); color: var(--fg); } .root[data-grey] { filter: grayscale(1); }
.page { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 24px; padding: 24px; font: var(--w-text) var(--t-text)/1.4 var(--sans); }
.over { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; } .over > .h { flex: 1; } .sizes { display: flex; } .sizes .btn { padding: 0 12px; } .sizes .btn + .btn { border-inline-start: 0; } .sizes [aria-checked="true"] { background: var(--fg); color: var(--bg); }
.two { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 32px 48px; align-items: start; } .bill { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 24px 48px; align-items: start; } .values { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; } .values textarea { resize: none; padding-block: 9px; line-height: 1.3; }
.also { margin: 0 0 8px; font: 400 17px/1.3 var(--sans); } .goes { padding-top: 10px; border-top: var(--hair) solid var(--line); } .goes ol { display: grid; gap: 4px; min-height: 120px; align-content: start; margin: 0; padding: 0; list-style: none; font: 400 14px/1.4 var(--mono); overflow-wrap: anywhere; }
@media (max-width: 1200px) { .two { grid-template-columns: minmax(0, 1fr); } } @media (max-width: 700px) { .page { padding: 16px; } .bill { grid-template-columns: minmax(0, 1fr); } .sizes { flex: 1 1 100%; } .sizes .btn { flex: 1; } }"""


def page() -> str:
    css = lambda f: board_build.for_document((LOOK / f).read_text("utf-8"))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((LOOK / m[1]).read_bytes()).decode(), "".join(css(f)[0] for f in SHEETS))
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "edit-in-place.css", "upload.css"))
    look = "\n".join([(LOOK / "design" / "tokens.css").read_text("utf-8"), *(css(f)[1] for f in SHEETS), (HERE / "desk-by-hand.css").read_text("utf-8"), (HERE / "form-by-hand.css").read_text("utf-8"), (HERE / "frame-by-hand.css").read_text("utf-8")])
    files = [UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)]
    joined = board_build.joined(files)
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-18/build-19.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Edit in place, and upload</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small(faces)}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}
{board_build.small(look)}
{board_build.small(OWN)}</style><div class="root" id="root">{BODY}</div><template id="old">{OLD}</template></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id), quick = asked.has('quick');
const choose = (group, value) => {{ for (const item of group.children) item.setAttribute('aria-checked', item.value === value); }};
const dense = value => {{ if (value === 'dense') host.dataset.size = 'dense'; else host.removeAttribute('data-size'); choose($('size'), value); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
for (const name of ['old', 'grey']) if (asked.has(name)) $('root').setAttribute(`data-${{name}}`, '');
if (asked.has('old')) $('root').replaceChildren($('old').content.cloneNode(true));
dense(asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : 'finger')); $('size').addEventListener('partchange', e => dense(e.detail.value));
let gone = asked.get('net') === 'gone';
if ($('net')) {{ choose($('net'), gone ? 'gone' : 'good'); $('net').addEventListener('partchange', e => {{ gone = e.detail.value === 'gone'; }}); }}
const heard = words => {{ $('told').prepend(Object.assign(document.createElement('li'), {{ textContent: words }})); while ($('told').children.length > 8) $('told').lastChild.remove(); }}, wait = ms => new Promise(done => setTimeout(done, ms));
/** One file on its way. It fails at 60 percent when the net is gone. With quick it stands still at 40 when its name begins with "slow". */
async function bring(item) {{
  for (let share = 0; share <= 1; share += .1) {{
    if (!$upload.went(item, share)) return;
    if (gone && share > .55) {{ $upload.failed(item); return heard(`failed: ${{item.file.name}}`); }}
    if (quick && share > .35 && item.file.name.startsWith('slow')) return;
    if (!quick) await wait(180);
  }}
  $upload.arrived(item); heard(`arrived: ${{item.file.name}}`);
}}
root.addEventListener('partchange', e => {{
  const d = e.detail, name = e.target.querySelector?.('[data-el="label"]')?.textContent;
  if ('was' in d) {{ d.until = (quick ? Promise.resolve() : wait(700)).then(() => !gone); heard(`${{name}}: "${{d.value}}", it was "${{d.was}}"`); }}
  if (d.what === 'add') {{ for (const item of d.items) {{ heard(`added: ${{item.file.name}}`); setTimeout(() => bring(item)); }} for (const item of d.refused) heard(`refused: ${{item.file.name}}`); }}
  if (d.what === 'remove') heard(`removed: ${{d.item.file.name}}`);
  if (d.what === 'again') {{ heard(`again: ${{d.item.file.name}}`); setTimeout(() => bring(d.item)); }}
}});
$core.mount(root);
host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "edit-files.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-18/edit-files.html is old: python3 docs/plans/ar-18/build-19.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
