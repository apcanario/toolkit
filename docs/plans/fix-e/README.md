# FIX-E: the right size of the controls

Row E of `docs/plans/ds-0/review.html`: 47 tiles in 11 looks. Not in it: rstr, scifi and fantasy, which get a new drawing, and tube.
A size changes, the character of a look does not: no new colour, form or picture. No target is under 44 px, in any of the 11 looks.

**Pictures:** one for each look, old beside new, at 390 px, light and dark: `portfolio.jpg`, `minimal.jpg`, `esc.jpg`, `ram.jpg`, `wado.jpg`, `rdr.jpg`, `academy.jpg`, `rlx.jpg`, `grv.jpg`, `rcl.jpg`, `eightbit.jpg`. In grv the steps of the field are still filling when the picture is taken.

## Which look lost something

A fresh art director, who did not build it, compared the first round with the old one. Four looks had a serious loss, and all four are drawn again:

| Look | What it had lost | What stands there now |
|---|---|---|
| minimal | the one very large word; the tiles of sheet and toast could be of any look | the word is large in its bar of 56 px; what is on or open is larger than what is off, in a row that keeps its height |
| rcl | the globe of stars on the slider | the globe stands in the corner and has more stars when the value rises; the handle is a plain dot of one size |
| eightbit | the people and the windows of the field | a row of windows: lit in focus, dark when the value is wrong |
| esc | the bright water in the glasses | the same water in a smaller glass, the word on it in dark ink |

Two faults went through many looks, and are repaired in all of them: the word "Day" was louder than its value in the field, and the rows of the switch were not of one height. The seven other looks had small losses; grv and rdr are more themselves than before.

A second fresh art director looked at the second round and named one fault that had to go, the field of rcl: a small number in the middle of nothing. Its number has the size of the one on the slider now, with the name at the head and the line at the foot. Six small repairs came with it: the water of "Low" in esc no longer touches the word, portfolio has its plus on the handle again and the line under its number is whole in focus, the number of eightbit stands clear of the arch, the hull of the boat in rlx is seen in the dark, and the chosen word of minimal is larger. **Nobody fresh has seen these seven.**

**From the one that lost most to the one that gained most** (second art director): minimal, rcl, esc, portfolio, ram, rlx, academy, wado, eightbit, rdr, grv. The last three are clearly better than before.

## The numbers

In px, on the board at 390 px: the first of the controls in question in each tile. The target is measured with `docs/plans/ds-0/shots.mjs`; the drawing of a mark or a handle is read from the CSS.

