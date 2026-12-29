# TK-54: the tests of `ui`, `drift` and `release` do no work two times

The aim: the job `units (ui drift release)` in 15 minutes, and its step "Run folder unit tests" in 10.

## What it was

40 green runs of 29 December, of main and of pull requests: the step took 538 to 1044 s, 742 s in the middle. In the last seven runs of main before this row:

| run | the step | tests of `ui` in Python | tests of `ui` in Node | `drift` | `release` | the machine |
|---|---|---|---|---|---|---|
| 52560462508 (`4edcf7fa`) | 566 s | 515 | 22 | 2.3 | 21.7 | fast |
| 52575024621 (`0fa8d155`) | 995 s | 930 | 32 | 3.7 | 23.5 | slow |
| 52582658227 (`a0520151`) | 576 s | 521 | 28 | 2.2 | 21.0 | fast |
| 52587549658 (`6ef7e2b4`) | 974 s | 898 | 43 | 3.9 | 23.7 | slow |
| 52595103996 (`c85b3923`) | 556 s | 501 | 28 | 2.3 | 20.5 | fast |
| 52599684331 (`72716d19`) | 1017 s | 942 | 42 | 3.8 | 24.0 | slow |
| 52607655918 (`5bf43c30`) | 1044 s | 967 | 43 | 4.0 | 23.6 | slow |

**How fast a machine is** is read from the 45 tests of `drift`: the same work in each run, which this row did not touch. 2.2 to 2.4 s is a fast one, 3.7 to 4.0 a slow one.

**The 1017 s of the row are those of `72716d19`.** In the run of `c85b3923` the job took 25 minutes and the tests 556 s: the step that installs ffmpeg took 14.6 minutes. The two longest jobs of the day (37 and 45 minutes) had 538 and 753 s of tests, and 27 and 31 minutes in the step that fetches the code, which has a limit and a second try since TK-52. The step for ffmpeg has none.

## Why

| | Cause | One would see | Seen |
|---|---|---|---|
| A | Work is done two times | one file with most of the time, and in it the same input read again | **yes.** `ui/test_docs.py` alone: 606 of about 800 s here. 421 of these are one test: 51 planted faults, and for each one all 495 pages of the site were read again, where one file is another one |
| B | The machine stands idle | seconds of the processor as many as seconds of the clock, on four processors | **yes.** 564 s of a processor in 606 s |
| C | The machine is slow | the same commit work with another time, and the tests of `drift` by the same factor | **yes, 1.8 times,** and nobody here can change it. So the aim must hold on the slow one |

## Each file, before and after

Seconds here, four files at a time (before) and one after the other (after). What is not in the table took 1 to 5 s and is as it was.

| file | before | after |
|---|---|---|
| `ui/test_docs.py` | 606 | 80 |
| `ui/test_product.py` | 57 | 40 |
| `ui/touched.test.mjs` | 52 | 17 |
| `ui/test_take_tag.py` | 29 | 16 |
| `release/test_release.py` | 26 | 17 |
| `ui/test_board.py` | 12 | 12 |
| `ui/test_make.py` | 9 | 9 |
| `drift/test_drift.py` | 6 | 4 |

## What changed

