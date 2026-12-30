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
- **Numbers:** 36 of 38 planted faults found (`docs/plans/i5/faults.txt`).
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

### LOOK-fantasy: three directions for a look that did not convince
- **Changed:** nothing in `ui/`. Three directions as working HTML and CSS, `docs/plans/look-fantasy/page.html`: worn iron, leaded glass, cut paper. The review of the showcase (step DS-0) had called the look "a settings panel with carved trim".
- **Decision:** one material has one job in each direction (iron to press, parchment to read), and light from behind still means on. The proposal is paper, for there "on" is a hole and not a colour. Lost: glass as the first proposal; the art director, who saw only pictures without names, found that glass and iron shared their brass knobs and their switch.
- **Numbers:** 15 parts in 3 directions and 2 modes; controls 44 to 56 px high; no word has less contrast than 4.5 in the middle of its ground (`docs/plans/look-fantasy/check.mjs`). In grey by day the three surfaces are 12 steps of lightness apart or more (the same file).
- **Went wrong:** the first dent of the iron looked like a stain. At 0 % the slider still threw light. The costs on the page were guessed and wrong: now the build counts the pictures. The zero of the first paper typeface was too round, so the typeface was changed.
- **Second round:** Pedro took paper, "but less cartoonish. Too fun and whimsical". Three versions with no wavy edge, no banner, no soft glow, muted colours, a low lamp at one side and old quiet letters: `docs/plans/look-fantasy/paper.html`. The proposal is A, ink and bone: the only one that two art directors both called grave.
- **Went wrong in it:** the first C had grass, a slice of a trunk and an orange evening, and the art director called it playful, so it was drawn again as windows cut in steps. In the first A by day the dark cuts were stronger than the lit ones, so off looked like on. The two directors did not agree on B: grave, and "a role-playing game's menu".
- **Picture:** `docs/plans/look-fantasy/overview.jpg`, `docs/plans/look-fantasy/overview-paper.jpg`

### LOOK-fantasy, the build: ink and bone
- **Changed:** Pedro picked A of the second round ("Fantasy option A"). All 12 parts and 13 instruments of `ui/concepts/fantasy/` are drawn again. In the library the dial and the number got a larger step for a large tile, for all looks.
- **Decision:** the weak side of A was its night: a relief that one did not see. So each form has one line with pigment, and a state changes the form (a line of 1 px, or a cut of 5 px with light in it). Lost: a stronger relief, which came near to plastic, and a glow round what is on. Groups on the globe differ by a sign, not by a colour.
- **Numbers:** with the relief taken away, the edge of 17 kinds of controls has 4.71:1 or more by night and 3.24:1 by day (`docs/plans/look-fantasy/edges.mjs`). 0 faults in the front check, 14 looks. A change of look with the instruments in view, CPU 6 times slower: 116 ms to this look, limit 200 (`ui/tests/swap.spec.ts`).
- **Went wrong:** the serpent had no line, so by day the fields of the handpan had 2:1 only. An art director who saw only pictures said that a serpent that bites its tail recalls the emblem of a known story: its tail now goes under its body. On a phone the arches of the steps looked like loaves, and they are plain windows there. A waiting switch had the same drawing for "goes on" and "goes off". The art director gave 6.5 of 10 before these repairs; nobody but the maker has seen it after them.
- **Lost at the end:** a wider track for the fader in a large tile. It was tried in all 14 looks, and in eightbit, esc, rdr and rstr the drawing broke, for it is made for 56 px.
- **Said by a person with a view of the size of a phone:** "Old book, astronomer's instrument, candlelight; calm and serious"; nothing like a cartoon.
- **Picture:** `docs/plans/look-fantasy/ink-and-bone.jpg`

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

### LOOK-rstr: three directions for one look
- **Changed:** nothing in `ui/`. `docs/plans/look-rstr/page.html` has three directions that work by touch: a poster of three strips from three posters, a machine that prints a ticket for each act, a wall of torn posters.
- **Decision:** Pedro picked the first, three strips; the slot and the wall lost. Nothing was built before that. The review of the showcase (step DS-0) had found that the look shows dots and not chance: three loads gave the same pictures. So each direction gets a seed first, and a drawing after that.
- **Numbers:** in 300 seeds for each direction no poster comes two times, and at least 45 % of the posters are words, in four voices of type or more; two loads differ in 10 of 10 tiles (`docs/plans/look-rstr/check.mjs`).
- **Went wrong:** the first check was green and two fresh reviewers still found faults that it did not test. Letters had the colour of the bar behind them, in a third of 1000 seeds of the wall. Two strips had nearly the same paper, so the cut was not seen, in about 15 %. A waiting switch looked like an error in two directions. Four lines of the page said more than the page did. All repaired, and the check has more lines now. The art director, who saw only pictures, chose another direction than the author.
- **Picture:** `docs/plans/look-rstr/one.jpg`, `two.jpg`, `three.jpg`

### LOOK-rstr: three strips, built
- **Changed:** `ui/fronts/rstr/`, all 12 parts and 13 instruments. A quiet round machine with no hue, and in its windows loud square posters in three strips, each from another poster. On has ink, off is the outline. One seed deals the whole board, and it is in view.
- **Decision:** a look may have a script of its own (`front.js`): CSS cannot draw by chance. It reads state and never writes it. The drawings are SVG text and not a canvas, so the build can write one throw into the markup, and a page with no script is whole. A lock keeps its strip and is not in the address.
- **Numbers:** in 500 seeds no poster comes two times on the board, and two strips that meet never have nearly one paper (`ui/rstr.test.mjs`). In 200 seeds, light and dark, no pixel in the box of a word changes (`ui/tests/board-rstr.spec.ts`). A change to rstr is not slower than the middle of the other looks: with the instruments in view on a desk 44 ms against 47 in 16 changes each; with the parts alone on a phone 23 against 23, and 23 against 24, in 40 changes each; at CPU 6x with the sphere in view 246 against 284, and with the thread 246 against 274, in 9 changes each, in Chromium. The scripts of the look have 90 kB, 65 of them the letters as outlines.
- **Went wrong:** the checks were green, and a tester with own scripts still found ten faults. After a change of look the instruments went back to an old seed, because the build puts all files in one and an exported `let` became a copy. A closed lock did not hold at Low and at High. The row lost 12 px at 360 px. An empty field still printed the old word. The strips were first as high as the whole sheet in WebKit. A change to the look was 20 % slower than the middle on a desk: it had more nodes than the others, and a part of them drew a state that is never shown. The first set of an art director got 6.5 of 10, the second 7: "on" had two forms, and the ink of the touch pad did not say its two values. Five instruments came to `main` in the same hours, in the old look of rstr, and were drawn again: 6.5, for a voice that changed its colour at a cut read as another voice, and the slips of the strip said nothing. These are repaired; two small ones stay, they are in `docs/NEXT.md`.
- **Picture:** `docs/plans/look-rstr/all-dark.jpg`, `all-light.jpg`

### I7: the data sphere and the timeline thread
- **Changed:** `sphere`, a ball of linked points that a finger turns, and `thread`, a line of years that open in their place. Both in all 14 looks, light and dark, each with its guide. In each look the ball is another object: a glass ball half full of water, a ball sewn of patches, a desk globe, a stone ball with ropes, a round house with windows.
- **Decision:** one layout and one hand for all looks, and a look draws only the material. Lost: a package for 3D; the ball is own code on a flat canvas. When frames come late, less is drawn before a frame is dropped.
- **Numbers:** 38 of 38 planted faults found (`docs/plans/i7/faults.txt`). With 3,000 points and 9,000 links, no graphics card and the CPU 6 times slower, 19 to 58 frames a second by look; the aim was 60, and it is reached only without the brake.
- **Went wrong:** two tests were red in the WebKit of the runner only, and the cause was looked for in the library three times. It was in the tests: Playwright did not scroll to the tile, and WebKit cuts the place of the mouse to whole pixels. The print of where the tile stood showed it at once. The repairs that cured nothing are out again. The speed test took a turning ball for a slow runner. A design director who saw only pictures called 12 of 14 balls a real thing in the second round, and not rcl and minimal; those two were drawn again, and no director saw that.
- **Picture:** `docs/plans/i7/balls-day.jpg`

### DS-3: the documentation site, built and not published
- **Changed:** `ui/docs/`. A page for each part, a way in from a need to a part, and the same for agents. All of it is made from the contracts, the guides, the examples, the looks and the changelog.
- **Decision:** a page is a list of blocks with two printers, one for HTML and one for Markdown, so a page and its twin cannot differ. An example runs in a page of its own, byte for byte as it is copied. Lost: the examples in a look, for then the picture is not what a person gets; and a second drawing of the parts for the site, for the board can show one part too.
- **Numbers:** 24 pages, 513 files, 4.5 MB; a page of an instrument sends 114 kB before a scroll, a standard part 78 kB; first picture after 0.5 s on a slow phone profile (`docs/plans/ds-3/README.md`). 29 planted faults, all found (`ui/test_docs.py`). On a scratch copy with 20 guides and 13 instruments of branches that were not merged, all 54 browser tests passed with no change of code. Then the 16 guides of DS-2 came into `main`: the pages took them, and one line of four rows pushed the copy button under the foot of a phone. The test found it, and the first screen now holds for each part.
- **Went wrong:** the page of the toast promised an example that works, and two readers copied it with the files that the page named, and it was dead: the example imports the button too, and the list had only the part. The list now comes from the imports of the examples as well, and a check holds it. A design director gave the first form 6.5 of 10: the switch of the look was three screens under the part. A second one gave the repaired form 6.5 too, for copy and the sections were out of reach of a thumb; both are in the first screen now, and no director saw that. The button that copies took a word out of a sentence instead of the example, and said "Copied": a test found it.
- **Picture:** `docs/plans/ds-3/site.html`

### DS-5a: how somebody else installs the library
- **Changed:** `ui/take.py` takes parts and a look from a tag with no clone, checks each file against a list with its sha256, and writes all or nothing. A page for a person outside (`ui/docs/pages/install.md`), a table of browsers and one of access (`ui/docs/data/`), and a tool that says what breaks (`ui/breaking.mjs`). No version is out.
- **Decision:** a copy with a lock stays the one way, and a look comes with it in one style sheet that touches nothing outside its boxes. Lost: `@scope` for that, because in Safari 26.0 to 26.3 its rules do not reach an `input` (data of MDN 8.1.14), and a look as its bare files, which only work in a shadow root.
- **Numbers:** each part alone, in 4 looks and 2 modes, has the same computed styles as in the gallery (`ui/tests/lib-install.spec.ts`). tabs and slider bring 96 kB of the 239 kB of CSS of fantasy, and 13 of 25 kB of minimal, with the tokens. The least browsers for all of it: Chrome 125, Firefox 128, Safari 17.4.
- **Went wrong:** the first text of the page looked complete, and three fresh readers found 49 faults in it, some of them two times. A plain `button` rule of a reader beat the look, the example for Preact broke at the first saved edit, and `viewBox` had lost its capital letter. In the second round nobody was stopped. Two of those faults were in the tool and not in the text.
- **Picture:** `docs/plans/ds-5a/outside.jpg`

### LIB-R: the three parts of rdr come home to the library
- **Changed:** `radar`, `bloom` and `strip`: rings that turn past marks, lines that go through stages of time, and a ruler of what sounds. rdr wrote them in the form of the library; they are here with the same bytes, and each of the 14 looks draws them.
- **Decision:** a part that draws only when it is told to, for an app with a clock has a frame already. Lost: a loop inside each part, which would give rdr two clocks. A page with no clock takes `loop()`.
- **Numbers:** 42 drawings, light and dark. rdr's own drawing is no more than 24 of 255 from its app in any dot (`docs/plans/lib-r/equal.mjs`). Five hits at once change less than 6 % of a picture. 40 of 40 planted faults found (`docs/plans/lib-r/faults.txt`).
- **Went wrong:** 12 px of padding moved the marks of five looks 3 % away from where a finger finds them. esc held its colours back for 0.7 s, and a canvas drew with an ink that was not there. A second reader found that a phone that is turned kept the old picture at rest. The first drawings of rlx, groovebox and academy were a template with other colours, said the design director; they were made again, and one more time after the second round. Then Pedro said that the looks were too wild in places and too much the same in others. A new director saw one motif on all three parts in six looks. Now one part is the hero and the two others are quiet: the marks went from 5 to 7 for ram and portfolio, from 6 to 8 for wado and rstr. The last repairs, on eight looks, nobody saw. WebKit was red on three tests of the board: a tile out of view has no layout in it yet, and the test scrolled to a cell of 18 px. A WebKit from the package mirror showed that the parts were right and the tests were not.
- **Picture:** `docs/plans/lib-r/all-day.jpg`, `docs/plans/lib-r/rdr-beside-app.jpg`

### LOOK-SCIFI-2: a science-fiction look from zero, in rings
- **Changed:** Pedro picked two of three moving directions ("1 with red and blue color scheme, and 2. I want those as 2 separate themes"). The first, rings, takes the place of the look `scifi`: all 12 parts and all instruments are drawn again, the tokens and the font are new. The second becomes a look of its own in another step.
- **Decision:** one grammar for each state. At rest a thing is two thin arcs that stand apart; on, it is one heavy ring with a core. Three balances of red and blue were drawn, and Pedro took blue for rest and values with red for what is on. Lost: red for the clock alone (the proposal of the session), and red as the main hue. A warning is yellow with a sign, for red is not the alarm here. Three strengths of glow stood side by side, and he took the middle one: only red that is on, by night. Lost: light on blue too, which put red light on the blue parts beside it.
- **Numbers:** the least contrast of a word is 4.92:1 by day and 5.58:1 by night, of a part 5.56:1 and 5.77:1 (the pairs of `ui/concepts/scifi/design/tokens.json`). 0 faults in the front check. The fonts went from 46.7 to 32.4 kB (`ui/gallery/records.json`). A change of look with the instruments in view costs what the old drawing cost: 31 to 34 ms against 34 ms, before the CPU is made 6 times slower. Four fast fingers change 9.5 % of the touch pad, with a limit of 12 (`ui/tests/lib-pads.spec.ts`).
- **Went wrong:** a fourth direction, a wall of pictures, was thrown away: viewers said "just an app". In the first build a large dial lay behind the words of the buttons, the names of the notes lay on their lines, and the bars of the steps shimmered; a fresh art director found all three. A second reviewer measured the use: the corners of the field jumped off it under a mouse, a pager with more than five pages drew a wrong ring, and "on" of the play button was only another colour. A held word drew its second arc outside its box, and the test of the board refused it. The numbers on the scales of the sketch (40 to 200) did not come into the library, for a look has no words of its own.
- **Later the same day, the parts of four other steps:** the eight plain parts, the book, the parts for reading, the card, the rail and the arcs of the sphere. The danger button was the question: red is "on" here. It has an edge cut in teeth, in yellow, with a sign. Lost: a red button with a form of its own, which one would read as switched on, and the frame of 3 px in the colour of the words. In the first drawing of the filter each row that was on had a red ground; at the start all are on, and it was a wall of red, so only the edge stayed.
- **Picture:** `docs/plans/look-scifi-2/all.jpg`, `docs/plans/look-scifi-2/new-parts.jpg`, `docs/plans/look-scifi-2/glow.png`

### LOOK-TUBE: the 15th look, a tube with one beam
- **Changed:** `ui/concepts/tube/`, all 12 parts, the group "Form", 17 instruments and the ten drawings beside the switchboard, by night and by day, and its own letters. Everything is wire in space. The bar of the switchboard holds five playground looks on a phone, in three rows as before.
- **Decision:** a beam draws lines, so there is no raster, no dot and no frame, and depth has one meaning: what is chosen or held is near. By day it is the same machine, in pale ochre and burnt sienna, and what is chosen is filled in the same way. Lost: a green plate with blue ink as a second device for the day (Pedro: the two "look drastically different"); a scratched frame round each tile, letters in boxes, blocks for the steps of a rhythm (all three read as an old arcade), a hatching by day (it ran through the words), and a gauge with rings.
- **Numbers:** the front check has 0 faults on 26 parts and tiles, in 2 modes. A change of look to it takes 105 ms at CPU 6x, corrected, the middle of 7 runs; the other looks take 86 to 138 on the same machine, and the limit is 200. 283 letters in two weights are 28 kB, the look 51 kB.
- **Went wrong:** four rounds with eight art directors and three people who saw pictures only. The first drew "6.5, no" twice: the day was the night in another colour. The night got a yes and 7.5 from one of the two directors in each round after that; the day went from 5.5 to 6.5 and got one narrow yes at the end. A repair for one director was a fault for the next one two times: words that stop a line were "a box cut out", and lines that fade behind words were "a smudge". Then Pedro asked for one family of colour, and the day was drawn again: four new reviewers were asked first if the two are the same machine, and all said yes. The night got 8 from each, the day 6 to 7: the first ochre looked like old paper, because its edge and its halo were darker than the ground. Two classes had the same name in two parts, and the button of a sheet filled the whole sheet.
- **Picture:** `docs/plans/look-tube/all.jpg`

### LOOK-TUBE, the parts of the fourth train
- **Changed:** 20 more parts in `ui/concepts/tube/`: the plain set of a form, four of a book, five for reading, the two globes, the picked card, the filter rail, and the arcs.
- **Decision:** danger is a shaft of two frames and not red; the wire of the globe goes back when it has arcs. Lost: arcs and wire of one weight, a tangle; a filled row for each filter that is on, a brown wall; three low equal posts for "not in order", which read as an ellipsis.
- **Numbers:** the front check has 0 faults on 34 parts and tiles, in 2 modes; 41 of 41 specs of contrast, of forms with no colour and of arcs, with `minimal` and `tube` alone.
- **Went wrong:** the first drawing had an arc behind the ball that was stronger than one in front, a focus mark that the strip cut off, and a plate that was too dark by night. The first run in WebKit found four faults in parts that were ready before.
- **Picture:** `docs/plans/look-tube/new-parts.jpg`

### DS-4: how somebody else makes a look
- **Changed:** a starter look that is plain on purpose, a recipe in two levels (`ui/docs/pages/make-a-look.md`), and the front check for a folder from outside, with a page that shows each fault in a picture and says the repair.
- **Decision:** a starter, a recipe and a check. Lost: a theme builder, which can make a tint and no look (part 3 of the plan). Pedro's rule of the signature is in the recipe: a look is loud on a few parts and speaks by small means on the others; a small control is never made large to show it.
- **Decision:** the model for an instrument is the bare part with its layout and no look. Lost: to compare with esc, which a stranger does not have.
- **Numbers:** the starter has 36 files, 14 tokens and 132 lines in `components.css`. Two fresh makers, with the recipe, the starter and the command alone, made a look each in 15 and 13 minutes, with 0 faults (`docs/plans/ds-4/offcut`, `punnet`). 46 planted faults for the new rules, all found (`ui/tests/front-check-outside.spec.ts`). The command of the CI for our looks takes 151 s, before this step 143 s (the same machine). Our own 14 looks have 57 faults from right to left and 39 with longer words (`ui/front-known.json`).
- **Went wrong:** the first starter had a character: grey-blue tones, round corners, a dashed line for two meanings. A design director gave it 7 for plain, 6 for good, 5 for open; after two rounds 9, 7 and 7, and the repairs after that nobody has marked. The recipe named five states and left out the rest, so the first maker read them in the CSS. The check measured "♭" as three other letters, because its page did not say its charset. A fresh reader then got past the first form of the check in six ways: words that one can see through, an empty look, a hit that is an animation, a box of the look round an instrument. Each is a planted fault now. In WebKit three looks show the hint and the error of a field on each other: nobody had looked there.
- **Picture:** `docs/plans/ds-4/three-looks.jpg`

### I9: the task cards, the role rows, the full filter and the ladder
- **Changed:** four parts of a handbook for anybody: a card that says what it is when closed and how when open, rows of who does what on one scale, a filter of several groups with live counts, and a ladder that shows where one stands and what comes next. All 14 looks, light and dark, each with its guide (143d9bb, 61194eb, dac3ca2).
- **Decision:** one file, `place.js`, keeps what is under the finger where it is, for each part that folds. Lost: to let the browser hold the page; each one chooses another place to hold, and none helps when the page gets too short. One drawing for the four parts in each look, for they stand side by side. Lost: four files for each look, 56 drawings that would drift apart.
- **Decision on the looks:** the first drawing said the signature of a look four times, one time in each part, and wore it out. Now one part has it at full strength and the others have small means. rstr goes the other way with a reason: its cards take one of eight graphics of the app from a seed.
- **Numbers:** 48 of 48 planted faults found (`docs/plans/i9/faults.txt`). 300 cards and 8 groups with the CPU 6 times slower: 61 ms from the tap to the new list, the middle of nine; the worst 157 ms. A reader with fresh eyes found 26 points in the code, four of them serious: a word typed with a Japanese keyboard was not heard, a tap could delete the text of a search.
- **Went wrong:** with four more tiles a change of look with the ball in view went from 191 to 337 ms on one slow machine, over the limit of 200. Each new mode changed the greys of the page, and the browser worked out all nodes that inherit them, two screens far, seen or not. Now what is out of view is left out until it has its look, and the tile behind the bar of a phone counts as out of view: 161 ms at most in the same place, and less than before the four came. The first repair left a copied tile empty; a test that failed two times in eight said so. WebKit was red two times, and both were real: the filter changed its own size in the call that told it the size, and a tile lost the focus in a change of look, for Safari has no `moveBefore`. The first form of the cards wrote the inside of all 300 closed cards into the page, and the filter was slow; it comes now when a card opens. Three planted faults were not found at first: the tests looked at the wrong place. A box that is not full did not get enough empty room, and a card jumped by 12 px; the test for a box found it only after the box was made as small as in an app. A design director who saw only pictures named eightbit, minimal and rdr as the weakest in the second round; they were drawn again, and no director saw that.
- **Picture:** `docs/plans/i9/cards-day.jpg`

### LIB-EM: ten parts that work in two apps
- **Changed:** nine parts and one option of the slider came from esc and ram, with their contracts and guides, and all 14 looks draw them by day and by night: `docs/plans/lib-em/ten.html`.
- **Decision:** they stand beside the switchboard and not on it. Lost: ten more tiles, because the layout of the twelve is fixed and a change of look is near its limit of 200 ms. The ticks are an option of the slider and no part of their own.
- **Numbers:** ten of the eleven files of behaviour are the bytes of the apps; 20 of 20 planted faults found (`docs/plans/lib-em/faults.mjs`); the front check has 0 faults in 14 looks. On copies with the lock, ram is equal to its record (318 pictures, 64 cases) and esc to its own (388 pictures, 93 cases, 4,078 notes) (`docs/plans/lib-em/apps.md`).
- **Went wrong:** the front check found a fault of `fit` that ram has too: words half a pixel too wide were cut with three dots. A fresh reviewer read all pictures and named 15 weak tiles: a done row of wado looked less done than an open one, a hit of a hand and a note of the app could not be told apart in ten looks, and the small ring and six scenes had no mark for "full". 14 of the 15 are repaired, and no reviewer saw that.
- **Picture:** `docs/plans/lib-em/night.jpg`

### TPL-3: the first product from the template sends its faults back
- **Changed:** no part of the library. `copier copy` runs no script and waits for no person; a new app takes `lib/`, `engines/` and `look/` as files of the template (`template/carry.py`). A small repo has one job for its check.
- **Decision:** copies in the template, held equal to their source by a test. Lost: a workflow that makes the start, a yes asked for earlier, and symlinks, which Git for Windows does not write.
- **Numbers:** 27 products, each kind, look and target, equal to the ones of the old way apart from the named changes. From the command to a green check in 32 and 29 seconds (`docs/plans/tpl-3/notes.md`). fnt had six jobs on GitHub for 12 seconds of tests.
- **Went wrong:** the old rule called a step with no number 60 seconds long, so the smallest repo got the most machines for its work. The first form of the carried engines did not render, and the comparison with the old way found it; it also found one empty line in the first page of an app.
- **Picture:** none.

### FIX-AB: the states that lied, the plain fields, and a tap that got lost
- **Changed:** eight states and one press of the review, repaired; two new rules in the front check; the group "Form" on the switchboard in 14 looks and two modes; dial, fader and number in the place of one large tile; `noThrow()` in `ui/lib/core.js`.
- **Decision:** the group is no part of the library: it is `field` and `button` in the states of an app, with one file of bare markup and four small files in each look. Lost: a contract and a guide for a "form", and one tile for each field, which would be 12 tiles for each look. The lost tap is repaired where the stroke ends, in the instruments. Lost: a switch that acts when the finger goes up, which would help that one part and no button beside it.
- **Numbers:** the rule for the focus frame found the three frames of the review and six more, in looks that had 0 faults (`CHANGELOG.md`, Step FIX-AB). The first drawings of the form had weak edges, frames through labels and no hover in 11 of 14 looks; the check found them, and the pictures had looked right. Taps lost on an overloaded machine: 29 of 1680 before, 0 of 1950 after.
- **Went wrong:** the test of the queued switch was red in 9 of 40 runs, and it looked like a weak test. It was right: Chromium takes a quick stroke for a throw and the next tap only stops it, also on a page with one plain button. The first form of the focus rule counted a ground with a gradient as a cut; the rule now looks for a line. A fresh reviewer found twelve things to repair: one press that a repair had broken, two text areas with the ring of the browser, and three places where the new rules were blind (a press on the chosen one, a frame far from its control, a target that goes away). Then the first run of the CI was red two times: the sharper focus rule had not run on the example looks of `design/`, and a test that failed one time looked like noise. It failed in 10 of 60 runs here and in 0 of 60 without the new group: a text area made the browser paint a part of the grid again. One line of CSS repaired it.
- **Picture:** `docs/plans/fix-ab/form.jpg`

### I8: arcs on the sphere, the swap, the picked card and the filter rail
- **Changed:** a link of the data sphere can be an arc with a word, and a point can have a state that is a form. Three new parts: two spheres in one place that pass each other, the card of what is chosen, and the row of marks that says which groups are seen. All in 14 looks, light and dark, each with its guide.
- **Decision:** the parts do not know each other; the app hears one and tells the others, in 30 lines. Lost: a card and a rail that take the sphere as their own. The swap tells a sphere its place with an event, because a part must be free to take alone. Pedro said that small controls get huge to show a theme: a near thing in the card has ink of 34 px in a target of 44 now, and the look stands at full strength on the ball alone. In rstr the names of the groups are a seed that chooses the print of the ball, dots, bars or a disc: two worlds are two prints. The two balls go by two bent ways, so that they stand beside each other in the middle: on straight ways one went through the other.
- **Numbers:** 101 of 101 planted faults found, 11 of them only after their tests were made sharper (`docs/plans/i8/faults.txt`). The ball of 3,000 points is as fast as in I7: 26 to 57 frames a second by look before, 29 to 54 now; 60 points with 200 arcs 23 to 48; the swap 14 to 33 (`docs/plans/i8/speed.txt`, no graphics card, the CPU 6 times slower).
- **Went wrong:** a reviewer who did not build it found 14 kinds of fault that 66 tests of behaviour did not see. Most came from three things that no test did: new data while an event is heard, a part that leaves the page and comes back, and ids that are numbers. A design director saw only pictures, two times, and gave fantasy 4 of 10, wado and eightbit 5: too much of one tone, words on stone, a card with no head. In the second round eightbit still had 5. A second director, with Pedro's words, named eightbit, rlx and fantasy, and found that the chosen point of portfolio had the sign of another group. All of it was drawn again but two points, and no director saw that. The first run on the test machines was red: a change of look with the thread in view took 241 ms, the limit is 200. Each ball asked for its size in its frame, so the browser laid out the page again and again. A ball remembers its size now, the small one comes one frame later, and on the switchboard a light part stands beside each heavy one: in the same view the change takes 10 to 29 % less than on `main` for academy and rstr (two pages in turn on one machine, 24 December).
- **Picture:** `docs/plans/i8/chosen-night.jpg`

