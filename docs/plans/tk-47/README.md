# TK-47: two touch tests that came and went

Both were faults of the test, not of a component. Nothing in `ui/lib/` changed.

## The pinch: `lib-steps.spec.ts`, "zoom and scroll are as with no library"

Red on GitHub in job 162418241303: the page grew to 1.984 with the library and to 2.408 without it. Here, with four programs that keep the processor busy: red 5 of 30 times.

| | Cause | One would see | Seen |
|---|---|---|---|
| A | The library holds a move of the pinch | `held` over 0, and never a difference on a page with no library | no: `held` is 0, and the bare page alone gives both sizes |
| B | The size is read before the page has grown | the same moves end at the same size when one waits | no: with a wait after each move the end is 2.986, without it 1.984 to 2.408 |
| C | The places of the fingers depend on the frames | the page hears other distances than the test sent | **yes**: sent 200 px, heard 248 with no wait and 373 with a frame after each move |

Chromium multiplies the place of a test's finger by the size of the page in the last frame that it saw. When the pinch has begun, a frame more between two moves puts the fingers further apart, and that makes the page grow more. Two pages on a busy machine get another number of frames.

**The repair:** the fingers go slowly for seven moves, up to 110 px, where the page has its first size, and the last move makes it grow. The size is 1.600 with any wait. The page with the library must still be the same as the bare one to the last digit, and over 1.5.

`node docs/plans/tk-47/pinch.mjs` shows both strokes with four waits.

## The finger that stops a page: `lib-radar.spec.ts`

Here, on the busy machine: red 12 of 80 times, and each time the mark under the finger was turned, "by hand".

| | Cause | One would see | Seen |
|---|---|---|---|
| A | The radar takes a finger for a tap that the browser did not | a mark turns and there is no click | no: a bare button gets the click at the same moments |
| B | The page ran no more when the finger came | a click as soon as the wait is over 0.3 s | **yes**: none at 0 and 100 ms, one at 300 ms and later |
| C | The stroke was no throw, for the finger rested at its end | a click with no wait, when it rests 0.1 s | **yes**, now and then at 60 ms and always from 120 ms on: the same fault, the page stands |

The page ran for under 0.3 s after the stroke of the test. A finger on a page that stands is a tap, and the radar is right to take it.

**The repair:** the stroke has times of its own, so it is always a throw, and a fast one: the page runs for 2 s. A machine that stops for 2 s between the stroke and the next finger still makes the test red: 1.7 s late is green. The radar stays under the finger (`position: fixed`), the test waits until the page has left the place of the stroke, and it says "the finger came while the page ran" when that is not so.

`node docs/plans/tk-47/throw.mjs` shows when a finger is a tap, with no library.

## Shown on purpose

`LATE=1` before `npx playwright test` makes the machine slow at the right place: a frame after each move of a pinch, for the page with the library; the second finger 0.6 s later. The old tests with these waits: red 3 of 3 (the pinch) and 6 of 6 (the radar). The new ones: green 3 of 3 and 6 of 6.

## Fifty times on a slowed machine

Four processors, four programs that never rest (`node -e 'for(;;);'`) and both commands at the same time, five workers together, in `ui/`:

- `npx playwright test lib-radar -g "a finger that stops" --project chromium --repeat-each 50 --workers 2`: 100 of 100 green, 50 in the document and 50 in a shadow root.
- `npx playwright test lib-steps -g "a stroke takes no tap away" --project chromium --repeat-each 50 --workers 3`: 150 of 150 green, 50 for each of the three forms.

The planted faults: 45 of `docs/plans/lib-r/faults.mjs` (the finger that stops the page turns a mark) and 42 of `docs/plans/i6/faults.mjs` (a pinch is held) are new, and each is found by its test.
