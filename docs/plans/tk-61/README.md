# TK-61: a page of the board stands still

**The cause is found: `docs/plans/tk-62/README.md`.** What stands here is the state before it.

The cause is **not named**. The page did not hang in a session. What is new: the log of the next red test names it by itself.

## What is known of the hangs on GitHub
| where | script of the page | a frame | a second page |
|---|---|---|---|
| job 163020877135, rlx, sheet and note open | no answer | none | yes, 4 ms |
| TK-31 came back twice, wado and rlx | no answer | none | yes, 9 ms |
| run 52596840120, eightbit, sheet open | **answers** | none | yes, 3 ms |

A loop in a script cannot be the cause of the last line, for there the script answers. It is not known that the lines have one cause.

## One question at a time
1. **A loop in the library?** No sign of one. The presses of the note and the sheet make a fixed number of answers of the observers in each of the 15 looks: 33 to 44 of `MutationObserver`, 15 to 18 of `ResizeObserver`, the longest one 6.1 ms, and none in the second after it. With main taken in (AR-30) the counts are 33 to 44 and 15 to 20, and none after it. There one answer in rcl took 888 ms, one time, beside three other jobs on the machine; it is not explained. It did not come again: 3 to 9 ms in 20 more pages of rcl. No `while` in `core.js`, `sheet.js` or `toast.js` depends on a measure.
2. **The thread that puts the picture of the page together (`Compositor`) stands still?** It gives the same log. That one thread of the page's process was stopped from outside (`stop_compositor.py`), and nothing else:
   - stopped at any moment, 6 of 6 times: the script answers, no frame, a second page has one. That is the third line of the table.
   - stopped in the moment when the page waits for it, 5 of 5 times: no answer, no frame, a second page has one. That is the first line of the table. The page waits then, and takes 0 % of a processor: `ProxyMain::BeginMainFrame > LayerTreeHost::WaitForCommitCompletion`, the hand-over of a frame.
3. **The process that draws for all pages (GPU) stands still?** No. With its main thread stopped the second page gets no frame either, 2 of 2 times. On GitHub it got one.

So a fault in Chromium, in the compositor of one page, fits all that was seen, and one loop in our script does not. **This is a pointer and no proof:** no one has seen the thread of a page that hung by itself.

## The search
In a cloud container with 4 processors, on Chromium 159.0.8154. The pinned one of GitHub is 161.0.8219: a session cannot load it. Load of the machine 13 to 31.

| what | opens of note and sheet | hangs |
|---|---|---|
| the presses alone, 8 browsers, 5 in rlx and 3 in five other looks | 339 | 0 |
| the same after axe has read the page, and with axe while they are open, 5 in rlx and 3 in six looks | 517 | 0 |
| the test of the board as a small one: a new page for each 8 opens, axe, half of them rlx and the others each look, light and dark, four of five with less motion, an error in the field, the tool on | 1,056 | 0 |
| the test itself, up to 15 browsers | 110 | 0 |

About 2,000 opens, all at 1280x800. TK-31 had 221.

## The tool
`saysWhatStandsStill()` of `ui/tests/stands-still.ts`, one line in a file of tests. `swap-layout` and `lib-docs` have it, where the pages hung. When a test is red and its page gives no answer or gets no frame, the log says too:
- **Does it burn or wait:** the time that each thread took of a processor in one second, and how long it stood in the queue for one (`/proc/<pid>/task/*/schedstat`), and what it waits in (`wchan`).
- **Where the script is:** its functions with their lines, by `Debugger.pause`. Chromium takes this order from a page in a loop only when `Debugger.enable` came before the loop, so each page gets that at its start.
- **Where the browser is:** what each thread began and did not end, by the names in the trace of Chromium. The trace runs in a ring from the start of the file, for a page that hangs does not begin one. It is read when no script could be stopped.

`ui/tests/board-stands-still.spec.ts` plants a loop and a wait in each run:
```
Processor time in one second: renderer 14558: main thread burns, 100 % and 0 % in the queue. ...
The script is in: goesRound :3:7
```
```
Processor time in one second: renderer 14589: main thread waits, 0 % and 0 % in the queue, in __futex_wait. ...
The script is in: no script could be stopped in 3000 ms: the thread is in the code of the browser
The browser is in: CrRendererMain 14589 is since 9.5 s in: ... > FunctionCall (waitsForEver) > ResourceFetcher::requestResource > URLLoader::loadSynchronously
```
With the compositor stopped as in question 2, asked 1 s and 70 s after it, for a test on GitHub is asked late:
```
CrRendererMain 27077 is since 9.6 s in: ThreadControllerImpl::RunTask (ScheduledActionSendBeginMainFrame) > ProxyMain::BeginMainFrame > LayerTreeHost::WaitForCommitCompletion
Compositor 27077 is since 9.6 s in: ThreadControllerImpl::RunTask (BeginMainFrame) > ProxyImpl::ReadyToCommit > ProxyImpl::Commit > LayerTreeHostImpl::FinishCommit > LayerTreeImpl::PullProperties
Compositor 27075 is since 78.6 s in: ThreadControllerImpl::RunTask (BeginMainFrame) > ProxyImpl::ReadyToCommit > ProxyImpl::Commit
```

`gdb` is no help here: the browser has no names of functions in it.

**What it costs** when all is green, four tests of `swap-layout` with two workers: 24.6 s without it, 25.7 and 26.2 s with it. With four more kinds in the trace (`blink`, `v8`, `viz`, `gpu`) and a ring of 32 MB it was 35.5 s, so they are away. The three tests of the tool take 17 s of one worker in `board`.

## When it comes again
- `main thread burns` and a function of `ui/lib/` or `ui/gallery/`: a loop of ours. Repair it, with a test.
- `main thread waits`, and `CrRendererMain` in `WaitForCommitCompletion`: Chromium, and the line of `Compositor` says in what it is. Make a small page of it.
- The script answers, and `Compositor` is in no task: a frame was lost on the way. Its last tasks and their age stand in the log.
