# TPL-2: the kinds `site` and `engine`

Date: 2026-12-24. The guide is `template/README.md`. This file has the facts of the step.

| Fact | Number |
|---|---|
| Engine, from the command to a green gate | 7.5 s |
| Site, from the command to a green gate (Chromium was there) | 49 s, of which the page test 32 s |
| 203 pages in 12 modules | built in 1.0 s; 218 HTML files, 3.4 MB; the longest page 10 kB |
| First visit of a site with no look | about 45 kB: page, CSS, scripts, two fonts, with no compression |
| Rule pack | no finding in the plain style and in each of the ten looks: 7 pages, 5 widths, both themes |
| Faults planted in a site, each found with its file | 15 |
| Page and app, from `main` and from this step | 8 products, 275 files: the same bytes, but for `tools/sw.js` and `tools/build.mjs` (`same.sh` names them) |
| `copier update` on learning, portfolio, shomen-engine, esc, wado-ryu | one file changes, `.copier-answers.yml`: `_commit`, and `kind: page` is new |

**The one new package:** `markdown` 3.11.4, BSD-3-Clause, 120 kB, no dependency. learning uses it too. Only the build needs it.

## Rulings
| Ruling | If it is wrong |
|---|---|
| Each page is a whole HTML file at its own address. learning has a shell that fetches parts; this has not. It works with no script, and a link from outside opens the page itself | A script that changes only `<main>` can come later, in `src/site.js`; the addresses stay |
| The generator is the template's, the HTML is the product's (`src/draw.py`) | A site that needs more than `pages()` and `BLOCKS` takes `tools/build.py` as its own and gets no more updates of it |
| `was` stands in the page or the module, not in one central list | An address of a page that is gone for good has no place: name it in `was` of the page that comes nearest |
| The phone keeps the pages that a person opened, not the whole site | "Keep this module" needs a button and a few lines in `site.js` |
| The row gate looks at 8 pages at most, the full run at each | A fault of layout on a page in the middle is seen at night, not in the pull request |
| A site has no version and no release; an engine has a tag | `[release]` in the profile |
| An engine has its package at the root, not in `src/`: it runs with nothing installed | Move the folder, and `packages` in `pyproject.toml` |

## Not seen
A real phone, GitHub Pages itself, a screen reader, Firefox, Windows. The full run of a site of 200 pages: about 13 minutes by the time of one page.

## The two readers
Each made a site and an engine from the guide alone, in 5 and 6 minutes. The first was not stopped; it named seven gaps of the guide. The second was stopped one time: the line of the guide for a link to `/about/` was under 44 px. It also found that the gate of an engine did not see a changed Markdown example. All of it is repaired; no third reader tried it.

## The offline shell of a page and of an app
It deleted each store whose name begins with `shell-`, so two apps of one GitHub Pages account emptied each other (measured in step RLX-1). The new one is the one allowed exception from "the same bytes". The four tests of `template/shell.test.mjs` are red with the old file. A store with the old name goes only when it holds the first page of this app. An app that still has the old shell deletes only stores that begin with `shell-`, so the new names (`shell /<folder>/ <build>`) are safe from it. The network comes first, as before; `"shell": "cache"` is a choice.
