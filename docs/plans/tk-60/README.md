# TK-60: `rhythm` on a long page

## Cause
Measured on a made page of 3,000 lines: the collection of the text took 0.06 s, that of the border lines 0.1 s or less, the compare loop 5 to 7 s (with a timer in each part, on a slower run than the table below). The loop took each pair of blocks, asked the page if one holds the other, and then each line of one with each line of the other.

## Repair
All lines stand sorted by their top. A line is compared with those that begin from its top to less than `rhythm` px under it. The border lines are sorted too. What is found is then put in the order of the blocks, so the findings and their order are as before. No other rule compares the lines of a page with each other.

## Numbers
One width of 412 px, `node docs/plans/tk-60/prove.mjs 1000`, in a cloud container, 2026-12-30:

| page | findings | before | after |
|---|---|---|---|
| licence texts, all open (60 packages) | 0 | 2.19 s | 0.03 s |
| 3,000 short lines | 0 | 3.61 s | 0.07 s |
| 3,000 rows with a border | 0 | 3.58 s | 0.07 s |
| 3,000 rows, each too close | 2,999 | 4.24 s | 0.09 s |

A page with all lines on one place is as slow as before, for there each line is a neighbour of each other one: 1,000 `p` with ids at one place gave 499,500 findings in 4.6 s with the old rule and 4.5 s with the new one.

## The same findings
The same command runs the old rule (from git, commit 0bc8cf59) and the new one, and compares the whole result, order included: 260 runs on the fixtures of `verify/` (10 findings) and 1,000 made pages (6,200 findings, 257 of them at a border line). None differs.

## The test
`verify/tests/rhythm.spec.ts` counts how often the rule reads an edge of a rectangle on 3,000 lines. The old rule read 71,976,000 times; the limit is 150,000. It asks no clock. The other tests hold the order and the reason of the findings. They are green with the old rule too, and each sort of the new one (the lines found, the blocks found, the border lines) has a test that is red without it.
