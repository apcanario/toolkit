# template

A new product, complete from the first commit. A `copier` template (`copier.yml` at the root of the toolkit, files in `template/files/`). Needs Python 3.11+, git, Node 22, npm. Built in step P2.

## From go to a green repo
For a public repo that a person made and that is empty. An agent can do all of it, apart from the last step and what a person must say for the page about privacy (point 9). About 30 seconds of machine time up to `verify.sh`. A browser for the page test, first, one time for each machine: point 3.
```
git clone https://github.com/<owner>/<name> && cd <name>
git commit --allow-empty -m "Start" && git push -u origin main      # only when the repo has no commit: a pull request needs a main
git switch -c start
uvx --from copier==9.19.1 copier copy --defaults --vcs-ref main -d name=<name> -d "title=<Title>" -d "description=<One sentence.>" -d kind=<page, app, site or engine> gh:apcanario/toolkit .
npm ci                                                              # not for an engine
                                                                    # fill in the page about privacy: here (point 9), not for an engine
                                                                    # your own slices: here (point 5)
npx cap add android                                                 # only with the target android
git add -A && git commit -m "First commit"
sh scripts/guard/verify.sh                                          # its last line begins with: verify: OK
git push -u origin start                                            # then open the pull request; merge it when the check `gate` is green
```
- **For an app or a site, in the same `copier` line:** `-d look=<none, or a folder of ui/fronts/>`; an app also `-d "engines=[sound-start, stage]"`; a page or an app for the phone `-d "targets=[web, android]"`. What they are: "A new app", "A new site".

1. **No `--trust`, and nobody has to say yes.** The copy runs no script: it only writes files. Each command that runs something is a line above. (`copier update` still asks for `--trust`: see "Change of the standard".)
2. **Tools:** Python 3.11+, git, `uvx`, and Node 22 with npm (not for an engine). A site also needs `pip install -r requirements.txt` in a virtual environment before `verify.sh`.
3. **The browser of the page test:** `npx playwright install chromium`, one time for each machine. Where one is there already and may not be installed again: `export VERIFY_CHROMIUM=<path of chromium>` (in a cloud session of Claude: `/opt/pw-browsers/chromium`).
4. **`verify.sh` compares with `main`**, so that empty first commit is why it looks at each file. `not run here: gitleaks, actionlint, zizmor` in its last line is no fault: GitHub runs them. To have them here: `sh scripts/guard/tools.sh`.
5. **You bring your own slices?** Say `-d own_slices=true`: the board then has no item "plan the slices" and no example slice. Before the first commit, put a file for each slice in `backlog/`, with `python3 .agent/board.py add "<title>" --size S --done-when "<line>"`, then `board.py view` and `board.py check`, and write the first one in `docs/NEXT.md`. Without it: fill `04-slice-1`, or delete it when your own slices are there.
6. **Not on GitHub yet?** `mkdir <name> && cd <name> && git init -b main` in the place of the first line, and no `git push`.
7. **After the merge, the owner, one time:** `sh guard/ruleset.sh --apply <name>` from a clone of the toolkit makes `gate` and `guard` required (`guard/README.md`, step 6). Pages: Settings, Pages, Source: GitHub Actions, and only after the check of point 9.
8. **The first change** comes after that merge, on a new branch from `main`, with a line in `docs/CHANGELOG.md` under `[Unreleased]`: the check is red without it when source changed. While you work: `python3 .agent/gate.py run --base HEAD`. `"kind": "nothing"` with `"passed": true` means that only docs or the board changed, so no test had to run. Before the push: `sh scripts/guard/verify.sh`.
9. **The page about privacy.** A page, an app and a site have it from the first day, with a link to it and the mark `<meta name="tdm-reservation" content="1">` in the head of each page. Its file: `www/privacy.html`, in an app `src/privacy.html`, in a site the block "The page about privacy" in `src/draw.py`.
   - **Fill in** each place that says `TO FILL IN`: the date, the contact as a link and, in a page or an app, what it keeps on the phone. The check is red until then. An agent does not invent them: it asks.
   - **Before it is published, a person checks that each sentence there is true for this product:** is there an account? Analytics? Does it send crash reports? What does a server see? The host of an app that is on the web gets the address of the connection too, and the approved words of an app have no sentence about that. Look again with each change that touches one of these.
   - **The words are Pedro's**, approved one by one: `template/privacy.jinja`. A sentence that is not true in a product, or one that is missing, waits for his yes. Then it changes in the page and in its test (`tests/privacy.test.mjs`, in a site `tests/test_site.py`).
   - A page of your own needs the mark and the link too; in a site `shell()` gives both. A product from before this page gets none by an update.

