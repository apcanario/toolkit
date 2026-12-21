# media

Shared media kit driven by design tokens and a per-repo `media.toml`.
Stills (screenshots, share cards, contact sheets, icons) are built in step F1 (`v0.6.0`).
Deterministic motion capture (`window.__capture.seek(t)` and ffmpeg encoding) is built in step F3.

Rule of the kit: same input, same pixels. Fixed viewport, fixed `Date`, animations off, fonts loaded before capture, seeded randomness only.

## Install

Python 3.11+ and Playwright pinned to the toolkit's version, with its Chromium:

```bash
pip install playwright==1.66.1
playwright install chromium
```

`MEDIA_CHROMIUM=/path/to/chrome` overrides the browser. If the default launch fails and `/opt/pw-browsers/chromium` exists, that one is used.

## `media.toml` (one per repo, paths relative to the file)

```toml
[app]
dir = "dist"                       # built folder, served on 127.0.0.1; or url = "http://..."

[tokens]
file = "tokens.json"               # Design Tokens style tree; "$value" leaves

[time]
fixed = "2026-01-01T12:00:00Z"     # Date is frozen to this

[out]
shots = "portfolio/shots"          # defaults shown
store = "store"
cards = "store"
lock  = "media.lock"

[sizes.phone]                      # phone 390x844 and tablet 820x1180, scale 2, are built in
width = 390
height = 844
scale = 2
to = ["shots", "store"]            # which [out] folders get the file

[[screens]]
name  = "detail"                   # file: <name>-<size>.png
route = "/"                        # path (and hash) to open
clicks = ["#go"]                   # selectors clicked in order
wait  = "#detail-text"             # selector that must be visible
sizes = ["phone"]                  # optional; default is every size
# full_page = true, dark = true    # optional

[cards.share]                      # share (1200x630) and feature (1024x500) are built in
template = "tmpl/card.html"        # {{token-name}} and {{var}} placeholders; tokens also as CSS vars
vars = { title = "Name", tagline = "Line" }
out = "share.png"                  # optional file name

[icons]
script = "python3 tools/make_icon.py"   # the app's own script; it still draws the source
source = "assets/icon-only.png"         # 1,024 px; named icon-only.png or icon.png
background = "#0a0a0c"
platforms = ["android"]                 # android, ios, pwa (the generator needs those project folders)

[lock]
include = ["android/app/src/main/res/mipmap-*/*.png"]   # extra files in media.lock
```

Unknown placeholders, unknown sizes, a missing template or a wrong icon size stop the run with exit 2.

## Commands (run from the repo, or give `--config`)

| Command | Does |
|---|---|
| `python3 media/shots.py --config media.toml [--only <screen>]` | Captures every screen at every size. |
| `python3 media/card.py --config media.toml [--only share\|feature]` | Share card and Play feature graphic. Device scale 1: the pixel size is exact. |
| `python3 media/sheet.py <folder> --out sheet.png [--cols 4] [--thumb 240] [--tokens tokens.json]` | Contact sheet with names and pixel sizes. |
| `python3 media/icons.py --config media.toml [--dry-run] [--skip-script]` | App script, source check, `@capacitor/assets@4.0.0 generate`. |
| `python3 media/hashes.py write\|check --config media.toml` | Writes or checks `media.lock`. `check` exits 1 on changed, missing or new files. |

`@capacitor/assets` writes into the project (for example `android/app/src/main/res`). To compare with committed icons, run it on a copy of the project and hash both sides (`lock.include` takes the globs). If the pixels differ, do not replace the committed icons: that is a visible change for Pedro.

## Limits

- Equal hashes hold on one machine and one Chromium build. A different Chromium or font set can move pixels; regenerate the lock there.
- Web fonts: put them in the built app and the kit waits for `document.fonts.ready`. System fonts differ per machine.
- `full_page` shots of pages with viewport-height layouts depend on the viewport; keep the size list fixed.

## Tests

`python3 -m unittest discover -s media -p 'test_*.py'` (needs Chromium; 19 tests, about 20 s). The fixture app, template, tokens and icon script are in `fixtures/`.
