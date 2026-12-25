# LIB-SWIPE: what the train must know

## What changed for a person with a phone
- **Radar and bloom** with `data-swipe="page"`: a swipe that begins on them scrolls the page, a tap acts one time, when the finger goes up. The documentation uses it: the live parts and the four examples. The switchboard does not yet: `ui/gallery/board_instruments.js` is of another row.
- **Thread:** at the first and the last year a swipe goes on to the page. It did before in Chromium; now a test holds it. Between them a swipe scrolls the years, 3,700 px on the documentation. The days of an open year are right again on the documentation and the switchboard.
- **Sphere:** names cover no mark and no other name, and do not jump. Pictures: `names.jpg`.
- **Hidden controls:** the touch that brings them back presses nothing; nothing goes away under a finger.
- **A quick stroke** takes the next tap away in no part any more, for the cases of ESC-5, GRV-3 and RAM-5 too.

## Decisions
- `touch-action: manipulation`, not `pan-y`. A finger 60 px across and then 200 px up: 160 px of scroll, with `pan-y` 0, also with the form for a way to the side. No `noThrow()` is needed there, and two fingers zoom.
- The part listens to `click`. A part that measures the finger would act when a finger only stops a page that still runs: Chromium sends `pointerup` then, and no `click`.
- `strokes(part)` in `define()` runs for a part with `data-controlled` too. A second call of `noThrow()` adds a place, so the lines of the apps do no harm.
- `ui/test_radar.py` has new sums for the four files. This is the change that rdr takes.

## Proof
| What | How | Result |
|---|---|---|
| Without the option nothing changes | `equal.mjs`, real touch, mouse and keys, old files against new | 1403 lines, 165 events, equal |
| Chromium, real touch | `lib-radar`, `lib-thread`, `lib-steps`, `lib-beside`, `lib-docs` | green |
| WebKit, real touch | `touch-webkit.mjs`, WebKitGTK 2.52 | 25 cases, green |
| Names, 1800 pictures, four looks at 390 px | `names.mjs` | marks under a name in a picture: 5.4 to 8 before, 0 now; 8 names in both |
| Names in all looks, light and dark | `lib-sphere.spec.ts`, "in each look at 390 px" | green |

A change of look at CPU 6x with the sphere, the thread and the radar in view, in turn with the fourth train at 8eddeac on one machine: this branch 3 of 3 green, two times; the train 1 and 2 of 3, the others "runner too slow to judge". The swap of the 12 parts is red on this machine (4 second looks, the most is 3); the CI decides.

## Not verified
- A real phone, Safari on a phone, a screen reader. Safari sends a click for a place that is no button only under conditions; `cursor: pointer` and a listener on the surface are there for that.
- **The WebKit of Playwright has not run after the last repairs** (the end of this file): this machine does not have it. The new tests take the taps there and skip the strokes, for it has no door for them. Read the first run of `webkit-nightly.yml` with it.
- No reviewer saw the repairs that came after the review.

## What the review left
- Of 80 points chosen in a tile of 358 by 360 px, the name covers a bright mark in 1: there it has no room at all. The name of what is chosen may cover a mark that the choice made dim.
- In that small tile 4 to 6 names stand at rest, where 8 stood over the marks before.
- The first names come after the first show, 3.6 s, as before.
- Hidden controls: a swipe that begins on a free place also sends the controls away.
- Thread: after "Oldest first" the next swipe can be lost in Chromium; a plain list without the library does the same.

## The handpan
It plays when the finger comes down, so it holds a finger on its fields and between them. No change: with the form for a page it would sound late and could not be slid over. A page leaves a margin beside it.

## After the merge of the fourth train
- 15 looks have a sphere (the starter has none): in each of them, light and dark, no mark under a name and no jump, 7.8 to 8 names at rest. Pictures were looked at for tube, rstr and fantasy.
- What Pedro saw: a line through "Beet" and the ring through "Plum" in tube, "Holly" over a mark in rstr and fantasy. Tube gives its names no ground, so the library keeps such a name off the ring and the links. Beside a chosen point about 4 names have room there, and 9 in most of the other looks. The thin lines of the globe still go under the words.
- The four tests that were red at 8eddeac are green now: `main` had repaired them.
- `touch-webkit.mjs` gives the names a ground now, as 14 of 15 looks do: with none they keep off the ring and the links, and 2 of the 4 that it asks for had room. All its cases are good again.
- `lib-docs`, "a swipe that begins on the live part", was red one time in a full run: the part has its size before its sheet has come. The test waits for the sheet now, and asks for the same value.

## What the first run in the WebKit of Playwright found
Run 51714190762 on GitHub, on this branch at 0fd70b66, was red. Repaired:
- **A tap on radar and bloom with `data-swipe="page"` was lost.** WebKit gives a click for a tap only where an element listens for one, and the listeners of the library are on the document. The surface listens itself now.
- The stage of the sphere listens too, for a tap beside the round.
- **On a slow machine the names of the sphere stayed away:** the ball seemed faster than it was, for its speed came from a time step that is cut at 50 ms. It comes from the clock now. The tests wait for the names, not for a time.
