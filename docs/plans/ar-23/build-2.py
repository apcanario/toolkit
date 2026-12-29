#!/usr/bin/env python3
"""The page of AR-23.2, to press: file-upload.html, one order: its files as tiles, a picture that fills its place, bills that one saves, and a ring that is drawn from the share. File preview, upload and progress, drawn by the base in four themes. One file, no request: the server in it is made up.

    python3 docs/plans/ar-23/build-2.py            writes
    python3 docs/plans/ar-23/build-2.py --check    exit 1 when the page is not what this script gives

The address picks: file-upload.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&with=60 (look: rcl, esc, portfolio, grv; old: before this step, a list of links and an upload with rows; with: files are there, and the picture is so far on its way). The pictures: node docs/plans/ar-23/pictures-2.mjs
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

LOOKS, PARTS = ("rcl", "esc", "portfolio", "grv"), ("button", "field", "file-preview", "progress", "upload")
bare = lambda part: (UI / "lib" / "parts" / f"{part}.html").read_text("utf-8").strip()
SWITCH = "".join(f'<button type="button" data-part="button" data-look-to="{n}">{n}</button>' for n in LOOKS)
TILES = [t if t.startswith("<div") else '<div data-part="file-preview"' + t for t in bare("file-preview").split('\n<div data-part="file-preview"')]
PICTURE, PAPER = (re.search(r'src="([^"]+)"', t)[1] for t in TILES[:2])
SAID = '<p data-el="said" role="status"><span data-el="start" hidden><span data-el="of"></span> On its way</span><span data-el="done" hidden><span data-el="of"></span> Is here</span><span data-el="failed" hidden><span data-el="of"></span> <span data-el="why"></span></span></p>'
WAY = lambda more="": f'<div data-part="progress" data-el="progress"{more}><span data-el="label"></span><span data-el="value"></span><progress data-el="bar" max="100" value="0" hidden></progress>{SAID}</div>'
WORDS = 'data-most="5000000" data-wrong-type="This is no picture and no PDF" data-too-large="Larger than 5 MB" data-failed="Did not arrive. Try it again"'
EMPTY = '<div data-part="file-preview" data-el="preview"><div data-el="text"><span data-el="name"></span><span data-el="size"></span></div><div data-el="view"><span data-el="kind" aria-hidden="true"></span><img data-el="picture" alt=""><span data-el="none" hidden>No picture</span><span data-el="broken" hidden>Cannot be shown</span></div></div>'
END = '<button type="button" data-el="again" aria-label="Try again" hidden></button><button type="button" data-el="remove" aria-label="Remove"></button>'


def upload(name: str, label: str, call: str, hint: str, accept: str, rows: str, *, fill=False, many=False, more="", foot="") -> str:
    listed = f'<ul data-el="rows" aria-label="{label}" hidden>{rows}</ul>'
    return f"""<div data-part="upload" data-el="upload" id="{name}" {WORDS}{more}><div data-part="field" data-el="field"><label data-el="label" for="{name}-file">{label}</label>