### I10: four parts of a book, from the handbook of karate
- **Changed:** glossary, picture dictionary, film in its place and language switch, in 14 looks, each with contract, guide and examples. The first parts of the library that take plain data and write what one reads.
- **Decision:** a group in the strip is a place to go to and hides nothing; only the search hides. Lost: the filter of the handbook, which takes the other groups away. A still of another host is refused with an error, for it would load before the tap; lost: a warning in the guide. No drawing motif in any look: the pictures are the content.
- **Numbers:** in the handbook "maegeri" and "mae-geri" find nothing, and `lang` stays `en` in Portuguese (`docs/plans/i10/cases.md`). 75 of 75 planted faults found (`docs/plans/i10/faults.txt`). A change of look with four tiles more, `swap.spec.ts` at CPU 6x: median 116 ms, corrected worst 184 ms, limit 200, 98 changes, one run. A search in 500 terms: middle 107 ms, worst 251 (`lib-glossary.spec.ts`, the same run).
- **Went wrong:** 14 looks passed the tests of contrast and size, and a design director who saw only pictures still named 30 faults: a face that cuts its own foot in a field, accents that a pixel face does not have, a large view that was hardly larger. Then an agent whose work was to break the parts proved 41 faults with all tests green: a search that does nothing while a phone keyboard puts a word together, new data that throw the page to another place, a sticky bar that was taken for the line one reads. Its tests are in the repository now. A strip that measured itself out of view doubled the layout time of the switchboard; found by comparing with the page before.
- **Picture:** `docs/plans/i10/day.jpg`, `docs/plans/i10/large.jpg`

### I11: the trail reader, find-all, the cited answer, the line in place and the work steps
- **Changed:** five parts for reading and looking: a page beside its list that knows the way back, one field over different kinds of things, a text with numbers that open their source, a found line with more round it, and what a machine did for an answer. All 14 looks, light and dark, each with its guide (68a2c9f, c0311aa, 8822a45).
- **Decision:** each part gets a function from the app and asks it; it never looks, loads or sends by itself. Lost: data as a table, as in I7 and I9, for a record of a thousand lines does not belong in the page. The small functions that the parts share have a file, `make.js`. Lost: to take them from the role rows, which came along with the full filter for nothing.
- **Numbers:** 56 of 56 planted faults found (`docs/plans/i11/faults.txt`). A change of look takes as long as before with five more parts: median 84 to 118 ms now, 86 to 129 ms before, 56 changes for each view, on one machine that is too slow for the test of 200 ms itself.
- **Went wrong:** a reader with fresh eyes used the parts and found 35 points, five of them serious, and all of them came from things that arrive late or are many: the source of one fact stood under the name of another, a page came over a newer one, three letters under a hundred plants could never be reached, and "30 more" that failed took away the 60 rows that were there. The tests before that knew one late answer, and not two of them with new data between. The first copy of an example showed what no test had: the words after a number lay over half of its 44 px and took the finger. On the board the size of a small mark went to a whole reader, for both had an attribute of the same name. The axe test of the board stopped at its time limit, before this step too, on the machine used here: a test that stops judges nothing for the looks after that, so it is one test for each look now.
- **Picture:** `docs/plans/i11/lines-day.jpg`

### TRAIN-4: twenty new parts, four new looks and two apps meet
- **Changed:** 29 instruments, 12 tiles of "Form" and 15 looks on the switchboard; a form of `noThrow()` for a way to the side; a plain drag for the dial, from groovebox.
- **Decision:** when parts and checks were made beside each other, the check wins and the parts are repaired. Lost: a list of known faults for the new parts.
- **Numbers:** 49 faults of right to left and of longer words in the plain set, in 14 looks, all repaired (`CHANGELOG.md`, the fourth train). Known faults of the front check: 123 in TRAIN-3, 92 now (`ui/front-known.json`).
- **Went wrong:** a test was red by chance for a day and was called "known". It never touched the ball: the page went back in the history of the browser, and with it the test. The picture dictionary lost the tap after a swipe in 3 of 3 runs, and 75 planted faults of its own row had not shown it.
- **Went wrong, on GitHub:** WebKit had seen two of the rows for the first time, and the first run had about 26 red tests. Most were a test that knew one browser or one font. Three were real: a large picture with the wrong layout, a language that one saw by its colour only, and a change from day to night that worked out 29 tiles of which one sees two. The last one looked like a slow machine, and it was that too: the same look took 116 ms on one runner and 234 on another. To take parts of the page away and measure again found it in one step.
- **Picture:** `docs/plans/train-4/fantasy.jpg`, `docs/plans/train-4/rstr.jpg`

### FIX-F: what a stranger looks for first
- **Changed:** select, checkbox, radio, link, danger button, search, alert and table, on native elements, drawn in 14 looks. Four of the eight have no code at all: the browser does it.
- **Decision:** danger is a form, a word and a place, not a colour, because in ten looks the red is taken. Each look has one form that no other control of it has: the thick line in a look of hairlines, the frame with no body among bodies. Lost: a red for danger in each look (it would mean two things), and a second tap that confirms (a sheet does that). A radio is round in each look, also in those that have nothing round: a stranger reads round as "one of many". Lost: a square in the looks with square corners.
- **Numbers:** 31 guides with those of `main`, 0 known gaps (`ui/guide-check.mjs`), 28 pairs that look alike (`docs/plans/ds-2/prove.mjs`), 23 planted faults for the new rules (`ui/tests/front-check.spec.ts`).
- **Went wrong:** the first round of the drawings had 200 faults in the front check, and a part of them were of the check itself: it measured words under the head of a table that it had scrolled. A select is read only for the browser, so six looks drew it with the broken line of a field that one cannot change. A lens lay on the word of the search in two looks, and the check did not see it: it does now. Two fresh readers: one looked at 28 pictures and found that "Keep them" looked switched off in wado, that the danger of fantasy was the main button without its gold, and that visited links were gone in grey (they have a dotted line now). The other one filled in a form in five looks and found a message that moved the button away from under the finger, and a focus frame of the table that lay under its own head. When the parts came into the group "Form" of step FIX-AB they looked like guests: other labels, other errors, another ground. The select and the search have the form of the field of each look now. A last look by eye found grey words on black in eightbit, for a select with nothing chosen that is wrong: the check had only tried it with a word chosen. And in the same look a finger could not empty the search while it had the focus: a script that filled in the form found it, no picture did. The eight sheets made a change of look a tenth slower on the board (median 118 and not 107 ms, corrected for the machine, two runs each); the grid does not carry them now.
- **Picture:** `docs/plans/fix-f/looks.jpg`

### FIX-CD: the rule for pictures, and one order for each part
- **Changed:** two rules in the front check, `picture` and `order`; a line `order` in seven contracts; eight looks drawn again where they broke a rule; the example looks of `design/` too.
- **Decision:** a picture says something when a value or a state changes it, and the check finds that out by itself: it takes each drawing away, then gives the part each value. Lost: a list in which each look says what its pictures mean, for nobody would check the list; and a limit for how strong a look may be, for ram is at full strength in 14 of 20 parts and is one of the best. "Looks like a control" is three signs that one can measure: a box with an edge of its own, a disc beside a slider, three equal discs.
- **Numbers:** the first run found the four things that the review names (the knob of grv, the ring of scifi, the holes of esc, the plus of ram) and more: the swatches of esc, and the number of the pager in esc, which stood in a raised disc like the buttons under it. rdr had six pictures that say nothing on a phone, now three. The faults of the three looks that wait for a new drawing stand in a list, each with its row.
- **Went wrong:** the first rule for the order wanted all items on one line. The telegraph of an example look in `design/` has Low, Mid and High on an arc, and it was right: now the middles count. Four corners of a frame were a picture at first. A fresh reviewer found that the check looked at the phone and at the day only: on a wide screen rdr, grv, rcl and academy had four or five. It also found a word that was cut on a press and a wave through a word that is off, both new from the repairs. The last run found one false alarm: an example look has a small clock in each of three rows, and three equal discs were three fields to hit. A disc in a row of a list is the mark of its row now.
- **Picture:** `docs/plans/fix-cd/looks.jpg`

### LIB-SWIPE: a page that scrolls under a finger, and names that can be read
- **Changed:** radar and bloom have a form for pages that scroll, `data-swipe="page"`; the names of the sphere cover no mark and no other name and never jump; a quick stroke takes the next tap away in no part any more, also in a part that the app draws; hidden controls press nothing when they come back.
- **Decision:** the form for a page listens to the `click` of the browser and gives it every swipe (`touch-action: manipulation`). Lost: `pan-y` and a part that measures the finger itself. With `pan-y` a finger that goes 60 px across and then 200 px up scrolls 0 px, now 160; and a part that measures would turn a mark when a finger only stops a page that still runs.
- **Decision:** a name has eight sides, keeps one while the ball turns, and goes when there is no room. Lost: a name that changes its side at once, which is a jump of up to 93 px, and a line from a name to its mark.
- **Numbers:** marks under a name in each picture of the garden at 390 px: 5.4 to 8 before, 0 now, with 8 names in both (1800 pictures, four looks). The old and the new files of radar and bloom without the option: 1403 lines of log, equal (`docs/plans/lib-swipe/equal.mjs`). Taps after a quick stroke in parts that the app draws: 0 of 8 before, 8 of 8 now.
- **Went wrong:** the first form of the names let the name of what is chosen stand up to 79 px away, and in 29 of 54 choices it was nearer to another mark; a reviewer who did not build it saw that, and that it blinked up to three times on its way. The same reviewer found the days of the thread broken on the documentation, which no test had looked at. A test of the sphere was red by chance for days: it stroked a ball that was never drawn, and the browser went back a page.
- **Picture:** `docs/plans/lib-swipe/names.jpg`

## 2026-12-25

### EN6: the storage engine learns from the app that it came from
- **Changed:** `engines/storage/` has the four changes that ram made in its own copy: a connection that nobody has is closed, a third tab gets its message, and an error has the reason of the browser. No change in `ui/`.
- **Decision:** the code of ram comes in as it is, but for one line that the strict type check refused. Lost: a longer time before the message for a third tab; a person would look at an empty page for that long.
- **Numbers:** eleven planted faults, each found for its reason (`docs/plans/en6/faults.mjs`). In a real Chromium seven of twelve questions have another answer than on the old file (`docs/plans/en6/browser.mjs`). ram on the new file: 31 scenes of its data equal, 25 planted faults found (`docs/plans/en6/ram.patch`).
- **Went wrong:** the real browser showed a price that the list of ram did not name: an open that is only slow to begin its upgrade, more than 4 seconds, now gets the message of a blocked one. A fresh reader found two more ways to it than the maker had named. The browser says the same in all cases. It is named in the interface file and not repaired.
- **Picture:** none: an engine has no look.

### CPU-6X: a search in 500 terms, in Safari
- **Changed:** one rule of the glossary for the strip of letters, when the marks come, how a plain text is folded, one number format in the full filter; the two speed tests of these parts.
- **Decision:** the cause goes, the limit stays. Lost: `content-visibility` on the sections, which would spare layout too, but then the browser guesses the height of what nobody saw yet, and a jump to a group must land on its name.
- **Numbers:** the first night of WebKit on GitHub had 443 ms with no brake on the processor (limit 400). In WebKitGTK the turn from hidden to shown took 940 of about 1,000 ms, and 1 ms with the rule away. Slowest search of a round: 915 to 1,817 ms before, 93 to 168 after. Chromium at CPU 6x: about 220 ms before and after, the others 6 to 29 % less. Old and new give the same 60,000 folded texts and the same place and style of 4,404 elements.
- **Went wrong:** the test had looked like noise, for it was red on slow machines and green on others. The same search with the same code took 529, 241 and 237 ms in Chromium within minutes, so there the time was half the machine; in WebKit it was the part. A first version of the test was red when the machine was too slow to judge, also with good times: now the correction only has a most. A first number for Chromium, half the time, was noise too, and a quiet machine took it back. A fresh reviewer found that the terms after the first 60 had no words at all until their marks came, and that the first version of this change made that longer: the words are there at once now.
- **Picture:** none, nothing on the screen is different.

### DOCS-FIX: faults that only a second site finds
- **Changed:** 12 repairs in parts, looks and the board, and the words of Install and three guides. The list came from the workers who put the library into the portfolio and into a handbook.
- **Decision:** the card lets the page go on when it has nothing to scroll. Lost: to hold the page only when the card has more than its room, for that needs a script. The list of the filter rail closes when its rail is gone, and the browser says when that is (`IntersectionObserver`). Lost: a comparison with the window, which does not see a box that scrolls.
- **Numbers:** 18 new tests; 16 are red on f5986194. The one for the row of the filter rail guards a repair of LIB-SWIPE and is red with the rule from before it; the one for high contrast guards the new cross. esc by day faded for 2.2 s on a dark device, now 0. The first form of the test for the frames found 1 of 9 places, for the tiles still had an earlier look; now it opens a page for each look and finds all 9.
- **Went wrong:** the first cross was not there in high contrast, was 14 px to tap in rstr and tube, and the first repair of the sheet left `checkVisibility()`, which the same old browsers do not know. A reviewer who did not build it found all three.
- **Picture:** `docs/plans/docs-fix/1280.jpg`, `docs/plans/docs-fix/390.jpg`

### TRAIN-6: a note that took a tap
- **Changed:** `ui/lib/toast.js`: a finger that is down beside an open note goes through it until its click.
- **Decision:** the note is left out for that one tap. Lost: a test that waits until the note stands still, for a person does not wait; and a note that takes no finger while it slides, for a finger can go down in the slide and up after it.
- **Numbers:** in a window 340 px high the tap was lost each time, with a mouse and with a touch; now it is heard. The page of a standard part: 89.47 kB, limit 89.5.
- **Went wrong:** a test in WebKit was red now and then for days and was taken for chance. Only when its message named the events did it say what happened. How the note came over that button in a high window is still not known. A second one, "ResizeObserver loop" in the documentation, was in `main` since the site was made; a sheet that comes late on purpose shows it each time. The first recorder for it measured inside the callback too, and so made the fault that it looked for.
- **Picture:** none, nothing on the screen is different.

### NOTE-TAP: two fingers that the browser had no use for
- **Changed:** `noThrow()` in `ui/lib/core.js`: two fingers to the side take no tap away on a place with `touch-action: pan-y`.
- **Decision:** the part asks if the place allows `pinch-zoom`, when the finger comes down. Lost: to hold two fingers each time, for that takes the zoom away; and to hold them up and down too, for Safari may scroll there.
- **Numbers:** Chromium 159, 13 ways of one or two fingers: on `pan-y` the tap after a stroke of two to the side was lost, now it is heard. On `pan-y pinch-zoom` the zoom of each way is the same number before and after (`docs/plans/note-tap/ways.mjs`). 2,000 rounds of random touches to both files differ only in the case that was meant (`docs/plans/note-tap/equal.mjs`). The page of a standard part: 89.43 kB, limit 89.5.
- **Went wrong:** the old test left this case out with the words "there two fingers are of the browser". That was true with `pinch-zoom` only, and the test had none. The first form held two fingers that went up, when the first px went to the side; a reviewer who did not build it found that.
- **Picture:** none, nothing on the screen is different.

### LIB-SHOP: the two parts of a shop
- **Changed:** tiles (a row of things, and one place under it where the whole of one opens) and gallery (a large picture and small ones), from the site shomen-sports, in 15 looks, light and dark, each with its guide.
- **Decision:** the gallery is made of the parts choice and sheet; the library writes no picture. Lost: a gallery with a dialog and a choice of its own, and a library that fills the sheet, which would make markup that only the app knows. The sheet and the buttons in each look are the ones that were there. The small pictures are equal squares, as Pedro chose for the site; the large one is whole.
- **Numbers:** 36 of 38 planted faults found (`docs/plans/lib-shop/faults.mjs`). The front check: 0 faults in 15 looks and the starter. WebKitGTK 2.52: 15 looks, 0 faults (`docs/plans/lib-shop/webkitgtk.mjs`).
- **Went wrong:** the first drawings had 75 faults in the front check: a focus mark that nobody saw, a pressed picture that looked as at rest, a panel higher than its tile on a wide screen. In ram the chosen picture was smaller than its neighbours, and only the test for equal squares saw it. Then a reviewer who did not build it broke the parts in 15 ways while all tests were green: an entrance animation that keeps its last picture froze the page, the tiles of a long name lost their line, and on a slow line the old picture came back under the new words.
- **Picture:** `docs/plans/lib-shop/contact.jpg`

### LIB-LEARN: the reading parts of a course site
- **Changed:** eight parts from learning, in 15 looks and the starter, light and dark, each with contract, guide, examples and one file of drawing for a look (`reader.css`). The report of the site counted eight and the list of the run seven: seven have code, and questions is a contract with none.
- **Decision:** the drawer is a part of its own and no sheet, because the same element is a list in the page on a wide screen and a native `dialog` cannot be both. Questions are made of the disclosure, so there is no second thing that opens. The layout went into the library, four small files with no colour: in the step before, the same layout stood in each look. Lost: a fade at the edge of a wide drawing, as the site has it. It takes the contrast from the words that stand in it; a line at the side with more says the same. Lost: focus moves for each reader. A heading gets it only when the app wrote `tabindex="-1"`, so the site stays as it was.
- **Numbers:** 53 tests in Chromium, 46 of 46 planted faults found (`docs/plans/lib-learn/faults.mjs`), 0 faults of the front check in 16 looks for the eight parts, in Chromium and in WebKitGTK 2.52, 7 planted faults for what the check asks of them.
- **Went wrong:** the first drawings had 89 faults in the front check: words too weak under a finger in two looks, a focus frame through the question over it in four, a sun that stood outside its button in tube. A part of the 89 were of the check itself, which had never seen a panel that is open and no dialog. The theme button of the site writes `data-theme`, and no look here reads that: it would have turned nothing. One planted fault was no fault (the library marks the place again by itself), so it is another one now. A fresh reading of the finished code found 25 things more. Some came along from the site: two buttons for one drawer gave the focus to the wrong one, a second copy in the same moment kept the word "Copied" for ever. Some were new here: with no script a reader showed nothing at all, a wide drawing kept its stop for the keyboard after the window grew. The last check, in WebKitGTK, found what no Chromium shows: in a shadow root WebKit does not see it when something deep in a `:has()` changes, so a group of the drawer never folded, and a round corner takes the colour of the side beside it, so the edge of a wide drawing said "more" on both sides in three looks.
- **Picture:** `docs/plans/lib-learn/sheet.jpg`

### FIX-E: the right size of the controls
- **Changed:** 47 tiles in 11 looks. Buttons, choices, fields, switches and handles are as large as their job; the looks keep their colours, forms and pictures.
- **Decision:** the character moved out of the size: into the texture, the edge, the type and the motion of a small control, and into a drawing beside it. Lost: one size for all looks, which would make them alike, and the first idea for the free room in the field, a very large label, which made the name louder than its value in seven looks.
- **Numbers:** a row of three is 44 to 57 px high and was up to 143; a number field 45 to 64 px and was 92 to 142; no target is under 44 px (`docs/plans/fix-e/README.md`). Ten known faults with long words and with right to left went away on the way.
- **Went wrong:** the first round had 0 faults in the front check, and four looks had lost what made them: minimal its large word, rcl its globe, eightbit its people, esc its water. A check cannot see that; a fresh art director did. A second one found the field of rcl still empty. And after both the browser tests found what neither of them could see: a line drawn as a part of a button was wider than the button in two looks, the crab of rlx waited 6 px out of its tile, Send in the group "Form" of wado was too high, and in esc the text caret stood in a round corner and left a strip of another colour.
- **Picture:** `docs/plans/fix-e/minimal.jpg`, and one for each other look beside it

### TRAIN-7: ten names more on each page
- **Changed:** four branches in one: two fingers in `core.js`, the parts of a shop, the reading parts, the right sizes. Made here: `ui/docs/build.py` writes the sentence of each look one time and no more in each page script.
- **Decision:** the limit of a page stays, and what nobody reads goes. Lost: shorter comments in `core.js` once more, for that gives a few bytes and each app would have to take the file again.
- **Numbers:** the page of a standard part: 89.47 kB on `main`, 89.56 after the merges, 88.95 now, limit 89.5 (`lib-docs.spec.ts`).
- **Went wrong:** the 15 sentences were in each page script since the site was made, and two steps before this one cut comments to stay under the limit.
- **Went wrong:** one test was red on GitHub by chance, and it was right: the example of `continue` lost the last page of a person who left before `hashchange`. In Chromium 10 of 80 such runs lost it, after the repair 0 of 200.
- **Went wrong:** the lower field of minimal did not fit its tile in Safari, up to 11 px, and no check in Chromium could see it: only WebKit counts the empty part of a line of letters.
- **Picture:** none of its own: `docs/plans/lib-shop/contact.jpg`, `docs/plans/lib-learn/sheet.jpg`, `docs/plans/fix-e/minimal.jpg`.

### GATE-5: five minutes for the check of an app
- **Changed:** no part of the library. The check of a pull request has a limit of 5 minutes in each app, and the drift page shows the time of each one.
- **Decision:** above the limit is a fault to repair, and the check stays green. Lost: red, which would hold the repair too, and which one clears fastest by taking a test out. The time is corrected by a fixed piece of work on the same machine. Lost: the time as it is, for GitHub's machines differ by up to 1.9 times, and a correction of the whole time, for a download does not get slower with the processor.
- **Numbers:** before, in the night of 25 December 2026: fnt 2 minutes, ram 3, rdr 4, groovebox 7 to 8, wado-ryu 7 to 9, rstr 9 to 10 (`docs/plans/gate-5/README.md`). The toolkit's own check: 16 minutes before, 11 after (longest job 921 and 646 seconds, runs 51701636665 and 51707810929); 9 were expected. GitHub gives machines of at least five kinds: the same work in JavaScript took 2.2 seconds on the quickest and 4.6 on the slowest, and the yardstick 0.37 and 0.68 (`docs/plans/gate-5/README.md`).
- **Went wrong:** the first plan corrected the set-up too, took the middle of five runs, in which three small changes hide a long check, and gave the roll-out in an order that would have put the slowest app on one machine. A fresh reviewer found all three. The old rule for more machines could not meet the new limit: two halves of 250 seconds had to stay on one. A second reader found that a server which the tests leave running made the machine look 1.78 times slower, so a slow check could call itself quick; the quicker of two times counts now.
- **Picture:** none.

### LIB-KEYS: five quiet faults
- **Changed:** `edit-list.js`, `core.js`, `touch-pad.js`, `meter.js`, `finder.js`: a held key, the way back of the browser, a pad that goes away under a finger, the level that a screen reader finds, one `scroller()`.
- **Decision:** the way back is repaired in `core.js` for each part, not in the slider and the dial alone, for the touch pad had the fault too. The reset of a form went there with it. Lost: a `ResizeObserver` for a pad that goes away, for it says nothing when the pad goes in the task of the touch.
- **Numbers:** the page of a standard part: 88.96 kB before, 89.12 now, limit 89.5. The reset of a form was written five times and is there one time (`docs/plans/lib-keys/README.md`).
- **Went wrong:** the two copies of `scroller()` did not agree, and nobody had seen it: in a page that scrolls its body a jump in the glossary moved nothing. A reviewer who did not build it found that the first repair of the touch pad kept its frames going after `stop()`, and that a meter could come back with an old level.
- **Picture:** none, nothing on the screen is different (`docs/plans/lib-keys/equal.mjs`).

### LIB-PAIR: the first px of two fingers
- **Changed:** `noThrow()` in `ui/lib/core.js`: two fingers with no zoom are held until their way is clear, and not only when their first px goes to the side.
- **Decision:** 5 px more up or down than to the side gives them to the browser. Lost: to hold every stroke of two fingers, for that takes a scroll away.
- **Numbers:** 20 taps for each of eight directions: 0 of 20 for six of them before, 20 of 20 for all now (`docs/plans/lib-keys/first-px.mjs`).
- **Went wrong:** the tests of NOTE-TAP began each stroke to the side with a clean first px. A hand does not.
- **Picture:** none, nothing on the screen is different.

### DOCS-FAULTS: the documentation as a visitor sees it
- **Changed:** ten parts are live in all looks on their pages; the scripts go out without comments; an example is a guest that stores under its own names and does not move the page; the search knows the names of other kits.
- **Decision:** the switchboard's own code dresses the ten, and a page gets only the second style file that it needs. Lost: one file with all styles, 5 kB more on each of these pages.
- **Numbers:** the page of a standard part 83.2 kB, before 89.2, limit 89.5 (`lib-docs.spec.ts`). 12 of 20 common names found no part before, 0 now.
- **Went wrong:** the first live tiles had no styles in 14 of 15 looks, and the test said they were dressed: one shared class was enough for it. Then a change of look threw the text and the pictures of the app away. A picture showed both.
- **Picture:** none of its own; each page of the ten, in each look.

### TRAIN-8: tests that asked before anything was drawn
- **Changed:** 35 test files wait for a drawn picture after a change; a way to make frames late on purpose; two branches, LIB-KEYS and TOOLS-1; three guides say what the library does itself.
- **Decision:** the same time as before and two frames on top, in one place. Lost: longer times, which only make the chance smaller, and a tolerance, which asks for less.
- **Numbers:** with whole frames late 24 tests were red. In WebKitGTK a tap on a tile that was not drawn yet was lost in 4 of 415 loads, with the wait in 0 of 300.
- **Went wrong:** three Safari runs in a row found one such test each, and each looked like chance. The first shim made single callbacks late, which no browser does, and had 45 red. In two places the new wait was wrong itself, for they look in the middle of a motion.
- **Picture:** none, nothing on the screen is different.

### TRAIN-9: what two apps wrote down when they took the parts
- **Changed:** the second part of LIB-KEYS (its own block above); `core.js` in three files; `drawer.js`, `reader.js`, `contents.js`, `copy.js`, `tiles.js`, `sheet.js`; a second form of the disclosure, with a button at any place.
- **Decision:** what few parts use goes out of `core.js`, and an app that calls `noThrow()` itself changes one line. Lost: a line in `core.js` that gives it on, for then each app carries the file again. The drawer makes the page behind it dead only when the app names it (`data-behind`). Lost: always, for the opener can stand in that page and the drawer too.
- **Numbers:** `core.js` 13.4 kB before, 8.3 after. The page of the shop: 158.6 kB of gzip before, 156.9 after, on a copy.
- **Went wrong:** a fresh reviewer broke the first draft in five places: the drawer gave back a page that the app itself had made inert, or that a second drawer still held; it took the button of a disclosure for the head of its group; a box that only hides what is too wide counted as a pane; a tile in a shadow root did not see the drawer. The sheet called `isSeen()` and did not import it: neither the reviewer nor the 109 checks of the shop saw it, the test of the sheet on GitHub did. The stand-in for `checkVisibility()` from the site called a button in a closed list seen, in a browser of today.
- **Picture:** none, nothing on the screen is different.

