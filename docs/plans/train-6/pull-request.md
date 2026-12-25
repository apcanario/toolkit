The sixth train: three finished branches on `main` at `da3b95ae`, each with a merge commit. Merge it with a merge commit (no squash, no rebase).

| What | Where |
|---|---|
| EN6: the storage engine has the four changes that ram made in its copy | `engines/storage/`, the template |
| CPU-6X: the search of the glossary is quick in Safari. Its two speed tests take the middle of three rounds, with a correction for a slow machine; the limits are the same | `ui/lib/instruments/{glossary,finder,facets}.*`, two specs |
| DOCS-FIX: 16 faults that the documentation and the showcase found, 12 of them repaired in parts, looks and the board | `docs/plans/docs-fix/notes.md`, point by point |

**No protected file is changed.** No release, no tag. The conflicts were in the changelog, `docs/NEXT.md` and `portfolio/notes.md`: all records are kept.

**Made here, after the merges**
- The pages in `docs/plans/`, the board and the template are built again.
- The table of browsers was old after DOCS-FIX. It is built again with the same data; no least version changes. `ui/docs/browsers.mjs` needed one word more, `targetTouches`.
- A planted fault of the radar (`docs/plans/lib-r/faults.mjs`, 41) had lost its place in the code with TRAIN-5. It has it again and is found.

- **After the first Safari run** (51729444048, one red of six jobs: `board.spec`, "one note at a time"): the third tap went down on the button and up on a note that was on its way, so the button heard nothing. A person can meet that too: Chromium does it each time in a low window, with a mouse and with a touch. Repaired in the part (`ui/lib/toast.js`): the note lets such a finger through until its click. A new test is red with the old file. The old test asks for the same as before, and its message says where all were. Not found: how a note comes over that button in a window of 720 px.

- **After the second Safari run** (51734493959, one red: `lib-docs`, the examples of the link, "ResizeObserver loop"): older than this train. While the sheet of an example is on its way, WebKit says that it is 0 px high, and `ui/docs/try.js` measured inside the callback, which lays the page out and changes the size there. It measures after the callback now. In WebKitGTK with a late sheet: 55 of 55 loads red before, 0 of 103 after. A new test has the late sheet.

**An app must take:** `storage` (ram: `docs/plans/en6/ram.patch`; read "When an app takes the new version" in the changelog), and `edit-list`, `picked-card`, `trail-reader`, `filter-rail`, `find-all`, `sheet`, `glossary`, `finder`, `facets`, `toast` where it has them.

**The looks, `main` beside this branch:** 15 looks, 390 and 1200 px, by day, by night and by day on a dark device; and four search fields with a text and the focus. All differences are of DOCS-FIX:
- The sign of the date is dark by day on a dark device, in each look.
- The frame of the focus stands outside the search field: minimal, rcl, portfolio.
- The cross of find all has the form of the look.
- Search says how many it finds.
- **Not named in the notes of DOCS-FIX:** rlx, by day on a dark device, the queued switches: the thin border that the browser draws is grey, before it was light. It comes from the line that repairs the date.

The smaller number of the slider in scifi shows only in a low tile, so not at these two widths. The rest is a few pixels at edges, up to 181 in a tile, most of them in the spheres. rstr was compared with one fixed number for its prints.

**Weight:** the page of a standard part has 89.47 kB, limit 89.5: 89.46 after the merges. The repair of the note is paid with shorter comments that repeated the contracts.

**Run here, in Chromium 159** (the pinned Playwright brings a newer one)
- `swap board lib` without "CPU 6x": 1,494 passed, 21 skipped.
- "CPU 6x", with the two searches: 10 of 11 passed. "With the picked card" said "runner too slow to judge" (1.62, at most 1.5), its times under the limit; alone on a quieter machine it passed. The slowest search in 500 terms: 194 ms, limit 200.
- `kit.spec` 73, the gallery 14, the tests of the front check 204: passed. Front check: 16 looks, 0 faults, 75 known.
- Units of `ui`, `design`, `drift`, `release`, `template`, `engines`, `tokens`, `lean`, `board`, `narrative`; `ui/check.mjs`, the gallery, `template/carry.py --check`: green.
- EN6: eleven planted faults found; its twelve questions to a real browser answered as they should be.

**Not verified**
- The repair of the note in the WebKit of Playwright: not on this machine, and a pull request does not run it. Read the run of `webkit-nightly.yml` on the last commit. The red one came by chance, so one green run is no proof.
- The rule pack of `verify/`, and the units of `gate`, `guard`, `media`, `workflows`: not run here, nothing in them is changed.
- A real phone, Safari itself, a screen reader.

What stays open: "The sixth train" and the three entries below it in `docs/NEXT.md`.
