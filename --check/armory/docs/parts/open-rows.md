[Lists and data](../components.md#lists-and-data)

# Open rows

(In progress)

Rows of a table that show more below them: an arrow before the name opens the row, and one stays in the table.

It works, but not each theme draws it yet.

## The component

### Orders of a morning

**Good.** The columns answer who and when, and what is in an order is one press away.

open-rows.orders.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/table.css">
<link rel="stylesheet" href="./lib/waiting.css">
<link rel="stylesheet" href="./lib/work-table.css">
<link rel="stylesheet" href="./lib/open-rows.css">
<style>th, td { padding: 8px 12px; background: Canvas; } [data-tick] { padding: 0; } [data-tick] button { width: 44px; height: 44px; } [data-tick] button::before { content: "+"; } [data-tick] button[aria-expanded="true"]::before { content: "−"; } [data-more] > td { padding: 0; } [data-inner] { padding: 0 12px 12px 44px; }</style>

<div data-part="open-rows" data-el="open-rows" id="orders">
<div data-part="work-table" data-el="work-table">
<div data-part="table" data-el="table">
<table data-el="grid">
<caption>Orders of today</caption>
<thead><tr><td data-tick><button type="button" aria-label="What is in the order of all"></button></td><th scope="col">Customer</th><th scope="col">Leaves at</th></tr></thead>
<tbody>
<tr><td data-tick><button type="button" value="311" aria-expanded="false" aria-label="What is in the order of Harbour café"></button></td><th scope="row">Harbour café</th><td>06:40</td></tr>
<tr data-more><td colspan="3"><div data-inner><div data-body><p>40 loaves of rye and 12 of spelt. The door at the yard is open from six.</p></div></div></td></tr>
<tr><td data-tick><button type="button" value="312" aria-expanded="false" aria-label="What is in the order of Quay kiosk"></button></td><th scope="row">Quay kiosk</th><td>07:10</td></tr>
<tr data-more><td colspan="3"><div data-inner><div data-part="waiting" data-el="waiting"><span data-el="sign" aria-hidden="true" hidden>…</span><p data-el="said" role="status"><span data-el="start" hidden>The order is on its way</span><span data-el="done" hidden>The order is there</span><span data-el="failed" hidden>The order did not come</span></p></div><button type="button" data-again hidden>Load it again</button><div data-body></div></div></td></tr>
</tbody>
</table>
</div>
<div data-el="foot"></div>
</div>
</div>
<script type="module">
import './lib/open-rows.js';
import { mount } from './lib/core.js';

mount(document);
document.getElementById('orders').addEventListener('partchange', e => {
  const { row, open, again, more } = e.detail, body = more?.querySelector('[data-body]');
  if (row !== '312' || !(open || again) || body.textContent) return;
  // your server: what is in this order comes when somebody asks for it
  more.dataset.is = 'work';
  setTimeout(() => { body.textContent = '12 loaves of rye, cut. The kiosk has no key: ring twice.'; more.dataset.is = 'done'; }, 1500);
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Open rows from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py open-rows --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`hang.js`](../try/lib/hang.js)
- [`menu.js`](../try/lib/menu.js)
- [`open-rows.js`](../try/lib/open-rows.js)
- [`said.js`](../try/lib/said.js)
- [`table.js`](../try/lib/table.js)
- [`waiting.js`](../try/lib/waiting.js)
- [`work-table.js`](../try/lib/work-table.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)
- [`open-rows.css`](../try/lib/open-rows.css)
- [`table.css`](../try/lib/table.css)
- [`waiting.css`](../try/lib/waiting.css)
- [`work-table.css`](../try/lib/work-table.css)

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

- Each record has more than its columns hold, and a person compares some of them (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Row that opens": opens more detail under a row and keeps the person in the same table)
- What is below a row comes from a server, when somebody asks for it (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Row that opens": closed, open, loading, disabled, expand all)

### Not when

- A person looks at one record at a time, and works in it
  
  **Then: [Side panel](../parts/side-panel.md)**. The rows stay where they are, and there is room for a form.
- What opens has its own rows with the same columns
  
  **Then: [Table in levels](../parts/table-in-levels.md)**. Its rows stand under each other, as deep as there are levels.
- There are no columns
  
  **Then: [Disclosure](../parts/disclosure.md)**. One line of words and a text need no table.
- Each person needs what is below the row
  
  **Then: [Work table](../parts/work-table.md)**. What is folded is not read: give it a column.
- The words of one column are only long
  
  **Then: [Work table](../parts/work-table.md)**. It has one button that shows all long words whole.

**Other components send you here when**

- What opens is a text or a list, and has not the same columns (Rather than [Table in levels](table-in-levels.md): what is below a row there is as wide as the box)

## How to use it

### Your app gives

- A name for each arrow that says which row it opens
- A row right after it with what there is to see, as wide as all columns
- What is below a row, when it comes late: say that it is on its way, that it is there, or that it did not come
- The other half of a sort or a filter that you do yourself: take both rows

**The markup alone, with no script**

open-rows.html:

```html
<div data-part="open-rows" data-el="open-rows">
<div data-part="work-table" data-el="work-table">
<div data-part="table" data-el="table">
<table data-el="grid">
<caption>Orders of today</caption>
<thead><tr><td data-tick><button type="button" aria-label="What is in all orders"></button></td><th scope="col"><button type="button">Customer</button></th><th scope="col" aria-sort="ascending"><button type="button">Leaves at</button></th><th scope="col" data-number><button type="button">Price</button></th></tr></thead>
<tbody>
<tr><td data-tick><button type="button" value="311" aria-expanded="true" aria-label="What is in the order of Harbour café"></button></td><th scope="row">Harbour café</th><td>06:40</td><td data-number data-value="84.00">84.00</td></tr>
<tr data-more><td colspan="4"><div data-inner><div data-body><p>40 loaves of rye and 12 of spelt. The door at the yard is open from six.</p></div></div></td></tr>
<tr><td data-tick><button type="button" value="312" aria-expanded="false" aria-label="What is in the order of Quay kiosk"></button></td><th scope="row">Quay kiosk</th><td>07:10</td><td data-number data-value="31.50">31.50</td></tr>
<tr data-more><td colspan="4"><div data-inner><div data-body><p>12 loaves of rye, cut. The kiosk has no key: ring twice.</p></div></div></td></tr>
<tr><td data-tick><button type="button" value="313" aria-expanded="false" aria-label="What is in the order of West Clinic"></button></td><th scope="row">West Clinic</th><td>07:30</td><td data-number data-value="58.20">58.20</td></tr>
<tr data-more><td colspan="4"><div data-inner><div data-body><p>20 rolls, and no nuts in any of them.</p></div></div></td></tr>
</tbody>
</table>
</div>
<div data-el="foot"></div>
</div>
</div>
```

## Get the most out of it

### Words

- The arrow says the thing and its row: "What is in the order of Quay kiosk", and not "Open"
- Below the row stands what the columns do not say
- No heading that says the name of the row again

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- What is below all rows is in the page, open or not: with hundreds of rows bring it when it is asked for
- A row that opens at the lower edge of the box shows below it, and the box does not scroll by itself
- One level: no table that opens in one that is open
- With no script all rows are open
- No person has tested it with a screen reader

### A price that is folded away

**Not so.** Each person needs it, so each row has to be opened.

open-rows.bad-price.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/table.css">
<link rel="stylesheet" href="./lib/waiting.css">
<link rel="stylesheet" href="./lib/work-table.css">
<link rel="stylesheet" href="./lib/open-rows.css">
<style>th, td { padding: 8px 12px; background: Canvas; } [data-tick] { padding: 0; } [data-tick] button { width: 44px; height: 44px; } [data-tick] button::before { content: "+"; } [data-tick] button[aria-expanded="true"]::before { content: "−"; } [data-more] > td { padding: 0; } [data-inner] { padding: 0 12px 12px 44px; }</style>

<div data-part="open-rows" data-el="open-rows" id="orders">
<div data-part="work-table" data-el="work-table">
<div data-part="table" data-el="table">
<table data-el="grid">
<caption>Bread</caption>
<thead><tr><td data-tick><button type="button" aria-label="The price of all"></button></td><th scope="col">Bread</th></tr></thead>
<tbody>
<tr><td data-tick><button type="button" value="1" aria-expanded="false" aria-label="The price of Rye"></button></td><th scope="row">Rye</th></tr>
<tr data-more><td colspan="2"><div data-inner><div data-body><p>5.40</p></div></div></td></tr>
<tr><td data-tick><button type="button" value="2" aria-expanded="false" aria-label="The price of Spelt"></button></td><th scope="row">Spelt</th></tr>
<tr data-more><td colspan="2"><div data-inner><div data-body><p>6.20</p></div></div></td></tr>
</tbody>
</table>
</div>
<div data-el="foot"></div>
</div>
</div>
<script type="module">
import './lib/open-rows.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Work table](../parts/work-table.md), [Pick rows](../parts/pick-rows.md), [Disclosure](../parts/disclosure.md), [Side panel](../parts/side-panel.md), [Tree](../parts/tree.md), [Table in levels](../parts/table-in-levels.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | the one in the head, then one stop for all arrows of the rows. From there to the tick and the button of the same row, and then into what is below it |
| `Enter, Space` | native: opens the row, or closes it. The focus stays at the arrow |
| `ArrowDown, ArrowUp` | on an arrow: the arrow of the next row, of the one before |
| `PageDown, PageUp` | on an arrow: ten rows on, ten rows back |
| `Home, End` | on an arrow: the first row, the last one |

- A screen reader hears the name of the row at the arrow and if it is open, and comes to what is below it next
- The keyboard stops one time at all arrows, and goes from row to row from there
- A row that closes round the focus gives it to its arrow
- What is below a row is as wide as the window on a phone: only the columns go to the side

## What it is made of

### Elements

- **open-rows**: any element; it is the component, round one `work-table`. With ticks it stands round `pick-rows`
- **work-table**: the component `work-table`, with all of its contract
- **table**: in work-table: the component `table`
- **grid**: the native table
- **foot**: in work-table: its line

#### Inside

- **`[data-tick]`**: on the first cell of each row and of the head, a td, as in `pick-rows`: it holds the arrow, and the tick after it when the rows have both. That cell and the name stay when the columns go to the side
- **tbody `[data-tick]` button**: a native button: the arrow. value: which row; its name says which row it opens. disabled: this one has nothing more. `aria-expanded="true"` in the markup: it is open from the start
- **thead `[data-tick]` button**: optional: a native button that opens all rows of the page, or closes them when all are open
- **`tr[data-more]`**: a row of its own right after the row of the arrow, with one td over all columns. Not hidden in the markup
- **`[data-inner]`**: in that td: one element that holds all of it
- **`[data-body]`**: in the inner one: what there is to see. Anything can stand in it, but no second table of this kind
- **`[data-more]` `[data-part="waiting"]`**: optional, in the inner one: the component `waiting`, when what there is to see comes late
- **`[data-again]`**: optional, in the inner one: a native button with hidden in the markup: it shows after a bad end

#### Takes

- **`data-is`**: optional, on `tr[data-more]`; the app writes it: "work", then "done" or "failed". While it is on its way, and after a bad end, `[data-body]` is hidden

#### Layout

`open-rows.css`, and `work-table.css`, `table.css`, `waiting.css` and `hang.css` with it. What is below a row is as wide as the box and not as the table

#### The rule

what is below a row is a row of the same table, right after its row: a screen reader comes to it next, and a sort takes both along. As many can be open as a person wants. A row that the app hides takes what is below it along. A row that closes round the focus gives it to its arrow; a row that goes gives it to the arrow in its place. The pattern of the W3C gives each button a stop of its own; with 500 rows that is 500, so the arrows are one group here

### States

- **rest**: as it is
- **hover**: an arrow, a head, again: `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **open**: the arrow: `[aria-expanded="true"]`
- **all open**: the arrow in the head: `[aria-expanded="true"]`
- **on its way**: `[data-more]``[data-is="work"]`
- **failed**: `[data-more]``[data-is="failed"]`
- **disabled**: the arrow: `:disabled`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {row, open, turn, more}, before one opens or closes: row is the value of the arrow, turn the arrow and more the row below it. Bring here what is below it, and write `data-is` on more; when you draw the rows again here, on the new row. {all: true, open, rows}: the same for many at once, with the values of those that change. {row, again: true, turn, more}: a person wants it loaded once more. `preventDefault()` leaves the rows as they are. The events of the table and of the menu come up too: look at e.target

#### Calls

- **openRow(el, row, on)**: opens one row in code, or closes it with false: row is the value of its arrow. No event comes. An app that writes `aria-expanded` itself calls `sync(el)` after it

```js
import { openRow } from './lib/open-rows.js';
```

### Rules

#### The library never

- makes a node or writes a word
- loads what is below a row
- closes one row when another opens
- opens a row for a press on its words: they are there to be read and copied

#### The library writes

- `aria-expanded` and `aria-controls` on the arrows, and an id on the row below, where one is missing
- hidden on `tr[data-more]`, `[data-body]` and `[data-again]`
- `aria-expanded` and disabled on the arrow in the head
- tabindex on the arrows
- `data-is` on waiting

#### When your app draws the state (data-controlled)

the app writes `aria-expanded`, `aria-controls`, hidden, tabindex and `data-is`. The library moves the focus and says what a person wants to open

#### A theme draws

- the arrow, another one when the row is open, in a place of 44 by 44 px or more, 24 or more when dense
- an arrow that is off
- what is below a row: the ground of the table, a padding, and a sign to which row it belongs
- no line between a row and what is below it, or the two are two things
- a place for the wait and for the button that loads again
- what `work-table` and `waiting` ask for

### Status

- **State**: (In progress)
- **Since**: [`62b3b3ac`](https://github.com/apcanario/toolkit/commit/62b3b3ac), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Row that opens" of docs/plans/ar-17/README.md, and the pattern disclosure of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
