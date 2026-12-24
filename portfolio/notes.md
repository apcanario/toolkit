# Notes: one library, many looks

The record of the component library (`ui/`), for a later case study. Dated facts, one block for each step, in the order of the merges. Not published. A step that changes `ui/` adds its block in the same pull request. No story text here, and no quote that does not stand in this repo.

Each block: **Changed**, **Decision** (and what lost), **Numbers** (with the file or commit that proves them), **Went wrong**, **Picture**. A line that has nothing to say is left out. Without another name, a number is from `CHANGELOG.md`, the entry of the step.

## 2026-12-22

### G6: the first kit (merged e5a3675)
- **Changed:** ten components on native HTML, whose look came from names of tokens. Three apps and one plain example were token files.
- **Decision:** one structure, and a system changes only the values. The plan of G9 took this back on the same day.
- **Numbers:** 93 token names, 165 tests of the check, 73 in the browser.
- **Went wrong:** the look of esc has text under the contrast of WCAG AA, and axe did not see it: it does not measure text on a gradient.

### G9: the plan, one behaviour library and a look for each app (merged 8554ed2)
- **Changed:** nothing was built. `docs/plans/2026-12-22-ui-library.md`.
- **Decision:** the library knows what a part does and has no look; each app has a folder with its own look. Lost: an outside base (Zag.js: a second state, and its dialog alone is 21.7 kB against 4 kB for all of ours), and one iframe for each look (69 ms against 20 ms, and it loses the state).
- **Numbers:** a trial with 12 parts and two looks: 20 ms in the middle, 42 ms at worst of 21 changes, on a slow phone profile (the plan, "For Pedro", 2). 52 of 96 cells were in an app on that day (part 3).

### S1: the switchboard with two looks (merged 4d20f51)
- **Changed:** button, sheet and slider, drawn for esc and ram. One page, one switch for each look. A change of look keeps the value, the typed text, the focus and an open sheet.
- **Numbers:** the limit for a change of look is 200 ms, the CPU 6 times slower (`ui/tests/swap.spec.ts`).
- **Went wrong:** the first change of look in WebKit was slow. A measurement went in and out again (f970c4b, 5f4e44d).
- **Picture:** `docs/plans/s1/esc.jpg`, `docs/plans/s1/ram.jpg`

### S3 and S4: all 12 parts (merged 64a4c0b)
- **Changed:** the other nine parts, each with its contract. `data-controlled`: an app that draws the state itself gets only the event and the focus.
- **Went wrong:** a reset of a form in a shadow root did not reach a slider; repaired.
- **Picture:** `docs/plans/s3/ram-1440.jpg`

### S2: the front check (merged 7274395)
- **Changed:** a program opens each part of a look in both modes and says if the look is complete, correct and no copy of another one.
- **Decision:** it judges pixels, not only styles: contrast over a gradient counts too, which axe did not see in G6. More than 80 % of the styles of another look is a copy (`ui/front-check.md`, "alike").
- **Numbers:** two looks in about 20 s; one planted fault for each rule.

### S5: esc and ram drawn from the apps (merged cbdeb72)
- **Changed:** all 12 parts again, beside the running apps at 390 px. A part that an app does not have takes the shape of its nearest relative: the switch of ram is its tick box.
- **Decision:** the tokens come from the file of the app, and the page does not build when they do not agree. Lost: values copied by hand.
- **Numbers:** 0 faults in the front check; the list of known faults is empty since then.
- **Went wrong:** the first change of look in WebKit waited 230 to 490 ms. The page now draws the other looks one time out of sight.
- **Picture:** `docs/plans/s5/esc-app-gallery.jpg`, `docs/plans/s5/ram-app-gallery.jpg`

### S6: rdr and rstr (merged a8e08bf)
- **Changed:** two more looks. An app with no token file can be a source: its CSS is read, and each value names its file.
- **Went wrong:** the fourth change of look was slow in WebKit on a runner: 230 to 295 ms, one time in a cold browser. Nine variants showed no cause in a look (`docs/NEXT.md`, "Open from S6"). The test logs that round and does not judge it.
- **Picture:** `docs/plans/s6/rdr-app-gallery.jpg`

### S7 and S8b: portfolio and wado (merged 05ff653)
- **Changed:** the look of the site, with land that its own program draws, and the look of a karate handbook.
- **Went wrong:** the front check did not see the backdrop of a sheet that opens at a side; repaired.
- **Picture:** `docs/plans/s7/wado-app-gallery.jpg`