## New product
What the command above can ask, with no `--defaults`: name, title (default the name), one line, kind (**page**: one page of plain HTML; **app**: TypeScript and Vite, see "A new app"; **site**: many pages from folders of Markdown and data, see "A new site"; **engine**: a Python package with no screen, see "A new engine"), for a page or an app its targets (web, Android) and its app id (Android only), for an app its engines, for an app or a site its look, for a page "old repo?" (no), and "your own slices?" (no). `--vcs-ref main` takes the newest commit of `main`; the product pins that commit. Never run it without `--vcs-ref`: the old tags have no template. Slice 01 adds the nightly run.

You get, for a page: a first page on the component kit (installable, opens offline, passes the rule pack in both themes), `.agent/`, `AGENTS.md` with the router text, `backlog/` (idea as done, then plan, design, slice 1), `docs/`, `design/`, `marketing/product.md`, `portfolio/`, `media.toml`, the guard and the workflows. Pages publishes only when Pages is switched on. Android: `android/`, `fastlane/metadata/android/` and one backlog item for the key and the listing. Release: `release/README.md`. `npm run shot` draws the first page at 390 px, light and dark, in `.media/` (not in git).

## A new app
```
uvx --from copier==9.19.1 copier copy --defaults --vcs-ref main -d kind=app -d name=<name> -d "title=<Title>" -d "engines=[sound-start, stage]" -d look=none gh:apcanario/toolkit <folder>
cd <folder> && npm ci
npm run dev        # the page while you work: http://localhost:5173
npm run check      # types, unit tests, the locks of the copies, the build, the page in Chromium, a reload with no network
```
- `engines`: `[]`, or any of `sound-start` (opens the audio, wakes it, lets it sleep), `clock` (windows of audio time, to put notes in), `pitch` (the frequency of a note), `file-out` (a file leaves the app: the share sheet, or a download; an Android app needs a plugin for it), `stage` (a canvas with the size of its box, and its frames), `haptics` (a short vibration), `random` (the same numbers from a seed), `wake-lock` (keeps the screen on), `storage` (one database in IndexedDB, with its versions, and whole transactions). In the app the head of `engines/<name>.js` says how to call it, and `src/main.ts` has a line that works.
- `look`: `none` (a plain style of your own in `src/tokens.css` and `src/app.css`), or a folder of `ui/fronts/`. Android too: `-d "targets=[web, android]"`.
- Chromium of Playwright: `npx playwright install chromium` one time. Where a browser is there already and may not be installed again: `export VERIFY_CHROMIUM=<path of chromium>`.
- The first commit and its check: "From go to a green repo". Then, after a change and before its commit: `python3 .agent/gate.py run --base HEAD`. Green is `"passed": true`. GitHub runs it inside `sh scripts/guard/verify.sh`, which looks at the changelog, the board and the secrets too.

**Where things are.**
| Folder | What | Whose |
|---|---|---|
| `index.html`, `src/` | the page, its code and CSS. `src/main.ts` starts the app and uses each engine in one line; `src/settings.ts` is logic with no page in it, its test beside it; `src/privacy.html` is the page about privacy, at `/privacy.html` | yours |
| `public/` | files that keep their name: manifest, icons, all that the code loads by its address | yours |
| `tests/` | `page.spec.mjs` (the built page: the rule pack, each file, no network, one thing that a person does), `shell.test.mjs`, `privacy.test.mjs` | yours |
| `lib/` | what a control does: all parts of `ui/lib/` (`ui/lib/README.md`). Import those that the page has | a copy |
| `engines/`, `look/` | the engines and the look that you chose | a copy |
| `vite.config.ts`, `tsconfig.json`, `tools/` | the build, the type check, the offline shell with the list of the built files | the template's |

