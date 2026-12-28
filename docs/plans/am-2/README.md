# AM-2: an AI builds from the address

2026-12-28. Pictures: [`phone.jpg`](phone.jpg), [`desktop.jpg`](desktop.jpg), made by `pictures.py`.

## The proof

The built site was served on the machine, and its address stood in the sentence in place of the public one. Each agent was fresh. It got the sentence, the wish and a folder to write in, no more:

> Read http://127.0.0.1:8130/llms.txt and use armory to build: a settings page with tabs, a switch and a slider, dark

`press.cjs` then opened each page at 390 and 1440 px: each tab by touch and with the arrow key, each switch by touch and with Space, each slider by touch and with the arrow key, the console, a file that is missing, a scroll to the side.

| Round | Agents | Works |
|---|---|---|
| 1 | three with the sentence | 3 of 3 |
| 1 | one more, told to use no Python and no Git | 1 of 1 |
| 2, after the first repairs | three new ones with the sentence | 3 of 3 |
| 2 | one with the sentence of a component: the handpan in `scifi`, with sound and a slider for the volume | 1 of 1 |
| 3, after the review, with the files as they are now | three new ones with the sentence | 3 of 3 |
| 3 | one new one with the same wish for the handpan | 1 of 1 |

`press.cjs` is for the settings pages. On the handpan pages a script pressed two notes by touch and one by key, moved the slider, and read the events and the console; the theme's drawing was looked at in the picture.

The agents worked in a container that has this repo. The commands that they ran took the browser from it, and one looked for a word in `engines/`; none opened the library or the pages there.

## What they stumbled over, and the repair

Asked after the first round, all three named nearly the same:

| Fault | Repair, in `ui/docs/pages/steps.md` where nothing else stands |
|---|---|
| The typeface of the theme had no name, so their own words were in another one | a column in the table of the themes, and it stands in the page of step 4 |
| The theme draws 12 px inside its box, and their words did not | the class `words` in the page of step 4 |
| Step 3 said Python 3.9, the pages of the components 3.11 | 3.9 in both (`ui/docs/build.py`) |
| The pages of the components ask for `lib.css`, the steps do not | step 5 says why |
| Which of the two sliders, and that ten ticks are drawn always | a line in step 5 |
| Where a saved value goes | step 6: before `mount()`, and `sync()` after it |

In the second round the words stood in line and had the typeface of the theme.

All but one could use `take.py`, and none did. They took the lines with `curl`, because these use the address that they were given.

## What the review found

A fresh reviewer followed the steps for instruments, which no agent had needed for a settings page:

- The script of a theme that draws a hit was copied, and no step said to use it. The pan sent its event and drew nothing, with no error. Step 4 has the lines now, and `ui/tests/lib-docs.spec.ts` is red without them. The agent of round 2 found them on another page.
- The folder `lib/instruments/` was not made, so the copy stopped.
- That some components show nothing without the data of the app was not said any more.
- In some themes the panels stand before the row of tabs.

## The heights in step 5

`height: auto` breaks a box: in each of the five themes to take at least one component is cut or gone. The heights 88, 96, 160 and 110 px were looked at in all 15 themes at 320 px, with three tabs and with two.