### S9: the page (merged 7bdaecc)
- **Changed:** a look loads when its switch is touched. One part can be seen in all looks. Under the grid stand the foundations of the look and the measured numbers.
- **Decision:** the page shows no number about itself that a file does not hold (`ui/gallery/records.json`).
- **Picture:** `docs/plans/s9/one-part-1440.jpg`

### S8: academy and rlx (merged 3094caa)
- **Changed:** the look of a course site and of a pixel arcade.
- **Went wrong:** the tile of esc and ram never answered to an open note: the rule matched nothing on the board. A test asks each look for it now.
- **Picture:** `docs/plans/s8/rlx-app-gallery.jpg`

## 2026-12-23

### S7b: grv, the ninth look (merged bf88576)
- **Changed:** the look of groovebox. A test measures the room of each word in all looks.
- **Numbers:** a word keeps 6 px to each side; with letters 15 % larger none leaves its control. After the look is shown, one read of a colour cost 10 to 40 ms; it is read before the change now.
- **Went wrong:** five words of four older looks were too near an edge on a phone; repaired.
- **Picture:** `docs/plans/s7b/all-looks-1440.jpg`, `docs/plans/s7b/five-words-360.jpg`

### S14a and S14b: four looks that no app has (merged 21ac986, e4646d1)
- **Changed:** minimal, fantasy, scifi, eightbit: how far one library goes.
- **Numbers:** the nearest pair is 55 % alike, under the limit of 80 (minimal and a drawn look of step S11; `docs/NEXT.md`, "Open from S14a").
- **Went wrong:** the first minimal, one drop of ink in each control, was drawn again in the same step (04fea13 has the old one).
- **Picture:** `docs/plans/s14/beside.jpg`

### S14c: the four looks on the page (merged 7b1d4e1, 7812d1e)
- **Changed:** a second group in the switch bar, with the name "Playground systems".
- **Decision:** the page does not say what is missing or new. Lost: "Invented" and "new for the gallery", which it said for some hours.
- **Went wrong:** 6 of 11 runs of the speed test were red, and no look was the cause: two runners differ by a factor of two on one commit. The test now measures the runner too and corrects by 1.5 at most; the limit stayed at 200 ms (`docs/NEXT.md`, "Open from S14c").
- **Picture:** `docs/plans/s14c/one-part-1440.jpg`

### S16a: scifi and minimal again (merged 30c9205)
- **Changed:** scifi from zero: a console of light. The oil of the first drawing is gone. The moves of minimal are one family.
- **Numbers:** three design directors who saw only pictures gave minimal 8 and scifi 7 (`docs/NEXT.md`, "Open from S16a"). The directors are agents, not people.
- **Went wrong:** a registered property of minimal broke three other looks that used the same name for a size.
- **Picture:** `docs/plans/s16/scifi-1440.jpg`

### S16b: fantasy and eightbit again (merged 2584ea4)
- **Changed:** the dragon with a face is gone; fantasy is a lamp cut from alabaster. eightbit is one house with the limits of an old machine, and a test holds each pixel to them.
- **Numbers:** eightbit has six colours, four in a tile, and one dot of 2 px.
- **Went wrong:** the pixel test found centred words and thirds of a tile on half dots in the first drawing.
- **Picture:** `docs/plans/s16/fantasy-1440.jpg`, `docs/plans/s16/eightbit-1440.jpg`

### G11: the first app on the library, and what it found (merged 0fd224d)
- **Changed:** esc runs on parts of the library. Each repair here has a test that was red before. `ui/take.py`: an app takes files by copy, with a lock.
- **Decision:** a copy with a lock. Lost, later: an npm package, for it hides the files (`docs/plans/2026-12-24-design-system.md`, part 4).
- **Numbers:** a slow drag in a sheet with 12 parts looked 780 times at a row before and 0 times now; 2.57 ms of script a step before, 1.94 now (`docs/plans/g11/cost.txt`).
- **Went wrong:** a tap beside an open sheet did nothing on iOS. The gain for esc was keys, focus and words for a screen reader, not less code (`ui/lib/README.md`, "Move an app to the library").

### S11: a new product draws whole looks (merged 04e756a)
- **Changed:** a design direction is a complete folder, drawn by hand, and no longer a token file on the kit of G6.
- **Picture:** `docs/plans/s11/overview.jpg`

