# ui/docs: the documentation site

A home, one menu, a page for each part, a way in from a need to a part, and the same for agents. Made from what is there. The public one is https://armory-kit.com/, from a version.

**A reader reads "component" and "theme".** In the code a component is a `part` and a theme is a `look`, and there the names stay, with the addresses. `words.py` knows the difference: `check.py` is red for a page that says one of the two old words to a reader, and a line of a contract, a guide or the changelog gets the new words when the page is made.

```
python3 ui/docs/build.py [FOLDER]                 # ui/docs/out/site, in some seconds. Python 3.11, no Node
python3 ui/docs/build.py --at-root [FOLDER]       # as it stands at armory-kit.com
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
| Changelog, "What is new" on the home, "In the changelog" | `ui/CHANGELOG.md` when it is there, else `CHANGELOG.md`: the entries that name a folder of the library |
| engines | `engines/*/*.json` |
| the steps of an agent, first in `llms.txt` and in `SKILL.md` | `pages/steps.md`, written by hand; no page of its own |
| `ready/`: each theme to take for an agent with no Python, and `ready/files.json` | `look_of()` of `take.py`, by `ready()` in `build.py` |
| Install, Your first component, Use in a framework, Themes, Make a theme, Foundations, Build with AI | `pages/<name>.md`, written by hand |
| the menu | `MENU` in `build.py`: the sections and their pages. Under "Components" all parts stand by themselves |
| the first words of the home, and the line for an AI | `CLAIM`, `IS`, `GIVE` and `ASK` in `build.py`: approved, `test_docs.py` holds each letter |
| an old address that moved | `MOVED` in `build.py`; `data/addresses.json` has the old ones, and a test holds that none is dead |

Each page of a part has one order: the component with no theme, Build with AI, Install, Why use it, How to use it, Get the most out of it, Keys and access, What it is made of, Themes. `part_page()` in `build.py` has it, and `check.py` holds it.

A new part needs its contract, with its `group`, and its state in the guide. With no guide its page says that the guide is in work. It is live when `ui/gallery/board.json` has it. A new look, engine or guide comes in with no change here.

## The files

- `build.py`: reads, makes the pages, writes. `blocks.py`: a page as blocks, with one printer for HTML and one for Markdown, so a page and its twin cannot differ.
- `live.js` (before the board: its data, and where a look comes from), `page.js` (copy, the examples, the menu that stays as a person left it), `find.js` (the answers of the search: it comes when a person goes to its field), `which.js` (the list of needs), `words.py` (the words of a reader), `try.js` (in the page of an example), `site.css` (the frame).
- **Make your kit** is the page of `ui/make/` in this frame: `kit_page()` writes it, `make/` (one file for each look) and `js/make.js`. Its own checks: `ui/make/README.md`. A pinned copy has it when `ui/make/`, `ui/product/` and `ui/take.py` are in the copy.
- `check.py`: links, places, twins, `parts.json`, each line of each contract and guide. It reads the sources itself.

## The grid

The page is fields with full lines between them, and no line ends in the air: `each line of the grid meets another one` in `ui/tests/lib-docs.spec.ts` follows each one to both of its ends. A new rule in `site.css` that draws a line takes `--line` (round a field) or `--thin` (between cells), and the whole width of its field (`margin-inline: var(--out)`). The bar at the top has the columns of the page under it, so the line beside the menu and the one beside the search go through both.

**The menu:** sections, groups and the page itself open and close. What a person changed is in `sessionStorage` ("library menu"), and a line of script behind the menu puts it back before the first picture. A component that a person closed stays closed when they come back to it by another way; a press on its name in the menu opens it. **The search** is a field in the bar, with a list of links under it.

## A page by hand

`pages/<name>.md`, plain Markdown. `pages/install.md` and `pages/make-a-look.md` have their place already: until the file is there, the page says "in work". Any other name comes after the sections of the menu.

- One `#` heading, then `##` and `###`; paragraphs, lists, tables, code between ``` fences, `code`, **strong**, a line with `>` as a note. No HTML, no pictures.
- A link to a page of the site: `foundations.md`, `parts/tabs.md`, `parts/tabs.md#how-to-use-it`. A link to a file of the repo: from this folder, `../../lib/README.md`. It becomes a link to the code.
- `{{names}}`, `{{engines}}`, `{{choose}}`, `{{take}}`, `{{themes}}`, `{{kit}}` and `{{stage}}` on a line of their own: the names of all parts and looks, the engines, all parts with their "not when", how to take a part, all looks, the way to "Make your kit", and the live component of that page (`shown_here()`).
- `pages/skill.md` is `SKILL.md`, for an agent. `pages/steps.md` stands first in it, at `{{steps}}`, and in `llms.txt`. In the steps `{{looks}}` are the themes to take with their colours, and `{{undrawn}}` the components that not all of them draw. What stands between `<!-- ready -->` and `<!-- /ready -->` goes out when the copy has no `take.py`.
- **The proof of the steps is an agent that knows nothing else:** serve the site, give it the sentence with that address and a wish, and press what it built. How it went the first time: `docs/plans/am-2/README.md`.

## A site that takes it

`build.write_site(ui, out)` writes one folder, and each address in it is relative: it can stand anywhere. Only the sentence for an AI has the whole address, `SITE`.

**At its own address** (`at_root=True`, or `--at-root`) the folder is the root of `SITE`. It has more then, and `check.py` knows it by its `CNAME`:

- `CNAME`: the domain. GitHub Pages serves `docs/` of armory, and each new version writes that folder again; with no `CNAME` in it the domain goes away.
- In the head of each page its address (`canonical`), and what a link to it shows. The title and the description of the home are `CLAIM` and `ABOUT`.
- `link.png`, the picture of a link. `link.mjs` makes it, by hand, when the words of the home or one of its four themes change.
- The icon: the files of `icons/` at the root, and four lines in the head of each page. The examples in `try/` have none, for a person copies them; nor has a site in a folder of another one.
- On the home, what a search engine reads of the site and of the library (JSON-LD). Its words are `CLAIM` and `ABOUT`.
- `sitemap.xml` and `robots.txt`. A robot may read all, for an AI reads `llms.txt` there.
- `404.html`. GitHub Pages gives it for a wrong address in any folder, so its addresses begin at the root: the one page that does.
- The mark that keeps the pages out of text and data mining (`tdm-reservation`), as the portfolio has it. The code stays under MIT.
- The way to the privacy page, `PRIVACY`.

A change of the domain is `SITE`, the text of `pages/build-with-ai.md` and of `ui/product/README.md`, and the tests.

A pinned copy needs `ui/{lib,fronts,concepts,docs,gallery/board*,gallery/frame.css}`, `engines/*/*.json` (in `ui/engines` or beside `ui/`), `CHANGELOG.md` (the same) and `tokens/{showcase,contrast,extract}.py` beside `ui/`. The frame is its own and follows light and dark of the system.