### DESIGN-MD: each look as one file for an agent
- **Changed:** nothing in `ui/`. Beside it, `design/md/` has one DESIGN.md for each of the 15 looks, in the open format of Google (github.com/google-labs-code/design.md, version alpha), and a page for a stranger.
- **Decision:** a program makes the files, and nobody edits them, so they cannot say another value than the look. Lost: files by hand, with better sentences and old values after the next change; and a place in the folder of each look, for `ui/fronts/` is what an app takes. What the format has no field for (shadows, gradients, sizes that grow, curves of the kind `linear()`) stands in the text, under its name.
- **Numbers:** 15 files, no error in Google's linter. 617 values of the parts are the same as what Chromium computes (`docs/plans/design-md/beside.py`).
- **Went wrong:** the first reader of the CSS had 11 values wrong of 640: it passed over the rules that hold only at some sizes, so it gave rlx the type of a large tile. The browser showed it. Now it says nothing where the size decides. And the linter says nothing of a second name of a colour that leads nowhere, so a test of our own looks at that. A fresh reviewer found that two values of the night were lost, that a list under "Never" said the opposite of the look, and that rlx has a pair of 1:1 by night which the file called a promise.
- **Picture:** none, nothing on the screen is different.

### DS-5: a name and a version of its own
- **Changed:** no part and no look. A command builds the library as a folder for strangers, with a version, a changelog, a backlog and seven other texts; `take.py` reads an unpacked folder.
- **Decision:** this repo stays the source, and a public repo is filled from it. Lost: tags on this repo, for a stranger would get all the other tools; and an npm package, for it hides the files. The folder has the paths of the source, so each part is the same byte for byte. Lost: shorter paths. Pedro picked the name armory.
- **Numbers:** 36 standard parts, 30 instruments, 5 looks to take; 1,906 files, 12.5 MB, built in 3 seconds (`ui/product/build.py` at 8279f4d).
- **Went wrong:** a fresh helper installed three parts from the README with no question, and found 15 faults all the same. In dark mode the parts were black on a white page. The page let one wait for an event that a slider never sends. VERSIONS said that new markup is no break, and a line above it said that it is one. Then a reviewer who did not build it found that the first build emptied its folder when the disk was full, deleted a note that lay in it, and sent the link to the source to armory. Now it writes only into a new folder or into a clone with nothing open.
- **Then 0.2.0:** the ten looks of the apps too, 15 in all, 3,679 files, 22.0 MB. Decision: a sign that is not ours is replaced while the folder is built, and the look here stays. Lost: a change of the look itself, for the app has the sign. One look had the emblem of a karate style, one named an app that is not public, and one had an Apache licence as a link only.
- **Went wrong too:** alone the new test was green, and in one process with the others it was red: two files are called `build.py`.
- **Picture:** `docs/plans/ds-5/stranger.jpg`, `docs/plans/ds-5/stranger-2.jpg`.

### LOOK-GEN: make your kit
- **Changed:** no part and no look. A page, `ui/make/`, on which a person draws a kit of their own and takes it as a zip. First from the starter alone, and on the same evening from the real drawing of all 15 looks, with effects.
- **Decision:** in a real look a colour turns its hue and holds its luminance. Lost: a list of pairs to measure, for nobody can write it for forty colours in pictures; and any colour as a person wants it, for a yellow in the place of a dark red is an ochre now, and the page says so. An effect is a variable in front of the layers that the look draws, so it lies under the words. Lost: a layer over the whole card, which takes contrast from each word. In the zip the look stands beside the library, for an update would delete it.
- **Numbers:** 16 drawings, 42 parts to take, 10 live on the page, one file of 2.9 MB. The last 200 random kits, by day and by night, had no word under 4.5:1 (3:1 from 24 px) in pixels (`ui/make/sweep.mjs --from 23`). A finger that drags over a card that tilts costs 8.5 ms of a frame at CPU 4x (`ui/make/speed.mjs`). With no effect a kit has the rules of `take.py`, in each look (`ui/test_make.py`).
- **Went wrong:** in the first version the tests of contrast measured the formula against itself; a reviewer painted all buttons grey and they stayed green. Since then the colours are read from the browser, and for effects from pixels. The pixels found what no formula had: grain that lifts the ground at night, metal that goes the wrong way on a coloured tile, a glow that takes the edge of a switch. The first speed test dragged a finger beside the cards and was fast. A second reviewer looked at 30 kits by eye and called ten ugly that no measure had seen: smooth gradients on pixel art, a glow like dirt, tabs in boxes. A button that tilted turned away from the pointer and lost up to a third of the clicks near its edge. What was not good on a drawing is now switched off for it.
- **On the way, the switchboard:** a change of look had become slow with DS-GROUPS, and nobody saw it, for the test was still green. All tiles were in one root, and each was dressed in the frame of the tap. The far ones wait again (`ui/gallery/board.js`). The look rstr with the sphere in view, processor six times slower, corrected: 208 and 227 ms before, 137 ms after, on one machine; the limit is 200. Lost: to leave out only the layout of the far tiles, or to dress them outside the document; each gave about a tenth.
- **Picture:** `docs/plans/look-gen/page.jpg`, `docs/plans/look-gen/kits.jpg`.

### DS-GROUPS: groups by purpose, not by origin
- **Changed:** 66 parts in eight groups in place of two, in the documentation and on the board. The group is one field of each contract; no file moved.
- **Decision:** the kinds that come back in the public systems with groups: input, navigation, layout, data, feedback (`docs/plans/ds-groups/README.md`, nine systems read, four of them have no groups). Lost: a group for the app that a part comes from; "Learning", for no system has it; the twelve parts on one screen of the board, for they belong to six groups. The board has one shadow root for all dressed tiles; a root for each group lost, for a change of look would have been six steps.
- **Numbers:** 2 groups before, 8 after, the longest 15 parts. A change of look with the processor six times slower: the corrected median 99 ms, 102 before, on one machine that was too slow for the test to judge. The 12 first parts and the 29 instruments in 15 looks, by day, at one size: no style and no place in a tile is different from the board of before (the 12 tiles of the plain set were not compared). A fresh reader found five parts of five in the menu, two of them at the second place.
- **Went wrong:** a field with the name `group` was there already, in eight contracts, for the front check. The first draft of the page jumped by 44 px on a slow machine, for the names came in after their tiles. A rule of the board for `[data-name]` moved seven parts that have an attribute of that name: the tests did not see it, a comparison with the old board did. The colours of a look reached the names of the groups and the switch of the sound. Fields that now stand on the first screen showed an old fault of the browser, one step of colour beside the rest of a gradient.
- **Picture:** `docs/plans/ds-groups/before-after.jpg`.

## 2026-12-27

### AR-18.1: the base of the parts of a desktop app
- **Changed:** `menu`, `popover` and `tooltip`, a dense size for a mouse, and one list that says which look does not draw what yet. Drawn in rcl alone.
- **Decision:** one look first, and the 14 others after Pedro has seen it. Until now a part came into all looks at once; the price of one look first is the list, `ui/lib/undrawn.json`. One script finds the place of each box; lost: the anchors of CSS, which would have been a second way to test.
- **Numbers:** 52 tests of the behaviour, 45 planted faults in the library and 17 in a look or in its list, each found (`docs/plans/ar-18/faults.mjs`, `ui/tests/front-check.spec.ts`). The same list of 12 rows is 600 px high for a finger and 400 px dense (`docs/plans/ar-18/desk.html`).
- **Went wrong:** for one frame after a box had opened, Escape belonged to nobody, and a drawer under it closed too; a test that pressed the key at once found it. The first dense drawing had letters of 11.5 px, under the least size of rcl; an old test found that. The front check had passed over a part beside the board that a look lacks, without a word: nobody had needed that case before. A fresh reviewer found three errors that the 38 first tests had not: a level below that went out of a low window, a tooltip on the button of a menu that threw an error, and a menu from a button in a box that closed both. Four old tests were red on GitHub after that: three did not know the new tiles (one found a second chosen item, one lacked their names, one clicked items in a closed menu), and the front check found four tiles whose dense size nobody measured. They hold a field or a button and have names of their own; now they are measured.
- **Picture:** `docs/plans/ar-18/phone.jpg`, `docs/plans/ar-18/sizes-1280-light.jpg`, `docs/plans/ar-18/menu-1280.jpg`

### AR-19: five small faults
- **Changed:** the danger button of eightbit has 10 px over and under its words; the look rcl names the case `rcl` and not `brain`; the token sheet takes the margin of the page around it from `--sx-margin`. In the demo of AR-18.1 the search field has the whole line on a phone, and no piece of its picture is cut.
- **Decision:** the page that holds the sheet gives the margin. Lost: another formula in the sheet, which would be right for one page only. With no property the sheet is as it was.
- **Numbers:** clear between the words and the inner frame in eightbit: 0 px with two lines and -4 px with three before, 6 px now (`ui/tests/board-eightbit.spec.ts`). The search field at 390 px began 46 px after the edge of its line, now 0 (`ui/tests/lib-hang.spec.ts`).
- **Went wrong:** the button was right on the board of this repo, where its words have one line at 1280 px. The narrower tile of the site showed the fault.
- **Picture:** `docs/plans/ar-19/1-danger.jpg`, `docs/plans/ar-19/5-search.jpg`

### AR-18.2: toolbar and long form
- **Changed:** `toolbar`, a row of tools with one stop of the Tab key, where what does not fit goes into the menu of AR-18.1 and comes back; and `form`, groups of fields in one column or two, with a list of errors that has the focus after a wrong form is sent. Drawn in rcl alone.
- **Decision:** each tool stands two times in the markup, and one of the two is shown. Lost: to move the node into the menu, which takes it from an app that draws its page itself. The list of errors is a named group and no alert; lost: the role of the W3C tutorial, for the pattern alert says that an alert does not move the focus, and here it moves.
- **Numbers:** 33 tests of the behaviour, 46 planted faults in the library (`docs/plans/ar-18/faults-2.mjs`) and 6 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** the first drawing had the error of a field nearer to the next label than to its own, a dashed line under the red one of a select, and in the menu the room for a tick that nobody saw: the picture showed it, no check did. Three of the planted faults were missed at first, so three tests were too weak. The new step of the front check cut its pictures at 600 px and told of a button with no state that had one. The check of what goes public stopped an example with an address of a mail. A fresh reviewer found one error that the 27 first tests had not: after one use of the menu the row had no stop of the Tab key, for the tool that the item clicks took it. The same reader found that a form in a small dialog had no width; its columns now ask for no size of the form.
- **Picture:** `docs/plans/ar-18/phone-2.jpg`, `docs/plans/ar-18/form-1280.jpg`

### AR-18.3: tag, and search and pick
- **Changed:** `combobox`, a field where letters make a list of hundreds shorter and one is picked, with its value in the form, also when the app finds the answers slowly; and `tag`, a short word that a person can take away. Drawn in rcl alone.
- **Decision:** nothing is marked by itself, and words that are no answer stay and are an error. Lost: to take the first answer, which sends what nobody read, and to empty the field, which hides what was wrong. The first plan of the library said to take this part from another library and not to write it; the plan of AR-17 decided for one of our own.
- **Numbers:** 30 tests of the behaviour, 53 planted faults in the library (`docs/plans/ar-18/faults-3.mjs`) and 6 in the look (`ui/tests/front-check.spec.ts`), each found. A letter with 500 answers took 34 ms at the most with a processor four times slower (`ui/tests/lib-combobox.spec.ts`).
- **Went wrong:** six planted faults of the library and one of the look were missed at first, so those tests and one rule of the check were made stronger. For a seventh its line looked as if it did nothing, and it went; another test then showed that Escape was lost in a list that closes and opens in one frame, and it came back. The front check called the words of the open list cut, by a tile that does not cut it. The pictures showed three things that no check did: the red line of the focus on the label, large letters in the dense size, and a list that ended on a whole row, so nobody saw that it goes on. On the board the cross of a tag, 44 px for a finger, stood 7 px out of its tag; the tag has that height itself now, and its ground is drawn lower. A fresh reviewer found two errors that 26 green tests had not: after the whole words of an answer the Tab key did not leave the field, and a long form that was sent wrong took the error of this field away.
- **Picture:** `docs/plans/ar-18/phone-3.jpg`, `docs/plans/ar-18/pick-390.jpg`

### AR-18.4: pick many, and the bar at the top
- **Changed:** `multiselect`, a field where some of hundreds are picked with a tick each, and all their values go out with the form; and `top-bar`, the head of an app, where what has no room folds into its button. Drawn in rcl alone.
- **Decision:** what is folded is the same element in the row and in the box, so each link is in the page one time. Lost: the pages a second time in a drawer, as other systems do. The values stand on the lines of one hidden field and become one entry each when the form is sent. Lost: a hidden field for each, for the library makes no node.
- **Numbers:** 36 tests of the behaviour, 74 planted faults in the library (`docs/plans/ar-18/faults-4.mjs`) and 10 in the look (`ui/tests/front-check.spec.ts`), each found. With 500 answers and a processor four times slower a letter took 38 ms at the most, and all 500 picked at once 36 ms (`ui/tests/lib-multiselect.spec.ts`).
- **Went wrong:** five planted faults were missed at first, and those tests were made stronger. The pictures showed four things that no check did: the tools stood beside the pages and not at the end of the row, an open button lost its words under the mouse, the browser's blue cross stood in the search, and "Ink, black, Ink, blue" read as four names, so a point stands between names now. A fresh reviewer found what 34 green tests had not: the button for none took away an answer that is off, the Tab key stopped on a list that scrolls (in `combobox` too), the letters after a pick with the mouse joined the old ones, and the box of the pages stayed open when an app took the click on a link. The repair of one rule of the look then took the words of the current page away while it was pressed; the reviewer found that too, and the check of a look asks for it now.
- **Picture:** `docs/plans/ar-18/phone-4.jpg`, `docs/plans/ar-18/top-bar.jpg`

### AR-18.5: the menu at the side, and breadcrumbs
- **Changed:** `side-nav`, the main menu of an app, that folds to a rail of pictures and lies over the page on a phone; and `breadcrumbs`, the way back up in one line. Drawn in rcl alone.
- **Decision:** the menu is a part of its own. Lost: a third state of `drawer`, as the plan had it, for a site to read would load the boxes of an app. The words of a row are the same element in full and as a tooltip in the rail. Lost: a second copy of each word.
- **Numbers:** 31 tests of the behaviour, 61 planted faults in the library (`docs/plans/ar-18/faults-5.mjs`) and 10 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** two planted faults were missed at first, and those tests were made stronger. The tests found four things before anybody saw them: from right to left in a shadow root the menu lay at the wrong side, a button that came later stayed away, a rule of an app brought the close button back, and the first step was cut with the last. A fresh reviewer found what they had not: with the resets of a real look the current page went to nothing beside a long name, a long first step pushed the page out, and the focus was lost in two places, when the menu closes in a shadow root and when it becomes a rail. The repair of the first one then cut the current page at widths between those of the tests, with nothing folded; the reviewer's second look found that, and a test goes through all widths now.
- **Picture:** `docs/plans/ar-18/phone-5.jpg`, `docs/plans/ar-18/side-menu.jpg`

### AR-18.6: many tabs, and the pages of a list
- **Changed:** `many-tabs`, tabs that are more than the row has room for, with the rest in a menu; and `pagination`, the pages of a long list, also when nobody knows how many there are. Drawn in rcl alone.
- **Decision:** the chosen tab comes into the row and the order stays. Lost: a row that scrolls, for nobody sees what is left. The two steps stand side by side before the numbers. Lost: one at each end, where the step "on" moves under the finger.
- **Numbers:** 26 tests of the behaviour, 56 planted faults in the library (`docs/plans/ar-18/faults-6.mjs`) and 10 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** five planted faults were missed at first. One of them took the chosen tab out of the row, which is the promise of the part: the test had compared the row with itself. The pictures showed what no check did: the words of the open button were gone while the mouse was on it, and the first sign did not stand on the margin of the page. A fresh reviewer found what 22 green tests had not: an app that draws the part again in its listener got an error, five places stayed five in a page that was wide again, a number in a hidden field stopped the form round it, and with the forced colours of Windows the arrows and the red points were gone. The first repair of the five places pushed the part out of a page with a margin; the reviewer's second look found that.
- **Picture:** `docs/plans/ar-18/phone-6.jpg`, `docs/plans/ar-18/pages-6.jpg`

### AR-18.7: dialog, and a panel beside the page
- **Changed:** `dialog`, a box in the middle that stops the page; and `side-panel`, more about one row beside a list that stays in use, or over the page where there is no room. Drawn in rcl alone.
- **Decision:** both stand on the code of `sheet`, and all three are the native dialog. A click beside a dialog closes it only when nothing is lost by that. Lost: a click beside it always closes, as in the sheet.
- **Numbers:** 63 planted faults in the library (`docs/plans/ar-18/faults-7.mjs`) and 7 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** four planted faults were missed at first. One of them was a true fault: a dialog that the app's own code opens for a button gave the focus back to another place. The tests found one more before that: after a second row took the panel over and the window got narrower, the focus went back to the first row. A fresh reviewer found what 32 green tests had not: a tablet that is turned while a question is open put the panel over the question, and the other way round Escape did nothing. It also found that an app that draws the box again got nothing, that a press on Escape closed the panel under an open native menu, and that the focus was lost behind a menu. And a test of the board had been green by chance since the step before: it pressed a tab that does not move, and saw the motion of a tile near it.
- **Picture:** `docs/plans/ar-18/phone-7.jpg`, `docs/plans/ar-18/before-after-7.jpg`

### AR-18.8: progress bar, and waiting
- **Changed:** `progress`, how far a longer job is, with a known or an unknown amount; and `waiting`, a sign and a line of words when nobody knows how long. A screen reader hears the start and the end, and not each step. Drawn in rcl alone.
- **Decision:** flat squares and no ring that turns; the one red square says where the work is. Lost: the ring that most systems have. A wait of less than a second shows nothing, and its end is said all the same. A full bar is not the end: the app says it.
- **Numbers:** 15 tests of the behaviour, 26 planted faults in the library (`docs/plans/ar-18/faults-8.mjs`) and 6 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** a bar that an app set back to 0 after a good end was filled again; a test found it. The script of the planted faults said "each is found" when no browser had started, so it asks for that now. Two faults were then missed, and their tests were made stronger. In the large form the sign stood beside the words and broke their line: the picture showed it. A fresh reviewer found an error that the tests had not: a framework that takes the part out left the loaded list marked as busy, so a screen reader could keep still about it for ever. The same reader found that in the high contrast of the system the bar and the sign were not there. On GitHub the tile of Waiting was 2 px too low for two lines of large words, at four widths.
- **Picture:** `docs/plans/ar-18/phone-8.jpg`, `docs/plans/ar-18/before-after-8.jpg`

### AR-18.10: rows to tick, and one line to act on many
- **Changed:** `pick-rows`, a frame round `work-table` with ticks; and `act-on-many`, the line that says how many and has the tools for all of them. Drawn in rcl alone.
- **Decision:** what is ticked is a list of values and no state of the rows, so it stays over a sort and over pages. The line is there with nothing ticked. Lost: a bar that comes and moves the rows under the hand.
- **Numbers:** 20 tests of the behaviour (`ui/tests/lib-pick-rows.spec.ts`), 70 planted faults in the library (`docs/plans/ar-18/faults-10.mjs`) and 6 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** the red of the focus had 2.4:1 on the pale line of the dark mode, and 3:1 is the limit; the check of the look found it. When a row with a ticked box was hidden, the work table took the focus to its box before the ticks could give it on; a test found it. A class of the new line was already that of another part, and drew a second hairline: only the picture showed it. A fresh reviewer found three errors that 19 tests had not: all of the list but one row, and then a list with no number, made that one row the ticked one; a missing hidden box let "all" take the ticks away; and the focus of the tick in the head was lost with its table.
- **Picture:** `docs/plans/ar-18/phone-10.jpg`, `docs/plans/ar-18/ticks-10.jpg`

### AR-18.9: nothing here, and a table for work
- **Changed:** `work-table`, a frame round `table` that loads, fails, is empty, and has a menu for each row; and `nothing-here`, words in the place of a thing that is not there. Drawn in rcl alone.
- **Decision:** it is a table and no grid, so a screen reader reads it in its own way. Lost: arrows from cell to cell. The buttons of 500 rows are one stop of the Tab key and share one menu. Lost: 500 stops, as the pattern of the W3C has it, and 500 menus.
- **Numbers:** 500 rows of 20 columns: the rows come in 0.2 to 0.4 s, a sort takes 0.2 to 0.3 s, the menu opens in 0.03 s; on a processor 4 times slower 1.0 to 1.7, 0.8 to 1.6 and 0.07 to 0.14 s (`docs/plans/ar-18/measure-9.mjs`). 16 tests of the behaviour, 51 planted faults in the library (`docs/plans/ar-18/faults-9.mjs`) and 7 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** the review found that the focus was lost when a row was drawn again under its open menu, or moved by the app. Before that: the browser leaves a head that has the focus half under a column that stays; and with the focus on the button of a row it moved the whole table to the side, though the button was in view. A test found the first, the check of the look the second.
- **Picture:** `docs/plans/ar-18/phone-9.jpg`, `docs/plans/ar-18/table-9.jpg`

### AR-18.11: a bar over a table, and the facts of a record
- **Changed:** `table-bar`, the search, the tools, the number of rows and the filters that are on in one bar; and `record-facts`, one record as names with values. Drawn in rcl alone.
- **Decision:** the filters that are on stand as words under the search. Lost: a number on the button "Filters", which takes less room and does not say which. The actions for ticked rows get the place of the search and the tools. Lost: a line of their own, which moves the table under the hand.
- **Numbers:** 16 tests of the behaviour (`ui/tests/lib-table-bar.spec.ts`), 42 planted faults in the library (`docs/plans/ar-18/faults-11.mjs`) and 4 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** a fresh reviewer found that "Take all away" took the tags of another list in the bar too, that the focus was lost when the app took a filter away later, and that with the names at the side a long value stood under no column. A test found that the bar took the number of the ticked rows for its own. The documentation could not say how to take a part that has a layout and no code: this is the first one.
- **Picture:** `docs/plans/ar-18/phone-11.jpg`, `docs/plans/ar-18/desktop-11.jpg`

### AR-18.12: state
- **Changed:** `state`, a word that says how a thing stands, with a sign for each of six kinds. Drawn in rcl alone.
- **Decision:** the form of the sign tells the kind, and the red is kept for a fault, so one finds the late ones in a long column. Lost: a filled label in a colour for each kind, which makes a table loud, and a dot, which only its colour tells apart. The part has no code: one attribute changes the sign.
- **Numbers:** six signs of 16 px. Of the 576 places of a sign that the check compares with no colour, the two that are most alike (fault and information) differ in 66; it asks for 40. 5 planted faults in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** in a narrow plain table "Late" stood as four letters, one under the other, for the drawing let the column shrink to one letter. The pages did not show it, for `work-table` keeps its words in one line. A fresh reviewer found it; the check of the look asks for it now.
- **Picture:** `docs/plans/ar-18/phone-12.jpg`, `docs/plans/ar-18/before-after-12.jpg`

### AR-18.13: help button, and split button
- **Changed:** `help-button`, a sign that opens a few words on a click; and `split-button`, a main action with the other ways behind an arrow. Drawn in rcl alone.
- **Decision:** the focus stays at the sign of the help, as the disclosure of the W3C and Carbon have it. Lost: the focus goes into the box, so a screen reader reads it at once, but the second press then closes nothing. In rcl the sign stands at the end of the line of the field, where a select has its own. Lost: beside the label, where 44 px for a finger make that row higher than its neighbour.
- **Numbers:** 23 tests of the behaviour, 28 planted faults in the library (`docs/plans/ar-18/faults-13.mjs`) and 5 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** the first box of the help ended 8 px to the right of the line of its field: a picture showed it, and the check from right to left found the same cause. So a box can now end where its button ends. A fresh reviewer found three faults that the tests had not: in a dialog a click on the words of the help closed them, a tooltip of the arrow hung under the main button, and an arrow stayed off when the app drew the part again while it was busy. When main came in, the dialog of AR-18.7 had a class of the same name in the look, and the sign was hidden: the check of the look found it.
- **Picture:** `docs/plans/ar-18/phone-13.jpg`, `docs/plans/ar-18/desk-13.jpg`

### AR-18.33: commands, and a tour
- **Changed:** `commands`, one field behind Ctrl K that finds each command and each page and runs it; and `tour`, small boxes that show a new person round. Drawn in rcl alone.
- **Decision:** the list is closed and the focus is back before a command runs. Lost: to run it first, for then a dialog that it opens loses the focus. A letter counts at the beginning of a word: "new" finds "New order" and not "Renewed". Lost: a guess that takes any letters in a row. In the tour the page waits under a veil, and the thing that is spoken of is clear, with the one loud line round it. Lost: a page that stays in use, where a press takes the thing away in the middle of a step.
- **Numbers:** 84 planted faults in the code (`docs/plans/ar-18/faults-33.mjs`) and 10 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** an Enter that was held on the button of the tour ran through all its steps, and one on "Done" began it again. When the app drew the button anew while the list was open, the command ran with the focus still in the closed list; six planted faults that no test found led to it. A fresh reviewer found that the tour stayed at its first step for ever when the app wrote the steps again as it heard of one, that the list jumped back under a hand that scrolled, and that the place in a text that one edits in the page was lost: a browser gives the focus back, and not that. And on the board "Next" in the tour changed the look, for the board listens to each element with that name; the name is `forward` now.
- **Picture:** `docs/plans/ar-18/phone-33.jpg`, `docs/plans/ar-18/desktop-33.jpg`

### AR-18.32: pick in levels, and product menu
- **Changed:** `pick-in-levels`, one field for a street in a town in a country; and `product-menu`, the way to the other products of a firm. Drawn in rcl alone.
- **Decision:** the open branches are the full tone, so the way reads as one dark track through the columns, and the chosen end has the red bar. Lost: a soft ground, which one has to look for. On a phone one level has the whole box. Lost: narrow columns that one pushes sideways. The products are words in a grid of hairlines. Lost: a coloured sign for each product.
- **Numbers:** 63 planted faults in the code (`docs/plans/ar-18/faults-32.mjs`) and 10 in the look (`ui/tests/front-check.spec.ts`), each found. No letter is smaller than 14 px, and `pictures-32.mjs` stops when one is.
- **Went wrong:** the list of products forgot too late that a person had asked for all of them: opened again at once, it still showed all. The browser tells of a close later, and of a quick close and opening not at all. So it is folded when it opens. A fresh reviewer found three more: closed and opened again, a level was asked for twice and its streets came double; a window that got narrow took the focus away; and a small field had a box of its own small width. The front check said "0 faults" of both parts, and it had not looked at one state of them: the line that names their states was missing. The planted faults of the look, which were not found, showed it. With the line it found four true ones: two words too weak under the mouse, a focus that came back by itself, and the same in the dense size. The list items of the products had no name, so the board put new ones beside the old, and the list had an empty item for each full one: only the test that compares the page of the build with that of the browser saw it. In the first pictures the squares had a grey ground: the mouse of the test lay over them.
- **Picture:** `docs/plans/ar-18/phone-32.jpg`, `docs/plans/ar-18/desktop-32.jpg`

### AR-18.31: button group, and time
- **Changed:** `button-group`, two or three buttons that answer one question; and `time-field`, a time that is typed or taken from those that are free. Drawn in rcl alone.
- **Decision:** the buttons are one block cut by hairlines, and while one works no other can be pressed. Lost: loose buttons, where one can press yes after no. The times stand four in a line on a grid, the full hours in the full ink and the others quiet, so one finds the hour first. Lost: one long column that scrolls. The input stays that of the browser, so a phone keeps its wheel. Lost: a text field that guesses.
- **Numbers:** 59 planted faults in the code (`docs/plans/ar-18/faults-31.mjs`) and 9 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** the box of the times scrolled by one pixel, for the lines at its edge hung over it. Nobody saw it, but the check could not tell a chosen time from the others any more, and two planted faults that were not found led to it. In the first pictures the field said "09:30 AM" and the box "09:30": the test tool sets the language of the page and not that of the browser. With a browser that is set as a person sets it both are the same. A fresh reviewer held Enter on a time: it took the time, and then sent the form two times. In a night the box came in at the morning, and a group in a place as wide as itself never heard that there was room again. On GitHub the board was red: the tile of the button group stood in the first row, and it was so high that the second row ended just above the fold, so nothing showed that the page goes on. The tile shows one group now, and not two.
- **Picture:** `docs/plans/ar-18/phone-31.jpg`, `docs/plans/ar-18/desktop-31.jpg`

