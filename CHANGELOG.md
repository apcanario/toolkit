# Changelog

## 2027-01-02 — Work in this repo runs with no leader since January 2027 (no version)

## 2027-01-02 — The repo has its own backlog (no version)
- **`backlog/items.csv` holds each open item of toolkit, armory and devops,** best first, with a size for the usage estimate. How to take, close and add one: `backlog/README.md`. They come from `docs/NEXT.md`, `ui/product/BACKLOG.md` and the plan for the MVP of armory.
- **Not checked:** most items come from notes, and the column `proof` says so.

## 2027-01-01 — The check with forced colours has a fixed day (no version)
- **`ui/forced.mjs` opens its page on 28 December 2026, and the time runs.** The example month is December 2026, so from 1 January no day was "today", `aria-current` was not asked, and the check `design` was red for each pull request.
- **`docs/plans` is not in the archive of the repo** (`.gitattributes`). Who takes toolkit as a package gets 10 MB and not 225; a clone has all as before.

## 2027-01-01 — The records say what is true (no version)
- **`docs/NEXT.md` begins with the state and the order of work.** Notes that are done, double, out or part of an open row have that at their end, with the day. The sections of 21 to 24 December have one note for all. No text is taken out, and no code is changed.
- **`README.md`:** the row of `ui/` and the line on the tags. **`ui/product/BACKLOG.md`:** the line on words with more than one plural.

## 2026-12-30 — AR-24.8: academy, fantasy and tube are drawn by the base, from their values alone (no version)
AR-24.8 · 2026-12-30 · 13:21 to 18:00 UTC · 271 min, no work from 13:44 to 13:52
- **All 142 components in academy, fantasy and tube on the board.** Before, 53 were drawn by hand and 89 were missing. Each has one `theme.css` that is names and no rule, and the one markup of the library. So a change between seven themes is one line, on the board as in an app.
- **The look changed.** The ornaments by hand went (reliefs, arches, the land in lines). Each keeps its faces, its ground, a large main key, its titles and one loud colour. In academy what is on is ink, and red is for the main key.
- **Eight themes are left:** scifi, eightbit, minimal, wado, rdr, rlx, ram and rstr. The parts, their size and the steps: `docs/plans/ar-24-8/README.md`. `table.py` measures it, `move.py` moves a theme.
- **Three tests ask more:** `test_base` holds that the three have names alone and draw all; `forced.test.mjs` asks the themes of `ui/concepts/` that have a `theme.css` too; `test_undrawn` lets none of the 89 come back.
- **For all themes, small:** in `own-columns` the minus and the plus are 2 px thick, for a line of 1.5 px was weak between two pixels; a repaired line of the list in a `form` has more ink; `large-number` goes in two columns from 7em, not 7.2em. The frame of the focus on the title of `page-head` stands 1 px from it, not 4: in a dense head it cut the words. Two names more, and nothing changes when a theme does not say them: `--a-breath-wide`, the width of the words in the breath ring, and `--a-stroke-time`, for a face so thin that the dashes of an empty time are less than a pixel. The frame of the focus on an open tile of `tiles` has the ink of its words.
- **The front check of the three has no fault,** and seven lines went out of `ui/front-known.json`.

## 2026-12-30 — AM-13: armory 0.7.0 (the library; no version of the toolkit)
AM-13 · 2026-12-30 · 16:34 to 17:01 UTC · 27 min
- **The version:** `ui/product/VERSION` is 0.7.0, and "Unreleased" of `ui/product/CHANGELOG.md` became `[0.7.0]`. The text of the release, and the address of its form: `docs/plans/ds-5/release-0.7.0.md` and `release-0.7.0-form.txt`, made by `form.py` beside them, which stops at a sentence that the changelog does not have.
- **The `take.py` of 0.6.0 stops at this version.** An update with it left out `lib/draw/`, which seven instruments import, and took eight scripts of a theme away that a page imports. The list of armory has form 3 now, which it refuses: with a tag it gives the address of the new one, with a folder it says only that the list is none. The new one reads all three forms.
- **What breaks for a user of 0.6.0:** 45 markups to copy again in 14 themes. Tried with all names of 0.6.0 in 15 themes, updated to a build of this branch: no file gone, no export gone. Each component with its old markup, dot by dot on the old and the new library: in the ten themes of values the 45 are as before, in rcl, esc, portfolio and grv they have lost their drawing, and in rstr nothing differs.
- **The changelog of the library lacked** the components for React, the names of a theme that are gone from `[data-cell]`, the drawing that lies over CSS of a user, the new character of four themes, and three faults that are repaired. Two notes of work in it are gone.
- **Texts that one markup for all made wrong:** the README, "Themes", "Your first component", the steps for an agent and the page of the example app said that `slider`, `pager`, `card` and the instruments have a markup for each theme. The backlog said that words are cut at 200 % in seven components: asked again in four themes, none is. The review found the title of `thread`, which the check does not see on its wider page; that is in the backlog, and out of the changelog.
- **The page of the README** has room between its components again: its rule asked for a `[data-cell]`, and there is none any more.

## 2026-12-30 — TK-68: the test of React does not hang on the light of a hit (no version)
TK-68 · 2026-12-30 · 16:20 to 16:47 UTC · 27 min
- **The fault was in the test.** A hit of `bands` shines for 1.4 s, and now and then its clock ended between the two pictures that the test compares. React takes nothing back: an app that draws again in that moment keeps the light.
- **The clocks stand while the test compares,** for all components in one place (`STAND` in `ui/tests/lib-react.spec.ts`). `handpan`, `copy` and `hidden-controls` had the same fault.
- **The test sees more:** `hidden-controls` and the words for a screen reader were left out because of their clocks, and are compared now.
- **The proof:** `node docs/plans/tk-68/prove.mjs` is red before and green after, and finds two planted faults.

## 2026-12-30 — AR-27: menus, spacing and long texts in 14 themes (no version)
AR-27 · 2026-12-30 · 12:17 to 16:15 UTC · 3 h 41 min, and 17 min parked
- **One way to navigate on a phone:** a button of three lines (`data-sign="menu"` on a tool of `top-bar`). `data-menu` on a fold of the bar and `data-over` in `side-nav` say which places the menu takes over while it lies over the page.
- **8 px between two things to press,** from one name of the theme, `--a-press-gap` (4 px dense): the bar, the side menu, menus, tools, pages, the rows of a table, the feet of `dialog`, `side-panel` and `small-question`. A row of a table with ticks is 8 px higher.
- **A long text in `work-table` wraps, and its column takes the free room.** Only with the button `whole` is it cut until one presses it.
- **A check** (`ui/tests/fit.ts`) finds a text that is cut or runs over its box or its neighbour, and keys that stand too close: 14 themes, three widths, and words 40 percent longer. Before: 316 kinds of fault in the example app. After: none.
- **The front check measures the drawn box of a tick in `pick-rows`,** as in `own-columns`. It measured the 44 px round it, and was right only because the line of the row touched them. A weak tick is planted for it.
- **The check for high contrast looks at grey letters** (`launch` in `ui/forced.mjs`). GitHub smooths letters in colour, and Chromium did so in one picture and not in the next: a day counted for a state that is drawn, and a tick for none.
- **Two tests, after AR-25 came in:** the test of "Your own" gives `own-columns` the room of two columns, so each word of its table is seen; and `lib-room-for-words` removes each of its folders one time, also when a worker comes back to the file.
- **Contracts:** `top-bar`, `side-nav`, `work-table`. Nothing went away.
- **Pictures and decisions:** `docs/plans/ar-27/`.

## 2026-12-30 — WP-4: armory has its icon (no version)
WP-4 · 2026-12-30 · 14:41 to 15:41 UTC · 43 min, no work from 15:19 to 15:36
- **The icon stands at the root of armory-kit.com:** `favicon.ico`, `icon.svg`, `apple-touch-icon.png`, two sizes and one with a margin for a phone, and `manifest.webmanifest`. The files are in `ui/docs/icons/`, and `at_home()` copies them. Each page asks for them, and `404.html` from the root.
- **A search engine reads of the site and of the library** on the home alone (JSON-LD), in the words that the home has already.
- **Only with `--at-root`.** The examples in `try/` and a site in a folder of another one keep the empty icon.
- **`check.py` holds it:** each file as it is in `ui/docs/icons/`, the four lines of each page, and the words for a search engine beside those for a person. Eleven planted faults, each found.
- **`ui/product/build.py` lets these files out** by their names. A picture with another name is still a fault.
- **Weight:** a full Chromium asks for the icon, 0.6 kB, and the headless one of GitHub does not. With it a page of a component came to 89.9 kB with gzip and "Foundations" to 29.5, and the test, which rounds, was red at 90 and 30. No limit went up. The scripts of the site go out without the room at the start of a line, without types and without the reason of an empty block (`bare()`), and `site.css` without the room beside a brace or a colon. Now it is 89.3 before and 89.4 after for a component, 28.9 and 29.2 for "Foundations". A parser finds the same scripts, and the browser the same rules.

## 2026-12-30 — AR-25: a theme from values alone draws all components (no version)
AR-25 · 2026-12-30 · 14:19 to 15:30 UTC · 32 min, no work from 14:48 to 15:02, from 15:04 to 15:12 and from 15:13 to 15:30
- **"Your own" in "Make your kit",** and the page begins with it: a colour, a ground, corners, lines, spaces, letters, a typeface. The base draws each component from these values, and the page shows them by their group, by day and by night. The finished themes are there as before.
- **The kit has all components,** each with the one markup, no class and no box. `index.html` shows them all, and what gets its data from an app has a small example.
- **The theme is one file,** `look/theme.css`, with its typeface in `look/fonts/`. Another theme takes its place, and the rest of the kit is the same but for the two texts that tell of it.
- **The words of all components are measured** in pixels with two themes that are hard to read, in `ui/tests/lib-make.spec.ts`.
- **The plan** for the short code, the command and the comparison with shadcn: `docs/plans/ar-25/README.md`.

## 2026-12-30 — MP-1: the Minto Pyramid Principle in each repo (no version)
MP-1 · 2026-12-30 · 13:29 to 15:12 UTC · 17 min, and 1 h 26 min parked
- **The rule:** all text for Pedro has the main point first, then at most three points, then the proof under each. It is rule 9 of the router text in `template/files/AGENTS.md.jinja` and a line of its own in `AGENTS.md` here, so a new product has it from the start.
- **`drift/` asks each repo for it,** word for word, in the router text or as a line of its own, also a repo with `waits`. `--fix` adds it; in a repo with `waits` it adds only that, and no router text or `CLAUDE.md`. A repo that must not have it stands in the config: `text = "<reason>"` under `[repo.on_purpose]`.

## 2026-12-30 — TK-66: a value in a row, a level in the breath ring, a plate as the hit, pictures in a choice (no version)
TK-66 · 2026-12-30 · 13:42 to 14:51 UTC · 69 min
- **`row`:** `data-el="value"` in the button of a row is what a setting is now. With `aria-haspopup` it has a sign after it; `aria-expanded` gives it a ground while its place is open.
- **`breath-ring`:** `data-el="level"`, a meter that stands still behind the ring. `follow()` reads `level`, 0 to 1.
- **`handpan`:** `data-hit-as="plate"`: the field is lit to its edge and goes back. The round field was the target already.
- **`choice`:** `data-el="picture"` and `data-el="name"` in each item: equal cells, and with `data-many` a tick on the picture.
- **No new component, no new name of a theme.** grv has one rule of its own: a round key with the tick, for its lamp was lost on a picture. Four examples in the documentation, tests in the 14 themes of the base, `docs/plans/tk-66/`.
- **The front check knows three states more** (`opens`, `open` of a row, `level` of the ring), as it asks for each new state of a contract. `ui/tests/lib-row.spec.ts` and `lib-breath-ring.spec.ts` look at them.
- **The tiles of the board keep their markup,** and no limit is another one. 56 pictures of the old markup in 14 themes are the same as before, pixel by pixel (`docs/plans/tk-66/same.mjs`).

## 2026-12-30 — TK-64: the unit jobs do less work (no version)
TK-64 · 2026-12-30 · 08:37 to 14:16 UTC · 270 min, no work from 12:32 to 12:37 and from 13:12 to 14:16
- **The tests of the template** copy the toolkit into a scratch repo without `docs/plans` (280 of 320 MB): on one machine 823 to 426 s for the 80 tests of `template/`.
- **The front check of the looks is in three shares** (`node ui/front-check.mjs --apart --share gate|design|verify`), and the planted faults run in six parts. The four `units` jobs and the job `design`, which had room, have them. No line of `.github` changed, no limit, and nothing is skipped.
- **`forced.test.mjs` moved** from `ui/` to `verify/`; the job `design` starts it.
- **The job `design` takes about 13 minutes** and no more 3.
- The cause, the seconds and what lost: `docs/plans/tk-64/README.md`.

## 2026-12-30 — AR-24.3: the components for React, made from the contracts (no version)
AR-24.3 · 2026-12-30 · 09:14 to 13:47 UTC · 168 min, no work from 10:24 to 10:43, from 11:26 to 12:12 and from 13:03 to 13:43
- **165 components for React,** each with its types and an example on its page of the documentation. `node ui/react.mjs` writes them from the contract and the markup, and no hand does. `harmony-pad` has no component of its own: it is the markup of `touch-pad` with lanes, and `TouchPadLane` is there.
- **One markup:** a component is one element of the markup, `Tabs` and `TabsTab`, and the script of the library does the rest. In a test all of them, drawn on a server and taken over in strict mode, give the markup of the page without React.
- **Values and events:** `onPartchange` tells what a person does, the attribute writes the value, and the value of the app counts. Three new keys of `types` in a contract say it: `value`, `given` (data as a prop, `fill={...}`) and `tags`.
- **What draws on a canvas** draws again when the app does: `radar`, `bloom` and `strip` take `feed={part => ({ ... })}`, and `scenes` runs from the moment that its canvas is there until it goes. `ask()` of `feed` is given the part, so it can say its size.
- **`bloom` takes a value that the app writes into its ranges.** Before, the next look at the page took it back.
- **`ui/check.mjs` is red** when a contract, its markup and its React part differ, and when an element has no component. 16 planted faults, each found.
- **`take.py --react`** brings them into `lib/react/`. React is needed there alone: a page without it loads nothing new.
- **The library, for each page:** no script stops any more when a server without a document reads it, and a component whose file comes after `mount` is heard.
- **After a blind review:** an app that answers with another value has that value; a box that comes into the page later has its data; a shadow root is let go; `onChange` hears a step also in a field that keeps its own value. The files of an `upload` stay when an app listens for `onChange`; `scenes` runs in strict mode too, and `off()` lets go of the window; a `bloom` that gets more lines and a higher value in one drawing has both.
- **Documentation:** "Use in a framework" has React, Vue and Svelte. There are no components for Vue and Svelte.

## 2026-12-30 — AR-29: the character of rcl, esc, portfolio and grv comes back (no version)
AR-29 · 2026-12-30 · 10:43 to 13:01 UTC · 138 min
- **Each of the four looks has three things again:** large titles, its main key and one ornament. rcl: thin letters, an ink slab, the globe of points. esc: a narrow serif, the green pill, the round dial of porcelain and a ball of glass. portfolio: heavy capitals, the wide orange key with an arrow, the land in contour lines. grv: a key with lamps, violet in a form, and a dark window with a sequencer. Pictures before AR-22, after it and now: `docs/plans/ar-29/`.
- **CSS of the four `theme.css` alone.** No markup, no class and no script. The components are higher where the picture before was: a card, a slider, a pager.
- **Three names more in the base,** for the art of any theme: `--a-art-1`, `--a-art-2` and `--a-art-room`. The base draws nothing with them.
- **A main key is large where it stands alone on the page or in a sheet.** In a component, or after another key, it is as high as those beside it. An app that wants it as before writes `--a-main-high: initial; --a-size-main: initial`. A narrow column of an app needs `container-type: inline-size`, or the letters are those of a wide window.
- **Four tests know what is new.** `test_base` lets a theme read the three names that a script writes (`--at`, `--sphere-grip`, `--sphere-in`) and wants the three names for art to be used by a theme; `test_take` knows the same three; `test_world` lets a theme draw under the ball; `lib-ink` asks its question in rcl, for in grv the canvases stand in a window that is dark in both modes.
- **"Make your kit" brings the place for art.** No look had asked for it, so a kit that is opened from the disk had no `art.js`, and its page said so in the console. A kit also names the parts with art at the root of its page, for there `core.js` asks (`ui/make/pack.js`, `ui/make/build.py`, `ui/tests/lib-make.spec.ts`).
- **Not back:** what the canvases of `radar`, `bloom` and `strip` drew by hand. It needs a `draw.js`, and the board has no place for one (`docs/NEXT.md`).
- **No limit is another one.** A change of look at CPU 6x with the ball in view takes 99 to 106 ms in the four on GitHub, and 200 are allowed.

## 2026-12-30 — AM-11: armory at an address of its own, armory-kit.com (no version)
AM-11 · 2026-12-30 · 11:40 to 12:15 UTC · 35 min
- **`SITE` is `https://armory-kit.com/`,** and with it the sentence for an AI on the home, on each component and in the README of armory. The address before, `systems/library/` of the portfolio, stands in no file any more but in old plans. The sentence waits for the yes of its owner.
- **`write_site(at_root=True)`** (`ui/docs/build.py --at-root`) writes what a site at a root needs: `CNAME`, `sitemap.xml`, `robots.txt`, `404.html`, `link.png`, and in the head of each page its address, a title, a description and a picture for a link, the mark against text and data mining, and the way to the privacy page. `ui/product/build.py` asks for it; a copy in the folder of another site is as before.
- **`docs/CNAME` comes with each version.** GitHub Pages reads the domain there, and a version writes `docs/` again. A test holds it.
- **`check.py` knows such a site by its `CNAME`** and holds all of this; 11 planted faults, each found.
- **The page for a wrong address** comes in any folder, so its addresses begin at the root. Pressed at 390, 1024 and 1440 px, light and dark, from two folders down.
- **The picture of a link** is the handpan in four themes, made by `ui/docs/link.mjs`.
- **What is weighed is what goes out:** the tests in the browser read the site with its new head. It took a page of a component from 89 to 90 kB. No limit went up: six remarks at the end of a line of code, which the build could not take out, have lines of their own now, and the page is at 89 kB.

## 2026-12-30 — AR-32: layout and the text of a page, `stack`, `grid`, `prose` (no version)
AR-32 · 2026-12-30 · 05:26 to 11:20 UTC · 309 min, no work from 07:15 to 07:26 and from 10:09 to 10:43
- **`stack`:** things under each other, or side by side on as many lines as they need, with the same space between two. `data-way="row"`, `data-gap`, `data-align="start"`, `data-spread`.
- **`grid`:** as many equal columns as have room. `data-min`, `data-gap`, and `data-wide` on a cell.
- **`prose`:** the own text of a page by its native elements: headings, paragraphs, lists, a quote, code, small text, links. A component in it keeps its drawing.
- **The divider** is a native `<hr>` in `stack` or `prose`. Before, `menu`, `toolbar` and `text-editor` had a line of their own, and nothing else had one.
- **CSS alone, no script.**
- **In a stack,** a table, a chart, a toolbar and the like, which have no width of their own content, get one. A plain `<hr>` divides, h4 to h6 are told by their weight, and paragraphs keep their space in lists and sections.
- **The components that AR-22.4 moved to the base** keep their width in a row of a stack: seven names more in `stack.css`, and the test asks each of them in the four themes.
- **What the rules cost:** 5, 3 and 20 selectors in the base.
- **Pictures:** `docs/plans/ar-32/`; decisions: its `README.md`.

## 2026-12-30 — AR-22.4: the last twelve shared components, and one line for each client (no version)
AR-22.4 · 2026-12-30 · 08:00 to 10:11 UTC · 131 min
- **Twelve components have one markup:** `bloom`, `handpan`, `harmony-pad`, `radar`, `scenes`, `sphere`, `sphere-swap`, `strip` and `touch-pad`, and the last three standard ones, `slider`, `pager` and `card`. So all 74 shared components have moved. The four themes have no markup of their own any more, and a test holds that (`test_each_component_has_moved`).
- **A client changes one line,** and that is true for each component. A page with radar, bloom, strip and ball changes from rcl to esc by its one line, at rest, with no reload (`ui/tests/lib-ink.spec.ts`).
- **The base draws on a canvas** with the names of the theme: `ui/lib/draw/ink.js` and one small script for each. An app gives no drawing; `wear()` still puts one of its own there. A change of look, of mode or of a name starts a transition of 1 ms on the canvas, and that asks for one picture.
- **A theme draws an instrument itself** with its `draw.js`: `--a-ink-by: theme` and `export const instruments = { ... }`.
- **The handpan and the two pads have no canvas:** CSS draws them.
- **`scenes`** takes the colours of the theme when the app gives none, and draws a plain scene when the app names none (`coloursOf()`).
- **An app made with 0.4.0 stays as it is:** its markup stands in a `[data-cell]`, and there the base draws nothing.
- **`take.py`** brings `draw/` with an instrument. An app that takes a newer version and copies the one markup no longer needs `look/radar.js` and its like, and the four themes do not have them any more.
- **Ornaments** that went away: `docs/plans/ar-22/ornaments.md`, 23 lines more. The old files are in `docs/plans/ar-22/by-hand/`.
- **No limit is another one.** A change of look at CPU 6x with the ball in view takes 124 to 134 ms in the four, and 200 are allowed.

## 2026-12-30 — TK-62: why a page of the board stood still (no version)
TK-62 · 2026-12-30 · 07:37 to 09:35 UTC · 101 min, no work from 09:18 to 09:35
- **A fault of Chromium, and not of rlx.** It paints the tiles of a page on the threads that V8 collects its garbage on. When both come at once, tiles are left undone, and the page waits for them for good. Made to hang on Chromium 159 and 161; minimal and wado hang too (`docs/plans/tk-62/README.md`).
- **The proof:** in 31 of 31 hangs on GitHub a collection came within 5 ms after the tiles were given, and in pages that do not hang that is so for 3 of 100. rlx as it is: 21 hangs in 1,697 opens; with V8 on one thread: none in 1,861, side by side in the same jobs.
- **`swap-layout` and `lib-docs` keep out of its way:** V8 collects on one thread there. No question of a test and no limit changed, and no look.
- **The log of a page that hangs is read when it falls silent,** not when the test is red: by then the trace had lost what the main thread did. It counts the tiles that were left undone, and names what each thread waits for.

## 2026-12-30 — TK-65: `board` runs in six parts (no version)
TK-65 · 2026-12-30 · 09:05 to 09:12 UTC · 7 min
- **The job `board` of `ci.yml` has six machines in the place of four.** In the five green runs of main before it a part took 11.4 to 19.8 minutes, and 15 are allowed. No other line of `.github` changed, and no limit.
- **The parts are cut again** by the seconds of five runs of main (`ui/tests/times.json`), and seven files of tests that had no time have one. By the times of the main run on `dc6d1f05` each part has 1,029 to 1,188 seconds of tests, for two workers. With the old seconds it was 936 to 1,347.
- **The same tests:** 4,193 in the list, and each one is in exactly one of the six parts. The minutes on GitHub are in the text of the pull request.

## 2026-12-30 — AR-33: chat parts, a list of messages and the field to write one (no version)
AR-33 · 2026-12-30 · 06:22 to 08:30 UTC · 119 min, no work from 07:14 to 07:23
- **`message-list`:** the messages of a talk, each with its writer, its time and how it stands: on its way, not sent with a way to send it again, or still growing word by word. Mine and theirs differ by side, name and ground. A day line. The list stays at its end for a person who is at its end, and else a key says that there are new messages. To a screen reader it is a log that says each new message one time, a growing one when it is whole. The words are text, and the component sends and saves nothing.
- **`message-field`:** the field grows with its words, Enter sends, Shift and Enter make a new line, and Enter does nothing while a person composes letters.
- **Drawn in rcl, esc, portfolio and grv** by the base alone: 28 rules, and no line in the file of a theme. No drawing of another component changed (`docs/plans/ar-33/README.md`).
- **Left out,** for armory has it: a menu on a message, copy, the face of a writer, upload, names with `@`, comments, history.
- **After a blind review:** a history that comes, or a list drawn again, is read out to nobody; older messages at the top keep the place; the field follows a value that the app writes, after `sync()`; messages that come fast are all heard; the focus stays when a key goes; "New messages" goes when nothing new is left; Arabic runs from the right; a long name breaks.
- **Tests:** 52 in the browser and 36 planted faults, each found.

## 2026-12-30 — TK-63: the red test of the browser that does not start says why the next time (no version)
TK-63 · 2026-12-30 · 07:37 to 08:03 UTC · 12 min, no work from 07:48 to 08:02
- **The cause of the one red is not found** (pull request 222, job 163103569742: code 0 and not 2, after 12.4 s where a green run takes 1.4 to 2.2 s).
- **It is not speed.** The command starts each of its browsers and waits for all of them before the first part is looked at. A second browser that ends after 0, 1 or 15 s gave 2 each time, and 200 runs with 4 side by side and 8 busy loops gave 2 in all. So the command does what TK-57 wrote, and `ui/front-check.mjs` is not changed.
- **Two things give the red, both made here:** a command that asks for one browser only (`os.cpus()` with one processor), and two browsers that both start. Each gives a whole run and code 0. Nothing shows that one of them was on GitHub.
- **The test says which.** The made-up browser writes down each call, and the test asks for one that started, one that was refused and the code 2. A red one shows the calls, the processors and the words of the command. It asks more than before, and takes the same time: 50 runs with 8 busy loops, the middle 2.0 s before and 1.9 s now, all green.

## 2026-12-30 — AR-22.3: the 21 instruments have one markup and a drawing in the base (no version)
AR-22.3 · 2026-12-30 · 00:13 to 07:19 UTC · 7 h 6 min (about 1 h of it waits, for TK-59 and AR-31)
- **21 instruments that each theme drew by hand have one markup:** `cited-answer`, `dial`, `facets`, `fader`, `film`, `filter-rail`, `find-all`, `glossary`, `ladder`, `language`, `line-in-place`, `number-drag`, `picked-card`, `picture-dictionary`, `queued-switch`, `role-rows`, `step-grid`, `task-cards`, `thread`, `trail-reader` and `work-steps`. Layout and default drawing are in `ui/lib/draw/`, and 14 themes draw them.
- **The title letters and the main key of each theme** are as large and have the colour that they had, by names in the file of the theme: the wide orange key of portfolio, the coral key of a film in grv.
- **Ornaments:** what CSS or one picture behind the thing can hold stays. The rest is in `docs/plans/ar-22/ornaments.md` with its theme and waits for AR-30; the old drawings stay in `docs/plans/ar-22/by-hand/`.
- **The app of the example** holds the 21 with their data in 14 themes, by day and by night, large and dense, at 390, 1024 and 1440 px, with words 40 percent longer, under a hand and a press.
- **The front check** looks at the instruments that the base draws, with the limits it had. Before, it left out each one with no file by hand. The board draws them in the four themes in the same way.
- **Tests that asked for a file by hand** ask the same of the one markup and of the drawing in the base (`ui/drawn.py`). None is deleted, skipped or weaker.
- **A page with rules of its own for all buttons, inputs and paragraphs** does not change the 21: 12 of the drawings left something open, as the capitals of a search field and the colour of a title.
- **On the board an instrument wears the drawings of the parts that it holds,** and not the whole set of 2,560 rules (`worn` in `ui/gallery/board.js`). With the set a change of look with the diary in view took 201 ms in rcl at CPU 6x, and 200 are allowed; now it takes 146.
- **High contrast and text at 200 %** (AR-24.5) are asked of the 21 in the four themes: the number of a source in `cited-answer` stays in its mark, and four words that were cut or on others are whole. `ui/fronts/rcl/forced.css` is gone, for the base draws the step grid.
- **An upload keeps the room of what comes after a press on "Save" or "Save all".** The line "On its way" comes up to 100 ms later and made the row higher, so "Save all" went away from under the finger: 4 to 5 px for each row in the dense size, 31 px with no look, and there a second press fell on "Save" of the last file. Nothing moves now, in 14 looks. A row that waits is 4 to 5 px higher in the dense size; the large size is the same to the last pixel. The fault was on `main` too.

## 2026-12-30 — TK-61: a page that hangs in a test says where it hangs (no version)
TK-61 · 2026-12-30 · 04:43 to 06:22 UTC · 1 h 39 min (about 1 h of it waits, for the checks and for main)
- **The cause of the page that stands still is not named.** It did not come back in about 2,000 opens of the note and the sheet on a full machine, on Chromium 159 (GitHub has 161). No part of the library changed.
- **The log of the next red test names it by itself** (`ui/tests/stands-still.ts`): if the thread of the page burns or waits, the function and line of a script in a loop, and what the browser's own threads are in. `swap-layout` and `lib-docs` have it.
- **Proved in each run** by a planted loop and a planted wait: `ui/tests/board-stands-still.spec.ts`.
- **A pointer, no proof:** with the one thread stopped that puts the picture of a page together, the log is the same as on GitHub, in both forms that were seen there. A loop in a script fits only one of them (`docs/plans/tk-61/README.md`).

## 2026-12-30 — AR-31: coloured code, `code-block` (no version)
AR-31 · 2026-12-30 · 00:56 to 07:07 UTC · 371 min (12 min of it wait, between the review and the repairs)
- **`code-block`:** a piece of code that a person reads and copies, in a native `<pre><code>` in which the app writes the text. Its words are coloured by kind (comment, string, number, keyword, name) for HTML, CSS, JavaScript and TypeScript, JSON and shell; another language stays plain. The reader of the words is the library's own (`ui/lib/code-words.js`), with no package.
- **The text is not touched:** a word is a range of the CSS Custom Highlight API. So what a person copies, finds and hears is what the app wrote. Firefox before 140 and Safari before 17.2 show it plain.
- **Colours are names:** `--a-source-ground`, `-ink`, `-comment`, `-string`, `-number`, `-keyword`, `-name`, `-edge`. One loud colour and a tone of it, 4.5:1 or more on the ground in rcl, esc, portfolio and grv, light and dark. Plain in forced colours.
- **Long lines scroll in the box,** by finger and by key, and the page never gets wider than the screen. `data-numbers` gives line numbers, which are not copied, found or heard. The button is the component `copy` round it.
- **Front check:** the box of `code-block` is not asked to turn from right to left, for code runs from left to right; its own check asks the contrast of the kinds, which the check of the words cannot see.
- **Repaired after a review:** the work of the reader is in step with the length of the text (at 100 kB, up to 10 s before and under 50 ms now, in node). The code of `<script>` and `<style>` ends before its closing tag. JavaScript: a division after `++` or `--`, a pattern after the head of `if`, `while` or `for`. Shell: a shift and a here-string are no here-document; a closing word can have any sign. CSS: each tag of `ul li a`, and a property after a rule in a rule. A block or its shadow host that goes after `stop()` keeps no mark. `jsx` and `tsx` stay plain. What is left is in the backlog of the library.
- **Tests:** 18 in the browser, 20 of the reader of the words, 15 planted faults in what it does and 1 in how it looks, each found. Pictures: `docs/plans/ar-31/`.

## 2026-12-30 — TK-59: a change of look works out what a person sees, and nothing else (no version)
TK-59 · 2026-12-30 · 02:36 to 06:00 UTC · 204 min
- **With the `chart` in view the four looks of the base take about half of the time:** the main thread 35.3 ms before and 17.3 after, with no brake. Five runs in a row of the test: `chart` at most 94 ms, `thread` 145, `picked-card` 104. On GitHub, on a machine of normal speed, the chart has 59 to 83 ms, and had 176 to 191 on main before. The limit of 200 ms is the same (`docs/plans/tk-59/README.md`).
- **Two causes.** Two tiles beside the chart were dressed in the frame of the change though nobody saw them: one ended over the screen, one began behind the bar. And the frame had the CSS of all parts of the library and all that a look says over the base, for three tiles. TK-44 had cut the drawings into pieces and left these whole. Beside the two: a group of tiles that nobody is near is left out as a whole till the pause.
- **It had hardly grown since TK-49,** by 2 to 5 %. The low numbers of that step were from a fast machine.
- **One more component** was 9,800 questions of the browser in each change, and is 130 now; in time 0.12 ms with no brake before, and too little to measure now.
- **Tests:** three new ones in the browser and three of the build count what is dressed and which rules are there, with no clock. The planted slow chart costs 300 ms more now, and not 12 measures more, for one of them takes a twentieth of the time.

## 2026-12-30 — AR-30: a theme can be wild with the one markup (no version)
AR-30 · 2026-12-30 · 00:20 to 04:45 UTC · 4 h 25 min
- **A place for art in each component.** A theme names the components in `--a-art`, and `art.js` puts one `<i data-art>` into each. `core.js` loads that file when a theme asks for it, and not before. The theme fills it with CSS or with its `draw.js`. It is inert, takes no room and lies behind the words. An app writes nothing for it, and a theme that asks for none gets no element.
- **Names for a voice,** each with today's drawing as its default: the width, height, shape, letters and sign of the main button; the size of the title of a page and of an error page; three arrangements of title and key in a sheet; the head and the keys of a dialog and a panel.
- **The check of the layout** says what can break and why, in `ui/theme_check.py`: reach, the order of reading, words that are cut. A size, a place or a space in a theme is not red any more. The limits of the front check for reach and contrast are as they were.
- **`take.py --look ./my-look`** takes a theme from a folder of a person into an app, with its `draw.js`.
- **The documentation:** "A wild theme, with no markup" in `ui/docs/pages/make-a-look.md`, with one worked example that `ui/tests/lib-art.spec.ts` takes out of the page and runs.
- **What it costs an app that uses none of it:** the example app with 21 components and the theme `minimal` loads 1.8 kB more (`gzip -9`, from 119.8 to 121.6 kB of scripts and styles). A theme with art loads `art.js` too, 1.5 kB. Before the code for art had a file of its own it was 2.7 kB for each app, and script, styles and layout of the start took about 0.004 seconds more (99.5 ms and not 95.8, the middle of 12); that time was not taken again.
- **The pages of the documentation stay under their limits,** 30 and 90 kB: the code for art stood in `core.js`, so each page paid for it one to three times. `foundations.html` came to 29.7 kB and `parts/tabs.html` to 90.5; now they have 29.2 and 89.3 (main: 28.9 and 88.1).
- **Nothing else moved** (`docs/plans/ar-30/same.mjs`, no tolerance): 336 pictures in the 14 themes, the ten from values alone among them, are the same to the last pixel. So are 144 of a page with the markup of 0.6.0, in six themes. In 130 components with art in each, no element that one sees moves.
- **A change of theme on the board costs what it cost.** The first form took about 9 % more work for styles there, and GitHub found it: 206 ms with the chart in view, and the limit is 200. The rules for art stand in the fixed sheet of the board now, and no component is asked with `:has()`. Now `grv` takes 196 to 204 ms there, and main 197 (GitHub, corrected for the machine); beside each other on one machine the two are the same. The test stands at its limit on main too (TK-59).
- **A review by a fresh agent** found four errors, all repaired, each with a test: the width that an app gives a main button in a layer of its own, fitted words that shrank for the art, a row that lost its link, and a list with a typing mistake that stopped the page.
- **A second review,** of that move: if `art.js` does not come the first time, the next look at a component asks again.
- **Proved by a fresh agent** that had the public documentation alone: `docs/plans/ar-30/README.md`.

## 2026-12-30 — TK-60: `rhythm` compares a line with its neighbours only (no version)
TK-60 · 2026-12-30 · 03:19 to 03:49 UTC · 30 min
- **The rule `rhythm` of `verify/` is fast on a long page.** On made pages of about 3,000 lines, one width: 2.2 to 4.2 s before, 0.03 to 0.09 s after. The findings are the same, in the same order: 260 runs on the fixtures and 1,000 made pages (`docs/plans/tk-60/README.md`).
- **The cause was the compare loop:** each line with each other line, and each close pair with each border line.

## 2026-12-30 — TK-33: the test of 500 answers in `multiselect` had its repair already (no version)
TK-33 · 2026-12-30 · 00:28 to 03:41 UTC · 3 h 13 min (most of it a wait for TK-58)
- **No code, test or limit changed.** The red of the row (118 and 122 ms) is of a pull request of 28 December. TK-41, a day later, gave the test `ui/tests/steady.ts`, which has the idea of the judge of TK-32: over 100 ms, all is measured again on five new pages, with the runner measured too.
- **The cause:** the old test judged one measure of one page. Probably one stall of the machine put one number over the limit; a runner that is slow for the whole run is the other possible cause, and the logs of the two red runs were not read. Another worker counted in the logs of GitHub: in 26 of 96 runs since TK-41 the first measure was over 100 ms, with the fixed work at 80 to 109 ms (52 is normal), and none was red. A component that is slow is slow on each new page, and this one was not in 30 runs.
- **Measured** on one machine of 4 processors, ms, processor 4 times slower, the old test and the one of today on the same component. Idle, 10 runs each: a letter at the most 42.7 to 50.9 before and 43.1 to 49.7 now; all picked 33.0 to 37.8 and 33.1 to 37.9; all green. With 12 busy loops, 20 runs each: all green; in one run of today's test a stall gave 103.1, and the five new pages 31.6 for that act.
- **A planted stall** of 80 ms in the first page only: the old test red in 10 of 10 (118.0 and 124.7 in the two looked at), today's green in 10 of 10.
- **A component made slower on purpose,** 100 ms more in one letter or in "Pick all of these": idle, red in 10 of 10 each. With the busy loops: the letter red in 10 of 10, "all" in 9 of 10, for a runner that is found slow is corrected, by 1.5 at the most. With 150 ms more: red in 10 of 10 each.

## 2026-12-30 — TK-58: a tile is as wide on the smaller board as on the whole one (no version)
TK-58 · 2026-12-30 · 01:23 to 03:14 UTC · 1 h 51 min
- **The red of a pull request that touches no component** ("room for the words" in `ui/tests/swap-layout.spec.ts`) came from the width of a tile. On a phone two small tiles beside each other share a row. The whole board has a larger tile between each two of them, so each small one has a whole row, 328 px at a width of 360. The smaller board of a pull request leaves those larger tiles out, so `choice`, `tabs`, `sheet` and others stood there in 158 px.
- **`fewer()` of `ui/gallery/board_build.py` keeps the widths of the whole board.** `test_a_tile_is_as_wide_with_fewer_tiles_as_with_all` holds it, and the layout test asks the same number of tiles in a row of both boards; before, it let the smaller one have two.
- **The narrow tile had a real fault too, which the whole board hid,** since AR-22.2: `ui/gallery/board_places.css` gave "Open sheet" 4 px at its sides, and made three words of a `choice` or of `tabs` share a row in equal cells, too narrow for the longest. The button has 7 px now, and in a tile of 158 px each cell is as wide as its word needs, and at least 44 px. The letters are as large as before. The button was seen by a person: in the view of one part at 1000 px and wider. No file of the library changed, so no app has another look.
- **Asked from now on, of both boards:** the room for the words with each small tile as half of a row, at 360 and 390 px; and in the view of one part at 1000 px. The limits are as before: 6 px, and 8 px in grv.
- Six old pages in `docs/plans/` hold that sheet and are made again by their scripts.

## 2026-12-29 — AR-24.5: each state is seen in high contrast, and the words are whole at 200 % (no version)
AR-24.5 · 2026-12-29 · 22:15 to 02:34 UTC (30 December) · 4 h 19 min (about 1 h of it waits: between two sessions, and for the checks on GitHub)
- **What is on, chosen, open, off or wrong is seen in the high contrast of Windows,** in each component and in rcl, esc, portfolio and grv. Before, 47 to 60 kinds of control in each theme lost a state there. `ui/lib/forced.css` has one rule for each state, by names, and `take.py` puts it last in `look.css`. A theme says only its own signs, in `<look>/forced.css`.
- **Gone at rest, and back:** the track of the slider in rcl, the arrows and play in portfolio, play in esc and grv, the plus on `tiles`, the points of the handle of `move-by-hand`, the edge of the buttons in grv, and the ground of `trail-reader` in esc.
- **With text at 200 % no word of a component of the base is cut:** `count`, `month`, `date-range`, `many-tabs`, `wide`, `nothing-here`, and of the instruments `thread`, `film`, `sphere`, `sphere-swap` and the names of `step-grid`. In `date-range` the last day goes under the first one when both do not fit.
- **Still cut at 200 %,** in one theme or more: 8 components that the themes draw by hand, in tiles of a fixed size (15 before AR-22.2). They get right with AR-22.3 and .4 (`docs/plans/ar-24-5/README.md`). The box of 230 px is there only for these; the base has none.
- **`ui/forced.test.mjs`** asks each component in each of the four themes for each state and each word, and finds ten planted faults. It runs with the unit tests of `ui`, not on the board.
- **With no high contrast and text at 100 % the look is the same,** dot by dot.
- **After AR-22.2** the thirteen new drawings were asked again: no state is lost and no word is cut. The choices got their edge back, and the point of what is ticked is full. `esc` and `grv` need no `forced.css` of their own any more.

## 2026-12-30 — TK-57: what a new component brings leaves the two jobs of `design` (no version)
TK-57 · 2026-12-30 · 00:01 to 01:54 UTC · 1 h 53 min
- **It was one merge and no growth.** TK-53 put the front check of 13 looks into `units (design)` and 322 planted faults into `design`, and both doubled that day. The five runs after it, divided by the speed of the machine, are flat: 395 to 476 s for the looks. The machines of GitHub differ by 1.6 times, and that looked like more (`docs/plans/tk-57/README.md`).
- **Both jobs would have grown from then on,** for the two ask how many components there are. They stand in two other jobs now: the looks in `units (gate ...)` (`gate/test_looks.py`), the planted faults in `units (ui drift release)` (`ui/tests/planted.spec.ts`). With two components more in a copy, `design` and `units (design)` have the same tests and the same time.
- **The front check does the same with about 10 % less time:** one browser for each processor and not for each tab, and no stack read for each call.
- **`front` no longer has a third of `esc`,** and no look is cut in pieces any more. The four parts of `board` are cut again by five runs of main.
- **No test is lost:** 360 tests of `verify/` on main, 28 there and 332 in `ui/` here, the same by name; 16 looks before and after. No limit and no line of `.github` changed.

## 2026-12-29 — TK-50: the board answers at once in Safari, and the night in WebKit is nearly green (no version)
TK-50 · 2026-12-29 · 18:12 to 01:25 UTC (30 December) · 7 h 13 min (1 h 38 min of it a wait for the checks and for Pedro's yes)
- **No whole nightly run was green.** In run 52619420820 five of six parts were, with one red test, that is repaired. In the next one, on slower machines, four parts were not. What is left: `docs/plans/tk-50/README.md`.
- **In WebKit the board gives no styles to the tiles that nobody sees while the look or the mode changes** (`ui/gallery/board.js`). `content-visibility` leaves them out in Chromium, and in WebKit it does not. The longest time in which a hand waits is 0.2 to 0.4 s, and was 3 to 5.3 s; one pass of styles right after a change takes 0.11 to 0.17 s, and took 0.9 to 2.1. Measured in WebKitGTK, before and after with the same command: `docs/plans/tk-50/README.md`.
- **At rest each tile is there as before,** for a search in the page, Tab and a screen reader. In the second or two in which the tiles come back, a key that goes on or opens the search brings all of them at once. Chromium does nothing new.
- **Three faults of the board and its parts in Safari, repaired:** a change of look threw a list back to its first line; the focus was lost in a year of the thread that is out of view; a table with two columns that stay went to the side for the focus on their head.
- **One fault in each browser, repaired:** a box with handles that was hidden, written and shown again before a picture came lay outside its work.
- **The menu of the documentation site** stops 2 px further down, so no row of it is cut to less than 24 px where a browser rounds.
- **About 25 more red tests of the night** had other causes than time: handles, stage, signature, page strip, compare and doors had not run in WebKit before. The six that ask for a finger get one there now, by the rules of the browser (`ui/tests/finger.ts`), and none is left out.
- **The limits of TK-46 go back where they can:** a question waits 10 s and not 15, the tests of the instruments have 90 s and not 240. A test keeps its 90 s, and `lib-front-seeds` gets 180. One question about ten still frames keeps 15 s. Three measures are wider in WebKit alone, each with its reason beside it. The night has three workers and not two.
- **The test of the lines of the documentation site** (`ui/tests/lib-docs.spec.ts`) no longer takes two lines beside each other for one when they are not at the same height. With AR-22.2 it said that a tab's line ended in the air, and it did not.

## 2026-12-29 — AR-22.2: button, sheet, tabs and ten more have one markup and a drawing in the base (no version)
AR-22.2 · 2026-12-29 · 20:59 to 00:32 UTC (30 December) · 3 h 33 min
- **Thirteen components each theme drew by hand have one markup:** `button`, `sheet`, `tabs`, `alert`, `choice`, `danger`, `disclosure`, `form-buttons`, `gallery`, `row`, `switch`, `tiles` and `toast`. Layout and default drawing are in `ui/lib/draw/`, and 14 themes draw them. In `rcl`, `esc`, `portfolio` and `grv` only `slider`, `pager`, `card` and the instruments are still drawn by hand.
- **`tabs` moved from part 4 of AR-22 to this row,** for with `button` and `sheet` it made a change of theme cost most (AR-24). Nothing of part 2 is left for AR-22.3.
- **Ornaments** went to `::before` and `::after` of the theme, or away: the globe, the land, the notes, the pictures of a day, a week and a year.
- **The kinds of a button are in the markup:** `data-kind="main"`, `"danger"`, `"quiet"`, and `data-sign`.
- **How they move is a name of the theme:** `--sheet-come`, `--toast-come`, `--tabs-move`, `--switch-slide`, `--disclosure-open`, `--tiles-open`, `--gallery-change`, `--choice-move`, `--row-move`, `--button-move`.
- **The app of the example** holds the thirteen in 14 themes, by day and by night, large and dense, at 390, 1024 and 1440 px, with words 40 percent longer, and opens the sheet, the pictures and the note.
- **The front check** sees the sign of an alert that is drawn in `::before`; two planted faults prove it. No limit is wider, and no test is skipped.
- **Repaired on the way:** the form page `docs/plans/fix-f/form.html` showed its fields as strips of 30 px in the four themes since AR-21.4.

## 2026-12-29 — AR-28: one-time code, skip link and menu bar (no version)
AR-28 · 2026-12-29 · 22:45 to 00:03 UTC (30 December) · 1 h 18 min
- **`one-time-code`:** the field for a code from a message or an app. One native input lies unseen over a row of cells, so a screen reader hears one field, the phone can put the code in, and it goes with the form. A paste takes all of it, also out of a sentence; a wrong digit is typed over; `data-takes="letters"` for letters and digits. The error is that of `field`, and `refuse(part, words)` shows what the server said.
- **`skip-link`:** the first link of a page, past the navigation to the content. `top-bar` had this for itself: the code of it is now `ui/lib/skip.js`, and both use it. The markup and the look of `top-bar` are as before. New for both: a link to another page is left to the browser, also when this page has that id too, and an id with a `%` in it is found.
- **`menu-bar`:** a row of names with a menu behind each, by the keys of the ARIA pattern, by mouse and by finger. It is made of `menu`, which opens a third level and hands on the arrows in a `menu-bar` alone. The guide says what to take for pages and on a phone.
- **Drawn in rcl, esc, portfolio and grv** by the base alone: no line in the file of a theme. Looked at in 390, 1024 and 1440 px, light and dark, dense, with words 40 percent longer, letters of twice the size and forced colours (`docs/plans/ar-28/pictures.mjs`, which stops when a word is cut).
- **Tests:** 63 in the browser by key, mouse and finger, 44 planted faults in what they do and 6 in how they look, each found.
- **A test corrected:** `test_the_pieces_together_are_the_base` in `ui/test_board.py` read the places of the tiles without those that a component names in its own file (`place`), as the board does. `skip-link` is the first to name one.

## 2026-12-29 — AR-24.2: a component writes its own markup from words (no version)
AR-24.2 · 2026-12-29 · 22:38 to 23:22 UTC · 44 min
- **`make(words)` of `dialog`, `combobox` and `breadcrumbs`** gives an element that the app puts into its page: a question from a title, a text and two buttons, with no HTML in the page. It writes the markup of `ui/lib/parts/<name>.html` and no other one, so each theme draws it as before.
- **Why these two beside `dialog`:** both have the one markup already, and in both the words of an app are a few of many lines. `combobox` has a list with an element for each answer, a field that is not seen with the value, and words that wait. `breadcrumbs` has an element for each page, and a list and a button that belong together by an id. Both also show what comes from people, as the names of customers, and `breadcrumbs` has addresses.
- **What a person wrote never becomes code.** `ui/lib/markup.js` makes elements by their names and puts words in as text; it reads no HTML. An address that would run a script (`javascript:`, `data:`) is left out, and its words stay. A test puts seven texts with markup and script into each word and value, and eleven bad addresses into the links.
- **The types come from the contract,** as in AR-24.1. `node ui/check.mjs` is red when the words in the code, in the types and in the text of the contract differ; four planted faults more in `ui/tests/types-kit.spec.ts`.
- **A page of today works as before:** no style sheet, no markup and no theme changed. In 14 themes at 390, 1024 and 1440 px the page from words and the page by hand have the same picture; where one differs it is by 1 of 255 at a round corner, and the same page opened two times has that too. That was looked at one time, in the browser of the session. The browser of GitHub drew one picture of 12 by up to 15 of 255 another way, so the test compares each box, word and style there, with no tolerance, in two themes.
- `tabs`, `button` and `sheet` are left to AR-22.2.

## 2026-12-29 — AR-24.1: types for TypeScript, made from the contracts (no version)
AR-24.1 · 2026-12-29 · 21:24 to 22:24 UTC · 1 h 0 min
- **Each component has its types beside its script,** as `ui/lib/tabs.d.ts`: what `detail` of `partchange` has, and each function that a page calls. `core.d.ts` has `mount` and `sync`. An app builds in strict mode with no `allowJs`, and `tsc` marks a wrong name of a component, an event, a function or a value.
- **A script writes them from the contracts** (`node ui/types.mjs`). 136 contracts have one entry more, `types`; no other word of them is changed, but for the `events` of three: `sheet` says that it sends `partchange` with `data-controlled` (before, only its `controlled` said it), `error-page` that `message` is in it, and `pick-rows` that `span` comes round a `huge-table`.
- **`node ui/check.mjs` is red when these part:** the words of a contract, its types, and the file; and when the code sends a name, or lacks a function, that the types do not say. A name that the code sends no more, and a new function, it does not see. It takes 0.3 s more. `ui/tests/types-kit.spec.ts` plants ten faults and finds each, and builds a small app; it runs in the job `ui`, and nothing is new in `units (ui drift release)` but one short test.
- **`take.py`, the folder of a version and a kit of "Make your kit" bring the types,** also for the script with which a look draws an instrument.
- **Looked at against what is really sent:** the browser tests ran on a copy of the library that wrote down each `detail`, 1,082 different ones from all 123 components that send `partchange`, and `tsc` compared them with the types. Four components had a wrong type and are right now: `commands`, `filter-rail`, `multiselect` and `upload`. What is left is in `docs/NEXT.md`.

## 2026-12-29 — TK-55: a press on the pad that made no sound, one time in many runs (no version)
TK-55 · 2026-12-29 · 21:54 to 22:15 UTC · 21 min
- **The cause:** Chromium leaves out what is in a tile for one frame, when the tile was far out of view for a moment and a script jumps back to it. The press of the test fell into that frame and landed on the tile, not on the pad. `node docs/plans/tk-55/window.mjs` brings it each time: 25 of 25 presses silent one frame after the jump, and none after no frame, two or three.
- **It is a fault of the test and not of the pad.** The frame is about 16 ms long, after a jump of a script. Nothing in the library or the board changed.
- **The repair:** `see()` in `ui/tests/board-instruments.spec.ts` waits for two frames and then until a finger reaches what is in the tile. No fixed time, no second press, no limit changed. A new test holds the tile out for 20 frames: red 12 of 12 before the repair, green after it.
- **100 runs of the test are green** with the CPU 4 times slower, as the row asked. They are no proof alone: before the repair 1 press in 229 was silent. The proof is `window.mjs` and the new test.

## 2026-12-29 — TK-54: the tests of `ui`, `drift` and `release` do no work two times (no version)
TK-54 · 2026-12-29 · 20:58 to 21:43 UTC · 45 min
- **One test was half of the job.** For each of 51 planted faults in the documentation site, `ui/docs/check.py` read all 495 pages again, where one file was another one. It reads each text one time now, and says the same: old and new compared over 64 planted sites, line for line.
- **What needs nothing of each other runs side by side** (`ui/side_by_side.py`): the eight sites that `ui/test_docs.py` builds, its planted faults, and the four of `release/pwa.mjs`. Each has a folder of its own.
- **Made one time and not for each test:** the version that the server of `ui/test_take_tag.py` gives, the first commit of the repositories in `ui/touched.test.mjs`, a file out of git, what a look does not draw.
- **On GitHub the step took 296 s on a slow machine,** where it took 974 to 1044 s, and the whole job 6.7 minutes (run 52617398911).
- **One planted fault is new,** for a link that is lost while the name stays: a mistake of this row was seen by none of the others.
- **No test, fault or limit is left out or wider,** and nothing in `.github` changed. A component more costs about 1 s of one processor.
- **The 25 and 37 minutes of the job were not its tests:** the step that installs ffmpeg took 14.6 minutes, and the fetch of the code 27. The second has a limit since TK-52, the first has none.

## 2026-12-29 — AM-9: armory 0.6.0 (the library; no version of the toolkit)
AM-9 · 2026-12-29 · 20:26 to 21:21 UTC · 55 min
- **The version:** `ui/product/VERSION` is 0.6.0, and "Unreleased" of `ui/product/CHANGELOG.md` became `[0.6.0]`. 27 new components, and one markup for 115 components in 14 themes. The text for the release: `docs/plans/ds-5/release-0.6.0.md`. The source is `main`.
- **What breaks for a user of 0.5.0:** markup to copy again, 88 components in `rcl`, 25 in each other theme, none in `rstr`. Tried with all 141 names of 0.5.0 in 15 themes, updated to a build of this branch: no file gone, no export gone, no colour name gone at the top of a `look.css`. In the ten themes of values, and in `rstr`, the old markup looks as before.
- **The `take.py` of 0.5.0 stops at this version.** It knows no base: an update with it took 88 markups of `rcl` away and brought none. The list of armory has form 2 now, which it refuses, with the address of the new one. The new one reads both forms. The review found it.
- **A second break that the review found:** all themes but `rcl` and `rstr` draw the 63 components now, over the CSS of a user who drew one of them.
- **The changelog of the library was wrong in 27 places:** "the other looks do not yet". `take.py` brings each new component in 14 themes. The guides of 28 components say so too. And "Fixed" named faults of components that nobody had yet.
- **Repaired in the public folder:** the check of a look did not start, for `ui/touched.mjs`, `ui/each.mjs` and `ui/each/` were not in the build. And the page of `ui/example/` named the folder `toolkit`, which a stranger does not have. A test for each, red before (`ui/test_product.py`).
- **The check of a look** finds 0 faults in `minimal`, `academy` and `starter` of 0.5.0, as looks from outside, without `--all`.

## 2026-12-29 — TK-49: a change of look with the chart in view (no version)
TK-49 · 2026-12-29 · 18:12 to 20:57 UTC · 2 h 45 min
- **`chart` takes about 70 ms less of a change of look at CPU 6x:** between the four looks that draw it, in turns on one machine, 258 ms before and 182 now in the middle. The limit is 200, as before. The picture is the same: 210 pictures as markup, 70 of them and 16 pairs of the tile dot by dot.
- **The cause:** the chart measured its words one by one, with something new in the page between two of them, so the browser worked out styles and layout 9 times and more in one change. It put each mark into the page by itself, and it had a closed table laid out to ask if it scrolls. Now 3 rounds are left: the new look, the words, the picture (`docs/plans/tk-49/README.md`).
- **It was in all four looks that draw a chart,** and not in two. After a look with no chart, the chart comes one frame later, and no test held that time.
- **`ui/tests/swap.spec.ts` asks it of the chart too,** each of the four looks straight after another one of them, and in each run it finds a slow chart that is planted. `ui/tests/lib-chart.spec.ts` counts the rounds, with no clock. Nine more planted faults, each found.
- **On a normal runner of GitHub** the four looks have 118 to 132 ms (job 162780463919). On the machine of this session, which was not quiet, five runs in a row of the last code were green, three of them only in the second measure of the judge, for one of three times was a stall. A series before it had one red of five, with grv at 204.

## 2026-12-29 — TK-53: the checks hold their times (no version)
TK-53 · 2026-12-29 · 18:46 to 20:39 UTC · 1 h 53 min
- **The check of 13 looks is one run, and was 14 tests.** Each of them opened all looks after it again, only to be compared, up to 78 visits. `node ui/front-check.mjs --apart` opens each look one time, `esc` one time more for its pieces, and compares all pairs. It runs in the job `units (design)` (`design/test_looks.py`), which ended after 5 minutes, and no more in `board`.
- **The planted faults left `board`,** and `ui` gave half of its own away: they run in the job `design`, which ended after 3 minutes (`verify/tests/front-check.spec.ts`). The list of the faults in the parts of a desktop app is a file of its own now, `ui/tests/front-check/desk.ts`, and each second line runs in the other job.
- **The documentation site is built one time for a run,** and was built by each worker (`ui/tests/docs-site.ts`).
- **The four parts of `board` are cut by the times of five runs,** for each file the one in the middle (`node ui/times.mjs --write <run> <run> ...`). One run is one machine for each part, and they differ by 1.5 times.
- **Tried and taken back:** three tests at a time in `board`. Here they gained 30 %, on GitHub almost nothing, and two tests ran into their limit.
- **No test, fault, width, look or limit is left out or wider.** The tests that open the whole board are not cut: for the two that were looked at, nothing else sees what they would no longer see (`docs/plans/tk-53/README.md`). They still grow with each component.
- The minutes on GitHub are in the pull request.

## 2026-12-29 — AR-24: what it costs to begin with armory, beside Carbon and Material, and the plan (no version)
AR-24 · 2026-12-29 · 19:51 to 20:11 UTC · 20 min
- **A plan alone:** `docs/plans/ar-24/README.md`. No component, no script and no test changed.
- **Eleven fresh agents** put a button, tabs, a dialog and a theme into an app and then changed the theme: armory 0.5.0 in plain HTML, React, Vue, Svelte and an app that exists, Carbon in three of these, MUI in two, Material Web in one. The numbers: `tries.json`; what they were told and the check: `brief.md`, `accept.mjs`.
- **To put it in:** 3 to 8 steps with armory, against 3 in React and 4 in the app that exists with MUI. The lines by hand are near: 74 to 95, against 58 to 105.
- **To change the theme:** 2 to 6 steps against 1 to 2, for `button`, `sheet` and `tabs` have another markup in each theme.
- **`dialog` was used in none of the five tries:** in 0.5.0 one theme draws it. On `main` all but `rstr` do.
- **Weight in the same React app:** 7.6 kB for the three, MUI 73.8 kB, Carbon 52.1 kB with the styles in use and 147.7 kB with all.
- **The order:** publish `main`; `button` and `sheet`, then `tabs`, of AR-22; the page takes the theme; and an npm package after that. The rows AR-24.1 to .19 are corrected or new, each with its "done means".

## 2026-12-29 — AR-23.9: a theme sets how doors, compare and file preview move (no version)
AR-23.9 · 2026-12-29 · 18:12 to 19:26 UTC · 1 h 14 min
- **Kind, time and curve are one name for each part,** as in `stage` and `page-strip`: `--doors-slide`, `--compare-glide` and `--preview-come`. Each is a CSS transition, and `none` is one too. With no value the parts move as before, by `--a-fast` and `--a-ease`.
- **`file-preview` had no movement, and has none now.** A theme that wants one gives `--preview-come`, and says from which opacity and size the picture comes: `--preview-from-ink`, `--preview-from-size`. Only the coming moves.
- **`doors`:** under each other, the name that was pressed is brought back into the window also when a theme moves only what is in a door. Before, the code waited for the doors alone.
- Nothing else was fixed in the sheets of the three: no shadow, no fade, no bounce.
- `ui/tests/lib-theme-movement.spec.ts`, 7 tests: a trial theme changes all three by values alone, in each of the four themes; a planted fixed movement, shadow or blur is found.
- **The same as before:** 360 pictures and 288 movements beside those of `main`, in four themes, light and dark, 0 differ (`docs/plans/ar-23/same-9.mjs`).

## 2026-12-29 — AR-22.1: twenty shared components get the one markup (no version)
AR-22.1 · 2026-12-29 · 14:47 to 18:41 UTC · 3 h 54 min
- **20 components that each theme drew by hand** have one markup, and their layout and default drawing in the base (`ui/lib/draw/`): `contents`, `continue`, `copy`, `drawer`, `edit-list`, `fit`, `grouped-list`, `hidden-controls`, `link`, `long-press`, `questions`, `reader`, `slider-ticks`, `table`, `theme`, `tick-row`, `wide`, and the instruments `bands`, `breath-ring` and `halo`. In rcl, esc, portfolio and grv only the character of the theme is left, in `theme.css`.
- **The row says 22.** `scenes` and `strip` are in that 22 and also in the 8 instruments that it says not to touch. They wait for the last part.
- **The way for all shared ones:** `take.py`, the board, the front check, the template, the documentation and "Make your kit" take a shared component from the base, an instrument and a form of a part too. The ten themes from values alone give the one markup as well, for these 20 and for `field`, `select`, `checkbox`, `radio` and `search` taken alone. Old markup in a `[data-cell]` keeps its drawing in the ten.
- **Movement is made of names:** how a drawer comes, a sign that turns, a note that fades, the small breath ring. A theme can take each of them away.
- **The app of AR-21.8 holds each of the 20 in all 14 themes** (`ui/tests/lib-example.spec.ts`): light and dark, large and dense, 390, 1024 and 1440 px, under a hand and a press, with words 40 percent longer. It found weak words under a press in three places, and words out of their box in four themes; repaired.
- **Repaired in `take.py`:** a selector with four brackets in each other lost its head with no word, and a rule for `:active` was there at rest.
- **Before and after,** 2,208 pairs of pictures, and each difference with its name: `docs/plans/ar-22/README.md`. Which component is in which of the four parts stands there too.
- No version, no tag, no limit changed.

## 2026-12-29 — TK-52: the step that fetches the code gets a second try (no version)
TK-52 · 2026-12-29 · 17:51 to 18:17 UTC · 26 min
- **`ci.yml`:** each `actions/checkout` has a limit of 2 minutes, and when it does not end with success, the same step runs one time more, with the same limit. When that one fails too, the job is red. In 3 of 308 checkouts on 29 December the step took 26 to 31 minutes, where the median is 9 s.
- **Tried on GitHub** with a first step that must fail in each of the 11 jobs that fetch the code (run 52579909458): nine asked for a branch that is not there, and two for a server that does not answer. Those two were stopped after 2 min 0 s. The second step had the code after 4 to 12 s, in a folder that the action had emptied. One job was red there for another cause: the test of the drawer that TK-51 repairs, which was not in main yet. Not tried: a stop in the middle of a fetch from GitHub itself. For that the code of the action was read: it empties the folder, or resets and cleans it when the first try had come to its end.

## 2026-12-29 — TR-6: a train of four, TR-5, AR-23.6, AR-23.5 and TK-51 (no version)
TR-6 · 2026-12-29 · 16:57 to 17:33 UTC · 36 min
- Four pull requests that were done come to main in one; AR-23.5 (#205) went ahead of it on the way. Nothing new is built, and their entries are below as they were.
- **`undo`, `page-strip` and `signature` stand in the shared lists,** beside `handles`. They were written before TK-43 was there, and a train moves nothing. Each list is one line of many words, so it was put together word by word from both sides and their common beginning.
- **Two rows had written a number of parts into one test of the front check,** 127 and 128. TR-5 counts the parts there, and that stays.
- **Three rows had repaired the same test of the drawer** (`ui/tests/lib-docs.spec.ts`), each in its way. That of TK-51 stays: it waits for the end of the slide and for each example, and looks after the close too. The waits of AR-23.6 and TR-5 are for the end of the slide too.
- The board says 137 shown and 110 parts now. Each generated file was made again: the board, the access table, the DESIGN.md files, the copies of the template and the pages beside the plans.
- **AR-22.1 (#202) is not in it.** When the first two were merged in, at 17:00 UTC, it had red checks of its own.

## 2026-12-29 — TK-51: three tests of the site that came and went (no version)
TK-51 · 2026-12-29 · 16:31 to 17:25 UTC · 54 min
- **Two faults of the page, repaired.**
  - The example of `tiles` went to its panel at the moment it opened, when the panel was 0 px high. It grew to 150 px after that and ended 76 px under the window, in 17 of 17 runs. It goes there after the motion now.
  - An example that was ready before the script of its page said its height to nobody, and stayed cut off at its foot: 7 of 96 runs on a busy machine, 170 px where 195 were needed. It says it once more when the page hears (`ui/docs/try.js`). A new test holds the script of the page back, and was red 8 of 8 before.
- **"drawer: the live one plays in its tile":** the drawer does not move the page. The test pressed "Close" in the last pixel of the slide, and Playwright tried again and scrolled the page itself first: 472 px, the same number as in job 162626041855. It waits for the end of the slide now. A second cause: an example over it that loads late makes the page 90 px lower.
- **"bloom: a swipe that begins on the live part":** the page had 109 px to go under the place where the finger began. The two examples over it get 8 and 48 px lower when they load, and 109 less 48 is the 61 that was seen; the test asks for more than 100. The examples are loaded first now, and the finger has 209 px.
- **"an example that brings something into view itself":** it was right to be red. It was green when it looked in the middle of the motion. It asks now when all stands still.
- Each of them is green 40 of 40 with 16 at a time, and red 16 of 16 with a planted fault: the site that does not put the page back when the drawer opens, and a page that moves while the drawer closes; a part that swallows the finger; the old example of `tiles`, and one that goes nowhere. The test of the drawer looks after the close too now. No limit and no time to wait is longer.

## 2026-12-29 — AR-23.5: page strip and signature (no version)
AR-23.5 · 2026-12-29 · 15:19 to 16:54 UTC · 1 h 35 min
- **`page-strip`:** the pages of a document, small, in a grid. A person ticks some and moves, turns or deletes them together. The mouse drags a page anywhere on it, a finger by its grip, so a finger on a page scrolls. Buttons, a place to type and keys do all of it too, each step is said, and "Undo" takes each one back.
- **`signature`:** a name by hand, drawn or typed. `picture(part)` gives the app a PNG, black on nothing and cut to its ink. The component stores nothing and sends nothing. The two ways are kept apart, so to change the way loses neither.
- **200 pages, measured** at CPU 6x: `docs/plans/ar-23/frames-5.mjs`. Each act takes 92 to 250 ms until it is painted, and 1 of about 170 frames of a drag with a scroll takes over 50 ms.
- `rcl`, `esc`, `portfolio` and `grv` draw both, with no rule in a theme; the other looks say "not drawn yet".
- `wordsFor()` of `ui/lib/plural.js` takes a key, for an element with more than one group of words.
- 32 tests in `lib-page-strip.spec.ts` and `lib-signature.spec.ts`. None opens the board. 77 planted faults in the code (`docs/plans/ar-23/faults-5.mjs`) and 5 in the look, each found.
- The tests of the board ask for the button "<name> in all looks" by its whole name: "Page strip" has "Strip" in it.

## 2026-12-29 — AR-23.6: undo, the steps of a whole tool (no version)
AR-23.6 · 2026-12-29 · 16:00 to 17:29 UTC · 1 h 29 min
- **`undo`:** steps back and forward by two buttons and by Ctrl Z, Ctrl Shift Z and Ctrl Y (on a Mac the command key). The app calls `did(part, { words, back, forward })` for each thing that a person did, and the component holds the order. `back()`, `forward()`, `clear()` and `stepsOf()` are for the app.
- **In a field the keys take back the typing,** outside it the step of the tool. No key goes on to the browser there, for Chrome would take back the typing in a field that was left.
- **What went back is said aloud,** and stands beside the buttons. The same sentence two times is heard two times.
- **A limit:** 100 steps, or `data-most`. The oldest go.
- A step can give a promise: its button is busy so long, no second one starts, and one that fails stays where it was.
- `rcl`, `esc`, `portfolio` and `grv` draw it, with no rule in a theme; the other looks say "not drawn yet". `edit-list`, `several-notes` and `text-editor` keep their own last step, and no line of their code changed.
- 17 tests in `lib-undo.spec.ts`. None opens the board. 46 planted faults in the code (`docs/plans/ar-23/faults-6.mjs`) and 4 in the look.
- **A test that was red now and then is repaired** (`lib-docs.spec.ts`, "drawer: the live one plays in its tile"), red on two other branches this day too. It pressed "Close" while the drawer was still gliding in, and Playwright scrolls the page when a press does not reach its button at once. It waits now until the drawer is at rest. What it asks for is the same.

## 2026-12-29 — TR-5: a train of four, TR-4, the repair of TK-45, AR-23.4 and TK-43 (no version)
TR-5 · 2026-12-29 · 15:59 to 17:16 UTC · 1 h 17 min (16 min of it a wait for the checks on GitHub)
- Four pull requests that were done come to main in one; TR-4 (#199) went ahead of it on the way. Nothing new is built, and their entries are below as they were.
- **TK-43 met the rows that came after it.** `file-preview`, `stage` and `handles` keep their lines in the old lists, and `qr-code` stands in its own file alone. The lists are one line of many words, so each was put together again word by word from both sides and their common beginning, and then read.
- **Code that TK-43 moved had been changed in its old place,** and git says nothing of that. Two changes went along: a font of the machine may be away while a test waits for the letters (TK-46, now in `ui/tests/words.ts`), and a planted fault names the scenes that it needs (TK-48, now in `ui/tests/front-check/planted.ts` and `lib-planted.spec.ts`).
- **TK-43 got a newer head while the train was built** (`a1c8bfdb`: the four parts of `board` are cut better, and `front` takes a piece of `esc`), and it is in. Its own merge with main and this one were made apart, and say the same. How the parts are cut takes both now: what the first part has beside its tests (TK-46), and the number of tests of today (TK-43).
- The page of TK-45 about its measures has the newer words of TK-45 where TR-4 had put a note beside the older ones.
- **A test came and went on GitHub, and is repaired:** "drawer: the live one plays in its tile, and the page stays" (`ui/tests/lib-docs.spec.ts`). It pressed "Close" while the drawer still slid its last pixel. Playwright tries such a button again and scrolls the page to another place for it, 472 px here. The test waits for the end of the slide now, and asks what it asked. No component changed.

## Unreleased — TK-43: a new component starts its own checks (no version)
TK-43 · 2026-12-29 · 09:23 to 16:36 UTC · 7 h 13 min
- **A new component changes no shared list.** What the board, the check, the site and the tests ask of each component stands in `ui/each/<name>.json`, and before in a line in each of ten lists. `qr-code` is the first one. A line in an old list still works, and starts all; the log says so and names the file. How to add one: `ui/lib/README.md`, "A new component".
- **A pull request that adds a component** runs its tests, the check of it in each look, its page of the site, and one pass of the shared tests over a board with its tile and a few others. Also a guide alone starts its page and no more, and the tests of some components together (the pads, the steps, the book) are left out when nothing reaches them.
- **The file of a component can take nothing away from another one:** a selector in it that could match elsewhere is an error. The review found that hole.
- **The tests of the board itself open a board with seven tiles of a desktop app** and all the CSS and scripts, so a new tile costs them nothing. The tests that ask each tile have all of them on main.
- **One page answers all questions of a width.** The board was opened again for the room for the words, and walked a third time for the size of each control. All widths, looks, modes and rules are as before; the size of each control is asked at eight widths now, and was at four.
- **A test that opens a page for each look opens the files and not the one file,** which has 15 looks in it. The one file has its own tests as before.
- **The work stands on other machines:** the 110 planted faults that show each rule, and two of the three pieces of the check of `esc`, run in the jobs `board`; `ui` and `front` have less. Each is still made one time.
- **The four parts of `board` are cut by the tests that are there now.** They were cut by the numbers of an older run, so each new test moved all cuts. The first run on GitHub showed it: 24 minutes for one part and 7 for another, with the 15 long checks of the looks all in one. A long file also has the time of each eighth of its tests now (`ui/tests/times.json`).
- **Numbers.** One new component: about 27 of 98 minutes of the test time of `board` (752 tests and not 2444). Two test components of ordinary size more on main, in the ten files that open the board: 1511 s and 1511 s; two of the largest: 1428 and 1445 s. Main beside this, the same load: `swap-layout`, `board-text`, `board-instruments`, `board` and `swap` 1645 and 1344 s. The minutes on GitHub are in the pull request.
- **No part, look, state, width, rule or limit is left out on main.**

## 2026-12-29 — AR-23.4: a box with handles (no version)
AR-23.4 · 2026-12-29 · 14:47 to 15:38 UTC · 51 min
- **`handles`:** a thing on a `stage` that a person moves, sizes and turns: a picture, a text, or, with `data-kind="crop"`, the frame that says what stays of a picture.
- **Five numbers in and out,** in px of the work and in degrees: `boxOf()`, `put()`, five attributes, and `partchange` with the numbers of before. At each zoom the same place has the same numbers; a test drags at seven sizes, 100 to 800 %.
- **A handle is 44 px to the finger at each zoom,** round a large box, a small one and in each corner of the work. A test presses round each of the nine, at four sizes and with five boxes.
- **Nobody has to drag:** each number has a field with a minus and a plus, and a box with the focus goes by key: the arrows, with Shift the size, R turns it.
- **`stage` got `over()`,** for what lies over the work: it leaves half a handle free round it, tells where it is, and gives a hand that comes down on it. Two fingers are the stage's, also when the first is on the box. A stage with no box is as before.
- `rcl`, `esc`, `portfolio` and `grv` draw it, with no rule in a theme; the other looks say "not drawn yet".
- 19 tests in `lib-handles.spec.ts`. None opens the board. 60 planted faults in the code (`docs/plans/ar-23/faults-4.mjs`) and 3 in the look. The front check asks for 3:1 of the line and the handles, on a dark work and on a light one.

## Unreleased — TK-45, a repair: a year that is not drawn holds its real height (no version)
TK-45 · 2026-12-29 · 15:24 to 15:52 UTC · 28 min
- **The list of `thread` gets no shorter while a person scrolls.** A year that was not drawn yet was held at 128 px and drawn at 112, so the list lost 16 px with each small year that came near, and the scroll bar moved. It holds the height that it is drawn with now, a full year too (`--thread-high` in `ui/lib/instruments/thread.css`), in each look, also dense.
- This is why the test "in the frame of a change of look the browser works out the years in view alone, and nothing moves" came and went on GitHub. The test did not change. It was green 30 times of 30 with eight tests at once on 4 processors, and 30 of 30 with late frames.
- An open year that was never in view still holds the height of a closed one until it comes near.

## 2026-12-29 — TR-4: a train of four, TR-3 (TK-48 and TK-35), AR-23.2, TK-46 and the end of TK-45 (no version)
TR-4 · 2026-12-29 · 14:13 to 15:53 UTC · 1 h 40 min
- Four pull requests that were done come to main in one. AR-21.8 (#196) and AR-23.3 (#198) went ahead of it on the way. Nothing new is built, and their entries are below as they were.
- **Two of them met in `ui/front-check.mjs`:** `states()` takes the name of a scene since TK-48, and the elements to look at since AR-23.2. It takes both now, and the two forms of an upload are scenes with the names `saves` and `fills`, by day and by night. One test more holds that.
- **Repaired in the records:** in `portfolio/notes.md` the line of the picture of TK-41 was lost on the way, and is back. In `ui/product/CHANGELOG.md` `doors` and `compare` stood twice, and stand one time. The blocks of `portfolio/notes.md` stand in the order of the merges again.
- **A test of TK-45 came and went,** red on GitHub now and then, here and on TK-46: a year that was never drawn has a guessed height, and its real one some frames after it comes near. The test measured in between. It waits now until the list stands still, for ten frames and by no clock. No component changed, and it asks what it asked.
- **TK-45 has reached its aim,** in the one run of its last code on GitHub: 104 to 124 ms in all 15 looks, where 140 was asked. Its own words, written before that run, say that it is not reached.

## 2026-12-29 — TK-46: the nightly run in WebKit (no version)
TK-46 · 2026-12-29 · 11:33 to 15:41 UTC · 248 min
- **Fifteen faults of the library and one of the board in Safari's engine, repaired.** Each red test has its cause in `docs/plans/tk-46/README.md`.
  - From right to left an arrow went the wrong way in a native slider and in native radios: `slider`, `range-slider`, `stars`, `radio`, `chart` (`ui/lib/core.js`).
  - Safari scrolls to what has the focus a moment later, and undid what a part had done: `table-in-levels` left a cell under the names, `side-panel` lost its place, and a table went up or down when a button in its head got the focus (`holdTop()` in `core.js`).
  - A table straight in a dialog with no height of its own had a height of 0, so nobody saw a row (`data-flat`, from `work-table.js`).
  - `cut-words`: a link in what is cut got the focus and stayed out of sight. `list-to-select` and `move-by-hand`: the focus was lost with its row. `number-field`: one less did nothing in an empty field. `chart` and `button-group`: an error in the console at a new size.
  - `text-editor`: Backspace did not take the first line out of a heading or a list, and words copied in Safari brought spaces that do not break.
- **Faults of the tests.** The letters of a test page are the same in each browser and on each machine now (`ui/tests/desk-page.ts`); a test asks after WebKit has scrolled; what only Chromium has (forced colours, its accessibility tree, a finger and a keyboard of a phone that a test drives) says so in its `test.skip`.
- **The night is not green yet:** the board is still too slow in WebKit in the four looks of the base (`docs/NEXT.md`).
- **The board in WebKit** went from 1.8 to 38 s for one test in two days: a hundred parts, and 1,900 rules that WebKit could not sort, so it asked each of them of each element. The last step of its build gives most of them a key (`keyed()` in `ui/gallery/board_build.py`), with the same weight and the same elements. One pass of styles takes 1.2 s and not 1.9. And a board that was busy for 10 s showed another look than the one in its address: a timer that is late itself waits once more now.
- **The six parts of the night end together:** they are cut by the time of the tests in WebKit (`ui/tests/times-webkit.json`, `node ui/times.mjs --webkit`). There a test may take 90 s and wait 15 s, for the runner has no graphics card. No limit that a test judges by is changed.

## 2026-12-29 — AR-23.3: stage, the place where the work lies (no version)
AR-23.3 · 2026-12-29 · 13:44 to 14:33 UTC · 49 min
- **`stage`:** one piece of work that is larger than its room lies whole in its place: a page, a slide, a picture, a poster. A person moves it and comes nearer, up to 800 %, by finger, mouse, wheel, key and button. "Width" brings a page to the width of the place, at its top.
- **One finger has a way out:** it moves the work while there is more of it on that side, and else it scrolls the page. So does the wheel, and an arrow key.
- **Zoom stands one time,** in `ui/lib/zoom.js`: `large-picture`, `compare` and `stage` use it. The two taps moved there from `large-picture`, which does what it did.
- **A large page moves with no stop:** 12,000 words at CPU 6x, pulled: no frame over 50 ms in three runs, and 950 to 2,117 ms with the way that `large-picture` writes its place. `docs/plans/ar-23/frames-3.mjs`.
- The app hears `{zoom, x, y, scale}` when the work rests, to draw a canvas sharper. `place()` puts it there.
- `rcl`, `esc`, `portfolio` and `grv` draw it, with no rule in a theme; the other looks say "not drawn yet".
- `take.py` takes a name that is a component and an engine too as the component, and as the engine with `--engines`: `stage` is both.
- 16 tests in `lib-stage.spec.ts`. None opens the board. 44 planted faults in the code (`docs/plans/ar-23/faults-3.mjs`) and 4 in the look. The front check asks for 3:1 of the two lines that say which piece one sees.

## 2026-12-29 — AR-23.2: file preview, and what upload and progress got (no version)
AR-23.2 · 2026-12-29 · 12:23 to 14:49 UTC · 2 h 26 min (46 min of it a wait for the checks on GitHub)
- **`file-preview`:** one file as a tile, with its picture or first page, its name and its size. With no picture a sheet with the end of the name; when a picture cannot be shown the sheet is torn in two and a word says it. No two of the states look alike with no colour. When the name is a link, all of the tile is the target. `show(part, file, picture)` puts a file in it.
- **`upload` got four things, each only when the markup asks for it:** one file fills the whole place, when its row stands in the area; `data-paste` takes files that are pasted, in the part or from anywhere in the page where nobody writes; `saves(part, one, all)` gives the function of the app to "Save" at each file and to "Save all"; `data-progress` names a progress that stands outside its row.
- **`progress` writes its share as `--at`,** 0 to 1, on the part, as `slider` does. With no known end it is `initial`.
- **A page with the older upload and progress stays as it is:** two pages of AR-18 at 390 and 1440 px, by day and by night, are the same pixel by pixel, and no older test of the two changed what it expects. Two things in the contract grew: `partchange` has `{what: "save", items}`, and only for a page with the new buttons.
- `rcl`, `esc`, `portfolio` and `grv` draw it; the other looks say "not drawn yet". One rule in the file of grv, none in the others.
- 11 tests for `file-preview`, 16 more for `upload`, one more for `progress`. None opens the board. 76 planted faults in the code (`docs/plans/ar-23/faults-2.mjs`) and 4 in the look.
- One line of `lib-docs.spec.ts` asks no more what a line meets that lies on the last pixel of the window: its end is under it, and the next window has all of it.
- **The front check looks at an upload in three forms.** Its planted faults count as long runs now: `MANY` in `ui/tests/front-check/side-by-side.ts` is 9 and not 10.

## 2026-12-29 — TR-3: a train of two, TK-48 and TK-35, on top of TR-2 (no version)
TR-3 · 2026-12-29 · 13:28 to 14:27 UTC · 59 min (13 min of it a wait for the checks)
- Two repairs of the front check that were done come to main in one. Nothing new is built, and their entries are below as they were.
- One test of `template` was red on GitHub for a cause that main has too: git cleaned up in the background in a copy of the repo while the test took the folder away. The two tests that make such a copy turn that off in it (`template/test_adopt.py`, `test_template.py`).

## Unreleased — TK-48: no planted fault of the front check comes near the 30 s of its test (no version)
TK-48 · 2026-12-29 · 10:59 to 13:21 UTC · 142 min (31 min of it a wait for the checks)
- **The longest case takes 16 to 18 s, and 27 s before,** on a machine that is nearly as slow as the runner with the red (30.4 s there). With three of its four processors 20 to 21 s, and 27 s before. The aim of 15 and 20 s is reached for all but a few cases, by up to 1 s in the last runs and 3 s in one before.
- **The cause:** a part as `pick-rows` or `side-nav` stands in several scenes (as it opens, with room for all, as a rail, over the page), and the check walked through all controls in each of them, for a fault that shows in one. Of the 18 s of a case of `pick-rows` alone on the machine, 14 were these walks.
- **A case says the scenes that its fault needs,** at the end of its line. The check takes them as `scenes`. All that is no walk (words, contrast, sizes, widths) is still looked at in each scene, and without `scenes` the check walks as before: so in `front`, and for a person.
- **With no fault, a long part is cut in two lines** that have all its scenes together: the second one says `'not'`, so a new scene is in it by itself. A test holds that, and one that a wrong name of a scene is told.
- **The step is not slower:** 490 to 529 s, and 636 s before; with three processors 576 to 628 s, and 637 s before.
- **`chart` and `plan` stand with the long runs:** they have few controls and are long all the same. Among the short ones a case of `plan` took 18 to 20 s.
- No limit changed, no fault is gone, and each is found by the same rules as before.

## 2026-12-29 — TK-35: the front check reads a page that stands still (no version)
TK-35 · 2026-12-29 · 10:15 to 12:54 UTC · 2 h 39 min (about 1 h 45 min of it a wait for the measurements of time)
- **"side-panel stays at the right" came and went, for the check read one half before a move and the other half after it.** It makes the window wide, and the browser tells the page so with the next picture. Until then the panel lies over the page, and after it stands beside it. In rcl it stood at the right over the page and at the left beside it, so with the move between the two readings it was at the right both times. Caught in the act at 9ab6904: +780 px from the middle before the turn, +117 after it.
- **"contrast / pick-in-levels / branch open" came and went, for Chromium tells a page of a new size of the window that is none.** It does so while it takes a picture of a piece of the window: seen 2 times in some 15,000 pictures, one of them on an empty page, with the processes of the browser stopped now and then. The component draws itself again at a new size and closes the branch that the check had opened by hand, and when that lies between the picture of the ground and that of the words, the words have 1.0:1. The run that was red was not seen from inside; what was seen is such a message between two pictures here, and that it gives this find and no other.
- **Neither is wrong for a person.** The panel changes its place in one step, and a branch that a person opened stays open at any new size. No component changed.
- **One place for both** (`STANDS` in `ui/front-check.mjs`): each reading waits until the page has heard of the new size and has had its frames, in each page where a script hears of the window, and a new size that is none is told to nobody. No rule waits by itself.
- **Three planted cases more** in `ui/tests/front-check.spec.ts`: both faults made on purpose, a panel that really stays at the right, and words on an open branch that are really too weak.
- **Slowed machine** (three busy processes, and the processes of the browser stopped at random for up to 0.2 s): 30 of 30 right for `side-panel`, 30 of 30 for the branch, and 30 of 30 for a panel that changes its side as rcl had it. The check before this row had 30 of 30 there too, so rare are both; the proof is in the cases that make them.
- **Time:** the planted faults of `ui` 12.3 and 12.0 min, and 12.3 and 12.2 before, in turns on one machine with 4 processors. `front`, the four looks with six components, 48.0 s and 49.1 s before, the mean of four pairs. The first repair waited in each page, and `ui` took 6 % more.
- **No limit changed, and no test, state, width or look is left out.**

## 2026-12-29 — AR-21.8: one app, 14 themes (no version)
AR-21.8 · 2026-12-29 · 13:05 to 14:20 UTC · 1 h 15 min
- **`ui/example/`:** an app of 20 components, a list of invoices. `take.py --look <theme>` gives it another theme, and changes files in `lib/look/` and the lock: no HTML, no script.
- **Ten themes from values alone:** academy, ram, rdr, rlx, wado, minimal, scifi, eightbit, fantasy and tube have a `values.css`, 25 to 44 names and no rule for a component. `take.py` reads it where a look has no `theme.css`. The board and the front check do not know these ten yet: the check takes 13.5 of its 30 minutes for four.
- **The same test in all 14** (`ui/tests/lib-example.spec.ts`): one page for each theme, and the whole way through the app, light and dark, at 390, 1024 and 1440 px, and the list dense at the three. It never opens the board.
- **Repaired in the base:** a loud button that is nearly black, or has the colour of what is pressed, did not answer a hand or a press. A line comes under its words now (`--a-band`; 0px in rcl, esc, portfolio and grv, which show it in their own way). And the letters in the search over a table have a name, `--a-size-search`.
- **rcl, pixel by pixel** (`docs/plans/ar-21/same.mjs`): the six components whose drawing this step touches (`page-head`, `dialog`, `split-button`, `edit-in-place`, `table-bar`, `form`), in each state of the contracts: 3,954 pairs, none differs. For the others the CSS of rcl is the same, but for the two new names and one line of the button that is 0px high there.
- **The public pages** say that most components keep their markup when the theme changes, and which do not: `themes.md`, `first-component.md`, `steps.md`, the README of the product. The pages of the components name the themes that come from values.
- The report, with what is not proved: `docs/plans/ar-21/report.md`. To press: `docs/plans/ar-21/app.html`. No version, no tag, and no limit changed.

## 2026-12-29 — TR-2: a train of three, TK-45, TK-47 and AR-23.1 (no version)
TR-2 · 2026-12-29 · 12:34 to 13:28 UTC · 54 min
- Three pull requests that were done and green come to main in one. Nothing new is built, and their entries are below as they were.

## Unreleased — TK-45: a change of look with the thread in view (no version)
TK-45 · 2026-12-29 · 09:56 to 13:23 UTC · 207 min
- **The years of a thread are worked out in one round and not in two.** A row says if it is in view (`data-view`), and is then `content-visibility: visible`; the others are `auto` as before (`ui/lib/instruments/thread.js`, `thread.css`). Copy both files together.
- **The board leaves the years out of view out** in the frame of a change, and takes them back in the task after it (`ui/gallery/board_instruments.js`).
- 360 to 545 elements for one change and not 594 to 742, and about 126 ms and not 160 in the middle look, main and this in turns on one machine. Five runs in a row were green at 1.51 to 1.62 times slower, one look in one of them only at the second measure. On a normal runner of GitHub 104 to 124 ms in each look, in one run of the last code; the largest cost that is left is the small points round the discs. The limit of 200, the cap and the fixed work are the same.
- No drawing changed. The cause with its measures: `docs/plans/tk-45/README.md`.

## 2026-12-29 — AR-23.1: doors, and compare (no version)
AR-23.1 · 2026-12-29 · 10:38 to 12:03 UTC · 1 h 25 min
- **`doors`:** panels side by side of which one is open. The others stay in view as strips with their names, and a press slides them. What is in a door is as wide as the open one from the beginning, so no word breaks anew on the way. With less than 220 px for the open one they lie under each other: in 358 px that is so for 5, and not for 2 or 3.
- **`compare`:** two states of one thing on each other and a line between them. The line is a native range, and a finger, the mouse and a press on the picture write it too. A press on a name shows all of that state, the next one brings the line back. Two pictures of different size lie on each other and none is stretched.
- **All that is dragged has a key and a single press:** the line, and the picture when it is nearer (four buttons). One finger never takes the scroll of the page: up and down it is the page's, nearer too.
- **Zoom is one file,** `ui/lib/zoom.js`, taken out of `large-picture`, which does what it did. Its 21 tests are the same, and its planted faults follow the lines that moved.
- **The front check reads words that stand on their side,** and takes a line over a picture as something that must have 3:1 on dark and on light.
- `rcl`, `esc`, `portfolio` and `grv` draw both; the other looks say "not drawn yet". Two rules in the file of rcl, none in the others.
- `lib-doors.spec.ts` and `lib-compare.spec.ts` test the two alone, 31 tests in 12 s here. 50 planted faults in the code and 6 in the look are found. No new test opens the board.

## Unreleased — TK-47: two touch tests that came and went (no version)
TK-47 · 2026-12-29 · 11:33 to 11:56 UTC · 23 min
- **Both were faults of the test; no component changed.** Chromium multiplies the places of a test's fingers by the size of the page in its last frame, so a pinch was larger or smaller with each frame between two moves (`lib-steps.spec.ts`). And the page ran for 0.3 s after the stroke of the test, so on a busy machine the finger came to a page that stood, and that is a tap (`lib-radar.spec.ts`).
- **Now:** the page grows in the last move of the pinch alone, 1.600 times with any wait; and the stroke is always a throw of 2 s, with the radar under the finger and a line that says when the page ran no more. No limit changed.
- `LATE=1` makes the machine late at the right place in both tests. Two planted faults are new: a pinch that is held, and a mark that turns when a finger stops the page. The causes: `docs/plans/tk-47/README.md`.

## 2026-12-29 — AR-18.46: a plan with bars (no version)
AR-18.46 · 2026-12-29 · 08:19 to 11:17 UTC · 2 h 58 min (58 min of it a wait for the checks)
- **`plan`:** bars on a line of time, one for each piece of work, with the days, the weeks, the months or the years over them, as many as have room. The native list stands in the component and is the only place of the days. With no script it is there, open.
- **It moves by key, by button, by mouse and by finger.** A press or Enter takes a bar into the hand, the arrows move it by a day, with Shift they change its length, Enter puts it down and Escape brings it back. Six buttons do the same. The app hears it one time, and a write that fails puts the bar back.
- **Right with no colour:** what waits is empty, what is done is full, what is late has strokes, a point in time is a square on its corner, and a word stands beside the name. The front check measures it.
- **Drawn in four themes** by the base, with one markup: rcl, esc, portfolio and grv. No theme adds a rule. The 11 others and the starter say "not drawn yet". No limit of a check changed.
- **No line goes through a name:** the lines of the days stand in the rows, where a bar can be.
- To press: `docs/plans/ar-18/plan.html`. No version, no tag.

## Unreleased — TK-44: a change of look in the four looks of the base (no version)
TK-44 · 2026-12-29 · 08:28 to 10:39 UTC · 131 min
- **Changes of 2 s are gone.** What waits for a pause waited 300 ms from the tap. When a frame was late, a hundred tiles were drawn in it. The pause begins with the frame now (`ui/gallery/board.js`, `rested`).
- **The frame of a change has less to do** in esc, grv, portfolio and rcl: it wears the drawings of the parts in view alone, the browser works out the root at once and not element by element, a toolbar measures itself one time, and a tile behind the bar of a phone waits. 81 to 103 ms with the `picked-card` in view on GitHub, and 133 to 176 before. The limit of 200 is the same.
- `ui/lib/toolbar.js`: a second sync in one task, with nothing changed between, measures and writes nothing. An app that took it takes the file again when its row is slow; nothing else changes.
- No drawing changed. The cause with its measures: `docs/plans/tk-44/README.md`.

## 2026-12-29 — AR-21.7: the seven that say how it goes (no version)
AR-21.7 · 2026-12-29 · 07:22 to 10:38 UTC · 3 h 16 min
- **One markup in rcl, esc, portfolio and grv** for `progress`, `waiting`, `grey-forms`, `message-to-close`, `app-message`, `error-page` and `used-space`. Until now rcl alone drew them. With them the four themes draw each component of a desktop app.
- **New in the markup:** the two ways of `error-page` are buttons of the library: `Try again` says `data-kind="main"`, and the link beside it has `data-part="button"`.
- **New names for a theme:** `--a-fault` and `--a-on-fault`, the ground of what went wrong and the sign on it; `--a-empty`, the grey of what is free or not there yet; `--a-used` and `--a-used-over`, the full part of a bar; `--a-weak`, how strong the quiet words of a message are.
- **One drawing for each thing:** `app-message` brings the cells of `message-to-close`; `upload` and `work-table` have the bar and the wait of `progress` and `waiting`, and no copy of them.
- **The themes keep their character.** esc: a bar is a tube with light in it, the wall of an error page is a row of lights, a message is a plate of glass. portfolio: what went wrong, and the head of what is on its way, stand on the orange. grv: a message and a bar stand in a dark window; more than there is room for has the hatched frame of the app.
- **rcl, pixel by pixel** (`docs/plans/ar-21/same.mjs`), each state of the contracts, light, dark, dense, right to left, forced colours, and a window as narrow as a phone: 1,660 pairs, 510 differ. `waiting` and `grey-forms`: none. Each difference:
  - `error-page`, 420 pairs: the soft edge of a block, at most 21 of 255 steps. The hole in the wall is empty now and not painted over, so it is right on a page that is a gradient. The focus on the link beside `Try again` has the red mark of the look; it had the one of the browser;
  - a button of a message that tries again keeps its stripes under a hand; they went away;
  - with forced colours: a busy button of a message has a dashed line, for the system takes the stripes away; the tick of `progress` and the signs of `used-space` have the ink of the system, where some could not be seen in the dark;
  - `upload`, `open-rows` and `pick-rows`: none. `work-table` at 595 px: the edge of one word, which falls on another state in each run.
- **`ui/fronts/rcl/desk.css` is gone,** for the base draws all that stood in it. The pages of `docs/plans/ar-18/` have their old rules in `desk-by-hand.css`.
- **Tests:** the planted faults of the seven in `front-check.spec.ts` stand in the theme now, with the same results; none went away. `lib-base.spec.ts` has the seven in three tests of the frame and no new test. The tests for a part that a look does not draw look at ram, for esc draws all. The loops of `test_desk.py` over `desk.css` hold for a look that brings one.

## 2026-12-29 — AR-18.45: charts, points (no version)
AR-18.45 · 2026-12-29 · 08:28 to 09:40 UTC · 1 h 12 min (46 min of it a wait for the checks on GitHub)
- **`chart` with `data-kind="points"`:** the third kind, for two numbers of each thing. A column with `data-kind="along"` on its head says where each row stands along the foot, and gives that scale its name.
- **Honest:** no line joins the points. A row with no place is not drawn and is counted in words. Two rows at one point make a larger one.
- **Right with no colour:** four forms, the main one full and the others open. The front check measures it.
- **By mouse** one reads the nearest point, by key each row, also two at one point.
- **Drawn in** rcl, esc, portfolio and grv, with one markup. No limit of a check changed.
- To press: `docs/plans/ar-18/points.html`. No version, no tag.

## 2026-12-29 — TK-41: a reset lets go at once, and a stall is no slow list (no version)
TK-41 · 2026-12-29 · 07:02 to 08:54 UTC · 112 min
- **What comes right after a reset of a form stays.** The parts let go of what they kept in a timer, so a script that writes after its `reset()`, and on a busy machine the letter of a person, came before it. That was the red test of `at-name` on `main`, and an app can meet it: `at-name` kept the old pick, `combobox` took words away that were written again, `combobox` and `multiselect` never asked the app, `upload` had the old file back and not the new one, `text-editor` undid the reset, and an error, a step of `form-steps`, a move in `two-lists` or a month that came after it went away.
- **One repair for all:** `afterReset()` in `ui/lib/core.js`. It runs when the browser has put the first values back: before the next event that a part hears, before `sync()` and before the library looks at a change, else with the timer. A `combobox` outside its form is brought in line too. `tag-field`, `date`, `any-colour`, `choice`, `stars`, `date-range`, `time-field` and `pick-in-levels` did not have the fault. `ui/tests/lib-reset.spec.ts` has a case for each part that did.
- **A test of time takes no single number any more:** `ui/tests/steady.ts` measures one time, and when that is over the limit five times more, each on a new page. The middle of the five is judged, corrected by the fixed work of `swap-judge.ts`, so a stall is no slow list. A green test costs what it did. In it: `multiselect`, `combobox`, `pick-rows`, `own-columns`, `thread`; and the 5,000 files of `guard/test_guard.py` take the middle of three. No limit changed.
- Seven planted faults of `docs/plans/ar-18` follow the lines that moved.
- The wait that TK-40 put into the test of `at-name` is out again, for the part needs none now.

## 2026-12-29 — TK-40: the checks do not grow with each component (no version)
TK-40 · 2026-12-29 · 06:52 to 08:33 UTC · 1 h 41 min (about 45 min of it a wait for checks and for 178)
- **A pull request that changes one component checks that one, and those that take something from it** (`ui/touched.mjs`): in the front check, its planted faults, the files of tests with the name of a component, and the pages of the site and of the guides. The log of each job says what was left out and why. main checks all, as before.
- **On any doubt all is checked:** a push to main, the night, a person at a machine, no base, another base than main, a file that is new, gone or renamed, and each file that nobody wrote down as harmless. So the drawings of the base, the tokens and the CSS of a look, the helpers of the library and of the tests, the check itself and a style sheet whose rules can reach another component start all. A job of `board` that cannot fetch the base is red, for the other parts would be cut from another list. `ui/touched.test.mjs` plants a fault for each of these.
- **The four parts of `board` end together.** Playwright cut them by the number of tests, so one took 18 minutes and another 6. Now by the time of the tests (`ui/tests/times.json`).
- **The front check of the 12 looks that the base does not draw runs on the four machines of `board`** (`ui/tests/lib-looks.spec.ts`), and `front` checks the other four and compares all 16 with each other. A person who runs the command has all 16 in one run, as before.
- **What was done two times is done once:** the board at each width, the room for the words and the view of one part open a page one time for all widths (each width is still the first one of some pages, but no longer of each look and mode); axe reads the whole board while all is closed, and with the sheet, the note and the error open it reads those three, what opened them and the bar; the page of a part that is on no board is not opened to see that; a look that is only here to be compared is asked for no part that nobody holds against it.
- **One test is gone:** "a tint that says so is no fault". "Two tints of one look stand beside each other" holds the same: with the fault planted that the check does not read what `app.toml` says, both were red.
- **`node ui/times.mjs`** says where the time of the three jobs goes, in the newest run of main beside the one 12 runs before it, for each step and each file of tests.
- **A test that was red on main** (`at-name`, two with one name) wrote into the field in the same moment as the reset. It waits one task now, as the part does.
- **No part, look, state, width, rule or limit is left out on main.**

## 2026-12-29 — AR-18.44: charts, bars (no version)
AR-18.44 · 2026-12-29 · 07:22 to 08:19 UTC · 57 min
- **`chart` with `data-kind="bars"`:** the second kind, on the table, scale, words and keys of the lines. Beside each other, in a pile (`data-pile`), or lying (`data-lying`), where a long name is whole.
- **Honest:** a bar begins at 0, always. No number is an empty place, 0 is a thick line on the ground, and under 0 a bar goes the other way. A pile that lacks a number has a broken line over it.
- **Right with no colour:** the main bar is full, the others have a filling of their own. The front check measures it.
- **By key:** in bars that lie, down is the next row.
- **A repair for lines too:** a minus on a page from right to left stands before its number.
- **Drawn in** rcl, esc, portfolio and grv, with one markup. No limit of a check changed.
- To press: `docs/plans/ar-18/bars.html`. No version, no tag.

## 2026-12-29 — TK-38: the tests of the front check run side by side (no version)
TK-38 · 2026-12-29 · 05:18 to 08:04 UTC · 166 min
- **The step "The front check finds one planted fault per rule" takes about 70 % of its time:** 449 s, and 604 and 680 s before, on one machine with 4 processors. On GitHub 8 min 18 s, and 10 min 17 s before, one run each. The 60 % that were asked for are not reached.
- **The machine stood 42 % idle:** each of the four workers waited for the next frame of a screen with one tab. Now the runs of a group go on side by side (`ui/tests/front-check/side-by-side.ts`): 12 tabs in all for the short ones. The long ones keep one tab in each worker: beside others they passed the 30 s of a test on GitHub.
- **A run is one step for the test runner.** It wrote a step and read the stack for each of the hundreds of calls to the browser: half of the work in Node.
- **The instruments keep the load they had:** the check looks at a hit by the clock, and with 12 tabs on GitHub it missed a planted flash of 0.4 s.
- **No test, fault, part, state, width, look or limit changed,** and `ui/front-check.mjs` is the same file. A run that began before its test is held to the 30 s of a test as a whole.

## 2026-12-29 — AR-18.43: charts, lines (no version)
AR-18.43 · 2026-12-29 · 03:49 to 08:02 UTC · 253 min
- **`chart`:** the numbers of a table as lines. The native table stands in the component, closed under the picture, and is the only place of the numbers. With no script it is there, open.
- **Honest:** an empty cell is a gap in the line. The scale begins at 0; where that would make all lines flat it begins later, says so in words beside the unit, and its foot is a broken line. Rows with a date stand where the date is.
- **Right with no colour:** each line has a stroke, a point and a name of its own, and the main one is thick. The front check measures it.
- **By mouse, finger and key:** one stop, the arrows go from row to row, and the row with its numbers stands over the plot, so nothing covers the lines. A screen reader hears the same.
- **For bars, points and a plan over time:** scale, axes, table and keys stand ready, `ui/lib/scale.js` and `docs/plans/ar-18/README.md`.
- **Drawn in four themes** by the base, with one markup: rcl, esc, portfolio and grv. The 11 others and the starter say "not drawn yet". No limit of a check changed.
- To press, with a switch for the four themes: `docs/plans/ar-18/chart.html`. No version, no tag.

## 2026-12-29 — AR-21.6: the thirteen of the frame (no version)
AR-21.6 · 2026-12-29 · 02:29 to 07:05 UTC · 276 min (141 min of it a wait for the checks, for TK-37 and for AR-21.5)
- **One markup in rcl, esc, portfolio and grv** for `top-bar`, `side-nav`, `breadcrumbs`, `many-tabs`, `page-head`, `product-menu`, `commands`, `tree`, `list-to-select`, `move-by-hand`, `two-panes`, `pick-in-levels` and `tour`. Until now rcl alone drew them. With them a whole page changes its theme with one line: `docs/plans/ar-21/frame.mjs` puts one together and takes its picture.
- **New in the markup:** the first act of `page-head`, and `Next` and `Done` of `tour`, say `data-kind="main"`. The button "More" of `page-head` is a `data-part="button"`. The button of `top-bar` that shows a lens and no word says `data-sign="lens"`.
- **New names for a theme:** the quiet ink on the soft ground (`--a-quiet-soft`), nine squares and a step up as signs.
- **The themes keep their character.** esc: the name of the app in the letters of its titles, and the glass of its sheet for what opens. portfolio: the page where one is stands on the orange, the name in the narrow heavy letters. grv: what one presses to go somewhere is a key, the one where one is has the teal, and a tour speaks in a dark window.
- **rcl, pixel by pixel** (`docs/plans/ar-21/same.mjs`), each state of the contracts, light, dark, dense, right to left, forced colours, and a window as narrow as a phone: 10,197 pairs, 2,913 differ (1,190 of them are the lens of `top-bar`). Each difference:
  - `top-bar`: the lens is one form now and not a picture in a mask, so its edge differs, in each picture. Dense and folded it is 13 px wide: the button had left it 8. The field of the search is 28 px high there with letters of 14, as each dense field; it was 32 and 18;
  - `commands`: a command that has the focus itself has its frame inside its row, and the box does not cut it any more;
  - `side-nav`, dense and over the page: as wide as in the large size, 86 % of the window and not 208 px;
  - `side-nav` in the rail: the words that come out beside a picture have the counted letters of each tooltip;
  - `two-panes`, one over the other, folded, from right to left: its arrow points down, as from left to right. It pointed up;
  - `pick-in-levels` that is wrong: its arrow stands half a pixel lower, in the middle of the line; dense its words stand 1 px lower. Its value, which nobody sees, is 1 px and no longer 4;
  - what is pressed or open stands on the full tone, and its mark of the focus and its point have the ink of that, not the red: `top-bar`, `side-nav`, `breadcrumbs`, `many-tabs`, `product-menu`, `tree`, `list-to-select`. In the dark the red had 2.4 to 1 there;
  - with forced colours the signs, the points and the bars have the colours of the system, the row in the hand is `Highlight`, and why a marked command is off can be read;
  - left as it was: the red bar at the edge of a marked command and of a chosen street has 2.4 to 1 in the dark. The full ground says it too.
- **The pages of `docs/plans/ar-18/`** have the markup of their day. What drew the frame there stands in `frame-by-hand.css` beside them, and what the frame and the tables had together in `desk-by-hand.css`. All of them look as before: compared at 1200 px, and at 390 px dense.
- **The guides of the thirteen** say that four themes draw them.
- **Tests:** `lib-base.spec.ts` has the rules of an app for links, lists, headings and its own margins, the contrast of each word at rest and under a hand in light and dark, and the signs with forced colours. The 59 planted faults of the thirteen in `front-check.spec.ts` stand in the theme now; none went away.
- The markup by hand of the 13 in rcl is gone, and the CSS that only it used: `desk.css` has 122 lines that are not blank now, with the ten of tables gone too, and had 458 before the two rows.

## 2026-12-29 — AR-18.41: a text editor (no version)
AR-18.41 · 2026-12-29 · 02:34 to 05:58 UTC · 108 min, and 1 h 36 min parked
- **`text-editor`:** a field for a longer text with headings, lists, bold, italic and links, with the tools in a `toolbar` over it. By key too: Ctrl B, I, K, Z. A word, a tool and a paste are each one step of the way back.
- **A paste brings no foreign code into the page.** It is read as data and drawn anew, with new nodes: nine tags, and no attribute but the address of a link. The same holds for a drop, for a keyboard that puts in more than letters, and for a text that was saved. Nothing is fetched. A picture is left out, and a line says so.
- **The value** is that of a native textarea that nobody sees: it goes with the form, can be required, and comes back with a reset. `cleanNodes()` of `rich-text.js` gives clean nodes for a page that shows such a text.
- **Drawn in four themes** by the base, with one markup: rcl, esc, portfolio and grv. esc gives the box for a link the ground of its other boxes. The 11 others and the starter say "not drawn yet".
- **`take.py`** keeps a rule for `::highlight(name)`; before, the browser dropped it. **The front check** knows the editor.
- To press, with a switch for the four themes: `docs/plans/ar-18/day-report.html`. No version, no tag.

## 2026-12-29 — AR-18.42: a QR code (no version)
AR-18.42 · 2026-12-29 · 03:17 to 05:09 UTC · 112 min
- **`qr-code`:** the address of a link, or a short text, as a code that the camera of a phone reads. The same link stands beside it, so nobody needs a camera. The code is made in the page: no request, and nobody else sees the text.
- **Four things that it says in the place of the code:** it is on its way, it is too old (with a button for a new one), a phone has read it, and the text is too long. The place keeps its size, and the focus is never lost.
- **Made to be read:** dark on light by night too, four squares of free ground round it, and each square a whole number of pixels, 3 or more.
- **Proved with no phone:** the squares are the same as those of another encoder in all 20 sizes and four levels (`ui/qr-code.test.mjs`). ZXing or jsQR read each of 864 pictures of the drawn component: four themes, light and dark, large and dense, from 1 to 666 bytes, straight, turned, blurred, small, from the side, and as a poor photo (`docs/plans/ar-18/read-42.py`). No real phone was here.
- **Drawn in four themes** by the base, with one markup: rcl, esc, portfolio and grv. No theme has a line of its own for it. The 11 others and the starter say "not drawn yet".
- **The front check** knows it, and asks for 7:1 between the squares and their ground, the dark ones on the light. No limit changed.
- **One new tool for the tests:** `jsqr` 1.4.0 (Apache-2.0), a decoder. Nothing of it goes to a page or an app.
- To press, with a switch for the four themes: `docs/plans/ar-18/phone-code.html`. No version, no tag.

## 2026-12-29 — AR-18.40: a picture row (no version)
AR-18.40 · 2026-12-29 · 02:34 to 05:24 UTC · 1 h 11 min, and 1 h 39 min parked
- **`picture-row`:** pictures or cards beside each other, as many whole ones as there is room for, and the rest one step away. The row is a list that the browser scrolls, so a finger, a wheel and the Tab key work with no script.
- **By key and by button:** the arrows go to the next picture, Home and End to the ends, and two buttons go on by as many as are in view. The focus stays on the button, also at the end. A line and a few words say which ones are in view, and a screen reader hears it one time, when the row stands still.
- **It never moves by itself.** When all of them fit, the buttons are not there.
- **Drawn in four themes** by the base, with one markup: rcl, esc, portfolio and grv. No theme has a line of its own for it. The 11 others and the starter say "not drawn yet".
- **The front check** knows it, and measures the line. It leaves out a picture that is wholly beside what is in view, and finds one that is cut. No limit changed.
- To press, with a switch for the four themes: `docs/plans/ar-18/picture-row.html`. No version, no tag.
- **`month`, `date` and `at-name` follow the forms of AR-21.4:** `date` has the box of a field from `draw/field.css`, `month` the letters of the calendar in `date-range`, and the list of `at-name` is that of a `combobox`: glass in esc, keys in grv. The names that stood two times in `draw/names.css` and in the themes stand there one time.
- **Holds** AR-18.17, AR-18.39 and AR-18.42, each with an entry of its own.

## 2026-12-29 — AR-18.39: a name with @, and a foot bar (no version)
AR-18.39 · 2026-12-29 · 01:38 to 02:28 UTC · 50 min
- **`at-name`:** while a person writes, `@` opens a list of people under the field, and another sign, as `#`, a list of things. The letters make it shorter, the first name is marked, and Enter or Tab puts it into the text. The form gets the text, and beside it the values of those who are named. The names are in the markup, or the app finds them.
- **Safe in a chat:** an app that sends with Enter does not hear the Enter that takes a name. One Ctrl Z takes a name back.
- **`foot-bar`:** the three to five main places of an app at the foot of a phone, as native links. The open one has a line, stronger words and a stronger sign. In a wide bar the sign stands beside the words. The bar says how high it is as `--foot`, so the last row of the page, a floating button and what has the focus are clear of it.
- **Drawn in four themes** by the base, with one markup: rcl, esc, portfolio and grv. rcl has no line of its own; portfolio and grv give the mark their orange, and in esc the open place is pressed into the glass. The 11 others and the starter say "not drawn yet".
- **The front check** knows both. No limit changed.
- To press, with a switch for the four themes: `docs/plans/ar-18/name-foot.html`. No version, no tag.

## 2026-12-29 — AR-18.17: a month, and a date (no version)
AR-18.17 · 2026-12-29 · 01:07 to 01:49 UTC · 42 min
- **`month`:** the days of one month in the page, to pick one from. The arrows go through the days, a month and a year; Enter takes one. A day that is not free (`data-off`: a date, or a day of the week) is struck out: the arrows reach it, and nothing picks it. The app hears of another month before it comes, and can write which days of it are not free.
- **`date`:** one day in a field, typed into the browser's own date input or picked from the same `month` in a box beside it. A day that is not free is held back when it is typed too.
- **The words, and the first day of the week,** come from the app. The value is that of a native date input in both, so it goes with a form and a reset brings it back.
- **`date-range` stays as it is.** It has the same code for the days (`ui/lib/calendar.js`), and not yet the same markup: that change is in the backlog.
- **Drawn in four themes** by the base, with one markup: rcl, esc, portfolio and grv. The 11 others and the starter say "not drawn yet".
- **What the guides say of a day:** `field`, `date-range`, `time-field`, `field-extras` and `select` send a person to `date`, and not to the input of the browser alone.
- **The front check** knows both. One measure of the board changed (`ui/tests/swap-layout.spec.ts`): a day of `month` in a tile of 288 px may be 36 px wide or more, for seven stand in a row. Its height stays 44 px.
- To press, with a switch for the four themes: `docs/plans/ar-18/one-day.html`. No version, no tag.

## 2026-12-29 — AR-21.5: the ten of tables (no version)
AR-21.5 · 2026-12-29 · 00:02 to 05:22 UTC · 320 min (about 185 min of it a wait for checks, for AR-21.4 and for TK-37)
- **One markup in rcl, esc, portfolio and grv** for `work-table`, `pick-rows`, `act-on-many`, `table-bar`, `open-rows`, `own-columns`, `cells-to-edit`, `huge-table`, `pagination` and `history`. Until now rcl alone drew them. Ten files of markup went out of rcl, and 157 lines of its CSS.
- **Each theme keeps the character of its app.** esc: a table is a plate of glass, and the page that is open is pressed in. portfolio: the heads are labels in capitals over the thick line, and orange is what is on: the head that sorts, a tick, the page that is open. grv: a table is a dark window with a yellow head where it sorts, ticks are teal, and pages and tools are keys.
- **A table scrolls by itself** in a place with a height of its own, and the line under it stays. That was a rule of the tile of rcl, so an app had to write it. It is in the layout now (`ui/lib/work-table.css` and the five round it; `pick-rows.css` is new).
- **The order of the CSS:** what stands in other parts comes first, so the part round it has the last word (`INNER` in `ui/take.py`). A work table stands in five others, and by the alphabet it came after them.
- **Three new names for a theme:** `--a-sign-sort` and `--a-sign-sorted`, the arrows of a head, and `--a-tool-out`, how far a tool stands out of the edge so that its word begins at the edge.
- **The main action in a bar over a table** says `data-kind="main"`, and is the one loud key among the words.
- **rcl, pixel by pixel** (`docs/plans/ar-21/same.mjs`): 9,775 pairs of pictures in each state of the contracts, light, dark, dense, right to left, with forced colours, and in a window as narrow as a phone. 2,868 differ, all of them for one of these reasons:
  - `table-bar`: the lens and the cross of the search are those of the base since AR-21.4: the cross is 12 px and not 14, the lens differs at its edge, and so does the place of the mark of the focus. With the focus in it the grounds of the tags differ by 1 or 2 of 255;
  - `own-columns`: the button "Columns" keeps its words under the mouse while its box is open. They had the colour of the ground there. In the dense size it ends at the edge; it stood 8 px outside;
  - `act-on-many`, dense, also in `pick-rows`: the line is 30 px high, as the bar whose place it takes. It was 32, from a rule for another toolbar. Its cross is as wide as high; it was squeezed to 12 by 14 px;
  - the menu of `act-on-many` has the mark of the focus and the soft ground of each other menu. They were mixed for the dark line that it opens from;
  - with forced colours the signs, the ticks and the points have the colours of the system, and the line for many is a frame on the ground of the page.
  - With these put back (`OLD=1`) and without forced colours: 7,889 pairs, and only the search of `table-bar` differs (72). In some runs the columns of `work-table` stand less than a pixel elsewhere; the old drawing against itself does the same.
- **A find, repaired:** the words below a row of `open-rows` did not wrap in an app, for its style sheet has `table.css` after `open-rows.css`. The board has them the other way round, so nobody saw it. A test at 390 px holds it.
- **A find, repaired:** in the markup of rcl a line of `history` that begins with a name had it at its end: "paid 240.00Mill Bakery". An app that copied it had that too. The new one is right.
- **Tests:** one page with the tables, the same hands on it in each theme, light and dark (`ui/tests/lib-base.spec.ts`): tick, open, edit, take a column away, turn a page, and all words at 4.5 to 1. The signs of the tables are in the test with forced colours. The faults that a test plants in the ten stand in `theme.css` now, with the same results. No limit changed.
- **The review found two errors, both in grv by day:** a button, a field or a switch in a table, and the pages of a list in a box that opens, had light words on light keys (1.08 to 1). It also found that a table in a popover was 0 px wide in each theme, that rules of a page for `th`, `td`, `li`, `label` and headings moved the ten, and two weak hovers in grv. All are repaired, and the tests measure them now.
- **The tile of `pagination`** on the board is 38 px higher, for the fields of esc and the keys of grv.
- **The front check** took the tools of the line for many as controls of `pick-rows` too, for they say `data-part="button"` now: a quarter more pictures, and on a slow runner three planted faults passed their 30 s. In `pick-rows` it looks at the first of them, with the focus, which is new; `act-on-many` has all of them in each state, as before. No limit changed.
- **The guides of the ten** say that four themes draw them.
- **The pages of the older rows** (`docs/plans/ar-18/`) keep the old drawing in `table-by-hand.css` there.

## 2026-12-29 — TK-37: the front check does no work two times (no version)
TK-37 · 2026-12-29 · 02:29 to 04:50 UTC · 141 min
- **The check of all 16 looks takes 7 min 55 s and not 14 min 26 s,** on one machine: 55 %. It says the same lines: 65 without the list of known faults, none with it.
- **A tab waited most of its time.** Each picture waits for two frames of a screen, so the machine stood half idle. Three tabs share a processor now (`jobs`), and each wait is as long as before.
- **What was done two times is done once:** a page that nobody touched is not opened again and not taken again, a smaller picture is cut out of the larger one, the selectors of a look are asked for once and not for each part, and steps that follow each other go in one trip.
- **A page opens with less work:** the sheets of a look stand in it as `<style>`, so the browser reads only what it needs.
- **No part, look, state, width, rule or limit changed.** One wait is longer: on a new page the check waits 120 ms for the first line of a region, which it met by luck before.
- One planted fault more, an `@import` with a semicolon in its address, and a test that a piece of a picture is the picture.

## 2026-12-28 — AR-21.4: the thirteen of forms, and with them field, select, checkbox, radio and search (no version)
AR-21.4 · 2026-12-28 · 22:30 to 02:33 UTC (29 December) · 4 h 03 min (in it about 1 h 50 min of wait for checks and for the rows before it)
- **One markup in rcl, esc, portfolio and grv** for `form`, `combobox`, `multiselect`, `tag-field`, `number-field`, `field-extras`, `switch-field`, `range-slider`, `date-range`, `time-field`, `upload`, `edit-in-place` and `form-steps`. Until now rcl alone drew them.
- **`field`, `select`, `checkbox`, `radio` and `search` too:** each of the four themes drew them by hand, with boxes of its own round the elements. That markup is gone in the four, and the CSS that only it used. The 11 other themes draw them as before.
- **What asks for something is drawn one time,** in `ui/lib/draw/field.css`: the name, the box, the line under it, and a button in the box. A select and a field beside each other have one height now.
- **New names for a theme,** in a block of their own in `names.css`: the letters of a name over a field, the ground and the ink of a wrong value, what one has chosen, the box of a tick, the knob and the way of a slider, and the signs.
- **The themes keep their character:** esc has its slanted small names, the sunk glass and the raised knob. portfolio fills a wrong value with its orange, and what is chosen too. grv prints its names small, a wrong value has the hatched red frame, a radio is a lamp in its window, a switch is a window with a key in it, and an answer, a day and a time are keys on a plate under a dark window with the month.
- **What is lost, on purpose:** the tile of `field` had one large number in each theme (rcl with its line of days, grv with a window over it). It is the field of a form now, as an app has it.
- **rcl, pixel by pixel** (`docs/plans/ar-21/same.mjs`), each state of the contracts, light, dark, dense, right to left, forced colours, and a window as narrow as a phone. The same, but for:
  - `field`, `select` and `search`: 44 px high with letters of 18 px, as each field in a form. They were 48 and 21 beside it. Their hint is in the counted letters;
  - `combobox`, `multiselect` and `tag-field`, dense: 28 px and letters of 14, as the fields beside them. They stayed large by mistake. Their list has one line round it and not a second one inside at the top and at the foot: that came from `list-to-select`, which has the same class;
  - `combobox` and `multiselect` that are off: their arrow does not answer a hand any more;
  - `time-field`: the time stands under its name. It stood 8 px further in;
  - from right to left, the red point of an error has its 7 px on the side of the words;
  - `switch-field`: a wrong one keeps its red line under the mouse. A black line came over it;
  - `search`, `combobox`, `multiselect`, `tag-field` and `field-extras` that are read only have the broken line of a field that is read only. In the old drawing `search` had it, and the others looked as if one could write in them;
  - `search` that is off: its cross is as quiet as its lens;
  - `upload`: with a file over it, the place stays full under the mouse too. It turned grey there, with its words in the colour of the page, and nobody could read them;
  - `multiselect`: one or two pixels of a letter differ by 1 of 255;
  - with forced colours the signs, the ticks, the points and the thumbs have the colours of the system;
  - the arrow "try again" of `upload` differs in 5 pixels at its edge, by at most 5 of 255.
- **What is wrong can be read in each theme,** and what stands in a window too. portfolio fills a wrong value with its orange, and the units, the tags and the signs in the box go with it now. In grv a value to edit and a wrong place for files were dark on dark, or light on light, in a box that opens. A new test measures all of these in the four themes, right and wrong, on the page, in a box and in the head of a panel. It reads `any-colour`, `two-lists` and `comments` too, which came at the same time, and found two of them dark on dark or light on light in a window of grv.
- **An app with rules of its own for `label`, `li` and `input`** does not move or change them. The test knows these rules now.
- **"Make your kit" has the base too:** it takes five of these. A kit of the four themes has the one markup, in the same box as its other components (`ui/test_make.py`, rule for rule as `take.py`). The tile of such a part takes two colours as the tiles beside it do; a test on GitHub found it darker, with words at 4.1 to 1. The sweep of random kits (`ui/make/sweep.mjs`) missed a line at the lower edge of a box, one row under what it measured, and sees it now: 200 kits, no fault.
- **The board, the documentation, the template and each `DESIGN.md`** draw them from the base. Two faults came out on the way and are repaired: the view of one component in all themes, and the page of `field` on the site, had none of its drawing.
- **The front check** looked for a sign that lies on the words of a field among the elements beside it. In the one markup the name and the hint stand there too, so it asks now if they are on the same line, and it measures a sign that is painted in `::before` or `::after`. The faults that a test plants in the eighteen stand in `theme.css` now, with the same results. No limit changed.
- **Four tiles of the board** are 4 to 10 px higher, for the fields of esc and the keys of grv.
- **The pages of the older rows** (`docs/plans/ar-18/`) have the markup of their day. They keep its drawing in `form-by-hand.css` there, and are the same to the pixel.

## 2026-12-29 — TK-36: the board does not move when its letters come late (no version)
TK-36 · 2026-12-29 · 01:07 to 01:51 UTC · 44 min
- **Why `board.spec.ts` ("no cell moves while the looks change in one page", 1440 px) was red now and then, with 0.010732827620643648:** the first look was measured in the letters of the system. "Approve, Send back, Decline" had no room in a line then, and `button-group` put them under each other (0.0070281). When Inter came, they went back (0.0037047). The sum is the number of GitHub, to the last digit. A machine that has Inter does not show it.
- **Stand-in letters:** Arial, Liberation Sans or Roboto, and Times New Roman or Liberation Serif, made as wide and as high as the two families of esc, stand behind them on the board (`STAND_INS` in `ui/gallery/board_build.py`). No component and no theme changed.
- **A second fault in the same number:** in a page that comes in pieces the first group of the switches took the room of the second, and gave it back (up to 0.0094 alone). The first picture waits until both are there: `<link rel="expect">` in `ui/gallery/board.template`.
- **Numbers,** 1440 px, on a machine with no Inter, the letters 700 ms late: before, 80 of 80 loads were over the limit of 0.01, at most 0.01255; after, 0 of 80, at most 0.00166 (40 with the CPU as it is, 40 with it 4 times slower). No limit changed. The last picture is the same to the pixel at 390 and 1440 px, in both forms, each painted whole and with the CPU as it is.
- **Six new tests** hold the letters back, and stop the page in the middle of its switches, at three widths each. Five of them were red before; the switches at 768 px did not move before either. A tile that was moved on purpose is found, by the old test too (0.0256).

## 2026-12-29 — AR-18.38: any colour, and stars (no version)
AR-18.38 · 2026-12-29 · 00:00 to 00:55 UTC · 55 min
- **`any-colour`:** a field for any colour. One types a code (`#2f6f8f`, `2f6f8f`, `abc`, `rgb()`, `hsl()`) or a name, and the form gets `#rrggbb`. A button beside it shows the colour and opens a box: an area for how strong and how light, the hue, and the ready colours of the app with their names. What is no colour is not valid, and the field says so when one leaves it.
- **`stars`:** a person gives one to five, as native radios with one stop of the keyboard, reads what was given in words, and can take it back. Or it shows a score: 4.3 fills three tenths of the fifth star, with the number beside it. Small, it is one star and a number.
- **All of it by key:** the arrows move the point on the area by one percent, with Shift by ten.
- **Drawn in four themes** by the base, with one markup: rcl, esc, portfolio and grv. rcl has no line of its own. In portfolio the stars that one gives stand on its orange. The 11 others and the starter say "not drawn yet".
- **New names for a theme:** `--a-sign-star`, `-star-none`, `-stars`, `-stars-none`, and `--a-hues`, which is what is measured and which no theme changes.
- **The front check** knows both. No limit changed.
- To press, with a switch for the four themes: `docs/plans/ar-18/paint-stars.html`. No version, no tag.

## 2026-12-29 — AR-18.37: floating button, and two lists (no version)
AR-18.37 · 2026-12-29 · 00:00 to 00:48 UTC · 48 min
- **`floating-button`:** the main action of a page, in reach at the foot of the window: one button, or a button with a menu. Its words go while a person reads down and come back on the way up. By key it is reached before the page, and the browser scrolls what has the focus clear of it.
- **`two-lists`:** what is there and what is chosen. One ticks some and moves them over, back, and up or down, by finger, by mouse and by key. After a move the focus is on the next one, and never lost. A search in each list hides and takes no tick away. The values go with a form, in their order.
- **Drawn in four themes** by the base, with one markup: rcl, esc, portfolio and grv. By hand is only the character of rcl: the red sign on the button, and the ground of the page under a hand. The 11 others and the starter say "not drawn yet".
- **The front check** knows both. No limit changed. The window of the seed test of rstr is 8000 px high and not 6000, for the board above it has two tiles more.
- To press, with a switch for the four themes: `docs/plans/ar-18/main-lists.html`. No version, no tag.

## 2026-12-28 — AR-18.35: comments, and a large picture (no version)
AR-18.35 · 2026-12-28 · 22:30 to 00:17 UTC (29 December) · 1 h 47 min (55 min of it a wait for AR-21.3, AR-18.36 and the checks)
- **`comments`:** what people said about a thing, with the answers under it, and a field. A person can answer, change their own words, or take them away. What was typed stays in the field until the app has it, so a write that fails loses no word. The focus is on what is new, and never lost when one goes.
- **`large-picture`:** a small picture opens over the whole page. One comes nearer (+ and -), moves over it (the arrows), turns it (R) and goes to the next one. By mouse and by finger too. A small map with a red frame says which piece one sees. When the large file does not come, the small one stands there and words say so.
- **Drawn in four themes** by the base, with one markup: rcl, esc, portfolio and grv. By hand is only the character of rcl: a field is a line at its foot. The 11 others and the starter say "not drawn yet".
- **Five new signs for a theme:** `--a-sign-plus`, `-minus`, `-next`, `-turn` and `-lock`.
- **The full button under a hand** in esc and grv has a line now and no tint: in grv its words were too weak, and in esc nobody saw the hand.
- **The front check** knows both. No limit changed.
- To press, with a switch for the four themes: `docs/plans/ar-18/talk-pictures.html`. No version, no tag.

## 2026-12-28 — AR-18.36: machine mark, and old notes (no version)
AR-18.36 · 2026-12-28 · 23:00 to 00:57 UTC (29 December) · 1 h 57 min (in it 52 min of wait for the checks)
- **`machine-mark`:** says that a machine wrote these words, or worked out this value. A strip of points stands along the words, and a button with an M of the same points opens from what it was made, when, and how wrong it can be. For one value in a line there is a small one, the sign alone.
- **`old-notes`:** what the app has told, to read again, in a box at a button. The button says how many are new. A note is new until a person had it in view and the box closed; one further down stays new. It can keep what a toast or `several-notes` says, and what is taken back there goes from here too.
- **Drawn in four themes** by the base, with one markup: rcl, esc, portfolio and grv. By hand is one rule for rcl: the number on a button that a hand fills is the other way round. The 11 others and the starter say "not drawn yet".
- **One new name for a theme,** `--a-sign-machine`: the M.
- **The front check** knows both. A new note must be told from one that was seen with no colour, and an empty list must say so.
- This is the end of the list "later" of AR-17, but for "Plan with bars", which is not built, and what AR-18.35 brings.
- It stands on AR-21.3: the two boxes take the edge, the corner and the shadow that a box has there.
- To press, with a switch for the four themes: `docs/plans/ar-18/mark-notes.html`. No version, no tag.

## 2026-12-28 — AR-21.3: the twelve that open over the page (no version)
AR-21.3 · 2026-12-28 · 18:20 to 22:44 UTC · 4 h 24 min (in it about 100 min of wait for checks)
- **Twelve more with one markup:** `menu`, `popover`, `tooltip`, `split-button`, `button-group`, `help-button`, `right-click`, `small-question`, `dialog`, `side-panel`, `several-notes` and `toolbar`. With the eight of AR-21.2 that is 20 in rcl, esc, portfolio and grv. The twelve files of markup went out of rcl, and 51 lines of its CSS.
- **A default field** is in the base, as the button is, for the dialog and the help button have one in them. The tile of the field stays drawn by hand until AR-21.4.
- **Three kinds of button more or less loud:** `main`, `danger` (the thick line) and `quiet`, as an attribute and not a class.
- **rcl is the same,** pixel by pixel (`docs/plans/ar-21/same.mjs`, now with a window as narrow as a phone too), but for these, each on purpose:
  - with forced colours the point of a busy button, the line round a tooltip and the point of a tool that is on are seen; they went away there. The three points of a line in `right-click` are three; they were one bar. The tick and the arrow of a menu are seen;
  - "More" of a toolbar stays full under the mouse while its menu is open; it lost its sign there;
  - the thin cross of a note differs by at most 10 of 255 at its edge.
- **A find:** the markup of `side-panel` in rcl had the panel before the page. So it stood on the left and the rows were as narrow as their words, on the board and in an app that copied it. The new markup is right.
- **A theme with a pill for a corner:** a box that opens has at most 20 px, or it cuts its words. A test holds it.
- **A rule of a page for each `button`** does not reach the bare buttons in a part any more with its corner, shadow, letters or least width, nor one for each `input` the fields of `filter-rules`.
- **esc:** what lies over the page is the glass of the sheet of its app. Before that its notes shared 81 % of their styles with grv, and the limit is 80. Its button group has letters of 14 px: with 15 the three words did not fit in a tile of 312 px, and the page moved while it came in.
- **grv has the character of its app:** the words on keys in small letters, a dark window for what tells something (popover, small question, help, notes, the head of a dialog and of a panel), the items of a menu and the tools of a bar as keys on a plate, the one that is on in its colour, and the hatched frame round a key that works. Only `theme.css` changed, 47 lines now; no HTML and no layout. Before and after: `docs/plans/ar-21/grv-390.jpg`, `grv-1440.jpg`.
- **What stands in a box that opens can be read:** a new test measures each kind of button, a field with its help, tools and a menu there, in each theme. A theme can give such a box a ground of its own, and its names go down to all that stands in it: the first cut of grv had light words on light keys.
- **portfolio:** two facts of a record stand beside each other on a phone of 390 px.
- **A busy loud button** has its point in the ink of its words. In a theme whose mark is the colour of that button the point was not seen.
- **The board warms up each look on a copy that nobody sees.** A part that a look does not draw stood there with no CSS, and the browser counted it as a thing that moves. It is left out now.
- **The front check** of all looks has no fault that is not in the list of known ones. No limit changed. The faults that a test plants in the twelve stand in `theme.css` now, with the same results.

## 2026-12-28 — AM-7: armory 0.5.0 (the library; no version of the toolkit)
AM-7 · 2026-12-28 · 22:27 to 23:01 UTC · 34 min (18 min of them a wait for the checks of the source commit)
- **The version:** `ui/product/VERSION` is 0.5.0, and "Unreleased" of `ui/product/CHANGELOG.md` became `[0.5.0]`. Eight new components, the site in one grid with its search in the bar, and three repairs. The text for the release: `docs/plans/ds-5/release-0.5.0.md`.
- **The source is commit 3c6c6203eb1b8f294484b96d4009a5f4d1ba2206, and not `main`:** the base (AR-21) is on `main` for eight components only, and does not go out in halves.
- **One thing breaks since 0.4.0:** an app that writes progress into the title or the text of `message-to-close` or `app-message` while the button works. The button is free at once now, and a second press calls the app again. The review found it; the changelog of the library says what to do.
- **Nothing else does:** 121 components in 15 looks, taken with 0.4.0 and updated: no file gone, no markup changed, no colour name gone, and the style sheets of `academy` and `rcl` alone are other ones. No contract changed (`node ui/breaking.mjs --since dbb97a77`). The new check of a look finds 0 faults in two looks of 0.4.0.
- **The row "Search" is out of the menu of the site:** the field in the bar is on each page.
- **Two repairs had no line in the changelog of the library** and have one now: `date-range` (TK-34) and the picture of `toast` in `academy` (AR-18.30).

## 2026-12-28 — AR-18.34: table in levels, and filter rules (no version)
AR-18.34 · 2026-12-28 · 21:12 to 22:10 UTC · 58 min
- **`table-in-levels`:** rows that hold other rows, with the same columns for all, so a sum opens to what it is made of. All of it goes by key: the arrows go from row to row, open and close, and go into the cells and back. Rows can come when a row is opened: it says that they are on their way, or that they did not come, and then a press asks again.
- **`filter-rules`:** a filter from rules. In a group all of them must be true ("and"), and one group is enough ("or"). The whole filter stands on top as one sentence, and a screen reader hears it after each change. The app gets the rules as data and can put saved ones back.
- **Drawn in four themes** by the base, with one markup: rcl, esc, portfolio and grv. By hand is only the character of rcl: a field is a line at its foot, and the first level is one size larger. The 11 others and the starter say "not drawn yet".
- **One new name for a theme,** `--a-inset`: how far words stand in from the edge of a ground that is not that of the page. esc and grv set it.
- **The front check** knows both. The filter rules are higher than a phone, so the window of the check is as high as they are; no limit changed. From right to left it compares each word with itself, and not with the one at the same place in the list.
- **The board:** a change of look took the cells of the rows away, for it held them for a drawing of the look. What stands in a component of the base is the app's now (`ui/gallery/board.js`).
- **The armory site:** the row "Search" is out of the menu, for the field at the top is always there. With no script the menu leads to the same page with "Choose a component".
- To press, with a switch for the four themes: `docs/plans/ar-18/levels-rules.html`. No version, no tag.

## 2026-12-28 — AR-21.2, repair: a link named `node_modules` is out of the repo (no version)
AR-21.2 · 2026-12-28 · 21:12 to 21:14 UTC · 2 min
- **What was wrong:** the last merge into AR-21.2 took a link of the builder's machine with it, `node_modules`, which leads nowhere elsewhere. A checkout of `main` put it in the place of the installed modules. If yours are gone: `npm ci`.
- **Why it got in:** `.gitignore` had `node_modules/`, and that is for a folder and not for a link. Now it is `node_modules`, for both.

## 2026-12-28 — AR-21.2: the base, and the first eight components (no version)
AR-21.2 · 2026-12-28 · 16:20 to 18:20 UTC · 2 h 0 min (in it about 60 min of wait for checks)
- **One markup, four themes:** `state`, `tag`, `count`, `large-number`, `record-facts`, `nothing-here`, `person` and `cut-words` have a default drawing in `ui/lib/draw/`, made of names. rcl, esc, portfolio and grv each have a `theme.css`, and the markup is that of the library in each. Until now rcl alone drew them.
- **An app changes one line:** `take.py` gives the same markup for each theme, with no class and no box round it. Old and new parts stand on one page.
- **rcl is the same:** 998 pairs of pictures, before and after, with each state of the eight contracts, light, dark, dense, right to left and with forced colours (`docs/plans/ar-21/same.mjs`). 0 pixels differ but in 35 pictures with forced colours, and those are a repair: the cross of a tag and the point of a busy button went away there, and are seen now; a count and its point have the colours of the system.
- **Not compared:** a button that is pressed on, or has a sign. rcl drew these only in the button's own tile.
- **The layout stands one time:** `ui/test_base.py` is red when a theme sets the layout of a component with no written reason. None does.
- **`button` in the base** is for what stands in other components. Its own tile stays drawn by hand until AR-22.
- **A page keeps its own names:** the tokens of a look are `--theme-...` there, so a `--bg` of the page is not the one of the look.
- **A change of look costs as before:** the names of the base stand on the box of each part, and not on the root of the board. There each element had them, and a change to esc took 26 ms of styles in place of 17 (Chromium, no brake).
- **The board needs no `take.py`:** `ui/gallery/board_base.py` has the same code, and a test holds the two equal.
- **The template** takes the base too: a new product with one of the four looks has these eight.
- **The front check** reads `theme.css`, and looks at the dense size of what the base draws in each theme. No limit changed. The 27 faults that a test plants in these eight stand in `theme.css` now, with the same results.

## 2026-12-28 — AM-6: the menu and the search of the armory site, in one grid of lines (no version)
AM-6 · 2026-12-28 · 19:34 to 20:28 UTC · 54 min
- **The menu opens and closes:** a press on the name of the open component closes its nine places, and the next press opens them; Enter and Space do the same. So do the eight groups, each with its number of components. It stays so on the next page, for as long as the tab is open. Where the current page is out of sight, the closed group or section that has it is marked.
- **One grid:** the menu is a field from the bar to the foot of the window, at the left edge. Full lines divide the bar, the menu, the content, its sections and the cells of the lists, in two weights and in the colour of the text. The page takes the whole width, with three columns of components from 1600 px. No round corner in the frame.
- **The search is a field in the bar,** on a phone too, and its answers stand in a list under it. No `<dialog>`, no dimmed page. It finds from the first letter; "/" goes to it, the arrows go through the answers, Enter opens, Escape empties it. It says how many it found, and shows the best six: before, it said "6 found" for any number.
- **The checks:** `ui/docs/check.py` holds the number of each group. New in `ui/tests/lib-docs.spec.ts`: each line of ten pages, and of the frame of "Make your kit", is followed to both of its ends at 390, 1024, 1440 and 1920 px. No limit changed.
- `ui/lib/`, `ui/fronts/` and `ui/gallery/` are as they were.

## 2026-12-28 — TK-34: a box that is opened again at once comes in at the right place (no version)
TK-34 · 2026-12-28 · 18:38 to 20:07 UTC · 89 min
- **`time-field`, `date-range`, `pick-in-levels`:** take a value and open the box again at once, and the focus is on the value just taken. Before, on a slow machine, it was on the old one.
- **`time-field`, `date-range`, the way back:** opened by key from the field, closed, and then the button: the focus stays at the button. Before, it could jump back to the field, and then the next Enter opened nothing.
- **The cause:** the browser tells of an opening and a closing with `toggle`, some time later. The three cleared only then what belonged to the time before. They clear it now as the box opens, and the way back as soon as the focus is back.
- **Tests:** nine new tests do all before `toggle` comes. The test of a low window waits for the first picture before it measures the box: until then the box is as high as the window, and nobody sees it. No test left out, no limit changed.

## 2026-12-28 — TK-32: a slow runner is told from a slow look with a part in view (no version)
TK-32 · 2026-12-28 · 14:25 to 17:38 UTC · 193 min (81 min of them a wait: for the checks, and for the merge of AR-21)
- **The cause:** the machine stalls, for a moment or for some seconds, and the tests of a change of look with a part in view took the middle of three times and never looked again. Two stalls in three rounds made a look red. The thread is the part nearest to the limit, so it was red most. No look was slow again and again.
- **The judge (`judgeRounds` in `ui/tests/swap-judge.ts`):** when a look is over the limit, all looks are measured one time more, on a new page, in five rounds, with a measure of the runner of its own. A look that is over in both is red.
- **What is left:** on a busy machine these tests can still be red with no slow look. On the machine of the step that came down from 14 of 30 runs with the old rule to 4, on the same times.
- **As before:** 200 ms, the cap of 1.5 for a slow runner, the first measure of three rounds, all eight tests. The clock of these tests is 240 s, 120 before, so that a second measure ends in the judge.
- **By hand:** `SWAP_PLANT=800000` makes a look slow, and it was red in 12 of 12 runs; with `SWAP_STALL=1` too it is a stall, gone in the second measure: it was forgiven in 10 of 10, and 4 of these runs were red for other looks, in slow minutes of the machine. 250000 and 400000 bring the look only to the limit.

## 2026-12-28 — AR-21: the plan of the base (no version)
AR-21 · 2026-12-28 · 16:09 to 16:19 UTC · 10 min
- **One markup for each component, in each theme:** the plan is `docs/plans/ar-21/README.md`. The four themes rcl, esc, portfolio and grv have the same tree of names in all 74 components that they share; only classes, ornaments and in five the order differ. The 63 that rcl draws alone need no class.
- **A trial with three components** (button, work-table, dial) in those four themes, light and dark, at three widths: one HTML, 201 checks, 0 red. esc, portfolio and grv needed two or three rules of their own.
- **A page made with armory 0.4.0** keeps each pixel with the base beside it, in the four themes; tried with button, dial, slider and tabs.
- Nothing in `ui/` changed.

## 2026-12-28 — AR-18.33: commands, and a tour (no version)
AR-18.33 · 2026-12-28 · 13:14 to 15:41 UTC · 147 min (of them 42 min waited for AR-18.31 and AR-18.32)
- **`commands`:** Ctrl K opens one field from anywhere, on a Mac the command key with K. A few letters find each command and each page, and Enter runs the marked one. The list is closed and the focus is back, with the place in the text, before the command runs, so a command can open a dialog. A button does the same for a finger.
- **`tour`:** small boxes, each beside its thing. The thing stays clear, with a red line round it, and the rest of the page is under a veil and waits. Enter goes on, Escape ends it, and at the end the focus and the page are where they were. A step about a thing that this screen does not show is left out and not counted.
- **Shared code:** `hang.js` gives out how it finds a place, `sheet.js` has one more function that the two use, and `pick-list.js` works for a list with no value of its own. No other component does anything else.
- **The front check** knows both. No limit changed.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/find-round.html`. No version, no tag.

## 2026-12-28 — AR-18.32: pick in levels, and product menu (no version)
AR-18.32 · 2026-12-28 · 13:14 to 15:39 UTC · 2 h 25 min (with the wait for GitHub and for the release)
- **`pick-in-levels`:** a street in a town in a country, in one field. The levels stand side by side, and where they have no room there is one at a time with a way back. All of it goes by key, and the focus is on the button again when the box closes. A level can come from the server when it is opened: the box says that it is on its way, or that it did not come.
- **`product-menu`:** nine small squares in the head of an app that open the links to the other products of the firm, with the one of now marked. The seldom ones come after a press. A link closes the box, and the focus is on the button.
- **The front check** knows both: the levels side by side, one alone, on its way and not come, and all products. In its small window it makes the levels narrow for one look, so that the branches are seen too. No limit changed. The board test leaves out one input that nobody sees, as it does that of `combobox`.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/levels-products.html`. No version, no tag.

## 2026-12-28 — AR-18.31: button group, and time (no version)
AR-18.31 · 2026-12-28 · 12:26 to 15:37 UTC · 3 h 11 min
- **`button-group`:** two or three buttons that answer one question. While one is busy the others wait, and no press comes through, so nobody approves and declines the same order. All have one width. With no room in one line all of them stand under each other, the main one on top.
- **`time-field`:** a native time input, and a box beside it with the times that the app offers, four in a line. One press takes a time. A taken one is struck out, and what min, max or step do not allow is off by itself. Any other right time can be typed.
- **The front check** knows both. It reads the words of a native time input as it reads those of a date input. No limit changed.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/answer-time.html`. No version, no tag.

## 2026-12-28 — AR-18.30: error page, and used space (no version)
AR-18.30 · 2026-12-28 · 12:26 to 15:33 UTC · 187 min
- **`error-page`:** what stands in the place of a page that does not open: not found, no right to see it, or a fault. It says what happened and the way on. A button tries again on the spot, and says when that was in vain. The app can bring the focus to its title.
- **`used-space`:** how much of a place is full, "8 of 10 GB", with the native `meter`. Nearly full, full and over the limit each bring a line that is heard one time. A small one stands in a cell of a table.
- **`message.js`:** the second try of a message is that of the error page too. For the two parts that had it one thing is new: other words that come while it tries end that try, and the button is free.
- **`toast` in academy:** its picture has a limit in width. On the board it stands beside the tall tile of `used-space` now, and it went out of its own. At the size of before not one pixel changed.
- **One test is two:** the ticks and the line for many of the front check needed 23 to 29 s together on GitHub, and 30 is their limit. Each has a test of its own now, with the same checks and the same limit.
- **The guide of `meter`** sent "how full a disk is" to the native element; it sends to `used-space` now, and so does `progress`.
- **The front check** knows both. The page is looked at in each kind, the space large and small in each way that it stands, with no colour. New, for this part alone: the name and the line of a small used space are heard and not seen, so the check does not look for them, nor the text check of the board for the name. No limit changed.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/no-page-space.html`. No version, no tag.

## 2026-12-28 — AM-4: armory 0.4.0 (no version of this repo)
AM-4 · 2026-12-28 · 13:46 to 15:08 UTC · 82 min (63 min of them a wait: for the checks, and for the merge of AM-2)
- **`ui/product/VERSION` is 0.4.0,** and what stood under "Unreleased" in `ui/product/CHANGELOG.md` has that number and its day. `VERSIONS.md` asks for no change: its number is filled in when the folder is built.
- **One thing breaks for a user of 0.3.0,** and the changelog has it under "Breaks": `data-opens` opened each `<dialog>`, and now only one with `data-part`. The contract and the page Install always asked for `data-part="sheet"`. A fresh review found it, and it was tried in Chromium with both versions. All else was looked at beside the tag `ui-v0.3.0` of armory: `node ui/breaking.mjs` names no contract. All 66 parts of 0.3.0, taken in each of the 15 looks and then updated: no file went, no markup is another one, no colour name went, and 13 looks have the same style sheet byte for byte; `eightbit` and `rcl` are drawn in another way, and the changelog says so. No function that a file gave out went. Two looks of 0.3.0 pass the new check of a look. Of the 40 test files of the parts in 0.3.0, 35 are as they were (`ui/tests/lib-*.spec.ts`).
- **The text of the release:** `docs/plans/ds-5/release-0.4.0.md`, each sentence out of the changelog.

## 2026-12-28 — AM-2: an AI builds from the address (no version)
AM-2 · 2026-12-28 · 11:00 to 14:01 UTC · 1 h 36 min, and 36 min parked (and 49 min of wait for Pedro's words, 12:56 to 13:45)
- **The sentence on each component:** "Build with AI" stands before "Install", with the line to copy and the name of the component in it.
- **`llms.txt` and `SKILL.md` begin with what to do,** in seven steps: choose, a theme, take, the page, the box, the events, try it. They stand one time, in `ui/docs/pages/steps.md`. The themes come with their colours and their typeface, and with the components that they do not draw.
- **With no Python:** `ready/` has each theme to take as `take.py` would give it, in one style sheet with the layouts in it. The markup is there as `.txt`, for what fetches a page for an agent often gives it only the words of an HTML file. `ready/files.json` says which files go with which component.
- **The proof:** three fresh agents with the sentence and a wish built a settings page that works, three of three, by touch and by key; so did one with no Python and no Git. What they stumbled over is repaired in the files, and three new ones built it again, three of three. A review found that the steps were too few for an instrument; with that repaired, three new ones and one with a handpan built again, four of four. `docs/plans/am-2/README.md`.
- **Install** no longer says that a theme does not come by hand. A page of a component said "Python 3.11" where `take.py` needs 3.9.
- **The copy key of the sentence** had a second line under it; the rule that should take it away was too weak.
- **Pedro's words are in,** approved on 28 December: the line in the public changelog, the way to a theme by hand in Install, and the six instruments with one step more in Your first component. The public pages no longer say that there is no table for thousands of rows, for `huge-table` is there.

## 2026-12-28 — AR-18.29: several notes, and grey forms (no version)
AR-18.29 · 2026-12-28 · 11:43 to 12:44 UTC · 1 h 1 min
- **`several-notes`:** short notes over the page, the newest on top, each with its own Undo. One with an Undo has no time that runs out: it stays until a person uses it or closes it. The fourth one folds the oldest under a button, and that button opens all of them. While the mouse, a finger or the focus is there, none goes and none folds. F8 goes to them and back, Escape goes back and closes nothing, and a double click closes one alone.
- **`grey-forms`:** the shape of what comes, in grey and in its own place. When the data is there nothing on the page moves. It stands only where nothing stood before, so nobody loses the row that they read. With less motion all of it stands still.
- **`toast`** does what it did. Its guide sends to `several-notes` where a second note can come, and it is "Done" now. What lets a finger go through a note that slides in is one function for both.
- **The front check** knows both: the newest note is told from the others with no colour, all notes that are open stay in the screen and over the foot of the page, and each grey form is seen.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/notes-grey.html`. No version, no tag.

## 2026-12-28 — AR-18.28: message to close, and app message (no version)
AR-18.28 · 2026-12-28 · 11:43 to 12:24 UTC · 41 min
- **`message-to-close`:** a message in the page, near the thing it is about. It is heard when it comes, and it goes when a person closes it or when a second try works. After a try in vain other words stand in its place. Closed by key, the focus goes on to the next thing. The empty place takes no room.
- **`app-message`:** one strip over the whole app. One message at a time, the worst one first. "No network" comes by itself after a second, and "The network is back" stays for six. It pushes the page down, stays at the top, and writes its height into `--app-message`.
- **`top-bar`** stays under the strip when there is one. With none nothing changes.
- **`message.js`:** what the two share. No component of its own.
- **`alert`** is "done": what its page still promised, a way to close it and a place over the app, are these two.
- **The front check** knows both components. The strip is looked at in each of its four kinds. No limit changed.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/messages.html`. No version, no tag.

## 2026-12-28 — AR-18.27: person, and cut words (no version)
AR-18.27 · 2026-12-28 · 11:00 to 11:40 UTC · 40 min
- **`person`:** a small picture of a person or a firm. With no picture, with one that does not load, and until it is there, one sees the letters of the name in the same square. A face can stand alone, large, or for nobody yet; a row of them ends in a button for the list of all.
- **`cut-words`:** a text that is cut after 1 to 6 lines, and a button that shows all of it. It is there only when something is cut, in this width and this face. The name of a file can keep its end. A link in the cut piece opens it, and on paper all of it stands.
- **The core** hears that a picture came or did not come (`load` and `error`, on the way down), and that its address changed (`src`).
- **The front check** knows both parts. Words that are cut on purpose are asked when they are open; a cut text must have as many lines as were asked for, and a button that one sees.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/people-notes.html`. No version, no tag.

## 2026-12-28 — AR-18.26: move by hand, and count (no version)
AR-18.26 · 2026-12-28 · 10:00 to 10:39 UTC · 39 min
- **`move-by-hand`:** a list whose order a person makes. A handle to drag, by mouse and by finger; one press on it and two buttons in the row do the same; by key Enter takes the row, the arrows, Home and End move it, Enter puts it down and Escape puts it back. Alt with an arrow moves it one place at once. Each move is said. The app hears the new order one time, and a write that fails puts the row back.
- **`count`:** how many are new, on a button, a link or a picture. One sees 99+ and hears 128; at 0 there is nothing. It can be a point with no number, or a quiet number.
- **`plural.js`:** the words of the app for a number, out of `act-on-many` and shared with `count`. `act-on-many` does what it did.
- **The front check** knows both parts: the row in the hand and the quiet count are told with no colour, and the point is seen. No limit changed.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/order-count.html`. No version, no tag.

## 2026-12-28 — AR-18.24: huge table, and list to select (no version)
AR-18.24 · 2026-12-28 · 09:18 to 10:05 UTC · 47 min
- **`huge-table`:** thousands of rows in one `work-table`, with no pages. The app draws the rows that one sees, and the library asks for them, keeps the room of the others and goes through all of them by key. The row with the focus stays in the page, and a screen reader gets the number of the list and of each row.
- **`list-to-select`:** a list beside what it is about, in which one row is chosen, by press or by key. The arrows choose nothing.
- **`pick-rows` in a huge table:** the tick in the head and Control+A are for the whole list, and with Shift the app says which rows lie between two. In a table of its own nothing changes.
- **Repaired in `work-table`:** a head that got the focus moved the rows up by half a box when the table was scrolled.
- **`letters.js`:** the first letters that lead to a name, out of `tree` and shared with `list-to-select`. `tree` does what it did.
- **The front check** knows both parts. For the longer words of other languages it makes the longest word that the app names longer too, and a name in a huge table may then be cut at half of the box, as its contract says. No limit changed.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/huge-list.html`. How long it takes: `docs/plans/ar-18/measure-24.mjs`. No version, no tag.

## 2026-12-28 — AM-1: the site of armory has a home and one menu (no version)
AM-1 · 2026-12-28 · 08:16 to 10:05 UTC · 1 h 49 min
- **A home** in place of the gallery: what armory is, that it is free and that it grows, three keys, the handpan to touch in each theme, and the line that a person gives to an AI, with its copy key. The name leads there from each page.
- **One menu:** Get started, Components, Themes, Build with AI, Changelog, Search and GitHub, with sections that open and close. It is `side-nav` in a `top-bar`, the library's own. At the side from 1000 px (on "Make your kit" from 1280), behind the key at the top on a phone; the bar at the bottom is gone. The section of the page is open, the page is marked, and its headings stand under it. It works with no script too.
- **"Component" and "theme"** for a reader, on each page, in its twin and in `llms.txt`. In the code a part stays a part. `ui/docs/words.py` knows the difference; `ui/docs/check.py` is red for the old words. The guides are written with the new ones.
- **New pages:** all components, your first component (with a button), use in a framework, themes, Build with AI. The long page Install gave three of its sections to them.
- **No old address is dead:** what moved has its old name, and the page goes on to the new place. `ui/docs/data/addresses.json` has the old ones, and a test asks for each.
- **The weight:** a page of words loads 27 kB before a scroll, one of a standard component 88 kB as GitHub counts it (89 before), the home 199 (212 before). The search comes with its script when a person opens it, a page has the script of its own component, and the style sheet of the live components lost the layouts that no page shows. No limit changed. No version, no tag.
- **What is true:** the home says "Many of them come in 15 themes", for 45 of the 111 components are drawn in one. Foundations and the backlog no longer say that there is no tree and no date picker, and the backlog no longer says so of a menu with levels: `tree`, `date-range` and `menu` are there.

## 2026-12-28 — AR-18.23: own columns, and cells to edit (no version)
AR-18.23 · 2026-12-28 · 07:54 to 09:26 UTC · 1 h 32 min
- **`own-columns`:** a person makes a column of `work-table` wider or narrower, moves it, or takes it away. One box has a line for each column, by press and by key; a bar at the end of a head does the width by drag. The app hears all columns as they stand and can put them back at the next visit.
- **`cells-to-edit`:** one types in the cells of `work-table` as in a sheet. The arrows go from cell to cell, a letter or Enter opens the field in its place, Enter saves and goes down, Escape gives the old value back. A person types on while a value is on its way; what could not be saved stays in its cell and says so.
- **The front check** knows both parts. No limit changed.
- **The documentation:** a page of a part carried the layouts of all parts of a desktop app, though it shows none of them live. They are out: 79 kB and not 90. The limit of the test stays under 90.
- **The guides** of `table` and `work-table` send a person who writes in the cells to `cells-to-edit`.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/cells-columns.html`. No version, no tag.

## 2026-12-28 — AR-18.25: large number, and history (no version)
AR-18.25 · 2026-12-28 · 07:19 to 08:28 UTC · 1 h 9 min
- **`large-number`:** one number that matters, large, with its name and how it changed against what. The app says if the way it goes is bad, for more late invoices are up and not good. A number that is on its way, or that is not there, says so in words. One that leads to its list is a link, all of it.
- **Some beside each other:** the names, the numbers and the trends of a line stand at one height each, also when one of them needs two lines.
- **`history`:** who did what, and when, with a heading for each day. What went wrong and what still goes on have marks of their own form. "Show earlier" is busy until the app has the next ones; then the focus is on the first that came. When they do not come, a line says so and the button works again.
- **The front check** looks at the signs of both parts as at those of `state`. No limit changed.
- **The guide of `thread`** leads to `history` when the hour matters.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/numbers-history.html`. No version, no tag.

## 2026-12-28 — AR-18.22: a small question, and rows that open (no version)
AR-18.22 · 2026-12-28 · 06:38 to 08:20 UTC · 1 h 42 min
- **`small-question`:** a small box that asks "Delete invoice 1042?" beside the button that was pressed. One box serves all things of a list. The focus is on the button that changes nothing, and a held key answers nothing. Work that takes time is said in the box, and so is a bad end. When the thing is gone the focus goes to the next one.
- **`open-rows`:** a row of `work-table` shows more below it. An arrow before the name opens it, one button opens all, and what is below can come late or be loaded again. All arrows are one stop of the keyboard.
- **`table`:** a sort takes what is below a row along. **`work-table`:** a wait, a menu or a button that stands below a row is no longer taken for that of the table. **`pick-rows`:** from the arrow the Tab key goes to the tick of the same row, and a part below a row can have a value of its own. An app with no such rows sees no change.
- **All boxes that hang** (`hang.js`): the focus goes back one time. The browser tells late that a box has closed, and a person who had let go meanwhile was called back.
- **With no script** all rows are open.
- **The front check** knows both parts, also while something is on its way and after a bad end. No limit changed.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/ask-open.html`. No version, no tag.

## 2026-12-28 — TK-31: a page that stood still in a test (no version)
TK-31 · 2026-12-28 · 04:38 to 07:59 UTC · 2 h 39 min, and 42 min parked
- **No part changed.** In two runs on GitHub a page of the board stopped, in the test that opens the toast and the sheet. It could not be made to hang: 0 of 374 runs of the whole test with `modal()` and 0 of 373 with the sheet from before it, 627 of the 747 in the Chromium of GitHub.
- **The cause is not known.** In one of the two it was not the opening of the sheet: the press never reached it.
- **`ui/tests/stands-still.ts`:** when a test of `swap-layout.spec.ts` is red, the log says what stood still: the script of the page, its pictures, or the whole browser. It changes no result and no limit.

## 2026-12-28 — PV-12: a new product begins with its page about privacy (no version)
PV-12 · 2026-12-28 · 03:55 to 07:29 UTC · 41 min, and 2 h 53 min parked
- **The template:** a new page, app or site has the page about privacy with the approved words, a link to it, and `<meta name="tdm-reservation" content="1">` in the head of each published page, also of an old address that leads on. An engine has no page.
- **Red when one is missing:** a changed sentence, the link, the mark, and each place that says `TO FILL IN` (the date, the contact, and in a page or an app what it keeps on the phone). So a new product is red until a person has given these.
- **Before it is published** a person checks that each sentence is true there: accounts, analytics, crash reports, what a server sees. `template/README.md` (point 9), the last words of `copier copy`, and `README.md` and `docs/NEXT.md` of the product say so.
- **An update** brings no page to an older product and does not make its check red. In an older site the old addresses that lead on get the mark.
- **The licence** of the toolkit does not change. No version, no tag.

## 2026-12-28 — AM-3: the page of a part, and how far each part is (no version)
AM-3 · 2026-12-28 · 01:45 to 07:24 UTC · 2 h 36 min, and 3 h 3 min parked
- **One order for each page of the site:** the part with no look, Install, Why use it, How to use it, Get the most out of it, Keys and access, What it is made of, and last the Looks. `part_page()` in `ui/docs/build.py` makes it from the contract and the guide, so a new part gets it with no work, and `ui/docs/check.py` is red for another order.
- **One state for each part,** in place of "stable" and "trial": done, needs an update, in progress, not done yet. Each has a shape, a colour and a word, the same in the menu, in the list and on the page. The field is `status.state` of the guide; the names and what each one means are in `ui/lib/states.json`. `ui/test_states.py` is red for a part with no state, for a part that is "done" while a look does not draw it, and for an update that no file has planned (`status.plan`).
- **The parts that are planned** stand in the list too, 15 of them from AR-17, with no page. One leaves the list when its contract comes.
- **105 guides:** the new state, and "so it is a trial" is out of the limits. Where a change is planned or a fault is known, the first limit says it; four parts got the line about Safari before 17.4 that the backlog had already.
- **The weight:** a page of a standard part loads 83 kB before a scroll; it was 86. No limit changed. No version, no tag.

## 2026-12-28 — AR-18.21: tree, and two panes (no version)
AR-18.21 · 2026-12-28 · 05:19 to 06:49 UTC · 1 h 30 min
- **`tree`:** a list with levels. A person opens a branch and chooses one thing. All of it is one stop of the keyboard: the arrows go up, down, into a branch and out of it, Home and End to the ends, and the first letters of a name lead to it. The arrows choose nothing. An app can bring what is in a branch when it opens.
- **A closed branch** that holds the chosen thing says so, and a branch that closes round the focus takes it.
- **`two-panes`:** a bar between two parts of a page goes by finger, by mouse and by key, never past the least size of each part. Enter or a press closes the first part and brings it back with the size that it had. Where the two have no room they stand under each other, and there is no bar.
- **With no script** all branches are open, and both parts are there.
- **The front check** knows both parts: a line of a tree, its arrow, and the bar are targets now. No limit changed.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/tree-panes.html`. No version, no tag.

## 2026-12-28 — AR-18.20: head of a page, and form in steps (no version)
AR-18.20 · 2026-12-28 · 04:38 to 06:17 UTC · 1 h 39 min
- **`page-head`:** the way back up, the name of the page as its h1, the part `state` beside it, one line under it, and the actions. Where the actions have no room beside each other, all but the first go behind one button. Each action stands in the page one time, so the app has one listener. An app that changes its pages itself brings the focus to the name.
- **`form-steps`:** round the part `form`. It shows one step at a time, and a line over it says which ones are done, where one is and what is to come. To go on, the answers of the step must be right; to go back asks nothing and loses nothing. The app hears one `submit`, after the last step, with all answers.
- **A wrong answer in an earlier step** brings that step, with the list of errors, also when the server said no after the last one. A line of the list leads into its field in each step.
- **On a phone** one button says "Step 2 of 4: Delivery" and opens the list. With no script all fields and the button that sends are there.
- **`form`:** a field of a step that is still to come is not asked. A form with no steps is as before.
- **`room.js`:** one element that stands in the page where there is room, and in a box behind its button where there is none. It is no part; both parts use it.
- **The front check** knows both parts. No limit changed.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/order-steps.html`. No version, no tag.

## 2026-12-28 — AR-18.19: edit in place, and upload (no version)
AR-18.19 · 2026-12-28 · 03:55 to 05:25 UTC · 53 min, and 37 min waited for the checks
- **`edit-in-place`:** a value stands in the page as words, and a press makes a field of it, round the part `field`. Enter, the save button and leaving the field save. Escape gives the old value back, with the focus on it, and what is round it hears no Escape: a dialog stays open.
- **A write that takes time or fails:** the listener gives its promise in `e.detail.until`, as with `edit-list`. The field stays open and read only until the app has the value. When the write fails, what was typed is still there, and a line says so.
- **`upload`:** a native file input over the place where files are dropped, so by key, by voice and by finger it is the browser's own. Files that come later are added, a wrong type and a file that is too large do not get in, and each file has a row with the part `progress` in it. One that failed can be tried again in its place.
- **The files go with the form,** without those that were refused or failed. An app that sends them itself calls `went()`, `arrived()` and `failed()`.
- **A file that is dropped beside the place** is not opened by the browser, which would take the page away.
- **`said.js`:** a row that gets another file is a new thing for a screen reader, so its first line comes a moment later and is heard.
- **The front check** knows both parts. No limit changed.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/edit-files.html`. No version, no tag.

## 2026-12-28 — AR-18.18: from, to, and a slider with two ends (no version)
AR-18.18 · 2026-12-28 · 03:13 to 04:39 UTC · 47 min, and 39 min parked
- **`date-range`:** a first and a last day, each a native date input in a `field`, and one calendar at a button beside them. Two presses pick both, in any order, and then the box closes. All of it works by key: a day, a week, the ends of the week, a month, a year, as in the date picker of the W3C. Escape leaves the fields as they were, also after the first of the two days.
- **The words of the calendar and the first day of the week are of the app:** twelve months, seven heads in the order of the week, and how a day is read aloud. The library has no name of a month in it.
- **A last day before the first is not valid,** so no form goes out with it. The error of the last field says it, and goes when either of the two is put right. An error that the app wrote there stays.
- **`range-slider`:** two native ranges on one track. The thumb that moves stops at the other one, and the app never hears that they crossed. Each has a name ("Price from") and the words of its value. A finger takes the nearer thumb; when both are on one place, the first move says which one goes. A touch that becomes a scroll of the page changes nothing.
- **`calendar.js`:** the days of a month and their keys, in a file of its own that is no part, for the row AR-18.17 to take over.
- **The front check** knows both parts. A finger at the right end of a slider is asked for a higher sum of its values: with one thumb that is the same question. No limit changed.
- **The documentation is lighter:** its scripts carried the layouts of the parts of a desktop app, which no page of it shows live. The page of `tabs` went from 90 to 87 kB; its limit of 90 stayed.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/from-to.html`. No version, no tag.

## 2026-12-28 — AR-18.16: choice in a form, and tags in a field (no version)
AR-18.16 · 2026-12-28 · 02:40 to 04:33 UTC · 1 h 53 min
- **`choice`:** what is chosen goes out with a form, when the part has a hidden textarea with a name (`data-el="value"`). One of many is one entry, some of many are one entry each, and none is no entry: as with native radios and checkboxes, which the test holds beside it. A reset brings the first state back, and a fieldset that is off takes it out. With no textarea nothing changes. It has no new drawing, so it holds in all looks.
- **`tag-field`:** round the input of a `multiselect`, with a tag for each answer that is picked. Backspace in the empty input takes the last one away, the arrows walk over the tags, and all of them are one stop of the Tab key. After one is gone the focus is on the next one, and a screen reader hears which one it was.
- **The list of a field with tags** is as wide as the whole field, and goes along when the tags take one more line.
- **Repaired beside it:** a `combobox` in a shadow root threw an error when its form was reset, and kept its open question; a `multiselect` outside its form (`form="..."`) is reset with it.
- **The front check** knows the part, and that two of its lines are for the ear alone. No limit changed.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/choice-tags.html`. No version, no tag.

## 2026-12-28 — AR-18.15: number, and switch in a form (no version)
AR-18.15 · 2026-12-28 · 02:02 to 04:24 UTC · 1 h 6 min, and 1 h 16 min parked
- **`number-field`:** a number that a person types, or changes with a minus and a plus. The arrows go one press, Page Up and Page Down ten. A button that has nowhere to go is off. One press can go further than the smallest step (`data-by`).
- **`switch-field`:** a setting in a form that is on or off, and is saved with the rest. `switch` stays the one that acts at once.
- **The values of both go with the form as those of the browser's own fields do,** for they are such fields: a native number input, and a native checkbox with the role switch. A reset, a fieldset that is off and `required` work with no code of ours.
- **A wheel over a number that has the focus** scrolls the page. In Chromium it changed the number, and nobody saw it.
- **The part `form`** takes the error of a switch away too, when the app took its rule away.
- **Repaired beside it, for each field with an error:** one that stands outside its form (`form="..."`) loses its error when that form is reset, and a reset that the app stops keeps it.
- **The front check** knows both parts. No limit changed.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/number-switch.html`. No version, no tag.

## 2026-12-28 — TK-30: a test of a finger in the trail reader was red now and then (no version)
TK-30 · 2026-12-28 · 01:36 to 06:08 UTC · 26 min, and 4 h 6 min parked
- **The cause:** "a finger on the text" in `ui/tests/lib-trail.spec.ts` brought the text to its end by script. A script stops at a whole pixel, and the end of this text is 0.23 px further. Chromium then gives all of the next stroke to that rest, and the page does not move.
- **Why only now and then:** mostly the text still rolled after the first stroke, and that carried it over the rest. When a slow machine sent the strokes late, nothing rolled.
- **The test** comes to the end with a finger now, as a person does, and each stroke rests before the finger goes up, so nothing rolls by chance. It also asks that the stroke which comes to the end leaves the page where it is. No limit changed, and no part.
- **A find in the part, not repaired:** after Back to a page that was left at its end, the first stroke is lost in the same way. It stands in `ui/product/BACKLOG.md`.

## 2026-12-28 — AR-18.14: right click, and a field with extras (no version)
AR-18.14 · 2026-12-28 · 01:15 to 04:09 UTC · 68 min, and 1 h 46 min parked
- **`right-click`:** the menu that a button in a line opens comes at the mouse too: with the right button, with Shift+F10 or the key for a menu, and with a finger that holds. It is the same menu, and the app hears which thing it was for. Round a `work-table` it needs one word on each row. The browser keeps its own menu on a link, in a field, on marked words and with Shift.
- **`field-extras`:** a unit before or after what one types (€, kg), and a button that shows the password. A password that is seen is hidden again before its form is sent.
- **`menu`:** one menu can serve many buttons: it has the name of the button that opens it, and that button alone says that it is open. With one button nothing changes.
- **The code that finds the place of a box (`hang.js`)** closes a menu at the mouse when the thing under it scrolls out of its box. When the app draws the buttons again, an open box stays with the one of the same id or value, and closes when there is none.
- **The front check** knows both parts. No limit changed.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/right-field.html`. No version, no tag.

## 2026-12-28 — AR-18.13: help button, and split button (no version)
AR-18.13 · 2026-12-28 · 00:53 to 04:02 UTC · 49 min, and 2 h 20 min parked
- **`help-button`:** a small sign beside a name that opens a few words about it on a click. They stay until a person closes them or goes on, so a finger has them too. At a field it stands at the end of the line.
- **`split-button`:** one main action, and an arrow with the other ways to do the same thing. The menu hangs on both buttons. While the main action is busy the arrow is off.
- **The code that finds the place of a box (`hang.js`)** knows a split button as one thing, and hears `data-from="end"`: the box ends where its button ends. A box with no such word stands where it stood.
- **The front check** knows both parts. No limit changed. On the board the group "Actions" has a sixth tile, so at 1920 px its first row is full: the test asks for 6 there, and asked for 5.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/help-split.html`. No version, no tag.

## 2026-12-28 — AR-18.12: state (no version)
AR-18.12 · 2026-12-28 · 00:52 to 01:05 UTC · 12 min, and 1 h 32 min parked
- **`state`:** how a thing stands, in one or two words with a sign: open, late, done. Six kinds, written as `data-kind`: none, `info`, `work`, `success`, `warning`, `fault`. It has no code and takes no focus.
- **Told with no colour:** each kind has a sign with a form of its own, and the words say it too. The red is for a fault alone.
- **The front check** knows the part: each kind has a sign, at 3:1, and no two signs have one form when the colour is out of the picture; in a narrow column no word breaks into letters. No limit changed.
- **The guide of `tag`** no longer names "Draft" as a tag: that is a state, and it says so.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/state.html`. No version, no tag.

## 2026-12-27 — AR-18.11: a bar over a table, and the facts of a record (no version)
AR-18.11 · 2026-12-27 · 23:29 to 01:55 UTC · 40 min, and 106 min parked
- **`table-bar`:** the search, the tools, how many rows there are, and each filter that is on with a cross. "Take all away" tells the app one time and not once for each filter. When the last filter goes, the focus is at the number of rows. It filters nothing.
- **The place for the ticked rows:** `instead`, in the bar and empty. The part `act-on-many` of AR-18.10 can stand in it, over the search and the tools, and the table does not move.
- **`record-facts`:** names with their values, in as many columns as have room, four at most, or with the names at the side. It has no code, only a layout.
- **The documentation** can say how an app takes a part that has a layout and no code.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/table-facts.html`. No version, no tag.

## 2026-12-28 — AR-18.10: rows to tick, and one line to act on many (no version)
AR-18.10 · 2026-12-27 · 23:27 to 01:52 UTC (28 December) · 1 h 24 min, and 1 h 1 min parked
- **`pick-rows`:** a frame round `work-table`. A person ticks one row, some with Shift, all on this page, or all of the list. What is ticked is a list of values in a hidden field, so a sort, a filter and another page keep it.
- **`act-on-many`:** one line that is there with nothing ticked too, so nothing moves. It says how many are ticked, also aloud, and has the tools for all of them; what has no room is in its menu. The app gives the words, one form for each plural of its language.
- **`work-table`** has room for the ticks before the names, and both stay at their side. From the tick of a row Tab goes to the button of the same row. With no ticks it is as before.
- **Two planted faults of AR-18.9** (`docs/plans/ar-18/faults-9.mjs`, 10 and 16) name the new text of the lines that they change.
- **The front check** knows both parts: the line has one height, with none ticked and with 1,234. Of words that end in three dots it measures the words, and not the room after the dots. No limit changed.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/pick-rows.html`. No version, no tag.

## 2026-12-27 — AR-18.7: dialog, and a panel beside the page (no version)
AR-18.7 · 2026-12-27 · 22:23 to 23:33 UTC · 70 min
- **`dialog`:** a box in the middle. Its name and its buttons stay in view, and what is between them scrolls. As a question it begins at the button that changes nothing. Two over each other: Escape closes the one on top, and the focus goes back two times.
- **`side-panel`:** beside the page, which gets narrower and stays in use. Each row of a list opens it, and the focus goes back to that row. Where there is no room it lies over the page and holds the focus.
- **`sheet`:** its code is now for all three (`modal()` in `sheet.js`). New for it: when its opener is gone and another sheet lies under it, the focus goes there.
- **Other than the plan of AR-17:** it wanted both as states of `sheet`. The reasons are in `docs/plans/ar-18/README.md`, under AR-18.7.
- **The front check** knows both parts. What lies over the page as a native dialog is no longer read as cut by the tile round it. No limit changed. In the search of the documentation "dialog" and "modal" now lead to `dialog` and no longer to `sheet`.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/dialog-panel.html`. No version, no tag.

## 2026-12-28 — TK-29: a test of two tints was over its time on a slow runner (no version)
TK-29 · 2026-12-27 · 23:54 to 00:54 UTC (28 December) · 18 min, and 42 min parked
- **The cause:** "two tints of one look" in `ui/tests/front-check-outside.spec.ts` made the whole check of 21 parts in each of two looks, and read 37 parts of the starter beside them. On GitHub that took from 57 s to more than its 120 s, with the runner.
- **The new parts were not the cause yet:** the starter does not draw the parts of AR-18, so the test had the same 21 parts before them and after, and the same times. It would have grown with the first of them that the starter draws.
- **The test** has four parts now, `card`, `disclosure`, `pager` and `row`, in the two tints and in the look they are tints of. It asks more than before: each tint is named a tint of that look, and each pair of the three was compared, in these four parts and no other. On GitHub it took 13.9 s on a slow runner and 9.6 s on a faster one. Its limit went from 120 to 60 s.
- **Each part of the starter itself is looked at** in the tests "the starter: each ..." in the same file, light and dark. A new short test asks that each drawing in its folder is in one of them, one time.
- **Other tests that grow with the parts** are named in `docs/NEXT.md`. None was changed. No version, no tag.

## 2026-12-27 — AR-18.9: nothing here, and a table for work (no version)
AR-18.9 · 2026-12-27 · 22:23 to 00:30 UTC · 86 min, and 41 min parked
- **`work-table`:** a frame round the part `table`, for 500 rows of 20 columns. It says that the rows are on their way, that they did not come, or that there are none. One menu for all rows, and the arrows go from row to row. A second column and the buttons of the rows stay at their side. Long words are cut, and one button shows them whole. `table` did not change.
- **`nothing-here`:** words in the place of a thing that is not there, and the one step that a person can do. It has no code.
- **The limit stands in the contract,** 500 rows of 20 columns: a sort takes 0.2 to 0.3 s here, and 0.8 to 1.6 s on a processor that is 4 times slower. To measure: `docs/plans/ar-18/measure-9.mjs`.
- **Other than the plan of AR-17:** it wanted these states in `table`, in all looks. The reasons are in `docs/plans/ar-18/README.md`, under AR-18.9.
- **The front check** knows both parts, and asks of the work table that nothing shows through what stays. No limit changed. In the search of the documentation "data grid" now leads to `work-table`.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/work-table.html`. No version, no tag.

## 2026-12-27 — AR-18.6: many tabs, and the pages of a list (no version)
AR-18.6 · 2026-12-27 · 21:37 to 00:09 UTC (28 December) · 1 h 22 min, and 1 h 10 min parked
- **`many-tabs`:** a frame round the part `tabs`. What has no room is in a menu at the end of the row; the chosen tab, and the one with the focus, always stand in the row. An arrow goes to each tab, and a screen reader counts all of them. `tabs` did not change.
- **`pagination`:** one on, one back, the numbers with a first and a last one, a field for a page that is far, and how many rows a page has. 1 page, 7, 400, and a list whose end nobody knows. Seven places, or five on a phone; the steps stand before them and never move.
- **Other than the plan of AR-17:** it wanted the menu in `tabs`. The reasons are in `docs/plans/ar-18/README.md`, under AR-18.6.
- **The front check** knows both parts, and looks at them in a wide place too. No limit changed. In the search of the documentation the word "pagination" now leads to `pagination` and no longer to `pager`.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/tabs-pages.html`. No version, no tag.

## 2026-12-27 — TK-27: the change of look on a slow runner is judged (no version)
TK-27 · 2026-12-27 · 23:04 to 23:39 UTC · 35 min
- **The cause:** the tests "CPU 6x" of `ui/tests/swap.spec.ts` measure the runner and correct their times by it, 1.5 times at the most. Beyond 1.5 they were red with "runner too slow to judge" before they looked at the times. In the red run of pull request 117 the runner was 1.4 to 1.7 times slower than normal, and each time was under the limit with a correction of 1.5 alone.
- **Now** the correction stops at 1.5 and the limit is asked of what comes out. A time that is under the limit so is under it with a larger correction too, so nothing passes that the full correction would call slow. Over the limit on such a runner is red as before, and the sentence says that nobody can tell which of the two it is.
- **No limit changed:** 200 ms, 1.5 times, 52 ms for the normal runner, 3 second looks. The two searches at CPU 6x did it this way already.
- **`swap.spec.ts:318`** (reduced motion) has another cause, in pull request 118 and not in the machine: see `docs/NEXT.md`.

## 2026-12-27 — AR-20: letters of rcl that one can read (no version)
AR-20 · 2026-12-27 · 19:24 to 20:49 UTC · 85 min
- **The type of the look rcl is larger and stronger,** at its source, the tokens: `--t-mono` 12.5 to 14 px, `--t-text` 15 to 16 px, `--t-row` 16 to 17 px. New are `--w-text` (400), the weight of all letters under 18 px, which were 300, and `--t-read` (16 px), for running text, which does not get smaller in the dense size.
- **Dense:** text 13 to 14 px, rows of a list 14 to 15 px, the small words 12.5 to 14 px. A row still has 28 px.
- **About 50 sizes that stood in the CSS** of the parts take a token now. Letters of 18 px and more keep their thin weight.
- **Room:** in tiles under 200 px the tabs and the rows stand closer; two fields in a tile of 230 px, the folded pages in a window of 340 px and the dense table too. The words in the breath ring stand in two short lines, clear of the ring. No limit of a check changed. The bar of `progress` stands on whole pixels, whatever is said under it.
- **Tests:** `ui/tests/board-rcl.spec.ts` reads each text of each part, light and dark, for a finger and dense, at 390 and 1440 px; `ui/test_rcl.py` reads the files. In `ui/tests/front-check.spec.ts` a planted page in the top bar is 28 px high and not 30, for its point covered too little of the larger letters to be found; and the button of the folded steps is found without its mark in the dense size too.
- **The template** of a new product carries the new letters (`template/carry.py`).
- **`design/md/styles.py`** takes the size of a `font:` that has its weight from a token too, and not the weight. The other `DESIGN.md` files stay as they were.
- **The picture:** `docs/plans/ar-20/phone.jpg` and `wide.jpg`. No version, no tag.

## 2026-12-27 — TK-28: a test of the menu at the side was red now and then (no version)
TK-28 · 2026-12-27 · 21:25 to 22:20 UTC · 55 min
- **The cause:** the box of a group is open at once, and gets its place in the frame after it, before the browser draws. The test asked between the two when that frame was late, and found the box where the browser puts it with no place: 1024 where 1000 is the limit. It could be red from left to right too (0 where 24 is the limit).
- **A person does not see it:** in Chromium, with a mouse and with a key, the first picture had the box in its place, 160 times of 160, half of them on a CPU six times slower. So no part changed, and no limit.
- **A second cause in the same test,** found on GitHub: over the page the menu is seen at once, and the focus goes into it when the browser tells of it (`toggle`), a task of its own. On a CPU six times slower that was one or two pictures later in 21 of 50 openings. The end is always right, so the test waits for that event, here and in the test of Escape.
- **The test** waits for that frame. A new one reads the first picture that the browser draws, by mouse and by key, in both directions. Two planted faults, a place that comes late and one that comes one picture late, are found (`docs/plans/ar-18/faults-5.mjs`, 62 and 63).

## 2026-12-27 — AR-18.5: the menu at the side, and breadcrumbs (no version)
AR-18.5 · 2026-12-27 · 18:07 to 19:07 UTC · 60 min
- **`side-nav`, the main menu at the side:** in full, folded to a rail of pictures, or over the page where the window is narrow; one element in all three. In the rail a group opens as a box beside it, and the words of a row are its tooltip. A closed group says that it holds the current page. The app hears the change and keeps the rail.
- **`breadcrumbs`, the way back up:** one line that never becomes two. With no room the steps in the middle fold into one button; then the last step is cut first.
- **Other than the plan of AR-17:** it wanted the rail as a third state of `drawer`. It is a part of its own; the reasons are in `docs/plans/ar-18/README.md`.
- **The front check** knows both parts, and looks at the menu four times: in full, as a rail, with the box of a group, over the page. No limit changed.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/side-crumbs.html`. No version, no tag.

## 2026-12-27 — AR-18.8: progress bar, and waiting (no version)
AR-18.8 · 2026-12-27 · 17:53 to 18:37 UTC · 44 min
- **`progress`:** how far a longer job is, on the native element, with a known or an unknown amount, done and stopped. The app writes one word, `data-is`, and how far it is. A screen reader hears the start and the end, and no step between.
- **`waiting`:** a sign and a line of words while nobody knows how long it takes, in one line or in the place of what comes. It shows after a second; a shorter wait shows nothing, and its end is said all the same. What loads has `aria-busy`.
- **`ui/lib/said.js`** is what the two share: one live region with a line for each state. **`core.js`** looks at `data-is` too, and tells a part that it is out of the page (`gone`).
- **The front check** looks at both ends of the two parts, and that the bar at work, with no known end and stopped are three pictures with no colour. No limit changed.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/waiting.html`. No version, no tag.

## 2026-12-27 — AR-18.4: pick many, and the bar at the top (no version)
AR-18.4 · 2026-12-27 · 17:04 to 17:50 UTC · 46 min
- **`multiselect`, pick many:** letters make a list of up to about 500 answers shorter, and each one that is picked gets a tick while the list stays open. The field says how many and which. One button picks all that is in view, one picks none. The form has one entry for each value. A slow app, none found and nothing picked work as in `combobox`.
- **`top-bar`, the head of an app:** name, pages, search, tools and account in one row that stays. What has no room folds into its button, the search first and then the pages; the button says which page is the current one. The first stop of the keyboard is a link to the content.
- **`ui/lib/pick-list.js`** is new and no part: what `combobox` and `multiselect` do in the same way. `combobox` does what it did, and its list, when it scrolls, is no stop of the Tab key any more. **`hang.js`** also serves a box that is an element of a part.
- **The front check** knows both parts, and looks at the bar folded and in 760 px. No limit changed. Two things are read in another way: the link to the content is hidden by the library until it has the focus, and with words 40 % longer the name of the page at the folded button may be cut with three dots, as its contract says.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/many-bar.html`. No version, no tag.

## 2026-12-27 — AR-18.3: tag, and search and pick (no version)
AR-18.3 · 2026-12-27 · 15:46 to 16:29 UTC · 43 min
- **`combobox`, search and pick:** letters make a list of up to about 500 answers shorter, one is picked by key or mouse, and its value goes out with the form. Words that are no answer are an error, and stay. With `data-asks` the app finds the answers: it is asked when a person rests, the list says that it looks, and an old question is aborted.
- **`tag`:** a short word about a thing, with a cross when a person can take it away. The focus goes to the next cross, and at the end to the set.
- **`ui/lib/core.js`** looks at `aria-busy` too. **`hang.js`** tells a box how wide its button is (`--hang-at`). **`form.js`** knows the new field.
- **The front check** knows answers of a list as targets, and looks at the two lines under it: waiting, and none found. It read the words of an open popover as cut by what stands round it in the markup; a popover lies over the page, so they are read whole now. No limit changed.
- **The documentation:** no script of the site has a part of a desktop app in it: no page shows one live.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/tag-pick.html`. No version, no tag.

## 2026-12-27 — AR-18.2: toolbar and long form (no version)
AR-18.2 · 2026-12-27 · 13:21 to 15:11 UTC · 110 min
- **`toolbar`:** tools in one row with one stop of the Tab key, the arrows, Home and End. What does not fit goes into the part `menu` at its end and comes back when there is room; the focus stays in the row.
- **`form`:** fields in groups, one column or two, words for what need not be filled in. A wrong form is not sent: the focus goes to a list of errors at the top, and each line leads to its field. `look(form)` does it in code, after a server said no.
- **`ui/lib/core.js`** hears `submit` on the way down, before the app. No part before this one listened to it.
- **The front check** looks at a form a second time after it was sent wrong. Its pictures can be higher than the screen for such a part; the limits of its rules are the same.
- **The documentation:** the script of a page of words has no part of a desktop app in it (22 kB with gzip, 30 is the limit).
- **A test that lost a race in WebKit:** `ui/tests/board-form.spec.ts`, "the button that empties the search", waits for the picture before its click. One frame came after 4 s there, measured in WebKitGTK on `main` too; the click has 3 s, as before.
- **The template of an app** has `toolbar.css` and `form.css` beside the two scripts.
- **The look:** rcl alone; the 14 others and the starter say "not drawn yet". To press: `docs/plans/ar-18/tools-form.html`. No version, no tag.

## 2026-12-27 — AR-19: three small faults of the library, two of the demo pictures (no version)
AR-19 · 2026-12-27 · 12:34 to 12:48 UTC · 13 min
- **eightbit, the danger button:** 10 px over and under its words, as at their sides. With two lines they lay on the inner frame; the button grows now.
- **rcl:** `case` in `ui/fronts/rcl/app.toml` is `rcl`, and was `brain`. Nothing in this repo reads it; the portfolio does, with its next pin.
- **The token sheet:** `--sx-margin` on the page that holds it is its margin, left and right. With no such property the margin is the one of before.
- **The demo of AR-18.1:** on a phone the search field has the whole line (a fault of the demo page, not of the library). `phone.jpg` shows each piece whole, and `pictures.mjs` stops when something is cut. The other pictures are new too, with the same margin at each side.

## 2026-12-27 — AR-18.1: the base of the parts of a desktop app (no version)
AR-18.1 · 2026-12-27 · 09:27 to 11:45 UTC · 2 h 18 min, in two sessions
- **Three new parts:** `menu`, `popover`, `tooltip`, each with contract, guide, examples and tests. Native `popover`; `ui/lib/hang.js` is the one piece of code that finds the place, for these and for each later box. The keys come from the pages of the W3C, read on this day.
- **The dense size:** `data-size="dense"`, a new optional state of 22 parts. `hit size` of the front check asks 24 by 24 px there (WCAG 2.2, 2.5.8), and 44 by 44 px everywhere else, as before.
- **"Not drawn yet" in one place,** `ui/lib/undrawn.json`: the front check, `ui/test_undrawn.py`, the board, the documentation and `take.py` read it. It begins with these three parts and the dense size in the 14 other looks and the starter, and only gets shorter.
- **A check got stronger:** a look of this repo that lacks a part beside the board was passed over in silence. Now it is a fault, or a line of the list. The dense size is measured in the four tiles of the board that hold a field or a button too.
- **The look:** rcl alone, `desk.css` and three files of markup. To press: `docs/plans/ar-18/desk.html`.
- **A test that lost a race:** `ui/tests/lib-facets.spec.ts`, "a tap right after a word", holds the clock of the page between the word and the tap; on a slow machine the tap came after the 120 ms of the part. It now also finds a wait that is shorter than 100 ms. The late count of the app is a test of its own, with the real clock.
- No version, no tag, and nothing in the public "Not planned". The proposed words: `docs/plans/ar-18/README.md`.

## 2026-12-27 — GR-17: the nightly template gives the parts the history (no version)
GR-17 · 2026-12-27 · 09:20 to 09:30 UTC · 10 min
- **`workflows/full-nightly.yml`:** the checkout of the repo in the job `parts` has `fetch-depth: 0`. With the shallow one, a proof that builds an older version of the app (`git archive <commit>`) stopped at `fatal: not a tree object`. The jobs `plan` and `unit` stay shallow.
- **A repo with a copy:** `drift.py` calls it "not the toolkit's" until the repo takes the new one (`template/tasks.py nightly` of a toolkit with this line, not of an older pin) or gives its reason in `[on_purpose]` `nightly`.

## 2026-12-27 — AR-17: what other design systems have and this library lacks (no version)
AR-17 · 2026-12-27 · 06:05 to 06:20 UTC · 15 min
- **Documents only,** in `docs/plans/ar-17/`: a table of 101 things from Carbon, Material 3, Fluent 2, Atlassian, Ant Design and React Spectrum beside our 66 parts, each claim with its page; the 13 slices for the next row; a short list for Pedro.
- **What it found:** 17 are there, 34 are there but not enough, 50 are missing. For a desktop B2B app 25 are a must, 37 should come, 13 later, 9 are proposed to go out.
- **Proposed, not decided:** one look first (rcl, with the starter), and the public "not planned" for date picker, huge table, menu with levels and tree goes away.

## 2026-12-26 — The library passes the loose type check of an app (no version)
- `ui/lib/core.js`: the handler of `reset` says its type. The line failed `gate/adopt/tsconfig.check.json` in esc and rdr, so they could not take the library. A comment only: the code does the same.

## 2026-12-25 — Step LOOK-GEN: make your kit (no version)
- **New page, `python3 ui/make/build.py`:** a person starts from the real drawing of any of the 15 looks or from the starter, changes colour, ground, contrast, corner, line, space, size and typeface as far as that drawing can carry it, and takes a zip: parts with their lock, the look, typefaces and drawings of others with their licences, a page that opens from the disk, a page to begin one's own, a DESIGN.md. One file, no request, no account.
- **Effects for every look:** depth, six shadows, the light, thickness, tilt, perspective, five surfaces, two colours, an edge that glows, how it moves. All in the `look.css` of the kit; only the tilt has a small script.
- **No kit that cannot be read:** a colour turns its hue and holds its luminance, and an effect goes under the words. Measured in pixels.
- **A seed of five letters** gives the same kit each time, and the address holds the whole kit. The same from the command line: `node ui/make/make.mjs`.
- **It is a page of the documentation,** and `ui/product/build.py` takes it into armory with the rest; `docs/.nojekyll` too. `faults()` of `ui/docs/check.py` takes `taken={repo, tag}` for the documentation of a version.
- **Install** says: for an update get `take.py` of the new version first.
- **The switchboard changes its look sooner again:** a tile far out of view waits until it comes near or until no other change comes, 300 ms, as the group "Form" did before the step DS-GROUPS. A test holds it.
- No part, look, token or picture is different.

## 2026-12-25 — Step DS-GROUPS: the parts by what a person does with them (no version)
From two groups by folder, "Instruments" and "Standard parts", to eight by purpose. Why these: `docs/plans/ds-groups/README.md`. No look of a part is different, and the behaviour of one: the sphere swap gives its balls their places one frame after a new size, for WebKit called it an error of the page ("ResizeObserver loop").
- **Eight groups:** Actions, Inputs and selection, Navigation, Layout and overlays, Lists and data, Feedback and status, Reading and media, Music. The dial with its fader and its number stands beside the slider, the meter with the status, and Music has only what one plays.
- **The group is a field of the contract** (`"group"`), and `ui/lib/groups.json` has the names and the order. No file moved. `ui/test_groups.py` holds that each part has exactly one group that is known. The old `"group": "form"` of eight contracts said which tile the front check takes: it is `"tile": "form"` now.
- **Documentation:** the menu, the first page, "Which part?", the search, the twins, `llms.txt`, `SKILL.md`, the list of Install and `parts.json` (`groups`) have the groups, and the alphabet in each. The name of a group stays at the head of the menu while its parts go by; the first page has a way to each group, and a part says its group over its name.
- **Board:** a section for each group, in the same order, in one shadow root: `board_build.groups()`. A line of links over it goes to each group, and the switch of the sound stands at the inputs and at the music. The head counts all parts that are there: 47, and not the 20 native ones. `grid()`, `form()` and `instruments()` stay for a page that has them. The portfolio takes the board and the documentation again.
- **The search** finds the ladder by "stepper", "wizard" and "steps of a process", and the glossary by "terms". Of two answers that are equal the one that says the word in more places comes first.
- **The documentation has the name of the library, armory,** in the title and at the head of each page; a link to the `DESIGN.md` of each look; and what a stranger found: what the library does not have was not true, “Take it” says `--look`, "volume" finds the slider, and a copy with the looks to take alone shows no empty group "Apps".
- **The first screen of the board** no longer has the twelve parts of before: it has the first group and the beginning of the second. Three tiles are 12 to 14 px higher, for in four looks a little of what is in them was cut.

## 2026-12-25 — Step DS-5: the library as a thing of its own, named armory (no version)
- **`python3 ui/product/build.py <folder>`** writes the library as a clean folder for strangers: parts, five looks, starter, engines, documentation, the check of a look, licence and public texts. The same commit gives the same bytes. It stops at a repo that is not public, a session id, a mail address, a key, or a typeface with no licence.
- **The library has its own version, 0.1.0** (`ui/product/VERSION`), its own changelog and a public backlog. The number of the toolkit is another one. Nothing is published by this step: no tag, no release, no package.
- **`ui/take.py` takes from an unpacked folder too,** with no network and no git. The old ways and the old locks are as they were. An app of ours goes on taking from here, not from armory: the guard knows only locks of this repo.
- **All 15 looks are in the folder from 0.2.0 on.** What may not go out of a look is replaced there (`ui/product/looks.json`); the looks here are as they were. `take.py` brings `front.js` with rstr, with the two files that it imports: an app that has rstr gets three files more at its next take.
- How a version is published, and what was looked for before: `docs/plans/ds-5/README.md`.

## 2026-12-25 — Step DESIGN-MD: each look as one file for an agent (no version)
- **`design/md/<look>/DESIGN.md`** for the 15 looks, in the open format of Google for a design system (github.com/google-labs-code/design.md, version alpha). A program makes them from the tokens, the CSS, the look's own words and the guides of the parts: `python3 design/md/make.py`. No look is different.
- **How to use one with an agent:** `design/md/README.md`.
- **A change of a token, of a look's first comment or of a guide** needs `make.py` after it, or `design/test_design_md.py` is red and says so.
- **New development tool:** `@google/design.md` 0.5.0 (Apache-2.0), pinned. An app that takes a part gets nothing of it.

## 2026-12-25 — Step TRAIN-9: what learning and the shop asked of the library (no version)
From `docs/plans/learn-2/README.md` of learning and `docs/plans/sport-3/README.md` of shomen-sports. No look is different.
- **`core.js` has only what each app uses.** `noThrow()` is in `ui/lib/strokes.js` and what field and select share in `ui/lib/entry.js`; `core.js` has 8.3 kB and had 13.4. `ui/take.py` brings them with the parts that import them, also into a folder that was taken before.
- **An app that imports `noThrow` or `entry` from `core.js` itself must change that line:** `import { noThrow } from './strokes.js';`, and `take.py strokes` brings the file. An app whose own build reads one import line in each part finds two in field, select and the instruments that a finger draws on.
- **Drawer:** one Escape closes the drawer alone, and not the tile that is open behind it; the page does not jump to the button. New: `data-behind="<id>"` makes the page behind the open drawer `inert`.
- **Reader:** after a finger or a mouse on "Whole text" Space scrolls the page and does not open the list again; after a key the focus is on the list as before. New: `data-top`, for a text whose own title stands over its first step.
- **Contents:** new: `data-line="40%"`, the height at which a place counts as read.
- **Copy:** a clipboard that never answers takes a new tap after 8 seconds.
- **Drawer, reader and sheet** ask `isSeen()` of `core.js`: in Safari before 17.4, which has no `checkVisibility()`, the first two stopped with an error.
- **Contents and reader:** a box with `overflow-x: hidden` that has nothing to scroll is no pane, so the mark follows the page and the first step goes to its top.
- **Two tests of the board** paint the page whole before each picture. They were red by chance.
- **The test of the starter's standard parts** is in two halves, with the same parts and the same questions: on a slow machine of GitHub it took more than its 2 minutes.
- **Disclosure:** a second form, with a button at any place, also under its text. No look here draws it: the app writes how the closed text folds.

With LIB-KEYS, second part (`docs/plans/lib-keys/README.md`):
- **Two fingers on a place with `touch-action: pan-y`:** a stroke to the side takes no tap away when its first px, up to 4, go up, down or slanting (ram found it). It is in `ui/lib/strokes.js`.
- **`contents`:** a pane that scrolls has a line of its own, under its head. With `data-line` it is a part of the pane.
- **Documentation:** the ten parts of the shop and of the reading are live in each look; Install names each part; the search knows `toc`, `lightbox`, `burger`, `accordion` and more; an example stores under names of its own and does not move the page round it; "Copy a whole page" works on the pages of parts with no script. Its scripts go out without their comments.
- **Board:** a swipe that begins on the radar or the bloom scrolls the page, and no panel plays its entrance at the load. The portfolio takes the board and the documentation again.

## 2026-12-25 — Step TRAIN-8: tests that wait for the picture, LIB-KEYS and TOOLS-1 (no version)
- **About 160 waits in 35 test files end with a picture and not with a time alone:** `drawnAfter()` in `ui/tests/drawn.ts` waits as long as before, and then for two frames that were drawn. WebKit on GitHub was red by chance where a frame came late. No test asks for less.
- **`ui/late.config.ts`** makes whole frames late on purpose and so finds such a test: 24 were red with it.
- **The guides of slider, dial and meter** say what the library does itself since LIB-KEYS: after the way back of the browser it brings the words and the drawing in line, and a screen reader gets the words of the loudest number of the last second.

## 2026-12-25 — Step LIB-KEYS: five quiet faults of the library (no version)
- **List to edit:** a held key whose way up never comes (another window, a frame, Cmd on a Mac) no longer stops the next click.
- **The way back of the browser:** the words, the thumb and the value of a slider, a dial and a touch pad agree. `core.js` does it for each part at `pageshow`, and the reset of a form too, which five parts did themselves. Take `core.js` with them.
- **Touch pad:** "up" comes when the pad leaves the page under a finger, with no further move.
- **Meter:** a screen reader finds the highest level since the last note, with its words, and not the silence after it.
- **Glossary and picture dictionary** work in a page that keeps `html` still and scrolls its body. `finder.js` takes `scroller()` from `place.js`.
- Tests for keys that nothing pressed: the pager, the queued switch, the touch pad.

## 2026-12-25 — Step TOOLS-1: four faults of engines and tools (no version)
- **Wake lock:** two times `awake(true)` left one lock too many in a browser whose lock has no `released`, and `awake(false)` gave back only the last one. Now each new lock gives the old one back. Nothing else is different; an app with `wake-lock` takes the file again. The template has it.
- **Release:** `open` and `convert` keep CRLF, in the changelog and in each other file that they change. Before, a file with CRLF came back with LF, and the pull request showed all its lines as new. A file with both kinds gets the one that it has more of. The template has it.
- **Pictures of a look:** `design/screens.mjs` waited for ever when the browser gave no answer to a new size of the window. Now it ends after 10 s and names the size: less than the 30 s of a test, or the test ends first and does not say why. `resize()` and `openParts()` of `design/parts.mjs` take that time as an option; 30 s as before for the others.
- **Capture:** `--diff` reads one line of a pair as text, not whole files, and its report keeps no file in memory. It also says what is new when one file goes on where the other ends.
- **Capture:** a state that fails is named, the others are taken, and the exit code is 1. The same command again takes only what is not there, also after a run that was stopped. `unfinished.json` in the folder says what the pictures were made of; with another build, states file, `--mut` or browser the run is refused. `--diff` says DIFFERENT for a folder that is not finished.
- **Capture:** a promise that a state leaves behind fails that state, not the run; an address that cannot be read (`/%`) gets a 400; a build that changes while the capture runs is an error at the end.

## 2026-12-25 — Step TRAIN-7: NOTE-TAP, LIB-SHOP, LIB-LEARN and FIX-E together: what one had to know of the other (no version)
- **Documentation:** the sentence of each look goes out one time. Each page script had all 15 in its data since DS-3, and no code read them: they stand on the page Foundations. With ten more names in the list of parts the page of a standard part was 89.56 kB, limit 89.5; now it has 88.95 kB. The portfolio takes the documentation again.
- **The example of `continue` keeps the last page also when a person leaves at once.** The browser says `hashchange` a moment after the tap; who left before that, or came in by a link to a unit, lost the place. The example writes at `pagehide` and when it opens too. An app that copied it takes the new lines; the part itself is as it was.
- **minimal, the field in Safari:** its page was up to 11 px higher than its tile in the WebKit of Playwright, with the lower field of FIX-E: a letter of 64 px has a line higher than its bar, and WebKit counts the empty part of it. The box of the field clips it now (`.ask`). No pixel is different in Chromium. Who took minimal takes its CSS again.
- **Two tests wait for the picture and not for a time** (`lib-docs.spec.ts`, the swipe on radar and bloom; `board-form.spec.ts`, esc by day on a dark device). Both were red by chance in Safari, on code that `main` has too. They ask for the same as before.
- The front check knows the parts of a shop and the reading parts together: 40 parts.
- The looks and the texts of LIB-SHOP, LIB-LEARN and FIX-E are proposals: Pedro comes back to them.

## 2026-12-24 — Step FIX-E: the right size of the controls (no version)
- **47 tiles in 11 looks have controls as large as their job** (row E of `docs/plans/ds-0/review.html`; not rstr, scifi and fantasy, which get a new drawing). A row of three is 44 to 57 px high and was up to 143, a number field 45 to 64 px and was 92 to 142, Save is a bar or a box and no longer the whole tile, the marks of the switches and the handles of the sliders are smaller. No target is under 44 px. All numbers: `docs/plans/fix-e/README.md`.
- **The character of the looks stays; two fresh art directors judged it.** Four looks had lost something serious in the first round and were drawn again: minimal has its large word in the bar, rcl its globe beside the slider, where it has more stars when the value rises, eightbit its windows over the field, esc its bright water in smaller glasses.
- In the field the value is louder than its label, in each look. The rows of the switches are of one height.
- **A press does not look like "on"** in the tabs of ram, wado and esc and on Play of wado.
- Ten lines are out of `ui/front-known.json`: long words in rdr, academy and rlx, right to left in rdr, academy, rlx, grv, rcl and eightbit.
- An app does not change by itself: it takes a look again when it wants the new sizes.

## 2026-12-25 — Step LIB-LEARN: the reading parts of learning are in the library (no version)
Eight parts that came out of the course site learning (its `docs/plans/learn-1/lib/`), each with contract, guide, examples and a drawing in 15 looks and the starter, light and dark.
- **New parts:** `drawer` (the menu of a site: over the page on a phone, a list in the page where there is room), `reader` (a long text in steps, or whole), `contents` (the list that goes along with the scroll), `continue` (back to the last page, or begin), `wide` (a drawing wider than the screen), `copy`, `theme` (dark and light), `questions` (no code: a contract, made of the disclosure).
- **The layout is of the library:** `drawer.css`, `reader.css`, `wide.css`, `copy.css`, with no colour. A closed drawer is out of the way of the keyboard. With no script and on paper each step of a reader is there, and on paper a wide drawing does not scroll.
- **Not in learning before:** after a move the focus is on the heading of the new step (when it has `tabindex="-1"`); "Copied" is told by a live region (the element `said`); a wide frame with a name is a stop for the keyboard; the theme button can write another attribute (`data-attribute="data-mode"`, what the looks here read); the drawer comes from the right in a page from right to left. A page without those words behaves as before.
- **Repaired on the way, and so not as in learning:** a drawer gives the focus to the opener that was used, and the opener of an open one closes it; steps of a pager in the text are not steps of the reader; the copy button takes one copy at a time and says a refusal for 8 s; ids with signs in them (`%20`, accents) are found by the list of the places.
- `take.py reader` brings contents and button. `take.py --look` brings `reader.css` with one of the parts.
- **`<look>/reader.css`** has the drawing, beside `components.css`. The front check opens the drawer and the list of a reader as it opens a sheet, looks at the drawer at the side too, and asks three things more: a mark at the side of a wide frame with more, one of the two signs of the theme button, a scrim.
- Guides that lead to the new parts: sheet, tabs, pager, table, disclosure, button, switch, link. `docs/plans/ds-2/which.md`: eight needs and five pairs more.
- `ui/docs/`: the tables of access and of browsers know them. The check of the site takes a `pre` with no `code` for text.
- **For WebKit:** no `:has()` that looks deeper than a child (in a shadow root WebKit does not see such a change; `ui/test_learn.py` asks for it), and no round frame with one coloured side. The front check reads the words "copied" and "refused" in the new size of the button.
- To play: `docs/plans/lib-learn/reading.html`. All in one picture: `docs/plans/lib-learn/sheet.jpg`.

## 2026-12-25 — Step LIB-SHOP: tiles and gallery, the two parts of a shop (no version)
- **`tiles`** (`ui/lib/tiles.js`): a few things in a row, and the whole of one opens in one place under all of them. One is open, or none; Escape or a close button closes it, and the focus goes back to its tile. **`gallery`** (`ui/lib/gallery.js`): one large picture and small ones; it is built on the parts `choice` and `sheet` and has no choice and no dialog of its own. Each has its contract, guide and examples. They come from shomen-sports at `ff30b81`, with the behaviour that its page has after its repairs: a panel stays until its place has folded, one Escape closes one thing.
- **Better than on the site, for a fresh reviewer broke them:** only a motion that runs and ends is a fold (one with `fill: both` froze the page); Escape waits for a popover, for a sheet in a shadow root and for a word that is being written, and a key that is held down closes one thing; a second open tile that the app writes takes the place of the first; a panel whose tile is gone closes; tiles can stand in a panel; the focus is not lost when a panel opens another one. In the gallery the old picture no longer comes back under the new words on a slow line, and a gallery that the app fills again meanwhile keeps its new picture.
- **Drawn in 15 looks and in the starter**, light and dark: `markup/{tiles,gallery}.html` and one block in `extra.css` of each look. The small pictures are equal squares in one line, also with a long name; four tiles stand two by two (`--tiles`); the large picture is whole. The sheet and the buttons are those of the look: no look that exists changed.
- To play: `docs/plans/lib-shop/shop.html`. In one picture: `docs/plans/lib-shop/contact.jpg`, the open sheets: `sheets.jpg`. The pictures of the tent, the stove and the lamp are drawn for it.
- The front check knows both parts (`BESIDE`, `HANDLED`), with two planted faults. `ui/tests/lib-shop.spec.ts`: the behaviour in the document and in a shadow root, squares and targets in each look, axe in each look. 36 planted faults: `docs/plans/lib-shop/faults.mjs`.
- `ui/guide-known.json`: a guide can name shomen-sports as its source. The guides of disclosure, choice, card, tabs and pager lead to the new parts.

## 2026-12-25 — Step NOTE-TAP: a stroke of two fingers to the side takes no tap away (no version)
- **`noThrow(part, what, true)` in `ui/lib/core.js`:** where a place has `touch-action: pan-y` and nothing more, two fingers that went to the side took the next tap on any button. The browser gives two fingers nothing there, no zoom and no scroll, and still called it a throw. Now the part holds that way as it does with one finger. Found by ram.
- Where the place allows `pinch-zoom` (the large view of the picture dictionary) two fingers stay with the browser as before: zoom and scroll are the same, and a stroke of two fingers to the side took no tap there. Two fingers up or down are not held, but for the first px when it goes to the side.
- `noThrow()` writes its listeners one time and not two, and its comments are shorter: the page of a standard part weighs 89.43 kB, limit 89.5. An app takes `core.js` again.

## 2026-12-25 — v0.31.0 (Step GATE-5: the check of a pull request has 5 minutes)
Plan and roll-out: `docs/plans/gate-5/README.md`. **No app has it yet**; v0.30.0 was not rolled out, so this is one roll-out.
- **The limit is 5 minutes; above it is a fault to repair.** The check stays green and says it loud (`gate-time`), with the slowest step, the command for the backlog item and the guide. Over 4 minutes: near the limit. It stops no run and leaves out no test. Red over 20 minutes of work is as before. Gone: the warning at 10 minutes, which counted the queue at GitHub.
- **A slow machine makes no fault.** Each machine that runs tests does a fixed piece of work before and after them; the seconds of tests and build are corrected by it, by 2 times at most. The set-up is not corrected, for it is mostly download.
- `gate-seconds` has three more values: `work`, `corrected`, `longest`. The numbers for `[split.seconds]` are corrected too.
- **`gate.py` splits also when one machine cannot meet the limit:** more than 230 s of tests, and more than 100 s saved. Before, 500 s of tests in two halves stayed on one machine, for a split had to save more than 300 s. A repo with such numbers gets the `gate.yml` with three jobs from `install.py`.
- **`drift/`:** the time of each check at the top of the page, the slowest first. The second longest of the last five pull requests that ran a test counts. A repo with another workflow says so in the config (`check`), with its own limit.
- `docs/plans/gate-5/apps.md`: how to get a slow check under 5 minutes with the same tests, and how to prove that no case got lost.

## 2026-12-25 — Step TRAIN-6: a note does not take the tap of a finger that is down beside it (no version)
- **Toast:** a note that slides in under a finger, or under a mouse button, took the end of its tap, so the button under it heard nothing. Now the note lets such a finger through until its click (`pointer-events` on the note, at the most 0.4 s after the finger goes up). A look needs no change. An app takes `toast.js` again. With `data-controlled` the app shows the note itself, and nothing is different.
- **Documentation:** no "ResizeObserver loop" in Safari when the style sheet of an example comes late. `ui/docs/try.js` measured inside the callback, and there the measure itself gives the example its height. It was so since DS-3. The portfolio takes the documentation again.
- The comments at the head of `toast`, `slider`, `field`, `checkbox`, `table` and `search` are shorter, for the contracts say the same: the page of a standard part weighs 89.47 kB.

## 2026-12-25 — Step DOCS-FIX: faults that the documentation and the showcase found (no version)
- **Picked card and trail reader:** a finger on them scrolls the page, at once when they have nothing to scroll, else at the end of their own text. `overscroll-behavior: contain` held the page.
- **Filter rail:** the open list closes when its rail has left the window or the box that scrolls round it. Before, it stayed and covered the page.
- **Edit list:** a press counts for the control on which it began, or for none. When an app drew the list again while a finger was down on Add, the tap landed on the cross of a row and removed it (found by ram). The same with a mouse, and with a held key when the focus moves on.
- **Find all:** the cross that empties the field has the form, the place and the ink of the look, and a target of 44 px, in all looks; `--find-cross` gives it another ink. In high contrast it is still seen.
- **Sheet:** no error in a browser that knows the dialog and not `:modal` or `checkVisibility()`. The contract says that the opener gets `aria-haspopup` also with `data-controlled`.
- **Looks:** scifi, the number of the slider keeps off its name in a low tile (it is up to 20 px smaller there). minimal, rcl, portfolio: the frame of the focus stands outside a search field, and not through the lens and the words.
- **Switchboard:** esc by day on a dark device comes in its light and does not fade to it for two seconds; the sign of a date is dark by day; Search counts what it finds; the card says "1 thing near it".
- **Documentation:** Install names all 26 parts and 30 instruments, says fantasy and scifi as they are drawn now, and that a tap is heard by `partchange` or `onClick`, never by both. The guides of disclosure and choice say what to take in React, and when a filter needs `data-many`.
- The table of browsers is built again with the same data (8.1.14), for the new CSS had words that it did not know. No least version changes. `ui/docs/browsers.mjs` knows `targetTouches` now, which came with LIB-SWIPE and stopped the build.

## 2026-12-25 — Step EN6: the storage engine gets what ram changed in its copy (no version)
Backlog item 33 of ram has the list. No name and no argument has changed: `interface` stays 1, and no stored data changes its form.
- **An open that was given up closes its connection** when it comes after all. Before, nobody had that connection, and it blocked the next version.
- **An open behind the blocked upgrade of another tab fails after 4 seconds**, when it wants a later version than the stored one. Before, it waited until the old tab closed, with no message. An open of the stored version still waits.
- **`run` fails with the reason of the browser** (`QuotaExceededError`, `ConstraintError`), not with "transaction aborted" or the `AbortError` that came of it.
- The interface file says that an app must let go in `db.onversionchange`, or a later version is blocked. The engine does not do it: ram does it in its own store.
- **When an app takes the new version**, three things are different without a change in the app:
  - An open that needs an upgrade fails with "database blocked by another tab" when that upgrade has not begun after about 4 seconds, also when nothing is blocked: another tab has a long upgrade, or lets go only after a long write, or the browser is slow. Before, it waited and then opened. The browser says the same in all these cases, so the engine cannot tell them apart. An upgrade that has begun may take as long as it takes.
  - The name and the message of an error from `run` can be another one. An app that reads "transaction aborted" there must look.
  - When the app stops the error of a request with `preventDefault()`, `run` succeeds, for the browser writes the rest. Before, `run` failed, and the rest was written all the same.
- Two new tests and three new lines in two old ones; `docs/plans/en6/faults.mjs`: eleven planted faults, each found for its reason. `docs/plans/en6/browser.mjs`: tabs, what is only slow, and the reasons in a real Chromium.
- The template has the new file (`template/carry.py`). `docs/plans/en6/ram.patch`: how ram takes the engine with the lock.

## 2026-12-24 — Step LIB-SWIPE: a swipe scrolls the page, and each name on the sphere can be read (no version)
- **Radar and bloom: `data-swipe="page"`, for a page that scrolls.** A swipe that begins on the part scrolls the page, and a tap acts when the finger goes up. The browser says what is a tap, so two fingers, and the finger that stops a page that still runs, do nothing. **Without it nothing changes:** `docs/plans/lib-swipe/equal.mjs` plays the same real input to the files from before and to these, and the logs are equal (180 steps, 165 events). The live parts and the examples of the documentation use it. rdr takes the two files again and needs no change of its own.
- **The thread** gives a swipe on to the page at its first and its last year. It did so in Chromium before; now a test and a planted fault hold it.
- The days of an open year in the thread were broken on the documentation and on the switchboard: a rule of the board's frame for `[data-item]` reached them. `thread.css` says all of its row itself now.
- **The sphere: a name covers no mark and no other name, stands nearer to its own mark than to another one, and never jumps.** It has eight sides, keeps one while the ball turns, and goes when there is no room, the less important one first. In the garden at 390 px, 1800 pictures: 5.4 to 8 marks under a name in each picture before, 0 now, with 8 names as before; the longest jump was 93 px. In a tile of 358 by 360 px it is 4 to 6 names now. The words on the arcs follow the same rule. The name of what is chosen may cover a mark that the choice made dim, when it has no other room; while the point flies to the front it goes one time at the most. In a ball that turns fast no new name comes. In a look whose names have no ground (tube) a name keeps off the ring of the ball and off the links too.
- **`noThrow()` in `ui/lib/core.js` reaches five cases more:** a part that the app draws (`data-controlled`), the shell of a handpan in an app with `touch-action: none` round it, a part that is drawn anew under the finger, a stroke that comes back to where it began, or goes in a circle, and two fingers that begin slowly (found by groovebox). In each of them no tap after a quick stroke gave a click; now each one does. A part says it in `strokes(part)` of its `define()`. A second call for the same part adds a place.
- **Hidden controls**, two repairs of esc: the touch that brings the controls back presses nothing, and nothing goes away under a finger that is down. One line more than esc: the other button of a mouse is no such finger, for a menu of the browser keeps its end.
- The test "a throw, sphere" was red by chance on `main` too. It stroked a ball that no look had drawn; such a ball has no place for a finger, so the stroke was on the page, and there one to the right is the way back of the browser. It strokes the ball now: 24 of 24.
- **WebKit gives a click for a tap only where an element listens for one,** and the listeners of the library are on the document: a tap on a radar or a bloom in a page that scrolls was lost there. The surface listens itself now, and so does the stage of the sphere.
- The sphere measures how fast the ball goes by the clock: on a slow machine it seemed too fast, and the names stayed away.
- `docs/plans/lib-swipe/touch-webkit.mjs`: real touches for a WebKit (WebKitGTK), for the one of Playwright has no door for a stroke.

## 2026-12-24 — Steps I8, I10, I11, FIX-F, four looks, GRV-2 and RDR-4 together: what one had to know of the other (no version)
- **29 instruments and 12 tiles of "Form" on the switchboard, 15 looks.** The order: the pads, the dials, the steps, radar, bloom, strip, the sphere with the picked card, the thread, the filter rail and the swap, the handbook, the book, the parts for reading. An instrument can hold another one (I8), share one drawing file with others (`drawn_in`, I9 to I11) and have a typeface of its own in that file (I10).
- **The plain set of a form met the checks for right to left and for longer words for the first time: 49 faults in 14 looks**, all repaired. Signs, rows and the names of a table stand by the start and the end of a line. Two causes were in the check: it read the room of a search field from left to right only, and it judged the side of a link that stands in a sentence.
- **After a quick swipe over the large picture of the picture dictionary the next tap was lost.** `noThrow(part, what, true)` in `core.js` is new: only the way to the side counts, so the page still scrolls up and down. The picked card and the filter rail do not call it: nobody draws on them.
- `dial`: `data-plain` (the first px counts, no fine drag, a tap changes nothing), `data-last` (a second finger takes it), `data-way="surface"`. From groovebox, so that its dial, tempo and fader can come from here. Nothing changes without these words.
- `touch-pad`: a key that is held keeps its note when Control and an arrow move the range meanwhile. From rdr.
- **A look can have a script** (`front.js`, rstr): the front check gives it a fixed seed (`--seed`), the group "Form" and each instrument get the seed of the board, and a new app from the template starts it.
- **The test "a throw, sphere" was red by chance, on `main` too:** a ball with no look has a grip with no size, so the stroke went to the page, and the browser took it for the way back. It touches the ball now.
- **rstr, fantasy, rings and tube draw all 20 new parts**, and rstr, fantasy and rings are out of `ui/front-known.json`: also from right to left, with longer words, a handpan that is off and a finger on a step. 92 known faults stay, in 11 other looks (123 in TRAIN-3).
- **The front check** reads the sheet that parts share (`drawn_in`) also with `--all`, takes no `<style>` of the markup for a word, and sets the value of a dial where the part reads it.
- **A change of look that turns day to night costs half in WebKit** (with the radar in view esc 179 to 89 ms, rstr 200 to 118; WebKitGTK, one machine): the greys of the page end at the tile of an instrument, and a tile out of view gets its mode with its look. Before, each of 29 tiles worked out all its nodes for greys that it does not use.
- Picture dictionary: the large view asks the large picture for its form when the small one is not loaded yet.
- wado by night has a light line in what is on, in the four parts of a book. The starter draws the twelve tiles of "Form".
- `ui/docs/`: the table of access has a line for each of the 20 new parts, the table of browsers is built again.

## 2026-12-25 — Step CPU-6X: the search of the glossary is quick in Safari (no version)
- **500 terms, WebKitGTK, no brake, one machine: the slowest search takes 93 to 168 ms, before 915 to 1,817** (the slowest of each round of nine, six rounds). A rule in `glossary.css` had `:has(… [hidden])` on the whole part, so WebKit looked through the list again for each term that a search hides or shows. The `:has()` stands on the order alone now, with the same weight, so a look needs no change.
- **In Chromium the gain is small:** at CPU 6x the nine searches take 1 to 29 % less on a quiet machine, the slowest about 220 ms as before; most of it is the layout of 500 rows. The marks of the terms after the first 60 come after the frame that shows the list, and a text with plain letters is folded with no Unicode work (`finder.js`, so the picture dictionary too).
- **All terms have their words as soon as the data are there.** Before, those after the first 60 stood empty for some frames, and a term that the app showed went down as they came (144 px at 500 terms).
- `facets.js`: one number format for each filling, not one for each choice at each tap.
- **The two tests "CPU 6x" measure the part and less of the machine:** the middle of three rounds, and in Chromium the correction of the swap test (`swap-judge.ts`), 1.5 times at the most. The limits are the same, 200 and 400 ms, and the middle of the first round, with a cold page, has 400. In WebKit there is no brake and no correction, and the line in the log says so.

## 2026-12-25 — Step GATE-5: WebKit at night, and the longest jobs of the check are cut (no version)
- **WebKit runs each night on `main` (02:17 UTC) and by hand, no longer on each change:** `.github/workflows/webkit-nightly.yml`. No test is changed or taken out: 1,437 at night, 1,435 before. The two more, "300 cards and 8 groups" and "500 terms on a phone, CPU 6x", ran in no job. A fault that only Safari has is seen the next morning; a red night stands in the list of runs and nowhere else.
- **`ci.yml`:** Chromium on four machines, not two; the front check of all looks in a job of its own (`front`); `design` and `template` each on a machine of their own; the times at CPU 6x in the job `ui`. The same 1,435 tests in Chromium, none two times. 12 jobs in place of 13. 16 minutes before, 11 in the first run after it.

## 2026-12-24 — Step FIX-F: the plain set of a form, in all looks (no version)
Row F of the review (`docs/plans/ds-0/review.html`): what a stranger looks for first and did not find.
- **Eight parts on native elements**, each with its contract, guide, examples and a drawing in 14 looks, light and dark: `select`, `checkbox` (one that leads the others: "some of them"), `radio`, `link` (in a text, alone, visited, one that leaves the site), `danger`, `search` (a button that empties it), `alert` (information, success, warning, fault), `table` (a head and names that stay, numbers at the right, sorted by a head; at 360 px it scrolls to the side in its own box).
- **Code only where the browser has none:** `select.js`, `checkbox.js`, `search.js`, `table.js`, and `table.css` for the layout. radio, link, danger and alert have no code. What a field does with its label, hint and error is in `core.js` now, for the select does the same; `field.js` behaves as before.
- **`<look>/plain.css`** has the drawing, beside `components.css`. The board, the front check, the template and the page of the guides read both.
- **Danger with no red:** in ten looks the red has another job. Form, words and place, for each look: `docs/plans/fix-f/danger.md`.
- `ui/front-check.mjs`: the states of the eight parts, and new rules: the size of a mark, on / off / some in grey, four signs with four forms, the form and the place of a danger, a line under a link, a head and names with a ground, a whole focus mark round a table, no sign on the words of an input. 23 planted faults.
- `ui/take.py`: a part brings its layout (`table.css`), and a look its `plain.css`. A part with no code comes as contract, guide and drawing.
- A direction of a new look (`design/`) needs none of the eight; a look that has one has all.
- 16 lines of other guides lead to the new parts and no longer to a native element. `docs/plans/ds-2/which.md`: 11 more pairs.
- **On the switchboard** the eight stand in the group "Form" of step FIX-AB, after its four tiles: twelve tiles, and the select and the search have the label, the error and the ground of the normal field of the look.
- The two rules of FIX-AB found six faults in the new parts (a frame through the word beside a link, a neighbour that moved); repaired. The rule itself: the space between a word and a link is no word, and a word that the edge of a scrolled box cuts is not judged. New state: a select with nothing chosen that is not valid. The first look that failed on it by eye was eightbit.
- The sheet of the eight is a quarter of the CSS of a look, and it cost a change of look about a tenth of its time. `board.js` gives it to the group "Form" only, so the grid costs what it did. A look has one `look.css` as before, with a mark (`/*form*/`) in it.
- A script that filled in the form in five looks, light and dark, found one fault that no picture showed: in eightbit the input lay over the button that empties it while one typed. Repaired in all looks, with a test.
- To play: `docs/plans/fix-f/form.html`, one form in each look.

## 2026-12-24 — Step LOOK-rstr: the look rstr is new, "Three strips" (no version)
- `ui/fronts/rstr/`: all 12 parts, the four tiles of the form and all 13 instruments, light and dark. A poster is cut in three, each strip is of another poster, and chance deals them. On is a sheet with ink, off is its outline. The slider is the one halftone. The old dots, icons and canvas drawings are gone.
- **`front.js`, the first look with a script of its own**: `start(root)` draws by `data-seed`, `draw(piece, seed)` for markup that waits, `still(html)` for a page with no script (`node ui/gallery/front_still.mjs`). How a part takes a seed in an app: `ui/lib/README.md`, "A look that throws by chance".
- **The board has one seed**: in the address (`&seed=0C4F-2A19`) and in view while such a look is on, with "New seed" and the way back. `board_build.seed(board)` gives the control.
- A closed lock (Rain, Wind, Sea) keeps its strip through a new seed. It is not in the address: a page that loads has the strips of its own seed.
- `node ui/front-check.mjs ui/fronts/rstr --seed 51`: the front check with another throw. `ui/rstr.test.mjs`: 500 seeds with no page. `ui/tests/board-rstr.spec.ts`: seed, locks, words, and that no pixel in the box of a word changes in 200 seeds.
- Radar, bloom, strip, sphere and thread are drawn again too. What is on a canvas takes its colours from a hidden print beside it (`data-print="radar"` and so on), so it follows the seed.
- `ui/gallery/frame.css`: the rule for a tile of the board (`[data-item]`) no longer reaches the days of a thread. In each look their words stood too high.
- `template/tasks.py`: an app with such a look gets its scripts, and `src/main.ts` starts it.

## 2026-12-24 — Step LOOK-rstr: three directions for the look rstr, to pick one (no version)
- `docs/plans/look-rstr/page.html`: one file, no request, by touch. 1 Three strips, 2 The slot, 3 The wall: the same parts in each (two buttons, field, switch, slider, tabs, card, dial, number, queued switch), light and dark, from a seed. Pedro picks; nothing in `ui/` is changed.
- A seed deals the whole board: the same seed gives the same pixels, no poster comes two times, and what a person keeps stays. `check.mjs` beside it holds the page to the lists of the review (step DS-0).
- The letters of the posters are outlines from six free fonts (`glyphs.py`). One font is new, only in that folder: Unbounded, OFL.

## 2026-12-24 — Step LOOK-SCIFI-2: the look `scifi` is rings (no version)
**An app that took `scifi` gets another look with the next `take.py`: other tokens, other classes, another font.** The id, the parts, their words and their places are the same.
- `ui/concepts/scifi/`: all 12 parts and all instruments are drawn again, after Pedro's pick (three directions in `docs/plans/look-scifi-2/page.html`, three balances of red and blue in `colours.html`). A thing at rest is two thin arcs that stand apart; a thing that is on is one heavy ring with a core. Blue is what rests and each value, red is what is on, held or playing, white is the pointer. A warning is yellow, with a sign and its word. By night red that is on has a little light round it (the token `halo`); by day there is none, and there is no blur filter.
- The group "Form" in rings: an input is four corners and a line, a wrong one has a yellow striped line with a sign and its words, one that is only read is dotted. The input of the sheet is the same.
- The ten parts beside the switchboard (`extra.css`, bands, breath, scenes) and the four of the handbook (`instruments/tasks.css`) are drawn in rings too. The nine known faults of the old look are out of `ui/front-known.json`: from right to left, the contrast of the handpan, the licence of the font.
- The parts of FIX-F, I8, I10 and I11 in rings: `plain.css` (select, checkbox, radio, link, danger, search, alert, table), `book.css`, `reading.css`, the swap of two spheres, the picked card, the filter rail, and the arcs and states of the sphere. The danger button has an edge cut in teeth, in the warning yellow with its sign, for red says "on" here. All in one picture: `docs/plans/look-scifi-2/new-parts.jpg`.
- `docs/plans/look-scifi-2/rings.py` writes the tokens and the drawn rings of the markup. `rings.py A` or `C` gives the other two balances: only the tokens change. The old generator `docs/plans/s16/scifi.py` is gone.
- Saira, one variable file of 32 kB with its licence, in place of two files of Encode Sans.
- Right to left: the scale of the slider, the choice, the tabs, the pager and the card turn round. In forced colours an app gets the look in the colours of the person; on the board a cell keeps its own.
- `docs/plans/look-scifi-2/all.mjs` makes one picture of all parts, night beside day: `all.jpg`.
- One planted fault (`docs/plans/i2/faults.mjs` 1) fits the new markup.

## 2026-12-24 — Step LOOK-TUBE: the 15th look, a tube with one beam (no version)
- `ui/concepts/tube/`: all 12 parts, the group "Form", all 17 instruments of the switchboard and the ten drawings beside it (`extra.css`, bands, breath ring, scenes), by night and by day. Everything is wire in space: what counts is near, bright and thick, the rest is far, dim and thin. No raster, no dots, no frame. By day it is the same machine in a bright room: a ground of pale ochre, lines of burnt sienna and dark brown, the same forms and the same fills.
- The letters are drawn for it, one line of one width with round ends: `docs/plans/look-tube/letters.py`, 283 letters, two weights, 28 kB. `draw.py` beside it writes the tokens, the markup and the drawings of the parts, `make.sh` builds all that follows, `shots.mjs` makes the pictures.
- The bar of the switchboard holds five playground looks on a phone, still in three rows: the mode switch stands beside the apps now (`dots()` in `ui/gallery/board_build.py`, `page.css`).
- `ui/docs/pages/install.md` and `ui/docs/data/browsers.json` know the look. It asks for Chrome 120, Firefox 125 and Safari 17.
- The parts of the fourth train in this look: the plain set (`plain.css`, eight markups), `instruments/book.css`, `instruments/reading.css`, the sphere swap, the picked card, the filter rail and the arcs of the sphere. Picture: `docs/plans/look-tube/new-parts.jpg`. Seen in WebKitGTK for the first time: the slider that is off, the focus of the date field and of the pager, and a narrow disclosure are repaired. The token `side` is gone, nothing used it.

## 2026-12-24 — Step FIX-CD: the rule for pictures, and one order for each part (no version)
- **Two new rules in `ui/front-check.mjs`** (`ui/front-check.md`). `picture`: at most three pictures of a look say nothing about a value or a state, none is in a control, none looks like a control. The check takes each drawing away and looks what is gone, then gives the part each value and state and looks if the drawing answers. `order`: low before high, back left of next, the main button first, close last, a slider rises to the right.
- **The contracts have a line `order`**: button, choice, tabs, pager, slider, field, toast. An app draws the same parts as before; one whose own look has another order hears it from the check.
- **Eight looks are drawn again where they broke a rule.** Order: the choice of minimal lies, and Low stands low and High stands high; the pager of portfolio has back left of next; Start is the first button in rcl. What looked like a control and was none: the holes round Save in esc are small dots now, and its swatches and its two drawn sliders in the sheet tile are gone, as is the raised disc behind the number of its pager; ram has no plus; grv has no knob over the slider (the hits that the value lets through stand there) and no drawn sliders in its sheet tile; the ring beside Save in rcl has dots. Pictures in a button, gone: the steps in Play of rdr, the hatching round Play and the large arrow in Save of portfolio, the orbit round Play in rcl. Save of rdr is a button of normal size, and its rings and its wave stand behind it. Pictures over three, gone: the strip of rdr in its sheet and its note and the held voices in its wide sheet tile, the clip in the open sheet of grv and the ruler in its field, the shelf in the wide sheet tile of academy. The notes beside Play in grv have their colour while it plays.
- **rstr, fantasy and scifi were not repaired here:** they got a new drawing instead, in the entry at the top, with none of these faults.
- `design/`: a direction must keep both rules. The example looks A and B were changed for it. In A the empty flaps are the ground of the board now and no drawings, and its pictures are the same, byte for byte.

## 2026-12-24 — Step FIX-AB: the states that lied, the group "Form", and the lost tap (no version)
- **The states of finding 10 of the review (`docs/plans/ds-0/review.html`), repaired:** the letter B of portfolio is seen on a press by day; a wrong value in eightbit has the light out, it does not look "on"; the focus no longer cuts the words in the slider of fantasy and of minimal and in the field of rcl; a pressed one does not look chosen in fantasy (choice, tabs) and rdr (tabs, and the lower row of the choice). Start in minimal moves no other button.
- **Two new rules in `ui/front-check.mjs`** (`ui/front-check.md`): a focus frame that cuts through a word, and a press that moves another target. The first one found six more frames that the review does not have: the switch of academy, rdr, rlx and wado, the choice of portfolio, the pager of scifi. All are repaired. It found two in the example looks of `design/fixtures/tern/` too.
- **The group "Form" on the switchboard**, in all 14 looks, light and dark: a normal text field with a word, empty and wrong; password, date and text area; read only and disabled; the second, quiet, busy and disabled button. No new part: `ui/gallery/board_form.html` is the markup of field and button, and each look draws it with the input of its sheet. It is there with no script. The front check judges it as four tiles more. A site that copies the board takes all `board*` files, `frame.css` and `page.css` together, and four more files in `markup/` of each look; in a look without them the group stays away.
- Dial, fader and number stand in the place of one large tile, and are smaller in the view of one part.
- **A tap was lost after a quick stroke, and it can happen to a person.** The browser takes a stroke that ends while it moves for a throw, also with `touch-action: none`: the next tap, on any button of the page, only stops the throw and gives no `click`. On an overloaded machine 29 of 1680 taps on the queued switch were lost; with no stroke before the tap 0 of 1998. On a page with no library and one button it was 189 of 326, and still a half after 0.8 s. `noThrow()` in `ui/lib/core.js` stops it for step grid, pads, dial, number, fader and handpan: 0 of 1950. Radar, bloom and sphere have it too: **radar.js and bloom.js are one line more than those of rdr, which takes them again.** An app gets it when it takes its parts again (`ui/take.py`).
- `board.json`: `form`, and the fader comes before the number.

## 2026-12-24 — Steps EN5, DS-4, I9, LIB-EM and TPL-3 together: what one had to know of the other (no version)
- `ui/front-check.mjs`: the check for a look from outside (DS-4) and the parts beside the switchboard (LIB-EM) are one. These parts are read from right to left and with long words too. What that found is repaired in all 14 looks: the slider with ticks filled from the wrong side, the groups and the numbers of the bands stayed at their side. No line came into `ui/front-known.json`.
- **A fault of the check, repaired:** it emptied the number of a step and did not give it back, so "the first step of a beat" could not be told from the others. The starter was red with it.
- `ui/concepts/starter/` draws the six new standard parts and the slider with ticks (`extra.css`); a test asks for each standard part. The starter is no look to take: the site, the browser table and `take.py --look` leave it out.
- `ui/take.py`: a part brings the parts that it is made of also with a tag and with a look; a look brings `extra.css` with a part that needs it, and the form with ticks comes with the slider.
- The switchboard has 17 instruments: radar, bloom, strip, then sphere and thread, then the four of the handbook. The contrast test opens a window for as many as there are.
- `ui/docs/`: the table of access has a line for each of the 13 new parts, and the table of browsers is built again. **The instruments want Safari 17.4 now, before 16.4:** the full filter asks `checkVisibility()`.
- The template carries the new parts and the engine `file-out` (`template/carry.py`).
- **What the WebKit of the first run showed, repaired:** what a finger is on could stand up to one pixel away after a card or a stage opened, for Safari scrolls by whole pixels (`place.js`). In rlx the frame of the focus went through the first word of a group and of the key, in each browser.
- Words that are 40 % longer: some cases in ten looks stood less than 4 px beside the limit and were red in one version of Chromium and green in another. They have room now (a word that has no room breaks), and five lines are out of `ui/front-known.json`.
- With FIX-AB from `main`: `bands` calls `noThrow()` too, for a quick stroke on it took the next tap away; the test "a throw" has its line. The two new rules of the front check found, and the looks have repaired: the focus frame of the slider with ticks cut its label in 11 looks and in the starter, and that of a row cut the name of its group in rlx and eightbit. The group "Form" is read with longer words and from right to left: five looks give it room.
- On the site two tables of a page have two names for a screen reader: axe found it on "Make a look". Two tests that opened all pages, or all parts in both modes, are one test for each now: they ran out of their time.

## 2026-12-24 — v0.30.0 (Step TPL-3: a start that waits for nobody, and one job for a small repo)
**Files that the guard locks changed: each repo with the guard is behind after this.** The paste in `guard/README.md`. What the first product from the template (fnt) found, repaired.
- **`copier copy` needs no `--trust`:** `copier.yml` has no `_tasks`. What `tasks.py` made is in `template/files/` now, written by the new `template/carry.py` from its one source (guard, gate, board, release path, `lib/`, `engines/`, the ten looks, the lock files of npm); a test is red when a copy is old. The commands that run something (`npm ci`, `npx cap add android`, `git commit`) are visible, and the copy prints them. 27 products (each kind, look and target) are the same as before, apart from what this entry names.
- `copier update` still needs `--trust`: its script writes the release path, the changelog line and the lock file. It never brings the guard or the copies with a lock, as before.
- **`npm ci` with a carried lock file** in the place of `npm install`: 7.8 s against 21.6 s, both with an empty cache.
- **One job for a small repo:** `guard/gate-one.yml`. `guard/install.py` chooses it when no change of the repo is worth a split. A split needs **300 measured** seconds of gain (before: 120, and a step with no number counted as 60). Why: `gate/README.md`.
- **A stopped run holds nothing:** in the `gate.yml` with three jobs the plan and each machine have a group of their own, and the whole run has none.
- **`board.py claim`** writes the name of the branch, not the session id, and refuses a session id in `--session`.
- **Starter files:** no name of a private repo, no name of a model (`model:` is empty; only the table in `board.py` has the names). New question `own_slices`: the board then starts without "plan the slices" and without the example slice, and has an item for the nightly run. `npm run shot` writes in `.media/`, which no test empties. `.gitleaks.toml` is in the lists of the gate, also for `adopt.py`.
- `drift/`: the router text of a repo says "the vault" where the standard names the private repo; `--fix` writes it so. A change of a carried file alone makes no product "behind".
- `template/README.md`: "From go to a green repo", one path for an empty public repo.

## 2026-12-24 — Step LIB-EM: ten parts of esc and ram, in all 14 looks (no version)
- New in `ui/lib/`: `tick-row`, `edit-list`, `grouped-list`, `long-press`, `fit`, `hidden-controls`, and the instruments `bands`, `breath-ring` (with its small form `halo`) and `scenes`. Each has its contract, bare markup, guide and a bad example. The behaviour is that of the apps byte for byte, but for `fit`.
- **`slider.js` has ticks as an option**, `data-ticks="10"`: `partchange` with `tick`, `from`, `value`, and `data-held` while a finger is on it. A slider with no `data-ticks` sends nothing and gets no new attribute.
- **`fit.js` repaired:** `scrollWidth` is a whole number, so words that were a part of a pixel too wide "fitted", and the browser cut them with three dots: in 26 of 240 cases in the look of ram (two names, 120 widths).
- `handpan.css`: `data-room="none"` on the part gives a pan as large as its box, for an app with a stage of its own. Without it nothing changes.
- Each look draws them in `extra.css`, `markup/<part>.html` and `instruments/`. They are not on the switchboard: its twelve tiles have a fixed layout. To play: `docs/plans/lib-em/ten.html`.
- `ui/front-check.mjs` looks at them too, as at the others; a look can leave them out. The design tools ask a new product for the twelve parts of the switchboard only, as before.
- What esc and ram do to take them, tried on copies of both: `docs/plans/lib-em/apps.md`.

## 2026-12-24 — Step I11: the trail reader, find-all, the cited answer, the line in place and the work steps (no version)
- `ui/lib/instruments/trail-reader.js`, `find-all.js`, `cited-answer.js`, `line-in-place.js` and `work-steps.js`, with layout, contract, bare markup and guide, drawn in all 14 looks, light and dark. How to use them: `ui/lib/README.md`. What each look draws, and from which line: part 15 of `docs/plans/2026-12-23-components.md`.
- `ui/lib/instruments/make.js`: the small functions that the parts with data share. They were in `role-rows.js`; `facets` and `ladder` do not bring the role rows any more.
- `ui/lib/instruments/place.js` moves a scroll to the nearest dot of the screen: a line that is held was off by almost one before, and is now off by half of one.
- On the switchboard: five more instruments, with invented data (`ui/gallery/board_reading.js`). A site that copies the board needs `board_reading.js` with the other files of the board.
- The guides: lines in `which.md`, hands in `prove.mjs` and a place on `docs/plans/ds-2/guides.html` for the five. pager, sheet, field, disclosure and facets name the new parts.
- `docs/plans/i11/library.html`: the page for the phone. `docs/plans/i11/faults.mjs`: planted faults, each found (`faults.txt`).

## 2026-12-24 — Step I9: the task cards, the role rows, the full filter and the ladder (no version)
- `ui/lib/instruments/task-cards.js`, `role-rows.js`, `facets.js` and `ladder.js`, with layout, contract, bare markup and guide, drawn in all 14 looks, light and dark. How to use them: `ui/lib/README.md`. What each look draws, and from which line: part 12 of `docs/plans/2026-12-23-components.md`.
- `ui/lib/instruments/place.js`: what the finger is on stays where it is when something opens or closes; an address opens a thing; print shows all that folds.
- `ui/take.py` brings the parts that a part is made of. `"drawn_in"` in a contract: one drawing file of a look for more than one part.
- On the switchboard: four more instruments, with invented tasks (`ui/gallery/board_tasks.js`). A site that copies the board needs `board_tasks.js` with the other files of the board.
- The switchboard: a change of look leaves out the tiles that nobody sees until they have their look, and a tile behind the bar at the foot of a phone is one of them. In Safari a tile of an instrument keeps the focus in a change of look.
- The guides: lines in `which.md`, hands in `prove.mjs` and a place on `docs/plans/ds-2/guides.html` for the four. choice, disclosure and pager name the new parts.
- `docs/plans/i9/handbook.html`: the page for the phone. `docs/plans/i9/faults.mjs`: planted faults, each found (`faults.txt`).

## 2026-12-24 — Step DS-4: how somebody else makes a look (no version)
- `ui/concepts/starter/`: a plain look with all 12 parts and all eight instruments, light and dark, also from right to left. It is what a new look starts from, and it is on no switch: `"starters"` in `ui/gallery/board.json`.
- `ui/docs/pages/make-a-look.md`: the recipe. Level 1, a tint: five decisions. Level 2, a look: twelve decisions, the rule of the instruments, the rule of the signature.
- `ui/front-check.mjs <folder> --all`, for a folder anywhere on the disk: the instruments with the bare part as the model, "a tint, not a look" against the looks of this repo, one run in WebKit, the licence of each typeface, right to left, words 40 % longer, and `<name>-check.html` with a picture of each fault, its repair in words, and each control in each state. `--part` takes an instrument too. `--page <file>`.
- `ui/front-check-live.py <folder>`: all parts of a look live, in one file.
- For the looks of this repo `right to left`, `long words`, `licence`, `token`, `json` and `dropped` run in CI too. `ui/front-known.json` has the 128 lines of the day: 57 right to left, 39 long words, 32 others. A folder outside the repo gets the new rules only with `--all` (`design/` calls it without).
- Two holes of the old check, repaired for all: words that one can see through (`rgb(… / .3)`) were measured in the full ink of their parent, and an empty `components.css` passed.
- The page of the check says its charset: "♭" was measured as three other letters before.
- `docs/plans/ds-4/`: `theming.html`, two looks that fresh makers invented with the recipe alone, and `webkitgtk.mjs`, the check in the WebKit of Ubuntu.

## 2026-12-24 — Step EN5: file out, and the strips of `pixelStage` in line (no version)
- **`engines/file-out/`**, from `docs/plans/grv-1/engines/` of groovebox at `52dfc4d`: `canShare(files)`, `share(files, about?)`, `save(file, keep?)`. The module and its test keep their bytes. No file for the phone app: a WebView has no download and no share.
- `docs/plans/en5/groovebox.patch` and `rstr.patch`: the two apps on it, after `take.py`. The front proof of each app is equal: 97 states and 73 cases in groovebox; 96 states, 99 cases and 43 exported files in rstr.
- One thing in the notes of groovebox is not so: in rstr the `try` of Share cannot go. The files are made inside it, and one that fails would leave the sheet busy.
- **`pixelStage`, a fault:** the strips above and under the picture were stretched over the whole width of the canvas, so they stood beside the picture where pixels are left at its sides (at 393 by 873 with a ratio of 3: 3,198 wrong pixels of the screen, now 0). They go from `x` over `w * k`, and each corner has the pixel in it. Found in the game Pool of rlx, its item 29. No call has changed, `interface` stays 1.
- `docs/plans/en5/page.mjs`: both in a real Chromium, by hand.
- The template offers `file-out`. Its tests take 512 sets of engines.

## 2026-12-24 — Step I8: arcs on the sphere, the swap, the picked card and the filter rail (no version)
- `sphere`: `data-arcs` makes each link with a word an arc over the ball, quiet until its point is chosen or pointed at; a named point can have a `state` that is a form (a ring, a dashed ring, a hole); `scale: 'log'` for sizes that are amounts. Without them a sphere is drawn as before. New for a look: `ball.quiet`, `ball.form`, `ball.hush`, `ball.small`, `whole`.
- `ui/lib/instruments/sphere-swap.js`, `picked-card.js` and `filter-rail.js`, with layout, contract, bare markup and guide, drawn in all 14 looks, light and dark. How to use them: `ui/lib/README.md`. The model of each look: part 13 of `docs/plans/2026-12-23-components.md`. The cases that the guides name: `docs/plans/i8/cases.md`.
- On the switchboard: three more tiles. A site that copies the board needs `board_build.py`, `board_data.js`, `board_instruments.js`, `board.js` and `board.json` together: a part that holds another one takes its drawing.
- `docs/plans/i8/world2.html`: the page for the phone, the four parts tied in 30 lines of an app. `docs/plans/i8/faults.mjs`: 101 planted faults, each found. `docs/plans/i8/speed.mjs`: the frames on a phone profile.
- `sphere` for an app that has it already: `fill()` can be called while an event is heard, and a flight goes on after it; two links between the same two points are one, with both words, so a point can have less links than before; the seventh group has the first colour again; the chosen point keeps the sign of its group in portfolio and minimal; the ball of rstr is another print for other groups; in a change of look a ball that is more than half out of view comes one frame later; after a mouse the focus brings no mark; after a finger the app can give the focus to something else, and the mouse events of the browser do not take it back.
- The switchboard has 16 instruments: sphere, picked card, thread, filter rail and sphere swap stand last, a light one beside each heavy one.
- `take.py --look` knows a part that holds another one: its markup and its CSS come with it. The least browsers of the instruments go up, for the filter rail is a native popover: Firefox 125 and Safari 17 (`ui/docs/data/browsers.json`).
- The guides of the three are in `docs/plans/ds-2/which.md` and on the page of all guides. Its builder can show a part that holds another part.

## 2026-12-24 — Step LOOK-fantasy, the build: `fantasy` is ink and bone (no version)
**An app that took `fantasy` gets another look with the next `take.py`: other tokens, other classes, other fonts.** The parts, their words and their places are the same.
- `ui/concepts/fantasy/`: all 12 parts and 13 instruments are drawn again, after Pedro's pick ("Fantasy option A"). One heavy sheet of paper and a press. Each form has one line with pigment in it, ink by day and bone by night. What is on is a cut of 5 px with light in it, what is off is a line of 1 px. The alabaster, its carvings and the font Marcellus are gone; EB Garamond came, with its licence.
- The night: the edge of each control holds 3:1 and more with the relief taken away. `docs/plans/look-fantasy/edges.mjs` measures it: 4.71 or more by night and 3.24 by day, all round 17 kinds of controls; a field of the handpan, half under the serpent, 3.2 in the middle.
- `docs/plans/look-fantasy/ink.py` writes the tokens and what a hand cannot draw: the fibres, the moon, the serpent and its line. The old generators are gone: `docs/plans/i2/forms.py`, `docs/plans/s16/fantasy.py`, `docs/plans/s16/fantasy_forms.py`.
- The serpent does not bite its tail any more: that is the mark of others. Its tail goes in under its body, its head lies free.
- **In the library, for all looks:** in a tile of 320 x 340 px or more the dial is 240 px (it was 192) and the number is 144 px high (it was 96): `ui/lib/instruments/dial.css`. The fader keeps its 56 px: four looks are drawn for that width.
- **Repaired in the library, all looks:** a day of the thread took the rule of the board for its own tiles, for both are `data-item`. It had two rows, its words stood at the top, and what a look draws outside it was cut (`ui/lib/instruments/thread.css`).
- Three new tests, each red with its fault planted: a day of the thread is one row of 44 px and a choice moves nothing, in each look; the dial and the number in a large tile, in each look; the serpent lies over no word of a field.
- Tests: the one of the slider in `board-tiles.spec.ts` and four planted faults (`i2` 9 and 14, `i4` 3 and 20) fit the new drawing, and each fault is found.

## 2026-12-24 — Step LOOK-fantasy: three directions for the look `fantasy` (no version)
- `docs/plans/look-fantasy/page.html`: one file, no request, for a phone. Three directions drawn in HTML and CSS: 1 worn iron, 2 leaded glass, 3 cut paper. Each has the eight parts, a handpan with one serpent of eight loops, number, queued switch, rows, touch pad, the moon and the arches, by day and by night, and all parts work by touch. Pedro picks one. Nothing in `ui/` is changed.
- The surfaces are worked out by scripts from height fields (`light.py`, `forged.py`, `window.py`, `paper.py`), 82 pictures in `img/`. `build.py` makes the page, `build.py --check` says if it is old.
- `check.mjs` measures the page: sizes of the controls, the contrast of each word on the pixels behind it, three surfaces in grey, each part by touch, no request, 360 to 1280 px.
- Fonts from files, all with the Open Font License: Grenze, Amarante, Alegreya.
- **Second round:** Pedro took 3, cut paper, "but less cartoonish". `docs/plans/look-fantasy/paper.html` has three grave versions of it: A ink and bone (blind embossing, a slit of light), B boards and vellum (narrow windows, a lamp behind the skin), C bark and moss (windows cut in steps). `grave.py` draws the surfaces, 97 pictures; `check.mjs paper` and `shots.mjs <folder> paper` are for this page. Fonts, same licence: EB Garamond, Ibarra Real Nova, Libre Caslon Text.

## 2026-12-24 — The browser tests on more machines (no version)
- `ci.yml`, job `board`: the tests of Chromium run in two parts and those of WebKit in four, each on a machine of its own. WebKit was stopped at its limit of 20 minutes with 480 tests, none of them red. No test is dropped: the parts together are all of them, and the time of a swap is still measured with no other test beside it.

## 2026-12-24 — Steps I7, DS-3, DS-5a and LIB-R together: what one had to know of the other (no version)
- The page of all guides (`docs/plans/ds-2/`) shows the five new parts in one order.
- `ui/docs/access.mjs`: a line for each of the five, with the tests that hold it. `ui/docs/data/browsers.json` is built again: the least versions stay, and a thing that a part works without is named.
- `ui/docs/check.py`: two braces in a line of JSX on the page how to install are no place that nobody filled.
- The test of the files of a part uses `take.py` as DS-5a made it, and compares scripts and styles.
- The switchboard has 13 instruments, and its tests count them. Sphere and thread stand last: they cost the most in a change of look, and beside radar, bloom and strip a change took 218 ms on GitHub, with a limit of 200. No limit is raised.
- The examples of bloom and strip start their voices when a finger or a key has let the page sound: before that a browser wrote a warning. The site gives a strip a low tile, and each code on a page a name of its own for a screen reader.

## 2026-12-24 — Step LIB-R: radar, bloom and strip, from rdr, in all 14 looks (no version)
- `ui/lib/instruments/{radar,bloom,strip}.js` and `.css`: the parts that rdr runs on, byte for byte from its `docs/plans/rdr-2/lib/` at `e4bb2af`, with contracts, guides and examples. They draw only when they are told to: `feed`, `wear`, `draw`.
- `loop(part, draw)` in `frames.js`: the frames for a page that has no clock. It sleeps out of view and at rest. An app that takes any instrument gets the new `frames.js` with its next `take.py`; nothing else in it changed.
- A drawing of each in all 14 looks, light and dark, on a canvas under the live elements. rdr is the drawing of its app: `docs/plans/lib-r/equal.mjs` finds no dot of the radar, the bloom or the strip more than 24 of 255 away. The model of each look: part 11 of `docs/plans/2026-12-23-components.md`. rstr deals its patterns from a seed, `data-seed` on the part gives another one.
- The switchboard has the three after the queued switch, with one music (`board_turns.js`, new). A site that copies the board needs `board.js`, `board_turns.js`, `board_instruments.js`, `board_compare.js`, `board_build.py`, `board.json` and `page.css` together.
- `strip.html` and `strip.json`: `data-el="entry"` on an item, so that a page can dress it, and `data-other` for a note of another kind.
- `docs/plans/ds-2/`: the three stand in `which.md`, on the page of all guides, and `prove.mjs` plays their first examples. The guides of step grid and meter send to radar and strip.
- `docs/plans/lib-r/`: `parts.html`, one music in 14 looks to play on a phone; `faults.mjs` plants 40 mistakes, and a test finds each; `rdr.patch`, what rdr changes to run on these files.

## 2026-12-24 — Step DS-5a: how somebody else installs the library (no version)
- `ui/take.py` brings the contract, the guide and `LICENSE` with each part. An app gets them at its next take: the locks of today stay right.
- `take.py <parts> --tag ui-v0.1.0 --into lib` works with no clone: one file, Python 3.9, the standard library, HTTPS, no redirect. It asks for `ui/files.json` of the tag, compares each file with its sha256, and writes all or nothing. There is no tag yet. `ui/files.py` writes and checks that list; how to make a version is at its top. `--from` takes a mirror.
- `--look <name>`: a look for the parts that were taken, in `lib/look/`: one style sheet, the dressed markup, the fonts with their licences. The CSS begins at a box with `data-cell`, so the rest of the page keeps its style. `--drop <part>` takes one away, and one more part comes beside those that are there, as an engine did.
- `ui/breaking.mjs`: the contracts beside those of an older commit, one line for each change with what an app must do. The CI prints its lines as notes on a pull request.
- `ui/docs/data/browsers.json` (the least version of each browser, from the data of MDN) and `access.json` (what a test holds for each part, and what none holds). `ui/docs/browsers.mjs` and `access.mjs` write them.
- `ui/docs/pages/install.md`: the page for a person outside. `docs/plans/ds-5a/install.html`: the same for a phone, with the two tables.

## 2026-12-24 — Step DS-3: the documentation site, built and not published (no version)
- `ui/docs/`: one page for each part, "Which part do I need?", the foundations, a search with no server, and the changes. Made from the contracts, the guides, the examples, the looks, the engines and this file: `python3 ui/docs/build.py`, half a second, no Node. A new part, look, engine or guide comes in with no change of code. A part with no guide says that it is in work.
- The part on a page is live in each look, by day and by night, with the board of the switchboard as it is. Each example runs alone in a page of its own beside its code, byte for byte, with the real `lib/` beside it. One button copies a whole page that works.
- For agents: `llms.txt`, a Markdown twin of each page, `parts.json`, `parts/<part>.json` and `SKILL.md`, from the same blocks as the pages.
- `ui/docs/check.py` reads a built site: links, places, twins, data, each line of each contract and guide. `ui/test_docs.py` plants 29 faults, and each is found. `ui/tests/lib-docs.spec.ts`: each part in each look, each example, no script, keys alone, four widths, axe, the weight.
- Each page says `noindex, nofollow` until the build gets `--found`, and at its foot "Version 0, in work" with the commit. All addresses are relative.
- `docs/plans/ds-3/README.md`: how the portfolio takes it by its pin. `docs/plans/ds-3/site.html`: pictures, for a phone.
- "Install" and "Make a look" have their place and say "in work" until `ui/docs/pages/install.md` and `make-a-look.md` are there.

## 2026-12-24 — Step I7: the data sphere and the timeline thread (no version)
- `ui/lib/instruments/sphere.js` and `thread.js`, with layout, contract and bare markup, drawn in all 14 looks, light and dark. How to use them: `ui/lib/README.md`. What the ball is in each look: part 10 of `docs/plans/2026-12-23-components.md`.
- The guides of the two, with examples that start themselves when they are copied. The cases that they name: `docs/plans/i7/cases.md`. Both are in `docs/plans/ds-2/which.md` and on the page of all guides.
- On the switchboard: two more instruments, with the data of a garden (`ui/gallery/board_data.js`). A site that copies the board needs `board_data.js`, `board_build.py`, `board_instruments.js`, `board_compare.js` and `board.json` together.
- `docs/plans/i7/world.html`: the page for the phone. `docs/plans/i7/faults.mjs`: planted faults, each found.

## 2026-12-24 — Step I10: glossary, picture dictionary, film in its place, language switch (no version)
- Four parts from the handbook of karate, `ui/lib/instruments/{glossary,picture-dictionary,film,language}.js`, with layout, contract, bare markup, guide and examples, drawn in all 14 looks, light and dark: one file for each look, `<look>/instruments/book.css`. How to use them: `ui/lib/README.md`, "The parts of a book". What is decided: the last part of `docs/plans/2026-12-23-components.md`.
- `finder.js` and `finder.css`: what the glossary and the picture dictionary share. `ui/take.py` brings the parts that a part imports (the change is the one of the branch of I9).
- On the switchboard: four more tiles. A site that copies the board needs `board_book.js`, `board_build.py`, `board_instruments.js` and `board.json` together. A drawing can have an `@font-face` of its own in `book.css`.
- `docs/plans/i10/book.html`: the page for the phone. `docs/plans/i10/cases.md`: what the handbook does today, measured. `docs/plans/i10/faults.mjs`: 75 planted faults, each found by a test.
- `docs/plans/ds-2/`: four needs and one pair more in `which.md`, and four hands in `prove.mjs`. The hand of the meter waits for the peak: before, it read it one time and too early, and failed 3 times of 8.
- `ui/gallery/board.js`: tiles with the same CSS share one style sheet.
- What an app does to take a part from this library in place of its own: `docs/NEXT.md`, "The handbook takes the four parts of a book".

## 2026-12-24 — Step DS-2: a guide for each part (no version)
- 16 more guides: each of the 18 contracts has one. The list of known gaps is empty and stays empty, so rule 7 of `ui/guide-check.mjs` (another guide names the part) is a fault now. A guide with no contract is no longer counted by rule 7 too.
- 35 new example files beside the guides. The first one of each works when it is copied, and that of an instrument sounds.
- `docs/plans/ds-2/which.md`: "which part do I need?", 17 pairs that look alike, and what the library does not have.
- `docs/plans/ds-2/guides.html`: all guides beside their live first example in two looks. `docs/plans/ds-2/prove.mjs`: what the examples do, that a pair stands in both guides, and the page at 360 px.
- `ui/guide.md`: when a part is `stable`, and one `mount()` for a page with two parts.

## 2026-12-24 — Step DS-0: the showcase, reviewed (no version)
- `docs/plans/ds-0/review.html`: ten findings with pictures, the matrix of 20 parts in 14 looks with two marks in each cell, a card for each look, the missing parts, the rulings, and nine rows that are proposed. One file, dark, no request. No part, no look and no test is changed.
- `docs/plans/ds-0/measure.csv`: for 518 controls the box of the target, of the ink, and the share of the tile. `shots.mjs` beside it makes the pictures and the numbers again, to compare after a repair.

## 2026-12-24 — v0.29.0 (Step GUARD-2: the guard finds an edited file from the toolkit)
**A file that the guard locks: each repo with the guard is behind after this.** The paste in `guard/README.md`, "Who updates the guard in a repo". No check is dropped.
- `guard.py`, step `files`: each file that `ui/take.py` brought is the one of the `lock.json` beside it. Red: edited, missing, a broken lock, a path that leaves its folder. Not a fault: no lock, a `lock.json` of another tool, Windows line ends.
- The drafted patch had four gaps, repaired: a look has fonts, and the hash of the guard files stopped with a traceback on them; a broken lock was passed over, so it hid an edit; a file outside the folder was read; names in the folders of `paths.data` were shown.
- 11 tests with a planted fault for each case. The newest `main` of 12 public repos is green with it; it adds 0.01 seconds at most.
- `ci.yml`: `engines/` is in the list of the unit tests. Both patches of `docs/plans/en/` are in and gone.

## 2026-12-24 — Step EN4: haptics for a phone app, small calls and whole pixels in `stage`, an old WebView (no version)
- **`haptics-native.js`**: a plugin of the phone app vibrates, `buzz(pattern, gap?, plugin?)`. The app gives the plugin or its name. At most one call in 40 ms. With no bridge or no plugin it does what the web file does.
- **`stage`**: `poke()` says if it asked for a frame; `drop()` takes one back and ends the loop; `draw()` draws at once, before the browser shows a canvas that a new size has cleared; `asked` is true while a frame is on its way.
- **`pixelStage`**, a second function of `stage`: a small picture in whole steps of the true pixels of the screen, the rest at the sides, a place of the finger in its pixels, the safe edges. From rlx.
- **Chrome 80**: `stage` and `clock` had syntax of Chrome 85. `engines/README.md` promises ES2020 now, and `engines/check.mjs` holds it for each engine, for the syntax and for the library of the language.
- `docs/plans/en4/rlx.patch`: rlx on these versions, as a proof. How to use it: its first lines.
- **When an app takes the new version:** no call has changed, `interface` stays 1.
  - `take.py` brings one file more, `haptics-native.js`. An app that does not use it still has it in its folder. In esc, two tests of `test/engines.test.mjs` want each file of `engines/` on the page, and are red until they leave this one out. rdr needs nothing.
  - A fake of `requestAnimationFrame` in a test needs `cancelAnimationFrame` only when the app calls `drop()`.
  - rlx loses `shared/frames.js` and most of `createScreen`: the patch.

## 2026-12-24 — Step EN3: the storage engine of ram (no version)
- `engines/storage/`, from `docs/plans/ram-1/engines/storage/` of ram at `95a79eb`: `openDb(name, version, upgrade, idb?)` and `done(req)`. The module keeps its bytes.
- Interface file: `apps` names ram, groovebox and rstr, each with the place of its code today. It takes the place of an app that has no public code yet.
- The interface test has two cases more, from the tests of ram: a tab that lets go for a later version, and stores of key and value.
- The template offers it: `copier.yml` names `storage`, and an app that takes it keeps its level in the database. Its tests take 256 sets of engines.

## 2026-12-24 — Step TPL-2: the template makes a site of many pages, and an engine with no screen (no version)
- `copier.yml`: two more kinds, `site` and `engine`. How to start one: `template/README.md`, "A new site" and "A new engine".
- **A site:** Python 3.11+ and `markdown` 3.11.4, no framework. A module is a folder with `module.toml` and a `.md` or `.json` for each page: a new one needs no code. `catalog.toml` has the editions: builds with different modules from one tree. Each page is a file of its own and loads when a person opens it. An old address leads on (`was`). `tools/build.py` is the template's, `src/draw.py` (the HTML) is the product's. With no look: DM Sans from files; or one of the ten looks of `ui/fronts/`. The offline shell keeps the home, and each page that a person opened.
- The gate of a site names the file of a broken link, a missing picture, a request to another host, an address that is there two times and an edition that is wrong; then the rule pack on 8 pages at most, and in the full run on each page.
- **An engine:** a package, a command, an example that a test compares byte for byte, a release as a tag. No Node, no page, no Pages workflow.
- **The offline shell of a page and of an app is new** (`tools/sw.js`, and one line of `tools/build.mjs`). All apps of one GitHub Pages account share one place for stores, and an app deleted the store of the next one. Now the folder of the app is in the name, and it deletes only its own. With no network a folder without its slash opens, and an address that is not there gives the first page. The install takes fresh files. A choice: `"shell": "cache"` in `package.json` starts with no wait for the network. `template/shell.test.mjs` has two apps on one address.
- All other files of a page and an app are the same, byte for byte (`docs/plans/tpl-2/same.sh`). A repo that has the template: `copier update` changes only `.copier-answers.yml`.

## 2026-12-24 — Each version is tested one time (no version)
- `ci.yml`: a push starts the tests on `main` only, a pull request starts its own; before, each commit of a pull request ran two times. A newer commit stops the run of the older one. No test is out. A branch with no pull request has no run: open one, or run the tests on your machine.

## 2026-12-24 — Step DS-1: the guide of a part, its check, and the first two (no version)
- `<part>.guide.json` beside the contract says when to take a part, when to take another one, and what the app must bring. The form: `ui/guide.schema.json`. How to write one: `ui/guide.md`.
- `ui/guide-check.mjs`: seven rules, each with a planted fault; a message names the file, the key and the repair. `ui/guide-known.json` holds the 16 parts with no guide yet, and can only get shorter. Rule 5, each example mounts, is `ui/tests/lib-guides.spec.ts`.
- The guides of tabs and handpan. Their examples start themselves; the first one of the handpan makes a sound when it is copied.
- `docs/plans/ds-1/guides.html`: the two guides beside their live part in two looks. It is a test page, not the site.
- `ui/front-check.mjs` and `design/front.py` do not take a guide for a contract.
- `portfolio/notes.md`: the record of the library since 22 December. A step that changes `ui/` adds its block.

## 2026-12-24 — Step I6: the step grid and the queued switch (no version)
- `ui/lib/instruments/step-grid.js` and `queued-switch.js`, with layout, contract and bare markup, drawn in all 14 looks, light and dark. How to use them: `ui/lib/README.md`. The model of each look: part 9 of `docs/plans/2026-12-23-components.md`.
- On the switchboard: two more instruments, and a clock that goes for two bars after a hand was there. A site that copies the board needs `board.js`, `board_instruments.js`, `board_compare.js`, `board.json` and `page.css` together.
- `docs/plans/i6/steps.html`: the page to play on a phone. `docs/plans/i6/faults.mjs`: planted faults, each found.
- Six faults of the public page, repaired: the way back from `?part=…` stops at the tile of that part; the names on the handpan of esc by night have 4.5:1 (on its harmony pad too); the ring of the focus round the name of a tile is whole; the tiles of a look have the same corners (esc, and rstr); the small names of eightbit, wado and rdr have more contrast; esc has its colours in the first frame.

## 2026-12-24 — Step TPL-1: the template makes an app (no version)
- `copier.yml` asks for the kind: `page` (what the template gave before, and the default) or `app`. An app also says its engines (`engines/`) and its look (`ui/fronts/`, or none).
- An app: TypeScript 7.1.2 (types only), Vite 8.4.5, Vitest 5.1.2, no framework. `index.html`, `src/`, `public/`; all parts of `ui/lib/` and the chosen engines by `ui/take.py`, each with its lock; each engine in one working line of `src/main.ts`; the offline shell with the list of the built files; the page test at 360 px and on a desk, in both themes, with a reload with no network; a gate with type check, unit tests, build and page test.
- `template/tasks.py look <name>`: a look of `ui/fronts/` as the CSS of a page, with its fonts, licences, markup and a lock. The first page of an app stands in that drawing.
- A repo that has the template: `copier update` changes only `.copier-answers.yml` (`kind: page`). A page is the same, byte for byte.
- An update never writes in `src/`, `public/`, `tests/` or `index.html` of an app. How to start one: `template/README.md`, "A new app".

## 2026-12-24 — Step EN2: the six engines of esc (no version)
- `engines/{clock,sound-start,stage,haptics,pitch,wake-lock}/`, from `docs/plans/esc-1/engines/` of esc at `070c8f4`. `wake-lock` has a native file. Each module keeps its bytes.
- In each interface file the place in esc is now `engines/<name>.js`: the old places were of the code before the engines.
- `docs/plans/en2/rdr.test.mjs`: how rdr uses the six, with its own numbers. Run it with `node --test docs/plans/en2/rdr.test.mjs`.

## 2026-12-24 — Step S15: rcl, the tenth real look (no version)
- `ui/fronts/rcl/`: rcl, the app of the second brain. Flat dots, hairlines, thin Archivo beside Space Mono, one red point, and a sphere with a tilted ring. All 12 parts and all six instruments, light and dark. Which part comes from where, and each value that is not the one of the app: `docs/plans/s15/pairs.md`.
- `docs/plans/s15/rcl.py` writes its tokens and markup, `docs/plans/s15/build.py` writes `rcl.html`, the page with this look alone, to play on a phone.
- The switch bar holds ten apps. On a phone they fill two rows of five, so the mode switch stands at the end of the row of the playground systems (`--below` and `--few` in `dots()`). A site that has a `page.css` of its own needs the same rules.
- Tests: `ui/test_rcl.py` is new. The tests that said "13 looks" or "nine apps" say "all looks" and count the folders.

## 2026-12-24 — Step EN: a place for engines (no version)
- `engines/`: small modules that apps take by copy. `README.md` has the nine rules and how to add, take and change one. `check.mjs` holds them: the files, the interface file against the exports, no package, no colour, no font, no word for a person, no storage key of its own, a type for each argument. `each.mjs` runs one interface test against the web file and the native file, with a fake browser. `check.test.mjs` plants a fault for each rule.
- `engines/random/`, the first one: `rng(seed)`, `pick`, `shuffle`. `docs/plans/en/four-originals.mjs` runs the code of esc, groovebox, rstr and 4rk4d3 beside it: 12 seeds, 100,000 numbers each, all equal.
- `ui/take.py --engines <name> --into <app>/engines`: the same lock, in a folder of its own. The commands and locks of `lib/` work as before.
- For the gate of a plain app, off until it takes them (`gate/README.md`): a loose type check in one line with TypeScript 7.1.2 (`gate/adopt/tsconfig.check.json`), and `gate/adopt/taken.mjs`, which finds a file from the toolkit that was edited in the app.
- `ui/lib/core.js`: two places that the type check named, and that an app cannot repair in its copy. It does the same as before.
- New in `devDependencies`: `typescript` 7.1.2 and `acorn` 8.19.2, for the checks only.

## 2026-12-23 — Step I5: dial, number to drag, fader and meter in all 13 looks, on the switchboard (no version)
- **Two parts for four things.** `ui/lib/instruments/dial.js` is one value that a finger drags up and down, in three layouts (a dial, a number, a fader), as it works in groovebox; `meter.js` shows a level, holds its peak and costs no layout. New beside groovebox: a fine drag, two taps for the standard value, the wheel on the one with the focus, keys, typing, and the value beside a finger that covers it. Contracts: `dial.json`, `meter.json`.
- `<look>/instruments/{dial,number-drag,fader}.html` and one `dial.css` for all of them in each look, with no script. Each from the nearest thing that its app really draws (file and line: the first comment of the CSS, and part 8 of `docs/plans/2026-12-23-components.md`). The places, the sizes and the axis are of the part (`ui/lib/instruments/dial.css`), and equal in all looks.
- The switchboard has the three after the pads, in each look and mode, with "in all looks" for each. With the sound on, a dial says its value in a short tone. `board_build.py`: an instrument can be a layout of another part and share its CSS, and a part in a part brings its files.
- `docs/plans/i5/`: `dials.html`, one small mixer in 13 looks that changes a sound; `build.py`, `shots.mjs`, ten pictures; `faults.mjs` plants 36 mistakes, and a test finds each (`faults.txt`).
- Tests: `lib-dial.spec.ts` and `test_dials.py` are new; `board-instruments.spec.ts` plays the three too.

## 2026-12-23 — Step I4: both pads in all 13 looks, on the switchboard (no version)
- **One instrument in 13 materials**, as the handpan. `<look>/instruments/{touch-pad,harmony-pad}.{html,css,js}` in esc, wado, academy, rstr, rlx, portfolio, minimal, fantasy and eightbit, each from the nearest thing that its app really draws (file and line: the first comment of the CSS, and part 7 of `docs/plans/2026-12-23-components.md`). The ram harmony pad is drawn again: one slot of the day with boxes to tick. A finger is a line round the thumb, and nothing moves by itself.
- The switchboard has both after the handpan, in each look and mode, with "in all looks" for each. Each instrument has a shadow root of its own. The sound stays off until a person turns it on; a pad has a voice for each finger (`glide()` in `board_sound.js`).
- A change of look keeps its limit with three instruments in view: a pad asks where its lanes are only when they are other ones, and a drawing reads all sizes before it writes.
- `ui/lib/instruments/frames.js`: the one loop of frames and the question of less motion, for the handpan and the pads. `ui/take.py` brings it with each instrument.
- Three faults that the review of the site found. eightbit: the gull was cut in a low tile and stood at the wrong end. fantasy: the carving of the slider covered its number in a low tile. The page changed a second after its load: the copy on which the board draws the other looks was seen with 1 % of light, and the number field of esc was painted again in part.
- `docs/plans/i4/`: `pads.html`, all 26 to play with a sound; `build.py`, `shots.mjs`, the pictures; `faults.mjs` plants 20 mistakes, and a test finds each (`faults.txt`).
- Tests: the page of all looks takes the place of the page of four in `lib-pads.spec.ts`; `board-instruments.spec.ts` plays the pads too; `board-tiles.spec.ts` is new. A picture after a touch may differ in 4 pixels from the one before it: a browser paints a part of a gradient again with another step.

## 2026-12-23 — v0.28.1 (Step S17: a slow download does not hold the gate)
**A file that the guard locks: each repo with the guard is behind after this.**
- `guard.py`: the Ubuntu packages of the browser are downloaded first, with a time limit (30, 45, 90 s); a download that is stopped goes on from another server. Read in rstr, two runs of every test: one machine of eight got 57 kB a second and took 387 s for 22 MB, the others 1 to 10 s, and the check waits for the slowest machine. Only a download is stopped, never an install, and when no try works the install runs as before.
- `.github/workflows/ci.yml`: the toolkit's own jobs download the same way (`guard/fetch_browser.py`). One of them was stopped at its limit today: 12 minutes for 140 MB.

## 2026-12-23 — Step I2: the handpan in all 13 looks, on the switchboard (no version)
- **One instrument in 13 materials.** Pedro: the UX is the same always, the UI adapts. The layout is a file of the part, `ui/lib/instruments/handpan.css`: the round pan of esc, the low note in the middle and eight fields in a ring. No field moves, grows or shrinks, in no look. A look decides material, colour, line, type, light and how a hit shows. The rule is in part 4 of `docs/plans/2026-12-23-components.md`, and three tests hold it: the same places to 2 %, no box that changes, and how much of the picture a hit changes.
- `<look>/instruments/handpan.{html,css,js}` in all 13 looks, each from the nearest thing that its app really draws (file and line: first comment of the CSS): academy a tortoise shell of contour lines, portfolio a map with nine peaks, ram discs with a box to tick, rdr a small radar at each place, rlx balls on a table, wado the diagram of a kata, fantasy a carved wreath with flames, scifi discs of glass on a ring, eightbit a house with round windows. esc, grv, rstr and minimal are drawn again: the rings of rstr filled the screen, and the pieces of minimal had no place that one could know.
- The switchboard has the instruments as a group after the twelve parts, in each look and mode, and "Handpan in all looks". Sound is off until a person turns it on, one switch for the page. Out of sight the group costs a change of look nothing. New: `board_instruments.js`, `board_sound.js`; `"instruments"` in `board.json`; `instruments()` for a site with a frame of its own.
- `ui/take.py` takes an instrument: `instruments/<part>.js`, its layout `<part>.css` and `instruments/instruments.css`, in the same lock.
- `docs/plans/i2/`: `handpans.html`, all 13 on one page, to play; `build.py`, `forms.py`, `shots.mjs`; `eight-notes-five-fingers.jpg`, the test of the quiet hit; `faults.mjs` plants 23 mistakes, and a test finds each (`faults.txt`).
- Tests: the page of all looks takes the place of the page of four in `lib-handpan.spec.ts`, with 48 px where it had 32; `board-instruments.spec.ts` is new; `swap.spec.ts` measures a change of look with the instrument in view. Three old tests look for a note of the toast in `#grid` now, because a field of the handpan has a note too. The axe test of the board waits until the instrument is dressed.

## 2026-12-23 — Step I3: a touch pad and a harmony pad in four looks (no version)
- `ui/lib/instruments/touch-pad.js`: one finger or several drag for two values. The fingers and the nearest note come from rdr (95e9adf), the value that stays, the lanes and the finger that keeps its height at a new chord from groovebox (807c215). Both axes are named native ranges: arrow keys move both, and the focus goes to the axis that moves. It sends `partchange` for each move in the task of the input. Names, limits, steps, lanes, the number of fingers and what a release does (stay, go home, nothing left) are data: where rdr and groovebox differ, the app sets it, not the look.
- The harmony pad is the same part with lanes, not a second one: `ui/lib/instruments/harmony-pad.html` is its markup, and nothing of groovebox's pad was lost. Its Colour stops, follow chips and Latch are other parts.
- The UX is the same in each look, the UI adapts (Pedro): the layout is in `ui/lib/instruments/touch-pad.css`, one for all looks. No target moves or changes its size, and the show of a finger is quiet; tests hold both.
- Four looks of each, `<look>/instruments/{touch-pad,harmony-pad}.{html,css,js}`: rdr, the plate and the bloom of the app; grv as in the app; ram, the board of a day and the groups of Parked; scifi, a net of light and a harp. The switchboard does not show them, and no file of it changed.
- `docs/plans/i3/`: `pads.html`, one page to play all eight with a small sound; `build.py` writes it, `shots.mjs` the pictures beside the apps. `faults.mjs` plants 38 mistakes in the library, and `ui/tests/lib-pads.spec.ts` finds each (`faults.txt`).

## 2026-12-23 — v0.28.0 (Step S17: the check `gate` on several machines)
**Files that the guard locks: each repo with the guard is behind after this.** One command for all: `sh guard/update-all.sh <repo> ...` (`guard/README.md`). No check is dropped and no limit is higher.
- `gate.yml`: three jobs. `plan` asks which steps the change needs; `part` runs them on up to 10 machines at the same time, when that takes more than 2 minutes off; `gate`, the required check, does the guard's own checks as before and gives the verdict. A step that failed, was cancelled, was skipped, timed out or never started makes it red. A short change runs its tests in `gate`, as before.
- `gate.py`: `split`, and `run --only <step> --report <file>`. In `.agent/gate.toml`: `[split] on`, `[split.seconds]`, `unit.shards`, `unit.shard`, `unit.list`. Without them: on for a public repo, off for a private one.
- `guard.py`: `split`, `cell`, and the verdict. The time that is reported is what a person waits, with the time of all machines beside it, and the slowest step of any machine is named.
- Repaired: a `.gate/ledger.json` in a commit could call a step green on GitHub. No ledger is read there now. A test no longer gets `GITHUB_ENV`, `GITHUB_PATH`, `GITHUB_OUTPUT` and `GITHUB_STATE`.
- `drift/`: the time of `gate` is the wait, with the machine minutes beside it.
- `guard/selftest.py` and `.github/workflows/gate-selftest.yml`: the real `gate.yml` in a made-up repo, on GitHub.

## 2026-12-23 — Step I1: the first instrument, a handpan in four looks (no version)
- `ui/lib/instruments/handpan.js`: the behaviour of esc's pan (esc at 93614ef): one finger, many fingers, a slide from field to field, keys, the click of a screen reader. It sends `partchange` with the field, the strength and the place in the task of the input; the app makes the sound. The number of fields, their names and their places are data. `play()` draws a note of the app itself, `wear()` puts the drawing of a look on. No sound and no colour is in it.
- Four looks, `<look>/instruments/handpan.{html,css,js}`: esc as it is in the app; grv, eight pads round a dial under a window; rstr, a poster on a canvas; minimal, blocks that are struck. The switchboard does not show it yet: its files are where the board does not look, and no file of the board changed.
- `docs/plans/2026-12-23-components.md`: every component of the apps that the library does not have, who else could use it, the order to build them in batches, and one contract for all. The rule of entry, there and in `ui/lib/README.md`: for an instrument one app is enough, and it worked there first.
- `docs/plans/i1/`: `handpan.html`, one page with the four, to play; `build.py` writes it, `shots.mjs` the pictures beside the apps. `faults.mjs` plants 20 mistakes in the library, and `ui/tests/lib-handpan.spec.ts` finds each (`faults.txt`).

## 2026-12-23 — The drift page names a repo behind the template only when an update would bring it something (no version)
- `drift/drift.py`: the template check compares `copier.yml`, `template/files/` and `template/tasks.py`. Before, a change of `template/adopt.py`, its README or its tests marked every repo, and none of them ever reaches a repo.
- `template/tasks.py`: the changelog line of an update stands last under `[Unreleased]`. Before, it came first with a heading of its own, and the repo's own lines stood under that heading. An update that brings only a new commit number writes no line.

## 2026-12-23 — Step G11: library repairs, after the first real app (no version)
esc runs on `ui/lib/` and found what it lacks. Each repair has a test that was red before (`ui/tests/lib-apps.spec.ts`, `ui/test_take.py`).
- `sheet.js`: an empty listener for clicks on the dialog itself. iOS sends no click there when only the document listens, so a tap on the scrim did nothing. The contract says what `showModal()` does to the focus and to the scroll place, and what `closedby` does to the back button of Android. An opener that comes later gets its `aria-haspopup` also when it stands in no part.
- `slider.js`: the words of `<output for="id">` anywhere in the page go into `aria-valuetext`, also when the app writes them later or draws them again. An output with more than one id in `for` is the word of none.
- `core.js`: after a change it looks at the parts round it and no longer at each part in the outermost one. A slow drag in a sheet with 12 parts, the CPU six times slower: 780 looks at a row before, 0 now; 2.57 ms of script a step before, 1.94 now (`docs/plans/g11/cost.mjs`, `cost.txt`). One thing is different: a panel of tabs in a sheet that the app itself shows with `hidden` stays as the app wrote it, as it always did outside a sheet.
- `disclosure.js`: a listener of `partchange` can set `e.detail.until` to a promise. The library takes `open` away when it ends; a tap before that opens it again.
- `ui/take.py`: an app takes the library files of one commit with a lock (repo, commit, sha256 of each file). `--check` names a file that was edited by hand and needs no clone. For esc's commit it writes the same bytes as esc's own tool.
- `ui/lib/README.md`: "Move an app to the library".
- `ui/tests/board-eightbit.spec.ts` was red by chance in WebKit, on `main` too: one frame after a change of look the board writes its list of sheets again, and the sheet of the test was lost when that frame came late. The test waits for that frame now. With each frame 300 ms late in Chromium: 6 of 6 red before, 6 of 6 green now. No check of it changed.

## 2026-12-23 — Step S16b: fantasy and eightbit, drawn again (no version)
- `ui/concepts/fantasy/`: the dragon with a face is gone. The look is a tide lamp, cut from one block of alabaster: by day the sun falls on the carving, by night the moon does, and what is chosen has the flame behind it. All that is carved is one strand, and it counts: one, two or three eyes for low, mid and high; 4 bows for a day, 7 for a week, 12 for a year; 31 crossings round the day of a month. What a hand moves is brass. The carvings are height fields with one light on them (`docs/plans/s16/fantasy_carve.py`), kept as WebP in the CSS. The face is Marcellus (OFL).
- `ui/concepts/eightbit/`: one narrow house, for a machine with limits. Six colours of its own, four in a tile; one dot of 2 px, letters too; a person, a door and a window fill the same slot, 8 dots by 20, with a stepped arch, and each control has that arch; twelve pictures a second. The porter lights the windows and climbs the stairs, a shutter goes up and one sees who is there, the cat goes down one chimney and comes up in another. A new face, Slot, is as tall and thin as the windows. By night the three walls keep their colour, the paper goes dark and more windows are lit.
- `ui/test_eightbit.py` and `ui/tests/board-eightbit.spec.ts` hold the limits: the files (colours, sizes, times), and each pixel of the 12 tiles in both modes at three sizes. The second found that the first drawing had centred words and thirds of a tile on half dots.
- `docs/plans/s16/`: the scripts, the pictures, `fantasy-eightbit.html` with only these two looks, and `generic.py`, which draws the general 8-bit pictures of the line-up. The first scripts of the two looks in `docs/plans/s14/` are gone; `letters.py` there still draws the two small faces.

## 2026-12-23 — Step S7c: grv reads the app's own token file (no version)
- `ui/fronts/grv/`: the source is `design/tokens.json` of groovebox at `bdc7257`, where look 6 is the app. The look uses the app's names (`--r`, `--gap`); `--hit` and `--shade` come from the app too. No value that the look uses changed.

## 2026-12-23 — Step S16a: scifi drawn again, minimal with an edge (no version)
- `ui/concepts/scifi/`: drawn from zero. A console of light in the air: panes stand round the person, instruments lie at more than one distance, one colour of light, and one signal colour for what is locked on or wrong. The rings of a switch come into one line and the key goes in; the pager is an orbit; the sheet is taken apart on its tile and opens from its corners. By day it is ink on frosted glass. No filter and no blur: 60 frames a second at 390 and 1440 px with no graphics card. The face is Encode Sans Semi Expanded (OFL).
- `ui/concepts/minimal/`: the still picture is as before, with one large thing: the name of the sheet stands as high as its tile. The moves are one family: a block strikes, what it strikes gives way by one unit of 6 px, and all is over in three beats of 80 ms. Type climbs in three steps. The red comes in at the left, pushes the word, and goes out at the right.
- `docs/plans/s16/`: the script that writes tokens and markup of scifi, the pictures, and a page with only these two looks. `docs/plans/s14/scifi.py` is gone.

## 2026-12-23 — After step S14c: playground systems (no version)
- `ui/tests/swap-judge.ts`: a swap over the limit is made again at once, five times. One stall of a shared machine is forgiven; a look that is slow is not, and more than 3 second looks in 91 swaps are red. The limit (200 ms) and the cap (1.5x) are as before.
- The page no longer says what is missing or new: "new for the gallery" and "light is new" are gone, and a group of the foundations with nothing in it is not shown (eight looks had a heading with nothing under it, or "None named"). `app.toml` keeps `new` for the checks. `captions()` takes the board alone.
- The page calls the looks that no app has "Playground systems": the group, each tile in the view of one part ("playground"), and the line under the grid ("A playground system: the same library, pushed further."). On a phone the group is "Playground", in a column of its own width; no letter is smaller and the bar is not higher. A screen reader hears the whole name.

## 2026-12-23 — Step S14c: the invented looks are on the page (no version)
- `ui/gallery/board_build.py` reads `ui/concepts/` too, as a second named group: `board.json` has the order in `concepts`, and a new folder appears with no change of the page. The page says that they are invented in three places: the name of the group ("Invented"), each tile in the view of one part ("invented"), and a line under the grid ("An invented look: no app has it.").
- The switch bar: one choice in two named groups. On a phone three rows of five cells hold nine apps, the mode, the word and four looks, with nothing out of sight; from 640 px each group is one row, from 1000 px all is one row. No name is smaller than 12.5 px. The hint of the key is beside the dots.
- `--files`: a concept costs the first paint one name, three dots and its link. Its styles, markup and faces come when its switch is touched.
- At 720 to 999 px the first row of tiles has a fixed height, so that the board stays on the first screen under the second row of switches.
- `ui/concepts/`: small repairs where a check of the page failed, no new drawing. A decoration that hung out of its tile or control ends at the edge now (all four); the mark of the focus is on the control (all four); eightbit "Long run" was cut at 360 px; an egg of fantasy was 41 px wide at 360 px; its note lay on "Open sheet" on a wide screen; the lids of scifi are 4 px lower in a low tile, so that three lines fit; the toast tile of minimal answers with a bar at its foot.
- CI: the looks and the concepts are compared with each other in one front check. The library and the switchboard are a job of their own, `board`, one for each browser. `ui/tests/nine.py` is gone: all places have a look.
- `ui/tests/swap-judge.ts`: the swap test measures the runner too, with a fixed work before and after the swaps, and divides by how much slower than normal it is: never under 1, and over 1.5 the run is red. The limit is 200 ms as before. The line has the raw and the corrected numbers of each look.
## 2026-12-22 — Step S11: a direction is a whole front folder (no version)
- `design/directions.py`: a direction is a front folder, drawn by hand (tokens, roles, components, markup, `app.toml`, fonts), and no longer a token file on the old component kit. It runs `ui/front-check.mjs` on the three (also beside the looks of `ui/fronts/`, so a direction is no copy of one of those), holds each colour to a token, refuses two looks with the same elements in 7 of 12 parts (a recoloured drawing), and draws the three beside each other on the switchboard's own parts: `overview.png`, two pictures for each look, and `live.html` with every part live. `--only A` checks one look while a session draws it.
- `design/words.mjs`: a word in a control has 6 px or more to each edge of it, from 320 to 1440 px (each px of a phone, then each 15 px), also when it is chosen, and in the open sheet and note.
- `design/new-system.py`: writes `design/tokens.json` and `roles.json`, and nothing else. A dark ground gives a light mode too; `[own]` names the colours of the look's own things.
- `design/lock.py`: writes the look to `front/` of the product, with `tokens.css` and `app.css` (the look for a page with no shadow root), and the pictures of all parts at three widths to `design/approved/`. `--force` keeps `DESIGN.md`, the two `screens` files and each file of a person.
- `design/check.py`: `lint` (files of the look, made files, copy of `ui/lib`, CSS and code of the app), `front` (in a browser), `screens` (the parts of `front/` as they are now against their pictures, and the screens of the app), `build`. `[design] kit` in a profile is now `lib`.
- `design/fixtures/tern/`: three hand-drawn looks: a split-flap board, a paper ticket, the instruments of a bridge.
- `design/README.md`: what a design session does, step by step, from the brief to the locked look.
- Gone from `design/`: the names of the old kit, `page.css`, `live.html`, the three screens of tern, the gallery of a token file. A product that locked a look with an older version has `design/layout.css`: draw its front folder first, then lock again.

## 2026-12-23 — Step S14b: scifi and eightbit, two invented looks (no version)
- `ui/concepts/{scifi,eightbit}/`: two looks that no app has, to show how far one library goes. All 12 parts, both modes. They are not on the page yet: a later step gives them their place.
- scifi: a porcelain wall and one black magnetic oil. The oil runs to the dish that is chosen, stands up in spikes under a press, and by night it gives the light. All oil is plain boxes in one colour: a filter in the tile melts them and lights them, so a body that moves pulls a neck behind it.
- eightbit: one apartment house in six colours, four in each tile, one size of dot. By night no drawing changes, only the registers of wall and line change places. The four faces are drawn dot by dot for it (`docs/plans/s14/letters.py`), 7 kB together.
- `docs/plans/s14/`: the scripts that write tokens, markup and faces, and the pictures.

## 2026-12-23 — Step S14a: two invented looks, minimal and fantasy (no version)
- `ui/concepts/`: looks that belong to no app, to show how far one library goes. Each is a whole front folder, all 12 parts in both modes. They are not on the page yet: a later step gives them their place.
- `ui/concepts/minimal/`: one typeface in two sizes on one grid. What counts is large, black is what acts first, a square is full or empty, and the only colour is the hand: nothing is red until one touches it.
- `ui/concepts/fantasy/`: one old dragon, too big for the page. An eye is the switch, the neck is the slider, a foot is the tabs, the jaws are the disclosure, a wing is the sheet. `docs/plans/s14/fantasy.py` draws its markup.
- CI: the front check runs on `ui/concepts/*` too, with no known faults. Pictures: `docs/plans/s14/`.

## 2026-12-22 — Step S7b: grv, the last look (no version)
- `ui/fronts/grv/`: the groovebox in look 6 of the app, all 12 parts in both modes. Three grounds: the body is empty, a key can be pressed, a window shows something. A key that is held has the hatched frame of "next bar", and its colour runs in from the left; a switch is a key that slides over its track; Play runs the head over the pattern and counts the beats; the slider is a dial with a fader. The dark mode is drawn for the gallery. The front check gives 0 faults.
- The tokens come from the app's `design/look6/tokens.json`; the face is the app's own file of DM Sans.
- `ui/tests/board-text.spec.ts`: in each look, mode and width, and in the view of one part, no word leaves its control, is cut, lies on another one, or comes nearer than 6 px to a side; with letters 15 % larger none leaves its control. Five words of rdr, rstr, rlx and ram were too near or could leave their control on a phone: padding, gap or size is repaired (`docs/plans/s7b/five-words-360.jpg`).
- `ui/tests/swap.spec.ts`: the digit with no look is 0: nine looks use 1 to 9.
- `ui/gallery/board.js`: a swap is quicker. After the frame that shows the look, one read of a colour made the browser compute all styles again at once (10 to 40 ms at CPU 6x); it is read before the sheets change.
- `ui/tests/swap-layout.spec.ts`: axe waits until the open sheet is at rest. `ui/tests/board.spec.ts`: 55.0 kB is 55 in `records.json`.
- `docs/plans/s7b/`: the script that draws the markup, each part beside the app, and the board with all nine looks.

## 2026-12-22 — Step S8: academy and rlx (no version)
- `ui/fronts/{academy,rlx}/`: two new looks, all 12 parts in both modes. academy is the course site: figures (a decision tree, a range, a heat matrix, a flow) and objects as reliefs, whose lines go out from the core when a hand comes. rlx is the pixel arcade: the paddle, the bricks, the balls, the tide, the boat; what moves goes in steps. Both take their two modes from the token file of the app and pass the front check with 0 faults.
- `docs/plans/s8/`: the two scripts that draw the markup, and each part beside the app.
- esc and ram: the tile answers when its note opens. The rule never matched on the board. A test asks each look for it.
- `ui/lib/README.md`: what the drawing of the last looks taught.

## 2026-12-22 — Step S9: the switchboard page (no version)
- `ui/gallery/board.js`: a look that is not in the page comes when its switch gets a pointer, the focus or a tap. One hook for the host page: `globalThis.switchboard` (`load`, `shown`, `failed`). One that does not come is said in words, and the old look stays.
- `ui/gallery/board_build.py --files`: the parts as files, and small pages round them that need no script. A site with a frame of its own calls `read`, `write_files`, `grid`, `switches`, `dots`, `data`. The grid is dressed without a browser (`board_still.py`).
- Room for nine looks: two rows with the mode switch on a phone, one row that stays in view from 720 px. `ui/gallery/board.json` has the order.
- One part in all looks (`board_compare.js`): a tap on the name of a part, or `?part=`. Live copies, one mode for all.
- Under the grid: the foundations of the look as data (`board_foundations.py`) in a plain form, and the records (`records.json`: file sizes and the last swap test).
- `ui/tests/board.spec.ts`, `ui/test_board.py`: the six rules of the page, loading, records, foundations, the view of a part. In `swap-layout.spec.ts` the end of the board is measured, not the end of the page: the foundations come after it.
- `ui/fronts/rdr/`: one rule for a disclosure tile of 340 to 440 px, a width that the board did not have before.
- `ui/gallery/frame.css`: forced colours and a printer do not change the looks; the name of a part has 8 px more to tap, and no tile changes its size.
- `ui/lib/README.md`: any number of looks, both modes from the app, an app with no token file, and how a site takes the page.

## 2026-12-22 — Steps S7 and S8b: portfolio and wado (no version)
- `ui/fronts/portfolio/`: the look of the site itself: bands with a rule of 3 px, condensed capitals, mono plates, one orange, and land drawn by the site's own `tools/topo.py`. The slider is a section over the land, the sheet unrolls from the top edge to edge.
- `ui/fronts/wado/`: the Wado-Ryu handbook: belts of the grades (the slider goes from white to black), kanji of its terms, the feet of the stances as a pager, the way of a kata on the card, a drawer from the left, a toast from the top.
- Both: all 12 parts in both modes, 0 faults in the front check, no line in the list of known faults, token CSS committed.
- `ui/gallery/front_tokens.py`: an app that has both modes gives both (`"other": {"$set": "light"}`).
- `ui/front-check.mjs`: the backdrop of a sheet at a side (a drawer) is seen: the check looked over and under the sheet only. A face with a narrow width (`font-stretch`) is measured with that width, not as the normal one.
- `ui/gallery/page.css`: a long name in the switches; from five looks on, two rows on a phone.

## 2026-12-22 — Step S6: rdr and rstr (no version)
- `ui/fronts/{rdr,rstr}/`: two new looks, all 12 parts in both modes, drawn beside the running apps at 390 px. rdr is a scope: rings, voices that glide, a line that sounds, small words. rstr is plates with no hue, and all colour is in posters. Both pass the front check with 0 faults and no line in a list.
- `ui/gallery/front_tokens.py`: an app that has no token file. `app.tokens.json` is what `tokens/extract.py` makes of its CSS, each literal is in `gallery.json` with the file that holds it, and `--app` says when it is no longer there.
- `ui/gallery/board.js`: one copy out of sight for all looks, not one for each.
- `ui/gallery/page.css`: room for four switches on a phone and at 768 px.
- `ui/tests/looks.ts`: the board tests take the looks from the folders. The swap test goes to each look seven times, says the times per look, and measures after one round in the cold browser, whose times it logs.

## 2026-12-22 — After step S5: what a site needs of a look (no version)
- `ui/fronts/{esc,ram}/design/tokens.css`: the tokens printed as custom properties and committed, so that a site takes them with no Node. `front_tokens.py` writes it, and the board does not build when it is not what `tokens.json` gives.
- `app.toml` of both looks: `case`, the id of the case study.
- esc: a field with an error keeps its colour under the pointer.

## 2026-12-22 — Step S5: esc and ram drawn from the apps (no version)
- `ui/fronts/{esc,ram}/`: all 12 parts in both modes, drawn beside the running apps at 390 px. What an app does not have takes the shape of its nearest relative: the switch of ram is the tick box of its focus view, its slider is a tile that fills with ink; the pager of esc is its breath ring, its rows are the bands of Slide, its toast button is the middle of the pan. The tabs of esc are its mode bar, so they are not marked as new any more.
- Each tile is filled from 320 to 1920 px: words take their size from the tile, a wide or a high tile shows more.
- `ui/gallery/front_tokens.py` (new): the tokens of a look are made from the token file of its app and a short list of what the gallery adds. The board does not build when they do not agree; `--app <name> <clone>` names each difference with the app as it is now.
- `ui/gallery/board.js`: the page draws the other looks one time out of sight, on a copy that nobody reaches. The first swap in WebKit waited 230 to 490 ms for kinds of paint that the browser had not used yet. The swap test says the time of each swap. The `ui` job stops at six failures and at 20 minutes.
- `ui/lib/parts/tabs.html`: a view has a title and a line, as in both apps. No library code changed.
- Both looks pass the front check of step S2 with 0 faults, and `ui/front-known.json` is empty. One line is the same on purpose: the sheet of ram has no backdrop, as in the app.
- The test that a page rule does not reach the grid sets no padding on the page now: the words take their size from the tile, so a narrower board has smaller words.

## 2026-12-22 — Step S2: the front check (no version)
- `ui/front-check.mjs`: `node ui/front-check.mjs ui/fronts/<name>...` opens each part of a look in both modes and fails with look, part, state and reason. It judges pixels: states that are not drawn, contrast (also over a gradient or a picture), hit size, focus mark, a mode that is missing, motion with reduced motion, content that does not fit, and two looks that are too alike. From the files: missing markup, `:root` and `body`, `@import`, `k-` names, network, state writes in `front.js`. Two looks take about 20 s. How to read it: `ui/front-check.md`.
- `ui/tests/front-check.spec.ts`: a clean look passes, each rule has a planted fault, and eight cases that must not be an alarm.
- `ui/front-known.json`: the faults of esc and ram of today, so that CI can stop new ones. A repaired fault must leave the list. Step S5 empties it.

## 2026-12-22 — Steps S3 and S4: all 12 parts (no version)
- `ui/lib/`: choice, switch, tabs, disclosure, pager, field and toast; card and row as contract files with no code. Each part has its contract and its bare markup. `data-controlled`: the app draws the state, the library sends `partchange` and writes nothing.
- Repaired: a reset of a form in a shadow root did not reach a slider.
- The board shows 12 tiles from 320 to 1920 px, in one order; from 1000 px the slider, the tabs and the rows are wide and the sheet is tall. A look opens in the mode that its app has. Keys 1 to n change the look. The switches are the choice part.
- `ui/fronts/{esc,ram}/`: a first drawing of the nine new parts from the same tokens; step S5 draws them from the apps.
- CI: four jobs at the same time, and `check` is green when they are. The time of a swap is measured alone.

## 2026-12-22 — v0.27.0 (Step P12, the gaps that thirteen repos reported)
**Files that the guard locks: each repo with the guard is behind after this.** One command for all: `sh guard/update-all.sh <repo> ...` (`guard/README.md`).
- `guard/update-all.sh` (new): a branch, `install.py`, `verify.sh`, a pull request and the label `guard-change` in each repo; `--rules` after the merges, with a summary that says where `guard` was proved to start; `--dry-run`. `ruleset.sh --no-ruleset`: the policy, the label and secret scanning for a repo whose workflow pushes to `main`. It makes the tag of the toolkit's version when it is missing.
- `gate.yml`: `npm ci` also in the folders of `paths.npm`; Chromium also for a Playwright in `requirements.txt`.
- `verify.sh`: the last line names what did not run here. Tests that fail because a package is missing (their output names it): "packages missing: run ...", and it lets go; each other failure stays one, and on GitHub it stays a failure. The session start says it too.
- zizmor asks GitHub only in Actions, else `--offline`. `tools.sh` needs no Docker and has a default folder, `.git/guard/bin`.
- `gate.py`: `unit.map` without `unit.related` is refused; `unit.slow` and `quarantine.tests` work with `python3 -m unittest`, and are refused for `node --test` and pytest; `smoke.full_only`. A file name with a letter outside ASCII is matched (git gave it in quotes).
- `paths.data` in the profile: folders with private data. They are docs, and no tool names a file in them.
- `tools/tokens.mjs` (the locked copy), `.gitleaks.toml` and `.gitleaksignore` are not source for the docs check.
- The guard knows the first words of vitest, tsc, eslint, Playwright, pytest, copier and `node --test` on a clone with no packages; a program that `gate.py` cannot start is a failed step with its name, not a traceback.
- After the review: `smoke.full_only` with every part and no `unit.full` is refused; `.gitattributes` keeps LF in `*.sh`.
- `install.py`: `tools/tokens.mjs` only where the CSS is built from `design/tokens.json`.

Not locked:
- `template/adopt.py`: an app in `<folder>/android/app`; no second changelog entry; an old gate or board is known by its words; `git ls-remote --tags` for pins; `persist-credentials: false`; a warning when the whole folder is uploaded; Markdown is content only where a workflow deploys; folders that no program names are docs in a text repo; a table cell with several lines; scripts that name `BACKLOG.md`; no `ruleset.sh` for a private repo; line ends and last newline stay; an entry goes under `[Unreleased]` where there is one.
- `adopt.py --no-guard` writes no guard file; store text is found outside `store/` too (`kit/play/listing.md`).
- `drift/`: a `full-nightly.yml` that is not the toolkit's is named (the commit of the toolkit aside), or `[on_purpose]` `nightly` gives the reason. `[on_purpose]` `tokens`: the CSS is written by hand, so no `tools/tokens.mjs`.
- `template/tasks.py nightly`: works with no `package.json`, and pins the commit of this toolkit.
- `release/README.md`: a computed `versionCode` must read `VERSION_CODE`. `design/README.md`: no `style-dictionary`.

## 2026-12-22 — Step S1: the switchboard seed (no version)
- `ui/lib/`: the behaviour of button, sheet and slider with no look, one file per part, the contract of each part, and `lib.css` with three rules. `mount(root)` works on the document and on a shadow root and refuses a second mount.
- `ui/fronts/esc/`, `ui/fronts/ram/`: the looks of the two apps for these parts in light and dark. What an app does not have (light in esc; dark and the slider in ram) is marked on the page.
- `ui/gallery/board_build.py --one-file`: one page with the grid, a switch per look, the mode and the address. A swap keeps value, typed text, focus and an open sheet.
- CI runs the swap at CPU 6x, and the same tests in WebKit. The old kit is as it was.

## 2026-12-22 — Steps G9, G10, G11: the plan (no version, nothing built)
- `docs/plans/2026-12-22-ui-library.md`: one behaviour library with a front end per app, the switchboard on `/systems/`, and how each app moves. A trial swap of 12 parts took 20 ms on a slow phone profile.

## 2026-12-22 — v0.26.1 (Step P12, five gaps that rdr found on v0.26.0)
- `template/adopt.py`: a deploy workflow that it changed is then read whole by actionlint and zizmor. It now pins each action for which the toolkit's own workflows have a pin of the same major version, and names the rest with file and line, and each file with no `permissions:` at the top. `drift.py --fix` changes the same files: `template/README.md` says what follows.
- `release/release.yml`, `release.py open`: "no signed bundle: secrets missing:" with the names that are not there (names only). The four `ANDROID_*` names stay the only ones: a name from the profile would let a pull request choose which secret the signing job opens.
- `release.py open` refuses a `versionName` that is made from `GITHUB_RUN_NUMBER`, `VERSION_CODE` or the versionCode, with the file, the line and the line to write. Before: a release named "0.2.0+3000".
- `template/adopt.py`: an Android repo with its listing text in `store/` is told to move it to `fastlane/metadata/android/<locale>/`, with the three file names and their limits.
- `workflows/paths-ignore.md`, `drift/drift.py`, the template's `pages.yml`: `scripts/release/**` and `.github/workflows/release.yml` start no deploy.
- `guard/install.py` writes `.gitleaks.toml` when the repo has none: the default rules, and one exception, a sha256 in `.agent/guard.lock` under `generic-api-key`. Before, gitleaks took the hash of `tools/tokens.mjs` for a key and `verify.sh` failed right after an install. `--check` does not ask for the file.
- No file that the guard locks in a repo changed.

## 2026-12-22 — v0.26.0 (Step P10, one release path)
- `release/`: `release.py` (open a release pull request, notes for GitHub and Play, changelog conversion, listing limits), `release.yml` (the merge builds, tags and publishes; signed bundle only with the four secrets; Play upload off), `pwa.mjs` (installable and offline), `smoke.sh` (emulator start on release pull requests).
- `template/`: a product gets these files, `[release]` in its profile, the gate part `release`, the PWA check in `npm run page`, and for Android `fastlane/metadata/android/`. An old repo that adopts no longer gets a `capacitor.config.json`.
- `drift/`: release files that differ from `release/` are a difference; `[release].enabled = false` or `type = "data"` is on purpose.
- After review: `code_base` for a versionCode from the run number; a version must be above the one on `origin/main`; a second run after a failed pull request call makes only the pull request; notes keep wrapped `#` lines and code fences and drop comments; the smoke waits for the app's focus and `release: page ready`; the offline check compares the whole text and finds files that do not load.
- `release.yml`: the job `release-sign` alone has the upload key and runs no code of the repo; the notes are written without the token; fastlane is installed before the Play key.
- A repo with no `[release]` table, no version in `package.json` and no `android/` has no release. `adopt.py` then writes `[on_purpose]` `release` in the profile; `drift/` accepts it, and names release files of a release that is off.

## 2026-12-22 — v0.25.1 (Step P12, gap 12: the nightly run's toolkit checkout)
- `workflows/full-nightly.yml`: each job moves the toolkit checkout from `.toolkit` to `$RUNNER_TEMP/toolkit` before a check runs. In the workspace, a test runner of the repo collected the toolkit's own tests: groovebox's first nightly run was red at `.toolkit/tokens/build.test.mjs`, while its 93 own files passed. A test runs the step and finds no file of the toolkit in the workspace. On a scratch vitest repo: red before, 1 file and 1 test after.
- A repo that copied the workflow (groovebox, ram) takes the new copy; a product of the template gets it with `copier update`.

## 2026-12-22 — v0.25.0 (Step P12, the gaps of the pilot, and `adopt.py`)
v0.24.0 is step P10 (its pull request was open first).
The pilot of the shared pipeline (rdr) found eleven gaps. Each has a test that fails on v0.23.0.
- `template/adopt.py` (new): an old repo takes the pipeline with one command: the template with the targets that the repo shows, the guard, the board from `docs/BACKLOG.md` with no line lost, a first `gate.toml` where each file is in a list, the profile fields, the scripts, the deploy filter, a changelog entry, then `verify.sh`, `install.py --check` and the comparisons of `drift.py`. It ends with the list "decide by hand". Tried on scratch copies of ten repos (`docs/NEXT.md`).
- `copier.yml`: `/README.md`, `/media.toml` and `/capacitor.config.json` are named from the root, so an update brings `design/README.md` (1). An old repo gets no `capacitor.config.json`.
- `template/files/.agent/gate.toml`: `design/tokens.json` is in `gate.force`; `design/` is no longer docs as a whole folder (2).
- `template/tasks.py`: an update of an old repo writes its changelog line too; a changelog with no `[Unreleased]` gets a dated entry before its first one. `guard.py`: `.copier-answers.yml` is not source (3).
- `gate/gate.py`: a command with `&&`, `||`, `|`, `;`, `<` or `>` outside quotes is refused, with its key. Before, `a && b` ran `a` alone and passed (4).
- `guard/install.py`: a repo with `design/tokens.json` gets `tools/tokens.mjs` (`tokens/check.mjs`), locked and denied to edits; `drift/` compares it (5). `.agent/board.py` is copied also without `backlog/`: one run is enough (9).
- `workflows/paths-ignore.md`, `drift/drift.py`, the template's `pages.yml`: an update of the guard, of the template or of the board starts no deploy (`scripts/guard/**`, `gate.yml`, `guard.yml`, `.github/dependabot.yml`, `.copier-answers.yml`, `backlog/**`). `drift.py` asks for each line and `--fix` adds it (6).
- `lean/report.py` does not count the files of `.agent/guard.lock` (7).
- `board/board.py`: `waits_for: <repo>: <what>` for an item that waits for another repo; `next` and `claim` leave it out and say why (8).
- `guard/README.md`: when `npm test` is the right command (9). `template/README.md`: the adopt command with `targets` (10).
- `drift/drift.py`: a repo with the guard and no nightly run is named; `[on_purpose]` in the repo's own profile gives the reason (`nightly`, `deploy:<key>` only). The template's profile has the line until `tasks.py nightly` (11).
- **Each repo with the guard is behind after this** (`guard.py`, `gate.py`, `board.py`, one deny rule): `python3 <toolkit>/guard/install.py <repo>`.

## 2026-12-22 — v0.23.0 (Step G4, the check for committed token CSS)
- `tokens/check.mjs`: one file, Node alone, that a repo copies into `npm test`. It fails when the committed CSS is not what the token file gives, and when `$value` and its css spelling do not say the same colour, dimension, duration, font list, number, shadow or string. `--write` builds the CSS.
- `tokens/build.mjs` prints with the same code and no longer needs Style Dictionary (the peer dependency is gone). The output of 16 real token files is byte for byte the same. A set with no token prints nothing (it printed `undefined`).
- `tokens/capture.mjs`: computed styles, canvas pixels and pictures of a built app in the states that a small file of the app lists, and `--diff`, with `--mut` as the control.
- `tokens/README.md`: "Adopt step 2". `README.md`: pin by commit (there is no tag `v0.22.0`).

## 2026-12-22 — v0.22.0 (Step P2, the project template)
- `copier.yml`, `template/`: a new product from one command: installable first page on the component kit, profile, router text, board with the first four items, docs, the guard and gate through `guard/install.py`, deploy workflow with the filter, look start file, media file, marketing form, case folder, and for Android `npx cap add android` with empty listing files.
- `copier update` brings a change of the template into a product and keeps the product's own text. `adopt=true` lets an old repo take it without touching the app. Tried on a scratch copy of rdr: the built app is byte for byte the same.
- `drift/`: a repo whose template is older than the toolkit is named with its `copier update` command; the page says when the template's router text differs from the standard.
- `template/` has tests for copy, verify, update, conflict and adopt.
- After review: the template is taken with `--vcs-ref main` and a product pins that commit (no tag); an update writes the lock file after the product's lines are back and names conflicts; `drift/` compares `copier.yml` and `template/` by commit; a `title` question replaces `kind`; the offline shell moved to `tools/sw.js`; a product starts at the plan; the nightly run comes with slice 01; `npm run shot` draws the first page.

## 2026-12-22 — v0.21.1 (Step G3, type scale and long files)
- `tokens/showcase.py`: a size whose name says type (`text-`, `fs-`, `font-size-`, `heading`, `body`, `caption` and the like) is in the type scale, drawn at its size, largest first (from 11 to 96 px; a size outside that says where it is drawn). `wado-ryu`'s eight were "other sizes" and the page said it named none.
- A colour that a declared pair uses as its ground is "surface", not "not for text" (ram's slot colours).
- With declared pairs, the main colours are the ones the pairs name (up to eight). More than twelve checks: the count and the failures are open, the list is folded.
- Long values in "Other named values" wrap (one line held 162 characters); "€%&?!" stays together in the sample.

## 2026-12-22 — v0.21.0 (Step P7, drift and time)
- `drift/drift.py`: one page with a row per repo: green, or each difference from the standard on `main` with the command that repairs it, the worst first. Differences on purpose, repos that wait and repos out of scope are read from a config file. A repo that cannot be read is "not checked". It shows the last gate and full-run times. `--fix` repairs router text, `CLAUDE.md` and deploy filters. 16 tests.
- `guard/`: the job `gate` warns over 10 minutes, naming the slowest step and the `board.py add` command, and fails over 20. `gate.yml` and `design/design-baselines.yml` run on `ubuntu-26.04`. `guard` also starts on `edited` (a changed base branch), and an edit drops the label like a new commit. The README says who updates the guard in a repo with deny rules. A repo with the guard gets these by `guard/install.py`.
- `gate/gate.py`: a note when a file is only in `gate.shared`, so that nothing ran.
- `workflows/full-nightly.yml`: a run over `budget.full_minutes` goes into the issue, with the slowest step. `paths-ignore.md`: `design/**`.

## 2026-12-22 — v0.20.1 (Step G3, wording and line length)
- `tokens/showcase.css`: a paragraph is at most `43ch`, so a line holds at most 72 characters in DM Sans, Gentium Book Plus, Space Mono and the system font (before: 81 in the portfolio's run on GitHub, over the rule pack's 80). `tokens/showcase.test.mjs` measures it in Chromium with the fonts (`tokens/fixtures/fonts`, OFL).
- `tokens/showcase.py`, `showcase.css`: "1 more value applies" (it said "apply"), and no double space in a declared pair's line.

## 2026-12-22 — v0.20.0 (Step G7, a new design system from a short direction)
- `design/new-system.py <name>.toml`: from a few named colours, type roles and the shape (density, radius, line, shadow, card) to a token file for `directions.py`, the kit's gallery and three screens, each checked by the rule pack. No component is written by hand.
- `design/colour.py`: OKLCH in the standard library. Contrast 4.5 for text, 3 for the edges of controls. A worked-out colour moves by the smallest step; a named colour that fails stops the run with the nearest one that passes (`accept` takes it).
- Four examples in `design/fixtures/directions/` (instrument panel, editorial page, poster, calm app), run in CI.
- `design/rules.site.mjs` takes `DESIGN_ALLOW_EMPTY` (a mono body leaves the rule `measure` nothing to read); `design/shots.mjs` draws an overview with one column for each direction it got.

## 2026-12-22 — v0.19.1 (Step G3, the showcase for a reader)
- `tokens/showcase.py`: "Light" and "Dark" over the two columns; Type comes before Colour, with one sample (heading, text, button, chip) in the system's own colours and font when the file has a ground, a text, a font and a readable accent; only the surfaces and six main colours are open, the rest is folded; a colour that its name calls a surface or a line says so and not "not for text".

## 2026-12-22 — v0.19.0 (Step G3, showcase)
- `tokens/extract.py`: the set names say what the sets hold. A dark-first CSS (`:root` dark, light by a media query or `data-theme`) gave a set `light` with the dark values; now the base set is `dark`, the override `light`, and the file has `"base": "dark"`. Evidence: `color-scheme`, then a `prefers-color-scheme` or `data-theme` block of the page (not what `:not()` names), then the luminance of ground and text. With none, the base set is `base` and the report says why. A light-first file is written byte for byte as before. `build.mjs` and `contrast.py` read `base`.
- Files committed before: `--check` still passes (exit 0) and prints a `warning:` line on a dark-first one. Extracted again with `--force` they change set names (seen in `learning` and `groovebox`; the built CSS is the same). Read a re-extracted file only with the tools of this version or later.
- `tokens/showcase.py`, `showcase.html`, `showcase.css`: one page for a token file, with no script, painted with the file's own ground, text and font. No pair is guessed and nothing unmeasured is shown as measured.
- `design/check.py`: a token file whose base is not light is a finding, not a crash.
- 15 new tests (`tokens/`), 1 new build test, 1 new test in `design/`.

## 2026-12-22 — v0.18.0 (Step P9, directions, lock and drift checks)
- `design/directions.py`: three directions of a product (two proposals and the usual as control) on three screens with real content. A direction is a token file, an order of the content blocks and a few lines of layout with tokens only. The rule pack runs on all 18 pages; four pictures and one live page for a phone. A direction that fails is not shown, with the reason, exit 1.
- `design/lock.py`: writes the winner into a product: tokens, layout, fonts, a `DESIGN.md` skeleton with no value, the approved screens and their pictures.
- `design/check.py lint`: token file, contrast, stale CSS, kit copy, `stylelint-declaration-strict-value` 1.13.0 with core rules for what it lets through, and `literals.mjs` for a colour in a string of JS or TS, with an allow list that needs a reason.
- `design/check.py screens` and `design/screens.mjs`: `toHaveScreenshot` against `design/approved/`, in GitHub Actions only. `design-baselines.yml` makes new pictures.
- `design/capacitor-checklist.md`, against Capacitor 9.2.0 and the Android documents.
- `ui/check.mjs`: `COLOURS`, `HEX` and `COLOUR_FN` are now exported; nothing else changed. New exports `toolkit/design/screens` and `toolkit/design/stylelint`. New optional peers `stylelint` 18.2.0 and the plugin.
- Fixture `design/fixtures/tern/`: an invented ferry timetable. 25 Python and 6 Node tests.
- After the review: tags and attributes by an allow list, read by a parser (a style with no quotes or in capitals passed); `layout.css` cannot paint the page or add words; an unknown token name and `@import` fail; a colour word in `color-mix()` or `light-dark()` in code is found; `lock.py --force` keeps files that are not of the look, and changes nothing when a source is missing; a broken run does not block the next.

## 2026-12-22 — v0.17.0 (Step E1 gaps, forms that passed the fact gate)
- `narrative/extract.py` reads more forms. Numbers: `41k`, `2.5M`, `41 thousand`, `4173x`, `x4173`, each number of `1/4173` and `3-5 days`, `41st`, and words (`forty-one thousand`, `a dozen`, `ten weeks`). Quotes: single marks, guillemets, low marks, four or more words in italics, a quote around a code word. Names in inline code that holds words. Days: `May 3`, `3rd of May`.
- `narrative/factgate.py`: a quote over several lines of a paragraph; each line of a blockquote with no marks; `3 May` needs that day in a year that the text names. `case.toml` is read with `tomllib`: inline tables, arrays over lines, `'''` strings and quoted keys are checked, with their line.
- Changed: a TOML file that is not valid is an error (exit 2, `ValueError` from `check_texts`); before, the lines that no pattern matched were passed over. `41 million` no longer passes on `41`. `$41k` and `$41,000` are the same number.
- `narrative/ledger.py`: a ledger of an older version is read as it is, and its rows are not written again when their kind changes.
- Measured with the notes of nine portfolio cases as the ledger, and the toolkit's own records: 412 findings before, 418 now (20 new, 14 gone).
- 25 new tests. `narrative/README.md`, "The gate does not see": what still passes, each with a test.

## 2026-12-22 — v0.15.1 (Step P6, after the pilot in ram)
- Found in `ram`: `guard` ended in `startup_failure` on each pull request, with no check. GitHub blocks `pull_request_target` in public repos by default since 2 December 2026.
- `guard/ruleset.sh`: first a policy `allow-guard` for `guard.yml` only, then a test pull request that proves `guard` (closed again, branch deleted), and only then the ruleset. It stops with one plain line and sets no ruleset when `guard` is not green; it removes the policy when that stops another workflow. The dry run prints each call. Not run against GitHub.
- `workflows/full-nightly.yml`: actions pinned by commit, no checkout keeps the token, `issues: write` only for the job `report`; zizmor has no finding.
- `guard/files/.github/dependabot.yml`: no major versions. A repo that has the file keeps its own: copy it by hand.
- 6 new tests in `guard/` with a fake GitHub that keeps state, 2 in `workflows/`.

## 2026-12-22 — v0.15.0 (Step G6, component kit)
- `ui/kit.css`, `ui/kit.js`: ten components on native HTML with no look of their own: button, card, sheet, choice, tab bar, list row, disclosure, pager, slider, text field. No dependency, no build step. The kit adds roles, keys and state; it makes, moves and removes no node.
- `ui/contract.json`: 93 `--k-` token names, each with its kind, 14 semantic `--ks-` names, and `--k-accent` for one element. `ui/tokens/base.css` fills the 93 from the 14.
- Token files `rdr`, `ram` and `esc` from the CSS of the apps, a source line for each value, `@gap` lines for what tokens cannot reach; `plain`, an example with 14 values, light and dark.
- `ui/check.mjs`: fails on a missing or extra name, on a value of the wrong kind, on a literal in the kit, and on a copy that differs (`--copy`). `ui/check.test.mjs`: 165 tests.
- `ui/gallery/` (made by `build.py`): one page for each system and `compare.html`. 73 Playwright tests, 30 of them from the two reviews of this step, of keys, roles and states on a fixture page per component; the rule pack runs on every gallery page. CI runs all of them.
- Finding: the look of esc has text under the WCAG AA contrast; axe does not measure text on a gradient, so the rule pack does not fail on it.

## 2026-12-22 — v0.14.0 (Step P6, guard)
- `guard/`: the same rules for every repo. `files/` (workflows `gate.yml` and `guard.yml`, `dependabot.yml`, `scripts/guard/`), `settings.json` (hooks and deny rules, merged), `install.py` (`--list`, `--check`), `ruleset.sh` (dry run by default, `--apply` writes), `README.md`.
- `gate`: one job, no path filter; it decides inside whether tests and workflow tools run, and writes its seconds as a notice. `guard`: `pull_request_target`, no checkout; a change to the rules needs the label `guard-change`, which a new commit removes.
- A repo with no `gate.toml` runs `commands.check` of its profile; `gate` is never green without a note when no test runs.
- Pinned: gitleaks 8.30.1 (image digest), actionlint 1.7.12 (Go module), zizmor 1.33.1 (wheel hash).
- `gate/gate.py`: a changed file that no list of `gate.toml` names no longer plans "nothing"; it runs `unit.full` and the default parts (every part when there is no default), with a note, and its content is part of the ledger fingerprint. 3 tests.
- 40 tests, one planted case per failure. CI installs the three tools.
- Not done: the install in `ram`; `ruleset.sh` was not run against GitHub.

## 2026-12-22 — v0.13.0 (Step P5, fixes from the board review)
- Changed commands: `check` writes nothing (new `reset-claims`), and fails on more cases, among them a stale `docs/BACKLOG.md`; its exit codes are the same. `next` prints the six action lines; new `next --agent`. `done` refuses an inbox or blocked item and writes `closed`. `add` refuses size `L` and a closed state. `view` refuses a hand-written file (`--force`) and lists done newest first. `sweep` checks first, keeps one marked section per board in `WAITING.md`, replaces only the first `next.md` row of a board, and writes nothing with no board.
- An `inbox` item with `needs_pedro` is shown; no action line is dropped; a UTF-8 BOM, CRLF and a cp1252 console work.
- Second read: `sweep` refuses rather than drop text from `WAITING.md`; a label given twice fails `check`; a `First:` line at the top; `<` is escaped outside code.
- `board/test_board.py`: 51 tests.

## 2026-12-22 — v0.11.0 (Step C3 repair, contrast)
- `verify/rules/contrast.ts`: HTML text that axe leaves "incomplete" (a pseudo-element, a ground smaller than the line, lines over different elements) is now computed by the pack: the text colour over everything painted under points of the text, with alpha and opacity, against axe's own threshold (3:1 for large text, else 4.5:1). Before, such text was only listed and the run passed at any contrast.
- Still not measured, with the reason: an image, a gradient, a filter or a covering pseudo-element behind the text; a text shadow axe cannot read; text in a frame or shadow tree; SVG text.
- `verify-report.json`: `not_measured` is now a list of `{ page, detail, cases }` (it was a list of selectors without a page). The log has one line per page with the elements, the cases and the reasons.
- The summary line gives the count and the pages of what is not measured.
- A page test that does not finish (out of time, an error, never started) is counted and named: `verify: FAILED`, `ok: false` and `unfinished` in the report. Before, the line said `verify: ok` (the exit code was already 1), and a run where no test finished wrote no report.
- 8 new tests and 9 fixture pages.
- `workflows/full-nightly.yml`: `include-hidden-files: true` on the three ledger uploads; `actions/upload-artifact@v4` leaves out `.gate/` without it, so no ledger was uploaded. A test checks each upload. Repos that copied the template must copy the line too.

## 2026-12-22 — v0.10.0 (Step F3, motion)
- `media/motion.py`: records a canvas app that exposes `window.__capture = { duration, seek(t) }` with `?capture=1`. Seeks each frame at 30 fps, takes a screenshot of the canvas, pipes it to ffmpeg, writes an MP4 (H.264, faststart) and a WebM (VP9), both yuv420p and tagged BT.709. `[[clips]]` in `media.toml` sets `seconds`, `size` and `max_bytes`.
- It fails, and writes no file: over `max_bytes`; no `__capture`; a frame that is not the same when it is drawn again (clock, `Date`, order of the calls, random number); past `duration`; larger than `size`; an odd side.
- `media/icons.py` fixed: it gave `@capacitor/assets` an absolute `--assetPath`, which the generator joins to the project root; nothing was generated and the exit code was 0. The path is now relative, and a platform with no written file is exit 2. Proved with the real 4.0.0 on a copy of esc's `android/`: old code exit 0 and no icon, new code 12 icons.
- `hashes.py` covers `[out] clips`. A size with `to = []` is for clips only. `common.app_base` replaces the server code in `shots.py`.
- 13 new tests (32 in `media/`). CI installs ffmpeg.

## 2026-12-22 — v0.9.0 (Step P5, board)
- `board/board.py` (standard library): one file per item in `backlog/`; `next`, `claim`, `done`, `add`, `check`, `view`, `sweep`. Optional `due` field. `needs_pedro` requires full actions.
- `board/test_board.py` (23 tests, one with two real git clones); CI runs them. `board/README.md`.
- Not done: the `ram` pilot (the session could not attach that repo).

## 2026-12-22 — v0.8.0 (Step H1, lean report)
- `lean/report.py` (standard library, Python 3.11+): detects the stack and writes `docs/lean-report.md` in the measured repo: findings (what, where, lines, impact, risk, effort, priority), totals, likely false positives, proposed `[budget]`. It changes no code.
- Pinned: knip 6.53.0, jscpd 5.4.3, size-limit 14.3.0 (`npx`); ruff 0.17.6, vulture 2.16, deptry 0.25.1 (`pipx run`, or `uvx` without pipx). A tool that cannot run exits 2 and writes no report.
- `lean/test_report.py` (13 tests, real tools) on `lean/fixtures/ts` and `lean/fixtures/py`; `lean/README.md`.

## 2026-12-22 — v0.7.0 (Step G1, tokens)
- `tokens/extract.py` (standard library): CSS to a first `design/tokens.json` (sets per theme and block, everything `primitive`, pairs copied from `@pairs` comments) and `design/tokens-report.md` (defined values with proposed semantic names; hard-coded values with no token). `--check` validates tiers, themes, types, aliases and stored spellings.
- `tokens/contrast.py` (standard library): WCAG 2 ratio of each declared pair in light and dark; fails under 4.5.
- `tokens/build.mjs`: token file to CSS with Style Dictionary 5.8.1, chosen over Terrazzo 2.11.0 (equal output, less config, no workaround). Optional peer dependency. Trial in `tokens/trial/`.
- `tokens/test_tokens.py` (20 tests) and `tokens/build.test.mjs` (2 tests).

## 2026-12-21 — v0.6.0 (Step F1, media kit, stills)
- `media/` (Python 3.11+; Playwright `==1.66.1` is the only dependency, extra `media`): `common.py` (config, token flattening, static server, browser launch, freeze rules), `shots.py` (screens x sizes at device scale 2 into `portfolio/shots/` and `store/`; fixed viewport, fixed `Date` through `page.clock`, reduced motion, animations off, fonts and images awaited), `card.py` (HTML template + tokens to the share card 1200x630 and the Play feature graphic 1024x500, device scale 1 so the pixels are exact), `sheet.py` (contact sheet of a folder, with names and pixel sizes), `icons.py` (wrapper that runs the app's own drawing script, checks the 1,024 px source, then `@capacitor/assets@4.0.0 generate`; does not replace the drawing script), `hashes.py` (`write` and `check` of `media.lock`, SHA-256 per output, exit 1 on changed, missing or new).
- `media.toml` schema documented in `media/README.md`; a tiny fixture app, template, tokens and icon script in `media/fixtures/`.
- `media/test_media.py`: 19 tests with a real Chromium (sizes, destinations, clock freeze across wall-clock time, equal hashes on a second run, exact card pixels, sheet, lock changes, icons wrapper).
- CI installs `playwright==1.66.1` before the folder tests. Tag `v0.6.0`.

## 2026-12-21 — v0.5.0 (Step C1, verify rule pack)
- `verify/`: one Playwright Test package (TypeScript; `@playwright/test` 1.66.1 as a peer, `@axe-core/playwright` 4.14.1) with 17 rules in `verify/rules/`, each `check(page, opts)`: overflow, clipped, images, contrast (axe `color-contrast`, incomplete listed as not measured), diagram, motion, measure, small, shots, cover, words, collide, rhythm, targets, hosts, console, print.
- `verify/config.ts` (site config: base folder, pages, widths, themes, theme switch, thresholds, exemptions from `theme.css` comment lines `@scroll`, `@clamp`, `@min`, `@rhythm`, `@target`); `verify/run.ts` (serves the folder, one load per page and theme, resizes through the widths, reruns the layout rules with every `<details>` open); `verify/reporter.ts` (writes `verify-report.json`, fails a rule that examined nothing).
- `verify/fixtures/`: a clean page and one fault page per rule; `verify/tests/`: 20 tests (clean page has 0 findings, each fault page only its own rule, a whole run through `dist/`).
- `verify/dist/`: the sources with types stripped by `verify/build.mjs` (Node's `stripTypeScriptTypes`), because Node does not strip types inside `node_modules`. `package.json` exports `toolkit/verify`.
- CI: installs Chromium, checks `verify/dist` is current, runs the pack's tests. Tag `v0.5.0` (the brief named `v0.2.0`; `v0.2.0` to `v0.4.0` were taken by steps B1 and E1).

## 2026-12-21 — v0.4.0 (Step E1, narrative)
- `narrative/ledger.py` (standard library, Python 3.11+): `build --repo <path> --since <commit|none> --out portfolio/ledger.jsonl` reads `docs/CHANGELOG.md`, `docs/BACKLOG.md`, `portfolio/notes.md`, `docs/decisions/*.md` and `git log` after the mark, writing verbatim claim rows (`id`, `text`, `source`, `locator`, `commit`, `kind`, `label`) with idempotent append; `mark --repo <path>` writes `last_read` in `portfolio/case.toml`.
- `narrative/factgate.py` (standard library, Python 3.11+): `check --ledger <file> --text <file>...` verifies every number (with unit), date, proper name, quoted string and URL against the ledger or `portfolio/facts-allow.txt`, prints `PASS` or `<file>:<line>` failures (exit 1), and warns (without failing) on ledger-backed numbers dropped from a previous version of the text.
- `narrative/extract.py`: shared pure-stdlib extractors and verbatim sentence splitter.
- `narrative/test_narrative.py`: 13 unit tests covering ledger extraction, mark updates, added/rounded/moved numbers, allowlist names, unit mismatches, invented dates/quotes/URLs, dropped-number warnings, TOML checking, and CLI entrypoints.
- `narrative/README.md`, `package.json`, `pyproject.toml`, `README.md`, `docs/NEXT.md` updated for `v0.4.0`.

## 2026-12-21 — Step B2 (workflows)
- `workflows/paths-ignore.md`: deploy filter block for Pages, APK and AAB workflows, plus the rule and deployable-path lists for Markdown-content sites (`wado-ryu`, `bielsko26`, `learning`).
- `workflows/full-nightly.yml`: scheduled + `workflow_dispatch` workflow that plans from `.agent/gate.toml`, runs full typecheck/unit tests and a `fail-fast: false` matrix of smoke parts (`gate.py run --full --part <name>` at `GATE_TIER=full`), merges and uploads `.gate/ledger.json`, and opens or updates one GitHub issue named `"Full run failed"` on failure.
- `workflows/quarantine.md`: quarantine rule requiring a dated entry and two failing runs; skipped in the row gate, always run in the nightly.
- `workflows/README.md` updated and `workflows/test_workflows.py` added (5 tests).

## 2026-12-21 — v0.3.0 (Step B1, tier rule)
- `gate.py` runs every step with `GATE_TIER=small` in the row gate and `GATE_TIER=full` in the full run (unit tests too, not only smoke parts). Decision of Pedro, 2026-12-21: one rule for every repo; a loop over seeds or cases uses its small count at `small`; a share check runs only at `full`.
- New key `unit.slow`: test files not yet on `GATE_TIER`; left out of the row gate, kept in the full run.
- `gate/README.md` states the rule; `gate/adopt/rstr-measure.md` records the decision; 21 tests.

## 2026-12-21 — v0.2.0 (Step B1)
- `gate/gate.py` (standard library, Python 3.11+): `plan --base <ref>` prints the plan as JSON (changed files, typecheck, unit command, smoke parts, seed tier, or `nothing` for docs-only); `run --base <ref>` executes it and writes `.gate/ledger.json` (per step: fingerprint, result, seconds; a step green on its fingerprint is skipped); `run --full [--part <name>]` for the nightly run.
- Config per repo in `.agent/gate.toml`: docs globs, force globs, source and shared globs, `unit.map` for tests that read files by path, smoke part map with a default part, small seed tier, quarantine.
- `gate/test_gate.py`: 20 tests on fixture git repos (docs-only, one source file, a force file, quarantine, by-path map, uncommitted files, full run, ledger skip and rerun).
- `gate/adopt/rstr.gate.toml`, `gate/adopt/rstr.patch` (adds `RSTR_SMOKE_N` to rstr's smoke, the config and `.gate/` in `.gitignore`; not applied to rstr), `gate/adopt/rstr-measure.md` (the measured runs).
- `.gitignore` for `__pycache__/` and `.gate/`. Version 0.2.0: `v0.1.0` was already the A4 skeleton tag.

## 2026-12-21 — v0.1.0 (Step A4)
- Created initial public skeleton: `gate/`, `verify/`, `narrative/`, `media/`, `tokens/`, `lean/`, `workflows/` (5-line README each).
- Added `README.md`, `AGENTS.md`, `CLAUDE.md`, `LICENSE` (MIT), `docs/NEXT.md`.
- Added minimal `package.json` and `pyproject.toml` so pinned-tag installs resolve for both Node and Python.
- Added `.github/workflows/ci.yml` to validate packaging and run unit tests per folder.
