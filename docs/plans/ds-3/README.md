# DS-3: the site, and how the portfolio takes it

The site is built here and published nowhere. How it is made: `ui/docs/README.md`. `site.html` in this folder has its pictures, for a phone.

## What the portfolio does

It takes the site as it takes the switchboard: a pinned commit, the files byte for byte, and a call of a function. It writes no page of it.

**1. The pin.** In `tools/vendor/ui/PIN.toml`: `commit` is a merge commit of the toolkit's `main` that has `ui/docs/`, and `take` gets three names more. Then `python3 tools/fetch.py --ui`.

```toml
take = ["LICENSE", "ui/lib/*", "ui/fronts/*", "ui/concepts/*", "ui/gallery/board*", "ui/gallery/frame.css", "ui/docs/*", "engines/*/*.json", "CHANGELOG.md"]
```

`tools/vendor/tokens/` stays where it is: the board reads it there.

**2. The call.** Beside `tools/switchboard.py`, after the board is written. `FOLDER` is the one place that says where the site stands.

```python
FOLDER = "systems/library"   # to move the site, change this path


def write_library(out, vendor=VENDOR):
    check_copy(vendor)
    names, path, keep = ("library_docs", "blocks"), list(sys.path), sys.dont_write_bytecode
    sys.dont_write_bytecode = True
    try:
        spec = importlib.util.spec_from_file_location(names[0], vendor / "docs" / "build.py")
        docs = sys.modules[names[0]] = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(docs)
        docs.write_site(vendor, pathlib.Path(out) / FOLDER)
    finally:
        sys.path[:], sys.dont_write_bytecode = path, keep
        for name in names:
            sys.modules.pop(name, None)
```

`write_site()` empties that folder first, so nothing else may stand in it.

**3. What the portfolio's own checks must know.** Each page of this folder has a style sheet and scripts of its own, so hard rule 3 ("theme.css is the only stylesheet") needs a second named exception: this folder, held by `docs/check.py` of the pin and not by `held()`. `docs/check.py` says if the folder is whole: `python3 tools/vendor/ui/docs/check.py <folder>`, exit 1 with a line for each fault.

**4. What stays out.** No link to the folder, no line in `robots.txt` and no sitemap: each of them would name the address.

## What it does by itself

- **Not found by a search engine.** Each page says `noindex, nofollow`, the pages of the examples too. `write_site(…, found=True)` takes that away on the day of the release. A Markdown twin and a JSON file cannot say it: a host like GitHub Pages sends no header for them. Nothing links to them from outside.
- **At any address.** All addresses are relative, also those that a script makes. The tests serve it at `/some/folder/`. To move it to a repo of its own: `python3 ui/docs/build.py <folder>`, and publish that folder.
- **It says how far it is.** The foot of each page and each twin: "Version 0, in work", with the commit. In a pinned copy that is the commit of `PIN.toml`.
- **A look comes when it is chosen,** or when a finger or the focus is on its switch. A page loads one look.

## The weight

With all 18 guides the whole folder is 4.5 MB in 513 files, 1.8 MB when it is packed. 2.8 MB of it are the 14 looks with their fonts, 0.9 MB the pages of the parts with their twins and data, 0.25 MB the scripts. A person loads a small part of that:

| Page, on a phone | Sent before a scroll | First picture | The part, live |
|---|---|---|---|
| the first page | 92 kB | 0.5 s | 1.4 s |
| "Which part do I need?" | 26 kB | 0.6 s | |
| a standard part (tabs) | 78 kB | 0.5 s | 0.6 s |
| an instrument (handpan) | 114 kB | 0.5 s | 1.5 s |

Measured in Chromium with 1.6 Mbit/s, 150 ms to the server and a processor four times slower, the middle of five loads, files packed with gzip. It is not a real phone. An instrument comes later than a standard part: its drawing needs the script, and the picture of a standard part is in the page.

`node ui/docs/speed.mjs` measures it again.