| Look | Part | Target | Drawing |
|---|---|---|---|
| portfolio | button, Play | 173 x 59 → 64 x 52 | as the target |
| portfolio | choice, Low | 58 x 143 → 58 x 44 | as the target |
| portfolio | switch, Haptics | 173 x 59 | 64 x 32 → 48 x 26 |
| portfolio | slider, handle | 173 x 44 | 44 x 44 → 24 x 32 |
| portfolio | pager, Page before | 56 x 89 → 87 x 51 | as the target |
| portfolio | field, number field | 153 x 120 → 153 x 52 | as the target |
| portfolio | toast, Save | 173 x 178 → 173 x 56 | as the target |
| minimal | button, Repeat | 173 x 66 → 173 x 52 | word 40 → 28 px |
| minimal | choice, Low | 173 x 48 → 58 x 48 | as the target |
| minimal | switch, Haptics | 173 x 68 → 173 x 48 | word 40 → 28 px, square 12 → 24 |
| minimal | sheet, Open sheet | 173 x 184 → 173 x 56 | as the target |
| minimal | disclosure, Sound | 173 x 66 → 173 x 48 | word 40 → 28 px |
| minimal | field, number field | 173 x 142 → 173 x 54 | as the target |
| minimal | toast, Save | 173 x 184 → 173 x 56 | as the target |
| esc | button, Play | 67 x 67 → 56 x 56 | as the target |
| esc | choice, Low | 46 x 116 → 46 x 56 | as the target |
| esc | switch, Haptics | 149 x 46 | 62 x 34 → 52 x 30 |
| esc | field, number field | 149 x 108 → 149 x 48 | as the target |
| ram | choice, Low | 55 x 126 → 55 x 48 | as the target |
| ram | slider, handle | 169 x 56 → 169 x 48 | 42 x 56 → 24 x 40 |
| ram | sheet, Open sheet | 169 x 77 → 169 x 48 | as the target |
| ram | field, number field | 145 x 107 → 145 x 48 | as the target |
| ram | toast, Save | 169 x 140 → 169 x 56 | as the target |
| wado | button, Play | 147 x 56 → 48 x 48 | as the target |
| wado | choice, Low | 45 x 122 → 45 x 48 | as the target |
| wado | switch, Haptics | 147 x 61 → 147 x 48 | 62 x 36 → 48 x 28 |
| wado | field, number field | 147 x 102 → 147 x 48 | as the target |
| rdr | button, Play | 155 x 70 → 52 x 48 | as the target |
| rdr | choice, Low | 51 x 128 → 51 x 44 | as the target |
| rdr | switch, Haptics | 155 x 60 | 69 x 17 → 48 x 17 |
| rdr | field, number field | 155 x 121 → 155 x 48 | as the target |
| rdr | toast, Save | 155 x 166 → 84 x 48 | as the target |
| academy | button, Play | 147 x 61 → 147 x 44 | as the target |
| academy | switch, Haptics | 147 x 59 | 144 x 13 → 48 x 14 |
| academy | field, number field | 145 x 92 → 95 x 48 | as the target |
| rlx | choice, Low | 48 x 114 → 48 x 57 | 45 x 45 → 33 x 33 |
| rlx | switch, Haptics | 149 x 57 → 149 x 61 | 72 x 46 → 48 x 30 |
| rlx | slider, handle | 149 x 44 | 54 x 21 → 30 x 21 |
| rlx | field, number field | 143 x 109 → 143 x 45 | as the target |
| grv | choice, Low | 47 x 126 → 47 x 52 | as the target |
| grv | field, number field | 153 x 112 → 153 x 52 | as the target |
| grv | toast, Save | 153 x 73 → 153 x 52 | as the target |
| rcl | button, Play | 149 x 76 → 48 x 48 | as the target |
| rcl | slider, handle | 149 x 90 → 149 x 44 | 20 to 74 → 24 x 24 |
| rcl | field, number field | 149 x 120 → 149 x 64 | as the target |
| eightbit | slider, handle | 160 x 64 → 168 x 44 | 26 x 49 → 20 x 32 |
| eightbit | field, number field | 144 x 96 → 160 x 48 | as the target |

- **The rows of a switch are as high as a third of their tile** (portfolio, rdr, academy, rlx), more than the 48 px of the review. The review asks for a small mark, and it is small; rows of 48 px left an uneven rest over and under them.
- **More than 48 px:** the bars of minimal (56) and the number of rcl (64), because the large word and the thin number are what these looks are; the field of minimal (54), so that its number does not touch the frame of the focus; Save in portfolio and ram (56), as the review says.
- **rcl:** the globe is 39 px and not 48, because a disc of 40 to 96 px beside a slider looks like its handle (`ui/front-check.md`, "Pictures").

## The four looks that came with TRAIN-4

Measured in the same way after the merge, not changed: they were no part of this row, and Pedro approved their pictures. No target is under 44 px.

| Look | Right | Larger than the size of this row (target, px) |
|---|---|---|
| rstr | all | none |
| fantasy | all others | choice, the three arches: 52 x 114 |
| scifi (rings) | all others | Save: 152 x 152, the whole ring; choice, the dial: 50 x 83; number field: 102 x 62; slider: 63 high |
| tube | all others | choice, the three plates: 53 x 106; slider: 93 high; number field: 131 x 85; Save: 128 x 66 |

The choices of fantasy and tube are what the review called too large in the other looks. In scifi and tube the large slider, field and Save are the drawing itself, so a smaller one needs a new idea and not only a size.

## The checks

On commit `2bd112e`; after it only this section came.

- Python (`ui`) 123 of 123 and Node 296 of 296. Python (`design`) all green on `bdc5135`; nothing that it reads changed after it.
- Front check: 15 looks, 26 parts and tiles, two modes, 0 faults, 106 known.
- All browser tests in Chromium but the speed: 1076 passed, 12 skipped, none red.
- **Not proven here: the speed at CPU 6x.** The cloud machine was too slow to judge (1.55 to 2.2 times; the most is 1.5). In turns with `main` on that machine, three rounds of 98 changes of look: median 104, 106 and 107 ms on `main`, 109, 98 and 96 ms here, corrected for the machine. The worst single change was over 200 ms on both sides.
- **Not proven here: WebKit.** CI must say it.
- After the merge of TRAIN-4 (`18bdd584`): front check 0 faults in 16 looks, 65 known; nothing goes out of its tile in 15 looks, two modes and 8 sizes from 320 to 1920 px. The copies of the looks in `template/` are written again (`template/carry.py`).
