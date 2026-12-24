# template

A new product, complete from the first commit. A `copier` template (`copier.yml` at the root of the toolkit, files in `template/files/`). Needs Python 3.11+, git, Node 22, npm. Built in step P2.

## New product
```
uvx --from copier==9.19.1 copier copy --trust --vcs-ref main gh:apcanario/toolkit <folder>
```
It asks: name, title (default the name), one line, kind (**page**: one page of plain HTML; **app**: TypeScript and Vite, see "A new app"), targets (web, Android), app id (Android only), for an app its engines and its look, for a page "old repo?" (no). `--defaults -d name=x` asks nothing. `--vcs-ref main` takes the newest commit of `main`; the product pins that commit. Never run it without `--vcs-ref`: the old tags have no template. `--trust` lets the template run `tasks.py`: it installs the guard and the gate (`guard/install.py`), copies the picture workflow (slice 01 adds the nightly run), writes `docs/BACKLOG.md`, runs `npm install` and, for Android, `npx cap add android`.

You get, for a page: a first page on the component kit (installable, opens offline, passes the rule pack in both themes), `.agent/`, `AGENTS.md` with the router text, `backlog/` (idea as done, then plan, design, slice 1), `docs/`, `design/`, `marketing/product.md`, `portfolio/`, `media.toml`, the guard and the workflows. Pages publishes only when Pages is switched on. Android: `android/`, `fastlane/metadata/android/` and one backlog item for the key and the listing. Release: `release/README.md`. `npm run shot` draws the first page at 390 px, light and dark.

## A new app
```
uvx --from copier==9.19.1 copier copy --trust --defaults --vcs-ref main -d kind=app -d name=<name> -d "title=<Title>" -d "engines=[sound-start, stage]" -d look=none gh:apcanario/toolkit <folder>
cd <folder>
npm run dev        # the page while you work: http://localhost:5173
npm run check      # types, unit tests, the locks of the copies, the build, the page in Chromium, a reload with no network
```
- `engines`: `[]`, or any of `sound-start` (opens the audio, wakes it, lets it sleep), `clock` (windows of audio time, to put notes in), `pitch` (the frequency of a note), `stage` (a canvas with the size of its box, and its frames), `haptics` (a short vibration), `random` (the same numbers from a seed), `wake-lock` (keeps the screen on). In the app the head of `engines/<name>.js` says how to call it, and `src/main.ts` has a line that works.
- `look`: `none` (a plain style of your own in `src/tokens.css` and `src/app.css`), or a folder of `ui/fronts/`. Android too: `-d "targets=[web, android]"`.
- Chromium of Playwright: `npx playwright install chromium` one time. Where a browser is there already and may not be installed again: `export VERIFY_CHROMIUM=<path of chromium>`.
- The gate. First commit what you got: `git add -A && git commit -m "First commit"`. Then, after a change and before its commit: `python3 .agent/gate.py run --base HEAD`. Green is `"passed": true`. GitHub runs it inside `sh scripts/guard/verify.sh`, which looks at the changelog, the board and the secrets too.

**Where things are.**
| Folder | What | Whose |
|---|---|---|
| `index.html`, `src/` | the page, its code and CSS. `src/main.ts` starts the app and uses each engine in one line; `src/settings.ts` is logic with no page in it, its test beside it | yours |
| `public/` | files that keep their name: manifest, icons, all that the code loads by its address | yours |
| `tests/` | `page.spec.mjs` (the built page: the rule pack, each file, no network, one thing that a person does), `shell.test.mjs` | yours |
| `lib/` | what a control does: all parts of `ui/lib/` (`ui/lib/README.md`). Import those that the page has | a copy |
| `engines/`, `look/` | the engines and the look that you chose | a copy |
| `vite.config.ts`, `tsconfig.json`, `tools/` | the build, the type check, the offline shell with the list of the built files | the template's |

**The first change.** Write markup in `index.html` and code in `src/main.ts`, and delete what you do not need there: an import, its line, its element. `src/main.ts` must keep its last two lines, the one with `serviceWorker` and the one with `release: page ready`. `mount(document)` goes with the last part, `src/settings.ts` and its test go when you keep nothing. The folder `lib/` and the link to `lib.css` stay. A test in `tests/page.spec.mjs` that is about something you took out ("the level is kept") goes too, and yours comes in its place. The check says `FAILED` after `7 passed`? Then a rule of the rule pack was red: `verify-report.json` names it. "Examined nothing" for a rule: the page has no such thing now, so name the rule in `allowEmpty` of `tests/page.spec.mjs`.
- A control: native markup with `data-part` and `data-el`, `import '../lib/<part>.js'`, one `mount(document)`. An element with no `data-part` (a plain button with a click) needs no part.
- Sound starts only in a touch or a click. There: `sound ??= openSound('interactive'); void sound?.wake();`, and build the tone on `sound.ctx`. It is null where there is no audio. In a page test, count the tones: in `page.addInitScript` put a function of your own in the place of `OscillatorNode.prototype.start`.
- A canvas needs its size from CSS. In `draw` call `size()` first and scale by its `k`. `start()` draws frame after frame; for a still picture call `poke()`, at the start and again when something changed: a value, the size of the window, light or dark.
- No `enum`, no `namespace`, no `constructor(private x)`: Node and Vite only take the types away. An import of your own file says `.ts`.
- A file that the page loads by a name in a text (`fetch('./x.json')`) must be in `public/`. Else it is not in the build: the page test finds it when it is loaded at the start; for one that comes after a tap, let a test tap.

