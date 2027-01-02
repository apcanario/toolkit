# Next

**Where the work stands, 1 January 2027.** Main is 3d73ab1, and armory is at 0.7.0. This block is the state; the blocks below are the notes of each step, the newest first.
- **What is open stands in `backlog/items.csv` since 2 January 2027,** best first; the rules: `backlog/README.md`. A new find goes there, with a size, and not here.
- **The order, with his yes:** safe base, the way of working, checks that one can trust, less bloat and debt, the MVP of armory, then hikite.
- **NEXT:** row TK-56, the Safari night is green one time. Its last four finished runs are red. In this repo, C-cloud, a strong model; a change of `.github/` needs the yes of Pedro.
- **Then less to carry:** an app no longer downloads `docs/plans` (307 MB) with the toolkit, see "`package.json` has no `files`" below.
- **Then the code of armory,** before its MVP: a check of `ui/` for what nothing uses and what stands twice. Each find has a number and a yes or a no before anything is cut.
- **The MVP of armory,** rows MV-1 to MV-9. First MV-1, the types of `stage` and the picture of a signature, and MV-3, the theme builder with all components. The package for npm is the last before the release. The release, MV-9, waits for a green Safari night.
- **Out:** the move of the seven old themes and of `rstr` (AR-24.8, parts 2 and later), and a short code for a theme.
- **Main is protected** since 1 January 2027, by the hand of Pedro: a pull request, no force push, no deletion, and the check `check` is green. Missing: a rule for guarded files, as `guard` in the other repos. Do not run `guard/ruleset.sh` here: it asks for `gate` and `guard`, and this repo has neither.
- **"Waits for Pedro: the merge" below is over:** the one open pull request is 20, two clips to choose from, and it is never merged. A look at pictures that a block names is not proved by that.
- **A note with "1 January 2027" at its end** was looked at on that day. A find with no such note is open; most were not tried again.

**academy, fantasy and tube from the base (2026-12-30, step AR-24.8, part 1):** all 142 components, from values alone. `docs/plans/ar-24-8/README.md`. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-24-8/<theme>-<light|dark>-<390|1440>.jpg`, and the merge.
- **Next, part 2:** scifi, eightbit and minimal, with `docs/plans/ar-24-8/move.py`. Then wado, rdr and rlx; ram; rstr, which has no values yet. (1 January 2027: out: the seven old themes and `rstr` stay as they are, with the yes of Pedro of 31 December 2026.)
- **For AR-25, the theme builder:** a `theme.css` of names alone draws all components on the board. What gives such a theme its voice is the last block of each of the three files.
- **Watch:** the themes share one base, so the front check says "too alike" fast. fantasy (0.98) and academy (0.96) have each space a little smaller for that reason alone. Say so when a theme of the builder comes near to another one.
- **Backlog:** the job `front` of GitHub checks six themes now and has 30 minutes. Before part 2, `left()` in `ui/front-check.mjs` sends some to the shares. (1 January 2027: out: the seven old themes and `rstr` stay as they are, with the yes of Pedro of 31 December 2026.)
- **Backlog, a find:** in `own-columns` the two arrows still have lines of 1.5 px, beside a minus and a plus of 2.

**armory 0.7.0 (2026-12-30, step AM-13):** the version and its changelog are here. The text of the release: `docs/plans/ds-5/release-0.7.0.md`. It is built from the merge commit of this pull request on `main`.
- **Waits for Pedro:** Publish, with the filled-in form in `docs/plans/ds-5/release-0.7.0-form.txt`, when `main` of armory has the build. (1 January 2027: the tag is there, read back from GitHub.)
- **For a change of `ui/take.py` that brings a new kind of file:** try the `take.py` of the last version on the new one. When it does harm, raise the form of the list (`FORMS` in `ui/take.py`, and `ui/product/build.py`). It is 3 now.
- **For a row that changes `ui/`:** a line in "Unreleased" of `ui/product/CHANGELOG.md` for a user, and no note of the row there: the file goes out as it is.

**The test of React and the light of a hit (2026-12-30, step TK-68):** `lib-react.spec.ts` was red by chance for `bands`; its clocks stand still now while it compares. `docs/plans/tk-68/README.md`. No version.
- **Waits for Pedro:** the merge.
- Not seen: the test in WebKit, which runs at night.

**Menus, spacing and long texts (2026-12-30, step AR-27):** one hamburger on a phone, 8 px between two things to press, and no text that is cut, in 14 themes. `docs/plans/ar-27/README.md`. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-27/phone-1.jpg`, `phone-2.jpg`, `menu.jpg`, `1024.jpg` and `1440.jpg`, and the merge.
- **For AR-24.3 (React):** three contracts are changed: `top-bar` (`data-menu` on a fold, `data-sign="menu"` on a tool), `side-nav` (`data-over` on a group or an entry); `top-bar` writes `data-away` on a fold with `data-menu`, `work-table` (with no button `whole` it writes `data-whole`).
- **For who draws a component with two things to press:** the space between them is `--a-press-gap`.
- **For a test that compares two pictures:** start Chromium with `--disable-lcd-text` and `--disable-prefer-compositing-to-lcd-text`. GitHub smooths letters in colour, in one picture and not in the next; with the first flag alone a box that scrolls is empty at times (`launch` in `ui/forced.mjs`).
- Backlog: `ui/tests/fit.ts` looks at the example app alone. The other components, the dense size and `rstr` are not asked. Components that join their keys on purpose (`button-group`, `tabs`, `many-tabs`, `split-button`) are as they were.
- Backlog, a find: on a phone a long text makes the rows of a table high while its column is out of view at the side (eightbit most of all). A list in place of a table would be the way out.
- **For who changes `core.js`, `side-nav.js`, `top-bar.js` or `site.css`:** the page `tabs` of the documentation weighs 89,004 bytes in the headless Chromium of GitHub, and `ui/tests/lib-docs.spec.ts` lets 89,499 in. In a full Chromium, which asks for the icon of WP-4 too, it is 89,589 and that test is red: 90 bytes must go. (1 January 2027: double of the find "a page of a component weighs 89.44 kB", which stays open.)
- Not seen: a real phone, Safari, Firefox, a screen reader.

**The icon of armory (2026-12-30, step WP-4):** the icon, its manifest and what a search engine reads stand at the root of the built `docs/`. `ui/docs/README.md`, "At its own address". No version.
- **Waits for Pedro:** the merge, then the next version of armory, which brings it to the site; and his look at one value. What a search engine reads names the repo of the toolkit in the approved text, and the repo of armory on the site: `ui/product/build.py` writes each address of the source anew.
- `ui/product/CHANGELOG.md` has no line for the icon: it would be a new text.
- Backlog, a find: a page of a component weighs 89.44 kB with the icon, and the test rounds: from 89.5 it is red in a full Chromium. The headless one of GitHub asks for no icon and reads 0.6 less. Room comes first, before each page gets one thing more: `look.css` is asked for two times there, 5.6 kB each (the find of AM-11).
- Not seen: Safari, Firefox, a real phone with the icon on its first screen, the page at the real domain.

**The theme builder, part 1 (2026-12-30, step AR-25):** "Your own" in "Make your kit": a theme from values alone draws all components. `docs/plans/ar-25/README.md`. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-25/after-*.jpg` and `all-1440.jpg`, the draft for the top of the page (in the pull request), and the merge. The new words of the page have his yes.
- **Next rows:** AR-25.2 the short code and `take.py --theme`, AR-25.3 one command for a project, AR-25.4 the way of a person beside shadcn, AR-25.5 by npm, after AR-24.4.
- **Backlog, a find:** `own.json` of the page is large, for it has the CSS and the scripts of all components. The page could load a group when it is chosen.
- **Backlog, a find:** `handles`, `stage` and `doors` are as high as a part of the window, also in a small box of a page.
- **Backlog, a find:** the first view of the page has nothing for axe. Four of its groups have some findings, for example demos of a search and of two navigations with the same name, a heading that leaves out a level, and attributes that a button may not have (Reading and media, 8). Are the last ones in the components, or only here?
- Not seen: `ui.shadcn.com` is closed for the session; a real phone; Safari and Firefox.

**The Minto Pyramid Principle in each repo (2026-12-30, step MP-1):** the rule for text is in the template and in `AGENTS.md`, and `drift/` asks each repo for it. No version.
- **Waits for Pedro:** the merge, and the merge of the small pull request in each other repo. The list is in the pull request of this row.
- **Next, for the config of `drift/`:** the standard router text takes rule 9 of `template/files/AGENTS.md.jinja`, word for word; until then the page of `drift/` says that the two differ. A repo that stays without the rule gets `text = "<reason>"` under `[repo.on_purpose]`.

**What esc still lacked (2026-12-30, step TK-66):** a value in `row`, a level in `breath-ring`, the plate as the hit of `handpan`, pictures in `choice`. `docs/plans/tk-66/README.md`. No version.
- **Waits for Pedro:** the pictures `docs/plans/tk-66/before-after.jpg`, `390.jpg` and `1440.jpg`, and the merge.
- **For esc:** the markup is in `row.settings.html`, `breath-ring.level.html`, `handpan.plate.html` and `choice.pictures.html`. The app was not read here: if its level is another thing than an amount from 0 to 100, say so before it takes the part.
- **For a test of what an app gets:** `ui/tests/taken.ts` makes a page with `take.py`, and `contrast()` in it paints the names of a theme over each other.
- Backlog: the board has no tile for the four, so the looks that draw by hand there do not show them.
- Not seen: a real Safari and Firefox, a real phone, a screen reader.

**The unit jobs do less work (2026-12-30, step TK-64):** `test_looks` is one test and not 58; the toolkit was copied with 280 MB of pictures into each scratch product; the looks and the planted faults are divided by their seconds. `docs/plans/tk-64/README.md`. No version.
- **Waits for Pedro:** the merge.
- **For a new test that takes long:** `units` jobs take 7 to 10 minutes. Look at the job times before it goes into one. The job `design` has the rest of the work and no limit.
- Backlog, a find: `package.json` has no `files`, so each product gets all of `docs/` (280 MB of `docs/plans`) in `node_modules/toolkit`, and each `npm ci` of a product takes the time for it.
- Backlog: the three wrappers in `verify/tests/looks.spec.ts` test `ui/`. A job of their own in `ci.yml` is their place.
- Backlog: the looks in `verify/playwright.config.ts` wait for the tests of the pack (`dependencies: ['pack']`), so a red test of the pack hides them for that run.

**Components for React (2026-12-30, step AR-24.3):** 165, made by `node ui/react.mjs` from the contracts and the markup. How an app uses them: `ui/docs/pages/frameworks.md`, "React". No version.
- **Waits for Pedro:** the merge, and the new words of "Use in a framework".
- **For AR-24.4 (npm):** `react` and `react-dom` 18 or 19 are peer packages of `lib/react/` alone. The library starts by itself there.
- **For AR-24.19 (server):** a `Suspense` boundary that is taken over late has the marks of the library by then. React warns, and draws `chart` and `text-editor` again.
- **After a change of a contract or its markup:** `node ui/react.mjs`, as `node ui/types.mjs`.
- Backlog, a find: `sheet` tells `partchange` with `data-controlled` alone, and `dialog` always. In React `sheet` is followed by `onClose`.
- Backlog, a find: the library does not look at `data-open` when an app writes it (`cut-words`, `drawer`). React tells it; a page without React calls `sync()`.
- Backlog, a find: `touch-pad` with `data-release="home"` reads its home from the attribute `value`, and React writes that one with the state. The documentation says `defaultValue`; a home of its own would be better.
- Backlog, a find: `thread` has no prop for the day that is chosen, as `sphere` has `select`.
- Not seen: Preact, WebKit, Safari, Firefox. Of 11 components the test sends the event by hand, for a clock, a scroll or a finger makes it: `BY_HAND` in the test.

**The character of the four looks (2026-12-30, step AR-29):** rcl, esc, portfolio and grv have their large titles, their main key and one ornament again, as CSS of their `theme.css`. `docs/plans/ar-29/README.md`. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-29/<look>-<light|dark>-390.jpg` and `-1440.jpg`, `open-light.jpg`, and the merge.
- Backlog: a place on the board for the `draw.js` of a theme. Then `radar`, `bloom` and `strip` get their own hand back: points that grow in rcl, uneven rings in portfolio, a colour for each voice in grv. They are the three where rcl and portfolio are still near each other.
- **For who writes a theme:** `[data-part="card"] > *` reaches the art too. A padding on it is the least width of the art, and no `width` makes it smaller.
- **For who writes a theme with a token `--ink`:** a part with a canvas has a name `--ink` of its own (who draws), so there `var(--ink)` is no colour. Write `var(--a-ink)`.
- Not seen: a real Safari and Firefox, a real phone, a screen reader.

**armory at armory-kit.com (2026-12-30, step AM-11):** the built `docs/` has all that a site at a root needs. `ui/docs/README.md`, "At its own address". No version yet.
- **Waits for Pedro:** his yes to the sentence for an AI with the new address, and to the new words and the picture (all in the pull request); then the merge.
- **The domain is on:** GitHub Pages serves `docs/` of armory from `main`, and http://armory-kit.com/llms.txt answers (30 December, 12:15 UTC). HTTPS had no certificate for the name yet. The pages there are those of the version before: the new head, the 404 page and the picture come with the next version.
- **For the portfolio:** its copy of `docs/` in `systems/library/` has a head of its own from this version on: the mark against mining, the way to the privacy page, the picture. What the portfolio adds there itself would stand two times. Each page names armory-kit.com as its address, so a search engine takes that one. A page that leads on is better than a copy.
- **`ui/docs/check.py` with a `CNAME` in the folder** asks for the whole set. The site of a copy with no `CNAME` is asked as before.
- Backlog, a find: the page of a component loads `look.css` two times, 5.6 kB each: once for its styles and once as a text for the live part (seen with `parts/tabs.html`).
- Not seen: these pages at the real domain; how a chat app shows the picture.

**Layout and the text of a page (2026-12-30, step AR-32):** `stack`, `grid` and `prose`, CSS alone. `docs/plans/ar-32/README.md`. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-32/<theme>.jpg` and `values.jpg`, and the merge.
- **Found, and on main before this row too:** `python3 docs/plans/ds-2/build.py` stops: it reads `ui/fronts/esc/markup/`, which is not there. `python3 docs/plans/ar-21/build-app.py` stops: "rcl: the base is not the same in it".

**All 74 shared components in the base (2026-12-30, step AR-22.4):** the last twelve have one markup, and the base draws the canvases in the names of the theme. `docs/plans/ar-22/README.md`, "Part 4". No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-22/4-<theme>-...jpg`, the list `docs/plans/ar-22/ornaments.md`, and the merge.
- **AR-22 is done.** The four themes have no folder `markup/` and no folder `instruments/`. The six other looks of the board (`academy`, `ram`, `rdr`, `rlx`, `rstr`, `wado`) still draw by hand there; an app of five of them gets the base from their `values.css`.
- **For AR-29, the characters of the four looks:** a theme takes an instrument over with `--a-ink-by: theme` and `instruments` in its `draw.js` (`ui/lib/README.md`, "The base"). The old scripts are in `docs/plans/ar-22/by-hand/<theme>/<part>.js`; they need `pen(view)` in place of their own `pen()`.
- **For who writes a test on the board:** a tile says which look it wears (`data-wears` on its host). A class of a theme is no question any more, for two themes of the base have none.
- **For who writes a drawing on a canvas:** `transition: ... !important` stands on it, for a page that takes all transitions away would take the news of a change away too.
- Backlog, finds that were there before: at 320 px a mark of `radar` goes 2 px out of its tile. `docs/plans/ar-21/build-app.py` stops with "the base is not the same in it" on main too, so `docs/plans/ar-21/app.html` is not made anew. The board has no place for a `draw.js` of a theme yet.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the tests in the nightly run.

**Why a page of the board stands still (2026-12-30, step TK-62):** a fault of Chromium, made to hang on 159 and 161. It leaves tiles undone when a garbage collection comes in the same moment. Not rlx: minimal and wado hang too. `docs/plans/tk-62/README.md`. No version, and no look changed.
- **Waits for Pedro:** the merge.
- **For a file of tests that opens many pages and hangs:** `collectsOnOneThread()` beside `saysWhatStandsStill()`. Not in a file that measures time.
- **When a log says "tasks for its tiles were given ... ran since ... a garbage collection came":** it is this fault, in a file without that line.
- **With each new Chromium of Playwright:** `hunt.mjs` as it is, four at once for 17 minutes on a runner. No hang in two rounds: the line can go.
- Open: a report to Chromium. Nobody has written one; the README has what it needs, but no small page.

**`board` in six parts (2026-12-30, step TK-65):** six machines in the place of four, cut by the seconds of five runs of main. No version.
- **Waits for Pedro:** the merge.
- **After a slice with many tests:** `node ui/times.mjs --write` with three runs or more of main, as before. The command takes the number of parts from the job.
- Backlog, a find: in the main run on `dc6d1f05` the test `eightbit: axe finds no fault in any mode` (`ui/tests/swap-layout.spec.ts`) waited 90 s for a frame that did not come (job 163149297587). It is the page that stands still, of TK-61. (1 January 2027: double of "a test of the board that hangs now and then", which stays open.)

**Chat parts (2026-12-30, step AR-33):** `message-list` and `message-field`, in four themes. `docs/plans/ar-33/README.md`. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-33/390.jpg`, `1440.jpg` and `hard.jpg`, and the merge.
- **AR-24.9:** this was its last slice of this row. The ten other themes draw the two from their values when the board knows them.
- Backlog, a find: the front check counts a word that a box has scrolled up and out of view as cut, so a component with a log needs a tile that holds all of its example (`height` in `ui/each/message-list.json`).
- Backlog, a find: a new component that is higher than 200 px needs `tile` in its file of `ui/each/`, and only the board tests say it (`ui/tests/swap-layout.spec.ts`). The front check of one component does not.
- Backlog, a find: a size that a script sets after a `ResizeObserver` (the height of `message-field`) comes a frame late, and the check measured its words at the old place. `"is": ["fits"]` in the file of the component makes it wait.
- Backlog: a message with a link or bold words, a menu on a message, and older messages that a list asks for at its start.
- Not seen: a real phone and its keyboard, Safari, Firefox, a person with a screen reader.

**The browser that does not start (2026-12-30, step TK-63):** the cause of its one red on GitHub is not found, and it is not speed. No code of the command changed. The numbers: the changelog. No version.
- **Waits for Pedro:** the merge.
- Backlog, open: why job 163103569742 got code 0 from `one browser of some that does not start` (`ui/tests/front-check-outside.spec.ts`).
- **When `one browser of some that does not start` is red again:** read `asked` in its log. Only `started`: the command asked for one browser, look at the processors in the line above. `started` two times: the folder `first` was not there for the second one. `refused` and `started` with code 0: the command took a browser that did not start for one that did.

**The 21 instruments of part 3 in the base (2026-12-30, step AR-22.3):** each has one markup and a drawing in `ui/lib/draw/`, and 14 themes draw them. `docs/plans/ar-22/README.md`, "Part 3", says what differs from before. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-22/3-<theme>-...jpg`, the list `docs/plans/ar-22/ornaments.md`, and the merge.
- **Next:** part 4 of AR-22: `slider`, `pager` and `card`, the last standard components drawn by hand in the four, and nine instruments with a script.
- **For AR-30:** `ornaments.md` has each ornament that waits for a place for art, with its theme and what stands there now. The old drawings are in `docs/plans/ar-22/by-hand/`; the pages of the plans `i5` to `i11` read them too, so a file goes only when its page goes.
- **For who draws an instrument in the base:** its layout in `ui/lib/instruments/<name>.css` wins over `draw/<name>.css`. A height that a theme may change is a name that is read there.
- **For who moves a part:** `docs/plans/ar-22/titles.mjs` names each title and key whose letters, ground or size are another one than before.
- Backlog, finds that were there before: the front check with `--part thread,film` says that the head of `thread` goes out of its box at 320 px, and that the text of `film` goes out of its tile at 1000 px. It says the same of the drawings by hand; the full run does not look at instruments. `docs/plans/ds-2/build.py` cannot run since AR-22.2, for it reads `markup/button.html` of the four.
- **The 13 of AR-22.2** may get their title sizes and main keys back in the same way; that is a later row.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the tests in the nightly run.

**Coloured code (2026-12-30, step AR-31):** `code-block`, in four themes. What was decided and what lost: `docs/plans/ar-31/README.md`. No version.
- **Waits for Pedro:** the merge, and a look at `docs/plans/ar-31/390.jpg`, `1024.jpg`, `1440.jpg` and `hard.jpg`.
- **Next of AR-24.9:** layout and typography, chat. The ten other themes draw `code-block` from their values when the board knows them; the contrast of their colours is not measured yet.
- **A mark of the Highlight API keeps its colour** when the front check takes the words away, so `ui/each/code-block.page.js` takes the marks away and asks the colours from their names. A second component that marks words needs the same.
- **The defaults of the names of a kind** are in `ui/lib/draw/names.css`. A theme that changes `--a-source-ground` on the part, as grv, gives each other name there too: a name that stands at `:root` is worked out there.
- Not seen: Firefox, a real Safari, a real phone, a screen reader. WebKit runs the tests in the nightly run.

**A change of look works out what a person sees (2026-12-30, step TK-59):** with `chart` in view the four looks of the base take about half of the time. The cause, the numbers and the commands: `docs/plans/tk-59/README.md`. No version, and no drawing changed.
- **Waits for Pedro:** the merge.
- **AR-22.3 and AR-30 can go on:** one more component costs a change of look too little to measure (on main 0.12 ms of 34, with no brake). Keep it so: each rule of `ui/lib/<part>.css` and of a `theme.css` names its part (`[data-part="…"]`). One that names none is asked in each change; `ui/test_board.py` counts them.
- **It had hardly grown.** The 118 to 132 ms of TK-49 were from a machine 1.4 times faster than normal. Whoever compares two runs of `swap.spec.ts` divides by the fixed work in their lines (normal 52 ms).
- **For a script or a test that goes to a tile right after a change of look:** in the pause of 0.3 s a group of tiles that is far away is left out as a whole, and its tiles have no box. `groups.back()` of `board.js` brings them back at once; a key does it too. In a test: wait till no `[data-board-tiles]` has a `content-visibility`.
- Backlog, a find: the judge (`swap-judge.ts`) makes a slow machine equal and says nothing about a fast one, so a number from a fast machine looks like room that is not there.
- `.agent/profile.toml`, which the row names, is not in this repo, as was found before.

**A theme can be wild with the one markup (2026-12-30, step AR-30):** a place for art in each component, names for a voice, and a check that says what breaks. `docs/plans/ar-30/README.md`. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-30/sheet.jpg`, `page.jpg` and `app.jpg`, and the merge.
- **For AR-29,** the ornaments of rcl, esc, portfolio and grv: `--a-art` at `:root` of `theme.css`, then rules for `[data-art]` or a `draw.js` beside it. The globe and the notes are art of the `sheet`, the dial of esc is art of the button, the wide key of portfolio is `--a-main-...`, its three columns a grid of its own in `--a-sheet-plan`. For this it still has to do two things: the switchboard and the pages of the documentation inline the library and do not take a `draw.js` yet (only `ui/front-check-live.py` does; art by CSS alone works on the switchboard), and `template/tasks.py` does not bring one.
- **The front check counts art as a picture:** at most three of a theme say nothing, and in a button one is 52 px at the most. AR-30 was not to change that rule.
- **Found, and on main before this row too:** `python3 docs/plans/ar-21/build-app.py` stops with "rcl: the base is not the same in it", so `docs/plans/ar-21/app.html` cannot be built again. (1 January 2027: double of the find near the top that `docs/plans/ds-2/build.py` and `ar-21/build-app.py` stop, which stays open.)
- **The pictures before and after:** `node docs/plans/ar-30/same.mjs <checkout before> .`; on a busy machine one picture of 480 differed one time, and not when it was taken again.
- **The page of a standard part has 0.17 kB left** under its limit (`parts/tabs.html`, 89.33 of 89.5 kB; main had 88.07). What an app needs only now and then goes into a file that `core.js` asks for, as `ui/lib/art.js`.
- Backlog, a find: a kit of "Make your kit" puts the names of a theme on the cell and not on the page, so `--a-art` is not read there and a kit has no art. No theme asks for any yet.
- **For a new component:** a rule or a script that counts the children of the component itself leaves out `[data-art]`: `:is(:last-child, :has(+ [data-art]))`.

**`rhythm` is fast on a long page (2026-12-30, step TK-60):** a line is compared with its neighbours only. 2.2 to 4.2 s before on 3,000 lines, 0.03 to 0.09 s after, with the same findings. `docs/plans/tk-60/README.md`. No version.
- **Waits for Pedro:** the merge. The branch holds TK-33 (#224) too. An app has the faster rule when it pins a toolkit tag or commit that has it.
- Backlog, a find: `contrast` takes 0.6 s (3,120 lines in 600 paragraphs) to 2.6 s (3,000 list items) for one width on a long page. It is the next most slow layout rule. The time is in axe-core or in our points under the text, which was not measured apart. It does not compare lines with each other.
- Not measured: `info.html` of hikite itself and its test on GitHub. That repo is not in this session.

**The test of 500 answers in `multiselect` (2026-12-30, step TK-33):** its repair came with TK-41; no code changed. Numbers in the changelog.
- **Waits for Pedro:** the merge.
- Backlog, tests with a fixed limit in ms and no measure of the runner: `ui/tests/lib-plan.spec.ts:352` (16 ms, the middle of 20); `ui/tests/lib-text-editor.spec.ts:176` (40 ms between two times); `ui/tests/lib-work-table.spec.ts:130` (2000 ms, the middle of five); 2 ms for the middle of what the library takes of an event: `ui/tests/lib-pads.spec.ts:292`, `lib-dial.spec.ts:367`, `lib-handpan.spec.ts:178`, `lib-steps.spec.ts:260`, `lib-radar.spec.ts:208`. `lib-plan` looks like an easy call of `steady()`.
- Backlog, the same for times of an animation or of a whole command: `ui/tests/lib-sphere-arcs.spec.ts:79`, `ui/tests/lib-sphere-swap.spec.ts:45`, `guard/test_guard.py` (lines 156, 227, 408), `narrative/test_narrative.py:653`, `template/test_template.py:769`.
- Backlog: `ui/tests/lib-facets.spec.ts:200` and `ui/tests/lib-glossary.spec.ts:187` measure the runner but take no second look, as the swaps did before TK-32. None of this list was changed.
- Backlog: a slow act that is planted for good in a test of `multiselect`, so that the judge of `steady.ts` cannot become too kind unseen.

**The smaller board has the widths of the whole one (2026-12-30, step TK-58):** the red "room for the words" of a pull request with no component is gone. The cause and the repair: `CHANGELOG.md`. No version.
- **Waits for Pedro:** the merge, and a look at `docs/plans/tk-58/half-of-a-row.jpg`.
- **For TK-33 and each open pull request that was red there:** take main in when this one is merged.
- **For who changes a small tile of the board:** no two of them share a row of a phone today, but one component less between them is enough. The layout test asks each as half of a row at 360 and 390 px, by day.
- **To see the letters as GitHub draws them:** Chromium with `--font-render-hinting=full`. There the words of rcl and portfolio are up to 1.7 px wider than in a session, so a room that is just enough here is red there.
- Backlog, a find: as half of a row the widths between the two are not clean. At 376 px `button`, `choice` and `tabs` of eightbit have 4 px to the side, at 380 px `choice` of wado 5.5 px, and at both widths items of `choice` (rlx, wado) are 43.3 px wide. The first two were so before this step. Nobody sees them, for each small tile has a whole row today.
- Seen on the way: `node ui/front-check.mjs` with all looks beside another run lost its browser on a machine with 4 processors ("Target page, context or browser has been closed"), and each part after that was a fault. Alone, with the three parts, it had none.

**High contrast and text at 200 % (2026-12-29, step AR-24.5):** each state of each component is seen with forced colours in rcl, esc, portfolio and grv, and no word of the base is cut at 200 %. `docs/plans/ar-24-5/README.md`. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-24-5/<theme>.jpg`, before and after, and the merge.
- **For AR-22.3 and .4:** when a component gets its drawing in the base, `verify/forced.test.mjs` begins to ask for its words at 200 %: give it a least height and not a height. Its lines in `ui/forced-cut.json` can go. Its states with forced colours have their rules in `ui/lib/forced.css` already, by names. Then take its signs out of `ui/fronts/<look>/forced.css`; an empty file goes, as in esc and grv. A rule of `ui/lib/forced.css` that begins with `:where([data-cell])` asks for the markup by hand: look whether the component still has its edge. The check does not say it when the words are there.
- **For a new component:** nothing to add, unless it paints a control with `Highlight` itself: then it goes into the rule "the focus" of `ui/lib/forced.css`, as `menu-bar` of AR-28 did. The check says so. `node ui/forced.mjs rcl` says what is not seen or cut, in about 50 s. It reads a commit. A state with a new attribute, which is not one of those in `states()` of `ui/forced.mjs`, is added there.
- **A picture of the whole page (`fullPage`) takes the forced colours away in Chromium,** and does not say so. Take pictures of the window.
- Backlog, a find: 8 components that the themes draw by hand are cut at 200 % in one theme or more: `card`, `dial`, `fader`, `harmony-pad`, `pager`, `queued-switch`, `slider`, `trail-reader`. They get right with AR-22.3 and .4. (1 January 2027: done by AR-22.3 and .4; `ui/forced-cut.json` is empty.)
- Backlog, a find: a change of theme with the chart in view stands near its limit of 200 ms in grv, on main too: 154 to 192 ms on GitHub, and once 210 (`swap.spec.ts`, CPU 6x). (1 January 2027: double of the line on a change of theme in `ui/product/BACKLOG.md`, which stays open.)
- Backlog, a find: a new product of the template does not get `ui/lib/forced.css`: `look_files()` in `template/tasks.py` makes its own `look.css`, and it has only what stands in `ui/lib/draw/`. An app that takes with `take.py` has the rules.
- Backlog, a find: the four themes were looked at, and not the ten that have values alone. They get the same `ui/lib/forced.css`. The review measured three: a few signs are gone still in ram (`pager`, `radar`, `plan`), rdr (`pager`, `touch-pad`) and rlx (`cited-answer`).
- Backlog, a find: in rcl the numbers over the steps of `step-grid` touch the points at 200 %.
- `.agent/profile.toml`, which the row names, is not in this repo, as was found before.
- Not seen: a real Windows, Firefox and Edge.

