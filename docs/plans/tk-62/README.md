# TK-62: why a page of the board stands still

**A fault of Chromium, not of rlx.** When a new picture of the page and a garbage collection come at once, Chromium leaves tiles of the picture undone, and the page waits for them for good. It was made to hang here (159) and on GitHub (161).

## What happens
Chromium paints the tiles of a page on the threads of a pool, and V8 collects its garbage on the same threads. In a trace of a hang from before its start (rlx, the press that opens the sheet):

| ms | |
|---|---|
| -7.7 | a picture is handed over, with 32 tasks for its tiles. They still run |
| 0 | the next picture: **24 tasks** |
| 0.1 | a major garbage collection is on, and takes the threads one after the other |
| 5.0 | the last thread leaves the tiles. **4 tasks ran** |
| 30 to 55 | V8 is done. All threads sleep, and the tasks are never taken up |

So the picture never gets "ready", the compositor asks for it in each frame (that was the "animation" in the log of GitHub), the next picture may not be handed over before it, and the main thread waits for that: `PrePaint > LayerTreeHost::WaitForCommitCompletion`.

**How sure it is**
- All 61 hangs of rounds two to four on GitHub, read one second long after the hang: the main thread is ready to hand over, a picture waits and is not ready, and no task for a tile runs.
- All 31 hangs of rounds three and four: 14 to 25 tasks were given, 1 to 8 ran, and a collection came 0.1 to 5.0 ms after them. In pages that do not hang that is so for 5 of 174 such pictures (3 %, on 159).
- With V8 on one thread (`--js-flags=--single-threaded-gc`) there is no hang: 0 in 1,861 opens, and 21 in 1,697 without it, side by side in the same jobs. In round four alone (18 to 0) that comes by chance one time in a million.

**Not known:** which line of Chromium loses the tasks. `cc/raster/categorized_worker_pool.cc` runs them; its source could not be read from the session, and a short search of the web found no report.

**The other form: the script answers, and no frame comes** (eightbit in run 52596840120, and again on main dc6d1f05, job 163149297587). It fits the same fault: the main thread has no next picture to hand over yet, so nothing holds it. A page whose threads for tiles were stopped from outside was in that form, with the same lines of the compositor. No proof, for the logs of eightbit had lost the tiles.

## The search
`hunt.mjs`, four at once on a runner of GitHub with Chromium 161. "As the test": the mouse, axe and a new page. An open is one press of the note and the sheet.

| round | what | opens | hangs |
|---|---|---|---|
| 1 | rlx, as the test | 1,632 | 7 |
| 1 | minimal, wado, eightbit, rcl, as the test | 1,440 | 2 (minimal, wado) |
| 1 | presses from a script on a page that stays, five looks | 58,860 | 0 |
| 2 | rlx, as the test | 1,536 | 8 |
| 2 | with a flat scrim and no dots | 1,588 | 16 |
| 2 | with no `clip-path` on the sheet | 1,463 | 6 |
| 3 | rlx as it is, a page for each open | 554 | 3 |
| 3 | tiles on one thread (`--num-raster-threads=1`) | 559 | 3 |
| 3 | V8 without Maglev | 498 | 7 |
| 3 | **V8 collects on one thread** | 579 | **0** |
| 4 | rlx as it is, a page for each open | 1,143 | **18** |
| 4 | **V8 collects on one thread** | 1,282 | **0** |

- Each hang is in the first opens of a new page. Where one page opened the sheet more than a hundred times, none hung.
- The machines differ much: in round three 11 of the 13 hangs were on one of four. So two things are compared inside one job only. A second row of rlx in round two is left out: it should not have pressed the note, and did.
- On 159, here: 6 hangs in about 1,500 opens as the test does it, and none in 653 later.

## Ruled out
- **What rlx draws.** Nothing moves in it after the presses with less motion, as in the nine other looks that were asked. Without the dots of the scrim or the cut corners it hangs too, and so do minimal and wado. Its tiles took more time than most (37 ms for one opening; most looks 6 to 30, esc 80), which gives the fault more room; that is a guess.
- **A thread for tiles that hangs.** With them stopped from outside the lines of the compositor are the same as on GitHub, but in a real hang all of them sleep.
- **The fonts of the machine.** The main thread can wait for one in layout, but no look asks for one in the presses.
- **A lock between two threads.** None holds one in a hang.

## What was done
- **`collectsOnOneThread()`** of `ui/tests/stands-still.ts`, one line in `swap-layout` and `lib-docs`, where pages hung: V8 collects on one thread there. The tests ask the same as before, with the same limits. Not in a file that measures time, for a collection takes the main thread longer. When Chromium has it repaired: take the line out, and count with `hunt.mjs`.
- **Nothing in rlx,** for nothing in it starts the fault.
- **A person can meet it** in each look, and on each page of the web that paints much while its garbage is collected. A turn of the wheel and a pinch did not wake the page in 31 of 31; it has to be loaded again. How often it comes in a Chrome with a window and a graphics card was not measured.
- **The tool says it by itself now.** Why it had said nothing of the main thread: the trace is a ring, the test was red a minute after the hang, and by then the ticks of the compositor had written over it. Now a page is asked for a frame each second, and is read as soon as it is silent for ten. New lines: each thread with the lock that it waits for and the places on its stack, and the tiles:
```
The last picture of 3485: 20 tasks for its tiles were given 10.3 s ago, 1 ran since, and a garbage collection came 0.7 ms after them
```

## Again
```
python3 ui/gallery/board_build.py --files
node docs/plans/tk-62/hunt.mjs test rlx 1020                                          # as it is
node docs/plans/tk-62/hunt.mjs test rlx 1020 - --js-flags=--single-threaded-gc
python3 docs/plans/tk-62/dump.py <the log>                                            # what the compositor said after each hang
```
Four at once, on Chromium 161. A page made for this alone, with a picture that takes longer than a frame and a collection at any moment of it, did not hang in 5,500 frames: the smallest page that does it is still the board.
