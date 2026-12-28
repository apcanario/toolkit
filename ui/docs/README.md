# ui/docs: the documentation site

One page for each part, a way in from a need to a part, the foundations, and the same for agents. Made from what is there. It is not published.

```
python3 ui/docs/build.py [FOLDER]                 # ui/docs/out/site, in some seconds. Python 3.11, no Node
python3 ui/docs/check.py [FOLDER]                 # is each page whole, and do all forms say the same
python3 -m http.server -d ui/docs/out/site        # look at it: a browser loads no module from a file
python3 -m unittest discover -s ui -p test_docs.py; cd ui && npx playwright test lib-docs
```

## What comes from where

| On the page | From |
|---|---|
| what it is, when, when not, what the app gives, words, limits, status | `<part>.guide.json` |
| "Other parts send you here when" | `not_when` of the other guides |
| elements, states, events, keys, what the library never does | `<part>.json` |
| the state of a part, in the menu, the list, the page and the data | `status.state` in `<part>.guide.json`; the names, what each one means, and the parts that are planned: `lib/states.json` |
| the group of a part, in the menu, the lists, the search and the data | `group` in `<part>.json`; the names and the order of the groups: `lib/groups.json`. In a group: the alphabet |
| the live part and its switches | `board_build.py` with one part in it, the looks, `board.js` as it is |
| an example, live and as code | `<part>.<name>.html`, byte for byte, in a page of its own with `lib/` beside it (`try/`) |
| the files under "Install" | the imports of the script |
| Changes, "In the changelog" | `ui/CHANGELOG.md` when it is there, else `CHANGELOG.md`: the entries that name a folder of the library |
| engines | `engines/*/*.json` |
| Foundations, Install, Make a look | `pages/<name>.md`, written by hand |

Each page of a part has one order: the part with no look, Install, Why use it, How to use it, Get the most out of it, Keys and access, What it is made of, Looks. `part_page()` in `build.py` has it, and `check.py` holds it.

A new part needs its contract, with its `group`, and its state in the guide. With no guide its page says that the guide is in work. It is live when `ui/gallery/board.json` has it. A new look, engine or guide comes in with no change here.

## The files

- `build.py`: reads, makes the pages, writes. `blocks.py`: a page as blocks, with one printer for HTML and one for Markdown, so a page and its twin cannot differ.
- `live.js` (before the board: its data, and where a look comes from), `page.js` (copy, search, the list of needs, the examples), `try.js` (in the page of an example), `site.css` (the frame).
- **Make your kit** is the page of `ui/make/` in this frame: `kit_page()` writes it, `make/` (one file for each look) and `js/make.js`. Its own checks: `ui/make/README.md`. A pinned copy has it when `ui/make/`, `ui/product/` and `ui/take.py` are in the copy.
- `check.py`: links, places, twins, `parts.json`, each line of each contract and guide. It reads the sources itself.

## A page by hand

`pages/<name>.md`, plain Markdown. `pages/install.md` and `pages/make-a-look.md` have their place already: until the file is there, the page says "in work". Any other name comes last in the menu.

- One `#` heading, then `##` and `###`; paragraphs, lists, tables, code between ``` fences, `code`, **strong**, a line with `>` as a note. No HTML, no pictures.
- A link to a page of the site: `foundations.md`, `parts/tabs.md`, `parts/tabs.md#how-to-use-it`. A link to a file of the repo: from this folder, `../../lib/README.md`. It becomes a link to the code.
- `{{names}}`, `{{engines}}`, `{{choose}}` and `{{take}}` on a line of their own: the names of all parts and looks, the engines, all parts with their "not when", and how to take a part.
- `pages/skill.md` is `SKILL.md`, for an agent.

## A site that takes it

`build.write_site(ui, out)` writes one folder, and each address in it is relative: it can stand anywhere. A pinned copy needs `ui/{lib,fronts,concepts,docs,gallery/board*,gallery/frame.css}`, `engines/*/*.json` (in `ui/engines` or beside `ui/`), `CHANGELOG.md` (the same) and `tokens/{showcase,contrast,extract}.py` beside `ui/`. The frame is its own and follows light and dark of the system.