**What a new component brings leaves the two jobs of `design` (2026-12-30, step TK-57):** the front check of 13 looks runs in `units (gate ...)`, the planted faults in `units (ui drift release)`. No version.
- **Waits for Pedro:** the merge.
- **Is a job slower, or is its machine?** In the log of `units (design)` the step "the words of each control" is the same work each time, before and after this row: 151 s from its line to the next one is a normal machine, 123 a fast one, 195 a slow one. The three looks are checked before it, by the front check, and that got faster here. `docs/plans/tk-57/README.md` has the table.
- **For a job that takes in work of another one:** ask if it grows with the components. `python3 docs/plans/tk-57/two_components.py` puts two more into a copy and says what the two jobs of `design` do with them.
- **To watch:** `units (gate ...)` took 14.5 minutes on a slow machine, and `front` 11.7 of its 12. The next look to leave `front` is `portfolio`, and it needs a job with room.
- **What still grows with each component:** `ui`, `front` (six visits to a part), `board`, and now `units (ui drift release)` by its planted faults.
- A find, done in TK-59: the change of look with the chart in view stands at its limit in `grv`: 201 ms and 200 allowed, on a machine of normal speed (`swap.spec.ts`, job `ui`, first run of #223). TK-49 saw 204 one time. Nothing of this row is in that page.
- `.agent/profile.toml`, which the row names, is not in this repo, as was found before.

**The board in Safari, and the night in WebKit (2026-12-29, step TK-50):** the board gives no styles to the tiles that nobody sees there. **No whole night was green yet:** five of six parts in run 52619420820, and two in the next, on slower machines. Causes, repairs and what is left: `docs/plans/tk-50/README.md`. No version.
- **Next, row TK-56, a green night** (each red test of run 52622638034, and what is not known: "What is left" in `docs/plans/tk-50/README.md`): a `NORMAL` for WebKit in `swap-judge.ts` (the find below), and a seventh part in `.github/workflows/webkit-nightly.yml`, which a worker may not change. Then look at the two tests of pictures that were red one time.
- **Pedro said yes to the merge on 30 December,** without a green night. That stays open as TK-56.
- **For TK-56, from the code and not run:** a test of AR-28 asks for `newCDPSession` with no way for WebKit (`ui/tests/lib-one-time-code.spec.ts`, "a keyboard that puts a word together"), so it will be red in the night. The new test files of AR-24.2 and AR-28 have no times yet in `ui/tests/times-webkit.json`. (1 January 2027: open, part of row TK-56, the Safari night.)
- **For TK-56, a second one from the code and not run:** the board keeps the scroll place of what has a `data-el` (`rolled` and `roll` in `ui/gallery/board.js`), and not of a place itself (`[data-place]`). So in Safari the tiles `reader`, `form`, `form-steps`, and since AR-22.2 `gallery` and `tiles`, probably come back at their top when the mode changes while they are out of view. The test "a tile far down keeps its words" scrolls tables alone. (1 January 2027: open, part of row TK-56, the Safari night.)
- **For a script or a test that reads a tile out of view:** right after a change of look or of mode it has no box in Safari until the board rests (`[data-board-sleeps]`). `allDressed()` of `ui/tests/drawn.ts` waits for that.
- **For a test with a finger:** `fingers(page)` of `ui/tests/finger.ts`, and `tap()` of `ui/tests/lib-bare.ts`. Both work in WebKit too. A test that asks for `newCDPSession` alone is red in the night.
- **For a test in WebKit:** the hand comes in whole px; a scroll ends at a whole px; and after `focus()` the browser scrolls a moment later, so a test waits for a picture before it scrolls itself.
- **A new component runs in WebKit in the night first,** and its reds are found by the next row. Start it by hand on the branch: `gh api -X POST repos/apcanario/toolkit/actions/workflows/webkit-nightly.yml/dispatches -f ref=<branch>`. It takes 18 to 20 minutes.
- Backlog: a part of the night has 20 minutes, and takes 11 to 18 with three workers on most machines, and more than 20 on a slow one. It needs a seventh part (`.github/workflows/webkit-nightly.yml`). (1 January 2027: open, part of row TK-56, the Safari night.)
- **A find: the tests "CPU 6x" are red in the night on a slow runner,** and nothing in the code need be wrong. In WebKit they have the limit of 200 ms and no correction for the machine (`swap-judge.ts` has a `NORMAL` for Chromium alone). In runs 52613988712 and 52622638034 the fixed work took 60 and 54 ms, and 30 to 45 in the three runs that passed; `picked-card` took 209 ms there and 154 before. On one machine the board of both runs takes the same time. To do: a `NORMAL` for WebKit, from the runs of some nights. (1 January 2027: open, part of row TK-56, the Safari night.)
- Backlog: an app with many components on one page has the same cost in Safari, for `content-visibility` does not leave out styles there. What the board does could be a small engine.
- Backlog: `pagination` shows all pages while it has no box, and puts the ones without room away when it comes into view. No one sees that.
- `.agent/profile.toml`, which the row names, is not in this repo, as was found before.
- A known limit in Safari: in the 1.5 to 4 s in which the tiles wake after a change, a search opened from a menu or on an iPhone, and the swipe of a screen reader, send no key, and find no tile that still sleeps.
- Not seen: Safari itself, an iPhone, a screen reader.

**Button, sheet, tabs and ten more in the base (2026-12-29, step AR-22.2):** part 2 of 4 of AR-22, and `tabs` from part 4. `docs/plans/ar-22/README.md` says what differs from before. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-22/2-<theme>-light.jpg`, `2-<theme>-dark-dense.jpg` and `2-open-after.jpg`, and the merge.
- **Next:** part 3 is done, see above. Then part 4: `slider`, `pager` and `card`, which are the last standard components drawn by hand in the four, and nine instruments with a script.
- **For AR-24.11 to .13:** `button`, `tabs` and `sheet` are now the same in 14 themes. A change of theme needs no new markup for them. The guides (`first-component`, `steps`, `frameworks`, `themes`) say so.
- **For who gives a size to a part in a theme:** at `:root`, by a name, and not on the part. The small tiles of the board set the name nearer.
- `ui/fronts/{rcl,esc,portfolio,grv}/extra.css` and `plain.css` are one line each: the builders of old pages in `docs/plans/` read them.
- Backlog, a find: in `portfolio` a quiet button has the same line as the second one, for its weak line is the full ink. It was so in the other components before this row.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the tests in the nightly run.

**One-time code, skip link, menu bar (2026-12-29, step AR-28):** three new components in four themes. What was decided and what lost: `docs/plans/ar-28/README.md`. No version.
- **Waits for Pedro:** the merge, and a look at `docs/plans/ar-28/390.jpg`, `1024.jpg`, `1440.jpg` and `hard.jpg`.
- **Next of AR-24.9:** coloured code, layout, chat. The ten other themes draw the three from their values when the board knows them.
- **For AR-24.5 (forced colours):** in esc a menu has a picture as its ground, and forced colours leave it none: a level that lies over another one shows the words of both. In a `menu-bar` it is repaired (`ui/lib/draw/menu-bar.css`, with `!important`); a plain `menu` with a level below, and the other boxes in that rule of `ui/fronts/esc/theme.css`, are not.
- **After a new component,** three things are made by a script and stop the checks when they are old: `python3 template/carry.py`, `python3 design/md/make.py`, `python3 ui/gallery/board_build.py --one-file`; and some pages of `docs/plans/` (their `build.py --check` says it). The README of the library does not name them.
- **For a table of planted faults of a new step:** the tests take it with `require()`, so it has no `import.meta` and no `await` outside of a function (`docs/plans/ar-18/faults-ar28.mjs` is a model). With either one each fault is "missed".
- Backlog, a find: `docs/plans/ar-18/faults-4.mjs` misses its faults 13 and 63: what they change stands no more as they say. Not looked at. (1 January 2027: double of "seven planted faults of older steps find no text", which stays open.)
- Backlog, a find: `docs/plans/ds-2/build.py` and `prove.mjs` still want the markup that themes had before the one markup, so the page of `guides.html` cannot be made again. The pairs in `which.md` are read as before. (1 January 2027: double of the find near the top that `docs/plans/ds-2/build.py` and `ar-21/build-app.py` stop, which stays open.)
- Backlog, a find: `docs/plans/ds-4/theming.html` and `ds-5a/install.html` are older than their sources on `main`, and no test says so.
- `.agent/profile.toml` and the rules (a) to (g), which the row names, are not in this repo, as was found before. "The rules for each slice" in `docs/plans/ar-17/plan.md` were followed.
- Not seen: a real phone that offers a code, a person with a screen reader, Safari and Firefox. WebKit runs the new tests in the nightly run.

**A component writes its own markup (2026-12-29, step AR-24.2):** `make(words)` of `dialog`, `combobox` and `breadcrumbs`. How a page uses it: `ui/docs/pages/first-component.md`, "With no markup at all". No version.
- **Waits for Pedro:** the merge.
- **After AR-22.2: the links between a tab and its panel.** `tabs` gets its one markup there. Then `make()` of `tabs`, from a list of names and what is in each panel, writes the ids that tie the two.
- **For one component more:** `make()` in its script with `node()` of `ui/lib/markup.js`, its words in `calls` and `types.names` of the contract, `node ui/types.mjs`, and a line in `BY_HAND` and `MADE` of `ui/tests/lib-own-markup.spec.ts`. An address goes through `address()`. A component from which a page would only save one or two lines does not need it.
- **For AR-24.3 (React):** `DialogWords`, `ComboboxWords` and `BreadcrumbsWords` are the types to build on. `make()` gives an element and not JSX, and reads its words one time.
- Backlog, a find: a `combobox` whose answers a server finds (`data-asks`) still needs its markup by hand, and so does each answer that comes later. A function that puts answers into the list would do for both.
- **For a test that asks if two pages are drawn alike:** `drawing()` of `ui/tests/lib-own-markup.spec.ts` compares boxes, words and styles. Pictures differ by chance: here by 1 of 255 for the same page opened two times, on GitHub by up to 15 between the page by hand and the one from words. That one could not be brought about here, so its cause is not proved.
- **After a change of a script in `ui/lib/`** some pages in `docs/plans/` hold a copy of it. The template of a new app has one too: `python3 template/carry.py`. The pages that are old: `for f in docs/plans/*/build*.py; do python3 $f --check; done`. `docs/plans/ds-2/build.py` stops there with an error on main too, for a file that it reads is gone.
- `.agent/profile.toml`, which the row names, is not in this repo, as was found before.
- Not seen: Firefox, a real Safari, a screen reader. WebKit runs the new tests in the night.

**Types for TypeScript (2026-12-29, step AR-24.1):** each component has a `.d.ts` beside its script, made from its contract by `node ui/types.mjs`. No version.
- **Waits for Pedro:** the merge.
- **After a change of `events` or `calls` in a contract,** change its `types` too and run `node ui/types.mjs`. `node ui/check.mjs` names each line that is missing. A new component needs the same.
- **Two open branches that change contracts** can both be right and be red together: run `node ui/types.mjs` after the merge.
- **For AR-24.4 (npm):** the `.d.ts` files stand beside the scripts, so a package has them with no more work.
- **For AR-24.3 (React):** `PartDetail<'tabs'>` and `PartElement<'tabs'>` of `core.d.ts` are the types to build on.
- Backlog, a find: the check knows the names that the code sends when they stand in the call of `send`. It does not see the kind of a value, a name that is sent no more, a new function, how many values a function takes that stands in another file, and not a detail that is made in another file, as in `message.js`. A test that listens to what the browser tests really send would hold both.
- Backlog, a find: two things are sent that no contract of the sender says, so no type has them: `tried` in an item of `upload`, and `{hold}` of a component with `data-hold` on itself, as a `tick-row`.
- Backlog, a find: the ball that a look of `sphere` gets has no types of its own names. Only who draws a look needs them.
- Backlog, a find: `ui/breaking.mjs` does not tell an app when the functions of a contract (`calls`) or its `types` change.
- `.agent/profile.toml`, which the row names, is not in this repo, as was found before.

**A press that makes no sound (2026-12-29, step TK-55):** the test pressed in the one frame in which the browser leaves out a tile that has just come back into view. The repair is in `see()` of `ui/tests/board-instruments.spec.ts`. A person cannot meet it. Nothing in the library or the board changed. No version.
- **Waits for Pedro:** the merge.
- **For a test that brings a tile of the board into view and presses on it with the mouse:** first `drawn()` (two frames), then ask with `elementFromPoint` if what is in it lies there. The question alone says yes right after the jump, and one frame later it is no. `node docs/plans/tk-55/window.mjs` shows it each time.
- Not seen: WebKit and Firefox, and the Chromium v1260 of GitHub by hand; the pull request runs the test there.

**The tests of `ui`, `drift` and `release` in half of the time (2026-12-29, step TK-54):** `docs/plans/tk-54/README.md` has the causes and the cuts. No version.
- **Waits for Pedro:** the merge.
- **To decide, for Pedro:** a limit and a second try for the step "Install media kit dependencies" (ffmpeg) in `ci.yml`. It took 14.6 minutes in run 52595103996, where it takes 30 s. The file is guarded.
- **For a new test of the documentation site that needs a copy of `ui/`:** a function that changes the copy goes into `COPIES` of `ui/test_docs.py`, and `self.copy("<name>")` gives its site and its faults. A build in the test itself costs 10 s alone.
- **For work that can go side by side in a Python test:** `done([...])` of `ui/side_by_side.py`. Each piece writes in a folder of its own.
- **How fast the machine of this job was:** the 45 tests of `drift` say it, 2.3 s on a fast one and 3.9 on a slow one.
- **`ui/docs/check.py` keeps what it has read,** by the whole text of a page. Nobody may change a `Page` after it is made.

**armory 0.6.0 (2026-12-29, step AM-9):** the version and its changelog are here. The text of the release: `docs/plans/ds-5/release-0.6.0.md`. It is built from the merge commit of this pull request on `main`.
- **Waits for Pedro:** Publish, with the tag `ui-v0.6.0`, when `main` of armory has the build. (1 January 2027: the tag is there, read back from GitHub.)
- **A new file that the check of a look reads** goes into `WANTED` of `ui/product/build.py`, or the check does not start in the public folder. `test_each_script_has_what_it_imports` in `ui/test_product.py` finds a missing import; a file that is only read at run time it does not find.
- **The list of armory (`ui/files.json`) has form 2.** Raise it again (`FORMS` in `ui/take.py`, and `ui/product/build.py`) when an old `take.py` would do harm with a new version.
- Backlog: the site says "not each theme draws it yet" for the 27 new components, and shows them in four themes. `take.py` brings them in 14. No test looks at these 27 in the ten themes that have values alone: they were looked at by eye, light and dark, at one width. (1 January 2027: open, part of row MV-8, the honest marks.)

**The chart in view (2026-12-29, step TK-49):** a change of look from one to another of the four that draw a `chart` was over 200 ms at CPU 6x in each run, and is about 70 ms less. Five runs in a row of the last code are green, three of them in the second measure of the judge. On a normal runner of GitHub the four looks have 118 to 132 ms. There is little room on the noisy machine of the session: a series before had one red of five, with grv at 204. The cause, the numbers and the commands: `docs/plans/tk-49/README.md`. No version.
- **Waits for Pedro:** the merge.
- **The find of AR-23.1 about the chart is done.** `ui/tests/swap.spec.ts` asks it of the chart too, and finds a planted slow one in each run.
- **For a component that measures its words:** put all of them into the page, then read all sizes, and write nothing in between. Draw a picture outside the page and put it in whole. Ask nothing of a box in a closed `<details>`: the browser lays it out for the answer. `docs/plans/tk-49/rounds.mjs <look> <cell>` names each line that makes the browser work again.
- Backlog, a find: with a tile of the grid in view, a look that comes after one that does not draw the tile can draw it one frame later, and the test does not see that time. The test of the chart puts the four looks that draw it after each other. The next component with a script that draws needs the same.
- `.agent/profile.toml`, which the row names, is not in this repo, as was found before.
- Not seen: a real phone.

**The checks hold their times (2026-12-29, step TK-53):** work that was done two times is done one time, and the front check of the looks and the planted faults go to two jobs that had room. No version.
- **Waits for Pedro:** the merge. Then look at three runs of main in a row: `ui` at most 15 minutes, `front` 12, each part of `board` 15.
- **When a job is long, look at its machine first:** the machines of GitHub differ by 1.5 times. `ui` says how fast its own is ("1.05x slower" in the lines of the swap). One run says little: `node ui/times.mjs --write` takes three runs or more.
- **A gain that was measured in a session is not one on GitHub:** four processors there are two cores.
- **A new fault in a part of a desktop app** goes into `DESK` of `ui/tests/front-check/desk.ts`, and no more into `front-check.spec.ts`. An open branch that has a line in the old place gets a conflict there: the line goes to the new file.
- **`python3 -m unittest discover -s design`** takes about 7 minutes longer, for the looks are checked there. `ui/tests/lib-looks.spec.ts` and `ui/tests/lib-planted.spec.ts` are gone.
- **A test that reads the documentation site** takes `docsSite()` of `ui/tests/docs-site.ts`.
- **More time in `board`:** done by TK-65, six machines.
- Backlog, a find: the page that gets no more frames (TK-31) came again, `eightbit` with the sheet open, in run 52596840120: its script answers, and a second page of the same browser gets a frame in 3 ms. 221 tries by hand with up to five browsers did not bring it back. (1 January 2027: double of "a test of the board that hangs now and then", which stays open.)
- Backlog, a find: "reduced motion: no slide" in `ui/tests/swap.spec.ts` opens the one file with 15 looks for each look. The files of one look (`openLook()`) have the same tiles. Left to TK-49, which works on those tests.
- Backlog, a find: the front check says nothing about a chosen item of `tree`, or a switch of `switch-field`, that slides for a person who asked for less motion. The test above presses them. Not known: if the fault that was planted there is seen by a person at all.

**armory as plug and play as possible: measured, and the plan (2026-12-29, step AR-24):** `docs/plans/ar-24/README.md`. Nothing was built. No version.
- **Waits for Pedro:** the merge; a version from `main` (it gives a stranger `dialog` in 14 themes); and later the name and the account on npm.
- **Next, in this order:** the version; `button`, `sheet`, `form-buttons` and `danger` of AR-22 part 2; `tabs` of part 4 before the instruments; then AR-24.11 (the page takes the theme), .12 (the CSS of an app) and .13 (the short way in the documentation). Then AR-24.14 tries again.
- **No components for Vue and Svelte:** plain markup worked there at once. A page of the documentation is enough.
- **For who measures again:** the same `brief.md` and `accept.mjs`, fresh agents, each in a folder outside the repo. A kit that wants a clone beside the app needs a folder of its own for each try.
- Backlog, a find: the rule "no-zoom" in `ui/lib/lib.css` changes the letters of every input of an app, not only those of a component. AR-24.12 has it.
- Backlog, a find: `README.md` of the library says that the head of the page stays as it is when the theme changes. The colours and the typeface there are of the old theme. AR-24.13 has it.
- Not measured: hikite, the public address on GitHub itself (a copy built from the same commit stood in its place), a person.

**How doors, compare and file preview move (2026-12-29, step AR-23.9):** a theme sets it by one name for each: `--doors-slide`, `--compare-glide`, `--preview-come`. What was decided: the end of `docs/plans/ar-23/README.md`. No version.
- **Waits for Pedro:** the merge. No picture is new, for no pixel changed.
- **For a new part that moves:** one name for kind, time and curve, and what the base does as its second value: `transition: var(--doors-slide, ...)`. Add the part to `CASES` and to the last test of `ui/tests/lib-theme-movement.spec.ts`.
- Backlog, a find: `large-picture` has the same zoom as `compare`, and no name of its own for how it glides.
- Backlog, a find: some older drawings have a fixed time, as `commands` with 160 ms. The last test of `lib-theme-movement.spec.ts` can read them too, when a row takes them.
- `.agent/profile.toml` and the rules (a) to (g), which the row names, are not in this repo, as was found before. "The rules for each slice" in `docs/plans/ar-17/plan.md` were followed.
- Not seen: a real Safari and Firefox. WebKit runs the new tests in the nightly run.

**Twenty shared components in the base (2026-12-29, step AR-22.1):** part 1 of 4 of AR-22. `docs/plans/ar-22/README.md` says which component is in which part, the way for one, and what differs from before. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-22/<theme>-light.jpg` and `<theme>-dark-dense.jpg`, before and after, and the merge.
- **To decide, for the conductor:** `scenes` and `strip` were in the 22 of this part and in the 8 instruments of the last one. They are in part 4 now, so this part has 20. (1 January 2027: decided: AR-22.4 moved both to the base.)
- Next: part 2, the 12 standard components with ornaments: `alert`, `button`, `choice`, `danger`, `disclosure`, `form-buttons`, `gallery`, `row`, `sheet`, `switch`, `tiles`, `toast`. After it only instruments and the four with another order are left.
- **For who writes a selector in a theme:** `weighed()` in `take.py` counts brackets now. Before, `:is()` in `:is()` in `:is()` in `:not()` lost its beginning.
- For the later parts: run the front check over the moved components in the four (`node front-check.mjs fronts/<look> --part <name>`) before the push. The contract of a moved component needs its state `dense`, and `HANDLED` in `ui/front-check.mjs` its name.
- Backlog: `reader.css` of the ten other looks, and their rules for the 20 in `extra.css` and `plain.css`, go when those looks are on the board with their values. (1 January 2027: out: the seven old themes and `rstr` stay as they are, with the yes of Pedro of 31 December 2026.)
- Backlog, a find: the builder of the guides page `docs/plans/ds-2/build.py` is broken since AR-21.4: it asks for `esc/markup/field.html`. No test runs it. (1 January 2027: double of the find near the top that `docs/plans/ds-2/build.py` and `ar-21/build-app.py` stop, which stays open.)
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the tests in the nightly run.

**A second try for the step that fetches the code (2026-12-29, step TK-52):** two steps in each job of `.github/workflows/ci.yml` that fetches the code. No version.
- **Waits for Pedro:** the merge, by hand and in no train, for the file is guarded.
- **To see if the second try was needed:** the list of steps shows the first one green also when it failed (`continue-on-error`). The second one tells: "skipped" is the normal case.
- **A new job in `ci.yml`** takes both steps, with equal options (`with`), if it has any.
- **zizmor counts each checkout,** so `ci.yml` has five more of the two finds that it had for each one (a tag in place of a hash, and the token that stays in the folder). No check of this repo reads `ci.yml` with zizmor.
- Not changed: `gate-selftest.yml`, `webkit-nightly.yml`, and the files that other repos take from `guard/`. They have one try and no limit on the step.

**A train of four (2026-12-29, step TR-6):** TR-5, AR-23.6, AR-23.5 and TK-51 come to main in one pull request; AR-23.5 (#205) went ahead of it. Nothing new was built; what is next stands in their blocks, just below.
- **For the next train:** AR-22.1 (#202). When the first two were merged in, at 17:00 UTC, it had red checks of its own (head 57418919): `board` 1/4 (`board-rcl.spec.ts`, the size of the texts), `ui` (a test takes `tick-row.html` out of rcl, and it is not there any more), `front` (63 faults), and `board` 2/4 for the drawer test that TK-51 repairs. It has a newer head since. Of the files that are written by hand, beside the records, git finds a conflict with TR-5 in `ui/make/build.py`, `ui/test_base.py` and `ui/front-check-page.js`, and with this train it meets three new components in the shared lists.
- **A find of the TR-5 block below is answered by TK-51:** a frame that has not begun to load says `complete` too. `examplesHere()` in `ui/tests/lib-docs.spec.ts` goes to each example first.
- `undo`, `page-strip` and `signature` can go to files of their own, `ui/each/<name>.json`, as their blocks say. It is a small row: the lines leave the shared lists.
- **Do not run every `docs/plans/*/*.py` with `--check`:** `docs/plans/ds-5/prove.py` takes the word as the name of a folder and writes 64 MB into `./--check`.
- A find: the block of `undo` below begins with "Stage", the name of another component. It is the block of AR-23.6.

**Three tests of the site that came and went (2026-12-29, step TK-51):** each cause has a measure, and two of them were faults of the page. No version.
- **Waits for Pedro:** the merge.
- **The finds below about these tests are done:** "an example that brings something into view itself still moves the page", "bloom: a swipe that begins on the live part", and "drawer: the live one plays in its tile".
- **For a test that presses something:** `click()` of Playwright tries again at a button that still moves, or that something covers, and before that it scrolls the page itself, to the foot, the middle and the head in turn. `DEBUG=pw:api` says "element is not stable". Wait for the end of the motion first (`getAnimations()`, `finished`).
- **For a test under the examples of a page:** `examplesHere()` in `ui/tests/lib-docs.spec.ts`. A frame with `loading="lazy"` that is not loaded says `complete` too, for it holds an empty page.
- **For a check that waits until something is true:** ask when all stands still (`stands()`), or a moment on the way makes it green.
- (Done by TK-53: one build for all.) Each worker of `lib-docs.spec.ts` builds the site for itself. The file says that takes half a second; it is 12 to 13 s now, and a worker begins anew after each red test. It stands in a `beforeAll` with a limit of 30 s, and with 16 workers on four cores one build took 30 s: then any test of this file is red. One build for all would do.

**Page strip and signature (2026-12-29, step AR-23.5):** the components `page-strip` and `signature`, drawn by the base in rcl, esc, portfolio and grv. What was decided and measured: `docs/plans/ar-23/README.md`. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-23/phone-5.jpg`, `desktop-5.jpg` and `themes-5.jpg`, and the merge.
- **For TK-43:** when it is in main, the lines of the two in the shared lists can go to `ui/each/page-strip.json` and `ui/each/signature.json`. The old lists still work.
- **An element with more than one group of words** (`data-moved`, `data-moved-one`) takes them from `wordsFor(el, count, 'moved')` in `ui/lib/plural.js`.
- Backlog: a signature that is missing in a form, with an error of its own, as `field` has it.
- Backlog: to take back the last stroke of a signature, and not all of it.
- Backlog: pages that come from another document into a strip, between two pages.
- Backlog: `page-strip` and `move-by-hand` each have about ten lines for the scroll near an edge. One helper would do for both.
- `.agent/profile.toml` and the rules (a) to (g), which the row names, are not in this repo, as was found before. "The rules for each slice" in `docs/plans/ar-17/plan.md` were followed.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**Stage (2026-12-29, step AR-23.6):** the component `undo`, the steps of a whole tool back and forward, drawn by the base in rcl, esc, portfolio and grv. What was decided: `docs/plans/ar-23/README.md`, "Undo". No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-23/phone-6.jpg`, `desktop-6.jpg` and `themes-6.jpg`, and the merge.
- It stands in the shared lists. When #200 (TK-43) is in main its lines there can go into one file, `ui/each/undo.json`.
- Backlog: `undo` in a `toolbar`. Today a tool there calls `back()` and `forward()`.
- Backlog: small steps of one kind as one step, such as ten presses of an arrow.
- Backlog: the list of the steps, to go back more than one at once.
- `.agent/profile.toml` and the rules (a) to (g), which the row names, are not in this repo, as was found before. "The rules for each slice" in `docs/plans/ar-17/plan.md` were followed.
- Not seen: a real Safari and Firefox, a real Mac (its keys are tested with another name of the machine), a screen reader.

**A train of four (2026-12-29, step TR-5):** TR-4, the repair of TK-45, AR-23.4 and TK-43 come to main in one pull request; TR-4 (#199) went ahead of it. Nothing new was built; what is next stands in their blocks, just below.
- **Waits for Pedro:** the merge, and the pictures of AR-23.4.
- **For the next train:** when one branch moves code to a new file, look for what the others changed in the old place: git says nothing. List each line that a branch added, and see if it stands in the result. A list of one long line is put together by its words (`git merge-file` with one word on each line).
- Backlog: `ui/tests/times-webkit.json` has the tests as they stood before TK-43 moved some (`board-text` 17, now 2), so the six parts of the night do not end together. No test is left out. `node ui/times.mjs --webkit` after a night that is green. (1 January 2027: open, part of row TK-56, the Safari night.)
- The TR-4 block below speaks of two notes that are answered. The one of TK-45, 8 small points or 16, is gone from its block since the repair of TK-45.
- **For a test that asks if the page stays where it is:** a button that still moves, or has something over it, makes Playwright scroll the page. Wait for the end of the motion before the press (`getAnimations()`).
- Backlog, a find: the same test in `ui/tests/lib-docs.spec.ts` waits until each example over the tile is `complete`, and a frame that has not begun to load (`about:blank`) says that too. The page gets 90 px lower after it then. (1 January 2027: done by TK-51, `examplesHere()`.)
- Backlog: `file-preview`, `stage`, `handles`, `doors` and `compare` go from the old lists to files of their own in `ui/each/`; `qr-code` is the example.
- `.agent/profile.toml`, which the row names, is not in this repo, as was found before.

**A new component starts its own checks (2026-12-29, step TK-43):** `ui/each/<name>.json` in the place of the shared lists; `ui/lib/README.md`, "A new component". No version.
- **Waits for Pedro:** the limit of 20 minutes again, when three runs of main are under the numbers in the pull request.
- **An open slice with lines in the old lists** goes on as it is: they work. To move one to its file: `qr-code` is the example, and no line may stay in a list, or the check and the board say so.
- **A new test that opens the board** takes `WHOLE` or `FEW` of `ui/tests/looks.ts`, or `openLook()` of `ui/tests/board-site.ts` for a page of one look.
- **To try a pull request here:** commit first, then `TOUCHED_BASE=HEAD~1 npx playwright test ...`; some tests take the parts from a commit.
- **A site that takes the board** (the portfolio) takes `ui/gallery/board_each.py` and the folder `ui/each/` too.
- Not taken: a server for the pages of the front check in the place of the browser's own channel. It looked like a third of the work of Node, and the time was the same (18 s and 18 s, 37 s of processor).
- Backlog, a find: at 320 px the words of the first look move a little when the letters come (0.027, and 0.01 is the limit at the other widths). The test holds it at 0.03 there.
- Backlog, a find: in the view of one part in all looks a high component is cut: 520 px of `chart` in a tile of 280, 346 of `qr-code`. The key `one` in its file, or a line in `page.css`, gives it its height.
- Backlog, a find: a change of the width of the whole board takes 0.7 s in a look of the base, and nearly all of it is the browser working out styles again, about 100 times: each component that measures itself makes it do so.
- Backlog, a find: the page that stood still in axe with the sheet open (TK-31) came twice here, `wado` and `rlx` on a full machine: the script of the page did not answer in 4 s, it got no frame, and a second page of the same browser got one in 9 ms. So the page hangs, and not the browser. (1 January 2027: double of "a test of the board that hangs now and then", which stays open.)
- Backlog, a find: `lib-side-nav.spec.ts`, "by key", was red 2 of 5 times on a busy machine, also on main.

**A box with handles (2026-12-29, step AR-23.4):** the component `handles`, a thing on a `stage` that one places, sizes and turns; a crop frame is the same one. Drawn by the base in rcl, esc, portfolio and grv. What was decided: `docs/plans/ar-23/README.md`. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-23/phone-4.jpg`, `desktop-4.jpg` and `themes-4.jpg`, and the merge.
- **What lies over the work of a stage** takes `over()` of `ui/lib/stage.js`: it hears where the work is, leaves room at its edge, and can take a hand. A second one does not listen to fingers itself.
- Backlog: lines to which a box jumps, such as the middle of the page or the edge of another box.
- Backlog: more than one box in the hand, and an order of boxes that lie on each other.
- Backlog: words that one writes in the box itself.
- Backlog, a find: the names over the fields have 12 px in portfolio and 13 in grv, in each form (`--a-size-label` in their `theme.css`). In `handles` they have 14 or more.
- Backlog: a crop with a few forms to pick from (square, 4 to 3, as the page). Today the app says `put()` and `data-keep`.
- `.agent/profile.toml`, which the row names, is not in this repo, as was found before.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**A year of the thread that is not drawn holds its real height (2026-12-29, step TK-45, a repair):** the list got 16 px lower with each small year that came near, and a test of the board came and went for it. No version.
- **Waits for Pedro:** the merge.

**A train of four (2026-12-29, step TR-4):** TR-3 (TK-48 and TK-35), AR-23.2, TK-46 and the end of TK-45 come to main in one pull request; AR-21.8 (#196) and AR-23.3 (#198) went ahead of it. Nothing new was built; what is next stands in their blocks, just below.
- **Two notes below are answered already.** The find of AR-21.8 about a line on the last pixel of the window (`ui/tests/lib-docs.spec.ts`) is repaired by AR-23.2. And the question of TK-45, 8 small points or 16, was written before the last code ran on GitHub: 104 to 124 ms in all 15 looks, one run on a runner of 1.00 (job 162532699683), where the aim was 140. So it is not needed now.
- **A case of the front check with an upload** can name the scenes `saves` and `fills`. Their buttons are walked through by day alone.
- Backlog: the lines of `file-preview`, `stage`, `doors`, `compare`, `chart` and `plan` in `ui/product/CHANGELOG.md` say that the other looks do not draw them yet. Ten of those get the drawing from `take.py` since AR-21.8, and only the board does not show it. (1 January 2027: open, part of row MV-8, the honest marks.)
- **For a test that measures a list with `content-visibility: auto`** (`thread`): after a scroll its height goes on changing for some frames, 160 px here. Wait until it stands still before you measure (`ui/tests/board-instruments.spec.ts`).
- **For the next train:** git joins the lists of `ui/product/CHANGELOG.md` and the blocks of `portfolio/notes.md` without a word, and here one line was lost and two stood twice. Compare the lines of each branch with the result, and look for lines that stand twice.

**The nightly run in WebKit (2026-12-29, step TK-46):** each red test has its cause in `docs/plans/tk-46/README.md`. No version.
- **Waits for Pedro:** the merge.
- **For a new part, three things of Safari:** it scrolls to the focus after `focus()` and after `focusin`, so a part that puts something in its place there calls `holdTop()` or brings the element into view itself; it says no `focusout` when the element with the focus is taken out; and `max-height: 100%` straight in a dialog is 0.
- **To see it here:** WebKit of Playwright cannot be fetched in a cloud session. Ubuntu has WebKitGTK, and `webkit.connectOverCDP()` of Playwright speaks to its inspector: how, and what it cannot do, is in the same file.
- **After a slice with many tests:** `node ui/times.mjs --webkit` when the night was green.
- **The board is done by TK-50, above:** the night was not green yet, and the board was why. In the four looks of the base (esc, grv, portfolio, rcl) one pass of styles over its 3,700 elements takes WebKit 1.35 s, and with the tiles out of view on `display: none` 0.12 s (measured in WebKitGTK). About 20 tests of the board and the swap run into 90 to 240 s here. Next: in WebKit a tile that nobody sees gets no styles, and the tests that dress all tiles in each look and mode are cut into looks. More work on the selectors gives nothing: tried. This is row TK-50, after TK-43. Then one start of the night by hand; it was not started for TK-46.
- Backlog, a find: an app has the same rules (`take.py`), with fewer elements. `keyed()` would do for them too, but it writes each kept page again.
- Not seen: Safari itself, an iPhone, a screen reader.

**The stage (2026-12-29, step AR-23.3):** the component `stage`, the place where the work lies, drawn by the base in rcl, esc, portfolio and grv. It stands on `ui/lib/zoom.js`. What was decided and measured: `docs/plans/ar-23/README.md`. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-23/phone-3.jpg`, `desktop-3.jpg` and `themes-3.jpg`, and the merge.
- **A component whose work has many words** writes its place on the two elements that move, and by no name that goes down. `node docs/plans/ar-23/frames-3.mjs` says what each way costs.
- **`stage` is a component and an engine too** (`engines/stage/`, a canvas with its frames). `take.py stage` brings the component, and the engine with `--engines`. Backlog: another name for the engine, with the next version.
- Backlog: links that can be pressed and words that can be marked on the work.
- Backlog: more than one page under each other on one stage, of which those that one sees are drawn.
- Backlog: a turn by 90 degrees, as `large-picture` has it.
- Backlog, a find: `bloom: a swipe that begins on the live part` in `ui/tests/lib-docs.spec.ts` is red now and then, on the commit before this row too. The page ends 61 to 109 px under the place where the test begins, and it asks for 100. (Done: TK-51.)
- `.agent/profile.toml`, which the row names, is not in this repo, as was found before.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run, but for the one that counts elements, which only Chromium tells.

**File preview, and what upload and progress got (2026-12-29, step AR-23.2):** the component `file-preview`, drawn by the base in rcl, esc, portfolio and grv; one file that fills an `upload`, a paste, a function that saves, a progress outside its row; and `--at` on `progress`. What was decided: `docs/plans/ar-23/README.md`. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-23/phone-2.jpg`, `desktop-2.jpg` and `themes-2.jpg`, and the merge.
- **A number or a size in the words of the page** comes from `number()` and `sizeOf()` of `ui/lib/file-preview.js`. `upload` takes them there, so `take.py upload` brings that component too.
- **`progress` is drawn in the four themes since AR-21.7,** so a drawing of your own from `--at` stands beside it, and not in its place.
- Backlog: a button "Paste" for a phone, which has no key for it. The browser asks the person first.
- Backlog: the small picture in the rows of an upload with many files. The code fills a `file-preview` in any row; the drawing has a place for it only where one file fills the area.
- Backlog, a find: `docs/plans/ds-2/build.py` and `docs/plans/fix-f/build.py` look for a markup file of esc that went away with AR-21.4, so they stop. (1 January 2027: double of the find near the top that `docs/plans/ds-2/build.py` and `ar-21/build-app.py` stop, which stays open.)
- Backlog, a find: planted fault 2 of `docs/plans/ar-18/faults-8.mjs` finds nothing to change in `said.js`. (1 January 2027: double of "seven planted faults of older steps find no text", which stays open.)
- `.agent/profile.toml` and the rules (a) to (g), which the row names, are not in this repo, as was found before. "The rules for each slice" in `docs/plans/ar-17/plan.md` were followed.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**A train of two (2026-12-29, step TR-3):** TK-48 and TK-35, two repairs of the front check, come to main in one pull request, on top of TR-2. Nothing new was built; what is next stands in their two blocks, just below.

**The long cases of the front check (2026-12-29, step TK-48):** `scenes` in `ui/front-check.mjs`, and at the end of a line in `ui/tests/front-check.spec.ts`. No version.
- **Waits for Pedro:** the merge.
- **A new planted fault of a part with several scenes** names those that it needs: `['rail', 'dense, rail']`, or `[]` when its fault is told outside of the walk (words, sizes, widths). A name that is wrong gives a fault that lists the right ones.
- **A new scene in the check** gives its name to `states('its name')`. Without it a run with `scenes` is red.
- **A run with `-g` says red or green, and no time:** each worker runs the whole group of a case, also those that `-g` left out, so the times are up to two times too long. Measure the whole step.
- Backlog: on three processors `cells-to-edit` and `open-rows` take up to 21 s. Half of a run is to open the page and to give the tile another size, which no choice of scenes makes shorter.
- `.agent/profile.toml`, which the row names, is not in this repo.

**The front check reads a page that stands still (2026-12-29, step TK-35):** `STANDS` in `ui/front-check.mjs`. Two finds that came and went are named and gone. No version.
- **For a new rule:** it needs no wait after a new size of the window. A change that the rule itself makes (`apply`, `open`) still waits in its own line, as before.
- **When a find comes and goes again:** look first for what can change between two pictures. A tool that found it here: a list of all places and attributes at the end of each trip to the page, compared at the start of the next one, while the processes of the browser are stopped at random (SIGSTOP, 10 to 200 ms). Load alone showed nothing in 60 runs.
- **A branch that a test opens with `aria-expanded` alone** closes at the next `resize`. For a person it stays, for the component knows the way that they went.
- Not seen: the red run of (b) from inside, for its log has no reason and no picture. If it comes again, the cause is another one.

**One app, 14 themes (2026-12-29, step AR-21.8):** the last part of AR-21. An example app of 20 components in `ui/example/`, ten themes from values alone (`values.css`), and one test in all 14. The report: `docs/plans/ar-21/report.md`. No version.
- **Waits for Pedro:** the page `docs/plans/ar-21/app.html`, the pictures `phone-8.jpg`, `middle-8.jpg`, `desktop-8.jpg` and `themes-8.jpg` beside it, and the merge.
- **To decide, for Pedro:** nine of 180 comparisons say that two of the ten are one look (the highest: `top-bar` of minimal and scifi, 88 %, where 80 % is the limit; colour does not count). Is that right for a client's theme, or does each get a few rules of its own?
- Next: AR-22, the components that each look still draws by hand, `tabs` and `table` first, for an app needs them.
- Backlog: the ten on the board and in the front check. Four looks take 13.5 of 30 minutes there, so the check needs more machines first. Then `values.css` becomes `theme.css` and the lines go out of `ui/lib/undrawn.json`. (1 January 2027: out: the seven old themes and `rstr` stay as they are, with the yes of Pedro of 31 December 2026.)
- Backlog, a find: in `record-facts` a title beside its button does not wrap, and goes out of the box: rlx at each width, minimal and eightbit at 320 px.
- Backlog, a find: the name of the current page in a folded `top-bar` is cut at 320 px in academy, rdr and wado, and has no room at all in eightbit.
- Backlog, a find: eight drawings of the base write a size of letters themselves: `commands`, `date-range`, `error-page`, `month`, `product-menu`, `progress`, `range-slider` and `top-bar`. A theme with a face that needs large letters cannot change them.
- Backlog: "Make your kit" (`ui/make/`) knows a look with a `theme.css` alone, so it does not give the parts of the base in the ten. (1 January 2027: open, part of row MV-3, the theme builder.)
- Backlog, as before: the guides of the older parts say that only rcl draws them (`limits` in `ui/lib/parts/*.guide.json`). With `take.py` 14 looks do. (1 January 2027: open, part of row MV-8, the honest marks.)
- Backlog, a find: "each line of the grid meets another one" (`ui/tests/lib-docs.spec.ts`) is red when the line at the top of a box falls on the last pixel of the window, for the two lines at its sides are out of view then. The page is right. A new text can bring it at any time; a line that is on the edge of the window should not count. (1 January 2027: done by AR-23.2.)
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new test in the nightly run.

**A train of three (2026-12-29, step TR-2):** TK-45, TK-47 and AR-23.1 come to main in one pull request. Nothing new was built; what is next stands in their three blocks, just below.

**The change of look with the thread in view (2026-12-29, step TK-45):** the years are worked out in one round. The cause and its measures: `docs/plans/tk-45/README.md`. No version, and no drawing changed.
- On a normal runner of GitHub each look takes 104 to 124 ms, in one run of the last code. If it must be less: the small points round the discs are the largest cost that is left (`docs/plans/tk-45/README.md`).
- **For a component with `contain-intrinsic-size`:** the held height is the one that it is drawn with, or the list moves while a person scrolls. One property for both, as `--thread-high`.
- Backlog: a year that an app opens before it was in view holds the height of a closed one until it comes near.
- **To compare two builds** use `docs/plans/tk-45/builds.mjs` and not two runs of the test: runners differ by more than a repair does.
- **For a component with rows that are `content-visibility: auto`:** in a frame that lays all out anew the browser needs a second round for them, and takes many more than one sees. `data-view` in `thread.js` is the way out.
- Backlog, a find: with the focus on a year that is out of view, a change of look scrolls the list of the thread to that year. It was so before.
- Backlog, a find: `node docs/plans/i7/faults.mjs` says "THE TESTS DID NOT RUN" for each fault. `playwright.config.ts` writes a line of `touched.mjs` before the report that the script reads. One fault by hand works: `FAULT=45 npx playwright test lib-thread`.

**Doors, and compare (2026-12-29, step AR-23.1):** the components `doors` and `compare`, drawn by the base in rcl, esc, portfolio and grv, and `ui/lib/zoom.js`, which `large-picture` uses too. What was decided: `docs/plans/ar-23/README.md`. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-23/phone-1.jpg`, `desktop-1.jpg` and `themes-1.jpg`, and the merge.
- **A picture that comes nearer** takes `hands()`, `zoomed()` and `lay()` of `ui/lib/zoom.js`. A third one does not write them again.
- Backlog: a `compare` whose line goes up and down, for a wide picture that changes from top to bottom.
- Backlog: a small map of the piece that one sees in `compare`, as `large-picture` has it.
- Backlog: a door whose words the search of the browser finds while it is closed (`hidden="until-found"`).
- Backlog, a find: in `ui/guide-check.test.mjs` two planted faults name a place in the list `related` of `tabs`, so a new name in that list makes them red. The way to `doors` stands in `not_when` of `tabs` for that.
- A find, done in TK-49: with `chart` in view a change of look to portfolio took 301 ms and to rcl 286 at CPU 6x (one run here, the limit is 200). With `doors` it is 164 at the most, with `compare` 146, with `tree` 155.
- `.agent/profile.toml`, which the row names, is not in this repo, as was found before.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**Two touch tests that came and went (2026-12-29, step TK-47):** the pinch in `lib-steps.spec.ts` and the finger that stops a page in `lib-radar.spec.ts`. The cause of each: `docs/plans/tk-47/README.md`. No version, and no component changed.
- **Waits for Pedro:** the merge.
- **For a new test with a pinch:** let the page grow in the last move alone. After the page has grown, a finger of the test stands where the last frame says, not where the test says.
- **For a new test with a throw:** give the events times of their own, and ask if the page still ran when the next finger came.
- Backlog, a find: the scripts of the planted faults that read the JSON of Playwright (`docs/plans/lib-r/faults.mjs` and `i6/faults.mjs`, and others made like them) say "THE TESTS DID NOT RUN" for each fault since TK-40: `ui/playwright.config.ts` writes the line of `ui/touched.mjs` to the same output, before the JSON. To write it with `console.error` would do. Until then: `TOUCHED_ANSWER='{"all":true,"why":"planted faults"}'` before the command. (1 January 2027: double of the find on `docs/plans/i7/faults.mjs`, which stays open.)
- Not seen: WebKit. It has no door for these touches, and both tests leave it out, as before.

**A plan with bars (2026-12-29, step AR-18.46):** the component `plan`, drawn by the base in rcl, esc, portfolio and grv. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.46. It takes `ui/lib/scale.js` of AR-18.43. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-46.jpg`, `desktop-46.jpg` and `themes-46.jpg`, and the merge.
- Backlog: lines from one piece of work to the next, and a warning when one begins before the one it needs is done.
- Backlog: days that a person makes wider (day, week, month), for a long plan on a phone.
- Backlog: hours, for a plan of one day. And days that are not worked, as a weekend.
- Backlog: more than one bar in a row, for a plan with a row for each person.
- Backlog, a find: on the board a change of look with `chart` in view takes about 245 ms at CPU 6x in rcl, portfolio and grv, corrected as in `ui/tests/swap-judge.ts`, where the limit is 200. No test has that tile in view. `plan` in view takes 158 to 174 ms. It read how wide its words are four times in one frame, and reads them one time now (`scale()` in `ui/lib/plan.js`); `chart` can do the same. (1 January 2027: double of the line on a change of theme in `ui/product/BACKLOG.md`, which stays open.)
- Backlog, a find: `docs/plans/ar-18/pictures-46.mjs` is one more copy of the 40 lines. (1 January 2027: double of the find on `docs/plans/ar-18/pictures-*.mjs`, which stays open.)
- `.agent/profile.toml`, which the row names, is not in this repo, as was found before.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**The change of look in the looks of the base (2026-12-29, step TK-44):** esc, grv, portfolio and rcl take 81 to 103 ms with the `picked-card` in view, and no change takes 2 s. The cause and its measures: `docs/plans/tk-44/README.md`. No version, and no drawing changed.
- **Waits for Pedro:** the merge.
- Backlog, a find: when the pause is over the board dresses all that waits, a hundred tiles, in one go: 2 s at CPU 6x, and a tap in that time waits. In pieces, some tiles for each frame, it would not.
- Backlog, a find: `board_compare.js`, one part in all looks, gives each root the whole sheet of the base. With `inFrame()` it would have the piece of its part alone.
- For who measures: `node docs/plans/tk-44/frame.mjs picked-card 6` says what the frame of each look does. With each new part of the base look at "styles" there.
- `.agent/profile.toml`, which the row names, is not in this repo, as was found before.
- Not seen: Safari and Firefox. The empty layer in the cut is for Chromium; WebKit runs the tests in the nightly run.

**The base, the seven that say how it goes (2026-12-29, step AR-21.7):** `progress`, `waiting`, `grey-forms`, `message-to-close`, `app-message`, `error-page` and `used-space` have one markup in rcl, esc, portfolio and grv. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-21/before-7.jpg`, `phone-7.jpg` and `desktop-7.jpg`, and the merge.
- Next: AR-21.8, the example app. `GOES=1 node docs/plans/ar-21/frame.mjs` puts a page together from these seven.
- Backlog, a find: in rcl by day the red mark of the focus on a button of a message that a hand is over has 2.9 to 1. rcl had it before.
- Backlog, a find: one word of more than about 20 letters is cut in a button of rcl at 320 px, for its words do not wrap (`--a-wrap-control: nowrap`).
- Backlog, a find: in grv by day a thin dark arc shows at the two round corners of a warning, less than 1 px.
- Backlog, a find, for TK-44: the change of look with `picked-card` in view was 176 to 194 ms for esc before this row, of 200. The seven tiles that esc, portfolio and grv draw now cost about 7 % more styles (25 -> 26.5 ms with no slowed CPU, the middle of 33 changes); their rules are 0.7 ms of it, the rest is that seven more parts are live. What would win more than that: each rule of the base on the board begins with `[data-cell]:has(> [data-place])` (`CELLED` in `ui/take.py` and `ui/gallery/board_base.py`). Without `:has()` it is 21.4 ms. A mark on the cell beside it, in one `:is()`, wins nothing: the `:has()` has to go. The board, the front check and the pages of the docs read that sheet, so it is a row of its own. (1 January 2027: double of the line on a change of theme in `ui/product/BACKLOG.md`, which stays open.)
- Backlog, a find: `top-bar` folds one frame after the window got narrower, and for that frame it stands 86 px out at the side (grv, dense, 1440 to 390 px).
- `ui/test_desk.py` has loops over `desk.css` that no look has today. With AR-22 they can go.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**Charts: points (2026-12-29, step AR-18.45):** the component `chart` with `data-kind="points"`, drawn by the base in rcl, esc, portfolio and grv. What was decided: `docs/plans/ar-18/README.md`, under AR-18.45. Built on AR-18.44. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-45.jpg`, `desktop-45.jpg` and `themes-45.jpg`, and the merge.
- Next: AR-18.46, a plan with bars over time, is built beside it.
- Backlog: the name of one point beside it in the plot, for the one that stands apart.
- Backlog: a mouse on a point of two rows says over the plot that there are two. Today it reads the first, and the arrows reach the other.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**A reset, and the tests of time (2026-12-29, step TK-41):** `afterReset()` in `ui/lib/core.js`, and `ui/tests/steady.ts`. No version.
- **A part that keeps something of its own** lets go of it with `afterReset(e, run)` in its listener of `reset`, and not with a `setTimeout`; its case goes into `ui/tests/lib-reset.spec.ts`.
- **A new test of time** takes `steady(page, limit, open, acts, brake)`, and not one number.
- Not changed: four tests in Python with a limit of 10 to 30 s for a thing of a few seconds at the most (`guard`, `narrative`, `template`). They ask if something hangs.

**The checks do not grow with each component (2026-12-29, step TK-40):** `ui/touched.mjs` says what a pull request must look at, `ui/times.mjs` where the time goes. No version.
- Two more machines for `board`: done by TK-65. **Waits for Pedro:** the limit of 20 minutes again.
- **How to keep tests cheap:** `ui/lib/README.md`, "Keep your tests cheap".
- **After a slice with many tests:** `node ui/times.mjs --write`. A time that is wrong makes one part of `board` longer, and leaves out no test.
- **A new kind of file starts all** until it has a line in `CONCERNS` of `ui/touched.mjs`. Before you write one: who reads this file? A line that is wrong lets a fault into main.
- Not taken, on purpose: a third worker for `board`. The parts were a sixth shorter, and two tests that measure a time or wait for a scroll were red.
- **A component that waits with its drawing until a person comes near,** as `chart`, stands in `WAIT` of `ui/tests/other-width.ts`. Without it the tests of the board at each width are red, and the component is right.
- **"run it again" in a job of `board`:** it could not fetch the base of the pull request. Run that job again.
- Backlog, a find: `lib-docs.spec.ts`, "an example that brings something into view itself still moves the page", is still red now and then on a busy machine. (Done: TK-51.)

**Charts: bars (2026-12-29, step AR-18.44):** the component `chart` with `data-kind="bars"`, drawn by the base in rcl, esc, portfolio and grv. What was decided: `docs/plans/ar-18/README.md`, under AR-18.44. Built on AR-18.43. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-44.jpg`, `desktop-44.jpg` and `themes-44.jpg`, and the merge.
- Backlog: the sum over a pile, and the number at the end of a bar that lies. Today the words over the plot and the table have them.
- Backlog: one row that is loud among quiet ones, as this month beside the others.
- Backlog, a find: in the table of a chart on a page from right to left, a minus stands behind its number. The words of the axis and over the plot are repaired.
- Backlog, a find: `docs/plans/ds-2/build.py` and `docs/plans/fix-f/build.py` stop, for they read a markup in `ui/fronts/esc/markup/` that is not there any more. No test runs them. Their pages are as they were. (1 January 2027: double of the find near the top that `docs/plans/ds-2/build.py` and `ar-21/build-app.py` stop, which stays open.)
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**The tests of the front check run side by side (2026-12-29, step TK-38):** `ui/tests/front-check/side-by-side.ts`; the check itself did not change. No version.
- **For a new planted fault:** a line in the list, as before. The runs of a group begin before their tests, so what a case needs stands in its line, and it writes only in the folder that it gets.
- **A fault in an instrument stands in `front-check-outside.spec.ts`,** first in the file; `sideBySide()` refuses it elsewhere. On a full machine the check misses a short flash. That is so in the run over all looks too (`front`, 12 tabs): not looked at here.
- **"near the time of a test" in the log of `ui`** names each run over 20 s of its 30. Since TK-48 a case can say which scenes it needs. When one is named, look if its part has fewer than `MANY` controls and stands with the short ones.
- A test of such a list is named with the place `side-by-side.ts` in the report, and not with the line of its list. Look for its name.
- **`asOneStep` uses `_wrapApiCall`, a name inside Playwright.** Without it the tests run as before, only slower. Look at it when Playwright gets a new version.
- **To measure:** one machine gave 18.1 and 15.2 s for the same tests, so put a run before and a run after next to each other, and more than one of each.
- Backlog: on GitHub the processor is the limit now. Nearly half of its work is in the pages of the browser (loading, sizes). To try: several planted faults of one long part in one run, as six cases of `pick-rows` take 15 s each; a table must say where each went. (1 January 2027: open, part of row TK-67, the slow checks.)
- Tried, and not taken: 12 tabs for all (53 % once, but a planted flash was missed and the longest runs pass 30 s on GitHub); a tab that is used again for the next run (3 %); pictures of the whole window in the place of a piece (more work).

**Charts: lines (2026-12-29, step AR-18.43):** the component `chart`, drawn by the base in rcl, esc, portfolio and grv. What was read and decided, and what bars, points and a plan over time can take over: `docs/plans/ar-18/README.md`, under AR-18.43. Built on AR-18.40. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-43.jpg`, `desktop-43.jpg` and `themes-43.jpg`, and the merge.
- Next: AR-18.44 bars, AR-18.45 points.
- Backlog: a line that a press on its name hides, a line for a goal, and a range that is good or bad.
- Backlog: an orange line in portfolio by day and in grv. Their orange has under 3:1 there, so the loud line is black and thick.
- Backlog, a find: no script hears that `dir` of a page changed, so a chart that stands there needs `sync()`. `core.js` could look at `dir` and `lang` of the page for all components.
- Backlog, a find: `docs/plans/ar-18/pictures-*.mjs` are the same 40 lines in each step, copied. One file with a list for each step would do.
- Closed, two finds in tests: "500 answers" in `lib-multiselect.spec.ts`, 102.7 and 103 ms on GitHub with no change there (repaired: TK-41, looked at again: TK-33); and "a finger that stops a page that still runs" in `lib-radar.spec.ts` (repaired: TK-47).
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**The base, the thirteen of the frame (2026-12-29, step AR-21.6):** `top-bar`, `side-nav`, `breadcrumbs`, `many-tabs`, `page-head`, `product-menu`, `commands`, `tree`, `list-to-select`, `move-by-hand`, `two-panes`, `pick-in-levels` and `tour` have one markup in rcl, esc, portfolio and grv. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-21/before-6.jpg`, `phone-6.jpg`, `desktop-6.jpg`, `open-6.jpg` and `tables-6.jpg`, and the merge.
- Next: AR-21.7, the seven that say how it goes.
- For AR-21.8: `docs/plans/ar-21/frame.mjs` puts a page together from eleven of these with `take.py`, and with `TABLE=1` the tables too. The example app can begin there.
- Backlog, a find: an app with `p { text-transform: uppercase }` changes the hint and the error of a `field`: they have no `text-transform` of their own in `ui/lib/draw/field.css`.
- Backlog, a find: with one level at a time `pick-in-levels` keeps the line at the side of a level that has none beside it. rcl had it before.
- Backlog, a find: the test "one part in all looks: a list at 390 px" of `board.spec.ts` goes through all components in one go and may take 120 s. Alone it takes 78 s, on GitHub 72, and with four tests beside it on one machine it was over. With each new component it takes longer; by halves, as `swap-layout.spec.ts`, it would have room. (1 January 2027: open, part of row TK-67, the slow checks.)
- For who compares with `same.mjs`: `pick-in-levels` with the views 8 and 9 in one call can stop at a line that is not there. One call for each of the two goes through.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**Text editor (2026-12-29, step AR-18.41):** the component `text-editor`, drawn by the base in rcl, esc, portfolio and grv. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.41. Built on AR-18.39. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-41.jpg`, `desktop-41.jpg` and `themes-41.jpg`, and the merge.
- Backlog: "- " and "1. " at the beginning of a line make a list, and `**` makes bold.
- Backlog: a key or a tool that puts an item one level in. Tab cannot, for it leaves the text.
- Backlog: words that one drags to another place in the text. Today nothing can be dragged out of it.
- Backlog: a paste in a page with the rule `require-trusted-types-for 'script'`. The browser refuses to read HTML there, so nothing comes in.
- Backlog: `text-editor` in the field of `comments`, and names with `@` in it. They were not tried together.
- Backlog, a find: the bold of rcl is made by the browser, for its fonts have no bold letters.
- Backlog, a find: `lib-docs.spec.ts`, "an example that brings something into view itself still moves the page", is red one time in six or so on a busy machine, also at the commit this step began from. (Done: TK-51.)
- Backlog, a find: the job `board 4/4` is near its limit of 20 minutes: 16 as a rule, and on a slow machine it was cut off with 901 of its 904 tests green. `ui` is near it too. (`board`: done by TK-65, six parts.)
- `.agent/profile.toml`, which the row names, is not in this repo, as was found before.
- Not seen: a real Safari and Firefox, a real phone with its keyboard, a screen reader. WebKit runs the new tests in the nightly run.

**A QR code (2026-12-29, step AR-18.42):** the component `qr-code`, drawn by the base in rcl, esc, portfolio and grv. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.42. Built on AR-18.40. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-42.jpg`, `desktop-42.jpg` and `themes-42.jpg`, one try with a real phone on `docs/plans/ar-18/phone-code.html`, and the merge.
- Not seen: a real phone, a real Safari and Firefox, a code on paper, a screen reader. WebKit runs the new tests in the nightly run.
- Backlog: letters and numbers in fewer bits (the modes of the standard for numbers and for capitals). An address in small letters gains nothing from them.
- Backlog: a small picture in the middle. It covers a part of the code, so it needs level H and a larger code.
- Backlog: a button that saves the code as a file, for a poster. `pathOf()` gives the path for it.
- Backlog: the watermark, the other half of the line in `docs/plans/ar-17/README.md`. No case has it. (1 January 2027: dropped: no case asks for it.)
- Backlog, a find: `.agent/profile.toml` stands in no file of this repo, as was found before. "The rules for each slice" in `docs/plans/ar-17/plan.md` were followed. (1 January 2027: over: a row takes its rules from the run, not from a file of this repo.)

**A picture row (2026-12-29, step AR-18.40):** the component `picture-row`, drawn by the base in rcl, esc, portfolio and grv. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.40. Built on AR-18.39. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-40.jpg`, `desktop-40.jpg` and `themes-40.jpg`, and the merge.
- It holds AR-18.17 and AR-18.39 too, and their drawings follow the forms of AR-21.4 now.
- Backlog: in portfolio the days of the week in `month` and `date` are the heads of a table, heavy and in capitals, and in `date-range` they are light, as AR-21.4 drew them. One of the two should follow.
- Backlog: an event when a finger or a wheel brings other pictures into view, for an app that loads more as one goes on. No case has it.
- Backlog: a mouse that drags the row. It has the buttons and the wheel today.
- Backlog, a find: `.agent/profile.toml` and the rules (a) to (g) of AR-18 stand in no file of this repo, as was found before. "The rules for each slice" in `docs/plans/ar-17/plan.md` were followed. (1 January 2027: over: a row takes its rules from the run, not from a file of this repo.)
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**A name with @, and a foot bar (2026-12-29, step AR-18.39):** the components `at-name` and `foot-bar`, drawn by the base in rcl, esc, portfolio and grv. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.39. Built on AR-18.38 and AR-18.17. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-39.jpg`, `desktop-39.jpg` and `themes-39.jpg`, and the merge.
- Backlog: a button that writes the sign, for one who does not find `@` on a phone.
- Backlog: `at-name` in the field of `comments`. The two were not tried together. (1 January 2027: double of "`text-editor` in the field of `comments`", which stays open.)
- Backlog: a named person drawn in another way in the text while one writes. A native text area cannot do it.
- Backlog: a place "More" in `foot-bar`, with a menu for the rest, and a second press on the open place that goes to the top of the page.
- Backlog, a find: a test that takes a component with `take.py` reads the last commit and not the working folder, so `lib-base.spec.ts` is red for a new component until it is committed.
- Backlog, a find: the rules (a) to (g) of AR-18 and `.agent/profile.toml`, which the row names, stand in no file of this repo. "The rules for each slice" in `docs/plans/ar-17/plan.md` were followed. (1 January 2027: over: a row takes its rules from the run, not from a file of this repo.)
- Not seen: a real Safari and Firefox, a real phone with its keyboard, a screen reader. WebKit runs the new tests in the nightly run.

**Month, and date (2026-12-29, step AR-18.17):** the components `month` and `date`, drawn by the base in rcl, esc, portfolio and grv. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.17. Built on AR-18.38. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-17.jpg`, `desktop-17.jpg` and `themes-17.jpg`, the new sentences in the guides (in the pull request, "The words"), and the merge.
- Backlog: `date-range` with the part `month` in its box. Today it shares the code of the days (`calendar.js`), and has the markup and the drawing of its own. The change touches its contract, its markup, its tests and the drawing that AR-21.4 makes, and an app must copy the markup again.
- Backlog, a find: a `date-range` that is moved in the page while its box is open says that it is open still, and a copy of one opens the box of the first. `date` has the repair.
- Backlog: numbers of the weeks, a list of years, and events on the days of a month. No case has them.
- Backlog, a find: `docs/plans/ds-2/which.md` still sends a person who picks a colour to the input of the browser, and says that nothing is there for a command that one types. `any-colour` and `commands` are there. (1 January 2027: done: `which.md` names `any-colour` and `commands`.)
- The rules (a) to (g) of AR-18 stand in no file of this repo, as was found before. "The rules for each slice" in `docs/plans/ar-17/plan.md` were followed.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**The base, the ten of tables (2026-12-29, step AR-21.5):** `work-table`, `pick-rows`, `act-on-many`, `table-bar`, `open-rows`, `own-columns`, `cells-to-edit`, `huge-table`, `pagination` and `history` have one markup in rcl, esc, portfolio and grv. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-21/before-5.jpg`, `phone-5.jpg`, `middle-5.jpg` and `desktop-5.jpg`, and the merge.
- For AR-21.7: the wait in a work table and below a row (`waiting`) is drawn in `ui/lib/draw/work-table.css`, with the fault and "again". When `waiting` comes into the base, that part can go.
- For AR-22: `table` alone is still drawn by hand in each look. Its cells, its head and its signs of a sort are in `ui/lib/draw/work-table.css` already.
- For AR-21.8: a theme from values alone gets its table on `--a-over`, with the room `--a-inset` in it. With `--a-inset: 0` the words stand at the edge, as in rcl.
- Backlog: words that one presses with no line round them (`whole`, `again`, `clear`, `all-off`, "Columns") are drawn in three files. A kind of `button` for them would make it one. It touches the button in each look, so it belongs to AR-22.
- Backlog, a find: at 1440 px in portfolio the arrow of a row of `table-in-levels` still touches the left edge. That component is not of this row. In `open-rows` the arrow stands in the middle of its cell and touches nothing.
- Backlog, a find: the job `ui` of `ci.yml` is close to its 20 minutes, on `main` too: cut off after 1,214 s on a slow runner, 933 s in the second run. The planted faults in a job of their own would give it room. `front` had the same trouble; TK-37 repaired it. (1 January 2027: open, part of row TK-67, the slow checks.)
- Backlog, a find: the guides of the parts of AR-21.2 to AR-21.4 still say that only rcl draws them (`limits` in `ui/lib/parts/*.guide.json`). Those of the ten are right now. (1 January 2027: open, part of row MV-8, the honest marks.)
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**The front check does no work two times (2026-12-29, step TK-37):** `ui/front-check.mjs` and `ui/front-check-page.js`; no component and no limit changed. No version.
- **For a new state in the check:** what changes the page goes through `tab.do()` or `tab.all()`, or calls `tab.touch()` after it. A name goes into `READS` only when it changes nothing that one sees, or the check looks at an old picture.
- **What it still costs:** the opening of a page, about 100 ms of a processor, as much as 20 pictures. The check opens a part again after each state that it cannot take back.
- **Tried, and not taken:** `--disable-frame-rate-limit` (no wait for a frame, but the browser then draws empty frames without end: a third of the processor), and a small server in the place of `page.route` (5 % less, but `docs/plans/ds-4/webkitgtk.mjs` hands the check a browser that has only `route`).
- Backlog: a split in two jobs, when it comes near the 20 minutes again. By looks it is not right, for each look is compared with each other one; by parts the rules over a whole look (three pictures that say nothing, `alike`) need the results of both. (1 January 2027: open, part of row TK-67, the slow checks.)
- Not seen: WebKit (`--all`). Its tests run in the nightly run.

**The base, the thirteen of forms (2026-12-28, step AR-21.4):** `form`, `combobox`, `multiselect`, `tag-field`, `number-field`, `field-extras`, `switch-field`, `range-slider`, `date-range`, `time-field`, `upload`, `edit-in-place` and `form-steps`, and with them `field`, `select`, `checkbox`, `radio` and `search`, have one markup in rcl, esc, portfolio and grv. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-21/before-4.jpg`, `phone-4.jpg` and `desktop-4.jpg`, and the merge.
- Next: AR-21.5, the ten of tables.
- For AR-21.7: the bar in `upload` is drawn in `ui/lib/draw/upload.css`. When `progress` comes into the base it can take that drawing over.
- Backlog: a field for one large value (a day, a price) as a form of its own. The four themes had one on the board, and no app could tell it from a normal field.
- Backlog: the free line under a field is 20 px, and an error in the letters of rcl needs 23. So a form moves by 3 px when one comes. rcl had it before.
- Backlog, a find: `docs/plans/fix-f/build.py` stops now, for it reads the markup of `search` of esc. `docs/plans/ds-2/build.py` did so before. No test runs the two. (1 January 2027: double of the find near the top that `docs/plans/ds-2/build.py` and `ar-21/build-app.py` stop, which stays open.)
- Backlog, a find: an app with rules for `label` and `li` of its own changes the lines of `tag`, `right-click`, `several-notes` and `two-lists`: their `li` has no margin and no padding, and in `two-lists` no colour, of its own in `ui/lib/draw/`. A rule for the width of each `input` makes the hue of `any-colour` narrower. The parts of a form have that now, and `ui/tests/lib-base.spec.ts` holds it. (1 January 2027: double of the find on `p { text-transform: uppercase }`, a page whose own rules reach a component; it stays open.)
- Backlog, a find: the key of the calendar in `date-range` stands higher than its two fields when the name of a field takes two lines. rcl had it before.
- Not seen: a real Safari and Firefox, a real phone with its keyboard open, a screen reader. WebKit runs the new tests in the nightly run.

**The board does not move when its letters come late (2026-12-29, step TK-36):** stand-in letters for esc, and the first picture waits for the switches. No version.
- **When another look becomes the first of the board** (`looks` in `ui/gallery/board.json`), it needs its row in `STAND_INS` of `ui/gallery/board_build.py`: the width of its words beside Arial or Times. The test "the letters of the first look come late" is red without it, if a part changes its form.
- Backlog, a find: an app or a page that takes `button-group` or `toolbar` in a theme with letters of its own has the same fault on a slow line, for the parts measure their words in the letters of the system first. The stand-ins are on the board only.
- Backlog: what still moves on the board, 0.00038 each time: `toolbar` is two rows until its script makes it one. On a slow CPU a tile that is drawn half adds to it, 0.00166 at most.
- Not seen: Safari and Firefox. A browser that does not know `rel="expect"` draws the switches as before. Android has Roboto for Inter and nothing for the serif.

**Any colour, and stars (2026-12-29, step AR-18.38):** the components `any-colour` and `stars`, drawn by the base in rcl, esc, portfolio and grv. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.38. Built on AR-18.35. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-38.jpg`, `desktop-38.jpg` and `themes-38.jpg`, and the merge.
- Backlog: a colour that is seen through, a gradient, and a way to take a colour from the screen (`EyeDropper`, in Chromium alone).
- Backlog: `oklch()` and the other newer ways to write a colour are "no colour" today.
- Backlog: stars in a cell of a `work-table`. It was not tried there.
- A find for a new part: a script that writes `disabled = true` on what is off already counts as a change for the observer of `ui/lib/core.js`, which looks again without end, and the page hangs. Write it only when it is another. `faults-38.mjs` holds it.
- **The rules (a) to (g) of AR-18** stand in no file of this repo, as AR-18.15 found. "The rules for each slice" in `docs/plans/ar-17/plan.md` were followed.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**Floating button, and two lists (2026-12-29, step AR-18.37):** the components `floating-button` and `two-lists`, drawn by the base in rcl, esc, portfolio and grv. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.37. Built on AR-18.35. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-37.jpg`, `desktop-37.jpg` and `themes-37.jpg`, and the merge.
- Backlog: a button in `two-lists` that takes all that the search shows. By key Ctrl+A does it; with a finger one ticks each.
- Backlog: a drag from one list to the other, and in the right one, with `strokes.js` as in `move-by-hand`.
- Backlog: a search in `two-lists` that asks the server, for more than 200 things.
- Backlog: `floating-button` in a wide window. Material puts it in the rail at the side; `side-nav` has no place for it.
- Backlog, a find: `hangs()` of `ui/front-check.mjs` sees `hang.js` only in the file of the part itself. A part that gets it through another one, as `floating-button` through `menu`, must stand in `MADE_OF`, or its box has no layout in the check.
- Backlog, a find: the rules (a) to (g) of AR-18 and `.agent/profile.toml`, which the row names, stand in no file of this repo, as was found before. "The rules for each slice" in `docs/plans/ar-17/plan.md` were followed. (1 January 2027: over: a row takes its rules from the run, not from a file of this repo.)
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**Comments, and a large picture (2026-12-28, step AR-18.35):** the components `comments` and `large-picture`, drawn by the base in rcl, esc, portfolio and grv. What was decided: `docs/plans/ar-18/README.md`, under AR-18.35. Built on AR-18.34. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-35.jpg`, `desktop-35.jpg` and `themes-35.jpg`, and the merge.
- Backlog: a comment that somebody else writes while the page is open: the app can put it there, and nothing says that it came.
- Backlog: a file or a picture in a comment, with `upload` and `large-picture`.
- Backlog: a turned picture that is saved turned.
- Backlog, asked for by the planner for PDF and slides: size and place of `large-picture` in a file of their own, with nothing of a picture in it: it takes an element and its size, and gives back scale and position. Today they are in `ui/lib/large-picture.js`: `draw()` (the edges), `zoomTo()`, `move()` and `listen()` (wheel, drag, two fingers, two taps). Not done here: the turn, the map and the wipe stand in the same code, and it was built and reviewed. The tests and `docs/plans/ar-18/faults-35.mjs` hold what it does. (1 January 2027: done: `ui/lib/zoom.js`.)
- Backlog: when `field` comes into the base (AR-21.4), the field of `comments` can take its drawing from there, and `minus` and `plus` of `number-field` the two signs.
- Backlog, a find: `* { margin: 0 }` of a page takes away what a layout file of the library says in `:where()`. A step in or a least width that a component needs must stand in `draw/` too. (1 January 2027: double of the find on `p { text-transform: uppercase }`, a page whose own rules reach a component; it stays open.)
- Not seen: a real Safari and Firefox, a real phone with two fingers, a screen reader. WebKit runs the new tests in the nightly run.

**Machine mark, and old notes (2026-12-28, step AR-18.36):** the components `machine-mark` and `old-notes`, drawn by the base in rcl, esc, portfolio and grv. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.36. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-36.jpg`, `desktop-36.jpg` and `themes-36.jpg`, and the merge.
- Backlog: groups in `old-notes`, by source or by weight, and a search. No case has so many notes yet.
- Backlog: `old-notes` does not hear of a note over the page that the app takes away in code (`away()` of `several-notes`). The app calls `drop()` today.
- Backlog: a value that a person wrote over, and the way back to that of the machine. Today the app takes the mark away.
- Backlog: AR-21.3 gives boxes that tell something a dark window in grv, and the glass of the sheet in esc. The boxes of `machine-mark` and `old-notes` have the ground of the base there, for this row draws by hand in rcl alone. When Pedro likes it, their names go into the lists of the two `theme.css`.
- Backlog: `machine-mark` in a cell and in the head of a `work-table`. It was not tried there.
- Backlog, a find: in the theme portfolio at 1440 px the arrow of a row of `table-in-levels` touches the left edge of the table. (1 January 2027: double of the same find on `table-in-levels`, which stays open.)
- Backlog, a find: a toast whose `text` element is empty in the markup shows no words: `write()` of `ui/lib/core.js` changes a text that is there and makes none.
- Backlog, a find: since AR-21.3 the page `docs/plans/ar-18/levels-rules.html` has no drawing, for the base in a shadow root asks for a `[data-cell]` round the `[data-place]`. In `build-36.py` the root has `data-cell="page"`; `build-34.py` needs the same.
- Backlog, a find: "no cell moves while the looks change in one page" (`ui/tests/board.spec.ts:134`) can be red on a slow machine, on `main` too. On GitHub it had 0.0107 one time (run 52417751884, job 162145962361); the limit is 0.01. By hand, on `main` at 9915cfd1, 1 of 82 loads of the site of many files had 0.0122, with the CPU 2 to 6 times slower. What moves is the links in the head of the board and words in the first tiles, when their letters come in after the first picture. A way out: letters that stand in with the same width (`size-adjust`), or the letters of the head asked for first. The limit was not changed. (1 January 2027: open, part of row T2-4, the job `board` cut evenly.)
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**The base, the twelve that open over the page (2026-12-28, step AR-21.3):** `menu`, `popover`, `tooltip`, `split-button`, `button-group`, `help-button`, `right-click`, `small-question`, `dialog`, `side-panel`, `several-notes` and `toolbar` have one markup in rcl, esc, portfolio and grv. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-21/phone-3.jpg` and `desktop-3.jpg`, and the merge.
- Next: AR-21.4, the 13 of a form, and with them the tile of `field`.
- The public pages named under AR-21.2 are not changed yet. What they must say is true of 20 components now, and not of eight.

**armory 0.5.0 (2026-12-28, step AM-7):** the version and its changelog are here. The text of the release: `docs/plans/ds-5/release-0.5.0.md`.
- **It is built from the source commit 3c6c6203eb1b8f294484b96d4009a5f4d1ba2206, and not from `main`:** the base (AR-21) is on `main` for eight components, and goes out when it is whole. In a checkout of that commit: `python3 ui/product/build.py <clone of apcanario/armory>`, look for private things, push to its `main`.
- **Waits for Pedro:** Publish, with the tag `ui-v0.5.0`. (1 January 2027: the tag is there, read back from GitHub.)
- Backlog, a find of the review: since AR-18.30 other words in the title or the text of `message-to-close` and `app-message` end the try that runs (`tidy()` in `ui/lib/message.js`), and an app that shows progress there can send two times. The changelog names it under "Breaks"; the contracts of the two do not say it yet, for with them the made pages and the template change too.
- What came after 8ceb42af stands under "Unreleased" in `ui/product/CHANGELOG.md`. "Before the next release" in the block of AR-21.2 is about the release after 0.5.0.
- **For a release that is not from `main`:** GitHub tests a pull request as it is after its merge, so with `main` as its base it does not test the source commit. Pull request 160 began with the base `run/AM-6`, a branch that is in the history of the source commit, and got the base `main` after the checks were green.

**Table in levels, and filter rules (2026-12-28, step AR-18.34):** the components `table-in-levels` and `filter-rules`, drawn by the base in rcl, esc, portfolio and grv. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.34. The row "Search" is out of the menu of the armory site. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-34.jpg`, `desktop-34.jpg` and `themes-34.jpg`, and the merge.
- Backlog: a sort in `table-in-levels` that sorts in each branch, and ticks where a parent is partly ticked.
- Backlog: one button that opens all rows of `table-in-levels`, or closes them.
- Backlog: a way back for a rule of `filter-rules` that was taken away.
- Backlog: "between 10 and 20" is two rules, and a sentence in another order than thing, test, value has no form yet.
- Backlog: when `select` and `field` come into the base (AR-21.4), the fields of `filter-rules` can take their drawing from there.
- Backlog, a find: a sign or words with `opacity: 0` that take room count as seen for the state "failed" of a row in the front check, for the row gets higher.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**The base, the first eight (2026-12-28, step AR-21.2):** one markup and a default drawing for `state`, `tag`, `count`, `large-number`, `record-facts`, `nothing-here`, `person` and `cut-words`, in rcl, esc, portfolio and grv. How it works, and how a slice writes for it: `ui/lib/README.md`, "The base". No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-21/phone-2.jpg` and `desktop-2.jpg`, and the merge.
- **Before the next release,** the public pages must say what is new for the eight: `first-component.md` and `steps.md` say that each piece begins with `<div data-cell>`, that the theme draws only what is in one, and that `[data-cell] { --paper: ... }` changes a colour; `themes.md` and the README say that the markup must be copied again. True for the other components. Planned with AR-21.8.
- The portfolio takes the board again: `board_base.py` and `board_places.css` are new, and a look can have a `theme.css`.
- No `--old` in `take.py`, as the plan had it: the tag `ui-v0.4.0` gives the old form.
- Backlog: the other themes get the base with their values alone, in AR-21.8. (1 January 2027: done by AR-21.8.)

**The menu and the search of the armory site (2026-12-28, step AM-6):** open and close, one grid of lines, a field for the search. How it is made: `ui/docs/README.md`, "The grid". No version.
- **Waits for Pedro:** the pictures `docs/plans/am-6/phone.jpg` and `desktop.jpg`, and the merge. It is live after the next release.
- Backlog: the controls inside "Make your kit" (`ui/make/maker.css`) have their round corners of 3 px still; the frame round them has none.
- Backlog: the search counts each page that has the word anywhere, so a short word has a large number ("tab": 113), with "Tabs" first. The best six are right.
- Not seen: a real phone with its keyboard open, a real Safari and Firefox, a screen reader. WebKit runs the new tests in the nightly run.

**A box opened again before `toggle` (2026-12-28, step TK-34):** `time-field`, `date-range` and `pick-in-levels` clear what belongs to the time before as they open, and not only in `toggle`. No version.
- For a new part with a box: `toggle` comes late, and an opening and a closing before it are told as one. What the next opening must not find goes in `beforetoggle`. `early()` in `ui/tests/desk-page.ts` tests it.
- What it explains of the reds of `ui/tests/lib-time-field.spec.ts` (their lines before this step): 34, 98 and 107 are the fault of the part. 118 is not: the test measured the box before the first picture, and waits for it now.
- Files made from `ui/lib`: after a change there, `python3 template/carry.py` and the `build-*.py` of `docs/plans/ar-18/` that have the part.
- Looked at, and right as they are: `small-question` (its one button always has the focus first), `dialog` and `side-panel` (they only read `autofocus`).
- Backlog, a find: planted fault 40 of `docs/plans/ar-18/faults-18.mjs` ("the calendar does not hang at its button from right to left") plants nothing, on `main` too: the text that it looks for is no longer in `ui/lib/hang.css`. No check on GitHub runs these files. (1 January 2027: double of "seven planted faults of older steps find no text", which stays open.)
- Not seen: WebKit and Firefox. WebKit runs the new tests in the nightly run.

**A slow runner and a slow look, with a part in view (2026-12-28, step TK-32):** the eight tests "with the … in view" of `ui/tests/swap.spec.ts` measure a second time when a look is over the limit (`judgeRounds` in `swap-judge.ts`). No part and no limit changed. No version.
- **Red with "over the limit in both measures":** the look is slow; both lines of times are in the message. With "and the runner too slow to judge" the machine was beyond 1.5 times in both: run the job again.
- **By hand:** `SWAP_PLANT=800000` plants a slow look (red, proved with the thread; the seven other parts with 1200000; 250000 and 400000 come only to the limit), `SWAP_PLANT=800000 SWAP_STALL=1` a stall (the planted look is forgiven; on a busy machine another look can be red), `SWAP_RATE=10` a slow machine.
- Open: a look that is right at the limit is red in fewer runs than before, about one of four and not one of two, for it must be over two times. With several looks at the limit the loss is larger: with three, by reckoning, about 6 of 10 and not 9. The first test of the file has had the same since it looks again.
- Open: a page that is itself slow now and then looks like a stall, also when it is at another look each time. The line in the log still shows it. Here it was the machine: an empty page with no look had the same stalls.
- Open: a machine that is slow through both measures can still turn a look red. On the machine of the step it did so in 4 of 30 runs, all in minutes in which the host took much time from it. On GitHub it has not been seen yet.

**The plan of the base (2026-12-28, step AR-21):** one markup for each component, and a theme that is one folder: `docs/plans/ar-21/README.md`, with a trial to run in `proof/`. No version.
- The planner accepted it on 28 December. The build: AR-21.2 to AR-21.8, section 4.
- Right after it, before more slices: AR-22, the 74 components that the themes share.
- Not tried yet: a `draw.js` that comes with the one line of the theme, the dense size by names, ten themes from values alone, WebKit.

**Commands, and a tour (2026-12-28, step AR-18.33):** the parts `commands` and `tour`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.33. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-33.jpg` and `desktop-33.jpg`, and the merge.
- Backlog: a letter that is left out or wrong finds nothing in `commands`.
- Backlog: the library could run the keys that stand beside a command (Ctrl O). Today the app does it.
- Backlog: `commands` in a shadow root hears its key only while the focus is in that root. `several-notes` has the same with F8.
- Backlog: an app that draws the whole page again while a tour is open, and not as it hears of a step: the new box is there, but the page does not wait any more. Escape closes it.
- Backlog: a tour whose step opens a menu first, to show what is in it.
- Backlog, a find: `docs/plans/ds-4/build.py` knows no `--check`: with that word it writes `theming.html` anew, and `docs/plans/ds-2/build.py` stops at the first look that does not draw a part. No test runs the two. Not changed here.
- Not seen: a real Safari and Firefox, a real phone with its keyboard open, a Mac, a screen reader. WebKit runs the new tests in the nightly run.

**Pick in levels, and product menu (2026-12-28, step AR-18.32):** the parts `pick-in-levels` and `product-menu`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.32. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-32.jpg` and `desktop-32.jpg`, and the merge.
- Backlog: a search in all levels of `pick-in-levels`. Today a letter looks in the level that one is in.
- Backlog: many things from many branches, with a parent that is partly ticked. It belongs to the ticks in a `tree`. (1 January 2027: double of "ticks for many things in a tree", which stays open.)
- Backlog: some thousand options that are all in the page. Each step reads all of them again, and that was not measured.
- Backlog: a button "Try again" beside the words when a level did not come. Today one opens the branch again.
- Backlog: a box that hangs on a button at the edge of the window begins 8 px beside it (`EDGE` in `ui/lib/hang.js`), so the box of the products does not stand on the line of its button. All boxes that hang have it.
- Backlog, a find: the job `front` was red a second time with "side-panel, right to left: side-panel.d-beside stays at the right" (run 52316731506, job 161801042011), and green on the commit before, which had the same look and the same check. 16 runs by hand were green. The first time stands further down (run 52230941757). A guess, not proved: the check reads the place while the panel still moves. **Done in TK-35, 2026-12-29:** the window was read before it stood still.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**Button group, and time (2026-12-28, step AR-18.31):** the parts `button-group` and `time-field`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.31. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-31.jpg` and `desktop-31.jpg`, and the merge.
- Backlog: a first and a last time that belong together, as `date-range` has it for days.
- Backlog: `date-range` and `time-field` side by side, for a day and its time. The app writes the times again when the day changes; no part does it for both.
- Backlog: the busy button of `small-question`, `dialog` and `page-head` stands beside others that do not wait. `button-group` could stand in their foot.
- Backlog, a find: `date-range` takes the focus back to its day when the app changes something in it while the focus is nowhere (`ui/lib/date-range.js`, the end of `sync`). `time-field` does it only when the time with the focus went. Not changed here.
- Backlog, a find: `docs/plans/ds-2/build.py` stops with an error since parts came that not each look draws: it asks for the markup of each part in esc. It is so on `main` too, and no test runs it. (1 January 2027: double of the find near the top that `docs/plans/ds-2/build.py` and `ar-21/build-app.py` stop, which stays open.)
- Backlog, a find: with the sphere-swap in view the change to `ram` took 210 ms one time on GitHub (run 52317267347, a runner 1.29 times slower; the limit is 200). The run before had 149 ms with the same page. In that run all three measures were higher, also after the correction for a slow runner, so the correction does not take all of it out. AR-18.30 has the same find with `eightbit`. (1 January 2027: double of the line on a change of theme in `ui/product/BACKLOG.md`, which stays open.)
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**Error page, and used space (2026-12-28, step AR-18.30):** the parts `error-page` and `used-space`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.30. No version. With them "should" is done without the charts.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-30.jpg` and `desktop-30.jpg`, and the merge.
- The parts that are planned (`ui/lib/states.json`) lost `error-page`; both are "in progress" now.
- Backlog, a find: with the thread in view the change to `eightbit` took 212 ms one time on GitHub (run 52307902505, a runner 1.34 times slower; the limit is 200). The two runs before had 144 and 148 ms with the same files of `ui/`, and the runs of other branches 106 to 158. The cause is not known. (1 January 2027: double of the line on a change of theme in `ui/product/BACKLOG.md`, which stays open.)
- Backlog: an error page as one plain file that a server can send when nothing of the app loads.
- Backlog: `used-space` in a cell of a `work-table`. It was tried in a plain table.
- Backlog, a find: the protocol of Chromium gives the words of a value (`aria-valuetext`) empty for each role, so no test here proves that they are heard. A person with a screen reader must. (1 January 2027: double of the test with a screen reader in `ui/product/BACKLOG.md`, which stays open.)
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**armory 0.4.0 (2026-12-28, step AM-4):** the version and its changelog are here. The text of the release: `docs/plans/ds-5/release-0.4.0.md`.
- **After the merge:** `python3 ui/product/build.py <clone of apcanario/armory>`, look for private things, push to its `main`. Then the planner publishes the release with the tag `ui-v0.4.0`; the worker of this row does not.
- After the release: the portfolio takes it.

**An AI builds from the address (2026-12-28, step AM-2):** the sentence on each component, the steps first in `llms.txt` and `SKILL.md`, and `ready/` for an agent with no Python. How it was proved: `docs/plans/am-2/README.md`. No version.
- **Waits for Pedro:** the pictures `docs/plans/am-2/phone.jpg` and `desktop.jpg`, and the merge. He approved the words on 28 December, and all are in. It is live after the next release.
- **After the release, one time more:** a fresh agent with the public address. The proof was with the built site on this machine.
- **A new theme or component comes into the steps and into `ready/` by itself.** The heights in step 5 are measured by eye in all 15 themes, and `ui/tests/lib-docs.spec.ts` presses the page of the steps in the themes to take.
- Backlog: `ready/<theme>/look.css` has all components, 340 kB for `minimal` before gzip; `take.py` gives 22 kB for four. One sheet for each component needs a proof that the order of the rules does not count.
- Backlog: no agent took the way with `take.py`, though all but one could: the copy lines use the address that they were given. So none has a lock, and an update means to copy again. (1 January 2027: open, part of row MV-4, one command into a project.)
- Backlog: the themes to take draw ten ticks on a slider, whatever `data-ticks` says; the contract asks for a mark for each step.
- Backlog, older than this step: many components are drawn in `rcl` alone, and in this source that theme is not one to take; so an agent that needs a menu or a dialog must draw it. The public site has all themes to take. (1 January 2027: over: `take.py` brings the components in 14 themes. What the guides still say is row MV-8.)
- Backlog, a find: the test "an example that brings something into view itself still moves the page" (`ui/tests/lib-docs.spec.ts`) is red now and then on a loaded machine: 6 of 10 times on `main` (184bfdcf) and 4 of 10 on this branch, side by side in a cloud container. The panel is not in view after 5 s. The cause was not looked for. (Done: TK-51.)
- Not seen: an agent of another maker, a chat that can write no files, a real phone.

**Several notes, and grey forms (2026-12-28, step AR-18.29):** the parts `several-notes` and `grey-forms`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.29. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-29.jpg` and `desktop-29.jpg`, and the merge.
- The parts that are planned (`ui/lib/states.json`) lost `grey-forms`; both are "in progress" now. `toast` is "done": what was planned for it is `several-notes`.
- Backlog: a note that can be pressed while a dialog is open. Today it waits for the end of the dialog.
- Backlog: `grey-forms` in the rows of a `work-table`, whose wait has words of its own.
- Backlog: the list of old notes (`docs/plans/ar-17/README.md`, "List of past notes") could take what `several-notes` closes.
- Backlog, a find: the front check looks for a sign in a row of `huge-table` and in a cell of `cells-to-edit` at a place that is 24 px beside it, for the picture begins at the tile and the box at the window (`ui/front-check.mjs`, `changed(await tab.shot(area), still, box)`). `inClip(box, area)` is the way. Not changed here.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**Message to close, and app message (2026-12-28, step AR-18.28):** the parts `message-to-close` and `app-message`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.28. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-28.jpg` and `desktop-28.jpg`, and the merge.
- Backlog: the guide of `toast` still sends "no network" to `alert`; `app-message` is the better answer. Not changed here, for AR-18.29 works on the notes.
- Backlog: a strip that is heard while a dialog is open over the page.
- Backlog: how many more messages wait behind the one in the strip.
- Backlog: `side-nav` and other things that stay at the top do not know `--app-message` yet; an app writes it for them.
- Not seen: a real Safari and Firefox, a real phone, a real loss of the network, a screen reader. WebKit runs the new tests in the nightly run.

**Person, and cut words (2026-12-28, step AR-18.27):** the parts `person` and `cut-words`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.27. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-27.jpg` and `desktop-27.jpg`, and the merge.
- The parts that are planned (`ui/lib/states.json`) lost these two; both are "in progress" now.
- Backlog: who is there now, as a point at the face. It needs its word too, and no app knows it yet. (1 January 2027: dropped: the contract leaves it to the app, `library_never` in `ui/lib/parts/person.json`.)
- Backlog: a `person` in the rows of `history`, `work-table` and `list-to-select`. It was not tried there.
- Backlog: `cut-words` in a cell of a `work-table`, which has one button for all its long words.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**Move by hand, and count (2026-12-28, step AR-18.26):** the parts `move-by-hand` and `count`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.26. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-26.jpg` and `desktop-26.jpg`, and the merge.
- The parts that are planned (`ui/lib/states.json`) lost `count`; both are "in progress" now.
- Backlog: a row that goes to another list, or to another branch of a `tree`.
- Backlog: rows of a table in an order of their own. `move-by-hand` has a list, and `work-table` sorts.
- Backlog: many rows that are ticked and move together.
- Backlog: `side-nav`, `tabs` and `top-bar` with a `count` in them. Their markup has room for it, and it was not tried in the rail of `side-nav`.
- Backlog, a find: in `docs/plans/ar-18/README.md` the texts of AR-18.23 and AR-18.25 stand in each other since both came into main: what was read, decided and left out for `own-columns` stands under "large number, and history". Not changed here.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run, all but the finger.

**Huge table, and list to select (2026-12-28, step AR-18.24):** the parts `huge-table` and `list-to-select`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.24. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-24.jpg` and `desktop-24.jpg`, and the merge.
- **A text of his:** `ui/product/BACKLOG.md` said in public that a table for thousands of rows is not planned. That line is out since AM-2, with his yes.
- Backlog: a huge table with `cells-to-edit`, whose keys go through the rows that are in the page. It was not tried.
- Backlog: a screen reader that goes through the cells with its own keys comes to the end of the drawn rows. A person must try it; a switch to pages could be the way out. (1 January 2027: double of the test with a screen reader in `ui/product/BACKLOG.md`, which stays open.)
- Backlog: rows of different heights in a huge table, so that long words and `open-rows` work there.
- Backlog: a list to select with groups, and one that goes out with a form.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**The site of armory has a home and one menu (2026-12-28, step AM-1):** how it is made: `ui/docs/README.md`. No version.
- **Waits for Pedro:** the pictures `docs/plans/am-1/phone.jpg` and `desktop.jpg`, and the merge. It is live after the next release.
- **The home says "Many of them come in 15 themes":** 45 of the 111 components are drawn in rcl alone (`ui/lib/undrawn.json`). Pedro approved these words and the new short sentences on 28 December. `ui/test_docs.py` holds each letter.
- **A new guide says "component" and "theme"** (`ui/guide.md`). One that says "part" and "look" is no fault: the page changes the words, and a contract stays as it is.
- Backlog: the changelog of this repo is written for the person who builds the library, and the home of a site from the source shows its first three titles. The public site has the changelog of the product.
- Backlog: `ui/take.py` and the front check still answer with "part" and "look".
- Backlog: the menu has all components in each page, some 3 kB with gzip. A page of a standard component has 2 kB of room under its limit (88 of 90 on GitHub; a machine with an older Chromium says 82): with many more components the menu could load by itself. (1 January 2027: double of the find "a page of a component weighs 89.44 kB", which stays open.)
- Not seen: a real phone, a person with a screen reader.

**Own columns, and cells to edit (2026-12-28, step AR-18.23):** the parts `own-columns` and `cells-to-edit`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.23. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-23.jpg` and `desktop-23.jpg`, and the merge.
- **For the row "Huge table":** both parts go through all rows that are in the page. A table that draws only the rows in view must give each new cell its `data-column` and each row its `data-row`.
- Backlog: a column that is moved by a drag of its head.
- Backlog, a find: the test "desk: the ticks and the line for many, for a finger, and dense" (`ui/tests/front-check.spec.ts`) takes 26 of its 30 s in a cloud container, and as long without this step. With other tests beside it, it was red one time. (1 January 2027: open, part of row TK-67, the slow checks.)
- Backlog: copy and paste of many cells, and a way back after a save. Today the app hears `was` and can offer it. (1 January 2027: open, part of row AR-23.7, which waits for the PDF tool of hikite.)
- Backlog: a table that is sorted by a column that is away says so nowhere.
- Backlog: a tick or a date in a cell. A native date field opens its own calendar, and that was not tried in a cell.

**Large number, and history (2026-12-28, step AR-18.25):** the parts `large-number` and `history`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.25. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-25.jpg` and `desktop-25.jpg`, and the merge.
- Backlog: a small drawing of the way a number went. It belongs to the charts.
- Backlog: a history with the oldest first, whose button stands on top. What comes there pushes the page down.
- Backlog: a press with the mouse in Safari gives a button no focus, so no event takes it after "Show earlier". `grouped-list` has the same.
- Backlog, a find: `ui/tests/lib-steps.spec.ts:489` ("a pinch across") was red one time on GitHub (job "board (chromium 4/4)" of `673fe1d5`): the browser gave a scale of 2.3936002 on one page and 2.3935997 on the other, and the test asks for the very same number. No file of this step is in that test. It was not changed.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**A small question, and rows that open (2026-12-28, step AR-18.22):** the parts `small-question` and `open-rows`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.22. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-22.jpg` and `desktop-22.jpg`, and the merge.
- The parts that are planned (`ui/lib/states.json`) lost these two; both are "in progress" now.
- **For the row "Cells to edit" and the row "Rows in levels":** the first cell with `data-tick` can hold an arrow, a tick, or both, and it stays when the columns go to the side. Rows in levels are not `open-rows`: they are rows with the same columns.
- Backlog: a row that opens at the lower edge of a box that scrolls shows below that edge. The arrow turns, and the box does not move.
- Backlog: a table in an open row that has its own rows that open. The arrows of the inner one would be taken for those of the outer one.
- Backlog: many ticked rows and one small question for all of them. Today `dialog` does that, for it has room to say which.
- Backlog: a bad end when a person has closed the question meanwhile. The app must say it, as with a `toast`.
- Backlog, a find: seven planted faults of older steps find no text to change any more, for the code went on since: two of `faults-13.mjs`, two of `faults-4.mjs`, three of `faults.mjs`. A check that each planted fault still finds its text takes a second and would tell it.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**A page that stood still in a test (2026-12-28, step TK-31):** `ui/tests/swap-layout.spec.ts`, axe with the toast and the sheet open, ran out of its 90 s two times on GitHub. The cause is not known. No part changed, for it could not be made to hang. No version.
- **The numbers, with `modal()` of `ui/lib/sheet.js` and with the sheet from before AR-18.7, on pages that differ in nothing else:** the whole test 314 and 313 times in Chromium v1260 on GitHub (run 52230941757), 60 and 60 times in v1243 by hand. The toast and the press on "Open sheet" alone, 1965 and 1964 times in v1260 (run 52226312437), 377 and 378 in v1243. No hang in any. In v1243 the 60 and 60 are the test itself, and the presses are the probe; no log of them is kept.
- **What that says:** on GitHub this test was red 2 times of 570 with `modal()` and 0 times of 1107 without: all 112 jobs with a result of it in these lines, from 25 December, 22:08, to 28 December, 05:48 UTC. If the two sheets are alike, both fall on that side one time in nine, so the hint stays a hint. At that rate 314 runs with no hang come one time in three, so they do not clear `modal()` either.
- **Run 52211519713 (`rcl`) was not the opening of the sheet:** the press on "Open sheet" never reached it. After the press on the toast the page still answered: Playwright asked it two times if the button stands still, with frames, and what lies under the mouse. Then the page stopped answering, or got no more frames; the log cannot say which. `modal()` has no loop, no timer and asks for no frame.
- **Run 52208672361 (`eightbit`) is not known:** there the sheet was open and at rest, and then two frames did not come or the page stopped answering.
- **Red again on 29 December, two times.** Job 162780464104 (step TK-49, `minimal`): in the press on "Open sheet", no script and no frame, a second page of the browser had one; as in run 52211519713. The chart, which that step changed, does not draw in `minimal`. Job 162752299756 (step TK-53, `eightbit`): the script answered and no frame came. 48 runs of the test alone with six at a time did not hang.
- **A person can close the sheet when the script gets no frame at all:** Escape, the button and a tap beside it, in rcl, eightbit and esc (Chromium v1243, by hand). A browser that draws nothing shows it to nobody, and no code of the page can help there.
- **When it is red again,** look in the log for "what stands still?" (`ui/tests/stands-still.ts`). No script and no frame: a script spins, look for it in the page. The script and no frame: the browser, and if a second page has none either, all of it. It is there for a check that asks again (`expect.poll`) and is red after 5 s too. The probe that did the runs is in commit 4349c0ae (the presses alone: 94c01af3): `ui/tests/swap-probe.spec.ts`, `ui/tests/fixtures/probe-old-sheet.js` and one line of `ui/playwright.config.ts`.
- Backlog: the job `front` was red one time and not again (run 52230941757, job 161518394029): "rcl, side-panel, right to left: side-panel.d-beside stays at the right". The branch had no file of the front check or of a look, and the main under it, 61139b23, was green in its own run (job 161517810910); so were 37 other runs of that job, and 12 of 12 of that part by hand. The cause was not looked for. `around()` in `ui/front-check-page.js` waits for no picture between the turn of the page and the question. **Done in TK-35, 2026-12-29:** the window was read before it stood still. (1 January 2027: done by TK-35.)
- Not seen: the hang itself, a trace of it, WebKit, a real phone. The probe ran this one test alone, again and again; the two red ones came late in a job of 15 minutes, after some 500 other tests in the same browsers.

**A new product begins with its page about privacy (2026-12-28, step PV-12):** in the template, for a page, an app and a site. How: `template/README.md`, "From go to a green repo", point 9. The words: `template/privacy.jinja`. No version.
- **Waits for Pedro:** the pictures `docs/plans/pv-12/phone.jpg` and `desktop.jpg`, and the merge.
- **Waits for Pedro:** an app that is on the web has a host, and the host gets the address of the connection. The approved words of an app have no sentence about that; those of a site have one. The start of a product says it to the person who checks.
- **A page of plain HTML** (`kind=page`) has the words of an app, for it is installed and can be an Android app.
- Backlog: an older product gets no page by an update. Each one needs a row of its own.
- Backlog, older than this step: a new app with `look=esc` is red on its first page. The rule `clipped` finds the words of the button, the slider and the disclosure outside their tile (`/`, light and dark). The same on `main` without this step.
- Not seen: a real phone, the page inside an Android app.

**The page of a part, and how far each part is (2026-12-28, step AM-3):** one order for all pages of the site, the looks last; one state for each part. What was decided and why: `docs/plans/am-3/README.md`. No version.
- **A new part writes its state into one field: `status.state` in `<part>.guide.json`,** `progress` for a new one that not each look draws. The old words `trial` and `stable` are red now, in `ui/test_states.py` and `node ui/guide-check.mjs`. If the part stood under `coming` in `ui/lib/states.json`, take that line out: the site leaves it away by itself when the names are the same.
- **Waits for Pedro:** the pictures `docs/plans/am-3/phone.jpg` and `desktop.jpg`, and the merge.
- **When the last look draws a part,** its state goes from `progress` to `done`; `ui/test_states.py` asks for it, and is red the other way round too.
- **A slice that gives a planned part another name** than the line under `coming` takes that line out by hand, or both stand in the list. `date` and `month` are names of the plan and can become others.
- **Backlog: a test of the board that hangs now and then, cause not known.** (Looked into in TK-31, above: not made to hang, the cause still open.) `ui/tests/swap-layout.spec.ts:145` (axe, with the toast and the sheet open) ran out of its 90 s two times on GitHub: `eightbit` in run 52208672361, job 161447107530, where `drawn()` at line 160 waited for two frames that did not come; `rcl` in run 52211519713, job 161456530659, where the press on "Open sheet" at line 157 waited until the button "stands still", for which Playwright needs frames too. It takes 9 to 13 s else, so the limit is not the cause.
  - **Not the branch AM-3, on which both came:** the page that the test opens (`ui/gallery/out/switchboard.html`) was byte for byte that of `main`, the test was the same, and `main` at e1ba331b was green with the bytes of the second one.
  - **What to look at first:** of the 45 runs since 27 December, 14:00 UTC, that have this test, 31 are without the new `modal()` of `ui/lib/sheet.js` (AR-18.7) and none is red; 14 have it and two are red. That is a hint and no proof. GitHub has Chromium v1260; the runs by hand were in v1243 and never hung. Next step: keep the trace of a red run.
- **Done in TK-55: a press that makes no sound, one time.** The browser left out what is in the tile for one frame after a jump, and the press fell into it. `docs/plans/tk-55/README.md`.
- Open: the search and "Which part?" do not find a part that is only planned.
- Open: the files of a look load with the page, though the looks stand last now. To let them wait, the board (`ui/gallery/board.js`) must not ask for its typeface at the start: `content-visibility` alone was tried and saved nothing.
- Not seen: a jump to "Looks" in Safari, while the examples over it still get their height. In Chromium a test holds it.

**Tree, and two panes (2026-12-28, step AR-18.21):** the parts `tree` and `two-panes`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.21. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-21.jpg` and `desktop-21.jpg`, and the merge.
- **For the row "Rows in levels":** the keys of `tree` (`inView()`, `above()`, `shown()` in `ui/lib/tree.js`) are those of a table in levels too, but its markup is another one: `treegrid` has rows and no list in a list.
- **For the row "List to select":** a `tree` with no branch does it by key, but a screen reader hears a tree. `listbox` is the right role there.
- Backlog: ticks for many things in a tree, with a parent that is partly ticked.
- Backlog: a thing that is moved to another branch, by key and by drag. (1 January 2027: double of "a row that goes to another list, or to another branch", which stays open.)
- Backlog: a button in a line of the tree, as the three points of `work-table`. Today what one does with the chosen thing stands beside the tree.
- Backlog: thousands of lines that are open at once. An arrow takes 2 ms with 3,000 lines in Chromium on a desktop; to open a branch reads all of them again, and that was not measured, nor was a phone.
- Backlog: buttons that give the bar two or three sizes, for a person who cannot drag and has no keyboard. An app makes them with `place()` today.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**Head of a page, and form in steps (2026-12-28, step AR-18.20):** the parts `page-head` and `form-steps`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.20. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-20.jpg` and `desktop-20.jpg`, and the merge.
- **The example page of slice 12** takes `page-head` over its table and at the top of a record: the pages of the older steps still have a bare h1 and a row of buttons.
- **The rules (a) to (g) of AR-18** are named by the row and stand in no file of this repo, as was found in AR-18.15. "The rules for each slice" in `docs/plans/ar-17/plan.md` were followed.
- Backlog: a head that gets smaller and stays at the top while one scrolls. On a phone it covers what has the focus, so it asks for a rule of its own.
- Backlog: the steps down at the side of a wide form. Today they stand across, and with no room behind one button.
- Backlog: steps that come or go with an answer.
- Backlog: `top-bar.js` and `breadcrumbs.js` have their own copy of what `room.js` does. One file for the four would ask for the pages of all older steps to be tried again.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**Edit in place, and upload (2026-12-28, step AR-18.19):** the parts `edit-in-place` and `upload`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.19. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-19.jpg` and `desktop-19.jpg`, and the merge.
- **For the row "Cells to edit":** `edit-in-place` has the way in, Escape, the write that takes time and its bad end. Missing for a table: a layout with no label over the value, and the way from cell to cell. It was not tried in a cell.
- Backlog: a small picture of a file that is a picture. The library makes no node, so the row needs an empty `img` in the markup.
- Backlog: a file that failed and is picked again could take its old row.
- Backlog: a folder that is dropped is refused; its files could be taken.
- Backlog: a form that holds back while a file is on its way. The app does it today.
- Backlog: a date or a select in `edit-in-place`. Each closes its own box with Escape, and that was not tried.
- Not seen: a real Safari and Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**From, to, and a slider with two ends (2026-12-28, step AR-18.18):** the parts `date-range` and `range-slider`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.18. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-18.jpg` and `desktop-18.jpg`, and the merge.
- **What AR-18.17 (Month, Date) can take over:** `ui/lib/calendar.js` whole. `draw()` writes a month into a table with the words of the app, `goal()` gives the day that a key leads to, `atEnd()` says if there is a month before or after, and `plusDays()`, `plusMonths()`, `today()` and `within()` count. A single day is `draw()` with `from` and `to` the same. From `date-range.js`: how the box opens with the focus on a day (`autofocus` for one moment), and the keys that open it in a native field. From rcl: `.d-days` to `.d-hear` in `desk.css`. Missing for it: a mark on days that have something, days that are not free, and a month that stands in the page with no box.
- Backlog: days that are not free, as in a booking. The native fields do not know them, so it asks for an error of its own. (1 January 2027: open for `date-range`; `month` has it, `data-off`.)
- Backlog: spans that are ready ("last 30 days") in the box. An app can put a `choice` before the part.
- Backlog: two months side by side on a wide window.
- Backlog: a language whose months have another form in a date ("5 января") has one form for both here.
- Not seen: a real Safari, Firefox (a click on a date field may open its own calendar too), a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**Choice in a form, and tags in a field (2026-12-28, step AR-18.16):** `choice` sends its value, in all looks; the part `tag-field` is drawn in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.16. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-16.jpg` and `desktop-16.jpg`, and the merge.
- Backlog: "+3" for the rest of the tags. A field with twenty of them fills half a phone.
- Backlog: a `choice` that must have an answer (`required`) with its own error. `radio` has it.
- Backlog: the entries of `choice` and `multiselect` stand after those of the other fields in what a form sends, for the browser can only add at the end. The order among one name is right.
- Backlog: a `combobox` outside its form (`form="..."`) keeps the words that it had when that form is reset. `multiselect` has its repair since this step.
- Backlog: the eight lines that send one entry for each value stand in `choice.js` and in `multiselect.js`. One file for both would bring every app with a `choice` a second file.
- Not seen: a real Safari, Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**Number, and switch in a form (2026-12-28, step AR-18.15):** the parts `number-field` and `switch-field`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.15. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-15.jpg` and `desktop-15.jpg`, and the merge.
- **The rules (a) to (g) of AR-18** and a line for AR-18.15 are named by the row, and stand in no file of this repo. The two lines "Number with minus and plus" and "Switch" of `docs/plans/ar-17/README.md` and the rules in `plan.md` there were followed.
- Backlog: a unit in the line of `number-field` (€, kg). `field-extras` has one for a typed number; the two do not stand in each other yet.
- Backlog: a press on plus says nothing to a screen reader on a phone, for the focus is not in the number. (1 January 2027: double of the test with a screen reader in `ui/product/BACKLOG.md`, which stays open.)
- Backlog: `field-extras` in rcl, a find: when the input stands first in its line, as the weight does, the mark of the focus cuts through the first letter. The front check looks at the first field alone, which has its unit before it. `number-field` has its own answer in `desk.css`.
- Backlog: a form with a field of the name "elements" stops `field-extras` and `form` when it is sent or reset: they read `form.elements`. `outside()` in `entry.js` shows the way.
- Backlog: `multiselect` and other parts with buttons do not hear that a fieldset round them goes off or on. `number-field` has its own answer; one for all belongs in `core.js`, and asks for the pages of all older steps to be built again.
- Not seen: a real Safari, Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**The test of a finger in the trail reader (2026-12-28, step TK-30):** repaired in `ui/tests/lib-trail.spec.ts`; no part changed. No version.
- **For each test that strokes at the end of a box:** do not bring the box to its end by script. A script stops at a whole pixel; when the real end is up to half a pixel further, Chromium gives the next stroke to that rest and the page stays. Stop before the end and let the finger do the last part.
- **Backlog: the same in the part.** In Chromium, Back to a page that was left at its end puts it at a whole pixel, and the first stroke there does not move what is round the reader; the second does. Seen 4 times of 4 with the page of the test, whose end is 0.23 px past a whole one. `body.scrollTop = top` in `ui/lib/instruments/trail-reader.js`. (1 January 2027: double of the line on `trail-reader` in `ui/product/BACKLOG.md`, which stays open.)
- **Backlog: two tests with the same script,** `ui/tests/lib-picked-card.spec.ts:207` and `ui/tests/lib-thread.spec.ts:187`. Both were green 12 times of 12 here. They can turn red when a height in them changes, or with other letters.
- **Backlog: another test that is red now and then,** `ui/tests/lib-docs.spec.ts:295`, "an example that brings something into view itself still moves the page": the panel does not come into view in 5 s. Red on GitHub in job 161519439671. On main alone (61139b23) it was red 2 times of 40 with 4 tests at a time, and 27 of 40 with 16. The cause was not looked for: the test, or the page. (Done: TK-51.)
- Not seen: a real phone. Its screen has two or three points to a pixel, so the rest can be another.

**Right click, and a field with extras (2026-12-28, step AR-18.14):** the parts `right-click` and `field-extras`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.14. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-14.jpg` and `desktop-14.jpg` (the others stand beside them), and the merge.
- **Rows to tick (AR-18.10) and a right click:** the menu is of the one row under the mouse, also when others have a tick. A menu for all of them needs a word in the contract, and an app that asks for it.
- **The example page of slice 12** puts `right-click` round its `work-table` and writes `data-el="thing"` on each row; nothing else changes.
- Backlog: a counter of letters in a field. It has an error of its own, and a voice that must not speak at each letter, so it is a step of its own.
- Backlog: `long-press` stops the menu of the browser on a link and in a field too. `right-click` leaves it there.
- Not seen: a real Safari, Firefox, a Mac (there the menu comes while the button is still down; that was tried in Chromium on Linux, which does the same), a real phone, a screen reader. WebKit runs the new tests in the nightly run, all but the finger.

**Help button, and split button (2026-12-28, step AR-18.13):** the parts `help-button` and `split-button`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.13. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-13.jpg` and `desk-13.jpg` (two more stand beside them), and the merge.
- **A box at the end of a line** takes `data-from="end"`: it is in `hang.js`, so `popover` and `menu` hear it too. The contracts of all four name it.
- Open: a screen reader does not read the words of the help by itself. The pattern of the W3C has it so; a person with a screen reader has to say if that is enough.
- Open, a find of the review: `popover` in a dialog closes when a person clicks its words after its link or button had the focus, for the dialog takes the focus (`focusout` in `hang.js`). `help-button` has its own answer; the shared one was not changed here.
- Open: the main button of a split button does not remember the last way. No case asks for it.
- Not seen: a real Safari, Firefox, a real phone, a screen reader.

**State (2026-12-28, step AR-18.12):** the part `state`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.12. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-12.jpg` and `desktop-12.jpg` (the others stand beside them), and the merge.
- **The example page of slice 12** takes `state` in the column "State" of `work-table` and beside the title of a record. The pages of the older steps still have the word alone.
- **A column of states that sorts** needs `data-value` on its cells: the order is of the app.
- Open: a print with no grounds shows the words and no signs.
- Not seen: a real Safari, Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**A bar over a table, and the facts of a record (2026-12-27, step AR-18.11):** the parts `table-bar` and `record-facts`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.11. No version.
- **Waits for Pedro:** the pictures `docs/plans/ar-18/phone-11.jpg` and `desktop-11.jpg`, and the merge, after AR-18.7 and AR-18.10.
- **The ticked rows in the bar:** `act-on-many` can stand in `instead` of `table-bar`, with both in `pick-rows`. The app takes `hidden` away when its number is above 0. Tested with both parts, and nothing moves. As AR-18.10 has it, the line stands under the table and is always there: both ways are right.
- **The example page of the last slice** can begin from `docs/plans/ar-18/table-facts.html`. The facts there stand under the table; in the panel of AR-18.7 they have as many columns as the panel has room for.
- Backlog: filters on a phone take more lines, from the second one. A "+3" that opens the rest is not made.
- Backlog, older than this step: `python3 docs/plans/ds-2/build.py` stops, because it asks the look esc for a part that it does not draw yet. (1 January 2027: double of the find near the top that `docs/plans/ds-2/build.py` and `ar-21/build-app.py` stop, which stays open.)
- Not seen: a real Safari, Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**Rows to tick, and one line to act on many (2026-12-28, step AR-18.10):** the parts `pick-rows` and `act-on-many`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.10. No version.
- **Waits for Pedro:** the picture `docs/plans/ar-18/phone-10.jpg` (the others stand beside it), and the merge, after AR-18.7.
- **Slice 12 (the bar over the table)** stands on both: after a new filter the app says what counts, or takes the ticks away with `pick(el)`.
- **Backlog:** the line does not say how many of the ticked rows are on another page or hidden by a filter.
- **Backlog:** Escape takes all ticks away, and there is no way back in the library. An app can keep the last list from the event.
- **Backlog:** one row only, as with radios, is not built: no case asks for it yet. (1 January 2027: dropped: no case asks for it.)
- Open: a stroke with a finger over some ticks is not built. A finger has no Shift: it ticks one by one, or the whole page.
- Not seen: a real Safari, Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**Dialog, and a panel beside the page (2026-12-27, step AR-18.7):** the parts `dialog` and `side-panel`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.7. No version.
- **Waits for Pedro:** the picture `docs/plans/ar-18/phone-7.jpg` (the others stand beside it), and the merge.
- **A later box over the page** takes `modal()` of `sheet.js`: two over each other, one Escape for the one on top, the focus back.
- **The table of a later slice** opens `side-panel` with each of its rows: `partchange` has `{open, item}`, and the app writes there what is in it.
- **The next version of the plan:** line 5 of `docs/plans/ar-17/plan.md` still says that both are states of `sheet`. It was not changed.
- Open: while the focus is in the page nothing says aloud that the words in the panel changed. No case asks for it yet: a press on a row brings the focus into the panel.
- Open: in a shadow root an app writes the rule that holds the page still by itself, for `sheet` too.
- Open, older than this step: `docs/plans/ds-2/build.py` stops at the first part that a look does not draw (`breadcrumbs` in esc), so `ds-2/guides.html` is not built again.
- Not seen: a real Safari, Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**The test of two tints that was over its time (2026-12-28, step TK-29):** repaired in `ui/tests/front-check-outside.spec.ts`; no part and no check changed. No version.
- **A question about looks and not about parts** takes a few parts: `few()` and `REST` in that file. Each part of the starter itself is looked at in "the starter: each ...", in Chromium, light and dark; a short test asks that no drawing of it is left out there.
- **Backlog: other tests that grow with the parts.** The time is that of the slow run 52188081376 on GitHub, then the limit. Not repaired: (1 January 2027: open, part of row TK-67, the slow checks.)
  - `ui/tests/front-check-outside.spec.ts`, "a tint is named a tint" and "a tint that says so is no fault": 66 and 72 s of 120. Each checks all parts of a copy of the starter and reads all parts of `starter`, `minimal` and `esc`. They grow when one of these draws a new part. They say "of 21 parts" in words, so they are red when the starter draws one more. The next ones to go over the limit.
  - The same file, "an empty look is no look": 8 s of 120. It reads all parts of the starter to compare with nothing.
  - The same file, "the starter: each part, the first half" and "the second half": 72 and 51 s of 120. They must look at all parts, so more parts want more pieces: pieces of a fixed size, and not two halves.
  - `ui/tests/lib-install.spec.ts:41`, "each part alone has the styles of the gallery": 10 to 18 s of 90, for each part and instrument that the look draws.
  - `ui/tests/lib-docs.spec.ts:383`, "each page at ... px": 6 to 7 s of 90, and `:240`, "the search finds each part": 6 s of 30; and `:222`, "on the first screen of a phone", in four pieces of about 2 s. These grow with each new part of the library, also when rcl alone draws it.
  - With the parts of the switchboard, which are 12 and did not change in AR-18: `ui/tests/board.spec.ts:352`, 31 s of 120; `ui/tests/board-text.spec.ts:72` and `:86`, 9 to 15 s of 30.
  - `ui/tests/front-check.spec.ts`, "the command: a clean look, all ... parts": 21 s of 60. It grows only when the planted look `tidy` draws more; its number is written by hand.
  - The rule pack on `/gallery/compare.html` (`ui/gallery.config.ts`): 37 s of 120. It grows with the parts of the old kit, and not with `ui/lib/`.

**Nothing here, and a table for work (2026-12-27, step AR-18.9):** the parts `nothing-here` and `work-table`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.9. No version.
- **Waits for Pedro:** the picture `docs/plans/ar-18/phone-9.jpg` (the others stand beside it), and the merge.
- **More than 500 rows:** `pagination` under it, and the server sorts.
- **The next version of the plan:** line 10 of `docs/plans/ar-17/plan.md` still says that `table` grows, in all looks. It was not changed.
- Open: a sort of 500 rows is mostly the browser that lays out 10,000 cells. Rows of one height and a fixed layout save about a tenth and cost long names.
- Open: before the script runs the menu of a row does not open.
- Not seen: a real Safari, Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**Many tabs, and the pages of a list (2026-12-27, step AR-18.6):** the parts `many-tabs` and `pagination`, in rcl alone. What was read and decided: `docs/plans/ar-18/README.md`, under AR-18.6. No version.
- **Waits for Pedro:** the picture `docs/plans/ar-18/phone-6.jpg` (the others stand beside it), and the merge.
- **The table of a later slice** takes `pagination` under it as it is: `partchange` has `{at}` and `{at, size}`, and the app writes `data-count` and the words in the output.
- **The next version of the plan:** line 9 of `docs/plans/ar-17/plan.md` still says that the tabs which do not fit are in `tabs`. It was not changed.
- Open, older than this step: in `toolbar` the button "More" with its menu open loses its words while the mouse is on it (rcl, `.d-tool:hover` wins over `.d-more[aria-expanded="true"]`). In `many-tabs` it is repaired.
- Open: an arrow shows a panel at once. An app whose panels load slowly loads each one on the way.
- Open: the words of the browser for a wrong page number have its own look.
- Not seen: a real Safari, Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**The change of look on a slow runner (2026-12-27, step TK-27):** the tests "CPU 6x" of `ui/tests/swap.spec.ts` judge a runner beyond 1.5 times too, with a correction of 1.5 (`correction` in `swap-judge.ts`). No part and no limit changed. No version.
- (With a part in view the words are others since TK-32, above.) **Red with "over the limit, and the runner too slow to judge":** run the job again. Red with "over the limit" alone, or "slow at the second look too" with a runner under 1.5: the look is slow.
- **By hand, on any machine:** `SWAP_RATE=10` makes the runner slower, `SWAP_PLANT=250000` makes one look (rlx) slower. Both serve the tests with a part in view too now.
- Open: a runner can still be too slow. With the slowest times of 27 December the thread is red from about 1.7 times and the sphere from about 1.8; the slowest runner seen in 76 runs was 1.65 (about 86 ms of fixed work). The row spoke of 89 to 92 ms, 1.71 to 1.77 times: that is in no log of these runs, so it is not known where it was measured. At 1.77 the slowest sphere of that day comes to 198 ms and the slowest thread to 204, so a red is still possible there.
- Backlog: the fixed work has steps. It ends with a frame, so it holds a wait for the screen (at CPU 6x here 11 of 52 ms), and on GitHub it comes out near 36, 52, 69 or 85 ms, one frame of 60 Hz apart. A runner that is a little slower can count as a third slower. To measure the work without the wait needs a new `NORMAL`, from runs on GitHub.
- Backlog: `swap.spec.ts:318` (reduced motion: no slide, no spring, no fade of the palette) ran into its 90 s in pull request 118 at e669279. Not a slow machine: the test wanted to press the tab "Facts", which `many-tabs` had put away for want of room, and the log says 175 times "element is not visible". It is on that branch alone; its next commit, d1692f4, passes over such a tab. To do: nothing when 118 is merged. A new part that puts something away in its tile on the board brings the same red again. (1 January 2027: over: 118 is merged.)

**Letters of rcl that one can read (2026-12-27, step AR-20):** no text under 14 px, none lighter than 400 under 18 px. No version.
- **Waits for Pedro:** the picture `docs/plans/ar-20/phone.jpg` (`wide.jpg` is the desktop), and then the merge.
- **A new part of rcl** takes `--t-mono`, `--t-text`, `--t-row` or `--t-read`, with `--w-text`, and no size of its own. The text of `card` and `tabs`, a hint and some titles still say 14 to 17 px themselves: `ui/tests/board-rcl.spec.ts` is red under 14 px.
- **An app that took rcl by copy** keeps the old letters until it takes the files again, and its own rules may need room.
- Open: the grey of the quiet words (`--mut`) is as before, 4.58:1 by day. Only size and weight were asked for.
- Open: the older pictures of rcl (`docs/plans/ar-18/`, `docs/plans/s15/`) show the letters of before.
- Not seen: a real Safari, Firefox, a real phone.

**The test of the menu at the side that was red now and then (2026-12-27, step TK-28):** repaired in `ui/tests/lib-side-nav.spec.ts`; no part changed. No version.
- **For each test that reads where a box stands:** a native popover is open before `hang.js` has given it its place, so `toBeVisible()` is not enough. `await drawn(page)` first.
- **For each test that asks where the focus is after a popover opens:** the event `toggle` comes in a later task, also after a frame or two. Wait for the event, as `opens()` does in that file.
- **Red with `ui/late.config.ts`, and right all the same:** "in the rail the first picture of the box of a group". That config holds back the frame of the script and not the picture.
- Backlog: an app that opens such a box in a frame of its own (`requestAnimationFrame(() => head.click())`) has one first picture with the box at the edge of the window, for the place comes a frame later. Seen in Chromium. The place would have to be found in the same frame (`ui/lib/hang.js`, `beforetoggle`).
- Backlog: `ui/tests/lib-hang.spec.ts:257`, "a menu from a button in a box, that does not stand in that box", is red with `ui/late.config.ts`, 4 times of 4: one Escape closes both boxes. The cause was not looked for: the test, or a person who is faster than the frame.
- Not seen: WebKit. The nightly run is the first to ask there for the first picture; red there means that the part, and not the test, wants a look.

**The menu at the side, and breadcrumbs (2026-12-27, step AR-18.5):** the parts `side-nav` and `breadcrumbs`, in rcl alone. What was read and decided: the end of `docs/plans/ar-18/README.md`. No version.
- **Waits for Pedro:** the picture `docs/plans/ar-18/phone-5.jpg` (the others stand beside it), and the merge.
- **The frame of an app** is `top-bar`, `side-nav` and `breadcrumbs` together: `docs/plans/ar-18/side-crumbs.html`. The button of the menu stands in the bar, before the name.
- **The next version of the plan:** line 8 of `docs/plans/ar-17/plan.md` still says that the menu is `drawer` with a third state. It was not changed.
- Open: over the page the menu does not hold the page still; it can scroll behind it.
- Open: a finger sees no words in the rail. An app for a tablet begins in full, or has pictures that people know.
- Open, for all of rcl: with the forced colours of Windows a red point and a soft ground are not drawn, so the current page has no mark for the eye. Only `progress` and `waiting` look at `forced-colors`.
- Open: the steps in the middle fold in one go. A step that is cut can be read whole in the heading of the page alone.
- The front check looks at the button of the folded steps in the dense size too, since AR-20: with the larger letters it is there.
- Not seen: a real Safari, Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**Progress bar, and waiting (2026-12-27, step AR-18.8):** the parts `progress` and `waiting`, in rcl alone. What was read and decided: the end of `docs/plans/ar-18/README.md`. No version.
- **Waits for Pedro:** the picture `docs/plans/ar-18/phone-8.jpg` (the others stand beside it), and the merge.
- **A later slice that loads something** (a table, a list) takes `waiting` with `data-area` and `data-region`, and has no words of its own for it. The part stands beside what loads and not in it.
- **The words for "nothing here, and what to do",** the third part of slice 2 of the plan, are not built: they were not in this row.
- **Forced colours:** the bar and the sign are drawn in the colours of the system. Open, older than this step: no other part of rcl was looked at in them.
- Open: nothing says after a long time that it still waits.
- Open: a wait that begins and ends in one task of the script is not seen, so it is not said.
- Not seen: a real Safari, Firefox (its bar has rules of its own in the look, and no test), a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**Pick many, and the bar at the top (2026-12-27, step AR-18.4):** the parts `multiselect` and `top-bar`, in rcl alone. What was read and decided: the end of `docs/plans/ar-18/README.md`. No version.
- **Waits for Pedro:** the picture `docs/plans/ar-18/phone-4.jpg` (the others stand beside it), and the merge.
- **A part with a field and a list** takes `pick-list.js`; its values are the lines of the hidden field.
- Open, for `combobox` too: with `data-controlled` it still writes `setCustomValidity()` while a person types, and its contract says that the app writes the rule. `multiselect` does not.
- Open: to take one of many picked ones away a person looks for it in the list. A view of the picked ones alone would help; no case asks for it yet.
- Open: the bar asks for its room when its own width changes, or that of something in it, and not when an app moves it into another place of the same width.
- Not seen: a real Safari, Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**Tag, and search and pick (2026-12-27, step AR-18.3):** the parts `tag` and `combobox`, in rcl alone. What was read and decided: the end of `docs/plans/ar-18/README.md`. No version.
- **Waits for Pedro:** the picture `docs/plans/ar-18/phone-3.jpg` (the others stand beside it), and the merge.
- Tags in the field are not built. Pick many is (AR-18.4).
- **A part that asks a slow app** can do it as `combobox` does: `{text, signal}` in `partchange`, and `aria-busy` on the list, which the app takes away.
- **A test with a real screen reader** is asked for by the plan for this part, more than for any other. Nobody has done one.
- Open: how many answers are left is not said by the library: it writes no word, and a number alone says nothing.
- Open: on a phone the keyboard can lie over the lower end of the list. No real phone was tried.
- Open, older than this step: the first plan (`docs/plans/2026-12-22-ui-library.md`, part 1) says that a combobox is taken from Zag and not written. The plan of AR-17 decided otherwise; the old line was not changed.
- Not seen: a real Safari, Firefox, a real phone, a screen reader. WebKit runs the new tests in the nightly run.

**Toolbar and long form (2026-12-27, step AR-18.2):** the parts `toolbar` and `form`, in rcl alone. What was read and decided: the end of `docs/plans/ar-18/README.md`. No version.
- **Waits for Pedro:** the picture `docs/plans/ar-18/phone-2.jpg` (the others stand beside it), and the merge.
- **A later slice that needs a bar** (over a table, for the rows that are selected) takes `toolbar`: each tool two times, with one value. A search field stands beside the row and not in it.
- **A part whose drawing is higher in one of its states** (the form with its list of errors) has that height in `OPEN_HIGH` of `ui/front-check.mjs`, and a step of its own in `look()`.
- **The scripts of the documentation:** the page of words has no part of a desktop app in its script now (22 kB, limit 30). Since AR-18.3 no script of the site has one.
- Open: a set of radios or boxes has no error beside it, only its line in the list.
- Open: a line that is repaired is struck out for the eye; a screen reader hears it as before until the form is sent again.
- Open: for the time of one frame after a change of width a tool can stand out of the row.
- Not seen: a real Safari, Firefox, a real phone, a screen reader.

**Five small faults (2026-12-27, step AR-19):** `docs/plans/ar-19/README.md`. No version.
- **The portfolio** takes a new pin, sets `--sx-margin` to its own margin on the page around the token sheet, and the look rcl then leads to the case `rcl`.
- Open, older than this step: `docs/plans/ds-2/build.py` stops with "No such file: ui/fronts/esc/markup/menu.html" since AR-18.1, so `docs/plans/ds-2/guides.html` cannot be made anew. (1 January 2027: double of the find near the top that `docs/plans/ds-2/build.py` and `ar-21/build-app.py` stop, which stays open.)

**The base of the parts of a desktop app (2026-12-27, step AR-18.1):** dense size, "not drawn yet", `popover`, `tooltip`, `menu`. How it works, what was read and what is open: `docs/plans/ar-18/README.md`. No version.
- **Waits for Pedro:** the picture `docs/plans/ar-18/phone.jpg` (rcl; the others stand beside it), the merge, and the new words for "Not planned" in that README.
- **A later slice that opens a box** (combobox, date, split button) takes `hang.js` and has nothing of its own to place: `listens(name)` for its events, `show(box, at)` for a box that code opens.
- **A new part of a slice:** its tile in `"desk"` of `ui/gallery/board.json` (a test of the board that asks for `[data-el="item"]` names the tile too: a menu has items), its drawing in `desk.css`, its height in `BESIDE` of `ui/front-check.mjs`, and a line in `BEGAN` of `ui/test_undrawn.py` with the looks that lack it.
- **A menu on the right button** is not built. `openMenu(menu, point)` is tested at a point in each corner.
- Open, not proved: the last two repairs after the review (a list in a box keeps its scroll; a hand on a text field shows no tooltip) have tests and planted faults, and no second look by the reviewer. What an open box costs in each frame (it reads one rectangle) was not measured.
- Open: with the CSS property `zoom` on a page a box stands beside its place. A second box from a button in the first one, that does not stand in it, was tried in a new Chromium only.
- Open: the starter does not draw `bands`, `breath-ring` and `halo`, and never did. The front check names it now in a note.
- **Backlog, older than this row: in WebKit the picked card can move the page.** A `focus()` with no `preventScroll` makes WebKit scroll a little later to what then has the focus. When `card.show()` comes before that, the page goes to the card, though the card asks for no scroll. Measured in WebKitGTK 2.52.6 with `docs/plans/ar-18/late-scroll.mjs`, `button.focus(); show()` in one task: the page moved 20 of 20 times on `main` (e99ced46) and 20 of 20 here, in the document and in a shadow root; with `preventScroll` on the button, with 300 ms between, or with a resize before: 0 of 20. It made `lib-picked-card.spec.ts:36` red one time in the WebKit of GitHub (run 52099474224, 300 px and not 0). To do: the test waits for a frame after its `focus()`, and a decision if the card puts the scroll back for an app that does both at once.
- Not seen: a real Safari, Firefox, a real phone, a screen reader. WebKit runs `lib-hang` in the nightly run: 52 of 52 green on this branch (run 52099474224 on 606065d2, which was red for the picked card and for the test of the facets that is repaired now).

**The nightly template (2026-12-27, step GR-17):** the job `parts` of `workflows/full-nightly.yml` checks out the whole history. No release, no tag.
- Open: each repo with a copy takes it again or gives its reason in `[on_purpose]` `nightly`; until then `drift.py` names it. Run in the repo `python3 <clone of the toolkit, main>/template/tasks.py nightly`: the one in `node_modules` writes the template of the pinned version, which can be the old one.
- Not proved here: a real nightly run with the line. The first one will be in groovebox, when it has the new copy.

**What a desktop B2B app needs (2026-12-27, step AR-17):** `docs/plans/ar-17/`: `README.md` (the table), `plan.md` (the slices of the next row), `short-list.md` (for Pedro). Documents only.
- Decided on 27 December: all 84 parts, rcl first, and the parts of this plan may come in with no app. They stay `trial`.
- What the table marks "(from memory)" is read at `www.w3.org` before the code that needs it. Done for menu, tooltip and the least size of a target (AR-18.1).

**Make your kit (2026-12-25, step LOOK-GEN):** `ui/make/`, how it works: `ui/make/README.md`. No release, no tag.
- It is a page of the documentation (`ui/docs/build.py`) and goes with it into armory. To touch without a server: `docs/plans/look-gen/make-your-kit.html`, one file. After a change: `python3 ui/make/build.py --to docs/plans/look-gen/make-your-kit.html`.
- Open, for Pedro: all words on the page, in the zip's README and in its DESIGN.md are proposals.
- What a drawing cannot carry, or is not good on it: `LOOKS` in `ui/make/kit.js` (`no`). There is no control for it.
- Open, in `take.py`: with a part of `extra.css` and `dial` in one call, `.box` of the starter breaks the number. The page keeps them apart (`PLAIN` in `build.py`).
- Open: a kit has the 42 parts that the starter draws. The other instruments of the looks (sphere, thread, cards and more) need data of an app to show anything.
- The switchboard: a far tile waits 300 ms for its look (`late` in `ui/gallery/board.js`). A test that reads a far tile calls `allDressed()` of `ui/tests/drawn.ts` first.
- Not seen: Firefox, a real phone, a screen reader, a download from a page in a frame.

**The library as a product, armory (2026-12-25, step DS-5):** `ui/product/`; how to publish and what was checked: `docs/plans/ds-5/README.md`. No tag, no release.
- Works: the build (3 s), its test, the install from the README in two looks, light and dark (`python3 docs/plans/ds-5/prove.py <new folder>`).

**The groups of the parts (2026-12-25, step DS-GROUPS):** `docs/plans/ds-groups/README.md`. No release, no tag.
- **The portfolio** takes the board and the documentation again. Its page calls `grid()`, `form()` and `instruments()`: with `groups()` in their place it has the sections. The old calls still work and show the old order.
- Faults that a stranger found and that stay open: “Copy a whole page” copies the first example with no look (`ui/product/BACKLOG.md`).
- Pedro looks at `before-after.jpg`: are the names of the groups the right ones, and may the first screen of the board have fewer parts?
- An app that takes a part again gets a contract with `group`. An app that reads `"group": "form"` reads `"tile"` now; none is known.
- 19 of the 66 parts are not on the board; as before, the documentation has them.
- Not seen: a real Safari, and Firefox. When WebKit says "ResizeObserver loop", `board-instruments.spec.ts` names the parts that got a new size just before.
- An app with `sphere-swap` takes it again: with a new size its balls get their places one frame later.
- Older than this step: "an example that brings something into view itself" (`lib-docs.spec.ts`) was red in 1 of 3 runs on the commit before it. (Done: TK-51.)

**The library as a product, armory (2026-12-25, step DS-5):** `ui/product/`; how to publish and what was checked: `docs/plans/ds-5/README.md`. `ui-v0.1.0` is out, 0.2.0 with all 15 looks has its date and text (`docs/plans/ds-5/release-0.2.0.md`); its tag comes after the merge.
- **After a change of wado, rcl or grv:** the build of armory stops when a place that `ui/product/looks.json` names is another one.
- Works: the build (4 s), its test, the install from the README in two looks, light and dark (`python3 docs/plans/ds-5/prove.py <new folder>`).
- **A new part, look or typeface:** name it in `ui/product/CHANGELOG.md` under "Unreleased", and a typeface in `ui/product/NOTICE.md`, or `ui/test_product.py` or the build is red.
- **A new page or address in `ui/docs`:** the build changes addresses of this repo into those of armory (`readdressed()`), and the test finds one that goes nowhere.
- Open, for Pedro: all texts in `ui/product/` are proposals. Each tag needs his word. So do the issue forms and the release workflow (`docs/plans/ds-5/github/`).
- Open: `ui/lib/core.js` says "toolkit parts" in an error that a stranger can see.
- Open: the files of Eightbit and Beam carry `fsType 4`, which says less than their licence. (1 January 2027: double of the line on the typeface files in `ui/product/BACKLOG.md`, which stays open.)
- Not seen: the release workflow, Windows, Firefox, WebKit, a real phone.

**Each look as a DESIGN.md (2026-12-25, step DESIGN-MD):** `design/md/`; how it was made and measured: `docs/plans/design-md/README.md`. No release, no tag.
- **After a change of a token, of the first comment of a `components.css`, of a guide or of `design/contract.json`:** `python3 design/md/make.py`, and commit what it writes.
- Open, for Pedro: the short sentences in `NEW` at the top of `design/md/make.py` are placeholders and not his texts.
- Open: no link leads to the files yet, not from the documentation and not from the board. A stranger finds them only in the repo. (1 January 2027: done: the page of the themes links each DESIGN.md, `drawn_in()` in `ui/docs/build.py`.)
- Open: Voice & Content Strategy is the same in all 15, for it comes from the guides. No look has a voice of its own written down.
- Open: tooltip and chips, which the format names among its usual parts, are no parts of the library. A later row. (1 January 2027: done: `tooltip` and `tag`.)
- The format is alpha. Before a new version of the linter: `node design/md/lint.mjs design/md/*/DESIGN.md`, and read `npx design.md spec` again.
- Not tried: an agent that builds a page from one of the files.

**The ninth train (2026-12-25, step TRAIN-9):** what learning and the shop wrote down for the library; the changelog has the list. No release, no tag.
- **learning** takes its parts again: `take.py --into kit/lib`, `data-top` on the reader in `initSteps`, and the listener after `parts.mount()` and the `checkVisibility()` of `kit/shell.js` go. Tried on a copy: the parts come, `kit/library.py` bundles them, `npm run parts` 50 of 50. Its `npm run front` was not run.
- **shomen-sports** takes its parts again: `take.py --into lib`, then `tools/inline-assets.py`. Tried on a copy: `parts-test.py` and `motion-test.py` are green, the page has 156.9 kB of gzip and had 158.6. Drawer, contents and disclosure can come after that; none was tried in its page.
- **ram, and each app that imports `noThrow` from `core.js` itself:** `take.py strokes`, and the import is from `strokes.js`. Without it the page stops with an error at the load. Which apps do that was not looked at: their repos were not open here.
- rdr has its own `radar.js` and `bloom.js`: here one import line of each is another one (`ui/test_radar.py`).
- **The portfolio** takes the board and the documentation again. An app with `contents` takes it again.
- Pedro looks at `docs/plans/lib-keys/minimal-sheet.jpg`: is half of the tile of sheet and toast too empty in minimal?
- The parts of a form and the other parts beside the board have no live part in the documentation yet: a line in `SHEETS` (`ui/docs/build.py`) for each, when its styles are in one file of the look.
- A phone with Safari: do two fingers that go up slowly on a place with `touch-action: pan-y` still scroll the page?
- Open: `find-all.js`, `finder.js`, `picture-dictionary.js` and `facets.js` call `checkVisibility()` too, so in Safari before 17.4 they stop with an error. `isSeen()` is there for them; finder asks for more than it says.
- Open: a drawer in a shadow root over tiles in the document: with the focus outside the drawer Escape closes the tile, and not the drawer. Read in the code, not tried. (1 January 2027: double of the line on a drawer in a shadow root in `ui/product/BACKLOG.md`, which stays open.)
- Open: an open drawer with `data-behind` that is taken out of the page leaves that page `inert`. The app calls `shut()` first; the guide says it. (1 January 2027: double of the line on a drawer with `data-behind` in `ui/product/BACKLOG.md`, which stays open.)
- Not known: if a touch screen reader (VoiceOver, TalkBack) counts as a finger for "Whole text". Then its focus is lost there as it was in learning.

**The eighth train (2026-12-25, step TRAIN-8):** the class of weak waits, LIB-KEYS and TOOLS-1 on `main` with TRAIN-7; the entries are below. No release, no tag.
- **A test that looks or touches after a change waits with `drawnAfter()`**, not with `waitForTimeout()`. In the middle of a motion, in a stroke and in a hold the time itself is right.
- After new tests: `cd ui && npx playwright test -c late.config.ts <file> --project chromium`. Red with late frames and right all the same, for they ask for a speed or a time: the ball that turns, runs on and stands, the swap of 1.8 s, how often the meter is written.
- **Which app takes what, after the merge:** the two entries below.
- Planted faults that have lost their place in the code, on `main` since the looks were drawn anew: 9, 14 and 17 of `docs/plans/i4/faults.mjs`. 10 has a new place. The script says it, and nobody had run it.

**Five quiet faults of the library (step LIB-KEYS):** `docs/plans/lib-keys/README.md`. No release, no tag.
- An app that has `edit-list`, `slider`, `checkbox`, `search`, `dial`, `touch-pad`, `meter`, `glossary` or `picture-dictionary` takes them again, with `core.js`.
- The guides of slider, dial and meter are corrected in TRAIN-8, facts only.
- The page of a standard part: 89.12 kB of 89.5.
- Not seen: Safari, Firefox, a Mac, a real phone, a screen reader. Read the run of `webkit-nightly.yml`.

**Four faults of engines and tools (2026-12-25, step TOOLS-1):** `docs/plans/tools-1/README.md`. No release, no tag.
- An app that has `wake-lock` takes it again; a repo that has `scripts/release/release.py` takes that again.
- Open: a state of a capture that never ends is not stopped. Playwright limits a click, not an `evaluate`.
- Open: a repair of the states file makes the whole capture new, also the states that were good: the tool cannot see which of them the change touches.
- Open: `ui/front-check.mjs` has the fault of the window size too; it belongs to another branch.
- Not seen: a real browser whose lock has no `released`, and a browser that gives no answer to a size. Both are acted in the tests.

**The seventh train (2026-12-25, step TRAIN-7):** NOTE-TAP, LIB-SHOP, LIB-LEARN and FIX-E on TRAIN-6; the entries are below. No release, no tag.
- **Open, Pedro looks at the pictures and the texts of three rows.** They went in as proposals: he said on 25 December 2026 that he comes back to them, and he may change them.
  - [ ] LIB-SHOP, tiles and gallery: `docs/plans/lib-shop/contact.jpg`, `sheets.jpg`; to play, `shop.html`.
  - [ ] LIB-LEARN, the eight reading parts: `docs/plans/lib-learn/sheet.jpg`; to play, `reading.html`. Which look is the weakest, and is the mark of the place clear in each?
  - [ ] FIX-E, the sizes in 11 looks: `docs/plans/fix-e/`, `minimal.jpg` and `rcl.jpg` first, for these two gave up most.
- **Which app takes what, after the merge:** ram `core.js`; shomen-sports `choice sheet tiles gallery`; learning the reading parts (`docs/plans/lib-learn/site.md`); the portfolio the board and the documentation. An app gets the sizes of FIX-E only when it takes its look again.
- **The first Safari run (51775193945, a04d86ee) had three red tests in two of six jobs, all one fault:** the field of minimal, repaired in its `components.css`. `lib-shop` and `lib-learn` were green in it. A pull request runs no WebKit: read the run of `webkit-nightly.yml` on the last commit of the branch. The size of each tile can be measured before it, in WebKitGTK (`docs/plans/ds-4/webkitgtk.mjs`).
- The page of a standard part has 88.95 kB of 89.5. Each new part costs about 30 bytes there, for its name is in the list of parts on each page.
- learning, when it takes `continue`: does its own code write the last page only at `hashchange`? Then who leaves at once loses it. The new lines are in `ui/lib/parts/continue.course.html`.
- **The second Safari run (51778038567, 906d0066) had two red tests by chance, older than this train.** A tile with `content-visibility` has its size before its first picture, and until then no finger reaches what is in it: a tap at once was lost in 4 of 415 loads in WebKitGTK, on `main` and here; with a wait for the surface under the finger in 0 of 300. And on a busy machine the first frame of the group "Form" came up to 283 ms late, while the test looked after 400 ms. A test that touches or looks waits for the picture.
- **The change of look at CPU 6x:** green in the job `ui` on GitHub (a04d86ee). On the worker machine "a swap of the 12 parts" was red in 6 of 6 runs, and in 4 of 5 on `main`, with random stalls: do not judge it on such a machine.
- **Red on one machine, on `main` too:** `ui/tests/board-rstr.spec.ts`, "the same seed gives the same pixels", 4 of 4 runs alone on `main` at `748f7b59` and 4 of 4 here, with Chromium 159.0.8154.112. Measured: 4 pixels at a round corner of the buttons of the form differ by 1 of 255. The prints are the same. The test is as it was. LIB-SHOP saw it too.

**The right size of the controls (2026-12-24, step FIX-E):** row E of `docs/plans/ds-0/review.html`; one picture for each look, the numbers and the two reviews: `docs/plans/fix-e/README.md`.
- **The rows of a switch** are a third of the tile high in portfolio, rdr, academy and rlx, not 48 px: the mark is small, and the row is even. If Pedro wants 48 px, the tile needs something for the rest.
- An app does not get the new sizes by itself: portfolio, rcl, rdr, grv, ram, esc, wado, rlx and academy keep their own page. The board of the portfolio is taken again.
- The markup of grv and academy is the source now, not their old scripts (`docs/plans/s7b/grv.py`, `docs/plans/s8/academy.py`); the ones of rlx, rcl and eightbit are in step.
- In wado a pill whose word is two times as long still runs over the next one (`ui/front-known.json`).
- **The speed with the sphere in view** is at its limit of 200 ms at CPU 6x: on one quiet cloud machine 224 ms (rdr), and `main` is over it in some runs too. No limit is raised. A row for it: less work with the sphere in view.
- **The large controls of fantasy, tube and scifi stay as they are:** the three arches of fantasy (52 x 114), the three plates of tube (53 x 106), Save of scifi, which is its whole ring (152 x 152). The list: "The four looks that came with TRAIN-4" in the page of the row.
- After a change of a look: `python3 template/carry.py`, or the test of `template/` is red.
- Not seen: a real phone, Safari, a screen reader.

**The reading parts of learning (2026-12-25, step LIB-LEARN):** drawer, reader, contents, continue, wide, copy, theme, questions: `ui/lib/README.md`, "The reading parts". No release, no tag.
- Picture `docs/plans/lib-learn/sheet.jpg`: eight new parts in 15 looks, light and dark. To play on a phone: `docs/plans/lib-learn/reading.html`.
- Then learning takes them with the lock: `docs/plans/lib-learn/site.md` has the commands and what was tried on a copy.
- `status.since` of the eight guides is the commit of the branch in which they came. After a squash it names no commit of `main`: write the new one.
- A new look needs `reader.css` and eight markups, or none of them. The layout of the parts is in `ui/lib/*.css`; the first lines of each `reader.css` are the same in all looks (the signs, the rows, the place of a word), 16 times.
- They are not on the switchboard and not live on the documentation site: each has its page there with its guide and examples.
- `ui/test_docs.py` and `ui/front-check.mjs` take a little longer with eight parts more. If the CI job `ui` gets near its 20 minutes, look at the parts beside the board in one mode.
- **Not run: the tests in the WebKit of Playwright** (its host is closed on the worker machines). A pull request runs no WebKit since GATE-5: start `WebKit nightly` by hand on the branch before the merge, or read it the morning after.
- Open, from WebKitGTK 2.52 (`docs/plans/ds-4/webkitgtk.mjs`), rstr by day: `contents` said "front.js moves with prefers-reduced-motion" in two of three runs over all eight parts and in none of three runs alone (perhaps the scroll bar of the pane, which fades; not proven). Older than this row and not touched: words of `row` that nobody sees, and `table` from right to left.
- `ui/front-check.mjs` over all looks took 13 minutes on 4 cores with these parts.
- Not seen: a real phone, Safari, Firefox, a screen reader in use.

**Tiles and gallery, the two parts of a shop (2026-12-25, step LIB-SHOP):** `ui/lib/README.md`, "The parts beside the switchboard"; page `docs/plans/lib-shop/shop.html`. No release, no tag.
- Pictures: `docs/plans/lib-shop/contact.jpg` (both parts, all looks, day and night) and `sheets.jpg` (all pictures of a thing).
- To change a drawing: the block "tiles: equal squares" in `extra.css` of the look, then `python3 docs/plans/lib-shop/build.py`, the builds of lib-em, ds-2 and s15, the board, `python3 template/carry.py`, and the front check with `--part tiles,gallery`.
- After the merge shomen-sports takes them: `python3 <toolkit>/ui/take.py choice sheet tiles gallery --into lib`, then its folder `docs/plans/sport-1/lib/` and `OWN` in `tools/inline-assets.py` can go. `take.py` was tried in an empty folder, not on a copy of the site. What is another there: `data-changing` of the gallery stays until the file is there (before: 0.6 s at most), and Escape says `preventDefault()`.
- `core.js` does not look at a part again when `aria-expanded` changes: an app that writes the open tile calls `sync(el)`. One word in `STATE` would end it; `core.js` was in the hands of another step.
- The front check does not open the sheet of a gallery: its squares and targets are held by `ui/tests/lib-shop.spec.ts`, and the contrast in it by axe.
- They are not on the switchboard, as the other parts beside it.
- On a phone, three tiles in a row leave about 80 px for a name: a word of more than ten letters breaks in the looks with a wide face.
- The repairs after the review (15 findings) were tested, and no second reviewer saw them. It named fantasy, rlx and rcl as the weakest looks; they were drawn again.
- WebKit: the page ran in WebKitGTK 2.52 with real taps and keys, in 15 looks (`docs/plans/lib-shop/webkitgtk.mjs`). The WebKit of Playwright has not seen `lib-shop.spec.ts`: read `board (webkit)` first.
- **Red by chance, not from this step:** `ui/tests/board-rstr.spec.ts`, "the same seed gives the same pixels": run alone in Chromium on one machine, 2 of 3 runs on `main` at `18bdd58` and 1 of 3 here. What was measured later: the entry of TRAIN-7.
- Not seen: a real phone, Safari, Firefox, a screen reader in use (the names, roles and states are tested).

**Two fingers to the side (2026-12-25, step NOTE-TAP):** `noThrow(..., true)` in `ui/lib/core.js`, on TRAIN-6. No release, no tag.
- ram, or any app with a place of its own with `touch-action: pan-y`, takes `core.js` again. When people should zoom there, write `pan-y pinch-zoom`: then two fingers are of the browser, and to the side they take no tap.
- **Left as it is:** two fingers up or down on a place with `pan-y` alone, and a scroll of the page that ends while it moves, take the next tap. The first scrolls nothing in Chromium; if Safari scrolls there is not known, so the library holds at the most its first px, when that goes to the side.
- **Still open, rare:** one finger on a place with `pinch-zoom` and the other on one without still take a tap. And an app that writes `touch-action: pan-y` on an inline element or a table row, where the browser does not read it, loses the zoom there.
- `node docs/plans/note-tap/equal.mjs` plays the same random touches to the old and the new file: after a change of `noThrow()` run it again with the commit from before it.
- `core.js` counts three times in the page of a standard part, so one line in it costs three.
- Not seen: a real phone, Safari, Firefox.

**The check of a pull request has 5 minutes (`v0.31.0`, 2026-12-25, step GATE-5):** `docs/plans/gate-5/README.md` (the plan, the roll-out, what waits for Pedro), `apps.md` (for the session that repairs an app), `guard/README.md`, "Times".
- Above 5 minutes the check stays green and names the fault: Pedro's yes to it came by way of the conductor. **Waits for Pedro:** the roll-out, repo by repo.
- **The toolkit's own check takes 10 to 11 minutes now, 10 is the target:** one part of Chromium has the long tests (646 and 588 s in two runs, the others 280 to 460). Plan, part D.
- **The roll-out:** one, for v0.30.0 was never rolled out. In each repo `copier update`, then `[split.seconds]`, then `guard/install.py`: it chooses the `gate.yml` by these numbers. wado-ryu without them gets one job.
- After it: `check = { flow = "ci.yml", job = "check", limit = 10 }` for the toolkit in the config of the drift page, and the page new. Until a repo has v0.31.0 its line says "not corrected".
- Then the slow apps, with `apps.md`: wado-ryu `cases`, groovebox `pages` and `play`, rstr `app`.
- Not seen: a real app with this gate, a private repo (two cores), Windows, the drift page with real runs of the apps.

**The two tests of the board that were red by chance (found in GATE-5 and LIB-SHOP, repaired in TRAIN-9):** `board-tiles.spec.ts`, "on a copy", and `board-rstr.spec.ts`, "the same seed".
- **The cause:** Chromium keeps a part of the page from an earlier paint, with another grain of a gradient or another edge of a round corner. Two pictures of one state then differ: 10,000 to 65,000 pixels by up to 29 of 255 in esc, some pixels by 1 in rstr.
- **The repair:** the whole page is painted anew before each picture, and the pictures must still be the same to the last pixel. `docs/plans/train-9/grain.mjs`: 0 differences in six pairs; a copy that is seen (`opacity: .01`, over or under the page) gives 1,052,116 and 252,295 in each pair where it comes or goes, so the test finds it.
- What stays, and nobody can see: while the copy is there or goes, the grain of three tiles in esc is another. The test does not ask for that, and never did but by chance.
- The red of rstr could not be made again on this machine (0 of 11). What was seen: 105 pixels by 1 of 255 between a page as it was painted and the same page painted whole.

**The sixth train (2026-12-25, step TRAIN-6):** EN6, CPU-6X and DOCS-FIX on TRAIN-5; the entries are below. No release, no tag.
- A pull request runs no WebKit: read the run of `webkit-nightly.yml` on the last commit of the branch, first of all the times of `lib-glossary` and `lib-facets`.
- After new CSS build `ui/docs/data/browsers.json` again (the head of `ui/docs/browsers.mjs` says how): the units of `ui` only note an old table and stay green, so it was old on the branch of DOCS-FIX.
- **A note took the tap of a finger that was down on a button under it, repaired in `ui/lib/toast.js`.** It was the red test of the first Safari run (51729444048, "one note at a time"). An app with `toast` takes the file again. With `data-controlled` it is as before: the app shows the note itself.
- **Not found:** how a note came over that button in a window of 1280 by 720, where all notes stand at the top or the foot. 66 runs in WebKitGTK did not show it. If the test is red again, its message says where the button, the finger and each note were.
- **"ResizeObserver loop" in the documentation, repaired in `ui/docs/try.js`** (second Safari run, 51734493959, the page of the link): older than this train, by chance only when a sheet came late. In WebKitGTK with a late sheet 55 of 55 loads were red, now 0 of 103. A `ResizeObserver` measures nothing in its callback that makes the browser lay the page out while a sheet is on its way.
- The slowest search in 500 terms took 194 ms at CPU 6x here, corrected, limit 200: think of that before this test goes into a job in Chromium.
- rlx, by day on a dark device: the border that the browser itself draws round the queued switches is grey now and was light. The look does not say a border there; the rows need one of their own, or none.

**What the documentation and the showcase found (2026-12-25, step DOCS-FIX):** `docs/plans/docs-fix/notes.md`, point by point; pictures `390.jpg` and `1280.jpg` there, old beside new. No version, no tag.
- The portfolio takes the board and the documentation again; an app that has `edit-list` (ram, its item 40), `picked-card`, `trail-reader`, `filter-rail`, `find-all` or `sheet` takes those files again.
- **Live tiles for 17 parts of the documentation** (select, search, danger, checkbox, radio, link, alert, table, bands, breath ring, scenes, edit list, fit, grouped list, hidden controls, long press, tick row). Large: the first eight stand in the group "Form", and `stage()` of `ui/docs/build.py` knows only the grid and the instruments; they also need `plain.css` of each look in `looks/`, and the test of all looks grows by eight pages. The other nine stand on no board at all: they need a tile first.
- **A finger at the edge of an instrument's tile** (13 of them): the first stroke stays in the list of the tile, and at its end the page goes on. A free margin for the thumb is a change of the layout in 15 looks, so Pedro decides it.
- **The page of a standard part is at its limit** (`lib-docs.spec.ts`, "the weight of a page"): 89.46 kB of 89.5 with this step, before it 89.16, and 89.47 since TRAIN-6 (88.95 since TRAIN-7). The next line in `board.js` or `core.js` makes it red: do the row below first, and do not move the limit.
- **The scripts go out with their comments** (170 kB, 135 without) and in one piece (115 kB with gzip). To take comments out of JavaScript safely needs a real parser, and the build is Python with no Node: a plain search breaks on a text or a pattern with `//` in it. The cut in two belongs to the same row.
- In a dark tile only the date has the dark signs of the browser. The list of a select and the scroll bars follow the page; by day all follow the tile now.
- Danger and the picked card answer a tap with nothing on the board: left so, as the list says.
- The places `seen` of the handbook in the guides still name the old files. Each names its commit, so it is true there. The new places were not checked: this session read no other repository.
- Not seen: a real phone, Safari, Firefox, a screen reader. The old browsers for `sheet` are only acted: a test takes `:modal` and `checkVisibility` away.

**The storage engine has the changes of ram (2026-12-25, step EN6):** `engines/storage/`, from item 33 of the backlog of ram. No release, no tag.
- ram, after the merge, from `main`: `docs/plans/en6/ram.patch`, its first lines say how. Its old copy must be deleted first: `take.py` does not write over a file with no lock.
- Open: an open that needs an upgrade gets the message of a blocked one when the upgrade has not begun after about 4 seconds, also when nothing is blocked (a long upgrade or a long write in another tab, a slow phone). How long that takes on an old phone is not measured. When it happens: the app opens again after the message, or the engine gets a longer time (`WAIT`).
- Open: an open of the stored version behind a blocked upgrade still waits with no message, for example old code out of a cache. ram's own copy does the same.
- Not seen: a real phone, a phone with no room left, Safari, Firefox.

**The fifth train (2026-12-25, step TRAIN-5):** LIB-SWIPE on TRAIN-4, the entry below. The first run in WebKit (51714190762) was red, and four commits repair it: the end of `docs/plans/lib-swipe/notes.md`. A pull request runs no WebKit now: read the run of `webkit-nightly.yml` on the last commit of the branch.

**A swipe scrolls the page, names that can be read (2026-12-24, step LIB-SWIPE):** picture `docs/plans/lib-swipe/names.jpg`, before and after.
- Pedro tries it on a phone: a swipe that begins on the radar, the bloom and the thread of the documentation, and a tap on each. No real phone has seen it, and Safari on a phone sends a click for a place that is no button only under conditions; `cursor: pointer` and a listener on the surface are there for that.
- The switchboard does not use the option yet, only the documentation: `ui/gallery/board_instruments.js` belongs to another row. One line there puts `data-swipe="page"` on radar and bloom, as `ui/docs/live.js` does. (1 January 2027: done: `ui/gallery/board_instruments.js`.)
- The portfolio takes the board and the documentation again. rdr takes `radar.*` and `bloom.*` again, with no change of its own; esc takes `hidden-controls.js`, which has one line more than its own.
- An app that calls `noThrow()` itself for a controlled part can take that call away; it does no harm.
- In the middle of the thread a swipe still scrolls the years, 3,700 px in the diary of the documentation. Only at its two ends the page goes on.
- Hidden controls: a swipe that begins on a free place scrolls the page and also sends the controls away. For an app of one screen, as esc, that is right; a page that scrolls wants the browser's click there, as radar and bloom have it now.
- Tube: its names have no ground, so beside a chosen point about 4 of them have room, and 9 in the other looks. A ground in `ui/concepts/tube/instruments/sphere.css` (`.sp-names > *`) gives them back; Pedro approved the look, so ask him first. The thin lines of the globe still go under the words.
- The handpan holds a finger on its fields and between them, for it plays when the finger comes down. A page leaves a margin beside it.
- In a WebKitGTK window a radar with no option hears a tap two times, for that browser sends the events of a mouse after a touch. It was so before.

**The rule for pictures, and one order for each part (2026-12-24, step FIX-CD):** rows C and D of `docs/plans/ds-0/review.html`; the rules: `ui/front-check.md`, "Pictures"; before and after: `docs/plans/fix-cd/looks.jpg`.
- Pedro looks at `looks.jpg`: is the choice of minimal right as a slope, does esc miss the colours in its sheet tile, and do the drawn pads in the sheet tile of grv look like its buttons (they have the same flat colour, and the check does not see that).
- A new part gets a line `order` in its contract when its controls have one. The check reads the first words: "left to right", "as one reads" or "low at the left".
- **The instruments are not in the rule for pictures.** By hand: each of their drawings answers a hit or a value, but the maps in the nine fields of the handpan of portfolio and the globe behind the bands of the harmony pad of rcl hide what one must read. A row for these two.
- **Not found:** in WebKit on GitHub the third of three quick taps in the view of all looks did nothing in three runs (`ui/tests/board.spec.ts`, "one note at a time"). About 1,900 runs there in five settings did not show it, nor 200 rounds in WebKitGTK. The test taps now when the note before is open, and says which events came. If it is red again, start with that message.
- An app does not get a new drawing by itself: portfolio, rcl, rdr, grv, ram and esc keep their own page. The board of the portfolio is taken again.
- Not seen: a real phone, Safari, a screen reader.

**The fourth train (2026-12-24, step TRAIN-4):** I8, I10, I11, FIX-F, the looks fantasy, rstr, scifi (rings) and tube, and two patches of groovebox and rdr, on TRAIN-3.
- **WebKit runs at night, not on each change (2026-12-25, step GATE-5):** `.github/workflows/webkit-nightly.yml`, six jobs, on `main` and by hand. Look at it in the morning (`gh run list --workflow webkit-nightly.yml`): a red night says it nowhere else. An issue for each red night needs `issues: write`: not decided. After a change that Safari can feel, start it by hand on the branch.
- **The two searches with "CPU 6x" (2026-12-25, step CPU-6X):** repaired, see the changelog. In Chromium they still run in no job until the last command of the job `ui` in `.github/workflows/ci.yml` says `swap board lib` in place of `swap.spec`. WebKit was measured in WebKitGTK here: look at the next night for the time on a runner of GitHub. Not seen: a real iPhone.
- **The speed test of WebKit has no correction for a slow machine** (`by` is 1 in `ui/tests/swap.spec.ts`): the runners of GitHub differ by 1.9 times. When it is red, read "fixed work" first: 31 ms is a quick one, 58 a slow one.
- Chromium loses the answer to a change of the window size now and then on a full machine, and Playwright waits for it with no limit: that is why jobs of `design/` stood still on 24 and 25 December 2026. `design/words.mjs` measures the look again in a new browser and says so. `setViewportSize` in `design/screens.mjs`, `ui/front-check.mjs` and the specs has no such guard; the job `design` has no `timeout-minutes`.
- `ui/tests/lib-front-seeds.spec.ts` was red two times in WebKit on GitHub: all words under the first tile had changed, so a tile had moved. Who moved it is not proven. If it is red again, its message says which of the two it is.
- groovebox: `take.py choice sheet touch-pad step-grid dial`, then `docs/plans/grv-2/` in its own repo says what the app must still do. rdr: its touch pad comes from `main` with no patch now.
- **The new parts of rstr and fantasy** (`docs/plans/train-4/`): Pedro saw the pictures on 24 December 2026 and said yes; no reviewer has seen them. Later: the filter rail of fantasy shows only a closed button in an empty frame. Weak by eye: the arcs of the sphere of rstr are dense at its edge, and its plates are faint by night.
- **`node ui/front-check.mjs <look> --all` is red for each look of this repo, and no job runs it:** the tool does not know the sphere swap (it asks for the places of the two spheres inside), measures the thread and the film without their scripts in a tile that is too low, and takes the inks of a picture for colours with no token. The same lines come in each look. The starter has none.
- `ui/take.py` does not look at a class in brackets, as in `:is(.a, .b)`: the rule comes along with each part. Write it without brackets in `extra.css`.
- `scroller()` of `finder.js` and of `place.js` do the same thing: one of them can go.
- In Safari before 26.2 a line under a word with a thickness in the short form (`text-decoration: underline 2px`) is not drawn, by the data of MDN: most looks have it. The long names repair it. Not tested in an old Safari.

**The plain set of a form (2026-12-24, step FIX-F):** eight parts, `ui/lib/parts/{select,checkbox,radio,link,danger,search,alert,table}.*`, drawn in `<look>/plain.css`. To play: `docs/plans/fix-f/form.html`. No release, no tag.
- Pedro plays the form on a phone: is the wheel of the select right, does one hit the marks with a thumb, and does he know the danger in each look?
- A direction of a new look needs none of the eight; a look that has one has all.
- The class names of `plain.css` are the same in all looks (`p-row`, `p-mark` …), so one look is a good start for the next one. The markup of the eight differs only in the ground, the signs and the class of the input and of the second button.
- Still missing from the 17 of the review: a link-like button is the quiet button; menu, spinner, progress, list of errors, breadcrumb, tooltip, empty state, file input, avatar.
- The main button is red or coral in wado, rdr, rlx and minimal under a finger: a fresh reader took "Book the room" of rdr for the dangerous one. It is the look of the app, so it stays; Pedro can turn that round.
- A table with many columns on a phone: nothing but the cut column says that it goes on.
- The documentation site (`ui/docs/`) has a page for each of the eight, with its guide and its examples, and no live tile yet: it shows live what is in `parts` of `board.json`, and these are in `form`.
- `docs/plans/ds-2/prove.mjs`: the sound of the meter is not heard in one of about four runs, on `TRAIN-1` too.
- The board has 20 parts and 12 tiles in "Form" now. A site that copies it takes `<look>/plain.css`, `ui/lib/table.css`, `ui/lib/parts/` and the eight markups too.
- Not seen: a real phone, Safari (WebKit could not be loaded where this was made: the board and the library must run there once before a merge), Firefox, a screen reader.

**The look rstr, "Three strips" (2026-12-24, step LOOK-rstr):** Pedro picked 1 of `docs/plans/look-rstr/page.html`, and it is built in `ui/fronts/rstr/`. No release, no tag.
- After a change of `front.js`: `node ui/gallery/front_still.mjs`, then the build of the board and of the pages `docs/plans/i1` to `i7`, `lib-r` and `s15`, for the tests of the instruments read those pages.
- A new part needs its drawing in rstr. A new kind of print gets its own block of numbers in `BLOCK` of `front.js` (after 1300), and a line in `BOARD` of `ui/rstr.test.mjs`. In `main` on that day and drawn: radar, bloom, strip, sphere, thread. Not in `main`: glossary, select and others.
- The portfolio shows a pinned copy. To take this look it needs `ui/lib`, `ui/fronts` and `ui/gallery/board*` of one commit, `board_build.seed(board)` in its frame, and the CSS of `#seed` from `ui/gallery/page.css` (a place 44 px high that is kept free, so no look moves the page). With files, the three scripts of the look lie beside its CSS. A page of one look starts them itself (`board_parts.js`).
- Open: what a lock keeps is not in the address. One strip alone (a step of the grid and a row) can be the same in some seeds: 8 cases in 200. Two art directors and a tester saw the look before its last repairs, none after them.
- The test `CPU 6x` could not judge on the machine of the build: too slow, and several looks were over 200 ms, rstr with the thread or the sphere too. In CI look at that line first. It always changes to rstr from academy, one of the slow looks to leave.
- Not seen: a real phone, Safari, Firefox, a screen reader. Two living artists draw with arches, stripes and hot colours too; the cut and the outline are what is our own.

**The look scifi is rings (2026-12-24, step LOOK-SCIFI-2):** `ui/concepts/scifi/`, picture `docs/plans/look-scifi-2/all.jpg`. How Pedro came to it: `page.html` (three directions, he took 1 and 2) and `colours.html` (three balances, he took B, blue with live red) in the same folder.
- Pedro approved the picture and took strength 2 of `glow.png`: a little light, only on red that is on, by night. It is one token, `halo` (clear by day), in shadows, gradients and wide strokes that stand still. No blur filter. The columns of `glow.png` were made at `d002e0a`.
- Direction 2, Tube, becomes a look of its own with the id `tube`. Another session builds it from this branch: `docs/plans/look-scifi-2/src/core.js` and `src/tube.js`.
- To change a drawing: the CSS and the scripts by hand; a colour, a ring or a tick in `docs/plans/look-scifi-2/rings.py`. `rings.py A` or `C` gives the other two balances: only the tokens change. Then build the board and the pages of i2, i3, i4, i5, i6, i7, i8, i9, i10, i11, fix-f, ds-4, ds-5a, lib-r and lib-em, and run `ui/front-check.mjs`.
- **The parts of FIX-F, I8, I10 and I11 are in rings too:** picture `docs/plans/look-scifi-2/new-parts.jpg`. Danger is an edge cut in teeth, yellow, with its sign, for red says "on". Pedro saw the picture on 24 December 2026 and said yes.
- The scale of the choice and the arcs of the tabs are drawn for three items, as in `minimal`. A fourth one breaks the row.
- Said by the two reviewers and left: the numbers on the scales and "On" and "Off" of the first drawing are not here, for a look has no words of its own; the ring of the pager is drawn for five pages, with another count it is only a ring; at the least and the most of both axes the ring of the touch pad stands 42 px inside its edge, and the cross is right; a very long name on a round button breaks in two lines.
- Drawn once in the WebKit of the system packages (2.52), the same as in Chromium; its tests were not run here.
- Not seen: a real phone, Safari itself, a screen reader, a real finger.

**The look tube, the 15th (2026-12-24, step LOOK-TUBE):** `ui/concepts/tube/`, picture `docs/plans/look-tube/all.jpg`. No release, no tag, no pull request.
- Pedro approved it, night and day (2026-12-24): change no colour without asking him. To play: `sh docs/plans/look-tube/make.sh`, then `ui/gallery/out/switchboard.html?theme=tube`.
- To change it: drawings and tokens in `docs/plans/look-tube/draw.py`, the rest by hand in the CSS and the scripts of the look, then `make.sh`. After new CSS build `ui/docs/data/browsers.json` again.
- One family of colour in both modes, as Pedro asked: amber, ochre and burnt sienna. The first day was a green plate with blue ink; it is in commit `4b5372a`.
- Said and left, because the library sets it: the names on the sphere run into marks (a row of its own), the points of the thread stand at uneven places, radar, bloom and strip have no title on the board.
- The board has six switches in a row on a phone now. The portfolio takes `board_build.py` and `page.css` with `board.json`.
- In a branch with another set of playground looks `ui/gallery/board.json` and `records.json` meet: keep both names, build again.
- Not seen: a real phone, Safari, Firefox, a screen reader.
- The parts of the fourth train are drawn: `docs/plans/look-tube/new-parts.jpg`. Pedro saw the picture on 24 December 2026 and said yes. No reviewer has seen them.

**The sci-fi look from zero (2026-12-24, step LOOK-SCIFI-2):** `docs/plans/look-scifi-2/page.html`, three directions that move. Number 2 is `ui/concepts/tube/`, number 1 is built by a step of its own, number 3 is not built.

**The states that lied, the group "Form", the lost tap (2026-12-24, step FIX-AB):** rows A and B of `docs/plans/ds-0/review.html`; pictures `docs/plans/fix-ab/`.
- Pedro looks at "Form" on a phone: which look has the weakest field, and is the quiet button (a line under the word, no box) right.
- esc, groovebox and each app with an instrument of the library: take the parts again (`python3 ui/take.py --into lib`), then a quick stroke does not take the next tap away. `core.js` changed.
- Radar and bloom have one line more than the files of rdr, `noThrow()`: rdr takes them from `main` (its `rdr.patch` stays right), and its own touch pad needs the new `core.js` too.
- A new part that a finger drags calls `noThrow(part, what)` in `strokes(part)` of its `define()`, or it takes the next tap away; the test "a throw" at the end of `ui/tests/lib-steps.spec.ts` gets its line. The picked card and the filter rail do not call it: nobody draws on them, a stroke there scrolls the page as on any words, and `noThrow()` would stop that scroll.
- The native range has the same throw, and the library cannot stop it there: a tap that comes within a second of a quick drag on a slider can be lost in Chromium, on any page.
- The portfolio takes the board again: all `board*` files (`board_form.js` and `board_form.html` are new), `frame.css`, `page.css`, `board.json`, and the looks.
- Next row of the review: E (the right sizes).
- In ram and wado a pressed tab still has the ground or the bar of the chosen one. The review of row A does not name them; a reviewer of this step does. For row C or E.
- The sheets keep the field of fantasy with a weak edge by day (2.3:1): the front check looks at a sheet's field in its focus only. The new direction of fantasy repairs it.
- The time of a change of look with the radar or the thread in view is near its limit of 200 ms, and a slow runner is over it: 221 ms in esc and wado, and in WebKit, which is not corrected for the runner, 241 ms on the same page that had 97 ms one run before. `main` and this step are equal when they are measured in turn on one machine (163 and 162 ms, 252 changes each). A row for it: less work with the radar in view, or a correction for WebKit too. No limit is raised here.
- Not seen: a real phone, above all the lost tap on one; Safari's own date field; a screen reader.

**The third train (2026-12-24, step TRAIN-3):** EN5, DS-4, I9, LIB-EM and TPL-3 together, on TRAIN-2.
- Read `board (webkit)` of its run first: no WebKit saw the repairs of I9, `ui/tests/lib-outside.spec.ts` or the parts of LIB-EM before.
- The Chromium of GitHub measures a word up to 3 px wider than an older one: a drawing that holds longer words by less than that is red there and green here. Break the word (`overflow-wrap: anywhere`) or leave 4 px.
- `ui/front-check-instruments.mjs` does not know the states of the nine newer instruments of the switchboard and says so as a note. The starter does not draw them.
- The time of a change of look did not grow with the four merges (no brake, the container): 43, 41, 40 ms with the thread in view.

**A start that waits for nobody, one job for a small repo (`v0.30.0`, 2026-12-24, step TPL-3):** `template/README.md`, "From go to a green repo"; `template/carry.py`; `guard/gate-one.yml`.
- After each merge that touches `guard/`, `gate/`, `board/`, `release/`, `ui/lib/`, `ui/fronts/`, `engines/` or the version: `python3 template/carry.py`, and commit. Else `template/test_template.py` is red, and says so.
- Roll-out by the conductor, after the merge: `copier update --trust --defaults --vcs-ref main` in each repo with the template, then the guard (`guard/README.md`, the paste). Try three real repos first: the update was tried on products made from older commits, not on a real repo.
- The private name stays in `backlog/`, `docs/NEXT.md` and `docs/BACKLOG.md` of the repos that have it: an update never writes there. By hand, then `board.py view`.
- The standard router text is in the vault and still has the name; `drift/` reads it as "the vault". Change it there when somebody is in it.
- A repo with long tests and no `[split.seconds]` gets one job with this guard. Before the roll-out: does each repo that has a split now have its numbers in `.agent/gate.toml`?
- Not seen: the two new workflows on GitHub (actionlint and zizmor pass, the tests play the jobs), a cancelled run there, Windows.
- Seen by a fresh agent, not repaired: with a look from `ui/fronts/` the board still says "Choose the look" and `design/look.toml` is still the plain one; `design/README.md` says `www/` also in an app.
- Seen, not repaired: `node_modules/toolkit` is 54 MB in each product, most of it pictures in `docs/`. A `files` list in `package.json` would cut it; first find who reads what. (1 January 2027: double of the find that `package.json` has no `files`, which stays open.)

**Ten parts of esc and ram are in the library (2026-12-24, step LIB-EM):** `ui/lib/README.md`, "The parts beside the switchboard"; page `docs/plans/lib-em/ten.html`. No release, no tag.
- Pedro plays the page on a phone: pick a look or a part at the top. Is the line of a long press clear, does a finger slide well over the bands, and which look is the weakest.
- After the merge esc and ram take them: the commands are in `docs/plans/lib-em/apps.md`, tried on copies of both.
- rstr, scifi and fantasy have the simplest drawing. Their new directions (rows G, H, I of the review) draw these parts again.
- The first 35 lines of each `extra.css` are the same layout, 14 times: a look has no shared file. A change of the layout goes in all of them.
- A look changes in its own files: `extra.css`, `instruments/{bands,breath-ring,scenes}.*`. Then `python3 docs/plans/lib-em/build.py`, and `docs/plans/ds-2/build.py` for esc and ram. Pictures: `node docs/plans/lib-em/shots.mjs <folder>`.
- **Weak, not repaired:** the ring is a smooth circle beside the letters in dots of rlx and eightbit; the sign ♭ comes from another face in rlx, eightbit and ram; fitted words in eightbit have sizes between two dots; long press, fitted words and hidden controls are near to each other in wado and academy; off words are very pale in esc, ram, rstr and rcl.
- They are not on the switchboard, so the public page does not show them. When row B of the review gives the board a second group, they can stand there.
- The template gives a new app all the files of `ui/lib/`, so it has five more; `extra.css` of a look does not come with it.
- The front check takes longer: 155 seconds before, and 78 more for the parts beside the board, on four cores. If the CI job `ui` gets near its 20 minutes, look at the parts beside the board in one mode.
- Not seen: a real phone, Safari and the WebKit of Playwright (it was not on the machine), a screen reader.

**Trail reader, find-all, cited answer, line in place and work steps (2026-12-24, step I11):** `ui/lib/instruments/{trail-reader,find-all,cited-answer,line-in-place,work-steps}.js`, page `docs/plans/i11/library.html`.
- Pedro plays the page on a phone: does the reader leave enough of the list free, is a number in a text easy to hit, and which look is the weakest.
- The app that they come from can take all five with `ui/take.py`. What a person feels there today: `docs/plans/i11/cases.md`.
- The found line and a scroll that still rolls: iOS can drop a move of the scroll then. Nobody saw it on a phone.
- Not seen: WebKit (it runs in the CI only: read `board (webkit)` first), a real phone, a screen reader in use, Firefox.
- After the review rlx, academy and esc were repaired, as the three weakest, and no reviewer saw that.
- The tests with "CPU 6x" judge nothing on the machine of this step, with these parts or without: read them in the CI.
- `swap-layout`: the board has five more tiles. The axe test went over its limit of 210 s here, with these parts and without, so its last looks were not judged; it is one test for each look now, and each width is two tests. All 33 pass here in 4.2 minutes.

**Task cards, role rows, full filter and ladder (2026-12-24, step I9):** `ui/lib/instruments/{task-cards,role-rows,facets,ladder}.js`, page `docs/plans/i9/handbook.html`.
- Pedro plays the page on a phone: is the sheet quick for a thumb, does the head of a long open card help, and which look is the weakest.
- The handbook can take all four: `ui/take.py task-cards role-rows facets ladder`. What it feels today: `docs/plans/i9/cases.md`.
- Two limits, written in the contracts: a second tap on the same address does nothing; at the very top of a page a stage goes up when a longer one over it closes.
- After the second round with a design director the looks were repaired, and no director saw that. eightbit, minimal and rdr were the weakest three.
- WebKit: the one run of the CI, on `db54182`, stopped after six red tests of two causes, and 460 tests did not run. Both causes are repaired, and no WebKit has seen the repair: read `board (webkit)` in the next run first.
- Not seen: a real phone, a screen reader in use, Firefox, paper (print is tested on the screen).

**A look by somebody else (2026-12-24, step DS-4):** `ui/docs/pages/make-a-look.md`, `ui/concepts/starter/`, `ui/front-check.md`, page `docs/plans/ds-4/theming.html`.
- `ui/front-known.json` has 123 lines. 57 are right to left, one for a part of a look: most are the slider (its fill begins at the wrong end) and the pager (its arrows). Who repairs a look takes its lines out.
- A new drawing in one of the 14 looks must turn round and hold long words, or the CI is red: the rules hold for new parts too. A new standard part needs its drawing in `ui/concepts/starter/` too, or `front-check-outside.spec.ts` is red. A new instrument is a note there, and no fault.
- A new instrument in `ui/lib/instruments/`: its states go into `STATES` of `ui/front-check-instruments.mjs`, and its hand into the file beside it. Until then the check says that it does not know them.
- For the review of the looks (DS-0), from WebKitGTK 2.52: in minimal, fantasy and scifi the hint and the error of the field lie on each other (`:has(.wrong:not([hidden]))` does not follow the change there, `:has(> .wrong:not([hidden]))` does); in scifi and eightbit a slider that is off looks as at rest. These are in no list, for CI does not run it.
- 12 of 14 looks draw a handpan that is off only field by field: `aria-disabled` on the whole part shows nothing.
- `theming.html` is the record of one day: no test asks if it is current.
- Not seen: a real phone, Firefox, a person who is no agent and follows the recipe.

**File out, and the strips of `pixelStage` (2026-12-24, step EN5):** `engines/file-out/`, `engines/stage/`. No release, no tag.
- groovebox (its item 149) and rstr, after the merge, from `main`: `docs/plans/en5/groovebox.patch` and `rstr.patch`, the first lines say how.
- rlx (its item 29): `python3 <toolkit>/ui/take.py --into engines`, the version in `sw.js` up by one if the one of today is out already, then the record of its front again: tried on its branch `restructure/RLX-3` (9026796), 11 of 48 runs differ, all of them on the one screen that has strips (1082 by 2402).
- rstr, not repaired: when the files take longer than about 5 seconds (the limit of Chrome after a tap), the browser refuses the share sheet, and the page says nothing. `share()` gives false there, so the page could say it.
- When a second app has a plugin that takes a file out of the phone app (groovebox has `TakePlugin.java`): `file-out-native.js`.
- Not seen: a real share sheet, a real phone, Safari, Firefox.

**Arcs, the swap, the picked card and the filter rail (2026-12-24, step I8):** `data-arcs` in `ui/lib/instruments/sphere.js`, `sphere-swap.js`, `picked-card.js`, `filter-rail.js`, page `docs/plans/i8/world2.html`.
- Pedro plays the page on a phone: is the way of the two balls right, is the list of the rail too long, and which look is the weakest. Two design directors named eightbit two times, and once each wado, rlx and fantasy; they were drawn again after that, and no director saw it. Not done of what they said: the light card of rlx by night (the look has that panel in its own parts), and a lighter ground for eightbit.
- An app takes them with `ui/take.py sphere sphere-swap picked-card filter-rail` and ties them by their events: 30 lines in `docs/plans/i8/page.js`.
- A part is tried with four things that broke these: `fill()` in the listener of its own event, the part taken out of the page and put back, ids that are numbers, a mouse that closes and gives the focus back. The older instruments were not tried with them.
- The portfolio takes the board again: all files of the board together.
- Not seen: a real phone, above all the frames of the swap (14 to 33 a second here, with no graphics card and the CPU 6 times slower); a screen reader, a pen, Firefox. The way back of a phone closes the card by itself only where the browser has `CloseWatcher` (Chrome 126, Firefox 149, Safari 27.3, by the data of MDN); elsewhere the app calls `close()`. It was seen in Chromium only.

**The look fantasy is ink and bone (2026-12-24, step LOOK-fantasy):** `ui/concepts/fantasy/`, picture `docs/plans/look-fantasy/ink-and-bone.jpg`. How Pedro came to it: `page.html` and `paper.html` in the same folder.
- **To decide, a word of the board:** the queued switch says "Next bar" when it goes on and when it goes off. A person with a view of the size of a phone did not know which. The proposal: "On next bar" and "Off next bar". Not changed.
- To change a drawing: the CSS by hand; a colour, the paper, the moon or the serpent in `docs/plans/look-fantasy/ink.py`. Then build the board and the pages of i2, i4, i5, i6, i7 and lib-r, and run `ui/front-check.mjs` and `docs/plans/look-fantasy/edges.mjs`.
- Said by the last two reviewers and left: the meter of the fader at rest looks like a second control; the serpent covers a part of each outer note, but no word; dark, gold and an old serif are near to the menu of a game.
- Not seen: a real phone, Safari, a screen reader, press and hold with a real finger.

**Radar, bloom and strip (2026-12-24, step LIB-R):** `ui/lib/instruments/{radar,bloom,strip}.js`, page `docs/plans/lib-r/parts.html`.
- Pedro plays the page on a phone: is a hit quiet enough with all marks on, and which look is the weakest. The last director said eightbit, minimal and esc; they were drawn again after that, and no director saw it. 
- rstr: `data-seed` on a part deals another pattern, and its colours when the app runs `front.js` of the look. After a change of the seed the app draws a canvas again.
- rdr: `python3 ui/take.py tabs touch-pad radar bloom strip --into <rdr>/lib` from `main`, `git rm -r parts tests/parts.test.mjs`, `git apply docs/plans/lib-r/rdr.patch`. Its `npm test` was green on a copy, its pictures the same; its record of the style addresses needs the new names.
- The portfolio takes the board again: all files of the board together, `board_turns.js` is new.
- No key lets a strip go in "Strip in all looks": there is no radar beside it. It shows only, so nobody loses a function.
- After a zoom of the browser at rest the drawings are a little soft until the next touch.
- In a browser with no round gradient (Safari under 16.1) the tails of esc, fantasy and scifi and two sweeps would stop the drawing. The marks need a newer one already (sin() in CSS).
- Not seen: a real phone, a screen reader, a pen, Firefox; the sound was counted, not heard.

**How somebody else installs the library (2026-12-24, step DS-5a):** `ui/docs/pages/install.md`, page `docs/plans/ds-5a/install.html`. No tag, nothing released.
- No test holds less motion for the four parts of the handbook, and axe has not seen the ten parts of LIB-EM: the table says so.
- A new part: its line in `HELD` of `ui/docs/access.mjs`, then `node ui/docs/access.mjs`; and the browser table again (the head of `ui/docs/browsers.mjs`). Until then its cells are empty, and no test is red. The five parts of I7 and LIB-R are in both; no test holds less motion for bloom and strip.
- The first version: the top of `ui/files.py`. The page says "There is no version yet" until then: take the note out. The changelog of the library alone, the name and the source of each font are open (rest of DS-5).
- The template has a second way to put a look in a page (`take_look` in `template/tasks.py`). `take.py --look` could take its place.
- A look is drawn for the number of items in its demo: a fourth tab breaks the row in `minimal` (three fixed columns, a mark for three). The page says so. For DS-4: a rule of the front check, or a line in the recipe.
- Found, not repaired: no test presses Space on the pager, Tab and Enter on the queued switch, PageDown and Space on the touch pad.
- Not seen: Firefox, Safari, a real phone, Windows, the real address on GitHub.

**The documentation site (2026-12-24, step DS-3):** `ui/docs/`, how it works in `ui/docs/README.md`, pictures `docs/plans/ds-3/site.html`. Built, tested, not published.
- The portfolio takes it by its pin, into a folder that nothing links to: `docs/plans/ds-3/README.md`. It was tried on a scratch copy of the pin, not in the portfolio.
- Words that people say and no guide has ("volume", "dropdown", "accordion", "snackbar") find nothing. An optional key `also` in a guide would repair it: the search reads `also` of a contract already.
- For the library, found by a reader and not changed here: the meter tells a screen reader an old level (`say()` in `ui/lib/instruments/meter.js`); a sheet that asks a question keeps the `returnValue` of the time before when Escape closes it, and no page speaks of it.
- For `ui/take.py`: a second call with another part drops the first one from the lock and ends with 1. The site says "name all parts in one call".
- Not seen: a real phone, a screen reader, the sound; Firefox.

**Data sphere and timeline thread (2026-12-24, step I7):** `ui/lib/instruments/sphere.js`, `thread.js`, page `docs/plans/i7/world.html`.
- Pedro plays the page on a phone: does the ball feel like the one of rcl, is each ball a thing, and which look is the weakest.
- rcl can take both with `ui/take.py sphere thread`. Its own code has no list for keys and a screen reader; these have one.
- The portfolio takes the board again: all files of the board together, `board_data.js` is new.
- Not seen: a real phone, above all the frames of the ball with 3,000 points (here the browser paints with no graphics card); a screen reader, a pen, Firefox.

**The parts of a book (2026-12-24, step I10):** `ui/lib/instruments/{glossary,picture-dictionary,film,language}`, page `docs/plans/i10/book.html`. 
- Pedro opens the page on a phone: does he find a word, a sign and his place after a change of language, in each look?
- **The handbook takes the four parts of a book** (`wado-ryu`, from the React source of its branch `restructure/W2`). `python3 <toolkit>/ui/take.py glossary picture-dictionary film language --into <its lib>`; each part is a `div` with the bare markup, made one time (`useRef`, `useEffect`), and `fill()` again when the language changes. React writes nothing in it.
  - Glossary: `GLOSSARY` and `GLOSSARY_PT` become groups with an id and terms `{ id, term, meaning, group }` (`jp` is the term, `en` the meaning). The kanji can come later as `term`, then `jp` is the reading.
  - Film: `KATA_VIDEOS` and `KUMITE_VIDEOS` with `src` at youtube-nocookie.com, `page` at youtube.com, and a still as a file of the handbook, or none.
  - Language: `setLang()` goes. In the listener of `change`: set `LANG` and draw with `flushSync`, so that the page is new before the listener ends; `changed` stores it. A group that is chosen is kept by its id.
- `scroller()` of `finder.js` and `place.js` of I9 do the same thing: make them one when both are in `main`.
- Weak: the faces of eightbit have no accents (á, ç, ü), so those letters come from another face. Repair it in `docs/plans/s16/eightbit_letters.py`.
- Open, from the agent that tried to break them: at 400 % in a place with a height the head still takes two thirds of the view; two groups with the same id are not refused; a search by the sound of a word.
- A test that is not stable: `lib-pads.spec.ts`, "drags over each pad and out of it". One move of the hand can come late when the machine has much work (1 of 5 runs; alone 4 of 4, as on `main`).
- Not seen: Safari and WebKit (not on the machine of this step), a real phone, a screen reader, a real player of a video host, right to left in the looks.

**The guides (2026-12-24, steps DS-1 and DS-2):** `ui/guide.md`, `ui/guide-check.mjs`, page `docs/plans/ds-2/guides.html`, the table `docs/plans/ds-2/which.md`.
- DS-3 (the site, in the portfolio) can start: it reads the guides, `which.md` and the first examples.
- The list of known gaps is empty. A new part brings its guide, and another guide names it, or rule 7 is red. It also wants a line in `which.md` and a hand in `prove.mjs`.
- After a change of a guide, or of the look of esc or ram: `python3 docs/plans/ds-2/build.py`, then `node docs/plans/ds-2/prove.mjs`. Neither is in the CI yet. For tabs and handpan also `python3 docs/plans/ds-1/build.py`, or `ui/test_guides.py` is red.
- To repair in the guides of DS-1, with their page: `tabs`, second case: Sound and FX of rdr are no voices, write "one panel shows one group of settings at a time"; `handpan`, "the fields are choices of a form" sends to choice, and choice sends nothing with a form.
- Not seen: a real phone, a screen reader, the sound of the examples in Safari.

**Faults of parts and looks, found while the guides were written (not repaired):**
- `core.js`: a second `mount()` says "are two copies of the library in the page?", also when an app only called it two times.
- slider and dial: on the way back a browser puts the old value into the input after the script, and the words and the thumb show the first one.
- touch pad: a pad that goes out of the page while a finger holds it sends its "up" only at the next move of the finger.
- `touch-pad.json`: `name` belongs to a lane and is not called optional, so a pad with no lanes cannot be an example alone.
- meter: a screen reader gets the level of one moment in a second, so a pulse is often heard as silence.
- pager: esc and ram draw five places, also when there are four pages.
- ram: a wide, low tile cuts the title of a card ("Slow water") and lays the label of a field ("Locker") on its input.

**The showcase, reviewed (2026-12-24, step DS-0):** `docs/plans/ds-0/review.html`. Rows A to D (steps FIX-AB and FIX-CD) and F (step FIX-F) are done, above; G, H and I are the new looks rstr, scifi and fantasy.
- Pedro said yes to the repairs. What is left: E, the right sizes.
- Two things for him to say: may a look put the tabs at the top or let the sheet come from the side (row D says yes), and does row F come before batch 4 of `docs/plans/2026-12-23-components.md` (the review says yes).
- After a repair: `node docs/plans/ds-0/shots.mjs <folder> measure` and compare with `measure.csv`.
- Not seen: a real phone, motion, Safari, a screen reader. rcl was not beside its app.

**The guard finds an edited file from the toolkit (`v0.29.0`, 2026-12-24, step GUARD-2):** `guard/README.md`, "Files that `take.py` brought". After the merge the conductor rolls it out with the paste of that README; the tag comes from the same script.
- The rest of step EN: delete `ui/engines.test.mjs`. The CI has `engines/` now, so these tests run two times (6 seconds). It was not done here because another step works in `ui/`.
- `gate/adopt/taken.mjs` stays useful in an app: it also finds a file that the lock does not name, and a lock that is gone.
- Not seen: Windows itself (its line ends are tested), a private repo.

**Whole pixels, small calls and haptics for a phone app (2026-12-24, step EN4):** `engines/stage/` and `engines/haptics/`. No release, no tag.
- rlx, after the merge, from `main`: `docs/plans/en4/rlx.patch`, its first lines say how. The version of its service worker goes up by one.
- esc and rdr can take it when they like: nothing in them changes. What esc must do in one test: `CHANGELOG.md`.
- `pixelStage` is a function of `stage` and no engine of its own, because one app uses it. When a second app takes it, look again: esc and rdr carry its code and do not use it.
- Left, not repaired: `wake-lock` in a browser whose lock does not say `released` keeps one lock too many after two calls of `awake(true)`. The repair is one line, and the record of the front of esc changes with it: its fake browser is such a one.
- Not seen: a real phone (whole pixels, the edges after a half turn, the plugin), a real Chrome 80, Safari.

**The storage engine (2026-12-24, step EN3):** `engines/storage/`, from ram at `95a79eb`. No release, no tag.
- The template offers it (`copier.yml`, a line in `src/main.ts.jinja`).
- ram takes it after step EN6, at the top of this file.
- groovebox and rstr keep their own storage (`docs/plans/2026-12-23-stacks.md`, part 3).
- Not seen: a real phone, a phone with no room left.

**The template makes a site and an engine (2026-12-24, step TPL-2):** `copier copy ... -d kind=site` or `-d kind=engine`, `template/README.md`, "A new site" and "A new engine". The facts: `docs/plans/tpl-2/notes.md`. No release, no tag.
- Next: the conductor rolls the template out to all repos, one time (`copier update --trust --defaults --vcs-ref main`). Tried on copies of five: only `.copier-answers.yml` changes. One repo after the other: runs at the same time share one cached clone of the toolkit, and stop. Until then `drift/` calls each repo behind.
- learning and portfolio keep their own generators; the update writes `kind: page` in their answers, and nothing reads it there.
- After a change of `copier.yml` or `template/files/`: `sh docs/plans/tpl-2/same.sh` says if a kind that you did not mean has changed.
- Not seen: a site on a real phone or on GitHub Pages; a look that is right for long texts (the rule pack passes in all ten, nobody chose one).

**Step grid and queued switch, batch 3 of the library (2026-12-24, step I6):** `ui/lib/instruments/step-grid.js`, `queued-switch.js`, page `docs/plans/i6/steps.html`.
- Pedro plays the page on a phone: does a stroke with a thumb stay in its row, is a waiting switch clear, and which look is the weakest.
- Next: batch 4 of `docs/plans/2026-12-23-components.md`. The clock of the switchboard (`tick()` in `board_instruments.js`) is a model for "transport, beat lights".
- The portfolio takes the board again: all files of the board together, also `board.json`.
- Two rounds with a design director. After the second one eleven looks were repaired, and no director saw that. The stripes of grv while it waits are too loud for both directors; they stay, for they are the ones of the app.
- groovebox itself still has its own grid and toggle.
- The change of look with the instruments in view is near its limit of 200 ms in rlx and eightbit, on `main` too (up to 176 ms for rlx): look at that line of the CI before the next instrument. A tile out of view costs nothing now.
- Not seen: a real phone, a screen reader, a pen, Firefox.

**The template makes an app (2026-12-24, step TPL-1):** `copier copy ... -d kind=app`, `template/README.md`, "A new app". No release, no tag.
- After the merge each repo with the template reads as behind in `drift/`: `copier.yml` changed. The update changes only its answers file.
- A new engine in `engines/` needs its name in `copier.yml` and its line in `src/main.ts.jinja`; `template/test_template.py` is red until then.
- Not seen: an app on a real phone, the Android build of an app.

**The six engines of esc (2026-12-24, step EN2):** `engines/` now has `clock`, `sound-start`, `stage`, `haptics`, `pitch`, `wake-lock` beside `random`. No release, no tag.
- esc: its lock names `random.js` only, so `--check` there names the other seven files. After the merge, from `main`: `python3 ui/take.py --engines clock sound-start stage haptics pitch wake-lock --into <esc>/engines`. Tried on a copy: only `lock.json` changes, and `--check` is green.
- rdr can take six of them (not `random`). The sketch of the whole app is in esc: `docs/plans/esc-1/rdr.mjs`. Here: `docs/plans/en2/rdr.test.mjs`, which the CI does not run.
- Not seen: a real phone, above all the wake lock of the phone app and the sound after a call.

**rcl, the tenth real look (2026-12-24, step S15):** `ui/fronts/rcl/`, page `docs/plans/s15/rcl.html`, sources of each part `docs/plans/s15/pairs.md`.
- Pedro opens the page on a phone: is it his app, and are the two solid tones right where the app has many greys?
- Change a drawing or a value in `docs/plans/s15/rcl.py`, not in the markup; the CSS is written by hand. Then `python3 docs/plans/s15/build.py`, and the pages of all looks (`docs/plans/i2`, `i4`, `i5`), or their tests are red.
- The portfolio takes it with its next copy of `ui/`: `rcl` has no `live` and no `source`, its case is `rcl` (`brain` until AR-19), and the switch bar has ten apps (`--below`, `--few`).
- Not seen: a real phone, a screen reader. The tenth app has no digit key.

**Engines (2026-12-24, step EN):** `engines/README.md` is the guide, `random` the first engine. Next: esc, in one run (part 7 of `docs/plans/2026-12-23-stacks.md`): pictures, the loose type check (`gate/README.md`), seven engines (`random` is there: clock, sound start, stage, haptics, pitch and wake lock are not), library parts. Then rdr takes six of them with no change.
- esc takes `lib/` again before its type check: `core.js` had an error that an app cannot repair. In its proof nothing may change.
- Not seen: an engine in a real app; the native file of an engine on a phone.

**Stacks and engines (2026-12-23, step T1, a plan):** `docs/plans/2026-12-23-stacks.md`, page `docs/plans/t1/stacks.html`. Pedro answers its five questions (part 8). Then: one toolkit session for `engines/` and `take.py` for a second folder; then esc, in one run (pictures, loose type check, engines, library parts); then rdr.
- Not verified: no stack was installed or run; no phone. The error counts of the type check are of TypeScript 6.0.2.

**The check `gate` on several machines (`v0.28.0`, 2026-12-23, step S17):** `docs/plans/2026-12-23-split-gate.md`. The conductor makes the release, then groovebox and rstr with `docs/plans/s17/*.patch`, reads `gate-seconds`, then the other 12.
- After the first run of each: put the printed `[split.seconds]` in its `gate.toml`. groovebox `pages` in two steps is the next gain.
- Not seen: a private repo; the real groovebox and rstr on the split gate.

**Now (`v0.27.0`, 2026-12-22, step P12):** after the merge Pedro runs, on the laptop, the paste in `guard/README.md` ("Who updates the guard in a repo") with each repo, merges the pull requests, then the same paste with `--rules`. Not seen yet: that script against GitHub and on Windows; `gate.yml` with `paths.npm` or a Python Playwright on a runner.
- After it: `learning` can set `paths.npm = ["kit/"]` and use `smoke.full_only` for its part `build`; a repo with private data sets `paths.data`; the vault's profile format gets both keys.
- Left: `drift.py` does not compare the tag; a push to `main` that a workflow hides in a script is not seen by `--rules`.

Library and switchboard with all 12 parts (2026-12-22, steps S1, S3, S4): `ui/lib/`, `ui/fronts/{esc,ram}/`, `ui/gallery/board_build.py`. How to use it: `ui/lib/README.md`. esc and ram are drawn from the two apps for all 12 parts and both modes (step S5). The front check (step S2): `ui/front-check.mjs`, how to read it in `ui/front-check.md`. rdr and rstr are drawn the same way (step S6). portfolio and wado too (steps S7 and S8b), academy and rlx (step S8), grv (step S7b): all nine. The page is built (step S9). Next row of the plan: S10 (the portfolio takes S9). The four playground systems are on the page too (step S14c).

**The sections from here to the end are of 21 to 24 December 2026 (1 January 2027).** What came later took the place of most of it: the base of AR-21 and AR-22, armory 0.7.0, and the guard and the template, which stand in the other repos. Judged by section and not line by line: look at the code before you take a line from here.
- Still open as a whole: P10, the release path. The phones of I1 to I5 are in `ui/product/BACKLOG.md`, "Real phones". B1, the slow unit tests of rstr, is row TK-6.
- Done: P6, the guard stands in ram; the plan DS, armory is public.

## Open from I5 (dial, number, fader, meter)
- Not verified: a real phone, above all the keyboard that comes with a tap on the number, and the value beside a thumb; a screen reader in use; Firefox.
- The live site of the portfolio takes them with its next copy of `ui/`.
- No setting turns off the double tap or the wheel: add one when an app asks.
- groovebox itself still has its own dials: to take these it needs the proof of `ui/lib/README.md`, "Move an app to the library".

## Open from I4 (both pads in all 13 looks, on the switchboard)
- Pedro plays `docs/plans/i4/pads.html` on a phone: is a finger quiet enough in each look, and which material is the weakest.
- The portfolio (its pinned copy of the board): nothing to change in its code, `instruments(board)` gives three tiles now. Its page check said that the tile of esc flashes: the cause is repaired here (`ui/tests/board-tiles.spec.ts`), so it goes away with the next copy.
- At 768 to 1100 px the third instrument stands alone in its row.
- On a phone the group is three tiles high, and a finger on a pad does not scroll the page: a person scrolls beside it.
- What the design director said last and was left: the names and the numbers of a pad lie over the mark of a finger, by the rule of the part, so a value at the foot right is under its own numbers.
- Not seen: a real phone, a screen reader, a pen; the sound was counted, not heard.

## Open from I2 (the handpan in all 13 looks, on the switchboard)
- Pedro plays `docs/plans/i2/handpans.html` on a phone: is each hit quiet enough, and which material is the weakest.
- The next instrument: its name in `"instruments"` of `ui/gallery/board.json` and its file in `KINDS` of `ui/gallery/board_instruments.js`.
- The portfolio (its pinned copy of the board): `instruments(board)` after the grid, `instruments.js` of each look comes from `write_files()`. Without it nothing changes there.
- `docs/plans/look-fantasy/ink.py` writes the serpent of fantasy; its loops are on the circle of the layout. If the ring of `handpan.css` changes, the serpent must too.
- `data-pan` holds a finger on the whole pan, so on a phone the page scrolls beside the pan and not on it. A person who only wants to scroll past it must know that: not seen on a phone.
- Not seen: a real phone, a screen reader, a pen; the sound was counted, not heard.

## Open from I3 (touch pad, harmony pad)
- After the pads: batch 2 of `docs/plans/2026-12-23-components.md` (dial, number to drag, fader and meter).
- rdr and groovebox still have their own pads. groovebox `src/ui/components.tsx:285` is a group with no range in it: no key moves its XY pad today.
- Not seen: a real phone, a screen reader, a pen.

## Open from I1 (the first instrument)
- Not seen: a real phone, a screen reader, a pen.

## Open from G11 (library repairs, after esc)
- The board, to read the `front/` of an app (esc has one: `parts.css`, `markup/` with six parts, `roles.json`, `app.toml`), needs:
  - the CSS files by the names in `app.toml` (today one `components.css`), and the app's own reset, with its `button { font: inherit }`, under them;
  - tokens on `:root` moved to `:host`, one mode allowed, and fewer than twelve parts: a cell says "not drawn";
  - states that the app hangs on an ancestor (`body.sheet`, `.playing`) and on the class `on`: a table in `app.toml` that maps each to the ARIA state of the library;
  - a decision: does the app's folder replace `ui/fronts/<app>/`, or stand beside it. Proof: esc's six parts against the pictures of its own proof.
- `drift/` can read `lib/lock.json` of an app and say how far its library is behind (row S13 of the plan).
- `ui/tests/board.spec.ts:483` (a sheet opens in its look) was red one time in WebKit, on the tag run of 2584ea4. Not looked into.
- Not seen: a real iPhone (the tap on the scrim is tested with the rule of iOS put into the page), the back button of Android, a screen reader.

## Open from S16b (fantasy and eightbit, drawn again)
- The fantasy of this step is gone: ink and bone took its place (step LOOK-fantasy). Its pictures are still in `docs/plans/s16/`, and `fantasy_carve.py` stays, for `docs/plans/look-fantasy/` uses its chisel.
- Pedro looks at eightbit in `docs/plans/s16/fantasy-eightbit.html`, on a phone. Change a drawing: `eightbit_sprites.py`, `eightbit_letters.py`, `eightbit.py`. The rules above the carvings in `components.css` are written by hand.
- eightbit: the porter has one pose on the stairs and faces right when he goes left: CSS does not know the direction of a slider. The gull does not carry the note. The last directors ask for two faces, not three.
- WebKit gives an `svg` that only has `position: absolute` and `inset` its own size, and in a row of a grid the height of the whole box. Give it a width and a height, or put it in a box that has them. No test on Chromium sees it. `apt-get install webkit2gtk-driver` gives a WebKit on a machine that cannot get the one of Playwright.
- `-webkit-text-stroke` spoils the contrast rule of `ui/front-check.mjs`: the stroke stays when the check takes the words away. Do not use it in a look.
- Not seen: a real phone, a screen reader.

## Open from S16a (scifi drawn again, minimal with an edge)
- The scifi of this step is gone: rings took its place (step LOOK-SCIFI-2). Its pictures are still in `docs/plans/s16/`.
- Pedro looks at minimal in `docs/plans/s16/scifi-minimal.html`, on a phone, and says if it has its edge. The moves of minimal are one family: the first comment of its `components.css`.
- Three fresh design directors saw only pictures. All three called scifi a film console or HUD; two of them named a game too, beside the films. No director said fire, neon or oil. Their last mark: minimal 8, scifi 7.
- A registered property (`@property`) works for the whole page: `--hit` of minimal broke three looks that use this name for a size. The build finds a name that two looks register, not a name that another look only uses.
- `ui/front-check.mjs` measures the contrast of words that lie. For the standing word of minimal the face has `ascent-override`, so that a line is as high as its letters.
- minimal in Safari: WebKit works out a container unit after the first style, so a size in `cqh` can start a transition when the look changes. `min-height` has none for this reason; the size of the large words still has one. Look if they climb when one opens the look on an iPhone.
- Not seen: a real phone, a screen reader.

## Open from S14c (the playground systems on the page)
- Pedro's name for the group: "Playground systems" ("Playground" on a phone, "playground" on a tile, "A playground system: the same library, pushed further."). The words are in `board_build.py` (`PLAYGROUND`, `PUSHED`, `switches`) and `board_compare.js`. The folder is still `ui/concepts/`, the mark of a look in the code `invented`.
- Pedro's rule for the words of the page: it does not say what is missing or new ("new for the gallery", "no app has it"), and no word says that a part comes from the app where it does not.
- Pictures: `docs/plans/s14c/`.
- The portfolio (S10): copy `ui/concepts/` too, and draw `board_build.PUSHED` under a look with `look.invented`: it has no `case`, `live` or `source`. `dots()` writes its numbers on `:root` now.
- The swap test (`ui/tests/swap-judge.ts`), limit 200 ms. Before it had a judge, 6 of 11 CI runs were red, for two reasons that no look causes. Runners differ by a factor of two on one commit: a fixed work measures the runner and corrects for a slow one, 1.5x at most, over that the run is red (until TK-27: now red only over the limit). And a shared machine stalls for a moment: a swap over the limit is made again at once, five times; it counts when the middle of the five is over too, and more than 3 such swaps of the 91 are red in any case. Each second look is in the line of the test.
- The page is not slower: only the nine apps, pages in turn on one machine: `main` 111 ms, with the new bar 112, with 13 looks 108. In CI the swap to an app was slower in this step than in nine runs before it; the reason is not known.
- The proof that a slow look is found, by hand: `SWAP_PLANT=<rounds>` gives rlx a fixed work more, `SWAP_RATE=7` makes the machine slower. With 240000 rounds rlx has about 155 ms after the correction: under the limit, so green. 360000 (about 180 ms) and 480000 (about 190 ms): red, too many second looks. 480000 at rate 7 (about 225 ms): red, all seven swaps to rlx are slow at the second look too.
- Not seen: a real phone, a screen reader.
Library and switchboard with all 12 parts (2026-12-22, steps S1, S3, S4): `ui/lib/`, `ui/fronts/{esc,ram}/`, `ui/gallery/board_build.py`. How to use it: `ui/lib/README.md`. esc and ram are drawn from the two apps for all 12 parts and both modes (step S5). The front check (step S2): `ui/front-check.mjs`, how to read it in `ui/front-check.md`. rdr and rstr are drawn the same way (step S6). portfolio and wado too (steps S7 and S8b), academy and rlx (step S8), grv (step S7b): all nine. The page is built (step S9). Next rows of the plan: S10 (the portfolio takes S9), S12.

The design tools treat a direction as a whole front folder (step S11): `design/README.md`.

## Open from S11 (for S12)
- The template still has the old way: `template/files/design/look.toml.jinja` (its `card` line is read and not used), `design/README.md` and `backlog/03-design.md` ("three screens"; `design/approved/` now has the parts at three widths), `www/tokens.css`. `lock.py` writes to `front/`: `.agent/gate.toml` of the template needs `front/**` in `force`, and `docs` keeps `design/directions/**`.
- `guard/install.py`, `drift/drift.py` and `template/adopt.py` look for `design/tokens.json`; a locked product has `front/design/tokens.json`, and `check.py lint` holds its CSS.
- No release tag between S11 and S12: the template would send a product to the old steps.
- Nothing in `design/` reads `ui/kit.*`, `ui/contract.json`, `ui/check.mjs`, `ui/tokens/` or `ui/gallery/build.py` now.
- The stage file `system/pipeline/stages/design.md` in the vault was not read by S11: make it agree with `design/README.md`, part 1 (three proposals, no control direction, parts and no screens).
- Pictures of the three looks of tern: `docs/plans/s11/`. Not seen: a phone, WebKit, the workflow `design-baselines.yml` with its new line.

## Open from S14b (scifi, eightbit)
- Pictures: `docs/plans/s14/`: each look at 1440 and 390 px, every part pressed, and each look beside its nearest neighbour (rdr, rlx). Pedro looks at them.
- eightbit puts a control on cells of 16 px with `round()`; a browser from before 2024 does not know it.

## Open from S7b (grv)
- Pictures: `docs/plans/s7b/`: each part beside the app, the board in both modes, all nine looks. Pedro looks at them and at `docs/plans/s1-switchboard.html`.
- The tokens come from groovebox `design/tokens.json` (`bdc7257`, step S7c). `front_tokens.py --app grv <clone>` says if the app has moved on.
- `ui/tests/board-text.spec.ts` measures the room for the words in all looks, with no exception. rlx "Repeat" has 6.7 px to the edge of its button at 360 px, but the white line inside it takes 3 of them.
- The swap: the heavy looks are rlx, rdr and esc; grv is in the middle. On the slowest CI runners a single swap came near 200 ms before the repair in `board.js`.
- `docs/plans/s7b/grv.py <clone of groovebox>` wrote the markup. Since FIX-CD and FIX-E the markup in `ui/fronts/grv/` is the source: do not run the script on it (choice, field, sheet and slider are changed).
- The case of grv in the portfolio has the id `groovebox`, not `grv`.
- The field of grv has a scale with no needle: a look does not see the value of a field, and a needle on 24 would be wrong after one key.

## Open from S14a (minimal, fantasy)
- Pedro looks at `docs/plans/s14/`.
- CI compares a concept with the nine looks and the other concepts. The comparison with tern A, B, C was done by hand on 2026-12-23: the nearest is 55 % (minimal and tern B, the switch). `docs/plans/s14/minimal-beside-four.jpg`: minimal beside ram, portfolio, rstr and grv.
- An earlier `minimal` (one drop of blue ink in each control) is in the history of this step, commit 04fea13.
- Not seen: a real phone. Both use `:has()`, container units and `@starting-style`.

## Open from S8 (academy, rlx)
- Pictures: `docs/plans/s8/`, each part beside the app. Pedro looks at them and at `docs/plans/s1-switchboard.html`, now with all eight looks.
- The objects of academy are icons under CC BY 3.0 (`ui/fronts/academy/LICENSE-outlines.txt`). The credit is in the markup (`data-credit`) and in no visible words yet: the page needs one line for it, near the look.
- `docs/plans/s8/rlx.py` writes the markup of rlx: change a drawing there, not in the markup. `docs/plans/s8/academy.py <clone of learning>` wrote the one of academy; since FIX-CD and FIX-E the markup is the source (button, field and sheet are changed).
- rlx: the app has no word, so its face (Jersey 10) is a choice of the gallery. The crescent is whole here; in the app it stands half in the sea.
- A cloud machine measures a swap two to five times slower than a CI runner, also on `main`: read the time from the job.

## Open from S9
- The portfolio takes it (S10): the list of its changes is in the pull request of S9. Tried on a scratch copy: its `tools/switchboard.py` goes from 500 to about 340 lines and `templates/switchboard.js` from 95 to about 20. `held()` there forbids `style=`, and the markup of rdr and portfolio has it: the rule must leave the grid out.
- A look that is new or changed: build again and commit `ui/gallery/records.json`, or `ui/test_board.py` fails. `docs/plans/s1-switchboard.html` too.
- Pictures: `docs/plans/s9/`. The words of the page wait for Pedro's yes.
- A swap was over 200 ms on the cloud machine that built S9, and `main` too: the number in `records.json` is the one of the CI run.
- Not seen: a real phone, a screen reader.

## Open from S7 (portfolio, wado)
- Pictures: `docs/plans/s7/`, each part beside the app. Pedro looks at them and at `docs/plans/s1-switchboard.html`.
- The page of the portfolio: the look `portfolio` has no `case` in its `app.toml`, and `tools/switchboard.py` there takes the name of the look when `case` is not there and stops. It needs one line: a look with no case links to `/`.
- `docs/plans/s7/terrain.py` draws the land of `portfolio` with the site's own `tools/topo.py`. When the site changes how it draws land, run it again and put the lines in the four markup files.
- wado: the kanji are cut from the files of Noto Serif JP on npm (@fontsource): 16 signs in one file. A new kanji needs a new file.
- The tile answers an open toast in both forms: before the note (the check) and after it (the board).

## Open from S6
- Pictures: `docs/plans/s6/`, each part beside the app. Pedro looks at them and at `docs/plans/s1-switchboard.html`, now with six looks.
- rstr has no `design/tokens.json`. When the app gets one, `source.file` in `ui/fronts/rstr/design/gallery.json` names it, and the names leave `add`.
- For S7 and S8: a class on a place is all that reaches a live element, a `style` or another attribute does not. A drawing that goes out of a control needs a box of its own that cuts it, or the board test calls it too wide.
- WebKit on a runner: in the first page of a cold browser one of the first swaps takes 230 to 295 ms, one time; no look, order or shadow causes it (nine variants, 21 to 37 ms). The swap test logs that round and does not judge it. A real iPhone was not measured.
- A swap goes to each look in the tests now: with eight looks the test has 56 swaps.

## Open from S5
- Pictures of each part beside the app: `docs/plans/s5/`. Pedro looks at them and at `docs/plans/s1-switchboard.html`.
- For S6 to S8: the recipe is in `ui/lib/README.md`. Run the app at 390 px first; a part that it does not have takes the shape of its nearest relative (the switch of ram is its tick box, the pager of esc its breath ring).
- esc: the raised glass and the chosen place of the mode bar are less bright than in the app, so that white words reach 4.5:1 (the app has 3:1 to 4.4:1). The names and the reasons are in `ui/fronts/esc/design/gallery.json`.
- A swap is slower than with the first drawing: more elements and more words that take their size from the tile; the numbers are in the pull request (limit 200 ms). The next looks must not take more.

## Open from S2
- For S6 to S8: a new look has no line in `ui/front-known.json`, which is empty now. It passes the check or it does not merge.
- For S9: when the tiles of the board change, change `TILES` in `ui/front-check.mjs`. The board does not run a `front.js` yet; the check does.
- The check does not see WebKit, the opening and closing motion itself, "chosen differs in more than its colour", and rows and cards that hold a control: no grid part has one.

## Open from S1, S3, S4
- `docs/plans/s1-switchboard.html` is a copy of the built page for these rows only: delete it when Pedro has seen it. `docs/plans/s1/` and `docs/plans/s3/` have the pictures of the pull requests.
- WebKit, first paint of the board on a CI runner: 4.3 s in the first browser that draws a full page, then about 0.2 s for the same page in each new browser. With no shadows it is 0.1 s; gradients, fonts and transitions change nothing. So the seconds are the cold machine, and shadows are the one effect that costs. A real iPhone was not measured.
- Not seen: a real phone, a screen reader.

Release path built (`v0.26.0`, 2026-12-22, step P10): `release/`, in the template and in `drift/`. No repo uses it yet.

## Open from P10
- Pilot in `ram`: the steps are in the pull request.
- Not seen: a merge of a release pull request on GitHub (tag, GitHub Release), a signed bundle with the real key, a `fastlane supply` run.
- From the review, not repaired (not blocking): CRLF line ends are lost; `scripts/release/` is not in the guard's label paths and has no deny rule (`guard/` was outside step P10: add `scripts/release/` to the pattern in `guard.yml` and an Edit deny rule in `guard/settings.json`); esc, rdr and 4rk4d3 name their signing secrets differently.
- Play: the service account steps in `release/README.md` are marked unverified.
- `4rk4d3` keeps its app in `android-app/` and names its secrets `RLX_*`: it needs `android = "android-app/android"` and the four `ANDROID_*` secrets.

Skeleton complete (`v0.1.0`, 2026-12-21, step A4). Gate built with `GATE_TIER` rule (`v0.3.0`, 2026-12-21, step B1): `gate/`. Workflow templates built (2026-12-21, step B2): `workflows/` (`paths-ignore.md`, `full-nightly.yml`, `quarantine.md`). Narrative ledger and fact gate built (`v0.4.0`, 2026-12-21, step E1): `narrative/` (`ledger.py`, `factgate.py`, `extract.py`). Verify rule pack built (`v0.5.0`, 2026-12-21, step C1): `verify/`, 17 rules, each proved by a planted fault. Media kit stills built (`v0.6.0`, 2026-12-21, step F1): `media/` (`shots.py`, `card.py`, `sheet.py`, `icons.py`, `hashes.py`), 19 tests, two fixture runs give equal hashes.

Tokens built (`v0.7.0`, 2026-12-22, step G1): `tokens/` (`extract.py`, `contrast.py`, `build.mjs`), Style Dictionary 5 chosen.

Lean report built (`v0.8.0`, 2026-12-22, step H1): `lean/report.py`. First real run: esc, 13 findings, 4 of 2,307 lines, 1 duplicate block, 0 unused dependencies (after `npm ci`).

Board built (`v0.9.0`, 2026-12-22, step P5): `board/`. The `ram` pilot is open: convert `docs/BACKLOG.md` into `backlog/` files with no row lost (compare the full text of each row), then `board.py view`, `next`, `check`.

Motion built (`v0.10.0`, 2026-12-22, step F3): `media/motion.py`. First real run: esc, Relax, 6 s, 780x1688, MP4 744,356 bytes, WebM 190,713 bytes; two runs give equal hashes for all 180 frames. The clip is on branch `restructure/F3-clip` (for step F4), not on `main`.

Component kit built (`v0.15.0`, 2026-12-22, step G6): `ui/`. Ten components, 93 token names, token files for rdr, ram, esc and an example, a gallery, a check. No app uses it yet.

Showcase built (`v0.19.0`, 2026-12-22, step G3): `tokens/showcase.py`, one page for a token file; `extract.py` names the sets by what they hold.

## Open from G3
- The portfolio pull request waits until more systems have a token file; it pins the toolkit merge commit.
- `learning` and `groovebox`: extract again with `--force` to get true set names; the built CSS does not change.
- No repo declares `@pairs`, so no showcase passes or fails a pair. None names type sizes.
- `ui/gallery/build.py` and `showcase.py` are not joined.

Directions built (`v0.18.0`, 2026-12-22, step P9): `design/`. Three looks to four pictures, the lock of the winner, and the drift checks. No product uses it yet.

New design systems built (`v0.20.0`, 2026-12-22, step G7): `design/new-system.py`, a short direction file to a token file, gallery and three screens. No product uses it yet.

## Open from P9
- P2 (project template) copies `design/design-baselines.yml` to `.github/workflows/` and the `[smoke]` lines of `design/README.md` to `.agent/gate.toml`.
- Nobody has checked `design/capacitor-checklist.md` on a device, and the lines with **[?]** need an official document. capacitorjs.com was not open to the build session.
- `design-baselines.yml` has not run in a repo yet. Its artifact cannot be downloaded in a cloud session that blocks `*.blob.core.windows.net`.
- A sticky panel over text is a `rhythm` finding of `verify/`.

## Open from G6
- Pedro looks at the gallery (`ui/gallery/`, pictures in `ui/gallery/shots/`) and says which look is right.
- Names that the three looks ask for and the contract does not have: pressed ground (rdr), line between tabs and border of a tab (ram, rdr), text size per component (rdr, ram), border and shadow of the segmented ground (esc). Add a name only when an app adopts the component that needs it.
- esc: white text on its teal ground is under 4.5:1 in many places. This is the look of the app today, not a fault of the kit.

Contrast repaired (`v0.11.0`, 2026-12-22, step C3 repair): `verify/` computes the HTML text that axe leaves undecided. On the portfolio site 0 findings; what is left not measured is SVG text only (3,544 cases on 12 pages). To unblock C3, pin the portfolio to the merge commit of this step. Repos that copied `workflows/full-nightly.yml` need `include-hidden-files: true` on their ledger uploads.

Guard built (`v0.14.0`, 2026-12-22, step P6): `guard/`. Tried on a local copy of `ram`: `verify.sh` 41 to 48 s with tests, 0.1 s docs only; on `rdr` 1.7 s.

Fact gate gaps closed (`v0.17.0`, 2026-12-22, step E1 gaps): `narrative/`. What it still does not see is in `narrative/README.md`. The portfolio takes it with new copies of `extract.py` and `factgate.py` and new pins.

## Open from P6
- The pilot is in `ram` (its pull request 7). `gate` works: 89 s for code, 5 s for docs. `guard` needs the policy that `guard/ruleset.sh --apply ram` makes: Pedro's laptop, `guard/README.md` step 6.
- Then a second pull request in `ram`: the new `full-nightly.yml` and `dependabot.yml`, `install.py` again.
- Only GitHub can prove: the policy, `guard` red without the label and green with it, a blocked merge, Windows Git Bash.
- This repo does not run the guard on itself. Dependabot for `guard/files/.github/workflows` and `workflows/` needs an entry in this repo's `.github/dependabot.yml`.
- A file that is only in `gate.shared` still plans "nothing" (`gate/gate.py`).

## Open from F3
- esc's hook is an open pull request (branch `restructure/F3`): the app ships it, so Pedro merges it. Until then, record esc from that branch.
- A 6 s clip at 780x1688 takes about 2 minutes on 4 cores.

Board fixes from the review (`v0.13.0`, step P5): `board/`. `ram` keeps a copy of `board.py` in `.agent/`; copy the new one after the merge.

## Open from H1 (for adoption in a repo)
- Run `npm ci` before measuring: without `node_modules`, knip reports command-only devDependencies.
- The budget in the report is a proposal; a person copies it to `.agent/profile.toml`.
- `full_minutes` needs a `.gate/ledger.json` from a full run; the ledger does not record the tier.

## Open from G1 (for adoption in a repo)
- The portfolio's dark pairs `--hi-fg/--hi-bg` and `--stamp-fg/--stamp-bg` have a transparent ground: add `"under": "ground"` to both after extraction.
- All tokens are `primitive`: a person accepts or refuses the semantic names in `tokens-report.md`.
- The builder prints the custom properties only. `color-scheme` and all rules stay in the repo's CSS.

## Unblocked toolkit steps (tracked in vault `system/restructure/RUNSHEET.md`)
- `C2` — Old and new verify side by side in portfolio; agreement table (C-laptop, Sonnet). Portfolio config: `verify/README.md`, "The portfolio's old thresholds".
- `C4` — Inventory of learning's 4,459-line verify (G-cloud, Neon).
- `F2` — Pilot the stills in ram; hash check of the icons (C-cloud, Sonnet; needs D1 too).

## Open from B1 (for B3/B4; decided 2026-12-21: the `GATE_TIER` rule, `gate/README.md` step 3)
- rstr: `vitest related` on one engine file selects every test file (51 min); the row gate cannot meet 10 minutes there without a seed count for the unit tests too. See `gate/adopt/rstr-measure.md`.
- rstr: the 20-seed tier fails smoke part `e1` on its layer-share ceilings (calibrated at 200 seeds; at 200 it passes). See `gate/adopt/rstr-measure.md`.

## Open from C1 (for C2)
- contrast: the rule (axe, and the pack's own computation) takes 3:1 for large text (24 px, or 18.66 px bold); the old tool took 4.5:1 for all text. A large text between 3:1 and 4.5:1 is an expected "old yes, new no" row.
- rhythm: the pack's default is 6 px (the brief); the portfolio's old tool used 16 px. C2 must set `thresholds.rhythm: 16`.
- targets, console, print are new rules: the old tool has no column for them.
- motion runs once per theme at every width with one screenshot pair at the last width; the old tool took a screenshot pair at every width.

## Open from F1 (for F2)
- Chromium: pip's Playwright 1.66.1 wants Chromium revision 1260; this cloud ships 1243. `common.browser()` falls back to `/opt/pw-browsers/chromium`. CI installs the matching build with `npx playwright install`.
- Read-only look at the old per-repo scripts (`ram/tools/play-shots.js`, `groovebox/tools/shots.py`, ...) was not done: those repos are not attached. F2 and F6 must check each screen list against them.

Drift page built (`v0.21.0`, 2026-12-22, step P7): `drift/drift.py`; the job `gate` has time limits.

## Open from P7
- After the merge, each repo with the guard is behind: `guard/install.py`, label `guard-change`. Their `full-nightly.yml` copies need the new template for the budget check.
- The time limits are not yet seen on GitHub Actions in a repo with the guard.

Token CSS check built (`v0.23.0`, 2026-12-22, step G4): `tokens/check.mjs` (build and check in one file), `tokens/capture.mjs`. Recipe: `tokens/README.md`, "Adopt step 2".

## Open from G4
- `rdr` has its own `tests/tokens.test.mjs` and proof script; replace them with a copy of `check.mjs` and a states file.
- `design/README.md` still lists `style-dictionary` in a product's `devDependencies`; nothing needs it. `design/check.py lint` compares `design/tokens.css`; an app that ships the CSS has it outside `design/`.

Gaps of the pilot closed, and `template/adopt.py` (`v0.25.0`, 2026-12-22, step P12): one command for an old repo. `CHANGELOG.md` lists the eleven repairs.

## Open from P12
`adopt.py` on scratch copies (not pushed), 22 Dec 2026. "By hand" counts the lines of DECIDE BY HAND without the two that every repo has (router text; commit and ruleset).

| Repo | What `adopt.py` did | Stays by hand | Gate, seconds |
|---|---|---|---|
| 4rk4d3 | template (web, Android: `android-app/capacitor.config.json`), guard, board 20 files (12 inbox, 8 done), `gate.toml` from the six-program check, profile, scripts `gate` and `tokens:check`, changelog | 7: board states; named files; the repo's own check counts every shipped file, so it fails on the new ones; nightly | 171, red: the repo's check of its file list |
| esc | template (web, Android), guard, board 12 files, `gate.toml` (`npm test`), profile, script, deploy filter in 2 workflows, changelog | 10: board states, 8 rows of "For Pedro"; actions not pinned in the 2 changed workflows; step G4 for the tokens; nightly | 6.3, green |
| wado-ryu | template (web), guard, profile, deploy filter, changelog | 9: no backlog file (the profile names `docs/PLAN.md`), no check, so no `gate.toml`; `**/*.md` in the filter; hand-off; pins | no gate: the repo has no check |
| groovebox | template (web, Android), guard, board 182 files (101 inbox, 81 done), 5 globs added to its `gate.toml`, profile (the gate command was a clone of the toolkit), script, deploy filter in 2 workflows, changelog | 9: board states, the bundle table is an index, 2 sections for Pedro; 73 files in no list; pins; step G4 | over 700, stopped (unit step 181) |
| portfolio | template (web), guard, board 101 files (67 inbox, 34 done), `gate.toml` from the four-program check, profile, script, deploy filter, changelog | 14: board states; named files; `design/**` and `**/*.md` in the filter (the site is built from them); an older `tools/gate.py`; pins; nightly | 342, red: one test of the repo fails on its `main` |
| learning | template (web), guard, board 86 files, `gate.toml` from the three-program check, profile, changelog | 13: its own `design/README.md`; board states, 3 tables; named folders; no `package.json` for the token check; nightly | 5.3, green |
| rstr | template (web), guard, board 218 files (170 inbox, 48 done), `gate.toml` (`npm run check`), a first profile, script, deploy filter, changelog | 16: no `AGENTS.md`, `CLAUDE.md` has the rules; board states, the bundle table is an index; `docs/**`, `design/**`, `**/*.md` in the filter; pins; nightly | over 700, stopped |
| shomen-engine | template (web), guard, profile, a first changelog | 6: no backlog, no check, hand-off, nightly | no gate: the repo has no check |
| shomen-sports | template (web), guard, `gate.toml` from the check, profile, a first changelog | 8: the check needs a server on port 8000, so the gate fails; no backlog; named files; hand-off | 3.8, red: no server |
| bielsko26 | template (web), guard, a first profile, `CLAUDE.md`, deploy filter, a first changelog | 11: no `AGENTS.md`, no backlog, no check, hand-off, pins | no gate: the repo has no check |

Gate seconds: the first full run of `gate.py` after the adoption (`package.json` changed, so every step runs), on a cloud machine with 4 cores, one repo at a time. A red gate here is a test of the repo or a thing that this machine lacks, not the adoption. The two that did not end in 700 seconds (groovebox, rstr) need a look at what the row gate runs before the check `gate` is required.

All ten: a second run changed nothing; `install.py --check` OK; no line of a backlog lost; nothing written outside the repo. ram (has the guard already), as an extra: `gate.toml` and profile completed, deploy filter in 3 workflows, full gate 62 s, green. rdr from its `main`: the same files as the pilot's branch, less what a person wrote (`AGENTS.md`, `README.md`, `docs/RUN.md`, `docs/NEXT.md`, the fix of `screen.js`, the two tests, the states of the five rows).

Where a workflow changed, the check `gate` reads all of it with actionlint and zizmor. zizmor fails in esc, wado-ryu, groovebox, portfolio, rstr and bielsko26 until each `uses:` is pinned by commit: `adopt.py` names the files.

- The recipe for the roll-out: `template/README.md`, "An old repo takes the pipeline". In short: branch, `adopt.py`, work the list DECIDE BY HAND, `npm ci` and `sh scripts/guard/verify.sh`, commit, pull request.
- Each repo that has the guard (ram, rdr) is behind after v0.25.0: `guard/install.py` again. rdr then has `tools/tokens.mjs` in its lock.
- `adopt.py` reads a row as a top-level list item or a table row. It does not know which table is an index of other rows (rstr, groovebox: the bundle table), and it makes each open row `inbox`.
- A repo whose check needs a server (shomen-sports) or Python Playwright (4rk4d3) gets a `gate.toml` that fails until the check can run on a clean machine.
- `drift.py` now names a guard repo with no nightly run. The vault's profile format does not know `[on_purpose]` yet.
- The vault's router text is not in this repo: `adopt.py` cannot repair `AGENTS.md`. `drift.py --fix` does, with the vault.
- Gap 12 (`v0.25.1`): the nightly run moves the toolkit out of the workspace. groovebox and ram copy `workflows/full-nightly.yml` again (keep their `TOOLKIT_REF`). `drift.py` does not compare that file with the toolkit: a candidate for the guard's lock.
- Open in `tokens/capture.mjs`, from the G4 workers, not worked: `--diff` runs out of memory on 264 files; one failed state stops the run and there is no resume; blur layers give pixel noise.
- `v0.26.1`: five gaps from rdr on v0.26.0 (`CHANGELOG.md`). Open after it: `adopt.py` pins only the actions that the toolkit's own workflows pin, and only the same major version; the secrets of rdr, esc and 4rk4d3 must be saved again under the four `ANDROID_*` names (Pedro: a value cannot be copied); a `versionName` with the run number is changed by hand in each app.
- `.gitleaks.toml` comes with the next `install.py` in a repo (rdr, ram): then rdr's line in `.gitleaksignore` can go. `drift.py` does not ask for the file.

## Plan: the library as a public design system (2026-12-24, step DS, documents only)
- `docs/plans/2026-12-24-design-system.md`: the verdict on the proposal of five points, the guide form with two worked examples, theming, install, the holes, the rights, five steps (DS-1 to DS-5, about 11 sessions) and five questions for Pedro. Nothing is built. No step starts before his answers.
