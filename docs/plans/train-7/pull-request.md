The seventh train: four finished branches on `main` at `748f7b59`, each with a merge commit. Merge it with a merge commit (no squash, no rebase).

| What | Where |
|---|---|
| NOTE-TAP (`e2c5c8a7`): a stroke of two fingers to the side takes no tap away | `ui/lib/core.js` |
| LIB-SHOP (`1279e1e0`): tiles and gallery, the two parts of a shop, in 15 looks | `ui/lib/{tiles,gallery}.js`, `extra.css` of each look |
| LIB-LEARN (`dadf4aa8`): eight reading parts: drawer, reader, contents, continue, wide, copy, theme, questions, in 15 looks | `ui/lib/`, `reader.css` of each look |
| FIX-E (`restructure/LIB-SWIPE` at `16118fb3`): the right size of the controls in 47 tiles of 11 looks | `components.css` and markup of 11 looks, `docs/plans/fix-e/` |

**The looks and the texts of LIB-SHOP, LIB-LEARN and FIX-E are proposals.** Pedro comes back to them and may change them: three open points at the top of `docs/NEXT.md`. The large controls of fantasy, tube and scifi stay as they are.

**No protected file is changed.** No release, no tag. The records of all branches are kept. LIB-SHOP and LIB-LEARN had both changed the front check, its test, the table of access and the guide page: both changes are in, and the front check knows 40 parts. The built pages, the tables and the template are built again. What LIB-SWIPE has of the sphere, the radar and the bloom was in `main` with the same code.

**`main` with v0.31.0 (GATE-5, `870d1453`) is in.** Only the three record files had a conflict; both texts are kept. No file under `ui/`, `tokens/`, `design/`, `engines/` or `verify/` is another one than at `bfb6fd74`, which the Safari run tested.

**Made here: the weight of a page.** After the merges the page of a standard part had 89.56 kB, limit 89.5: ten more names in the list of parts. Each page script had the sentences of all 15 looks in its data since DS-3, and no code read them; they stand on the page Foundations. They are out (`ui/docs/build.py`): 88.95 kB, `main` 89.47. The limit is as it was.

**Made here: the example of `continue`.** `lib-learn`, "the examples of the guides", was red one time in CI, and the test was right. After a tap the address is new at once, and `hashchange` comes later: who left in between lost the last page (10 of 80 runs), and who came in by a link to a unit was never kept. The example writes at `pagehide` and when it opens too: 0 of 200. Two checks more in the test, two planted faults.

**After the first Safari run** (51775193945 on `a04d86ee`, three red tests in two of six jobs, one fault): the page of the field in minimal was 2 px higher than its tile at 1440 px and 11 px at 1920. FIX-E made the field lower, a letter of 64 px has a line higher than that, and WebKit counts the empty part. The box of the field clips it now. Measured in WebKitGTK: 13 and 23 px before, 0 now, and all 15 looks fit at 320, 1440 and 1920 px. In Chromium no pixel of minimal is different.

**After the second Safari run** (51778038567 on `906d0066`, two red tests): both are older than this train and red by chance, in code that is the same on `main`. The tap on bloom came before the first picture of its tile (`content-visibility`), where no finger can reach the part: seen in WebKitGTK on `main` too. The test of esc looked for a colour before a frame was drawn. Both tests wait for the picture now and ask for the same as before; each is still red with its fault planted.

**An app must take:** ram `core.js`; shomen-sports `choice sheet tiles gallery`; learning the reading parts (`docs/plans/lib-learn/site.md`); the portfolio the board and the documentation. An app gets the sizes of FIX-E only when it takes its look again.

**The looks, `main` beside this branch:** 15 looks, 47 tiles, 390 and 1200 px, by day and by night, with reduced motion; `main` was taken two times, so that chance is not counted.
- rstr, scifi, fantasy and tube: no pixel is different.
- The 11 looks of FIX-E: the 47 tiles of the table in `docs/plans/fix-e/README.md`, and no other tile with a difference that one sees.
- **Not named in the notes of FIX-E:** a few pixels at edges and letters: the buttons of the form in esc at 1200 px (up to 268, a letter and an edge), the disclosure of rcl (18) and the choice of academy (7) at 1200 px, the spheres of rlx and eightbit (up to 58, the frame of a name). They come with the merge of FIX-E: before it the board had no difference in these looks at these widths.
- The ten parts beside the board (`docs/plans/lib-em/ten.html`): no difference in 60 views.

**Run here, in Chromium 159.0.8154.112**
- `swap board lib` without "CPU 6x": 1,605 passed, 30 skipped, 2 red. "Room for the words at 1440 px" ran out of time on a busy machine; alone it passed. "The same seed gives the same pixels" (`board-rstr.spec.ts`) is red here on `main` too, 4 of 4: 4 pixels at a round corner differ by 1 of 255.
- "CPU 6x": green in the job `ui` on GitHub. Here 10 of 11 passed. "A swap of the 12 parts" was red in 6 of 6 runs here and in 4 of 5 on `main`, for this machine stalls by chance; the middle times are about equal.
- `kit.spec` 73, the gallery 14, the tests of the front check 213: passed. Front check: 16 looks, 0 faults, 65 known (`main` 75; ten are gone with FIX-E).
- Units of `ui`, `design`, `template`, `drift`, `release`, `engines`, `tokens`, `lean`, `board`, `narrative`; `ui/check.mjs`, the gallery, `template/carry.py --check`: green.

**Not verified**
- The WebKit of Playwright after the two repairs: read the run of `webkit-nightly.yml` on the last commit.
- The rule pack of `verify/`, and the units of `gate`, `guard`, `media`, `workflows`: not run here, nothing in them is changed. The scripts with planted faults: not run again.
- A real phone, Safari itself, a screen reader.

What stays open: "The seventh train" and the four entries below it in `docs/NEXT.md`.