### AR-18.30: error page, and used space
- **Changed:** `error-page`, for a page that does not open, with a second try on the spot; and `used-space`, "8 of 10 GB", with a line when it gets tight. Drawn in rcl alone.
- **Decision:** one flat block draws both. Twelve blocks make a wall across the page, and the one that is wrong is red: missing, shut, or fallen out of the row. Lost: a large 404, which says nothing to a person, and a funny drawing. Twenty blocks make the bar: ink while there is room, red when it is full, and one slab with no gaps when it is over the limit. Lost: green, yellow and red, which say nothing with no colour.
- **Numbers:** 44 planted faults in the code (`docs/plans/ar-18/faults-30.mjs`) and 10 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** after a good try the first words of the page came back, so a screen reader would have said "The fault is ours" at the moment when all was well. Chromium hung the fill of the native bar half its height too high, over the words. And a planted fault was not found, for the line that it broke was not needed: the line went. The reviewer found the worst one: 8.96 and 9.04 are both "9 of 10 GB", and with the same words nobody was told that it is nearly full. And the new tall tile stretched its neighbour on the board: a picture in another look, academy, went out of its tile, and only the tests on GitHub saw it.
- **Picture:** `docs/plans/ar-18/phone-30.jpg`, `docs/plans/ar-18/desktop-30.jpg`

### AR-18.29: several notes, and grey forms
- **Changed:** `several-notes`, notes over the page that each keep their Undo; and `grey-forms`, the shape of what comes in its own place. Drawn in rcl alone.
- **Decision:** an Undo has no time that runs out, and older notes fold under a button. Lost: some seconds more, and a fixed number of notes. The newest stands on top, so those that one is about to press do not move. The one loud thing is a red bar at the newest note, and each button is a field of its own on the grid. Lost: loose boxes with a shadow. The grey has the class of the real row, so both have one size. Lost: a shine that runs over it.
- **Numbers:** 68 planted faults in the code (`docs/plans/ar-18/faults-29.mjs`) and 9 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** three class names of the drawing were taken already, and the button to close showed two crosses: a picture showed it, and the check of the look was green. The new rule for the newest note could not fail: the line between two notes moves the words by a pixel, so the two always differed. Its planted fault told it. An Undo that takes time, pressed by mouse, left the focus in the next note, and that held all the others: a test that looked wrong was right. A fresh reviewer lost an Undo in three ways, all from one cause: a closed note was used again for the next one, and the app still held the old one. Enter that is held closed all notes. Grey forms round a component with words of its own wrote on them, and the page froze.
- **Picture:** `docs/plans/ar-18/phone-29.jpg`, `docs/plans/ar-18/desktop-29.jpg`

### AR-18.28: message to close, and app message
- **Changed:** `message-to-close`, a message in the page with a cross and a button that tries again; and `app-message`, one strip over the whole app that hears the network by itself. Drawn in rcl alone.
- **Decision:** a message is a strip of squares on one grid: the sign, the words, the button, the cross. Red fills one square, the one of a fault. Lost: a soft red ground, which makes the words weak and says nothing with no colour. The strip shows one message, the worst. Lost: a pile of them, which pushes the page out of the window. When a message is closed by key the focus goes to the next thing. Lost: to leave it to the browser, which forgets it.
- **Numbers:** 58 planted faults in the code (`docs/plans/ar-18/faults-28.mjs`) and 8 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** Enter that was held closed the next message too. The repair worked with one part in the page and failed with two, for each of them wrote on the same note. A fresh reviewer found it once more, in a shadow root inside a page that is mounted too. The same reviewer saw that "Try again" under "No network" did nothing one could see when it worked, for the browser still said no. The name `close` for the cross would have closed the dialog that a message stands in, so it is `shut`.
- **Picture:** `docs/plans/ar-18/phone-28.jpg`, `docs/plans/ar-18/desktop-28.jpg`

### AR-18.27: person, and cut words
- **Changed:** `person`, a small picture or the letters of a name; and `cut-words`, a long text with a button for the rest. Drawn in rcl alone.
- **Decision:** the letters stand in the full square of the look, black on light and light on black. Lost: a colour for each name, which says nothing about a person. The one with nobody has the red point, for that is the one that somebody must take. Lost: a grey head. The words open in their place, by the same press for a finger, a mouse and a key. Lost: a tooltip, which a finger never sees.
- **Numbers:** 43 planted faults in the code (`docs/plans/ar-18/faults-27.mjs`) and 10 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** a fresh reviewer put one text that is cut into another, and the page froze: both took the first button that they found and wrote on it in turn. In the same way it took the second line of a person for its own words. Both parts pass the tests alone, so there is a test with the two together now. The gap before a button that was not there made a text in one line look too long. The first drawing of the picture was a square head, and looked like a toy.
- **Picture:** `docs/plans/ar-18/phone-27.jpg`, `docs/plans/ar-18/desktop-27.jpg`

### AR-18.26: move by hand, and count
- **Changed:** `move-by-hand`, a list that a person puts in order by drag, by press or by key; and `count`, how many are new on a thing. Drawn in rcl alone.
- **Decision:** the other rows step aside while one moves, so what one sees is what one gets. Lost: a line that shows where the row would land, which a person who does not see never meets. The two buttons come only in the row that is in the hand. Lost: two buttons in each row, which on a phone take a quarter of it. The row in the hand is filled, as all that is pressed in this look. Lost: a shadow. The count is black and the point is red: words on the red have too little contrast. Lost: a red number.
- **Numbers:** 59 planted faults in the code (`docs/plans/ar-18/faults-26.mjs`) and 8 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** six class names of the new drawing were taken by older parts of the look, and the first picture was in pieces; a picture from right to left showed "+99" where 99+ should stand. Of the first planted faults five were missed: the tests were too weak. A fresh reviewer found that an app which draws its own rows could hear a move to place -1, and that a mouse let go outside a shadow root dragged a row when it came back.
- **Picture:** `docs/plans/ar-18/phone-26.jpg`, `docs/plans/ar-18/desktop-26.jpg`

### AR-18.24: huge table, and list to select
- **Changed:** `huge-table`, 10,000 rows that one scrolls through, of which some 60 are in the page; and `list-to-select`, a list in which one row stays marked. Drawn in rcl alone.
- **Decision:** the app draws the rows, and the library says which. Lost: a library that makes them, for no part makes a node. The row with the focus is never taken away; the room under it holds its place. Lost: to give the focus to the box, which a screen reader would say with each scroll. The longest word of a column is named in its head, so no column moves. Lost: widths that are measured as one scrolls. In the list the arrows choose nothing, as in the tree. Lost: a choice that follows the focus, which would load each message that one goes past.
- **Numbers:** with 10,000 rows and a processor that is 4 times slower the page is there after 0.5 s, the arrow takes 28 ms and a sort 185 ms; 6 times slower: 0.7 s, 31 ms and 257 ms, with no place where a row was missing in 80 steps of a scroll. With all rows in the page and the processor as it is: 8.4 s, 74 ms and 7.0 s (`docs/plans/ar-18/measure-24.mjs`). 74 planted faults in the code (`docs/plans/ar-18/faults-24.mjs`) and 7 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** a press on a head moved the rows up by half a box. The cause was older than this step: `work-table` told the browser to keep the head free, and the head is what had the focus. Of the first planted faults ten were missed: seven tests were too weak, and three faults changed nothing that a person can see. A fresh reviewer found six more, all where a row comes late: the worst called a person back into the table who had gone on to something else.
- **Picture:** `docs/plans/ar-18/phone-24.jpg`, `docs/plans/ar-18/desktop-24.jpg`

### AR-18.23: own columns, and cells to edit
- **Changed:** `own-columns`, one box in which a person sets the width, the place and the presence of each column; and `cells-to-edit`, a table in which one types as in a sheet. Drawn in rcl alone.
- **Decision:** all that a drag does, one press in the box does too. Lost: a menu in each head, which on a phone shows two columns at a time. The table to edit is a grid, with one stop and the arrows; the table to read stays a table. Lost: one part for both, which would give each reader the keys of a sheet. A write is waited for in its cell, so a person goes on typing. Lost: the field that waits, as in `edit-in-place`.
- **Numbers:** 112 planted faults in the code (`docs/plans/ar-18/faults-23.mjs`) and 12 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** a width of 160 px was 176, for the padding came on top; and a column that got wider took its room from its neighbours. The tests found both. The field was at least 12 letters wide at first and lay over the cell beside it: the check of the look found it when a sign in the head was taken away. A fresh reviewer found ten faults that the tests had not. The worst: with both parts on one table, a value went into the column beside it when the app drew the rows again, for a cell was known by its place and not by its name. On GitHub a page of the documentation was over its 90 kB: each new part of a desktop app had made all pages heavier by its layout, which no page used. Without them it has 79.
- **Picture:** `docs/plans/ar-18/phone-23.jpg`, `docs/plans/ar-18/desktop-23.jpg`

### AR-18.25: large number, and history
- **Changed:** `large-number`, one number that matters with its name and how it changed; and `history`, who did what and when. Drawn in rcl alone.
- **Decision:** the app says if a change is bad, and the sign for it has another form and the one red. Lost: red for down and green for up, for three more late invoices are up. In the history the focus goes to the first event that a press brought. Lost: it stays on the button, which then stands under all that is new.
- **Numbers:** 40 planted faults in the code and the layout (`docs/plans/ar-18/faults-25.mjs`) and 10 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** four of the first planted faults were missed. Two tests were too weak, one had words that were too short to show the fault, and one fault showed a guard in the code that did nothing, so it went out. A first repair let the last row take all that very long words need; the front check then showed those words cut in a narrow place, so it went out again, and the guide says how long they may be. Two of the first pictures showed the wrong part of the page, for the press had scrolled it. A fresh reviewer found that a number that stands alone in a grid of the page was pulled apart over three of its rows; it has a test now. On GitHub the board said that the line between two events hung 17 px below its event: the space after an event is a part of it now, and the frame of the focus leaves that space out.
- **Picture:** `docs/plans/ar-18/phone-25.jpg`, `docs/plans/ar-18/desktop-25.jpg`

### AR-18.22: a small question, and rows that open
- **Changed:** `small-question`, a box beside the button that was pressed, which asks before a thing goes; and `open-rows`, an arrow in a row of the work table that shows more below it. Drawn in rcl alone.
- **Decision:** one question for all things of a list, with the name of the thing in its words. Lost: a box for each row, 500 of them in a long table. It is a dialog that leaves the page in use, so a click beside it is a no. Lost: the alert dialog of the W3C, which stops the page; `dialog` has that for a heavy loss. What is below a row is a row of the same table. Lost: a panel under the table, which says nothing of the row that it is of.
- **Numbers:** 93 planted faults in the code (`docs/plans/ar-18/faults-22.mjs`) and 9 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** the button that opens all rows wrote its state at each look, and each write brought the next look: the page stood still. A test with an empty table found it. When a thing went away with its question open, the focus went to the first button of the list and not to the next one. Two planted faults were missed because the page of the tests used a name that the harness has already, so a promise failed at once and nobody saw it. A fresh reviewer found nine faults that the tests had not. The worst: ticks went into a field of a part that stood in an open row, and a list of facts there stopped the page. On GitHub one test was red: the browser tells late that a box has closed, and the focus was given back a second time, to a person who had let go. The fault was in the code of all boxes that hang, and it is repaired there.
- **Picture:** `docs/plans/ar-18/phone-22.jpg`, `docs/plans/ar-18/desktop-22.jpg`

### AR-18.21: tree, and two panes
- **Changed:** `tree`, a list with levels in which one thing is chosen; and `two-panes`, two parts of a page with a bar between them that a person moves. Drawn in rcl alone.
- **Decision:** the arrows of the tree move and choose nothing, so to go past a thing does not change the page beside it. Lost: the choice that follows the focus, which the W3C allows. The bar has one number, the part of the whole in hundredths, and the browser lays the panes out from it; so nothing jumps while the window changes. Lost: a width in px, which needs a script at each size. Where there is no room the panes stand under each other and the bar goes: on a phone there is nothing to share out.
- **Numbers:** 80 planted faults in the code (`docs/plans/ar-18/faults-21.mjs`) and 7 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** in the first form of the tree each `li` was the item for a screen reader, with a name of its own. axe said that the words that one sees there are not that name, for all that is in a branch counts as its words. Now the line is the item and owns the list after it, which is the other way that the W3C shows; the frame of the focus and the check became simpler too. Four of the first 76 planted faults were missed and their tests are sharper now; a fifth showed a guard in the code that did nothing, and it went out. In the first pictures the frame of the focus at the bar touched the words beside it. A fresh reviewer found two errors in the bar that the tests had not: on a phone a change in a pane threw a page that was scrolled to its top, for the library laid the panes side by side for a moment to measure them; and a part whose state the app draws was told 30 as its place, whatever it was. The test had begun at 30 too. The first repair read the width of the bar from its CSS, and with a bar that is wide by its padding the panes flickered between beside and under without end: the same reviewer saw it in the second look. Now the bar keeps its size when nobody sees it, and is measured.
- **Picture:** `docs/plans/ar-18/phone-21.jpg`, `docs/plans/ar-18/desktop-21.jpg`

### AR-18.20: head of a page, and form in steps
- **Changed:** `page-head`, the name of a page with its state and its actions; and `form-steps`, a long form that shows one step at a time. Drawn in rcl alone.
- **Decision:** the form in steps stands round the part `form` and is one native form, so the list of errors, the check and the sending are not new, and the app hears one submit. Lost: a form for each step, which the app would have to put together. The actions that have no room are the same elements in a box, as in breadcrumbs. Lost: the toolbar with its menu, which wants each action two times and makes one stop of the keyboard of them all.
- **Numbers:** 57 planted faults in the code (`docs/plans/ar-18/faults-20.mjs`) and 4 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** six of the first 50 faults were missed at first, and their tests were made stronger. One of them, that a wider word folds the actions, was found by chance twice: the head got higher, and that was what the library saw. In the first drawing the button of the steps had three small elements for its numbers and its name, and the board put the words in a wrong order; it is one text now. A fresh reviewer found three errors that the tests had not, all of one kind: a part looked for its own elements by their name alone. A list with page numbers in a step was taken for steps, and the page never came to rest; a panel in a step left no step to see; and with breadcrumbs that fold too, the head folded those and not its actions. The tests had put plain fields and one link there. Now each of the two looks at its own children, and other parts stand in the tests. The checks on GitHub found two more: the board hides a button of its own by a name that the form in steps used too, and on the narrowest phone the tile of the head was 5 px too low.
- **Picture:** `docs/plans/ar-18/phone-20.jpg`, `docs/plans/ar-18/desktop-20.jpg`

### AR-18.19: edit in place, and upload
- **Changed:** `edit-in-place`, a value that is words until one presses it; and `upload`, a place for files with a row for each. Drawn in rcl alone.
- **Decision:** both stand round the part `field`, so the label, the hint, the error and the rule are not new. To leave a value is to save it, and only Escape and the cross throw away: what a person typed is worth more than a press that they forgot. The field stays open until the write is done. Lost: to show the new value at once and take it back when the write fails, for then the words are gone when the person has moved on. The file input lies over its place, unseen. Lost: a button that opens a hidden input, for then the keys, the name and `required` are ours to make.
- **Numbers:** 103 planted faults in the code (`docs/plans/ar-18/faults-19.mjs`) and 5 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** five of the first 86 faults were missed at first, and their tests were made stronger. One of them mattered: the test of Escape in a box that hangs had no box of the library in it, so it proved nothing. In the picture from right to left the size was read "MB 1.2", and in rows with a button more the bars had another length. A window with files did not open now and then in the script of the pictures; a bare input of the browser did the same, for the listener of the test tool came too late. A fresh reviewer found three errors that the tests had not, two of them where the app draws the state: a value that such an app closed late could never be opened again, and one pick was told two times, which a test hid for it looked at the first word alone. The third: with one file, an app that refused the new one lost the old one. On GitHub the tile of a value to edit was too low by some px, and the two new tiles pushed an instrument of the board out of the window of a test. And a reset in a shadow root threw an error: the event has no target any more a moment later. The test of another part found it, for ours were in the document alone.
- **Picture:** `docs/plans/ar-18/phone-19.jpg`, `docs/plans/ar-18/desktop-19.jpg`

### AR-18.18: from, to, and a slider with two ends
- **Changed:** `date-range`, a first and a last day with one calendar; and `range-slider`, a least and a most on one track. Drawn in rcl alone.
- **Decision:** both stand on the browser's own fields, two date inputs and two ranges, so the values, the form and the keys are not ours. The words of the calendar and the first day of the week stand in the markup of the app. Lost: the names of months that the browser knows, for then the page has two authors of its words. Lost too: thumbs that push each other, for a value changes that nobody touched.
- **Numbers:** 59 planted faults in the code (`docs/plans/ar-18/faults-18.mjs`) and 5 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** in the picture from right to left the calendar stood at the edge of the window and not at its button. `hang.css` names each kind of box, and this one was not in it; left to right hid it. A test holds both ways now. With `data-controlled` the two thumbs could cross and a wrong pair could go out, for the library then calls less code: two tests found it. Two of the first 50 planted faults were missed, and their tests were made stronger. A repair for an app that draws the part again wrote over a day that another app had corrected; the reviewer found it on the second look. On GitHub the page of `tabs` in the documentation came to its limit of 90 kB: it carried the layouts of parts that no page there shows, and is 87 kB without them.
- **Picture:** `docs/plans/ar-18/phone-18.jpg`, `docs/plans/ar-18/desktop-18.jpg`

### AR-18.16: choice in a form, and tags in a field
- **Changed:** `choice` sends its value with a form, in all looks; and `tag-field`, the picked things as tags in the field, drawn in rcl alone.
- **Decision:** the tags stand round the input of `multiselect`, which keeps the list, the values and the error, and each tag is the part `tag`. Lost: a picker of its own, with a second list to keep right. Lost too: a tag that the library makes. It makes no node, so the markup has a tag for each answer and the library shows some. `choice` has a hidden textarea, as `multiselect` has; lost: a hidden input, which a reset of the form does not bring back.
- **Numbers:** 45 planted faults in the code (`docs/plans/ar-18/faults-16.mjs`) and 2 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** seven of the first 39 faults were not found at first: the tests were too weak in six, and in one the library wrote `tabindex` where the app draws the state. The attribute for the words of a tag that is gone was `data-gone`, which the front check uses for itself; it is `data-says` now. A file for what `choice` and `multiselect` share would have come to every app with a `choice`, and the tests of `take.py` said so; it went again. The test in a shadow root found an old fault of `combobox`: it threw at a reset. A fresh reviewer found two errors that the tests had not: the tags stayed locked when a fieldset round them went on again, and an app that began to listen after `mount()` could not keep a tag. And the words that a person was typing were lost with no error when they pressed a cross; Delete in the empty input took all tags away.
- **Picture:** `docs/plans/ar-18/phone-16.jpg`, `docs/plans/ar-18/desktop-16.jpg`

### AR-18.15: number, and switch in a form
- **Changed:** `number-field`, a number with a minus and a plus; and `switch-field`, a setting that is saved with its form. Drawn in rcl alone.
- **Decision:** both are the browser's own fields with something round them, so their values go with the form by themselves. Lost: a hidden input beside the button of `switch`, which a script must keep in step, and which knows no reset and no fieldset that is off. Lost too: a new state of `switch`, for that part acts at once, and one name for both would leave a person to ask what is saved already.
- **Numbers:** 34 planted faults in the code (`docs/plans/ar-18/faults-15.mjs`) and 4 in the look (`ui/tests/front-check.spec.ts`), each found. `switch-field.js` has 16 lines.
- **Went wrong:** in Chromium a wheel over a number that has the focus changed it from 5 to 4, and the page did not scroll. The front check read the name `number-field` as a tile of the group "Form", for its rule was "ends in -field"; it has the three names now. The mark of the focus cut through the number, and the check found it. A fresh reviewer found three errors that the tests had not: the switch had taken the class of the box of `progress`, so each bar had a circle; the two buttons stayed off when a fieldset went on again; and a number or a switch outside its form was reset and kept its error. A test asks now that no class is drawn in two sections of `desk.css`.
- **Picture:** `docs/plans/ar-18/phone-15.jpg`, `docs/plans/ar-18/desktop-15.jpg`

### AR-18.14: right click, and a field with extras
- **Changed:** `right-click`, the menu of a line at the mouse, by key and under a finger; and `field-extras`, a unit or a button that shows the password in the line of a field. Drawn in rcl alone.
- **Decision:** the library presses the button that stands in the line, and hangs its menu at the point. So four ways lead to one menu, and a line with no button has none. Lost: a menu that only a right click opens, for nobody sees it, and no key comes to it. The browser keeps its own menu on a link and in a field.
- **Numbers:** 39 planted faults in the code (`docs/plans/ar-18/faults-14.mjs`) and 5 in the look (`ui/tests/front-check.spec.ts`), each found. Four ways, one listener in the app.
- **Went wrong:** under a finger the menu closed at the end of the hold: the browser makes a press of a mouse out of it, and that took the focus away. In a table the focus was lost after a choice, for a right click had put it on the box that scrolls. Tests found both. One menu for many lines had the name of the first one, and each button said that it was open: `menu` was made for one button. A fresh reviewer found an error that the tests had not: when the app drew the lines again under an open menu, the menu went to the first line, so "Put in the bin" was for the wrong file. It stays with its line now, or closes. A piece that put the caret back was taken out: a planted fault showed that the browser does it.
- **Picture:** `docs/plans/ar-18/phone-14.jpg`, `docs/plans/ar-18/before-after-14.jpg`

### TK-28: a test of the menu at the side that was red now and then
- **Changed:** the test alone, `ui/tests/lib-side-nav.spec.ts`. It waits for the frame in which the box of a group gets its place, and a new test reads the first picture that the browser draws.
- **Decision:** the part stays as it is, for in Chromium the first picture that a person sees has the box in its place. WebKit was not looked at. Lost: a wait for the attribute `data-hangs`, for a place that comes too late for the eye would then be green.
- **Numbers:** with late frames (`ui/late.config.ts`) the old test was red 23 times of 120, the new one 0 of 120. The first picture was right 160 times of 160, by mouse and by key, half of them with the CPU six times slower: a probe that is not kept. The test "in the rail the first picture" asks the same. Two more planted faults, each found (`docs/plans/ar-18/faults-5.mjs`).
- **Went wrong:** GitHub was red once more, at another line of the same test: the focus goes into the open menu one or two pictures after it is seen on a slow machine (21 of 50 openings). The runs before the push had not met it. With that event held back it was red each time, and a second test with it; both wait for the event now. Lost: to ask again until it is right, for a focus that comes seconds late would then be green. The first proof of the planted faults counted for nothing: no browser had started, and the script said "found". It asks for that now, and was run again.

### AR-20: letters of rcl that one can read
- **Changed:** the type of the look rcl, in size and weight. The frame, the colours and the drawings stay.
- **Decision:** at the source, the tokens, with one weight for all letters under 18 px. Lost: larger letters part by part. In the dense size running text keeps 16 px and only the controls get smaller.
- **Numbers:** labels 12.5 to 14 px, text 15 to 16 px, dense 13 to 14 px, weight 300 to 400 (`ui/fronts/rcl/design/tokens.css`). The new test was red on 20 of 20 pages and widths before, and is green on all (`ui/tests/board-rcl.spec.ts`).
- **Went wrong:** the tokens of the look were not the source of all its letters: about 50 sizes stood in the CSS as numbers. The first draft gave running text the token of the controls, so in the dense size a log got smaller than before; a picture showed it, no check did. A word in a tile of 158 px, a field and the line in a small ring had no room at first; the front check found them. On GitHub five things were red that the first run here had not: the copy of the look in the template was old, a line in a ring touched its frame there and not here (two trims by a pixel did not help; two short lines did), and three planted faults depended on the size of the letters.
- **Picture:** `docs/plans/ar-20/phone.jpg`, `docs/plans/ar-20/wide.jpg`

### TK-27: a slow runner is judged too
- **Changed:** the tests of the change of look at CPU 6x alone, `ui/tests/swap.spec.ts` and `swap-judge.ts`. On a runner beyond 1.5 times they correct by 1.5 and then ask the limit; before, they were red without a look at the times.
- **Decision:** no number changed. Lost: a wider cap, for the correction would then be trusted where only one run has measured it. Lost: a second try of the job, which hides the cause.
- **Numbers:** the logs of 76 runs of the job `ui` on GitHub, 25 to 27 December, read again with the new rule: 6 tests in two runs (52180289352 and 51875810513, the first try of each) were red for the runner alone and are green, with 66 to 141 ms where 200 is the limit; the 5 that were red for a slow look, in the two tries of run 51863720150, stay red. On the machine of the step (`SWAP_RATE=10`, `SWAP_PLANT=250000` and `400000`, `ui/tests/swap.spec.ts`), with the brake at 10 in place of 6, the runner was 1.6 times slower: red before, green now, the slowest look 185 ms. With a slow look planted it is red, 209 ms, and at the normal brake too, 227 ms.
- **Went wrong:** the red in `swap.spec.ts:318` looked like the same slow machine and was not: a tab that is put away cannot be pressed.

### TK-30: a test of a finger that was red now and then
- **Changed:** one test, `ui/tests/lib-trail.spec.ts`. The finger itself comes to the end of the text, and rests before it goes up.
- **Decision:** the test does what a person does. Lost: a height of whole pixels in the page of the test, for it would hide the rest of a pixel; and a longer wait, for the fault stays also after 2 s.
- **Numbers:** the old test was red 2 times of 120 with 4 tests at a time and 22 of 120 with 16. In a probe that is not kept, 13 of 100 were red: the 13 in which nothing rolled on after the first stroke, and no other. With a finger that rests, the old test was red each time (8 of 8). With an end 0.25 or 0.45 px past a whole pixel the stroke was lost 8 times of 8; with 0, 0.1, 0.5 or 0.75 px never. The new test: 100 of 100 with 4 at a time, with 16, and with the processor six times slower. With `overscroll-behavior: contain` planted in the part it is red.
- **Went wrong:** the first guess was the opposite, that the text still rolled when the second stroke came. The log of the events said that the red runs were those where nothing rolled.

### TK-29: a test of two tints that was over its time
- **Changed:** one test, `ui/tests/front-check-outside.spec.ts`: two tints of one look, with four parts and not with all. A new short test asks that every drawing of the starter is in one of the tests that look at all of them.
- **Decision:** the look that the two are tints of is a copy with the same four parts. Lost: the starter of the repo, for it brings all its parts to each comparison; and a higher limit, for the time would have come again.
- **Numbers:** 57 s to more than 120 s on GitHub before (49 runs of 27 December 2026), 13.9 s after, on a slow runner (run 52192192420). Here 30 s and 4 s. With three more parts drawn by the starter: 4 s still.
- **Went wrong:** the task said that each new part had made the test longer. The runs said no: it had the same 21 parts all day, and only the machines were faster or slower. A new question, that no part was left out, compared a list with itself: a fresh reviewer took three parts out, and it stayed green. It compares with the files in the folder now, and is red for that.