**The first change.** Write markup in `index.html` and code in `src/main.ts`, and delete what you do not need there: an import, its line, its element. `src/main.ts` must keep its last two lines, the one with `serviceWorker` and the one with `release: page ready`. `mount(document)` goes with the last part, `src/settings.ts` and its test go when you keep nothing. The folder `lib/` and the link to `lib.css` stay. A test in `tests/page.spec.mjs` that is about something you took out ("the level is kept") goes too, and yours comes in its place. The check says `FAILED` after `7 passed`? Then a rule of the rule pack was red: `verify-report.json` names it. "Examined nothing" for a rule: the page has no such thing now, so name the rule in `allowEmpty` of `tests/page.spec.mjs`.
- A control: native markup with `data-part` and `data-el`, `import '../lib/<part>.js'`, one `mount(document)`. An element with no `data-part` (a plain button with a click) needs no part.
- Sound starts only in a touch or a click. There: `sound ??= openSound('interactive'); void sound?.wake();`, and build the tone on `sound.ctx`. It is null where there is no audio. In a page test, count the tones: in `page.addInitScript` put a function of your own in the place of `OscillatorNode.prototype.start`.
- A canvas needs its size from CSS. In `draw` call `size()` first and scale by its `k`. `start()` draws frame after frame; for a still picture call `poke()`, at the start and again when something changed: a value, the size of the window, light or dark.
- No `enum`, no `namespace`, no `constructor(private x)`: Node and Vite only take the types away. An import of your own file says `.ts`.
- A file that the page loads by a name in a text (`fetch('./x.json')`) must be in `public/`. Else it is not in the build: the page test finds it when it is loaded at the start; for one that comes after a tap, let a test tap.

**The offline shell** (also of a page). It asks the network first and takes the kept file when there is none. A start that does not wait: `"shell": "cache"` at the top level of `package.json`. The app then opens from the phone, and a new build comes with the start after it.

**One more engine, a newer one, another look.** From a clone of the toolkit on `main`, in the folder of the app:
```
python3 <toolkit>/ui/take.py --engines pitch --into engines     # one more; those that are there come at the same commit
python3 <toolkit>/ui/take.py --into lib                         # the library again, at the commit of the clone
python3 <toolkit>/template/tasks.py look rcl                    # look/ again, or another look
```
The first engine, or the first look, of an app: write the folder in `npm test` too (`node tools/taken.mjs lib engines look`); a test says so when you forget. A first look also needs its link in `index.html` (`/look/look.css`) and the four lines that set `<html data-mode>`; the easy way is to say the look at the start.

**The look.** `look/look.css` is the CSS of `ui/fronts/<look>/` for a page: `:host` is `:root`, and the ground, the ink and the type of the page are at its end. The mode is `<html data-mode>`, set in `index.html` from the phone. `look/markup/<part>.html` is the drawing of each part: an element with `data-el` is a place for the live element, the rest is decoration, and the outer box needs a height (`.cell` in `src/app.css`). For a new product `design/README.md` says `www/`: in an app that is `src/`. The colours of the bar of the phone in `index.html` and the manifest are the plain ones: change them.

## A new site
For many pages to read: a course, a handbook, a set of notes. Needs Python 3.11+, git, Node 22 and npm (Node only for the page test). Run all of it in Linux, macOS or Git Bash.
```
uvx --from copier==9.19.1 copier copy --defaults --vcs-ref main -d kind=site -d name=<name> -d "title=<Title>" -d "description=<One sentence.>" -d look=none gh:apcanario/toolkit <folder>
cd <folder> && npm ci
python3 -m venv .venv && . .venv/bin/activate      # Windows: . .venv/Scripts/activate. In each new terminal: only the second part
pip install -r requirements.txt                    # one package: markdown
npx playwright install chromium                    # one time for each machine
npm run serve                                      # builds, then http://localhost:8080. Ctrl+C, and again, after a change
npm run check                                      # each edition, the unit tests, the pages in Chromium, a start with no network
```
- `look`: `none` (DM Sans and plain colours, in `src/tokens.css`), or a folder of `ui/fronts/`: academy, esc, grv, portfolio, ram, rcl, rdr, rlx, rstr, wado. All of them are light and dark, by the setting of the phone.
- A browser is there already and may not be installed again: `export VERIFY_CHROMIUM=<path of chromium>`, and leave out the line with `playwright install`.
- The first commit and its check: "From go to a green repo". Then, after a change and before its commit: `python3 .agent/gate.py run --base HEAD`. Green is `"passed": true`.