**One more engine, a newer one, another look.** From a clone of the toolkit on `main`, in the folder of the app:
```
python3 <toolkit>/ui/take.py --engines pitch --into engines     # one more; those that are there come at the same commit
python3 <toolkit>/ui/take.py --into lib                         # the library again, at the commit of the clone
python3 <toolkit>/template/tasks.py look rcl                    # look/ again, or another look
```
The first engine, or the first look, of an app: write the folder in `npm test` too (`node tools/taken.mjs lib engines look`); a test says so when you forget. A first look also needs its link in `index.html` (`/look/look.css`) and the four lines that set `<html data-mode>`; the easy way is to say the look at the start.

**The look.** `look/look.css` is the CSS of `ui/fronts/<look>/` for a page: `:host` is `:root`, and the ground, the ink and the type of the page are at its end. The mode is `<html data-mode>`, set in `index.html` from the phone. `look/markup/<part>.html` is the drawing of each part: an element with `data-el` is a place for the live element, the rest is decoration, and the outer box needs a height (`.cell` in `src/app.css`). For a new product `design/README.md` says `www/`: in an app that is `src/`. The colours of the bar of the phone in `index.html` and the manifest are the plain ones: change them.

## Change of the standard
In the product, on a branch, with a clean tree:
```
uvx --from copier==9.19.1 copier update --trust --defaults --vcs-ref main
```
A conflict stays in the file as `<<<<<<<` marks: resolve it. The guard is not changed by an update (its deny rules): `tasks.py` says when it is behind and gives the command. `drift/` names each repo that is behind.

An update that stops: `git restore . && git clean -fd`, then run it again. Files that you deleted in `docs/`, `marketing/` or `portfolio/` come back.

**In an app** an update brings the files of the template (`tools/`, `vite.config.ts`, `tsconfig.json`, `playwright.config.mjs`, `.gitattributes`, the workflows). It **never writes in `src/`, `public/`, `tests/` or `index.html`**, also when the template has new ones, and a file that you deleted there stays deleted. It does not touch `lib/`, `engines/` and `look/`: take them as above. The answers `engines` and `look` count on the first day only. An update of a page never makes an app of it.

## Who owns a file after the first day
| Owner | Files | What an update does |
|---|---|---|
| Template | `CLAUDE.md`, `.github/workflows/pages.yml`, `full-nightly.yml`, `design-baselines.yml`, `tools/build.mjs`, `tools/icons.mjs`, `tools/shot.mjs`, `tools/sw.js`, `playwright.config.mjs`, in an app `vite.config.ts`, `tsconfig.json`, `.gitattributes`, `tools/taken.mjs`, `design/README.md`, `.copier-answers.yml`, `scripts/release/`, `release.yml` (`release/README.md`) | Brings the change. Do not edit them in a product |
| Both | `AGENTS.md`, `.agent/profile.toml`, `.agent/gate.toml`, `package.json`, `.gitignore` | Three-way merge: your lines stay |
| Guard | `scripts/guard/`, `gate.yml`, `guard.yml`, `.agent/gate.py`, `.agent/board.py`, `tools/tokens.mjs`, `.agent/guard.lock`, `.claude/settings.json` | Nothing. `guard/install.py`, with Pedro's yes |
| Toolkit, by copy | in an app `lib/`, `engines/`, `look/`, each with `lock.json` | Nothing. `ui/take.py`, `tasks.py look`. Edited by hand: `npm test` is red |
| Product | `README.md`, `backlog/`, `www/`, in an app `index.html`, `src/`, `public/`, `tests/`, `docs/`, `design/look.toml`, `marketing/`, `portfolio/`, `media.toml`, `capacitor.config.json`, `fastlane/`, `android/` | Never written over. A file you delete in `backlog/`, `www/`, `src/`, `public/` or `tests/` stays deleted |

One line that an update adds to a product file: "Project template updated to vX", last under `[Unreleased]` in `docs/CHANGELOG.md` (the gate asks for it). An update that brings only the new commit in `.copier-answers.yml` writes none.