### TK-31: a page that stood still in a test
- **Changed:** no part. The test of the board that hung says in the log what stood still when it is red (`ui/tests/stands-still.ts`).
- **Decision:** no repair, for the fault could not be made to come. Lost: a higher limit and a second try, which hide it; and a change of the sheet on suspicion.
- **Numbers:** 0 hangs in 374 runs of the whole test with the new code of the sheet and 0 in 373 with the old one, 314 and 313 of them on GitHub (run 52230941757), the others by hand with the test itself and no log kept. In the ordinary runs of GitHub, 25 to 28 December, 2 of 570 and 0 of 1107. The cause is still open.
- **Went wrong:** the first probe left out most of the test, so its 3929 presses said little about it. It also asked the first dialog of the board if it was closed, and that was not the sheet. The first count of the older runs took the last 100 runs for all of them; a fresh reviewer found the others. And the first help in the log was silent when the page stops inside a check that asks again; the reviewer planted that too.
- **Picture:** none, for nothing that a person sees changed.

### AM-3: the page of a part, and how far each part is
- **Changed:** the order of each page of the documentation, and the word for how far a part is. Before, a page began with the part in the looks; now it begins with the part alone and ends with the looks. "Stable" and "trial" went out; done, needs an update, in progress and not done yet came in, and 15 planned parts stand in the list.
- **Decision:** the state says what the library knows of the drawings and of the plans, and not how many apps run on a part; that stays a line of the limits. Lost: a state that a program finds out by itself, for "needs an update" is a judgement; a test holds only what it can know, that a part is not done while a look does not draw it. Lost: a mark with no word in the menu, for a colour or a sign alone does not say it.
- **Numbers:** 105 parts: 55 done, 11 need an update, 39 in progress (`ui/lib/`, `status.state`). A page of a standard part loads 83 kB before a scroll, 86 before (`ui/tests/lib-docs.spec.ts`, "the weight of a page"). A fresh reader with the pages alone told the state of five parts right, 5 of 5.
- **Went wrong:** the first yellow was brown, for one colour had to be seen on light and on dark; it is a yellow box with a dark edge now. The fresh reader could not tell which limit was the reason for "needs an update": the first limit says it now, and the line leads there. The first draft said that the files of the looks wait until a person is near; a test that the review asked for showed that the typeface did not wait, and the claim and its line of CSS went out.
- **Picture:** `docs/plans/am-3/phone.jpg`, `docs/plans/am-3/desktop.jpg`

### PV-12: a new product begins with its page about privacy
- **Changed:** no part of the library. The template gives a page, an app and a site the page about privacy, the link to it and the mark in each head.
- **Decision:** the words stand one time in `template/privacy.jinja`, for the page and for the test of the product, and a second time in `template/test_template.py`, so that a change of the first is red. The check of a new product is red until a person has given the date, the contact and what stays on the phone. Lost: questions of `copier` for these, for an answer would stand in `.copier-answers.yml`; and a file at the root of an app, for the list of its gate does not name it.
- **Numbers:** ten looks and the plain style, an app and a site, light and dark, five widths: green, but for the first page of an app in esc, which is red on `main` too (`docs/NEXT.md`, PV-12).
- **Went wrong:** the link home had the class `way`, a name that the look rcl uses for a drawn line: the link was struck through and stood on two lines. All checks were green; a picture showed it. In five looks a line of the page was longer than the 80 letters that the rule pack allows; that one the check found. A fresh reviewer found that an app for the web alone was red in its type check: the script for the page needed the types of Node, and only the packages for Android bring them. The test app has Android, so it was green.
- **Picture:** `docs/plans/pv-12/phone.jpg`, `docs/plans/pv-12/desktop.jpg`

### AM-1: the site has a home, and one menu
- **Changed:** the first page was a row of instruments with the line "Parts that no standard kit has". Now it says in one line what this is, and that it is free. Seven words in a bar at the top and three in a bar at the bottom became one menu with three sections. The site says "component" and "theme".
- **Decision:** the menu is made of two components of the library, `side-nav` and `top-bar`: they had no user before. The words are changed when a page is made, and the contracts stay: a contract with new words would tell each app that something broke. Lost: a second row of links on a wide screen, for then there are two menus; and a closed section for each group, for that is a fourth tap on a phone.
- **Numbers:** each of 120 pages is at most three taps from the home at 390 px (`ui/tests/lib-docs.spec.ts`). A page of words loads 27 kB before a scroll and a page of a standard component 88; the limits, 30 and 90, stayed. A fresh reader with the pages alone answered five questions of five.
- **Went wrong:** with the two components the pages were over their limits by 2 kB and 1 kB. Each page loaded the script of one page, and the scripts of a group that no page shows; these went out. On GitHub it was 94 kB and not 88: the browser there takes the second example before a scroll, and the one of the step did not. Each page had carried the layouts of all the components of a desktop app, 4 kB, and each new slice made it more; they are out, and a test holds it. The first rule for the words made "the app themes something up" of "the app looks something up", and "one sees it at one theme". The first text of the home said that each component comes in 15 themes, and 45 of the 111 are drawn in one (`ui/lib/undrawn.json`): it says "many of them" now.
- **Picture:** `docs/plans/am-1/phone.jpg`, `docs/plans/am-1/desktop.jpg`

### AM-2: an AI builds from the address
- **Changed:** each component has the sentence for an AI with its name. The files for machines begin with seven steps and not with a list, and each theme is there ready to copy.
- **Decision:** the steps are one text for `llms.txt` and `SKILL.md`. An agent with no Python gets the files as they are, in place of a second tool. Lost: links straight to the public files, for then each page that somebody builds asks this host; and a box that grows with what is in it, for `height: auto` breaks the drawing in each of the five themes to take. The steps give heights in its place, and put the tabs over the page and not round it.
- **Numbers:** twelve pages by fresh agents, three rounds: a settings page ten times and a handpan two times. All twelve worked at the first press by touch and by key (`docs/plans/am-2/README.md`; `press.cjs` for the settings pages). About one to two minutes for each.
- **Went wrong:** all three of the first round guessed the name of the typeface, and their words stood 12 px out of line with the drawing: the steps named neither. Two pages of the site said different things about Python and about `lib.css`. The first test of the steps was red in four themes, for it cut the tabs out with the panels: there the panels come first. The proof with a settings page said nothing about instruments: a reviewer found that the steps left the drawing of a hit out.
- **Picture:** `docs/plans/am-2/phone.jpg`, `docs/plans/am-2/desktop.jpg`

### AM-4: armory 0.4.0
- **Changed:** the number of the version, and no part. 0.3.0 had 66 parts, 0.4.0 has 121.
- **Decision:** a `<dialog>` with no `data-part` does not open any more with `data-opens`. No contract promised it, and the changelog names it under "Breaks", for a page that worked must be changed. Lost: a repair in `sheet.js`, for two other components open by the same word now. The text of the release is made of lines of the changelog alone. Lost: a text with sentences of its own, as 0.2.0 and 0.3.0 had it.
- **Numbers:** 66 parts in 15 looks, taken with 0.3.0 and updated: 0 files gone, 0 markups changed, 13 of 15 style sheets the same (`CHANGELOG.md`).
- **Went wrong:** the first text said "Nothing breaks". The comparison looked at contracts, functions, files and drawings, and not at what a script did beside its contract; a fresh reviewer read the script and found it.

### AR-21.2: one markup, and the first eight parts from the base
- **Changed:** eight parts that rcl alone drew have one markup and a default drawing made of names. rcl, esc, portfolio and grv each have one file of values over it.
- **Decision:** a weight for each rule, given by `take.py`, and not `@layer`: with layers the reset of an app (`* { padding: 0 }`) took the padding of each button away (`docs/plans/ar-21/README.md`). The dense size is a number in each length, and not a second set of rules. Lost: the first kit of 22 December, one structure with 93 names, where no look could draw over it.
- **Numbers:** 998 pairs of pictures of rcl, before and after: 35 differ, all with forced colours, and those are a repair (`docs/plans/ar-21/same.mjs`). Lines of the theme file: rcl 17, esc 12, portfolio 10, grv 8. The front check: the two looks that are most alike share 77 % of the styles of `state`, esc and grv; the limit is 80.
- **Went wrong:** with its first values portfolio shared 85 % of the styles of four parts with rcl, for the two have the same two typefaces and no corners. It got letters near those of its app, and its counts stand on the orange. And 78 of the first 543 pairs differed: the columns of the large numbers are measured in letters, and their list had the letters of the page and not of the look.
- **Went wrong, in the review:** the first cut took the `--bg` of a page for its own, and a dark box in a dense page was not dense. The comparison of pictures had passed over eight states of the button. And `main` compared with `main` differed in one to three pictures: Chromium paints a part of a picture again, and the edge of a sign comes out in two ways. A flag stops that. Then a speed test was red on a slow runner. The runner was a part of it, and 60 names on the root of the board were the other: a change to esc took 26 ms of styles in place of 17. They stand on the box of each part now, and it is 17 again.
- **Picture:** `docs/plans/ar-21/phone-2.jpg`, `docs/plans/ar-21/desktop-2.jpg`

### AR-21.3: the twelve that open over the page
- **Changed:** menu, popover, tooltip, split button, button group, help button, right click, small question, dialog, side panel, several notes and toolbar have one markup and a default drawing. With them came a default field, and three kinds of button: main, danger, quiet.
- **Decision:** the buttons of a dialog fill its foot from edge to edge in each theme, as rcl had them, also where a button is a pill. Lost: a foot with free pills in esc, for then the layout would not stand one time. The act that costs something has a thick line in the ink and no red: in grv red is record. What opens in esc has the glass of its app and not a flat ground.
- **Numbers:** lines of the theme file: rcl 33, esc 17, portfolio 12, grv 47. Lines of `ui/fronts/rcl/desk.css` that are not blank: 695 before AR-21, 596 now. The pictures of rcl before and after: of the 20 components of the base 5,448 pairs, 485 differ, and all of them are named in `CHANGELOG.md`; 299 are the edge of the thin cross of a note (12 components: 4,323 pairs, 450 differ; `docs/plans/ar-21/same.mjs`).
- **Went wrong, in grv:** with values alone it was a plain grey kit: the three grounds of the app were there, and none of what they mean. It got the windows, the keys, the printed keys and the hatched frame of its app as rules of the theme. The first cut printed headings in small letters too, and a customer was "mill bakery"; headings and labels keep their capitals. And a dark window gave its light ink to the light keys in it, 1.08 to 1; a fresh reviewer put a menu and a field into a popover and saw it.
- **Went wrong:** a rule of rcl for each button was stronger than the base in a toolbar and at the foot of a dialog: a tool filled under the mouse, and words stood 1 px higher. Three such rules became names. esc and grv shared 81 % of the styles of several notes until esc got its glass; then a hand over a button left 4.2 to 1 in the dark, and its soft ground went from 9 to 5 %. The markup of rcl had the side panel before the page, so it stood on the wrong side, in an app too; nobody had seen it. And a theme with a pill for a corner cut the words of each box that opens: a fresh reviewer built one.
- **Picture:** `docs/plans/ar-21/phone-3.jpg`, `docs/plans/ar-21/desktop-3.jpg`, `docs/plans/ar-21/grv-1440.jpg`

### TK-32: a slow runner is told from a slow look
- **Changed:** no part. The eight tests of a change of look with a part in view (`ui/tests/swap.spec.ts`, `swap-judge.ts`) measure a second time, on a new page, when a look is over 200 ms. A look is red when it is over in both.
- **Decision:** the limit and the cap stay. Lost: more rounds each time, for every green run would pay for them; a second look at the slow ones alone on the same page, for that page is warm by then, and a look that is slow only at first would be forgiven; and "in the second measure every look must pass", for each of the 15 is a new chance for a stall.
- **Numbers:** in 95 jobs of GitHub, 27 and 28 December, the thread was red 4 times (a later job, 161802653249, had the same with the small ball in view: ram 210 ms), each time with another look (ram, scifi, eightbit, rstr), at 1.24 to 1.31 times the middle of its test, where that look has 0.99 to 1.04. The fixed work followed the times (correlation 0.93), so the measure of the runner was not the fault. On the machine of the step, the old test: red in 16 of 30 runs, with 12 different looks; in the 15 runs in which the host took the least time from it 3 were red, in the other 15 13. In 30 later runs with the final rule the first measure, which is the old test, was over in 14 and the test red in 4. A look that is slowed by about 170 ms was red in 12 of 12 runs, and one slowed by about 255 ms in 14 of 14 with the seven other parts in view, two runs of each; slowed by about 125 ms in 11 of 12; brought just to the limit, by about 85, in 6 of 12, where the old rule had 10. A planted stall that is gone in the second measure was forgiven in 10 of 10; 4 of these runs were red for other looks, while the host took much time.
- **Went wrong:** the slow look planted for the proof was at first too small and came only to the limit; a fresh reviewer saw it. The first two rules were wrong. The first kept "more than three looks over is red with no second look", and a machine that was slow for some seconds had seven over. The second asked every look again, and was red in 4 of 30 runs, two of them for a look that was well the first time. A fresh reviewer found that the second look was on a warm page, and that a rounding was lost, which made the limit half a millisecond wider.
- **Picture:** none, for nothing that a person sees changed.

### TK-33: a red test that was repaired before its row began
- **Changed:** no part and no test.
- **Decision:** `ui/tests/steady.ts` of TK-41 stays as it is, and the limit of 100 ms too. Lost: a second judge for this test alone.
- **Cause:** probably one stall of the machine in the one measure of the old test; a runner that is slow for the whole run is the other possible cause. Another worker counted in the logs of GitHub 26 of 96 runs since TK-41 with a first measure over 100 ms, the fixed work at 80 to 109 ms (52 is normal), none red.
- **Numbers:** in `CHANGELOG.md`, TK-33. A planted stall made the old test red in 10 of 10 and today's in 0 of 10. 100 ms more in the component was red in 39 of 40 runs, 150 ms more in 20 of 20.
- **Went wrong:** the row was written from a red of 28 December and did not say that the test had changed since.
- **Picture:** none, for nothing that a person sees changed.

### TK-34: a box opened again before the browser has told of the first time
- **Changed:** `time-field`, `date-range`, `pick-in-levels`. Opened again at once, the box comes in at the value just taken, and the focus does not jump from the button back to the field.
- **Decision:** what belongs to the time before is cleared as the box opens. Lost: to wait in the test until `toggle` has come, for a person on a slow machine has the same fault; and one function for the three in `hang.js`, for it is one line in each.
- **Numbers:** reds on GitHub in one day in pull requests 154 (line 98) and 155 (lines 34, 107 and 118). The old tests, unchanged, with `toggle` 30, 100 and 400 ms late: line 98 was red in 29 of 30 runs before; 30 ms late, in 0 of 30 after. The same 30 ms late with 12 busy loops beside them, 30 runs of the two tests, one of them in two forms: 4 of 90 red before, 0 of 90 after. A machine that is only slow (24 busy loops, 120 test runs; the page 4, 10 and 20 times slower, 180) showed nothing. In a page that always had ten tasks waiting line 38 was red in 1 of 240 before, and in 0 of 90 after, which alone proves nothing. Line 107: red in 5 of 60 before and 0 of 60 after, with no delay. The nine new tests were all red before the repair.
- **Went wrong:** the likely cause in the row was right but not whole. `toggle` could also pull the focus from the button to the field when nothing was opened again; the old tests with a late `toggle` showed that, 3 of the 4 reds. Line 118 had another cause, in the test: it measured the box, 200 px high as the window, before the first picture, where it is 143. A fresh reviewer found that the copies in `template/` and three made pages were still the old ones.
- **Picture:** none, for nothing that a person sees changed.

### AM-6: the site is one grid of lines
- **Changed:** the menu, the search and the frame of the documentation site. Components, groups and sections open and close; the search is a field; full lines divide the page into fields. No component of the library changed.
- **Decision:** the bar at the top has the columns of the page under it, so the line beside the menu and the one beside the search run through both. Two weights: 2 px round a field, 1 px between cells, in the colour of the text. The answers of the search are links, and the arrows move the real focus. Lost: a combobox with options, for each answer has a line about it that an option may not hold; and groups that are closed at first, for then a component is four taps from the home on a phone.
- **Numbers:** the lines of ten pages are followed to both ends at four widths (`ui/tests/lib-docs.spec.ts`, "each line of the grid"). 129 components stand in the menu, in eight groups.
- **Went wrong:** with three columns and one component in the last row, two lines ended in the air; the check found it, not the eye. The arrow key was lost when it was pressed before the script of the search had come. The search found nothing for one letter, and said "6 found" for any number. A fresh reviewer found the page "Make your kit" between 1000 and 1279 px: there the answers made the page 2 px wider, and their lines ended in the air. The test of the lines had left that page out. On the same page the rule that hides the foot also hid the button "Take the zip", for a dialog has a `<footer>` too: the tests of `ui/make/` found it on GitHub, and they had not been run here before the pull request.
- **Picture:** `docs/plans/am-6/phone.jpg`, `docs/plans/am-6/desktop.jpg`

### AR-18.34: table in levels, and filter rules
- **Changed:** `table-in-levels`, rows in rows with the same columns; and `filter-rules`, a filter with "and" and "or" that is also one sentence. The first two new components that were born in the base: one markup, four themes.
- **Decision:** "and" stands in a group and "or" between groups, and nobody chooses which goes first. Lost: a word to choose before each rule, where "A and B or C" has two meanings. The sentence is the head of the filter, in its largest letters. Lost: a small line under the fields, which nobody reads. In the table a line leads down from each open row, on a grid. Lost: a tint for each level.
- **Numbers:** 55 planted faults in the code (`docs/plans/ar-18/faults-34.mjs`) and 9 in the look (`ui/tests/front-check.spec.ts`), each found. Lines that rcl adds over the base for the two: 5 (`ui/fronts/rcl/theme.css`).
- **Went wrong:** the first pictures from right to left had the arrow of a list on its words, and the minus behind its number. On the first phone picture "Rye" stood in three lines of one letter. And the front check passed over each row of the table, for a row is wider than its box: a planted row with no focus mark was not found, and so the check was repaired. The same check compared the words of a page and of its mirror by their number in a list, and so it hid numbers that did not turn; each word is compared with itself now. The review found more: after a reset of the form a rule asked for a state "more than 100", and a row that was closed and opened again while its rows were on their way got them twice.
- **Picture:** `docs/plans/ar-18/phone-34.jpg`, `docs/plans/ar-18/desktop-34.jpg`, `docs/plans/ar-18/themes-34.jpg`

### AR-18.35: comments, and a large picture
- **Changed:** `comments`, what people said about one thing, with answers, and a field; and `large-picture`, a small picture that opens over the page, comes nearer and turns. One markup, four themes.
- **Decision:** what was typed stays in the field until the app has it. Lost: the comment that stands there at once and goes back when the write fails, for then the fault is far from the words. In the picture a small map with one red frame says where one is. Lost: bars at the edge. The buttons under a comment are words with a line under them. Lost: three boxes under each one, louder than what was said.
- **Numbers:** 76 planted faults in the code (`docs/plans/ar-18/faults-35.mjs`) and 7 in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** the answers lost their step in on the board, though they had it on the page that was built for the pictures: a reset of a theme, `* { margin: 0 }`, is stronger than the layout of the library, which has no weight on purpose. The line "it did not go out" of an open answer was hidden by the comment round it, for both have a line with that name; a test found it. The front check looked at the comments without the layout of the person in them, and called a name wrong that was right. A fresh reviewer found more: in a shadow root the new comment took the focus from a person who had gone on to another field of the page, and an answer to a comment that the app drew again meanwhile stood on top as a comment of its own.
- **Picture:** `docs/plans/ar-18/phone-35.jpg`, `docs/plans/ar-18/desktop-35.jpg`, `docs/plans/ar-18/themes-35.jpg`

### AM-7: armory 0.5.0
- **Changed:** the number of the version, and the row "Search" is out of the menu of the site. No component. 0.4.0 had 121 components, 0.5.0 has 129.
- **Decision:** the release is built from a commit before the base (AR-21), and not from `main`: with eight of the components on the new markup a user would have to change a page two times. Lost: to wait for the whole base, for the search and the menu were ready.
- **Numbers:** 121 components in 15 looks, taken with 0.4.0 and updated: 0 files gone, 0 markups changed, 13 of 15 style sheets the same (`CHANGELOG.md`).
- **Went wrong:** the first text said "Nothing breaks", as in 0.4.0, and again a fresh reviewer read a script and found one: a repair of `message.js` frees a button that an app with progress in its message wants busy. The first trial of the update said that no file at all had changed. It had compared 0.4.0 with itself, for `take.py` in a clone takes the files of the commit and not of the folder. Two repairs that a user sees stood in no line of the changelog of the library.

### AR-21.5: the ten of tables
- **Changed:** work table, pick rows, act on many, table bar, open rows, own columns, cells to edit, huge table, pagination and history have one markup and a default drawing in the four themes.
- **Decision:** in grv a table is a dark window, for it tells something, and what one presses stays a key. Lost: rows on light keys, as `table-in-levels` has them, for a table of 500 rows would be 500 keys. In portfolio the head that sorts is full orange, as in the app. A table scrolls by itself in a place with a height; before, the tile of rcl did that, and an app had to find out.
- **Numbers:** lines of the theme file: rcl 76, esc 49, portfolio 40, grv 105. Lines of `ui/fronts/rcl/desk.css` that are not blank: 458 before, 301 now. The pictures of rcl before and after: 9,775 pairs, 2,868 differ for five reasons, named in `CHANGELOG.md`; with those put back and without forced colours 7,889 pairs, and only the search of `table-bar` differs (72). In some runs the columns of `work-table` stand less than a pixel elsewhere; the old drawing against itself does the same (`docs/plans/ar-21/same.mjs`, `OLD=1`).
- **Went wrong:** the board hid two old faults of rcl, and one page as an app has it showed both. The words below an open row stood in one line and were cut on a phone, for in the style sheet of an app `table.css` comes after `open-rows.css`. And a history said "paid 240.00Mill Bakery". In the new drawing a dark window gave its light ink to the light keys in it again, as in AR-21.3, and the mark of the focus round the window was light on the light plate (1.2 to 1); the front check found it. The review then put a button into a table and the pages of a list into a popover, and saw the same fault two more times: 1.08 to 1.
- **Picture:** `docs/plans/ar-21/before-5.jpg`, `docs/plans/ar-21/phone-5.jpg`, `docs/plans/ar-21/desktop-5.jpg`

### AR-21.4: the thirteen of forms, and the five that each theme drew by hand
- **Changed:** form, combobox, multiselect, tag field, number field, field with extras, switch in a form, two-end slider, date range, time field, upload, edit in place and form in steps have one markup and a default drawing. So have field, select, checkbox, radio and search, which four themes had drawn by hand, each with other boxes.
- **Decision:** one file draws all that asks for something, and the parts bring it. Lost: a drawing for each part alone, where a select and a field beside each other had two heights. And the field with one large number, a showpiece of the board in each theme, went away for the field that an app has.
- **Numbers:** lines of the theme file: rcl 54, esc 36, portfolio 29, grv 80. Lines of `ui/fronts/rcl/desk.css` that are not blank: 596 before, 458 now. The pictures of rcl before and after: 9,944 pairs for fifteen of the eighteen, 3,004 differ (`field`, `select` and `search` have another size on purpose), all of them named in `CHANGELOG.md` (`docs/plans/ar-21/same.mjs`).
- **Went wrong:** the comparison found faults in the old drawing. A list had a second line inside its box, for two parts shared one class. Three fields stayed large in the dense size, for a rule of the first sheet was stronger. The time stood 8 px beside its name, for the closed box stood before it. Nobody had seen them. And faults in the new one: on the board a change of theme from the base to a drawing by hand threw the input away with the box round it, and in the view of one part the field had no drawing at all; a test of the board and the eye found the two. The review found four more: words that nobody could read in a wrong field of portfolio and in a window of grv, and with forced colours in the dark a minus that was not there. The comparison had drawn forced colours in the light alone.
- **Picture:** `docs/plans/ar-21/before-4.jpg`, `docs/plans/ar-21/phone-4.jpg`, `docs/plans/ar-21/desktop-4.jpg`

### AR-21.6: the thirteen of the frame
- **Changed:** the bar at the top, the menu at the side, the way back up, many tabs, the head of a page, the product menu, the list of commands, the tree, the list to select, the list to put in order, two panes, the pick in levels and the tour have one markup and a default drawing. With them a whole page changes its theme and no line of its HTML.
- **Decision:** where one is, is told by the soft ground and a point in the base, and a theme may say it louder: portfolio with its orange, grv with a teal key. Lost: a pressed-in shadow for it in esc, for on a page of rows it was a relief on each second line.
- **Numbers:** lines of the theme file: rcl 79, esc 45, portfolio 48, grv 109; with the tables of AR-21.5 rcl 88, esc 56, portfolio 55, grv 130. Lines of `ui/fronts/rcl/desk.css` that are not blank: 458 before, 299 after this row alone, 122 with the tables gone too. The pictures of rcl before and after: 10,197 pairs, 2,913 differ (1,190 of them are the lens of `top-bar`), each difference named in `CHANGELOG.md`.
- **Went wrong:** in the old drawing the lens of a folded bar was 8 px in the dense size, for the button left it no room, and nobody had seen it. In the new one the lens was cut, for a form in `path()` does not get smaller with its box: it is scaled now, as in `search`. And the rules of an app for `li` and `p` reached into several of the thirteen until a test with such a page was written.
- **Picture:** `docs/plans/ar-21/before-6.jpg`, `docs/plans/ar-21/phone-6.jpg`, `docs/plans/ar-21/desktop-6.jpg`, `docs/plans/ar-21/open-6.jpg`, `docs/plans/ar-21/tables-6.jpg`

### AR-21.7: the seven that say how it goes
- **Changed:** the bar of a job, the wait, the grey forms, the message in the page, the strip over the app, the error page and the used space have one markup and a default drawing. The four themes draw each component of a desktop app now.
- **Decision:** what went wrong has a ground of its own as a name, and each theme gives it its one loud colour. Lost: one colour for a fault in all themes, for red means record in grv. A bar is blocks in rcl and portfolio, a tube in esc and a window in grv. Lost: blocks for all four, for they looked like one kit.
- **Numbers:** lines of the theme file: rcl 91, esc 73, portfolio 65, grv 144. `ui/fronts/rcl/desk.css` had 122 lines that are not blank, and is gone. The pictures of rcl before and after: 1,660 pairs, 510 differ, 420 of them only by the soft edge of a block, each difference named in `CHANGELOG.md`.
- **Went wrong:** the wall of the error page was a full row with one block painted over in the colour of the page. In esc the page is a gradient, and a pale square stood in the hole. The pictures showed it, and the review found it too; no check did. With forced colours the sign of "nearly full" kept the ink of the theme; the new test found it.
- **Picture:** `docs/plans/ar-21/before-7.jpg`, `docs/plans/ar-21/phone-7.jpg`, `docs/plans/ar-21/desktop-7.jpg`

### AR-18.36: machine mark, and old notes
- **Changed:** `machine-mark`, which says that a machine made these words or this value, and from what; and `old-notes`, where one reads again what the app has told.
- **Decision:** the mark is a strip of points along the words and an M of the same points, as a machine prints it, with plain words beside it. Lost: stars, which say magic and not machine. A note stays new until a person had it in view. Lost: all of them seen as the box opens.
- **Numbers:** 45 planted faults in the code (`docs/plans/ar-18/faults-36.mjs`) and 5 in the look (`ui/tests/front-check.spec.ts`), each found. rcl adds one rule over the base (`ui/fronts/rcl/theme.css`).
- **Went wrong:** the first sign was a punched card, and on the picture it was a small house. The list kept nothing from a toast at first: the code looked at the event a moment after it, and by then the event has no target; the page to press showed it. And when the last note went, the focus went with the list; a test found it. A fresh reviewer found the worst one: when the app took the view away while the box was open, notes that nobody had seen counted as seen. And the title of the mark took two lines in portfolio in a tile of 288 px, so its tile on the board was 4 px too low: a test on GitHub found it.
- **Picture:** `docs/plans/ar-18/phone-36.jpg`, `docs/plans/ar-18/desktop-36.jpg`, `docs/plans/ar-18/themes-36.jpg`

