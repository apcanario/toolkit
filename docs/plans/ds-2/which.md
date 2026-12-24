# Which part do I need?

The table comes from the guides (`ui/lib/*/<part>.guide.json`), and `docs/plans/ds-2/prove.mjs` holds the two together: a pair that is here stands in both guides. `docs/plans/ds-2/build.py` makes the way in of the page from it. A name with a colon is a form (`dial:fader`) or an element of the browser (`native:a`).

## What does a person do?

| A person | Take |
|---|---|
| starts something, now | button |
| goes to another page or another address | link |
| does what cannot be taken back | danger |
| turns one thing on or off, and it acts at once | switch |
| turns one thing on or off, and it acts at the next bar | queued-switch |
| picks one of a few named values, or some of them | choice |
| picks one of many named values, or of a list that grows | select |
| picks one of a few answers in a form, with words beside each | radio |
| ticks a box, or some of a few, in a form that is sent later | checkbox |
| sets a level in a list of settings | slider |
| turns a level while it sounds, with others close beside it | dial |
| sets the level of a voice and sees it sound | dial:fader |
| drags a number up and down, or types it | dial:number |
| sets two levels with one finger | touch-pad |
| plays notes of a chord by sliding over lanes | touch-pad:harmony-pad |
| hits the notes of one scale | handpan |
| draws what comes when, in rows of steps | step-grid |
| sees how loud it is | meter |
| turns places of a loop on and off, and sees what passes them | radar |
| sees how some values go from one state to the next, and picks a state | bloom |
| sees which notes are held now, side by side on one scale | strip |
| goes between two to five named views | tabs |
| goes one on or one back in an order | pager |
| opens more in the place where it is | disclosure |
| does one task over the page, then comes back | sheet |
| hears that something is done, and can take it back | toast |
| types words | field |
| looks for words in a list or a site | search |
| reads that it worked, or that it failed, and it stays there | alert |
| sees one thing, with a title and some words | card |
| looks for one line in a list | row |
| compares numbers in columns | table |
| goes from one thing to what is linked to it | sphere |
| goes down many years in order | thread |

## Two that look alike

Ask the question. The first answer is the part at the left.

| Pair | Ask | If so | If not |
|---|---|---|---|
| choice, switch | Does each value have a name of its own? | choice: "Light, Dark" | switch: "Rain sounds", on or off |
| choice, tabs | Is it only a value, with no panel under it? | choice | tabs: the panel changes with it |
| disclosure, sheet | Can the rest of the page be read and used meanwhile? | disclosure: it opens in its place | sheet: the page waits until it closes |
| sheet, toast | Must a person answer before anything goes on? | sheet | toast: it goes away by itself, and nothing is lost |
| slider, dial | Does it stand in a list of settings, one to a line? | slider: a tap on the track goes there | dial: some of them side by side, turned while it sounds; a touch alone changes nothing |
| pager, tabs | Do the views come in an order, or are there too many to name? | pager | tabs: all names are in sight, and any order is right |
| queued-switch, choice | Is it on or off, and does it wait for a clock? | queued-switch | choice: named values, at once |
| queued-switch, switch | Does it wait for a clock? | queued-switch | switch: at once |
| step-grid, choice | Are there rows of the same steps, in the order of time? | step-grid: a stroke draws over many | choice: one group of things with no order |
| touch-pad, dial | Does one finger change two values at the same time? | touch-pad | dial: one value, or two that are set one by one |
| button, switch | Is it something to do, or a tool that stays in the hand? | button | switch: a setting that has a name and is on or off |
| checkbox, switch | Does it count only when a form is sent? | checkbox | switch: at once |
| checkbox, radio | Can more than one be on, or none? | checkbox | radio: always one of them |
| choice, radio | Does it act at once, with short words? | choice: beside each other | radio: a form sends it, one to a line |
| choice, select | Are there about seven or fewer? | choice: all in sight | select: the browser opens the list |
| radio, select | Are there about seven or fewer in a form? | radio: all in sight | select |
| button, link | Does the address stay the same? | button | link |
| button, danger | Can it be taken back? | button | danger: another form, another place |
| field, search | Are the words kept? | field | search: it is emptied with one tap |
| alert, toast | Must it stay until it is no longer so? | alert | toast: it goes away by itself |
| alert, field | Is it about more than one value? | alert | field: the error stands at its input |
| row, table | Is there one fact for each thing? | row | table: two or more, with a head |
| card, row | Is each one looked at by itself? | card | row: the lines are compared, and the eye goes down |
| card, choice | Does a tap open it or start it? | card, as a link or a button | choice: one of them stays chosen |
| disclosure, tabs | Can all of it be closed, or all of it be open? | disclosure | tabs: one panel always shows |
| field, dial | Does a person know the value and write it? | field | dial (as `dial:number`): it is found by ear or by eye |
| meter, slider | Does the app alone change it? | meter | slider: a person sets it |
| sphere, thread | Is it about what is linked to what? | sphere | thread: it is about when |
| step-grid, radar | Does each row have its own steps? | step-grid | radar: one ring of marks for all, and each thing turns at its own speed |
| meter, strip | Is it one level? | meter | strip: some values on one scale, and which steps of it are right now |
| bloom, strip | Must one see where the values go next? | bloom | strip: only now counts |
| handpan, touch-pad | Is each place one note with a name? | handpan | touch-pad: the pitch goes smoothly, or a finger holds two values |

## Nothing here for it

| A person | Take | |
|---|---|---|
| picks a date | native:input[type=date] | |
| picks a colour | native:input[type=color] | |
| waits for a file that loads | native:progress | |
| picks one of some named values, and it waits for the bar | none | the queued switch knows only on and off |
| looks for a value in a long list by typing | none | no combobox |
| opens a menu of commands | none | a sheet with buttons does it on a phone |
| plays a keyboard of more than one octave | none | the handpan holds twelve notes |