**Where things are.**
| Place | What | Whose |
|---|---|---|
| `catalog.toml` | the title, the language, the order of the modules, the editions | yours |
| `modules/<module>/` | the content: `module.toml`, one `.md` or `.json` for each page, pictures and other files | yours |
| `src/` | `draw.py` draws each page, `site.css`, `tokens.css` (colours, type), `site.js`, `fonts/` | yours |
| `public/` | the manifest and the icons (`npm run icons` after a change of `icon.svg`) | yours |
| `tests/` | `page.spec.mjs` (Chromium), `test_site.py` | yours |
| `lib/`, `look/` | the part of `ui/lib/` that opens the list of a module; the look that you chose | a copy |
| `tools/`, `requirements.txt` | the generator, the offline shell | the template's |

**A module** is a folder. No code changes and no list needs a new line.
```
modules/knots/module.toml       title = "Knots"            the one key that must be there
                                line = "Six that hold."    the sentence in the lists
                                order = ["bowline"]        optional: these pages first, the others after them by name
modules/knots/bowline.md        the page /knots/bowline/
modules/knots/bowline.jpg       a picture. A sub-folder for pictures is possible, for pages not
```
Names have lower case letters, digits and `-`. A file or folder that begins with `_` is a draft: it is not built. The order of the modules is `order` in `catalog.toml`; one that is not named there comes after the others.

**A page in Markdown.** The first line is `# The title`. Tables, footnotes, `{#id}` on a heading, `[TOC]` and fenced code work.
```
+++
line = "One sentence for the lists."
was = ["old-name"]
+++
# Bowline

See [the reef knot](reef.md), [one part of it](reef.md#when-it-slips), [another module](../tides/spring.md) or [all of that module](../tides/module.toml).

![The rope goes round the post](bowline.jpg)
```
- The part between the lines `+++` is TOML, and optional. Any key of your own goes in it too: in `src/draw.py` it is `p.data["key"]`.
- **A link names the file**, seen from the file that you write. The build makes the address. A picture must have words in the `[ ]`.
- **A page in JSON** has `title`, `line`, `was` and `body`, a list of blocks with one key each: `{"text": "Markdown"}`, `{"table": {"head": [...], "rows": [[...]]}}`, `{"picture": {"file": "a.svg", "alt": "...", "caption": "..."}}`. A block of your own, `{"steps": [...]}`: in `src/draw.py` a function that gets the value and gives HTML as text, with `escape()` round each text of the value, and its name in `BLOCKS` there. Its CSS goes in `src/site.css`; begin a class with `page-`, for a look has many names of its own.

**An address that moves.** Give the page or the module its new name, change that name in `order`, in `modules` of an edition and in the links of your other pages, and write the old name in `was`: of a page `was = ["old-name"]` in its head, of a module `was = ["old-folder"]` in `module.toml` (then each page of it leads on too). An address from anywhere else begins with `/`: `was = ["/2024/knots.html"]`. The old address then opens the new one, with the part after `#`. Run `npm test` until it is green: it names a wrong `order` or `modules` first, then all broken links.

**Editions.** One tree of files, more than one site. In `catalog.toml`:
```
[editions.all]                  # the first one is the site: npm run build, in dist/, and GitHub Pages
modules = "all"

[editions.sea]                  # python3 tools/build.py --edition sea, in out/sea/
title = "Knots and tides"       # goes before the title at the top of the file
modules = ["knots", "tides"]
```
A link to a module that an edition does not hold keeps its words and loses its link. `npm test` builds each edition.

**What the gate finds**, with the name of the file: a broken link, a heading that a link names and that is not there, a missing picture, a picture with no words, a request to another host, two pages with one address, an edition or an `order` with a name that is not there, an edited copy. In Chromium: the rule pack at five widths in both themes, on 9 pages at most (the home, the pages for no network and about privacy, a module, the longest ones). The nightly full run looks at each page, about 4 seconds for one; the same here, after a new page of your own or a change of the CSS: `GATE_TIER=full npm run page`. What the pack asks most often: a line of text has 80 letters at most, and a link or a button that is not in a sentence is 44 px high and wide.

**How it loads.** Each page is a file of its own and loads when a person opens it. A page has the list of its own module, never the text of another page. The first visit keeps the home and the style on the phone; each page that a person opens is kept too. Another one says, with no network, that it is not there yet.