### AR-18.46: a plan with bars
- **Changed:** `plan`, pieces of work as bars on a line of time, with the list of the work in it. Drawn by the base in rcl, esc, portfolio and grv.
- **Decision:** a bar must be in the hand before a key moves it. Lost: arrows that move at once, with which a person who only looks round changes the plan. The list is the only place of the days, and a move writes there. Lost: days in the script. The whole row is the button. Lost: the bar alone, which is 4 px wide for a day of a long plan.
- **Numbers:** 79 planted faults in the code (`docs/plans/ar-18/faults-46.mjs`) and 5 in the look (`ui/tests/front-check.spec.ts`), each found. A change of look with the plan in view takes 158 to 174 ms at CPU 6x on the board, with a limit of 200.
- **Went wrong:** The names had a ground behind them so that no line went through, and at a normal size the red line still seemed to touch the letters; now a row draws its lines under its name. For some hours a switch held the drawing back in three themes that could show it, one mechanism more for nothing; it is out again. Escape in the middle of a drag brought the bar back, and the finger that was let go took it again. The days over the plan were measured before their letters had come, and lay on each other. A fresh reviewer found three errors: in Safari a press on a button would have put the bar down before the press counted, two writes that both failed left days in the list that the app had refused, and the page threw when the app took the work away under the hand. My repair of the writes had an error of its own, which the second look found; now the rule is one line: a bar has the days of its newest write that was not refused. The first measure of a change of look said 2 seconds: the trace showed another component just out of view, slow on `main` too; TK-44 repaired it. What was left of it showed that the plan itself read the width of its words four times in one frame; now it reads them one time.
- **Picture:** `docs/plans/ar-18/phone-46.jpg`, `docs/plans/ar-18/desktop-46.jpg`, `docs/plans/ar-18/themes-46.jpg`

### AR-18.45: charts, points
- **Changed:** `chart` draws points too, with a scale of numbers along the foot.
- **Decision:** the place of a row is a column of its table, so the row keeps its name and the scale takes its name from the head of the column. Lost: the number in the name of the row. Two rows at one point make a larger one. Lost: to move one aside, which would show a number that is not in the table. A row with no place is counted in words over the plot.
- **Numbers:** 29 planted faults in the code (`docs/plans/ar-18/faults-45.mjs`) and one in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** four of the first 25 planted faults were not found at first. One was that nothing says that a row is not drawn: the test read the words of an element that was hidden. On the first pictures full points that touch were one spot, and a circle looked smaller than a square of the same size. A fresh reviewer found that a column of places with no name lost its scale in silence, and that a bar went away when its row had no place.
- **Picture:** `docs/plans/ar-18/phone-45.jpg`, `docs/plans/ar-18/desktop-45.jpg`, `docs/plans/ar-18/themes-45.jpg`

### AR-18.44: charts, bars
- **Changed:** `chart` draws bars too: beside each other, in a pile, or lying.
- **Decision:** a second kind of one component, with one table and the same keys. Lost: a component of its own. Bars begin at 0 and no setting changes it. No number is an empty place and 0 a thick line, so nobody takes one for the other. The fillings are lines drawn in each bar. Lost: patterns of SVG, which need an `id` that two charts would share.
- **Numbers:** 26 planted faults in the code (`docs/plans/ar-18/faults-44.mjs`) and one in the look (`ui/tests/front-check.spec.ts`), each found.
- **Went wrong:** three of the first 23 planted faults were not found. One was the main rule: bars that begin near the smallest number, for the table of the test had a 0 in it. In esc by night an empty bar was a dark patch on the gradient, seen in the pictures and in no check. A fresh reviewer found that a pile of five columns showed four of them as if they were all, and that a new line in the code had made an older planted fault blind. On a page from right to left the axis said "5-" for -5, in the lines too.
- **Picture:** `docs/plans/ar-18/phone-44.jpg`, `docs/plans/ar-18/desktop-44.jpg`, `docs/plans/ar-18/themes-44.jpg`

### AR-18.43: charts, lines
- **Changed:** `chart`, the numbers of a table as lines, with the table in it.
- **Decision:** the picture is drawn from the cells of the native table that stands under it, so the two cannot say different things, and with no script the table is there. Lost: numbers in the script and a table beside them. What is read stands over the plot. Lost: a box at the mouse, which covers the lines. Bars and points become two more kinds of the same component. Lost: three components with one table each.
- **Numbers:** 86 planted faults in the code (`docs/plans/ar-18/faults-43.mjs`) and 5 in the look (`ui/tests/front-check.spec.ts`), each found. No theme adds a rule over the base.
- **Went wrong:** three of the first 66 planted faults were not found, and one of them was a plot upside down: the test read the numbers back by the words of the axis, which were upside down too. The front check found that the axis kept its places when the letters got another size, and that the triangle of the browser before "The numbers as a table" could not be measured, so the base draws its own. In portfolio the grid was as black as the lines. A fresh reviewer found three errors: a language tag as `en_US` stopped the whole library on the page, a table with "1,204" in each cell said "No orders yet" and hid the table, and of two rows named "Mon" the hand jumped to the first. My repairs of these brought two new ones, which its second look found. The chart also measured itself at each change of look far out of view; now it waits until a person comes near.
- **Picture:** `docs/plans/ar-18/phone-43.jpg`, `docs/plans/ar-18/desktop-43.jpg`, `docs/plans/ar-18/themes-43.jpg`
### AR-18.41: a text editor
- **Changed:** `text-editor`, a field for a text with headings, lists, bold, italic and links, with its tools in a bar.
- **Decision:** what is pasted is read as data and drawn anew, with new nodes of nine kinds. Lost: a list of what is bad, which has a hole one day. The value stands in a native textarea, so a text that was saved is cleaned before it is in the page.
- **Numbers:** 50 pieces of foreign code, each by a paste, a drop, a keyboard and a saved text (`ui/tests/lib-text-editor.spec.ts`): none ran, none was fetched. 50 planted faults in the code (`docs/plans/ar-18/faults-41.mjs`) and 4 in the look, each found. A letter in a text of 1,000 lines takes 7 ms, and 1 ms in the browser alone. esc adds one name to a rule, the others nothing.
- **Went wrong:** a letter took 58 ms at first: the browser broke the hidden value into lines one letter wide. The box for a link lay over the words that it was for, on a phone. And "Heading" stayed marked in the bar when one had gone on: a picture showed it, no test did, and now one does. A fresh reviewer found the worst: a pasted form with a field of the name childNodes stopped the reader, and a saved one stopped the whole library in the page.
- **Picture:** `docs/plans/ar-18/phone-41.jpg`, `docs/plans/ar-18/desktop-41.jpg`, `docs/plans/ar-18/themes-41.jpg`

### AR-18.40: a picture row
- **Changed:** `picture-row`, pictures or cards beside each other of which some are in view.
- **Decision:** only whole pictures stand in the row, so it begins and ends where the page does. Lost: a piece of the next one at the edge, which says that there is more, and breaks the grid; a line, the words "1 to 2 of 7" and two buttons say it here. It scrolls as a native list. Lost: slides that hide each other, for then a screen reader and a page with no script lose the rest. It never moves by itself. Lost: a row that turns, with its button to stop it.
- **Numbers:** 54 planted faults in the code (`docs/plans/ar-18/faults-40.mjs`) and 6 in the look (`ui/tests/front-check.spec.ts`), each found. No theme adds a rule over the base.
- **Went wrong:** 11 of the first 53 planted faults were not found. Ten showed tests that asked too little, and one showed code that did nothing, which went out. When the app drew the row again in its listener, the button lost the focus; a test found it. In portfolio by day the piece in view had the colour of the line under it. The first repair gave it the orange, and a fresh reviewer measured that in grv: 1.8:1. Now the piece is thicker than the rest, and the front check measures it. The reviewer also held the row between two pictures, with one in view, and it said "1 of 5". The front check itself pushed the row to its end and then said that the first pictures were gone.
- **Taken in later:** AR-21.4 had drawn the forms while AR-18.17 and AR-18.39 were built beside it. Side by side a month alone and the month of `date-range` had other letters in each theme. The drawing of `date` went from 18 lines to 9, for the field has the rest. Made fully equal, the month was 84 % the same in rcl and esc, over the limit of 80, so the chosen day has the corner of its theme and portfolio its heavy heads, for rcl and portfolio were 82 % the same. A second reviewer found three errors in these drawings: with forced colours in grv the marked name had 1.4:1, a month in a window of grv 1.1:1, and the placeholder of a wrong note in portfolio 1.1:1. A test for each stands in `ui/tests/lib-base.spec.ts` now.
- **Picture:** `docs/plans/ar-18/phone-40.jpg`, `docs/plans/ar-18/desktop-40.jpg`, `docs/plans/ar-18/themes-40.jpg`

### AR-18.39: a name with @, and a foot bar
- **Changed:** `at-name`, a text in which a sign opens a list of people or things; and `foot-bar`, the main places of an app at the foot of a phone.
- **Decision:** the list hangs on the field, as wide as it is, and stands still while one writes. Lost: a list at the letter, which jumps with each word and has no room on a phone. A name is plain words in the text, read again at each letter. Lost: hidden marks in the text, which break when a person changes a letter.
- **Numbers:** 69 planted faults in the code (`docs/plans/ar-18/faults-39.mjs`) and 7 in the look (`ui/tests/front-check.spec.ts`), each found. rcl adds no rule over the base, portfolio and grv one each, and esc six.
- **Went wrong:** 12 of the first 62 planted faults were not found. Ten showed a test that asked too little, and two showed code that did nothing, which went out. The front check found the quiet words beside a name too weak on the marked line, 3.9:1 in grv, which nobody had seen in the pictures. A fresh reviewer found the worst one left: a saved note whose names the app looks up later lost all who were named in it, with no sign of it. The foot bar of esc had 81 % of the styles of rcl, one over the limit, and only the check of all looks on GitHub said so; it got a drawing of its own.
- **Picture:** `docs/plans/ar-18/phone-39.jpg`, `docs/plans/ar-18/desktop-39.jpg`, `docs/plans/ar-18/themes-39.jpg`

### AR-18.17: a month, and a date
- **Changed:** `month`, the days of one month to pick one from; and `date`, one day that is typed or picked from that same month. One markup, four themes.
- **Decision:** the value stays in a native date input, also where nobody sees one, so the form and the reset are the browser's. Lost: a value of our own. `date-range` keeps its markup, for its new drawing waits for its merge. What is not free is struck out, and what is out of reach is only faint.
- **Numbers:** 41 planted faults in the code (`docs/plans/ar-18/faults-17.mjs`) and 7 in the look (`ui/tests/front-check.spec.ts`), each found. The keys and the days are the 60 lines of `ui/lib/calendar.js` that `date-range` had already.
- **Went wrong:** 82 % of the styles of the month were the same in rcl and in portfolio, and the check calls more than 80 % one look. The title got the letters of the titles of each theme, and portfolio its full line under the names of the days. Four planted faults were not found: two showed code that did nothing, and it went out; two showed a test that was missing. A fresh reviewer found two real ones: the box stayed open when an app drew the days again as it heard the day, and a year of five digits, which a browser takes, threw an error and left the box empty.
- **Picture:** `docs/plans/ar-18/phone-17.jpg`, `docs/plans/ar-18/desktop-17.jpg`, `docs/plans/ar-18/themes-17.jpg`

### AR-18.38: any colour, and stars
- **Changed:** `any-colour`, a field where one types a colour or picks it by hand; and `stars`, which a person gives or reads.
- **Decision:** the code stands in the page and the box is an extra, for typing is the way that hits. Lost: a box that must be opened first. The stars are native radios with a button that takes them back. Lost: a second press on the same star, which nobody finds.
- **Numbers:** 52 planted faults in the code (`docs/plans/ar-18/faults-38.mjs`) and 8 in the look (`ui/tests/front-check.spec.ts`), each found. rcl adds no rule over the base, and portfolio two (`ui/fronts/portfolio/theme.css`).
- **Went wrong:** the page hung when the field was switched off: the script wrote `disabled` again on what was off already, and the library answered its own change without end. A test found it. The first radios had an opacity of 0, and so the front check passed over them and did not see stars that were too small; now they have no drawing of their own and are measured. A fresh reviewer found the worst one left: a form that is off while it loads, and then goes on, left the button off.
- **Picture:** `docs/plans/ar-18/phone-38.jpg`, `docs/plans/ar-18/desktop-38.jpg`, `docs/plans/ar-18/themes-38.jpg`

### AR-18.37: floating button, and two lists
- **Changed:** `floating-button`, the main action of a page, always in reach; and `two-lists`, what is there and what one chose from it, in its order. One markup, four themes.
- **Decision:** the button is flat, with a gap in the colour of the page round it. Lost: a shade. In the lists the buttons have a plus and a minus, and arrows are for the order alone. Lost: arrows to the sides, which are wrong as soon as the lists stand under each other. The one loud thing in the lists is the point on what went over just now.
- **Numbers:** 47 planted faults in the code (`docs/plans/ar-18/faults-37.mjs`) and 7 in the look (`ui/tests/front-check.spec.ts`), each found. Rules that rcl adds over the base for the two: 3 (`ui/fronts/rcl/theme.css`).
- **Went wrong:** the first gap round the button was its border, and pushed it 3 px off the grid. In esc the tick could not be seen, for its colour of "picked" is a pale light. The red sign had 2.4:1 by night, where the button is light. The front check called the menu wrong one time in two: it had no layout of a box that hangs, because it looks for that in the file of the part alone, and the browser put the menu in the middle. The review found the worst one: with an app that draws the lists again in its listener, each thing that went over was there two times, and went out so with the form.
- **Picture:** `docs/plans/ar-18/phone-37.jpg`, `docs/plans/ar-18/desktop-37.jpg`, `docs/plans/ar-18/themes-37.jpg`

### AR-18.42: a QR code
- **Changed:** `qr-code`, a link or a short text as a code for the camera of a phone, with the same link beside it.
- **Decision:** the squares are dark on white in each theme, by night too. Lost: light squares on the dark ground, which looks calmer and which some cameras do not read. Each square is a whole number of pixels and the rest is free ground, so codes beside each other are equally wide. Lost: a code that fills its place to the edge. The code is made in the page by code of our own. Lost: a package, for the library has none.
- **Numbers:** the squares are those of another encoder, segno, in 164 codes: 20 sizes at four levels (`ui/qr-code.test.mjs`). 864 pictures of the drawn component, each read by ZXing or jsQR, and no wrong text (`docs/plans/ar-18/read-42.py`). 38 planted faults in the code (`docs/plans/ar-18/faults-42.mjs`) and 4 in the look (`ui/tests/front-check.spec.ts`), each found. No theme adds a rule over the base.
- **Went wrong:** the first codes were as wide as their squares allowed, so four codes beside each other had four widths. A long text drew squares of 2.86 px, for the place took the size that a browser gives a picture with none; a test found it. A page with a margin of 0 for all elements pushed the code into the corner of its place; the test of the base found that. A fresh reviewer found the worst one: an app that gives the new address at once, in its listener, got a component that waits for ever, for the library wrote "waits" after it. The demo answered after a second and hid that. The repair broke two smaller things, and the same reviewer found both. No real phone was here: that is the open point.
- **Picture:** `docs/plans/ar-18/phone-42.jpg`, `docs/plans/ar-18/desktop-42.jpg`, `docs/plans/ar-18/themes-42.jpg`

## 2026-12-29

### TK-36: the board does not move when its letters come late
- **Changed:** the board of the library, and no component. The first look is drawn in stand-in letters as wide as its own until those come, and the first picture waits until all switches are there.
- **Decision:** letters of the same width, for they help however late the real ones come. Lost: to ask for the letters first, which makes the time shorter and leaves the fault; and to let the script wait for them, for then no part answers a hand on a slow line. For the switches lost: a width kept free in the CSS, which helps at one width of the page alone.
- **Numbers:** with the letters 700 ms late 80 of 80 loads over the limit of 0.01 before, 0 of 80 after; the largest 0.01255 before and 0.00166 after (`CHANGELOG.md`). The limit is the same.
- **Went wrong:** the first measurements showed nothing, for the machine had Inter, the letters of the look, as those of its system. The first repair left one load at 0.0078, which was a second fault. The repair of that one did nothing at first: the browser goes on at the start of the element that `rel="expect"` names, and not at its end.
- **Picture:** none, for the last picture is the same to the pixel.

### TK-38: the tests of the front check run side by side
- **Changed:** how the tests of the front check wait. Each makes the same run as before.
- **Decision:** runs side by side in each worker, long and short ones apart, the instruments with the load they had, and a run as one step for the test runner. Lost: 12 tabs for all, which was faster and missed a planted fault; and a tab that is used again, for 3 %.
- **Numbers:** 570 tests on four processors, 680 and 604 s before, 449 s after. With the long ones side by side too it was 402 to 426 s, and they came to 27 s of their 30 on GitHub. There 617 s before and 498 s after, one run each. The aim was 60 %.
- **Went wrong:** the first good number, 53 %, did not hold. On GitHub a flash of 0.4 s was over before the crowded check looked, and the longest runs passed their 30 s. And the machine itself was up to a sixth faster or slower from one run to the next, so single runs had led the choice of what to try.
- **Picture:** none, for nothing that a person sees changed.

### TK-40: the checks do not grow with each component
- **Changed:** what a pull request looks at, and on which machine. main looks at all, as before.
- **Decision:** a list of files that are known to concern one component or none, and for each other file all is checked. Lost: a list of files that concern all, for a file that nobody thought of would be left out without a word; and a third worker for the board, which was faster and turned two tests red.
- **Numbers:** on GitHub, main at e63eeda beside run 52474332299 of the pull request, all tests in both: `front` 14.0 and 9.9 min; the four parts of `board` 15.4, 8.0, 6.7 and 19.8 min, and 15.9, 12.8, 11.9 and 15.3 with the 12 looks in them, before the board at each width got faster and the parts were cut by real times. The same machine: `front` for a change of one component 30 s. Two test components more: 1 to 2 s in `front`, no planted fault more in `ui`, and 22 tests more in `board`, whose pages with all components took between 4.3 s less and 2.8 s more in two pairs of runs, which is the noise of the machine.
- **Went wrong:** the first graph of who takes what from whom was too wide, for a word like `date` or `row` stands in many files, and then one was missing, which its own test found. The review found two ways past the choice: a component that came onto a page by the import of another one, and four jobs that could each cut another list.
- **Picture:** none, for nothing that a person sees changed.

### TK-37: the front check does no work two times
- **Changed:** the check of all looks. It says the same and takes 55 % of the time.
- **Decision:** more tabs that wait side by side, and less work in each. Lost: to draw with no clock, which is faster for one tab and burns a third of the processor in empty frames; and a server for the files, for 5 %.
- **Numbers:** 16 looks, 117 parts and tiles, two modes, four processors: 866 s before, 475 s after. The same 65 lines in the same order, and the same 5,415 comparisons of two looks. All planted faults of `ui/tests/front-check.spec.ts` and `front-check-outside.spec.ts` found.
- **Went wrong:** the faster check called a line missing that comes 100 ms after its region: the old one had been slow enough to see it, and nobody knew that it had to wait. The first good number, 59 %, was wrong: the copy that was measured had no `portfolio` in it. A fresh reviewer found two faults that the 16 looks do not have: an address with a semicolon took the next rule of a look with it, and the answer of WebKit could stand for that of Chromium.
- **Picture:** none, for nothing that a person sees changed.

### TK-44: a change of look does not draw what waits
- **Changed:** the board and the toolbar. A change of look in the four looks that the base draws takes 81 to 103 ms with the `picked-card` in view on GitHub.
- **Decision:** in the frame of a change the board wears the drawings of the parts that one sees, and the whole sheet a moment later. Lost: a sheet for each part all the time, which is a larger change of the board for the same frame; and to leave the names (`--a-...`) away from the tiles that wait, for 15 ms of 300.
- **Numbers:** 133 to 176 ms before, on a normal runner; single changes of 1,759 to 2,028 ms on a slow one, and none now (`docs/plans/tk-44/README.md`). 748,476 questions of the browser for 429 elements in one frame before. The limit of 200 ms is the same.
- **Went wrong:** the pause of 300 ms was made so that a change would be quick, and it began with the tap: on a slow machine it ended inside the change and made it ten times longer. The first form of the repair left the board with the drawings of one frame when two changes came close together; the new test that compares each part with both sheets found it.
- **Picture:** none, for no drawing changed.

### TK-41: what comes right after a reset stays
- **Changed:** eleven parts let go of what they kept when a form is reset, before the next thing that a script or a person does. And the tests that ask if something is fast measure again on five new pages before they say no.
- **Decision:** one rule in the core, `afterReset()`. Lost: to wait in the test until the timer has run, which hides a fault that an app can meet; and to let go in the event itself, for the browser has not put the first values back then, and an app can still stop the reset.
- **Numbers:** 9 of the 10 tests of `ui/tests/lib-reset.spec.ts` red before and all green after; the tenth holds what must not change. The test that began it and the two new ones for `at-name`: 150 of 150 green with the processor 4 times slower. The two lists of 500 answers, with other work beside them: 40 of 40 green, three of them only at the second look, and a planted slow list red in 40 of 40.
- **Went wrong:** the test had been red one time and nobody could make it red again: 10 of 10 green with the old code, also 4 times slower. Only a test that writes in the same turn shows it each time. The first repair of `combobox` brought the first pick back over the words that came after the reset; the new test found it. The second one sent the first value beside words that were not its own, with no error, and a fresh reviewer found that. The first `steady.ts` took the middle of three rounds in one page and did not see what is slow only the first time; the reviewer planted that too.
- **Picture:** none, for nothing that a person sees changed.

### AR-22.1: twenty components that each theme had drawn by hand
- **Changed:** 20 of the 66 components that each theme still drew by hand have one markup and a drawing in the base. The same page goes from one theme to another in 14 themes, with a table, a drawer, a reader and a list to edit in it.
- **Decision:** rcl's drawing is the default, and the other three say what is theirs. The layout stands beside the drawing and not in the CSS of the library, for that one reaches old pages. Lost: to keep the buttons in these components as they were, in portfolio in narrow capitals; they are the buttons of the theme now, as in the 63.
- **Numbers:** 2,208 pairs of pictures before and after (`docs/plans/ar-22/same.json`). In rcl 12 of the 20 differ in less than 3 of a hundred pixels at rest; in esc `table` differs in 68.
- **Went wrong:** in the first pictures each row of portfolio was orange. A rule for a press had four brackets in each other, and the program that weighs the rules cut its beginning off and said nothing. It counts them now.
- **Picture:** `docs/plans/ar-22/portfolio-light.jpg`, `docs/plans/ar-22/grv-light.jpg`, `docs/plans/ar-22/esc-dark-dense.jpg`, `docs/plans/ar-22/rcl-light.jpg`

### TK-47: two touch tests that came and went
- **Changed:** two tests, and no component. The pinch and the finger that stops a page no longer hang on when a frame comes, or on a delay under 1.7 s.
- **Decision:** to take the clock and the frames out of the stroke. Lost: a wait after each move of the pinch, which still hangs on when a frame comes; a wider limit for the size of the page; and to try again when it is red.
- **Numbers:** on a busy machine 5 of 30 red (the pinch) and 12 of 80 (the finger) before; after, 0 of 150 and 0 of 100 (`docs/plans/tk-47/README.md`). One pinch of the same eight moves on a page with no library: 1.984 to 2.408 times with no wait and 2.986 with a frame after each move; now 1.600 with any wait.
- **Went wrong:** both tests blamed the library, "not the same as with no library" and "it only stops the page", and the fault was in the fingers of the test. The page alone, with no library, showed it in one minute.
- **Picture:** none, for nothing that a person sees changed.

### AR-23.1: doors, and compare
- **Changed:** `doors`, panels side by side of which one is open and the others are strips with their names; `compare`, two states of one thing with a line between them, and nearer. The zoom of `large-picture` is a file of its own now, and both use it.
- **Decision:** doors are an accordion where one is always open, and not tabs, for each panel stands beside its own name. What is in a door is as wide as the open one from the beginning. Lost: a body that grows with its door, whose words break anew in each frame. The line is a native range. One finger is the line's to the side and the page's up and down, also when the picture is nearer. Lost: one finger that moves a near picture, for in the middle of a page it would hold the scroll. The names stand over the picture, or the line would run through them.
- **Numbers:** 50 planted faults in the code (`docs/plans/ar-23/faults-1.mjs`) and 6 in the look (`ui/tests/front-check.spec.ts`), each found. Two rules in the theme of rcl, none in the three others.
- **Went wrong:** in the first picture a door with two lines of text was as high as the window, because a name that stands on its side takes the height of the window when nothing gives it one. The two arrows on the grip pointed at each other. A new width made the doors slide though nobody had pressed, and the front check found it. The focus was lost when an app drew the doors again, for the code asked where the focus was after the app had answered. Four of the first 38 planted faults were not found: two tests said "with no script" and the browser still had one, one looked at the name while it went by, and one never asked the outer doors again. In rcl the words of a door that closes were read through its name, and the picture of the slide showed it. A fresh reviewer found one error and eleven smaller things: an `img` in a `picture` kept the size of its file, so the two states did not lie on each other; a second finger ended a drag and the app never heard `change`; a person who scrolled on during a slide was pulled back; and a second press during a slide left a gap of up to 82 px in the row. The test of a page with rules for all elements came last and found two more: the hidden range and the names of the doors took the colours of the page.
- **Picture:** `docs/plans/ar-23/phone-1.jpg`, `docs/plans/ar-23/desktop-1.jpg`, `docs/plans/ar-23/themes-1.jpg`

### TK-45: the years that nobody sees do not cost a change of look
- **Changed:** `thread` and the board. A change of look with the thread in view works out 360 to 545 elements in two rounds, and not 594 to 742 in three.
- **Decision:** the component says which rows are in view, and the board leaves out the others for one frame. Lost: to leave them out always, for then find in page and a screen reader do not reach them; fewer years in the diary, for they make it no quicker; and a new fixed work for the judge of the test, which was not needed.
- **Numbers:** main and this branch in turns on one machine: 160 and 126 ms in the middle look. On a normal runner of GitHub 104 to 124 in each look; the aim was 140. The small points that go round the discs are the largest cost that is left, 25 ms (`docs/plans/tk-45/README.md`). The limit of 200 ms is the same.
- **Went wrong:** `content-visibility: auto` was there to make the thread cheap, and it made this one frame dear. The first measure said that only both halves of the repair together help; a fresh reviewer measured again, and the years that nobody sees are most of it (14 of 19 ms). It said too that the small points cost nothing, which was true only as long as the second round hid them. Two runs of a test on two machines could not tell a repair from a slower machine; two builds in turns on one machine could. And two pages that hold a copy of the component were old after the change; their tests found it. After the merge a new test came and went on GitHub, always by a multiple of 16 px: it had found an old fault, a year that was held higher than it is drawn, so the list got shorter under the finger.
- **Picture:** none, for no drawing changed.

