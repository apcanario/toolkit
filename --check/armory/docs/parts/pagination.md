[Navigation](../components.md#navigation)

# Pagination

(In progress)

The pages of a long list: one on, one back, the numbers, a page that is far, and how many rows a page has.

It works, but not each theme draws it yet.

## The component

### A list of invoices

**Good.** The app writes the rows, how many pages there are, and the place in words, all in one listener.

pagination.invoices.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/pagination.css">
<style>
[data-part="pagination"] { gap: 8px; }
[data-part="pagination"] button { min-width: 44px; min-height: 44px; }
[data-el="gap"] { width: 44px; text-align: center; }
[aria-current="page"] { font-weight: 700; text-decoration: underline; }
</style>

<h1>Invoices</h1>
<ul id="rows"></ul>
<nav data-part="pagination" data-el="pagination" data-at="1" data-count="400" aria-label="Pages of invoices">
<button type="button" data-el="step" data-step="-1" aria-label="Page before">‹</button>
<button type="button" data-el="step" data-step="1" aria-label="Page after">›</button>
<div data-el="pages" data-text="Page {at}">
<button type="button" data-el="page"></button>
<span data-el="gap" aria-hidden="true">…</span>
<button type="button" data-el="page"></button>
<button type="button" data-el="page"></button>
<button type="button" data-el="page"></button>
<button type="button" data-el="page"></button>
<button type="button" data-el="page"></button>
<span data-el="gap" aria-hidden="true">…</span>
<button type="button" data-el="page"></button>
</div>
<div data-el="go"><label data-el="label" for="to-page">Go to page</label> <input data-el="input" id="to-page" type="number" inputmode="numeric"> <button type="button" data-el="take">Go</button></div>
<label data-el="rows">Rows <select data-el="size"><option>20</option><option>50</option><option>100</option></select></label>
<output data-el="output">1 to 20 of 7,990</output>
</nav>

<script type="module">
import './lib/pagination.js';
import { mount } from './lib/core.js';

const ALL = 7990, pages = document.querySelector('[data-part="pagination"]'), rows = document.getElementById('rows');
let size = 20;
function show(at) {
  const first = (at - 1) * size + 1, last = Math.min(at * size, ALL);
  rows.replaceChildren(...Array.from({ length: last - first + 1 }, (_, i) => Object.assign(document.createElement('li'), { textContent: `Invoice ${first + i}` })));
  pages.querySelector('output').textContent = `${first.toLocaleString('en')} to ${last.toLocaleString('en')} of ${ALL.toLocaleString('en')}`;
}
pages.addEventListener('partchange', e => {
  if (e.detail.size) { size = e.detail.size; pages.dataset.count = Math.ceil(ALL / size); }
  show(e.detail.at);
});
show(1);
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Pagination from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py pagination --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`pagination.js`](../try/lib/pagination.js)
- [`lib.css`](../try/lib/lib.css)
- [`pagination.css`](../try/lib/pagination.css)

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