**The first change.** Make your module, delete `modules/first-steps` and `modules/builds`, and take their names out of `order` and `modules` in `catalog.toml`. Run `npm test` until it is green: it names a wrong name in `order` or `modules` first, then each broken link. Optional: `allowEmpty` in `tests/page.spec.mjs` names the rules that may find nothing to look at. When your longest pages have pictures, take `images` out, and the test is red if they all go.
- Another look of the pages: `src/draw.py` (HTML) and `src/site.css`. A page that is no module (`/about/`), in `src/draw.py`: a line in `pages()`, `out["about/"] = lambda to: about(site, to)`; the function, `def about(site, to): return shell(site, to, "About", "One sentence.", head("About", "One sentence.") + "<p>Your text.</p>")`; and a link to it, for example in `home()`: `f'<p><a href="{to("about/")}">About</a></p>'`. No page links to it by itself.
- One more part of the library: `python3 <toolkit>/ui/take.py disclosure tabs --into lib` (name all that you want to have) from a clone of the toolkit, then an import in `src/site.js` (`ui/lib/README.md`).
- Another look later: `python3 <toolkit>/template/tasks.py look rcl` in the folder of the site. A site that began with `none` needs more by hand (the link in `src/draw.py`, the names in `src/tokens.css`): the easy way is to say the look at the start.
- GitHub Pages: Settings, Pages, Source: GitHub Actions. Until then the workflow builds and publishes nothing. A site has no version and no release: each merge is published.

## A new engine
For work with no screen: a program that reads something and makes a file. Needs Python 3.11+ and git. No Node, nothing to install.
```
uvx --from copier==9.19.1 copier copy --defaults --vcs-ref main -d kind=engine -d name=<name> -d "title=<Title>" -d "description=<One sentence.>" gh:apcanario/toolkit <folder>
cd <folder>
python3 -m <package> examples/first.toml --out out/first.svg     # <package> is the name with _ in the place of -
python3 -m unittest discover tests
```
- The first commit and its check: "From go to a green repo". Then after a change `python3 .agent/gate.py run --base HEAD`. Green is `"passed": true`.
- As a command of its own: `pip install -e .` in a virtual environment, then `<name> examples/first.toml --out out/first.svg`.
- A name that Python has already (`json`, `types`) is refused. A name that begins with a digit gets an `e` before it (`4-bars` is `e4_bars`).

| Place | What | Whose |
|---|---|---|
| `<package>/make.py` | the work: `read()` checks the input, `make()` gives the result; no file and no clock | yours |
| `<package>/__main__.py` | the command: one file in, one file out, a fault is one sentence and exit 1 | yours |
| `<package>/__init__.py` | what other programs import, and `VERSION` | yours |
| `examples/` | an input, and the file that it makes | yours |
| `tests/`, `pyproject.toml` | the tests; the package and its command | yours |

**The first change.** Write `Spec`, `read()` and `make()` in `make.py` again, for your own input and result. Then `examples/first.toml`, and make its file: `python3 -m <package> examples/first.toml --out examples/first.<end>`. A test compares it byte for byte, so a change of the result is seen in the diff: when it is the change that you want, make the file again. In `tests/test_make.py` the first two tests are about the bars: write yours in their place. When your input or your result has another end than `.toml` and `.svg`, delete the old file in `examples/` and change the names in `tests/test_make.py`, `README.md` and `AGENTS.md`: `git grep -n "first\."` finds them. An input that is no TOML: `read()` gets the whole text of the file. A result that is no text: `make()` gives bytes, and `__main__.py` writes them with `write_bytes`.
- A package from outside: `requirements.txt` (`<package>==<version>`; the check `gate` installs it) and `dependencies` in `pyproject.toml`.
- A release is a tag: `release/README.md`. `release.py` raises `VERSION`.

## Change of the standard
In the product, on a branch, with a clean tree:
```
uvx --from copier==9.19.1 copier update --trust --defaults --vcs-ref main
```
A conflict stays in the file as `<<<<<<<` marks: resolve it. The guard is not changed by an update (its deny rules): `tasks.py` says when it is behind and gives the command. `drift/` names each repo that is behind.

An update that stops: `git restore . && git clean -fd`, then run it again. Files that you deleted in `docs/`, `marketing/` or `portfolio/` come back.