### I1: the first instrument, a handpan in four looks (merged 8671dc2)
- **Changed:** a part that no form has. Each field is a native button, so a finger, a key and a screen reader use the same box.
- **Decision:** live buttons with the drawing under them. Lost: a canvas with its own hit test, for it has two maps of one instrument, and they drift (`docs/plans/2026-12-23-components.md`, part 4). For an instrument one app is enough to come in.
- **Numbers:** 20 of 20 planted faults found (`docs/plans/i1/faults.txt`).
- **Went wrong:** each look had a layout of its own. Pedro played four: one could not know where a target was (the same plan, part 5).
- **Picture:** `docs/plans/i1/esc-beside-app.jpg`

### I3: a touch pad and a harmony pad (merged 19499aa)
- **Changed:** one finger or several drag for two values. The harmony pad is the same part with lanes.
- **Decision:** one part with two uses. Lost: two parts.
- **Numbers:** 38 of 38 planted faults found (`docs/plans/i3/faults.txt`).
- **Picture:** `docs/plans/i3/rdr-beside-app.jpg`

### I2: the handpan in all 13 looks (merged 4d8adf3)
- **Changed:** one layout for all looks, in a file of the part. A look decides material, light, type and how a hit shows. The four first drawings were made again.
- **Decision:** Pedro's rule: the UX is the same always, the UI adapts. Lost: a layout for each look.
- **Numbers:** the places are the same to 2 % in each look; 23 of 23 planted faults found (`docs/plans/i2/faults.txt`).
- **Picture:** `docs/plans/i2/eight-notes-five-fingers.jpg`

### I4: both pads in all 13 looks (merged 967a7b3)
- **Numbers:** 20 of 20 planted faults found (`docs/plans/i4/faults.txt`).
- **Went wrong:** the live page changed a second after its load: the hidden copy that draws the other looks was seen with 1 % of light. The first drawing of the ram harmony pad was made again.
- **Picture:** `docs/plans/i4/four-fingers.jpg`

### I5: dial, number, fader and meter (merged 41ab68d)
- **Changed:** one value that a finger drags, in three layouts, and a meter beside it.
- **Decision:** one part with three layouts. Lost: three parts.
- **Numbers:** 36 of 36 planted faults found (`docs/plans/i5/faults.txt`).
- **Picture:** `docs/plans/i5/all-day.jpg`

## 2026-12-24

### S15: rcl, the tenth look of an app (merged e119476)
- **Changed:** flat dots, thin lines and one red point; the switch bar holds ten apps.
- **Went wrong:** three names in the switch bar were cut on the runner, whose system font is 4 % wider (031f068).
- **Picture:** `docs/plans/s15/light.jpg`

### I6: the step grid and the queued switch (merged 10a9068)
- **Changed:** rows of steps that a finger draws over, and a switch that waits for the next bar. A week plan is the same grid with other words.
- **Numbers:** 37 of 37 planted faults found (`docs/plans/i6/faults.txt`). A change of look with the instruments in view took up to 176 ms in rlx, near the limit of 200 (`docs/NEXT.md`, "Step grid and queued switch").
- **Went wrong:** the second design director led to repairs in eleven looks, and no director saw those. Six faults of the public page were found and repaired.
- **Picture:** `docs/plans/i6/phone-night.jpg`

### DS: the plan for a public design system (commit 039d201, merged 10a9068)
- **Changed:** nothing was built. `docs/plans/2026-12-24-design-system.md`.
- **Decision:** a guide beside each contract, and a public version 0 with the claim "parts that no standard kit has, each in many looks". Lost: a theme builder, an npm package, a server for agents, and to stand beside Carbon or Material as a kit.
- **Numbers:** a new look is about 30 files; the CSS has 503 lines with a physical side and 34 with a logical one, so right to left is open (parts 3 and 5).
- **Went wrong:** the first form of the plan had the order wrong: it said that sixteen parts test the form before the sphere. A second reader found it (part 11).

