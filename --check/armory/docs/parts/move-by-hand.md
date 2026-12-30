[Lists and data](../components.md#lists-and-data)

# Move by hand

(In progress)

A list whose order a person makes: each row is dragged by its handle, or moved by a press or by key.

It works, but not each theme draws it yet.

## The component

### The work of a day

**Good.** The first row is what one begins with, and the line under it says what the app has heard.

move-by-hand.day.html:

```html
<link rel="stylesheet" href="./lib/lib.css"><link rel="stylesheet" href="./lib/move-by-hand.css">
<style>[data-el="handle"], [data-el="up"], [data-el="down"] { width: 44px; height: 44px; } [data-el="handle"]::before { content: "="; } [data-el="up"]::before { content: "\2191"; } [data-el="down"]::before { content: "\2193"; } [data-held] { background: Highlight; color: HighlightText; } [data-part="move-by-hand"] { max-width: 420px; }</style>
<h2 id="day">Work of today</h2>
<div data-part="move-by-hand" data-el="move-by-hand">
<ol data-el="list" role="list" aria-labelledby="day">
<li data-el="row" data-value="glaze"><button type="button" data-el="handle" aria-label="Move Glaze the bowls"></button><span data-el="name">Glaze the bowls</span><span data-el="end">2 h</span><button type="button" data-el="up" aria-label="Glaze the bowls: up"></button><button type="button" data-el="down" aria-label="Glaze the bowls: down"></button></li>
<li data-el="row" data-value="oven"><button type="button" data-el="handle" aria-label="Move Heat the oven"></button><span data-el="name">Heat the oven</span><span data-el="end">40 min</span><button type="button" data-el="up" aria-label="Heat the oven: up"></button><button type="button" data-el="down" aria-label="Heat the oven: down"></button></li>
<li data-el="row" data-value="boxes"><button type="button" data-el="handle" aria-label="Move Fold the boxes"></button><span data-el="name">Fold the boxes</span><span data-el="end">1 h</span><button type="button" data-el="up" aria-label="Fold the boxes: up"></button><button type="button" data-el="down" aria-label="Fold the boxes: down"></button></li>
<li data-el="row" data-value="van"><button type="button" data-el="handle" aria-label="Move Load the van"></button><span data-el="name">Load the van</span><span data-el="end">20 min</span><button type="button" data-el="up" aria-label="Load the van: up"></button><button type="button" data-el="down" aria-label="Load the van: down"></button></li>
</ol>
<p data-el="told" data-taken="{name} is in your hand, place {at} of {total}" data-text="Place {at} of {total}" data-put="{name} is at place {at} of {total} now, it was at {from}" data-back="{name} is back at place {at}"></p>
</div>
<p id="first">First: Glaze the bowls</p>
<script type="module">
  import "./lib/move-by-hand.js";
  import { mount } from "./lib/core.js";
  mount(document);
  // your app writes the new order here, and says no with a promise that fails
  document.addEventListener('partchange', e => { e.detail.until = Promise.resolve().then(() => { document.getElementById('first').textContent = `First: ${document.querySelector('[data-el="name"]').textContent}`; }); });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Move by hand from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py move-by-hand --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`move-by-hand.js`](../try/lib/move-by-hand.js)
- [`strokes.js`](../try/lib/strokes.js)
- [`lib.css`](../try/lib/lib.css)
- [`move-by-hand.css`](../try/lib/move-by-hand.css)

Then put an example into an empty page beside `lib/`, and serve the folder: `python3 -m http.server`. A browser loads no module from a file that is opened by itself. “Copy a whole page”, over the live component, has this page round the example already.

index.html:

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>A page</title>
</head>
<body>
<!-- the example -->
</body>
</html>
```

## Why use it

### Use it when

- The order is a decision of a person, and it says what comes first: the work of a day, the stops of a van (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Move and order by hand": moves or reorders things with a pointer and with another way that needs no drag)
- A person changes the order often, and by more than one place (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Move by hand": change an order; keys too)

### Not when

- The rows have days, and what counts is when each one is done
  
  **Then: [Plan](../parts/plan.md)**. It shows the days, and there a bar is moved to others.
- A person renames the rows too, takes some away and adds new ones
  
  **Then: [Edit list](../parts/edit-list.md)**. It has a field in each row, and two buttons are enough for a list that seldom changes its order.
- The order follows from the rows: by name, by day, by price
  
  **Then: [Work table](../parts/work-table.md)**. A press on a head sorts, and nobody does by hand what a rule can do.
- It is the order of the columns of a table
  
  **Then: [Own columns](../parts/own-columns.md)**. It moves the cells with their head, and does the widths too.
- One of the rows is picked, and the page shows it
  
  **Then: [List to select](../parts/list-to-select.md)**. There a press chooses, and here it takes the row in the hand.
- Files come from outside the page
  
  **Then: [Upload](../parts/upload.md)**. It takes what is dropped from another window.
- The rows are pages, and one knows them by how they look
  
  **Then: [Page strip](../parts/page-strip.md)**. Small pages stand beside each other there, and are turned and deleted too.

**Other components send you here when**

- All of them stay, and the order alone changes (Rather than [Two lists](two-lists.md): it has one list, and one can drag)
- Only the order changes, and by more than a place or two (Rather than [Edit list](edit-list.md): a handle to drag, and one key to the top)
- The rows are words, and each goes up or down (Rather than [Page strip](page-strip.md): a list says more of each, and it needs no picture)
- Only the order counts, and no day is known (Rather than [Plan](plan.md): it moves a row up or down, and asks for no date)
- Rows go into another order (Rather than [Handles](handles.md): a row has a number in the list, and no place in px)

## How to use it

### Your app gives

- A value for each row, and a name for each handle and each of the two buttons that says which row it is of
- The four sentences that are heard, in the language of the page
- The write, as a promise in `e.detail.until`, when it can fail
- What a person sees when it did fail: the row goes back, and a toast can say why

**The markup alone, with no script**

move-by-hand.html:

```html
<div data-part="move-by-hand" data-el="move-by-hand">
<ol data-el="list" role="list" aria-label="Work of today">
<li data-el="row" data-value="glaze"><button type="button" data-el="handle" aria-label="Move Glaze the bowls"></button><span data-el="name">Glaze the bowls</span><span data-el="end">2 h</span><button type="button" data-el="up" aria-label="Glaze the bowls: up"></button><button type="button" data-el="down" aria-label="Glaze the bowls: down"></button></li>
<li data-el="row" data-value="oven"><button type="button" data-el="handle" aria-label="Move Heat the oven"></button><span data-el="name">Heat the oven</span><span data-el="end">40 min</span><button type="button" data-el="up" aria-label="Heat the oven: up"></button><button type="button" data-el="down" aria-label="Heat the oven: down"></button></li>
<li data-el="row" data-value="boxes"><button type="button" data-el="handle" aria-label="Move Fold the boxes"></button><span data-el="name">Fold the boxes</span><span data-el="end">1 h</span><button type="button" data-el="up" aria-label="Fold the boxes: up"></button><button type="button" data-el="down" aria-label="Fold the boxes: down"></button></li>
<li data-el="row" data-value="van"><button type="button" data-el="handle" aria-label="Move Load the van"></button><span data-el="name">Load the van</span><span data-el="end">20 min</span><button type="button" data-el="up" aria-label="Load the van: up"></button><button type="button" data-el="down" aria-label="Load the van: down"></button></li>
</ol>
<p data-el="told" data-taken="{name} is in your hand, place {at} of {total}" data-text="Place {at} of {total}" data-put="{name} is at place {at} of {total} now, it was at {from}" data-back="{name} is back at place {at}"></p>
</div>
```

## Get the most out of it

### Words

- The name of a row in one to four words: it is heard with each move
- The sentence of a step is short, for it comes with each key: "Place 2 of 6"
- The sentence at the end names the row, the new place and the old one

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- One row at a time, and up and down alone
- Within one list: a row does not go to another one
- A row that is taken by key and left with the keyboard is put down where it is, and not back
- With no script the rows stand in their order, and nobody can move them
- No person has tested it with a screen reader

### Handles with one name for all

**Not so.** Each button is called "Move": who does not see the row does not know what they take.

move-by-hand.bad-names.html:

```html
<link rel="stylesheet" href="./lib/lib.css"><link rel="stylesheet" href="./lib/move-by-hand.css">
<style>[data-el="handle"], [data-el="up"], [data-el="down"] { width: 44px; height: 44px; } [data-el="handle"]::before { content: "="; } [data-el="up"]::before { content: "\2191"; } [data-el="down"]::before { content: "\2193"; } [data-held] { background: Highlight; color: HighlightText; } [data-part="move-by-hand"] { max-width: 420px; }</style>
<div data-part="move-by-hand" data-el="move-by-hand">
<ol data-el="list" role="list" aria-label="Work of today">
<li data-el="row" data-value="glaze"><button type="button" data-el="handle" aria-label="Move"></button><span data-el="name">Glaze the bowls</span><span data-el="end">2 h</span><button type="button" data-el="up" aria-label="Up"></button><button type="button" data-el="down" aria-label="Down"></button></li>
<li data-el="row" data-value="oven"><button type="button" data-el="handle" aria-label="Move"></button><span data-el="name">Heat the oven</span><span data-el="end">40 min</span><button type="button" data-el="up" aria-label="Up"></button><button type="button" data-el="down" aria-label="Down"></button></li>
<li data-el="row" data-value="boxes"><button type="button" data-el="handle" aria-label="Move"></button><span data-el="name">Fold the boxes</span><span data-el="end">1 h</span><button type="button" data-el="up" aria-label="Up"></button><button type="button" data-el="down" aria-label="Down"></button></li>
</ol>
<p data-el="told" data-taken="{name} is in your hand, place {at} of {total}" data-text="Place {at} of {total}" data-put="{name} is at place {at} of {total} now, it was at {from}" data-back="{name} is back at place {at}"></p>
</div>
<script type="module">
  import "./lib/move-by-hand.js";
  import { mount } from "./lib/core.js";
  mount(document);
</script>
```

### Beside it

[Edit list](../parts/edit-list.md), [Own columns](../parts/own-columns.md), [Two lists](../parts/two-lists.md), [List to select](../parts/list-to-select.md), [Work table](../parts/work-table.md), [Page strip](../parts/page-strip.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: each handle is a stop. A row that is in the hand is put down where it is when one goes on |
| `Enter, Space` | on a handle: takes the row in the hand, and puts it down |
| `ArrowUp, ArrowDown` | with a row in the hand: one place up, one place down |
| `Home, End` | with a row in the hand: to the top, to the bottom |
| `Escape` | the row goes back to the place where it was taken, also in the middle of a drag |
| `Alt+ArrowUp, Alt+ArrowDown` | on a handle: one place up or down at once, with nothing in the hand |

| Gesture | What it does |
|---|---|
| drag | the handle up or down: the row goes with the finger, and the others step aside. Near an edge the page scrolls |
| press | on the handle: takes the row, and a second press puts it down. In between the two buttons move it |

- All that a drag does, two buttons do with one press each, and so do the keys
- The start, each step and the end are said, with the place among all
- The focus stays at the handle of the row that moved
- The one in the hand is told by its state (pressed) and not by its colour alone

## What it is made of

### Elements

- **move-by-hand**: any element round the list; it is the component. With an id when the app draws all of it again in its listener
- **list**: an ol with a name (`aria-label`) and `role="list"`, for Safari hears no list where a theme takes the numbers away. The rows are its children
- **row**: an li, one thing. What it is for the app in `data-value`
- **handle**: optional: a native button in the row, with a name of its own ("Move Heat the oven"). A row with none stays, and the others go past it
- **name**: in the row: the words that name it, also in what is said
- **end**: optional: one short thing at the end of the row: a time, a sum. While the row is in the hand the two buttons stand there
- **up**: a native button in the row, with a name ("Heat the oven: up"). It is there while the row is in the hand
- **down**: the same, the other way
- **told**: an empty p. The library writes each move in it, and a screen reader says it; nobody sees it. Its words are of the app: `data-taken`, `data-text` for each step, `data-put`, `data-back`, with {name}, {at}, {total}, and {from} in `data-put`

#### Limit

- **rows**: 100
- **why**: A person drags past each of them. With more: a number that one types, or an order that the app makes

#### Layout

`move-by-hand.css`

#### Order

- **handle, name, end**: left to right

#### The rule

the order that one sees is the order that one gets. The row in the hand never leaves the page, so the focus and the finger stay with it: the others go round it. One row is in the hand in the whole page

### States

- **rest**: as it is
- **hover**: `handle:hover`
- **focus**: `handle:focus-visible`
- **pressed**: `handle:active`
- **held**: `row[data-held]`, with `aria-pressed="true"` on its handle
- **first**: `up[aria-disabled="true"]`: it is at the top
- **last**: `down[aria-disabled="true"]`: it is at the bottom
- **off**: `handle:disabled`, `handle[aria-disabled="true"]`: this row does not move now
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {value, from, to, order: the values as they stand now, item: the row, until}, one time, when a row is put down at another place. `preventDefault()` puts it back. The listener sets `e.detail.until` to the promise of its write: when that fails, or gives false, the row goes back and that is said

### Rules

#### The library never

- makes a row or a word
- keeps the order: the app has it in the event
- moves a row to another list
- moves a row that has no handle by itself

#### The library writes

- the order of the rows
- `data-held` on the row in the hand, and `--by` on it: how far it is from its place, in px
- `aria-pressed` on the handles, `aria-disabled` on up and down of the row in the hand
- `role="status"` on the line that is heard, and its words

#### When your app draws the state (data-controlled)

while a row is in the hand the library moves the rows; when it is put down they stand again as the app drew them, the library sends `partchange`, and the app draws the new order in its listener, or before the promise in `e.detail.until` is done. Then the end is said, and the focus goes to the handle of the same row

#### A theme draws

- the handle as something that one can take, and that is no menu
- the row in the hand, in more than its colour, on a ground that the others do not show through
- the two buttons, and each state above in each mode
- a line or a gap between two rows
- a hit area of 44 by 44 px or more, 24 or more when dense
- a focus mark with 3:1 against the ground
- text at 4.5:1
- no motion with prefers-reduced-motion: the row that goes with the finger is no animation

### Status

- **State**: (In progress)
- **Since**: [`87e78f85`](https://github.com/apcanario/toolkit/commit/87e78f85), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Move and order by hand" of docs/plans/ar-17/README.md; of the W3C the list that one puts in order, and 2.5.7 of WCAG 2.2. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