**In an app** an update brings the files of the template (`tools/`, `vite.config.ts`, `tsconfig.json`, `playwright.config.mjs`, `.gitattributes`, the workflows). It **never writes in `src/`, `public/`, `tests/` or `index.html`**, also when the template has new ones, and a file that you deleted there stays deleted. It does not touch `lib/`, `engines/` and `look/`: take them as above. The answers `engines` and `look` count on the first day only. An update of a page never makes an app of it.

**In a site** it never writes in `catalog.toml`, `modules/`, `src/`, `public/` or `tests/`; it brings `tools/`, `requirements.txt` and the workflows. **In an engine** never in the package, `examples/`, `tests/` or `pyproject.toml`.

## Who owns a file after the first day
| Owner | Files | What an update does |
|---|---|---|
| Template | `CLAUDE.md`, `.github/workflows/pages.yml` (in a site `site.yml`), `full-nightly.yml`, `design-baselines.yml`, `tools/build.mjs`, `tools/icons.mjs`, `tools/shot.mjs`, `tools/sw.js`, `playwright.config.mjs`, in an app `vite.config.ts`, `tsconfig.json`, `.gitattributes`, `tools/taken.mjs`, in a site `tools/` whole and `.gitattributes`, `design/README.md`, `.copier-answers.yml`, `scripts/release/`, `release.yml` (`release/README.md`) | Brings the change. Do not edit them in a product |
| Both | `AGENTS.md`, `.agent/profile.toml`, `.agent/gate.toml`, `package.json`, `.gitignore`, in a site `requirements.txt` | Three-way merge: your lines stay |
| Guard | `scripts/guard/`, `gate.yml`, `guard.yml`, `.agent/gate.py`, `.agent/board.py`, `tools/tokens.mjs`, `.agent/guard.lock`, `.claude/settings.json` | Nothing. `guard/install.py`, with Pedro's yes |
| Toolkit, by copy | in a site `lib/`, `look/`, in an app `lib/`, `engines/`, `look/`, each with `lock.json` | Nothing. `ui/take.py`, `tasks.py look`. Edited by hand: `npm test` is red |
| Product | `README.md`, `backlog/`, `www/`, in an app `index.html`, `src/`, `public/`, `tests/`, in a site `catalog.toml`, `modules/`, `src/`, `public/`, `tests/`, in an engine its package, `examples/`, `tests/`, `pyproject.toml`; in each `docs/`, `design/look.toml`, `marketing/`, `portfolio/`, `media.toml`, `capacitor.config.json`, `fastlane/`, `android/` | Never written over. A file you delete in `backlog/`, `www/`, `src/`, `public/`, `tests/`, `modules/`, `examples/` or the package stays deleted |

One line that an update adds to a product file: "Project template updated to vX", last under `[Unreleased]` in `docs/CHANGELOG.md` (the gate asks for it). An update that brings only the new commit in `.copier-answers.yml` writes none.

## An old repo takes the pipeline (step P12)
On a branch, in a clone of the toolkit next to the repo:
```
python3 <toolkit>/template/adopt.py <repo>
```
One command, each step that a script can do; it writes only in `<repo>`, commits and pushes nothing, keeps the line ends and the last newline of each file, and a second run changes nothing more. For a repo with private data write `paths.data` in its profile first (`guard/README.md`): no name from there is then listed. `--no-guard` leaves the guard files alone, for a session with the deny rules. It needs `copier==9.19.1` (`pip install`, or `uvx`), git and, for the token check, Node.