| Change | Cause of the time | What sees it now |
|---|---|---|
| `ui/docs/check.py` reads a page one time for each text that it has (`page_of`, `menu_of`, `parts_in`, `flat`) | each planted fault read 495 pages, and 494 of them were the same text | the same check. The key is the whole text of the page, so one with a letter changed is read anew |
| It asks one time where a link of a folder leads, for each call | 45,000 links, 87,000 questions to the disk | the same; the answers are of one call and are not kept |
| It reads the menu of a page and the three lists one time, and not for each component | 28,000 searches in the menus, 3,744 cuts of three texts: components times pages | the same |
| `ui/docs/build.py` finds one time what a look does not draw (`lacks`) | asked 5,670 times, and each time it read the folder `draw/` | the site has the same bytes: two whole sites compared, 0 files differ |
| The eight sites that the tests build beside the first one are made at the same time, and so are the planted faults, in four shares (`ui/side_by_side.py`) | one processor of four worked | the same tests ask the same things of the same sites |
| `git show` of a file runs one time in two tests that ask for the same files for each component or look | up to 15 times the same file | the same tests |
| The version that the server of `test_take_tag.py` gives is made one time; each class has a copy | two classes made it, 1,769 runs of git each | the same tests |
| `ui/touched.mjs` cuts a file into words one time; the repositories of its test begin as copies of one | the helpers of the tests were read for each of 100 files; the first commit was made 10 times | the same tests |
| The four planted faults of `pwa.mjs` go at the same time | most of their time is waiting for a browser | the same four, each with its folder |

**The check says the same as before.** The old `check.py` and the new one over the 52 planted sites, and over 12 more that were made for the lines that changed: the same faults, line for line.

**One planted fault is new:** "a page names a part and has no link to it". While this was built, the check "its list of parts has no ..." became weaker by a name that was there two times, and none of the 51 faults saw it. It was found by its time alone. This one sees it.

**The list of tests is that of main:** 330 in Python (one came with AM-9) and 344 in Node, the same names.

## A planted fault is still red

| folder | the fault | red |
|---|---|---|
| `ui` | the check finds the name of a component anywhere on a page | `test_each_planted_fault_is_found` |
| `ui` | the site does not say `nofollow` | 7 tests of `test_docs.py`, five of them over copies that are made side by side |
| `ui` | `take.py` takes an address with no https | `test_no_network_no_such_tag_a_wrong_certificate_and_no_https` |
| `drift` | two blocks that differ have one digest | 3 tests |
| `release` | `pwa.mjs` lets `display: browser` pass | `test_planted_faults`, [display] |

A copy that cannot be made makes the test of that copy red, with its own error, and no other. A piece of `side_by_side.py` that raises, that stops with `sys.exit`, that is killed or whose answer cannot be sent makes its test red (tried by hand).

## Nothing is shared by what runs side by side

- **Folder:** each copy and each site has its own in the temporary folder of the class; each share of the planted faults makes one with `mkdtemp`. The first site is only read.
- **Port:** the server of `pwa.mjs` and that of `test_take_tag.py` ask the system for a free one.
- **Clock:** nothing here measures time. `pwa.mjs` waits up to 8 s for the worker of a page, as before.
- **Memory:** each piece is a process of its own (fork); what it changes stays with it.
- **Proof:** `test_docs.py`, `test_take_tag.py` and `release/test_release.py` at the same time, ten times in a row, all green, 71 to 117 s a round. What the review changed after it is only how an error is told.

## What a component more costs

`python3 docs/plans/tk-54/growth.py`: 80 components more in a copy of `ui/`. A build goes from 6.3 to 8.4 s, a check again from 1.3 to 2.3 s. So each component costs `test_docs.py` **about 1 s of one processor**, which is 0.3 to 0.5 s of the clock with the pieces side by side. It does grow, and 100 components more are less than a minute here. No shared test that opens the whole board is new.

## The runs on GitHub

| run | the step | tests of `ui` in Python | in Node | `drift` | `release` | the machine |
|---|---|---|---|---|---|---|
| 52617398911 | 296 s | 241 | 27 | 3.7 | 19.0 | slow |

The later ones stand in the pull request (#215).

## What is left

- **The step for ffmpeg** ("Install media kit dependencies") took 14.6 minutes one time where it takes 30 s. It wants a limit and a second try, as TK-52 gave them to the fetch of the code. It is a change of `.github/workflows/ci.yml` and needs a yes of Pedro.
- **No other split of the jobs is needed** for the time that this job has now.
- `ui/test_product.py` builds the folder for a stranger two times (about 30 s), to hold that two builds are equal. Not cut: that is what it asks.