<div data-el="area"><input data-el="input" id="{name}-file" type="file" accept="{accept}"{" multiple" if many else ""}><label data-el="call" for="{name}-file">{call}</label>{listed if fill else ""}</div><p data-el="hint">{hint}</p></div>
<p data-el="full" role="status" data-text="Left out: {{count}}"></p>{"" if fill else listed}{foot}</div>"""


COVER = upload("cover", "Picture of the cover", "Choose a picture, or drop it here", "One picture, up to 5 MB. Or paste one", "image/*", f'<li data-el="row" data-progress="cover-way" hidden>{EMPTY}{END}</li>', fill=True, more=' data-paste="page"', foot=WAY(' id="cover-way" hidden'))
SAVE = '<button type="button" data-el="save" aria-label="Save" hidden>Save</button>'
BILLS = upload("bills", "Bills", "Choose files, or drop them here", "PDF or picture, up to 5 MB. At most 4", ".pdf,image/*", f'<li data-el="row" hidden>{WAY()}<span data-el="size"></span>{SAVE}{END}</li>' * 4, many=True, more=" data-paste", foot='<button type="button" data-part="button" data-el="save-all" data-kind="main" aria-disabled="true">Save all</button>')
RING = '<div data-part="progress" data-el="progress" id="ring" data-is="work"><label data-el="label" for="ring-bar">All files</label><div class="ring"><span data-el="value">0 of 5</span></div><progress data-el="bar" id="ring-bar" max="5" value="0"></progress><p data-el="said" role="status"><span data-el="start">On the way</span><span data-el="done" hidden>All are here</span><span data-el="failed" hidden>Stopped</span></p></div>'
SECTION = lambda title, html, more="": f'<section{more}><h2>{title}</h2>{html}</section>'
NEW = SECTION("Files of the order", f'<ul class="tiles" role="list">{"".join(f"<li>{t}</li>" for t in TILES)}</ul>', ' class="wide"') + SECTION("One file fills the place", COVER) + SECTION("Save each one, or all", BILLS) + SECTION("The share as a ring", RING)
LINKS = "".join(f"<li>{re.search(r'data-el=.name.[^>]*>([^<]+)<', t)[1]}, {re.search(r'data-el=.size.>([^<]+)<', t)[1]}</li>" for t in TILES)
OLDER = lambda name, label, call, hint, accept: upload(name, label, call, hint, accept, f'<li data-el="row" hidden>{WAY()}<span data-el="size"></span>{END}</li>' * (4 if name == "old-bills" else 1), many=name == "old-bills")
OLD = SECTION("Files of the order", f"<ul>{LINKS}</ul>", ' class="wide"') + SECTION("One file", OLDER("old-cover", "Picture of the cover", "Choose a picture, or drop it here", "One picture, up to 5 MB", "image/*")) + SECTION("Some files", OLDER("old-bills", "Bills", "Choose files, or drop them here", "PDF or picture, up to 5 MB. At most 4", ".pdf,image/*"))
BODY = f"""<main data-place="page"><div class="over"><p>Order 1042</p><div class="looks" role="group" aria-label="Theme">{SWITCH}</div></div>
<div class="new">{NEW}</div><div class="old">{OLD}</div></main>"""
OWN = """/* the page is no tile of the board: it has no corner */
.root > [data-place="page"] { border-radius: 0 !important; }
[data-place="page"] { container-type: normal; overflow: visible; box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 32px; min-height: 100vh; padding: 32px; background: var(--a-page); color: var(--a-ink); font: var(--a-weight) var(--a-size)/1.4 var(--a-font); }
.over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; padding-bottom: 16px; border-bottom: var(--a-hair) solid var(--a-ink); } .over p { margin: 0; font: var(--a-weight-head) 21px/1.2 var(--a-font-head); } .looks { display: flex; flex-wrap: wrap; gap: 6px; }
h2 { margin: 0 0 12px; font: var(--a-weight-head) var(--a-size-title)/1.25 var(--a-font-head); font-stretch: var(--a-stretch-head); text-transform: var(--a-case-head); }
.new, .old { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 32px; align-items: start; } .wide { grid-column: 1 / -1; }
.tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(158px, 1fr)); gap: 24px 16px; margin: 0; padding: 0; list-style: none; }
/* what an app draws from --at, with the names of the theme */
#ring { display: grid; grid-template-columns: minmax(0, 1fr); justify-items: start; gap: 8px; } #ring p { margin: 0; } #ring [data-el="value"] { unicode-bidi: plaintext; } #ring progress { position: absolute; width: 1px; height: 1px; clip-path: inset(50%); }
.ring { position: relative; display: grid; place-items: center; width: 132px; height: 132px; font: var(--a-weight-head) 21px/1 var(--a-font-head); } .ring::before { content: ""; position: absolute; inset: 0; border-radius: 50%; background: conic-gradient(var(--a-ink) calc(var(--at, 0) * 360deg), var(--a-soft-more) 0); mask: radial-gradient(closest-side, transparent 80%, #000 82%); }
.root:not([data-old]) .old, .root[data-old] :is(.new, .looks) { display: none; }
@media (max-width: 700px) { [data-place="page"] { padding: 16px; gap: 24px; } }"""
APP = """
const wait = ms => new Promise(done => setTimeout(done, ms)), known = new Set(), arrivedOnes = new Set(); let sent = 0;
// a server that is made up: each second file fails the first time
const send = async (item, share, signal) => { const fails = !known.has(item.file) && ++sent % 2 === 0; known.add(item.file); for (let part = 0; part < 1; part += .1) { await wait(160); if (signal.aborted) return; if (fails && part > .5) return false; share(part); } };
const count = () => { const n = [...root.querySelectorAll('#cover-way[data-is="done"], #bills [data-is="done"]')].length; $('ring-bar').value = n; const value = root.querySelector('#ring [data-el="value"]'), words = `${n} of 5`; if (value.textContent !== words) value.textContent = words; const is = n === 5 ? 'done' : 'work'; if ($('ring').dataset.is !== is) $('ring').dataset.is = is; };
new MutationObserver(count).observe(root, { subtree: true, attributes: true, attributeFilter: ['data-is'] });
const upload = $upload, drop = async (id, ...files) => { const data = new DataTransfer(), input = $(id + '-file'); for (const file of files) data.items.add(file); input.files = data.files; for (const type of ['input', 'change']) input.dispatchEvent(new Event(type, { bubbles: true, composed: true })); };
upload.saves($('bills'), send);
if (!asked.has('with')) $('cover').addEventListener('partchange', async ({ detail }) => { if (detail.what !== 'add') return; for (const item of detail.items) { await wait(0); upload.saves($('cover'), send); upload.saveAll($('cover')); } });
"""


def sheet_of(look: str) -> tuple[str, str]:
    """(the faces, the rest) of a theme: its tokens and the base."""
    home = UI / "fronts" / look
    faces = "".join(re.findall(r"@font-face\s*\{[^}]*\}\s*", (home / "components.css").read_text("utf-8")))
    faces = re.sub(r"url\([\"']?(fonts/[^)\"']+)[\"']?\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((home / m[1]).read_bytes()).decode(), faces)
    read = lambda name: (ROOT / name).read_text("utf-8")
    return faces, (home / "design" / "tokens.css").read_text("utf-8") + board_base.base_of(f"ui/fronts/{look}", sorted(PARTS), read, page=False)


def page() -> str:
    sheets = {n: sheet_of(n) for n in LOOKS}
    lib = "\n".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "progress.css", "upload.css", "file-preview.css"))
    joined = board_build.joined([UI / "lib" / "core.js", *(UI / "lib" / f"{p}.js" for p in PARTS)])
    styles = "".join(f'<style data-look="{n}" media="{"all" if n == "rcl" else "not all"}">{board_build.small(css)}</style>\n' for n, (_, css) in sheets.items())
    return f"""<!doctype html>
<html lang="en">
<!-- Written by docs/plans/ar-23/build-2.py. Do not edit. -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>File preview, upload and progress</title><link rel="icon" href="data:,">
<style>body {{ margin: 0; }}
{board_build.small("".join(f for f, _ in sheets.values()))}</style>
<div id="host"><template shadowrootmode="open"><style>{board_build.small(lib)}</style>
{styles}<style>{board_build.small(OWN)}</style><div class="root" id="root" data-cell="page">{BODY}</div></template></div>
<script>
'use strict';
{{
{joined}
const host = document.getElementById('host'), root = host.shadowRoot, asked = new URLSearchParams(location.search), $ = id => root.getElementById(id);
const look = name => {{ for (const s of root.querySelectorAll('style[data-look]')) s.media = s.dataset.look === name ? 'all' : 'not all'; for (const b of root.querySelectorAll('[data-look-to]')) b.setAttribute('aria-pressed', b.dataset.lookTo === name); }};
host.dataset.mode = asked.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dir = asked.get('dir') ?? 'ltr';
if ((asked.get('size') ?? (matchMedia('(pointer: fine)').matches ? 'dense' : '')) === 'dense') host.dataset.size = 'dense';
if (asked.has('old')) $('root').setAttribute('data-old', '');
look(asked.get('look') ?? 'rcl'); root.addEventListener('click', e => {{ const to = e.target.closest('[data-look-to]'); if (to) look(to.dataset.lookTo); }});
{APP.strip()}
$core.mount(root);
// the page is a shadow root, and a paste with the focus nowhere does not come into it: so it is handed on
document.addEventListener('paste', e => {{ if (e.target !== document.body || !e.clipboardData?.files.length) return; e.preventDefault(); drop('cover', e.clipboardData.files[0]); }});
if (asked.has('with')) {{
  const picture = new File([decodeURIComponent({PICTURE!r}.split(',').slice(1).join(',')) + ' '.repeat(24e4)], 'harbour.svg', {{ type: 'image/svg+xml' }}), paper = (name, size) => new File([new Uint8Array(size)], name, {{ type: 'application/pdf' }}), old = asked.has('old') ? 'old-' : '', way = asked.get('with');
  drop(old + 'cover', picture); drop(old + 'bills', paper('may.pdf', 412e3), paper('june.pdf', 24e5), paper('july.pdf', 81e4));
  const of = id => upload.itemsOf($(id)), [cover] = of(old + 'cover'), [may, june] = of(old + 'bills'); if (way) {{ if (way === 'failed') upload.failed(cover); else if (+way < 100) upload.went(cover, way / 100); else upload.arrived(cover); upload.arrived(may); upload.went(june, .4); }}
}}
count(); host.dataset.ready = '';
}}
</script>
</html>
"""


if __name__ == "__main__":
    out, text = HERE / "file-upload.html", page()
    if "--check" in sys.argv[1:]:
        if not out.is_file() or out.read_text("utf-8") != text:
            raise SystemExit("docs/plans/ar-23/file-upload.html is old: python3 docs/plans/ar-23/build-2.py")
    else:
        out.write_text(text, "utf-8")
        print(f"{out}: {len(text.encode()):,} bytes")