- A list has more rows than one reads at a time, and a person comes back to the same place (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Pages of a list": lets a person move through a long list in pages and choose how many rows a page has)
- The server gives the rows page by page, and does not always know how many there are (Seen in [plan.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/plan.md), slice 9: 1 page, 7, 400, and nobody knows how many)

### Not when

- A person wants to go from one end of the list to the other with no stop
  
  **Then: [Huge table](../parts/huge-table.md)**. It is one list that one scrolls through, with the rows drawn as they come into view.
- The parts of the list have names, as the letters or the months
  
  **Then: [Many tabs](../parts/many-tabs.md)**. A person goes to a name; a number says nothing of what is there.
- One goes through a few things in their order: days, steps, chapters
  
  **Then: [Pager](../parts/pager.md)**. One on and one back is all that it needs, with the name of the place between.
- All rows fit on two screens
  
  **Then: Nothing here**. Show them all: to scroll is less work than to press.
- A person looks for one thing whose name they know
  
  **Then: [Search](../parts/search.md)**. Nobody knows on which page it is.
- Each page must work with no script, and have its own address
  
  **Then: The native `<a>`**. Links do it, and the server writes the numbers.
- It shows how far a person is in a row of steps
  
  **Then: [Ladder](../parts/ladder.md)**. Those are done one after the other; any page of a list is right.

**Other components send you here when**

- There are more than about thirty, or a person goes to the middle at once (Rather than [Pager](pager.md): one tap is one step here; that one has the numbers, and a field for a page that is far)
- A person comes back to the same place, or sends somebody the address of it (Rather than [Huge table](huge-table.md): a page has a number, and a place in a long scroll has none)
- Nobody knows how many rows there are (Rather than [Huge table](huge-table.md): it can say that there is a next page and no more; here the bar at the side needs the number)
- There are more than 500 rows (Rather than [Work table](work-table.md): take both: 50 rows on a page, and the server sorts)

## How to use it

### Your app gives

- A name: what the pages are of, as "Pages of invoices"
- `data-at` and `data-count`. With no known end: no `data-count`, and `data-count` when the last page is found
- The rows, in the listener of `partchange`, and the output when they are there
- A box round it whose width comes from the page: in one that is as wide as what is in it five places stay five
- `data-count` again when a person takes another number of rows, in the same listener or later
- The page in the address, if a person shall come back to it

**The markup alone, with no script**

pagination.html:

```html
<nav data-part="pagination" data-el="pagination" data-at="2" data-count="400" aria-label="Pages of invoices">
<button type="button" data-el="step" data-step="-1" aria-label="Page before"></button>
<button type="button" data-el="step" data-step="1" aria-label="Page after"></button>
<div data-el="pages" data-text="Page {at}">
<button type="button" data-el="page" aria-label="Page 1">1</button>
<span data-el="gap" aria-hidden="true" hidden>…</span>
<button type="button" data-el="page" aria-label="Page 2" aria-current="page">2</button>
<button type="button" data-el="page" aria-label="Page 3">3</button>
<button type="button" data-el="page" aria-label="Page 4">4</button>
<button type="button" data-el="page" aria-label="Page 5">5</button>
<button type="button" data-el="page" hidden></button>
<span data-el="gap" aria-hidden="true">…</span>
<button type="button" data-el="page" aria-label="Page 400">400</button>
</div>
<div data-el="go"><label data-el="label" for="to-page">Go to page</label><input data-el="input" id="to-page" type="number" inputmode="numeric" min="1" max="400"><button type="button" data-el="take">Go</button></div>
<label data-el="rows">Rows <select data-el="size"><option>20</option><option>50</option><option>100</option></select></label>
<output data-el="output">21 to 40 of 7,990</output>
</nav>
```

## Get the most out of it

### Words

- The steps say what comes: "Page before", "Page after"
- The output says which rows one sees and of how many: "121 to 140 of 7,990"; with no known end only which: "121 to 140"

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- With no known end a person sees the way back and one step on, and no more
- A number with more digits than a place has room for makes its place wider: the row gets longer, and the steps do not move
- Numbers have no sign for the thousands
- With no script the buttons are empty and do nothing
- What a wrong number in the field is, the browser says, in its own words and its own style
- No person has tested it with a screen reader

### A last page that is a guess

**Not so.** The server does not know how many there are, and the app writes 99: a person who goes to the last page finds nothing. And each number is heard with no word.

pagination.bad-guess.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/pagination.css">
<style>
[data-part="pagination"] { gap: 8px; }
[data-part="pagination"] button { min-width: 44px; min-height: 44px; }
[data-el="gap"] { width: 44px; text-align: center; }
[aria-current="page"] { font-weight: 700; text-decoration: underline; }
</style>

<h1>Letters</h1>
<nav data-part="pagination" data-el="pagination" data-at="1" data-count="99" aria-label="Pages">
<button type="button" data-el="step" data-step="-1" aria-label="Page before">‹</button>
<button type="button" data-el="step" data-step="1" aria-label="Page after">›</button>
<div data-el="pages">
<button type="button" data-el="page"></button>
<span data-el="gap" aria-hidden="true">…</span>
<button type="button" data-el="page"></button>
<button type="button" data-el="page"></button>
<button type="button" data-el="page"></button>
<button type="button" data-el="page"></button>
<button type="button" data-el="page"></button>
<span data-el="gap" aria-hidden="true">…</span>
<button type="button" data-el="page"></button>
</div>
<div data-el="go"><label data-el="label" for="to-page">Go to page</label> <input data-el="input" id="to-page" type="number" inputmode="numeric"> <button type="button" data-el="take">Go</button></div>
<label data-el="rows">Rows <select data-el="size"><option>20</option><option>50</option><option>100</option></select></label>
<output data-el="output">1 to 20 of about 2,000</output>
</nav>

<script type="module">
import './lib/pagination.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Huge table](../parts/huge-table.md), [Pager](../parts/pager.md), [Table](../parts/table.md), [Work table](../parts/work-table.md), [Select](../parts/select.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: each button, the field and the select |
| `Enter, Space` | native: a number or a step |
| `Enter` | in the field: goes to that page, and sends no form |

- A screen reader finds it as a region with a name, and hears which page is the current one
- Each number has its word: "Page 7"
- The pages that are left out are not read
- The output is said when the app writes it, so a person hears that other rows are there
- A step at an end keeps the focus and is heard as off

## What it is made of

### Elements

- **pagination**: a native nav with a name (`aria-label`). It is the component: `data-at`, from 1, and `data-count`, how many pages there are. With no `data-count` nobody knows how many
- **step**: a native button with `data-step="-1"` or "1" and a name, 2, side by side before the numbers
- **pages**: optional: the row of the numbers. `data-text="Page {at}"` is the name of each
- **page**: a native button in it, 7, with no words: the library writes the number. Another odd number from 5 on works too
- **gap**: a span in it with `aria-hidden="true"`, 2: after the first page and before the last one. It stands for the pages that are left out
- **go**: optional: a group for a page that is far, with a label, the input and the take button
- **label**: in the go group: a native label of the input
- **input**: in the go group: a native input[type=number]
- **take**: in the go group: a native button. A phone has no Enter for numbers
- **rows**: optional: a label with words and the size
- **size**: in the rows: a native select. Each value is a number of rows on a page
- **output**: optional: a native output with the place in words, as "121 to 140 of 7,990". The app writes it, or `data-text="{at} of {count}"` on the component

#### Layout

`pagination.css`: one line, and more lines where there is no room; the numbers never break

#### Order

- **step, page**: left to right: back is left of on

#### The rule

the first page, the last one and the current one are in the row, and with seven places also the ones beside it; with no known end the ones before it and none after; a gap never stands for one page alone. The focus goes with its number to another button, and a step at an end keeps it. The field takes a number from 1 to the last page; for another one the browser says what is wrong. It is there when pages are left out and their number is known. With other rows on a page the row that was first stays in view: the app writes `data-count` in its listener, or later

### States

- **rest**: as it is
- **hover**: `page:hover`, `step:hover`, `take:hover`
- **focus**: `:focus-visible`
- **pressed**: `page:active`, `step:active`, `take:active`
- **current**: `page[aria-current="page"]`
- **at an end**: `step[aria-disabled="true"]`
- **seven places**: numbers and gaps, always seven together when there are more than seven pages and their number is known
- **five places**: the same with five, where seven have no room in the line of the steps
- **one page**: `[data-one]`: also with none. No steps, no numbers, no field; the rows and the output stay
- **no known end**: no `data-count`: a gap at the end, no last number, no field
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {at}, or {at, size} when a person changed the rows, before the change. `preventDefault()` leaves the state to the app

### Rules

#### The library never

- makes a node
- loads the rows, or says how many there are
- changes the address
- uses `disabled` for an end: the focus would be lost

#### The library writes

- `data-at`
- the number, the name, hidden and `aria-current` on a page
- hidden on a gap and on the go group
- `aria-disabled` on a step
- min and max on the input
- `data-one` on the component, and `tabindex="-1"` when it takes the focus because one page is left and there is no select
- the text of the output, only when the component has `data-text`: empty when that asks for {count} and nobody knows it

#### When your app draws the state (data-controlled)

the app writes all of these. The library says which page a person wants, and writes nothing

#### A theme draws

- a sign on each step, which turns from right to left
- the current page, in more than its colour
- places of one width, as long as the digits have room in it
- a hit area of 44 by 44 px or more, 24 or more when dense
- a focus mark with 3:1 against the ground
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`082cd343`](https://github.com/apcanario/toolkit/commit/082cd343), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Pages of a list" of docs/plans/ar-17/README.md, and `aria-current="page"` of WAI-ARIA 1.2. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