### AR-21.8: one app, 14 themes
- **Changed:** an example app of 20 components, and ten themes that are values alone. One command gives the app another theme, and no line of the app changes.
- **Decision:** the ten have a file of their own, `values.css`, which an app gets and the board does not read. Lost: all 14 on the board, for the front check would not end in its 30 minutes. Lost too: a rule here and there to make each of the ten more its own; they are values and nothing else, so one sees what values can do.
- **Numbers:** 25 to 44 names for a theme, 0.8 to 1.8 kB. The four themes with a character have 37 to 105 rules more (`docs/plans/ar-21/report.md`). Nine of 180 comparisons of two of the ten are at or over the 80 % that the front check calls one look, the highest 88 %.
- **Went wrong:** the first test of the app was green in all 14 themes, and the loud button did not answer a hand in minimal and fantasy, nor a press in five of the ten. The test had asked for words, sizes and work, and not for that. A run of the front check in a copy found it. The base has it now, and the test asks for it.
- **Picture:** `docs/plans/ar-21/themes-8.jpg`, `docs/plans/ar-21/desktop-8.jpg`, `docs/plans/ar-21/phone-8.jpg`, `docs/plans/ar-21/middle-8.jpg`

### TK-48: a planted fault asks for the scenes that it needs
- **Changed:** how much one test of the front check looks at. The check of the looks is the same.
- **Decision:** each long case names the scenes whose controls are walked through. Lost: a wider limit, which hides the next slow part; and to work the scenes out from the wanted faults, for a fault in the rail is told with the state "rest".
- **Numbers:** the longest case 27 s before and 16 to 18 s after, and the whole step 636 s before and 490 to 529 s after, on one machine with four processors (`CHANGELOG.md`).
- **Went wrong:** a reviewer saw that the scenes of one case met its fault in a box and no longer in the row that its name speaks of, and the test was green all the same. One case needed a scene that nobody expected: a walk leaves the page in another state for what comes after it. And the times of a few chosen tests were two times too long, for the runner also runs those that were left out.
- **Picture:** none, for nothing that a person sees changed.

### TK-35: the front check reads a page that stands still
- **Changed:** when the check reads a page, and no component. Two finds that came and went are gone.
- **Decision:** one wait after a new size of the window, for all that is read, and a message of a new size that is none stops at the door. Lost: to ask a second time when something is red, which hides a fault that comes and goes in a component too; and a wait in each rule.
- **Numbers:** 30 of 30 runs right for each of the two on a slowed machine. The step of `ui` 12.3 and 12.0 min, 12.3 and 12.2 before; `front` 48.0 s and 49.1 s before, for six components (`CHANGELOG.md`).
- **Went wrong:** both guesses that came with the row were near and not right: the panel does not glide and no colour fades. Load alone never made the second fault, in 60 runs. It came when the processes of the browser were stopped at random. The first repair waited in each page and made `ui` 6 % longer; now only a page waits where a script hears of the window.
- **Picture:** none, for nothing that a person sees changed.

### AR-23.2: file preview, and what upload and progress got
- **Changed:** `file-preview`, one file as a tile; an `upload` where one file fills the place, that takes a paste and saves by one function of the app; `progress` gives its share as a number.
- **Decision:** no picture and a broken one are two forms, a whole sheet and a torn one, and the word is "Cannot be shown", for the file can be well where the browser cannot draw it. Lost: one grey box for both. A picture stands whole in a place of one shape. Lost: one that is cut to its tile, for a first page without its head is any page. One file fills the place when its row stands in the area, so the markup says it and there is no new switch. A file that is refused never fills the place. All that is new in `upload` is asked for.
- **Numbers:** 76 planted faults in the code (`docs/plans/ar-23/faults-2.mjs`) and 4 in the look (`ui/tests/front-check.spec.ts`), each found. Eight pictures of two older pages are the same pixel by pixel as before. One rule in the theme of grv.
- **Went wrong:** the link of a tile did not cover its picture, for the picture comes later in the markup; the front check named it as a target of 20 px. The reason of a file that failed was written in its row and not in the progress that stands outside, and the first picture showed a sign with no word. In a list with "Save" the bars ended at three places until all rows shared one column. The first planted "broken looks as no picture" was not found: the words under the sheet always differ, so the check compares the sheets with no word. In grv by night the sheet was nearly as dark as its ground; it has the ink of the theme now. A fresh reviewer found two errors and eight smaller things. "Save all" waited for ever for a file that a person had taken away, when the app did not look at the signal, and my test had taken away the wrong file. What came in while it was at work was left out with no word.
- **Picture:** `docs/plans/ar-23/phone-2.jpg`, `docs/plans/ar-23/desktop-2.jpg`, `docs/plans/ar-23/themes-2.jpg`

### AR-23.3: stage, the place where the work lies
- **Changed:** `stage`, a place for a page, a slide, a picture or a poster, that a person moves and comes nearer to. The two taps of `large-picture` stand in `ui/lib/zoom.js` now, so three components share all of the zoom.
- **Decision:** one finger moves the work while there is more of it on that side, and else the page scrolls. Lost: a finger that is always the page's, as in `compare`, for here the work is what one came for; and a place that takes each finger. The four ways are always there, or the page would jump. Two lines in the frame say which piece one sees; lost: the small map, which lies on the work. The place is written on the two elements that move, by no name.
- **Numbers:** a page of 12,000 words at CPU 6x, pulled: 0 of about 143 frames over 50 ms in three runs, and up to 2,117 ms for one frame by the names of `large-picture` (`docs/plans/ar-23/frames-3.mjs`). 45 planted faults in the code (`docs/plans/ar-23/faults-3.mjs`) and 4 in the look, each found. No rule in a theme.
- **Went wrong:** the first drawing asked all words of a page again when a hand came down, for one rule had `:has()`, and a rule for all that glides did the same; a test that counts elements found the first. It did not count the hand of the mouse that closes: that cost 100 ms, and only the clock showed it. The library took the layout of a slide away with `display: block`, and the first picture showed it. An engine has the name `stage` since weeks, and `take.py` would not bring the component; the last run of the tests before the push said so. A fresh reviewer found one error and eight smaller things: the browser scrolls a box to a link that gets the focus, and the work was lost then, also with "Whole".
- **Picture:** `docs/plans/ar-23/phone-3.jpg`, `docs/plans/ar-23/desktop-3.jpg`, `docs/plans/ar-23/themes-3.jpg`

### TK-46: the nightly run in WebKit
- **Changed:** 13 files of the library, for Safari's engine; the letters of the test pages; the last step of the build of the board; and how the night is cut into parts.
- **Decision:** one repair in the core for what the browser does to several parts: the arrows from right to left, and the place that Safari takes away after a focus. Lost: to leave these tests out for WebKit, for a person with an iPhone meets the same; and a rule for each table in a dialog, for it took the limit away from a dialog with a height of its own.
- **Numbers:** 37 reds told by run 52493370764, and 1,678 of 3,691 tests not run in it. One pass of styles over the board in WebKitGTK 1.9 s before and 1.2 s after (`docs/plans/tk-46/README.md`). 1,063 tests of the changed parts green in Chromium.
- **Went wrong:** the night stopped at six red tests in each part, so the row named seven and there were more than thirty, and 1,678 tests had not run at all. The browser of the night cannot be fetched in a session, so the tests ran in another build of the same engine, driven by Playwright. It found the same faults, and some that were its own. The first repair of the table in a dialog took the height from the dialogs that have one, and a huge table in it stopped at row 225: a fresh reviewer found that.

### TR-4: a train of four
- **Changed:** nothing new. TR-3, AR-23.2, TK-46 and the end of TK-45 come to main together, so the long tests run one time for all.
- **Decision:** where two rows had given one function of the front check a new argument each, it takes both. Lost: to leave the name of the scene out for an upload, for then a case that names its scenes would stop there.
- **Went wrong:** git joined two lists of the records without a conflict, and one line was lost and two stood twice. A comparison of the lines found it, and no test does. And a test of TK-45 was red on GitHub now and then, on two branches: it measured a list in the frames in which the browser still puts real heights in the place of guessed ones.
- **Picture:** none of its own.

### AR-23.4: a box with handles
- **Changed:** `handles`, a box on a stage that a person moves, sizes and turns; a crop frame is the same component with one attribute. `stage` got `over()`, for what lies over the work.
- **Decision:** the box lies over the work and not in it, so a handle has one size at each zoom. The numbers are px of the work; lost: a share from 0 to 1, and px of the screen. Five number fields are the way with no drag; lost: 16 buttons over the work. Round a small box the handles stand further out; lost: handles that go away. The stage leaves half a handle free round the work, or a handle at the edge has 22 px.
- **Numbers:** a drag is right at seven sizes of the work, 100 to 800 %, and a handle has its 44 px at four sizes with five boxes (`ui/tests/lib-handles.spec.ts`). 60 planted faults in the code (`docs/plans/ar-23/faults-4.mjs`) and 3 in the look, each found. No rule in a theme.
- **Went wrong:** four of the planted faults were not found at first, for the tests did not go there: a hand that trembles, a second finger in the middle of a drag, a handle that would change its side in the hand, a number that is half typed. The light line beside the dark one was 1 px and got lost between two pixels on a dark work; it has 2 px now. A fresh reviewer found two errors that no test went to: a box in a closed tab lost its numbers, and a box that was added later could not be moved. The first repair of a third find lifted the whole box that is on, so a photo covered its caption; now only its line and its handles lie over the others.
- **Picture:** `docs/plans/ar-23/phone-4.jpg`, `docs/plans/ar-23/desktop-4.jpg`, `docs/plans/ar-23/themes-4.jpg`

### TK-43: a new component starts its own checks
- **Changed:** what a slice writes when it adds a component: a file of its own, and no line in a shared list. And what the tests of the board open: a board with few tiles when they do not ask the tiles.
- **Decision:** the old lists stay, and a component stands in its file or in them. Lost: to move all 147 in one step, for four slices were open that write in the same lines. Lost too: a few tiles with only their own code, for a style that reaches another part would not be seen there.
- **Numbers:** a pull request with one new component runs about 27 of 98 minutes of the test time of `board`, and before all of it. Two ordinary test components more on main: 1511 s and 1511 s in the files that open the board; two of the largest 17 s more in 1428. The five files with the most of it, main beside this step under one load: 1645 and 1344 s.
- **Went wrong:** three causes were thought of and two were wrong. The tiles are not most of the cost of a page: the first try saved 13 %, for each page had 15 looks in it. The questions of a width are not slow either, 40 ms; the same page was opened and walked three times. A first helper took components for shared files, and 40 tests of the site were red. The rows of a phone were written down for the whole board, and were wrong with few tiles: only a try with a planted component showed it. The review found that one file could make the check blind for all others. On GitHub the first run was green and badly cut, 24 minutes for one part of `board` and 7 for another: the cuts stood on an old count of the tests, and every new component moved them.
- **Picture:** none, for nothing that a person sees changed.

### TR-5: a train with a moved floor
- **Changed:** nothing new. TR-4, the repair of TK-45, AR-23.4 and TK-43 come to main together, so the long tests run one time for all.
- **Decision:** the three components that came after TK-43 was written stay in the old lists. Lost: to move them to files of their own on the way, for a train builds nothing, and the lists still work.
- **Numbers:** 25 files with a conflict in the merge of TK-43, many of them in a list that is one line of many words. Put together word by word, 10 places in 7 files were left for a person.
- **Went wrong:** TK-43 had moved the wait for the letters to a new file while TK-46 repaired it in the old one. git showed a conflict in the old file only, and with the new one taken as it was the repair would have been lost, in a test that is red in WebKit alone. A list of all lines that each branch had added found it. Two style sheets of the board were taken for generated files, and a count of the names in each file found that. On GitHub one test was red: it pressed a button that still slid its last pixel, and the test runner scrolls the page before it tries again. The 472 px of the red run were exactly that scroll, and no late file of the page gave this number.
- **Picture:** none of its own.

### AR-23.6: undo, the steps of a whole tool
- **Changed:** `undo`, two buttons and the keys, for the steps of a whole tool. Before, three components had a last step of their own, and nothing held one order for all.
- **Decision:** the app gives two functions and a few words for each step; lost: a picture of the whole work after each one. In a field the keys stay the browser's, also when no typing is left; lost: the step of the tool then, for one key would do two things. The sentence is seen and not only heard, and has its room from the beginning.
- **Numbers:** 46 planted faults in the code (`docs/plans/ar-23/faults-6.mjs`) and 4 in the look, each found; 100 steps as the limit. No rule in a theme.
- **Went wrong:** four of the first 44 planted faults were not found, and each time the test was too weak: one measured the page at a width where nothing had to go under the buttons. A fresh reviewer found one error: an app that gives one object for two steps got them back in the wrong order. And the page moved by a row when it was dense, which the text said it never did. Chrome has one list of the typing for all fields of a page, so a key outside a field changes one that nobody looks at; a test found it. On GitHub a test of the drawer was red, as on two other branches this day. The first repair was wrong, for it was shown with a cover that was planted and not with what GitHub does; the same two numbers came back. The right one came from a measure of the page while the drawer glides: 472 px, the same as there.
- **Picture:** `docs/plans/ar-23/phone-6.jpg`, `docs/plans/ar-23/desktop-6.jpg`, `docs/plans/ar-23/themes-6.jpg`

### AR-23.5: page strip and signature
- **Changed:** `page-strip`, the pages of a document in a grid, to tick, move, turn and delete; and `signature`, a name that is drawn or typed, and that the app gets as a picture.
- **Decision:** while one drags, nothing moves but the page in the hand, and a line says where the pages go. Lost: pages that step aside, for in a grid whole rows jump. A finger takes a page by its grip, or a grid of pages would hold the scroll. To a far place one types its number. The way back is in the component, for a delete is one press. Drawing and typing are two ways that are kept apart; lost: one field under the paper, where a letter takes a drawing away. The strokes are a path and no canvas, so they have the ink of each theme.
- **Numbers:** 200 pages at CPU 6x: each act takes 92 to 250 ms until it is painted, and 1 of about 170 frames of a drag with a scroll takes over 50 ms (`docs/plans/ar-23/frames-5.mjs`). 77 planted faults in the code (`docs/plans/ar-23/faults-5.mjs`) and 5 in the look, each found. No rule in a theme.
- **Went wrong:** on the first picture the bar over the pages was a dark box with no edge in esc, and in grv the grips of the pages lay over it. In portfolio the name of the field had 12 px. In rcl the frame of the focus on "Delete" cut the words beside it. The name "Page strip" has the word "Strip" in it, so a test of the board found two buttons. A fresh reviewer found three errors and eleven smaller things. A no of the app that came late put back the whole old state, so steps that were made since then were lost, and "Undo" could then take a page for good; now only the refused step goes, also from the way back. With an app that draws the state itself "Undo" was dead. And a number in the field for the place stopped the form round it.
- **Picture:** `docs/plans/ar-23/phone-5.jpg`, `docs/plans/ar-23/desktop-5.jpg`, `docs/plans/ar-23/themes-5.jpg`

### TK-51: three tests of the site that came and went
- **Changed:** the example of `tiles` goes to its panel when that is open; an example on the site says its height again when its page can hear it; three tests ask when the page stands still.
- **Decision:** the example waits for the end of the motion and then scrolls. Lost: to scroll at once to a height that is worked out before, for each app that copies the example would have to do the sum. The example speaks again, and the page does not ask, for the script of the page has a limit of weight and is near it.
- **Numbers:** `tiles` red 36 of 40 before, 40 of 40 green after. The move of the page in the drawer test 472 px, which is what Playwright scrolls for its second try. Bloom 109 px of room, less 48 for an example that loads late, is the 61 of the notes. Cut-off examples in 7 of 96 runs (`CHANGELOG.md`).
- **Went wrong:** a test with a green now and then was taken for a test with a red now and then. Load alone never brought two of the three back, in 40 and 170 runs. The first planted fault for the drawer changed nothing, and the reason was good: the site puts the page back in the same click. And 2 runs of 16 that were green began 25 px higher than the others: that was the example that stayed cut off, which nobody had looked for.
- **Picture:** none.

### TR-6: a train of four
- **Changed:** nothing new. TR-5, AR-23.6, AR-23.5 and TK-51 come to main together, so the long tests run one time for all.
- **Decision:** the three new components stay in the shared lists. Lost: to move them to files of their own on the way, for a train changes nothing.
- **Decision:** three rows had repaired one test, each alone on one day, and the repair with the most causes stays. Lost: all three on top of each other, for they wait for the same thing.
- **Went wrong:** a script that checks the pages beside the plans was given to one that takes its first word as a folder, and 64 MB came into a commit. The review found it before the push, and the commits were made again without it.
- **Picture:** none of its own.

### AR-23.9: a theme sets how three parts move
- **Changed:** `doors`, `compare` and `file-preview` take the kind, the time and the curve of their movement from one name each. The base looks and moves as before.
- **Decision:** one name that is a whole CSS transition, as two newer parts had it. Lost: a name for the kind, one for the time and one for the curve.
- **Decision:** `file-preview` still does not move by itself. Lost: a fade for all themes, for the movement of the base stays.
- **Numbers:** 360 pictures and 288 movements beside those of `main`, in four themes, light and dark, 0 differ (`docs/plans/ar-23/same-9.mjs`).
- **Went wrong:** the first drawing of the picture that comes also moved it when it went, out of sight. A picture that came soon after had 50 of its 600 ms. The test with the trial theme found it. And the code of `doors` waited for the doors alone: with a theme that moves what is in them, the name that was pressed ended 600 px over the window.
- **Picture:** none, for no pixel changed.

### AR-24: eleven strangers, three kits
- **Changed:** nothing in the library. A measure of how one begins with it, beside Carbon and Material, and the plan that comes from it.
- **Decision:** one markup for `button`, `sheet` and `tabs` before a package on npm. Lost: npm first, which is what one misses at once; it saves one step, and the markup and the page cost up to five.
- **Decision:** no components for Vue and Svelte. Lost: a set for each framework. Plain markup passed the check there at the first go, with 92 and 95 lines against 94 in React.
- **Numbers:** 11 tries, 22 states, all pass (`docs/plans/ar-24/tries.json`). Steps to put three components in: React 5, MUI 3; an app that exists 7, MUI 4. To change the theme 2 to 6, the others 1 to 2. Weight: armory 7.6 kB, Carbon 52.1 kB with the styles in use, MUI 73.8 kB.
- **Went wrong:** the first draft weighed Carbon only with all its styles, 147.7 kB, and the reviewer found it unfair. None of the five tries used `dialog`, for one theme of 15 drew it. On two pages a lone "Save" was cut to a line or had its head cut off, for its box was made for the four buttons of the demo. The first pictures of `main` seemed to show that the page takes the ground of the theme; it was the veil behind the dialog.

### TK-53: the checks hold their times
- **Changed:** nothing that a person sees. The check of 13 looks is one run in the place of 14 tests, and the planted faults run on machines that had room.
- **Decision:** to take away work that was done two times, and no test. Lost: three tests at a time, which overfilled the machine; fewer tiles for two long tests, for nothing else would see what they see; and more machines, which cost more in each run.
- **Numbers:** each look was opened up to 13 times to be compared, and is opened one time (`esc` two times). 4,627 tests before, and the same ones after but for the 14 that are one run (`docs/plans/tk-53/README.md`).
- **Went wrong:** the first idea was wrong and looked right: here three tests at a time gained 30 %, and on GitHub almost nothing. A slow part was then taken for a slow machine and its times were corrected by hand; the next run had the same part 6 minutes over the others and two red tests. Only the same tests in two runs beside each other showed it.
- **Picture:** none.

### TK-49: a chart that asked for each word by itself
- **Changed:** `chart`. It puts all its words into the page, measures them together, and puts the picture in whole. In a change of look the browser lays out 3 times, and before 9 times; one of the three is the plot alone.
- **Decision:** the picture is drawn in the frame of the change, as before. Lost: to draw it one frame later, which was a smaller change, for then a person sees the old picture in the new look for a moment.
- **Numbers:** from one of the four looks that draw a chart to another, the middle of all twelve ways, in turns on one noisy machine at the speed of a normal runner: 258 ms before and 182 after (`docs/plans/tk-49/README.md`). There is not much room on that machine: grv had 189 to 197, and 204 in one red run of five. The limit of 200 ms is the same. 210 pictures as markup and 70 of them and 16 pairs of the tile dot by dot: none differs (`docs/plans/tk-49/same.mjs`).
- **Went wrong:** the first repair, all words in one round, took the rounds of layout from 9 to 5 and was still red, 212 to 231 ms. Two costs were left that nobody had written down: a closed table that was laid out to ask if it scrolls, twice, and marks that went into the page one by one. The list of the rounds, each with the line that asked for it, showed both. The new test then timed two of the four looks alone, and a fresh reviewer found it: after a look with no chart, the chart comes one frame later, and no time held it. A second one printed the chart: a line of CSS for the speed had cut it off on paper. No test of the screen could see that.
- **Picture:** none, for no drawing changed.

### AM-9: armory 0.6.0
- **Changed:** the number of the version, and the public folder: the check of a look starts in it again, and the page of the example app names the right folder. No component.
- **Decision:** the release comes from `main`, with one markup for 115 components in 14 themes. Lost: to wait for the last three parts of AR-22, with which a user copies the markup of some components again in a later version.
- **Numbers:** 141 names of 0.5.0 in 15 themes, taken and updated: 0 files gone; new markup for 88 in `rcl`, 25 in each other theme, 0 in `rstr`; in eleven themes the old markup looks as before (`CHANGELOG.md`).
- **Decision:** the old `take.py` is stopped by the form of the list. Lost: only a line in the changelog, for who runs a command does not read first.
- **Went wrong:** the update that the changelog names deleted 88 markups when a user ran it with the `take.py` they have. A fresh reviewer tried it that way; the first trial had used the new one. The changelog said 27 times that only four themes draw a new component. That was true when each line was written, and not any more after AR-21.8. And in the public folder the check of a look had not started since TK-40: two files that it imports were not in the build, and no test ran it there. A trial from outside found both before the merge.
- **Picture:** none.

### TK-54: the unit tests do no work two times
- **Changed:** nothing that a person sees. The tests of the library, of the distance to the standard and of the releases read each page one time, and what needs nothing of each other runs side by side.
- **Decision:** to keep what was read, by the whole text of a page, so a page with one letter changed is read anew. Lost: fewer planted faults, or a small site for them, for then the check would no longer be asked over the real one; and another split of the jobs, which is not needed.
- **Numbers:** one test of 51 planted faults read 495 pages each time, and took 421 of about 800 s. On GitHub the step took 974 to 1044 s on a slow machine, and 296 s after it. The old check and the new one say the same over 64 planted sites (`docs/plans/tk-54/README.md`).
- **Went wrong:** a new function had the name of one that was there, and one of the checks became weaker with all tests green. Only an odd time of another test led to it. A planted fault holds it now.

### TK-55: the frame in which a pad was not there
- **Changed:** nothing that a person sees. The test of the sound waits until a finger reaches the pad.
- **Decision:** the repair is in the test. Lost: to change the tile on the board, which would cost each change of look time, for one frame that nobody can hit.
- **Numbers:** one frame after a jump 25 of 25 presses with a real mouse were silent, and none after no frame, two or three (`docs/plans/tk-55/window.mjs`). 100 runs of the test with the CPU 4 times slower are green, which says little alone: before the repair 1 press in 229 was silent.
- **Went wrong:** the first probe said that the tile is there at once after a jump, which is true, and the right cause was nearly thrown away. Only the log of one silent press, 1 in 229 rounds, showed that the tile goes away again one frame later.
- **Picture:** none.

### AR-24.1: types that no hand writes
- **Changed:** each component has types for TypeScript beside its script, 165 files. An app builds in strict mode with nothing switched off, and a wrong name is marked while one types.
- **Decision:** one more entry in each contract, and a script that writes the files. Lost: to read the types out of the sentences of the contracts, for a sentence says `value` and not that it is a text; files by hand, which would be old after a month; and `any` for all that is not known.
- **Numbers:** 136 contracts have the entry, 165 files are made from them in under a second (`ui/types.mjs`). Ten planted faults and an app with 19 faults, each found (`ui/tests/types-kit.spec.ts`).
- **Went wrong:** the first types were written from reading the code, and all checks were green. Then the browser tests ran with a copy of the library that wrote down what each component really sends, and `tsc` compared it: 1,082 different details from all 123 components, and four components were wrong. An id that can be a number, an opener that can be nothing, words that can be missing, a file that is not there yet. Nobody had read those cases out of the code.
- **Picture:** none, for nothing on a page changed.

### AR-22.2: the three that everybody uses first, and ten more
- **Changed:** `button`, `sheet`, `tabs` and ten more components have one markup and a drawing in the base. Four themes had drawn each of them by hand, with their own boxes, pictures and classes; now their theme file says what is theirs.
- **Decision:** the character stays where a line of CSS can say it: the red point of rcl, the lit rim of esc, the letters A and B and the orange of portfolio, the dark windows and lamps of grv. Lost: the globe, the contour land, the notes and the small calendars, for each needed markup that only one theme understood.
- **Decision:** the tabs stand over their panel in each theme. Lost: the row at the foot, which three of the four had; a page cannot follow a theme there without a box round both.
- **Numbers:** 1,272 pairs of pictures before and after, none equal (`docs/plans/ar-22/same-2.json`). In 14 themes the same page holds all 13 (`ui/tests/lib-example.spec.ts`). Twelve faults that the front check had known since December in the four themes are gone from `ui/front-known.json`.
- **Went wrong:** `max(44px, min-content)` is no CSS, and the browser drops the whole line in silence. The words of a choice ran out of their cells in the small tile, and the front check found it. An old page of a plan had shown strips in the place of fields for days, and nobody had looked. A fresh reviewer put a switch into the panel of tabs in grv and could not read it, 1.1 to 1, and saw with forced colours no open tab in two themes; both have a test now. The travelling point of a busy button moved with `left`, and the browser counted it as a page that jumps; it is painted now.
- **Picture:** `docs/plans/ar-22/2-esc-light.jpg`, `docs/plans/ar-22/2-portfolio-light.jpg`, `docs/plans/ar-22/2-grv-light.jpg`, `docs/plans/ar-22/2-open-after.jpg`

### AR-24.2: the app gives the words, the component writes the rest
- **Changed:** `dialog`, `combobox` and `breadcrumbs` have a function `make(words)`. A question with a title, a text and two buttons stands in an empty page from one line of script.
- **Decision:** the function writes the markup that a person would copy, and no second one; a test compares the two element by element. Lost: a template that the library fills in, for then a text goes through HTML; an element of its own for each component (`<armory-dialog>`), for it would be a second kind of markup beside the one of all themes; and `tabs`, `button` and `sheet`, which get their one markup in a row beside this one.
- **Numbers:** `ui/lib/markup.js` is 1.0 kB packed, and each of the three scripts grew by 0.4 to 0.6 kB (`gzip -9`). Seven texts with markup and script go into each word, and eleven addresses that would run a script or are none into the links: none does anything (`ui/tests/lib-own-markup.spec.ts`).
- **Went wrong:** the comparison of the pictures was red in three themes of 14. The same page by hand, opened two times, was red there too: the browser draws a round corner now and then by 1 of 255 another way. On GitHub, with a newer browser, one picture was off by up to 15. So the test compares no pictures any more: it takes each box, word and style, and those must be the same. The review by a fresh agent found that an answer with two spaces in its words came back with one, and that a test of the documentation took its example by its number on the page.
- **Picture:** none, for the look is the same.