## An old repo takes the pipeline (step P12)
On a branch, in a clone of the toolkit next to the repo:
```
python3 <toolkit>/template/adopt.py <repo>
```
One command, each step that a script can do; it writes only in `<repo>`, commits and pushes nothing, keeps the line ends and the last newline of each file, and a second run changes nothing more. For a repo with private data write `paths.data` in its profile first (`guard/README.md`): no name from there is then listed. `--no-guard` leaves the guard files alone, for a session with the deny rules. It needs `copier==9.19.1` (`pip install`, or `uvx`), git and, for the token check, Node.

| Step | What it does |
|---|---|
| Template | `copier copy` with `adopt=true` and the **targets that the repo shows**: web, and Android when it has `android/`, `<folder>/android/app/` (then also `[release] android` in the profile) or a `capacitor.config.*` (the app id is read from that file). By hand the command was `... -d adopt=true -d name=<repo> -d "targets=[web, android]" gh:apcanario/toolkit .`: without `targets` an Android repo is recorded as web |
| Guard | `guard/install.py`: one run. With `design/tokens.json` also `tools/tokens.mjs`, locked |
| Board | `docs/BACKLOG.md` to one file for each row in `backlog/`: a row is a top-level list item or a table row. `done` and `dropped` come from the heading (Done, Closed; Dropped, Rejected, Withdrawn) or a ticked box; each other row is `inbox`. Text that is no row goes to `backlog/README.md`. It compares each old line with the new view and prints `lines lost: 0`, or the lines |
| Gate | `.agent/gate.toml` when there is none: `unit.full` from `commands.check` (as `sh -c '...'` when it is a chain), else `npm test`, else `npm run check`; each file in `docs` or `force`; a file that no standard list covers is named. With `type = "text"` a folder that no program names goes to `docs`. Markdown outside `docs/` is content only when a workflow deploys. With a `gate.toml`: the missing standard globs, and the files in no list |
| Profile, scripts | `commands.gate`, `paths.backlog`; the scripts `gate` and `tokens:check` (only when the committed CSS is what the token file gives); `.gate/` in `.gitignore`; `CLAUDE.md` and a changelog when missing; one changelog entry |
| Deploy filter | The lines for the guard, the template and the board in each workflow that deploys. `docs/**`, `design/**`, `portfolio/**`, `**/*.md` only in a workflow with no filter yet, and only when no script, no `package.json` and no deploy workflow of the repo names that folder or reads Markdown. A filter that a person wrote is not changed for these four: the list says so |
| Changed workflows | A deploy workflow that got a filter line is from then on read whole by actionlint and zizmor in the check `gate` (`drift.py --fix` has the same effect). `adopt.py` pins each `uses:` for which the toolkit has a pin of the same major version (`actions/checkout@v4` becomes the commit of v4.4.0), and names each other one with file and line, and each file with no top-level `permissions:`. Those are by hand: `git ls-remote --tags https://github.com/<owner>/<name>` gives the commit. Each checkout there gets `persist-credentials: false`; in a workflow that uses git later it is only listed |
| Listing | An Android repo with text in `store/` is told to move it to `fastlane/metadata/android/<locale>/` (`title.txt`, `short_description.txt`, `full_description.txt`): the Play length checks read only that folder |
| Checks | `verify.sh`, `install.py --check`, and the comparisons of `drift.py` that need no vault |

It ends with **DECIDE BY HAND**: what is `ready` on the board, what waits for Pedro, the named files of `gate.toml`, a filter line that it did not dare to add, the nightly run or its reason, the router text (the vault has it: `drift.py --fix`), the rest of the changelog entry. Tried on scratch copies of ten repos: `docs/NEXT.md`.

The copy also writes the release files (`release/README.md`) for a repo with a version or `android/`; else `[on_purpose]` `release` says why not.

`adopt=true` writes no app file and no `AGENTS.md`, `CLAUDE.md`, `.agent/profile.toml`, `package.json`, `.gitignore`, `capacitor.config.json`, deploy workflow, board or changelog. An update of an old repo writes its changelog line too: under `[Unreleased]`, else as a dated entry before the first one.

## Release
No tag is needed. A product is behind when `copier.yml` or `template/` changed after its commit (`drift/`).

## Change the template
What only an app gets is in the folder `template/files/{% if kind == 'app' %}.{% endif %}/` (its name becomes `.`, or nothing). A file that both kinds have, with small differences, is one `.jinja` file. A new engine in `engines/`: its name in `copier.yml` and its line in `src/main.ts.jinja`; a test asks for both. A new look: its name in `copier.yml`.

## Tests
`python3 -m unittest` in `template/` (`test_template.py` and `test_adopt.py`; the parts with a real product need `copier==9.19.1`; CI installs it).