| Step | What it does |
|---|---|
| Template | `copier copy` with `adopt=true` and the **targets that the repo shows**: web, and Android when it has `android/`, `<folder>/android/app/` (then also `[release] android` in the profile) or a `capacitor.config.*` (the app id is read from that file). The command is `... -d adopt=true -d name=<repo> -d "targets=[web, android]" gh:apcanario/toolkit .`: without `targets` an Android repo is recorded as web |
| Guard | `guard/install.py`: one run. With `design/tokens.json` also `tools/tokens.mjs`, locked |
| Board | `docs/BACKLOG.md` to one file for each row in `backlog/`: a row is a top-level list item or a table row. `done` and `dropped` come from the heading (Done, Closed; Dropped, Rejected, Withdrawn) or a ticked box; each other row is `inbox`. Text that is no row goes to `backlog/README.md`. It compares each old line with the new view and prints `lines lost: 0`, or the lines |
| Gate | `.agent/gate.toml` when there is none: `unit.full` from `commands.check` (as `sh -c '...'` when it is a chain), else `npm test`, else `npm run check`; each file in `docs` or `force`; a file that no standard list covers is named. With `type = "text"` a folder that no program names goes to `docs`. Markdown outside `docs/` is content only when a workflow deploys. With a `gate.toml`: the missing standard globs, and the files in no list |
| Profile, scripts | `commands.gate`, `paths.backlog`; the scripts `gate` and `tokens:check` (only when the committed CSS is what the token file gives); `.gate/` in `.gitignore`; `CLAUDE.md` and a changelog when missing; one changelog entry |
| Deploy filter | The lines for the guard, the template and the board in each workflow that deploys. `docs/**`, `design/**`, `portfolio/**`, `**/*.md` only in a workflow with no filter yet, and only when no script, no `package.json` and no deploy workflow of the repo names that folder or reads Markdown. A filter that a person wrote is not changed for these four: the list says so |
| Changed workflows | A deploy workflow that got a filter line is from then on read whole by actionlint and zizmor in the check `gate` (`drift.py --fix` has the same effect). `adopt.py` pins each `uses:` for which the toolkit has a pin of the same major version (`actions/checkout@v4` becomes the commit of v4.4.0), and names each other one with file and line, and each file with no top-level `permissions:`. Those are by hand: `git ls-remote --tags https://github.com/<owner>/<name>` gives the commit. Each checkout there gets `persist-credentials: false`; in a workflow that uses git later it is only listed |
| Listing | An Android repo with text in `store/` is told to move it to `fastlane/metadata/android/<locale>/` (`title.txt`, `short_description.txt`, `full_description.txt`): the Play length checks read only that folder |
| Checks | `verify.sh`, `install.py --check`, and the comparisons of `drift.py` that need no vault |

It ends with **DECIDE BY HAND**: what is `ready` on the board, what waits for Pedro, the named files of `gate.toml`, a filter line that it did not dare to add, the nightly run or its reason, the router text (the vault has it: `drift.py --fix`), the rest of the changelog entry. Tried on scratch copies of ten repos: `docs/NEXT.md`.

It also writes the release files (`release/README.md`) for a repo with a version or `android/`; else `[on_purpose]` `release` says why not.

`adopt=true` writes no app file and no `AGENTS.md`, `CLAUDE.md`, `.agent/profile.toml`, `package.json`, `.gitignore`, `capacitor.config.json`, deploy workflow, board or changelog. An update of an old repo writes its changelog line too: under `[Unreleased]`, else as a dated entry before the first one.

## Release
No tag is needed. A product is behind when `copier.yml` or `template/` changed after its commit (`drift/`).

## Change the template
**What has its source elsewhere in the toolkit** (the guard, the gate, the board, the release path, `lib/`, `engines/`, `look/`, the lock files of npm) is a copy in `template/files/`, so that `copier copy` runs no script. `template/carry.py` writes these copies; its head says after which change to run it, and a test is red until you did. The same after a merge that touched one of the sources: `python3 template/carry.py`, never by hand. No `_tasks` in `copier.yml`: with one entry copier asks for `--trust` again. The drawn parts of the first page of an app are in `template/html/`, with the page about privacy of a page and an app; its words for all kinds are in `template/privacy.jinja`.

What only an app gets is in the folder `template/files/{% if kind == 'app' %}.{% endif %}/` (its name becomes `.`, or nothing). The folders with `site` and `engine` in their name do the same. A file that more kinds have, with small differences, is one `.jinja` file; one with large differences has a condition in its own name. What a kind does not get is in `_exclude` of `copier.yml`. **A change for one kind keeps the bytes of the others**: `docs/plans/tpl-2/same.sh` compares each kind with `main` (from a commit that has `carry.py`). A new engine in `engines/`: its name in `copier.yml` and its line in `src/main.ts.jinja`; a test asks for both. A new look: its name in `copier.yml`.

## Tests
`python3 -m unittest` in `template/` (`test_template.py` and `test_adopt.py`; the parts with a real product need `copier==9.19.1`; CI installs it; the test of a site installs `markdown` in its own folder). `node --test template/shell.test.mjs`: the offline shell of a page and an app.