### DS-1: the form of a guide, its check, and the first two
- **Changed:** `ui/guide.schema.json`, `ui/guide-check.mjs` with seven rules, the guides of tabs and handpan with examples that start themselves. Pedro said go for all five steps of the plan; the site will live in the portfolio, not at an address of its own.
- **Decision:** the first example is a whole piece with its script. Lost: the bare markup, which does nothing when it is copied.
- **Numbers:** 2 guides, 16 known gaps (`ui/guide-known.json`). A planted fault for each rule, all found (`ui/guide-check.test.mjs`, `ui/tests/lib-guides.spec.ts`).
- **Went wrong:** two sources of the plan were not true when the apps were opened. groovebox has no tabs for a screen reader: its row is a `nav`. In esc only the low note of the pan has a name, not each field. Both lines are corrected. A fresh reader chose the right part in 5 of 5 cases from the two guides, and named six lines that it did not understand; those are written again. The first run of the CI was red: a tool of `design/` counted a guide as a part.
- **Picture:** `docs/plans/ds-1/guides.jpg`

### EN3: the storage engine of ram
- **Changed:** `engines/storage/`: one database in IndexedDB, with its versions and whole transactions. No change in `ui/`.
- **Decision:** the module comes as ram wrote it. Lost: a change of it for the toolkit, which was not necessary.
- **Numbers:** module sha256 `9dd87032…`, equal in the source and the copy of ram (commit `95a79eb`). Two cases added to the test; four planted faults, each found.
- **Went wrong:** the interface file named an app with no public code. The first run of the CI was red: the template did not name the engine. The first form of its line was wrong for an app with `storage` alone, and the type test of the template found it.
- **Picture:** none: an engine has no look.

### DS-0: a review of the showcase, before the next part
- **Changed:** nothing in the library. Four reviewers with one lens each (across the looks, scale, coverage, identity) read 1,568 pictures and 518 measured controls: `docs/plans/ds-0/review.html`.
- **Decision:** the limit is on pictures that say nothing about a value or a state, three for a look. Lost: a limit on how strong the signature is, for ram has it at full strength on 14 of 20 parts and is one of the best three looks.
- **Numbers:** 217 of 280 cells good on both marks; 60 of 168 standard tiles with a control too large for its job; of 37 plain parts 5 shown plain and 17 missing. The instruments keep each target in its place to 3 px in all looks, the standard parts do not (`docs/plans/ds-0/measure.csv` and the page).
- **Went wrong:** the reviewers disagreed on seven points, and one claim fell when it was measured again. The front check has 0 faults on five looks whose states the review calls wrong. rstr, a look of an app built on chance, gives the same pictures at each load.
- **Picture:** `docs/plans/ds-0/review.jpg`

### DS-2: a guide for each part
- **Changed:** 16 guides with 35 example files, the table "which part do I need?", and a page with all 18 guides beside their live part in two looks. The list of known gaps is empty, so a part that no other guide names is a fault.
- **Decision:** each case has a source: a file of a public app at a commit. A standard part is `stable` when an app runs on it or three public apps have its case; switch and toast have two and one, and stay `trial` with all instruments. Lost: more cases without a source.
- **Numbers:** 18 guides, 0 known gaps (`ui/guide-check.mjs`), 52 cases with a source, 17 pairs that look alike, each in both guides (`docs/plans/ds-2/prove.mjs`).
- **Went wrong:** a fresh reader opened each source: 10 of 52 were wrong or not exact, one of them from DS-1. After the repair two of nine were still not exact. A reader who saw only the short lines chose the right part in 10 of 12 invented cases, and a second one in 12 of 12 after the repair. A reader who copied five examples found that the first touch on a phone is silent, that no example showed the focus of the keyboard, and that a waiting switch did not show if it was on. The next reader found that the meter told a screen reader "quiet" between two beats. The examples have the repairs.
- **Picture:** `docs/plans/ds-2/guides.jpg`

### I7: the data sphere and the timeline thread
- **Changed:** `sphere`, a ball of linked points that a finger turns, and `thread`, a line of years that open in their place. Both in all 14 looks, light and dark, each with its guide. In each look the ball is another object: a glass ball half full of water, a ball sewn of patches, a desk globe, a stone ball with ropes, a round house with windows.
- **Decision:** one layout and one hand for all looks, and a look draws only the material. Lost: a package for 3D; the ball is own code on a flat canvas. When frames come late, less is drawn before a frame is dropped.
- **Numbers:** 38 of 38 planted faults found (`docs/plans/i7/faults.txt`). With 3,000 points and 9,000 links, no graphics card and the CPU 6 times slower, 19 to 58 frames a second by look; the aim was 60, and it is reached only without the brake.
- **Went wrong:** two tests were red in the WebKit of the runner only, and the cause was looked for in the library three times. It was in the tests: Playwright did not scroll to the tile, and WebKit cuts the place of the mouse to whole pixels. The print of where the tile stood showed it at once. The repairs that cured nothing are out again. The speed test took a turning ball for a slow runner. A design director who saw only pictures called 12 of 14 balls a real thing in the second round, and not rcl and minimal; those two were drawn again, and no director saw that.
- **Picture:** `docs/plans/i7/balls-day.jpg`