### AR-28: a code in six boxes that is one field
- **Changed:** three components that other kits have: the field for a code from a message, the link past the navigation, and the row of menus of a program.
- **Decision:** one input, unseen, over a row of cells that the library fills. Lost: six inputs, of which a screen reader hears six and a phone fills one; and one input with wide letters over a drawn row, for each theme has another typeface and a letter would leave its box. The link was in the top bar already, so both share one file. The menu bar uses the menu that was there: two lines of it changed.
- **Numbers:** 63 tests, 50 planted faults, 4 themes with no line of their own for the three (`CHANGELOG.md`).
- **Went wrong:** 7 of 37 planted faults were not found the first time: the tests were green and did not look closely enough. A link that was seen all the time passed as unseen, for the test asked only what lies under a finger. And in forced colours the third menu showed the words of the first one through it, in one theme: no check saw it, a picture did. The review by a fresh agent then found three faults in the code field with all tests green: a part of a code that was pasted into a full one was lost, the same code pasted again was not told to the app, and a reset took away what the server had said.
- **Picture:** `docs/plans/ar-28/390.jpg`, `docs/plans/ar-28/hard.jpg`

### AR-24.5: what a theme says by colour alone
- **Changed:** in the high contrast of Windows a button that is on, a tab that is chosen and a field that is wrong are seen again, in each component and in four themes. With letters of the double size the words of the base are whole.
- **Decision:** one file with one rule for each state, by the names of the components, and it wins over each theme. Lost: a rule in each theme for each component, which is where the gaps came from; and a box that grows, for it changed the look of two components.
- **Numbers:** 47 to 60 kinds of control in each theme had a state that was not seen, and none after it. About 3,700 questions in each theme (`node ui/forced.mjs`).
- **Went wrong:** the first measure was green for a button whose on and off were the same: its word had moved by a few dots, for a point beside it was gone. Then a whole round of pictures was in the normal colours, for the browser had dropped the high contrast and said nothing. And a fresh reviewer found that a chosen button with the focus showed no focus, in a rule of this row: the check had asked each state alone. It counts ink now, asks over what is chosen too, and in the dark colours of the system.
- **Picture:** `docs/plans/ar-24-5/grv.jpg`.

### TK-50: the board answers at once in Safari
- **Changed:** while the look or the mode changes, WebKit gets no box for what is in the tiles out of view, and so no styles to work out. The nightly run in WebKit is not green as a whole yet: five of six parts in the best run.
- **Decision:** the tiles are away only while the sheets change, and come back four at a time. Lost: to keep them away for good, which is faster still, for then no search, no Tab and no screen reader finds them. Lost too: all of them back in one frame, for the hand would wait 1.4 s for it.
- **Numbers:** the longest time in which a hand waits 0.2 to 0.4 s, before 3 to 5.3 s (WebKitGTK, `docs/plans/tk-50/README.md`). In Chromium nothing changed: 167 to 169 ms before and after.
- **Went wrong:** the first try took the box of the cell itself, and a test that no cell moves was red. The second let the tiles sleep on after the load, and tests that read a tile at once found it empty. The row spoke of time alone, and about 25 tests were red for other reasons: six new components had never run in WebKit, for the run stops at six red tests in a part. A thought about late letters in the menu of the site was wrong, and only the numbers from GitHub showed the cause: half a px. A fresh reviewer found that a list out of view still lost its place, and that a change of mode moved one table: the test had scrolled one list and asked after one change.
- **Picture:** none, for the board looks the same.

### AR-22.4: the last twelve, and a canvas that follows its theme
- **Changed:** the ball, the radar, the bloom, the strip, the handpan and the two pads, with slider, pager and card, have one markup and a drawing in the base. With them all 74 shared components have moved, and another theme is one line for each.
- **Decision:** the inks of a canvas are properties of the canvas itself, made of the names of the theme, with a transition of 1 ms. So the browser says when one of them changes, also in a shadow root and for a value that an app writes. Lost: to watch the attributes of the page, for that sees no new sheet; and to ask in each frame, for at rest nothing runs.
- **Decision:** the handpan and the pads have no canvas. Measured before the first line was written: a hit on the handpan took 15 to 32 ms at CPU 6x in two themes, and CSS draws the plain one.
- **Decision:** the drawings are plain, and the characters of the four looks come back in a later row. Lost: to take the old scripts along, 870 lines in four copies, for then a client would again bring a script for each instrument.
- **Numbers:** 624 pairs of pictures before and after, 0 equal (`docs/plans/ar-22/same-4.json`). 116 files went out of the four themes. A change of look with the ball in view takes 124 to 134 ms of 200 (`ui/tests/swap.spec.ts`).
- **Went wrong:** the ball stayed empty at first, for a part that nobody gave a drawing was never painted. The first pictures of "before" showed one field of eight and one ball of two, the same trap as in part 3. And a test of the board waited for the class of a theme: with one markup that class is empty for each theme, so the wait asked nothing and the next line came too early. A tile says now which look it wears.
- **Picture:** `docs/plans/ar-22/4-grv-dark-dense.jpg`, `docs/plans/ar-22/4-portfolio-light.jpg`, `docs/plans/ar-22/4-esc-light.jpg`, `docs/plans/ar-22/4-rcl-light.jpg`

### AR-22.3: the 21 instruments, and what an ornament is worth
- **Changed:** the dial, the step grid, the ladder, the diary, the reader and 16 more have one markup and a drawing in the base. Another theme is one line for them too, in 14 themes.
- **Decision:** what a line of CSS or one picture behind the thing can hold stays: the points and the globe of rcl, the contour land of portfolio, the strokes of grv, the coloured rows of its beat and the hatch round a switch that waits. What cannot goes on a list with its theme, its picture and its old file (`docs/plans/ar-22/ornaments.md`), and waits for a place for art. Lost: to delete them, for others who use the library would have less to draw with; and a markup of its own for each theme, which is what this row ends.
- **Decision:** the size of the title letters and the main key stay as they were, by names in the file of the theme. The first drawing had taken one size for all, and the wide orange key of portfolio was a small one.
- **Numbers:** 1,728 pairs of pictures before and after, 0 equal (`docs/plans/ar-22/same-3.json`). In 14 themes the same page holds all 21 with their data, at three widths, large and dense, with words 40 percent longer (`ui/tests/lib-example.spec.ts`). 84 files of markup and 36 sheets went out of the four themes.
- **Went wrong:** the old pictures of two components showed one dressed row of three, a fault of the script that made them, so for a day nobody saw that grv gave each row its colour. With the pictures right, seven ornaments came back. The board drew nothing for the 21 in four themes, and the front check looked at none of them and was green: both asked for a file by hand. A test that compares the colours of the groups found that light esc had lost its own. The checks then found that a change of theme with the diary in view had become too slow, 201 ms where 200 are allowed: each instrument wore the drawings of a hundred parts. It wears those of its own parts now, and takes 146 ms (`docs/plans/ar-22/README.md`).
- **A red test that was right:** "Save all" of an upload was red one time on GitHub, for a second press had saved the last file. The row grew 100 ms after the first press, and another button stood under the finger. Pressed across that moment, the test was red in 4 of 300 runs on `main` and in none of 600 after the repair. Lost: another press in the test, for a person meets the same; and an unseen bar that keeps its box, for the front check says that what is hidden has none (`ui/lib/upload.css`).
- **Picture:** `docs/plans/ar-22/3-portfolio-light.jpg`, `docs/plans/ar-22/3-grv-light.jpg`, `docs/plans/ar-22/3-rcl-light.jpg`, `docs/plans/ar-22/3-esc-light.jpg`

### TK-57: a job that doubled in one day
- **Changed:** nothing that a person sees. Two long checks run on two other machines, and the front check needs about 10 % less time for the same answers.
- **Decision:** what grows with each component goes to jobs that hold nothing else that grows. Lost: threads in the check, and a screen without its limit of 60 frames, for both gained nothing on a full machine; and to skip what did not change on main.
- **Numbers:** `units (design)` took 451 s before one merge and 952 after it, on machines of nearly the same speed; the five merges after it added nothing (`docs/plans/tk-57/README.md`).
- **Went wrong:** the first count of the work left out the processes that the browser starts, and said that two thirds of the machine were idle. A part of the check was built on that and taken out again.

## 2026-12-30

### AR-31: coloured code
- **Changed:** one new component, `code-block`, drawn in rcl, esc, portfolio and grv. `ui/lib/code-block.js`, `ui/lib/code-words.js`, `ui/lib/draw/code-block.css`.
- **Decision:** a word is a range of the CSS Custom Highlight API, and the text node of the app is not touched. Lost: a `span` for each word (the library makes no element, and a framework would find other nodes than its own). One loud colour and a tone of it; a colour for each kind lost.
- **Numbers:** 18 tests in the browser and 20 of the reader, 16 planted faults (`docs/plans/ar-18/faults-ar31.mjs`, `ui/each/code-block.json`).
- **Went wrong:** with no drawing, the margin of a `figure` made the page 40 px wider than the screen; a test of the swipe found it. The first names of the colours, `--a-code-...`, were those of the QR code: its decoder test failed in three themes; they are `--a-source-...` now, and a test holds that a name is given one time. In grv the orange had 3.94:1 on its dark window, and is mixed with the ink now. A review found that the time grew with the square of the text: a pattern with no end was tried again from each next sign, up to 10 s for 100 kB in node; under 50 ms now (`ui/code-words.test.mjs` compares two sizes). The limit of 200,000 letters had not protected.
- **Picture:** `docs/plans/ar-31/1440.jpg`

### TK-58: the tile that only a pull request had
- **Changed:** the board with fewer tiles, on which a pull request is tested, gives each tile the width that it has on the whole board. In a narrow tile "Open sheet" has 7 px at its sides and not 4, and a long word of `choice` or `tabs` has a wider cell than a short one.
- **Decision:** the width comes from the whole board, for a test should look at a tile that exists. Lost: only to repair the narrow tile, for then the two boards still show different things; and only to keep the widths, for then nobody would see the narrow tile until the day when it is back. So the narrow tile is asked for by itself, on both boards.
- **Numbers:** the tiles of the whole board, put into 158 px by hand, had the same faults as the smaller board, to a tenth of a pixel; those of the smaller board, given 328 px, had none. 8 of 10 parts red before, 10 of 10 green after (`ui/tests/swap-layout.spec.ts`).
- **Went wrong:** an earlier step had seen that the smaller board has two tiles in a row, and had let the test allow it. Main was green, for it never had that tile. And the first repair made the letters 12 px, with all tests of the board green: rcl allows none under 14 px, and the test of that rule never sees a narrow tile. The cells got another width in its place. Then that was red on GitHub by 0.2 and 0.7 px, for its browser draws the letters a little wider; one switch of the browser shows the same letters in a session.
- **Picture:** `docs/plans/tk-58/half-of-a-row.jpg`

### AR-30: the one markup did not make the themes tame, three rules did
- **Changed:** a theme can ask for a place for art in any component and draw in it, also something that moves; it has names for the size of a title, for the main button and for where title and keys stand; and the check of a theme is red only for what a person would lose.
- **Decision:** the library puts the place in, and only where a theme asks for it, so no page has to be copied again. The browser itself makes it unreachable (`inert`), and no rule of a theme can undo that. Lost: an empty element in each markup; a shadow root, which a button cannot have; and the old check, which was red for each size.
- **Numbers:** in 130 components with art in each, no other element that one sees moves by a pixel. A theme that asks for none gets no element. Pictures before and after: `CHANGELOG.md`.
- **Went wrong:** the first form stood in `lib.css`, and the front check was red for every theme of the world, for the library has no look there. The builder had not run it; the stranger who made the wild theme did. The same stranger found that the drawing of a sheet covered the window of the large picture.
- **Went wrong, too:** the code for art stood in the file that each app loads, and the limit for the weight of a page found it. A theme that wants art brings it now; the others load a question.
- **Picture:** `docs/plans/ar-30/sheet.jpg`, `docs/plans/ar-30/app.jpg`

## 2026-12-30

### AR-32: the layout and the text of a page
- **Changed:** three components with no script: `stack`, `grid` and `prose`. A page has its headings, lists and columns with no CSS of the app.
- **Decision:** three and not four: the divider is a native `<hr>`. `prose` draws only what is the page's own text. Lost: rules for each element, which would redraw a title in a card.
- **Numbers:** 22 tests and 12 of 12 planted faults (`ui/tests/lib-page-layout.spec.ts`, `docs/plans/ar-18/faults-ar32.mjs`); lowest contrast of a text in 14 themes 4.6:1 (`docs/plans/ar-32/pictures.mjs`).
- **Went wrong:** the first form took the sizes of `h2` and `h3` from the names for titles of a theme. In three themes a third heading was no larger than the text. The pictures script found it; no test did.
- **After the blind review:** 34 files of parts and instruments were gone or narrow in a row of a `stack`, because a size container has no width of its own content. `stack.css` now gives one, by a list, and a test over the real markup of all parts and instruments goes red for one that is not in it (`ui/tests/lib-page-layout.spec.ts`). Lost: one rule on all children, which gives a width and does not let it grow.
- **Went wrong too:** the first test loaded the CSS of the theme before the layouts, the other order than an app. It was green, and `card` and `slider` were still 0 px wide in a picture (`docs/plans/ar-32/repairs-grv.jpg`). The first list added about 35 % to a full style recalculation of 9,000 elements; a selector that begins at `[data-part]` took nearly all of it back.
- **Went wrong when AR-22.4 came in:** its one markup has no `[data-cell]`, and that was what gave a component a width in a row. `bloom` was 0 px wide and `touch-pad` 26 (600 before), and the test was green, for it asked only for `[data-cell]`. The list in `stack.css` has seven names more, and the test now asks the eleven components in each theme by name.
- **Picture:** `docs/plans/ar-32/portfolio.jpg`

### TK-59: a change of look works out what a person sees
- **Changed:** the board. In the frame of a change it dresses the tiles that one sees and no neighbour, and wears the rules of their parts and no others: of the library, of the look over the base, and of the instruments.
- **Decision:** the build reads from each selector which part it needs, and marks the rules by that. Lost: a list by hand, which a new component would have to know of; and half a screen more round the groups that are left out, for that kept half of the tiles in the frame.
- **Numbers:** the main thread in one change with the chart in view 35.3 ms before and 17.3 after, with no brake; 273,871 questions of the browser about a rule before and 27,467 after (`docs/plans/tk-59/README.md`). The limit of 200 ms is the same. Every computed style of 69,388 elements at rest is as before (`docs/plans/tk-59/rest.mjs`).
- **Went wrong:** the row said that the time had grown since TK-49, and it had not: that step had its numbers from a fast machine, and the check says only when one is slow. The first repair, fewer rules, took a sixth and not a third as the trial had promised. The largest part was not in the rules at all: a margin of 10 % round the screen, there since the first board, brought two tiles that nobody saw into each change. The first try at that dressed all 117 tiles in one frame, for a tile that the browser leaves out says that it has no box. The third part, whole groups left out, took the focus from the name of a tile far away, and a fresh reviewer found it with one key. And the planted slow chart was no longer slow, so the check would have been blind; its test said so.
- **Picture:** none, for no drawing changed.

### TK-61: the page that hangs says where
- **Changed:** nothing that a person sees. When a page hangs in a test, the log names the function that goes round, or the piece of the browser that waits.
- **Decision:** the test arms the page before it hangs, for a page that hangs takes no new order. Lost: a debugger from outside, for the browser has no names in it; and to ask only after the hang, which gave no answer.
- **Numbers:** about 2,000 opens of the note and the sheet on a full machine, and no hang (`docs/plans/tk-61/README.md`).
- **Went wrong:** the cause is still not known. Four steps looked for it by now. The first form of the tool read the whole trace of a loop, which took longer than the test had; and it called a loop on a full machine a wait, for it got a fifth of a processor there. It counts the time in the queue too now.
- **Picture:** none.

### AR-33: chat parts, and a log that says a growing message one time
- **Changed:** two new components, a list of messages and the field to write one, with one markup and drawn by the base in rcl, esc, portfolio and grv.
- **Decision:** the log is quiet for a screen reader, and a line of its own says each message when it is whole. Lost: `aria-busy` on the growing message, which screen readers do not all keep. Mine differ by side, name and ground. The app writes the messages as text; the component sends and saves nothing.
- **Numbers:** 28 rules of drawing and none in a theme; 36 planted faults, each found (`docs/plans/ar-18/faults-ar33.mjs`); 22 before the blind review.
- **Went wrong:** the first tile was too low for the example, and the front check called each word above the end of the list cut. The field got its height a frame after the dense size, and the check read its words at the old place. On GitHub the board was red: a tile of 200 px held a list of 500, and a rule of an app for `p` coloured the words of a message. The first was seen by no check of one component. A blind review then found three errors that 38 green tests had not: a history of 200 messages was read out as one text of 2,888 letters, older messages at the top moved the place by 1,338 px for 20, and the field stayed 149 px high after the app emptied it. The tests had written one message at a time and typed each value.
- **Picture:** `docs/plans/ar-33/390.jpg`

### TK-65: the tests of the board on six machines
- **Changed:** nothing that a person sees. The tests of the library and the board run in six parts at the same time, and not in four.
- **Decision:** two machines more. Lost: a better cut in four, for the slow machines of GitHub took a part over 15 minutes with any cut; and a higher limit.
- **Numbers:** 4,193 tests before and after; a part took 11.4 to 19.8 minutes in the five green runs of main before. The new cut: `ui/tests/times.json`.
- **Went wrong:** with the old seconds the longest of the six parts had 1.4 times the work of the shortest, for seven files of tests had no time yet. The parts are cut again by five runs.
- **Picture:** none.

### TK-62: the hang was in the browser
- **Changed:** nothing that a person sees. Two files of tests run with a browser that collects its garbage on one thread, and the log of a page that hangs is read in the moment when it falls silent.
- **Decision:** the switch of the browser in the tests alone. Lost: another scrim or sheet for rlx, for it hung without its dots and its cut corners too; and a second try for the test, which would hide it.
- **Numbers:** 21 hangs in 1,697 opens of the sheet as it is, and none in 1,861 with the switch, side by side on GitHub; TK-61 had none in 2,000 opens on an older browser (`docs/plans/tk-62/README.md`).
- **Went wrong:** three ideas were wrong before the right one: an animation that never ends, a thread that hangs, the fonts of the machine. One row of the search compared nothing, for its switch did not do what its name said. No small page could be made that hangs.

### AR-24.3: React with no second markup
- **Changed:** the library has components for React, one for each element, made by a script. A page of the documentation shows Vue and Svelte with the plain markup.
- **Decision:** thin components over the same script. Lost: components that draw each state in React, for that is a second behaviour to keep right; and one component that takes words alone, for most parts have more than words in them.
- **Numbers:** 165 components and 165 examples; three of them add 2.7 kB with gzip to the 5.4 kB of the same three without React.
- **Went wrong:** React writes the type of an input again at each drawing, so a password that was shown was hidden at the next letter. A search lost the space at its end, for the app gave back the word that it had just heard. The review found two errors that the tests did not: an app that says "no, 2" to a pager at 3 saw 3 and knew 2, and the check was green for an element with no component. A bloom took back each value that the app wrote into its ranges, and a value that the app refused stood right in the field while the component knew another one: both came out only when an app held one of two values.
- **Picture:** none, for no drawing changed.

### AR-24.8: three more themes from values alone
- **Changed:** academy, fantasy and tube have no drawing of their own on the board any more. One file of names each draws all 142 components.
- **Decision:** whole themes, three of eleven, and no theme by half. The file takes the name `theme.css` that every reader knows. Lost: teaching the board a second file name, and the ornaments drawn by hand.
- **Numbers:** 53 components by hand and 89 missing before, 142 from the base now, in each of the three (`docs/plans/ar-24-8/table.md`).
- **Went wrong:** with the first values "Start" and "Repeat" in academy had the same red, so nothing was the main one. What is on is ink now. The front check then found 81 faults in tube and 79 in fantasy: large letters cut long words, weak words had too little contrast, and themes from one base came too near to each other. Smaller letters and a size of letters for each took most of them away. Four numbers of the base changed for all themes: the frame of the focus on the title of a page stands 1 px from it and not 4, a minus of 2 px and not 1.5 in own columns, words of a repaired fault with more ink, and a large number that needs 7 letters of width and not 7.2. A rule of the old drawing stayed in fantasy and kept the words of each button in one line; three tests failed before that was found.
- **Picture:** `docs/plans/ar-24-8/academy-light-390.jpg`, `docs/plans/ar-24-8/tube-new.jpg`

### AR-29: the character of four looks comes back
- **Changed:** rcl, esc, portfolio and grv have their large titles, their main key and one ornament again: the globe of points, the round dial, the land in contour lines, the dark window with a sequencer.
- **Decision:** CSS of each theme alone, with the means that a stranger has. A picture is a mask, so it has the ink of the theme by day and by night. Lost: a script for each theme that draws the canvases, for the board has no place for it yet; and the land over the whole radar, where it crossed the rings.
- **Numbers:** a fresh agent matched 4 of 4 looks with their names covered, each with 98 of 100. A change of look with the ball in view takes 99 to 106 ms on GitHub, with the browser made slow, and 200 are allowed.
- **Went wrong:** the first land of portfolio was not there at all in five components, for a name of the canvas had the name of its ink. A review of real pages found what the board did not show: a long word on the orange key went out of a phone by 66 px, a button in a card lost its middle, and the globe took nearly half of a long sheet. It stands at the end of the text now, where one scrolls to it. And the page "Make your kit" had no file for art: no look had ever asked for one.
- **Picture:** `docs/plans/ar-29/portfolio-light-390.jpg`, `docs/plans/ar-29/rcl-light-390.jpg`

### AM-11: armory gets an address of its own
- **Changed:** the documentation can stand at the root of armory-kit.com: a page for a wrong address, a picture for a link, a map for search engines, and the domain itself in the folder. The sentence for an AI has the short address.
- **Decision:** the folder that each version writes is the site, served as it is. Lost: a build of its own on GitHub, for it would be a second way to make the same pages. And only the site at the root names its address; a copy in another site stays as it was.
- **Numbers:** a page of a component would have gone from 89 to 90 kB, and the limit is under 90. It is at 89: remarks in the code went out of what is sent (`CHANGELOG.md`, AM-11).
- **Went wrong:** the first picture had half of a word at the edge of each tile.
- **Picture:** `ui/docs/link.png`, and the page for a wrong address, `docs/plans/am-11/404.jpg`

### AR-27: menus, spacing and long texts
- **Changed:** on a phone one button of three lines opens all places, where there were two menus or a menu beside its own places. 8 px stand between two things to press. A long text in a table wraps, and its column takes the free room.
- **Decision:** the places stand in the bar and in the menu, and one of the two is there at a time. Lost: moving the element, for a framework would lose it; and three dots with a tooltip, for a finger has none.
- **Numbers:** 316 kinds of fault in the example app before, in 14 themes at three widths with words as they are and 40 percent longer; none after (`ui/tests/lib-room-for-words.spec.ts`).
- **Went wrong:** the check compared no places of words at first, and said that all was well. A planted fault showed it. And the front check had measured the wrong box of a tick, which passed because a line touched it. On GitHub a focus moved the table of rcl by 31 px and on the machine of the builder it did not: the browsers are 161 and 159. The buttons of the head had a width that was worked out from a percentage; now the cell has the room. And on GitHub alone the check for high contrast was red: letters were smoothed in colour in one of two pictures, and that counted as a state.
- **Picture:** `docs/plans/ar-27/phone-1.jpg`.

### TK-66: four things that an app lacked
- **Changed:** a row shows the value of a setting, a breath ring holds a level, the plate of a handpan is the hit, a choice has pictures.
- **Decision:** each is an element or an attribute of a component that was there. Lost: a level as a line across the ring, for it goes through the word; and a level that breathes with the ring, for nobody can read half of it.
- **Numbers:** 14 themes in light and dark; words on a lit plate have 4.5:1 or more in each (`ui/tests/lib-handpan.spec.ts`).
- **Went wrong:** the first plate was lit with 40 % of the loud colour, and in four dark themes its note could not be read well: it is 24 % now. A review found that a full breath covered the line of the level.
- **Picture:** `docs/plans/tk-66/before-after.jpg`

### TK-64: a test that was not 58 tests
- **Changed:** nothing that a person sees. The front check can look at one share of its looks, and the tests of the repo are in other jobs.
- **Decision:** the work is divided, and the one waste is taken out. Lost: the four classes of the template tests at the same time, for a test with a limit of 60 s then failed; a higher limit; browser flags that draw less.
- **Numbers:** 80 tests of `template/`, 823 to 426 s on one machine; the looks took 527 s there, of which `esc` had 48 % (`docs/plans/tk-64/README.md`).
- **Went wrong:** the row said 58 tests of 9 s each, and it was one test. The four jobs together held more than four times ten minutes, which a first cut into three shares did not see: two more pushes were red or too slow on GitHub. A new file `test_planted.py` in two folders: one hid the other.
- **Picture:** none, for no drawing changed.

### AR-25: a theme from values alone, with all components
- **Changed:** the page "Make your kit" begins with "Your own". A person sets values and sees every component of the library in them; the theme of the kit is one short file.
- **Decision:** the page draws with the base and with the script of the kit itself, so what one sees is what one takes. Lost: the effects on this theme, for they are drawn on the classes of the themes by hand; and a stage with all components at once, for it shows one group at a time.
- **Numbers:** 165 components, where a kit had 42 (`ui/make/build.py`). The theme file has about 35 lines.
- **Went wrong:** the first kit had fifteen instruments with nothing in them, for an app gives them their data. Now each takes the small example of its contract. And the edge of a tick had 2.2:1 on a picked row, so it is the ink again.
- **Picture:** `docs/plans/ar-25/after-1440.jpg`, `docs/plans/ar-25/all-1440.jpg`

### WP-4: armory gets an icon
- **Changed:** a white a on black stands in the tab of the browser, where an empty globe was. A phone and a search engine have what they ask for too.
- **Decision:** the files stand at the root of the one site that has the domain. Lost: an icon in each copy of the pages, for a copy stands in a site that has its own.
- **Numbers:** a page of a component goes from 89.3 to 89.4 kB with gzip, the icon counted (`CHANGELOG.md`, WP-4). The page itself has the same pixels as before, at 390 and 1440 px, light and dark.
- **Went wrong:** the small browser of the tests asks for no icon, so it did not see its weight. A full one did, and two pages were at their limit: spaces and remarks in the scripts and the style sheet made the room.
- **Picture:** `docs/plans/wp-4/tabs.jpg`

### TK-68: a test that was red by chance
- **Changed:** nothing that a person sees. The test that React takes nothing back holds the clocks of the page while it compares two pictures.
- **Decision:** the clocks stand for all components, from the moment that the event is heard. Lost: a longer wait, for it only moves the chance; and one more name in the list of what is not compared, for the test would see less.
- **Numbers:** four components had the fault: `bands`, `handpan`, `copy`, `hidden-controls` (`docs/plans/tk-68/README.md`).
- **Went wrong:** the test had left out two things because of their clocks, and nobody asked which others have one. And when the machine was slow, the light was out in both pictures, so the test was green and saw nothing.
- **Picture:** none, for no drawing changed.

### AM-13: armory 0.7.0
- **Changed:** the number of the version, the public texts, and the list that `take.py` reads. No component.
- **Decision:** the old `take.py` is stopped by the form of the list, as for 0.6.0. Lost: only a line in the changelog, for who runs a command does not read first.
- **Numbers:** the names of 0.6.0 in 15 themes, updated: 0 files gone, 45 markups new in 14 themes; in ten themes the old markup looks as before, dot by dot (`CHANGELOG.md`).
- **Went wrong:** an update with the `take.py` that a user has gave instruments that import a file that is not there. And the changelog had no word of the 165 components for React: each row had written its own lines, and nobody had read them against the merges until the release.
- **Picture:** none.