### I9: the task cards, the role rows, the full filter and the ladder
- **Changed:** four parts of a handbook for anybody: a card that says what it is when closed and how when open, rows of who does what on one scale, a filter of several groups with live counts, and a ladder that shows where one stands and what comes next. All 14 looks, light and dark, each with its guide (143d9bb, 61194eb, dac3ca2).
- **Decision:** one file, `place.js`, keeps what is under the finger where it is, for each part that folds. Lost: to let the browser hold the page; each one chooses another place to hold, and none helps when the page gets too short. One drawing for the four parts in each look, for they stand side by side. Lost: four files for each look, 56 drawings that would drift apart.
- **Decision on the looks:** the first drawing said the signature of a look four times, one time in each part, and wore it out. Now one part has it at full strength and the others have small means. rstr goes the other way with a reason: its cards take one of eight graphics of the app from a seed.
- **Numbers:** 48 of 48 planted faults found (`docs/plans/i9/faults.txt`). 300 cards and 8 groups with the CPU 6 times slower: 61 ms from the tap to the new list, the middle of nine; the worst 157 ms. A reader with fresh eyes found 26 points in the code, four of them serious: a word typed with a Japanese keyboard was not heard, a tap could delete the text of a search.
- **Went wrong:** with four more tiles a change of look with the ball in view went from 191 to 337 ms on one slow machine, over the limit of 200. Each new mode changed the greys of the page, and the browser worked out all nodes that inherit them, two screens far, seen or not. Now what is out of view is left out until it has its look, and the tile behind the bar of a phone counts as out of view: 161 ms at most in the same place, and less than before the four came. The first repair left a copied tile empty; a test that failed two times in eight said so. WebKit was red two times, and both were real: the filter changed its own size in the call that told it the size, and a tile lost the focus in a change of look, for Safari has no `moveBefore`. The first form of the cards wrote the inside of all 300 closed cards into the page, and the filter was slow; it comes now when a card opens. Three planted faults were not found at first: the tests looked at the wrong place. A box that is not full did not get enough empty room, and a card jumped by 12 px; the test for a box found it only after the box was made as small as in an app. A design director who saw only pictures named eightbit, minimal and rdr as the weakest in the second round; they were drawn again, and no director saw that.
- **Picture:** `docs/plans/i9/cards-day.jpg`

### I11: the trail reader, find-all, the cited answer, the line in place and the work steps
- **Changed:** five parts for reading and looking: a page beside its list that knows the way back, one field over different kinds of things, a text with numbers that open their source, a found line with more round it, and what a machine did for an answer. All 14 looks, light and dark, each with its guide (68a2c9f, c0311aa, 8822a45).
- **Decision:** each part gets a function from the app and asks it; it never looks, loads or sends by itself. Lost: data as a table, as in I7 and I9, for a record of a thousand lines does not belong in the page. The small functions that the parts share have a file, `make.js`. Lost: to take them from the role rows, which came along with the full filter for nothing.
- **Numbers:** 56 of 56 planted faults found (`docs/plans/i11/faults.txt`). A change of look takes as long as before with five more parts: median 84 to 118 ms now, 86 to 129 ms before, 56 changes for each view, on one machine that is too slow for the test of 200 ms itself.
- **Went wrong:** a reader with fresh eyes used the parts and found 35 points, five of them serious, and all of them came from things that arrive late or are many: the source of one fact stood under the name of another, a page came over a newer one, three letters under a hundred plants could never be reached, and "30 more" that failed took away the 60 rows that were there. The tests before that knew one late answer, and not two of them with new data between. The first copy of an example showed what no test had: the words after a number lay over half of its 44 px and took the finger. On the board the size of a small mark went to a whole reader, for both had an attribute of the same name. The axe test of the board stopped at its time limit, before this step too, on the machine used here: a test that stops judges nothing for the looks after that, so it is one test for each look now.
- **Picture:** `docs/plans/i11/lines-day.jpg`
