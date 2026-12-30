[Lists and data](../components.md#lists-and-data)

# Own columns

(In progress)

The columns of a table as one person wants them: wider or narrower, in another order, and some of them away.

It works, but not each theme draws it yet.

## The component

### Kept for the next visit

**Good.** The columns are there again when the page is loaded once more.

own-columns.kept.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/table.css">
<link rel="stylesheet" href="./lib/waiting.css">
<link rel="stylesheet" href="./lib/work-table.css">
<link rel="stylesheet" href="./lib/own-columns.css">
<style>th, td { height: 44px; padding: 0 12px; background: Canvas; } [data-bar] { border-inline-end: 1px solid; } [data-line] button { width: 44px; height: 44px; } [value="narrower"]::before { content: "−"; } [value="wider"]::before { content: "+"; } [value="earlier"]::before { content: "↑"; } [value="later"]::before { content: "↓"; }</style>

<div data-part="own-columns" data-el="own-columns" id="invoices">
<div data-el="top"><button type="button" data-el="open" popovertarget="own-columns-box">Columns</button></div>
<div data-part="work-table" data-el="work-table">
<div data-part="table" data-el="table">
<table data-el="grid">
<caption>Invoices of this year</caption>
<thead><tr><th scope="col" data-column="customer" data-stays><button type="button">Customer</button><span data-bar aria-hidden="true"></span></th><th scope="col" data-column="what">For what<span data-bar aria-hidden="true"></span></th><th scope="col" data-column="day" aria-sort="descending"><button type="button">Day</button><span data-bar aria-hidden="true"></span></th><th scope="col" data-column="price" data-number><button type="button">Price</button><span data-bar aria-hidden="true"></span></th></tr></thead>
<tbody>
<tr><th scope="row" data-column="customer">Mill Bakery</th><td data-column="what">Trays</td><td data-column="day" data-value="20260304">4 Mar</td><td data-column="price" data-number data-value="240.00">240.00</td></tr>
<tr><th scope="row" data-column="customer">Harbour School</th><td data-column="what">Chairs</td><td data-column="day" data-value="20260228">28 Feb</td><td data-column="price" data-number data-value="75.50">75.50</td></tr>
<tr><th scope="row" data-column="customer">North Garage</th><td data-column="what">Paint</td><td data-column="day" data-value="20260221">21 Feb</td><td data-column="price" data-number data-value="118.00">118.00</td></tr>
<tr><th scope="row" data-column="customer">Old Mill Press</th><td data-column="what">Paper</td><td data-column="day" data-value="20260209">9 Feb</td><td data-column="price" data-number data-value="310.00">310.00</td></tr>
</tbody>
</table>
</div>
<div data-el="foot"></div>
</div>
<div data-part="popover" data-el="box" id="own-columns-box" data-from="end" popover>
<h3 data-el="heading">Columns</h3>
<ul data-el="list">
<li data-line="customer"><label><input type="checkbox" checked autocomplete="off">Customer</label><button type="button" value="narrower" aria-label="Customer: narrower"></button><button type="button" value="wider" aria-label="Customer: wider"></button><button type="button" value="earlier" aria-label="Customer: earlier"></button><button type="button" value="later" aria-label="Customer: later"></button></li>
<li data-line="what"><label><input type="checkbox" checked autocomplete="off">For what</label><button type="button" value="narrower" aria-label="For what: narrower"></button><button type="button" value="wider" aria-label="For what: wider"></button><button type="button" value="earlier" aria-label="For what: earlier"></button><button type="button" value="later" aria-label="For what: later"></button></li>
<li data-line="day"><label><input type="checkbox" checked autocomplete="off">Day</label><button type="button" value="narrower" aria-label="Day: narrower"></button><button type="button" value="wider" aria-label="Day: wider"></button><button type="button" value="earlier" aria-label="Day: earlier"></button><button type="button" value="later" aria-label="Day: later"></button></li>
<li data-line="price"><label><input type="checkbox" checked autocomplete="off">Price</label><button type="button" value="narrower" aria-label="Price: narrower"></button><button type="button" value="wider" aria-label="Price: wider"></button><button type="button" value="earlier" aria-label="Price: earlier"></button><button type="button" value="later" aria-label="Price: later"></button></li>
</ul>
<p data-el="said" role="status" data-moved="{name} is column {at} of {of}" data-sized="{name} is {wide} px wide"></p>
<button type="button" data-el="reset">As it was</button>
</div>
</div>
<script type="module">
import { setColumns } from './lib/own-columns.js';
import { mount } from './lib/core.js';

mount(document);
const table = document.getElementById('invoices'), KEY = 'columns of the invoices';
// a page with no storage begins as the markup is
let kept = null;
try { kept = JSON.parse(localStorage.getItem(KEY)); } catch { /* nothing is kept */ }
if (Array.isArray(kept)) setColumns(table, kept);
table.addEventListener('partchange', e => {
  if (e.target !== table) return;
  try { localStorage.setItem(KEY, JSON.stringify(e.detail.columns)); } catch { /* nothing is kept */ }
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Own columns from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py own-columns --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`hang.js`](../try/lib/hang.js)
- [`menu.js`](../try/lib/menu.js)
- [`own-columns.js`](../try/lib/own-columns.js)
- [`popover.js`](../try/lib/popover.js)
- [`said.js`](../try/lib/said.js)
- [`table.js`](../try/lib/table.js)
- [`waiting.js`](../try/lib/waiting.js)
- [`work-table.js`](../try/lib/work-table.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)
- [`own-columns.css`](../try/lib/own-columns.css)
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

- A table has more columns than one person needs, and each person needs others (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Columns: width, order, away": lets a person make the table fit the task: width, order, groups and which columns are visible)
- People come back to the same table each day and want it as they left it (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Columns: width, order, away": save the widths for the next visit)

### Not when

- All people do the same work in it
  
  **Then: [Work table](../parts/work-table.md)**. Choose the right columns yourself, and nobody has to.
- A person wants to see fewer rows
  
  **Then: [Table bar](../parts/table-bar.md)**. A search and filters take rows away, and not columns.
- Only the words of one column are cut
  
  **Then: [Work table](../parts/work-table.md)**. It has one button that shows all long words whole.
- There are three or four columns
  
  **Then: [Table](../parts/table.md)**. All of them fit, and the box would be larger than the table.

**Other components send you here when**

- It is about the columns of the table on this page (Rather than [Two lists](two-lists.md): there the table changes at once, and one sees what one did)
- It is the order of the columns of a table (Rather than [Move by hand](move-by-hand.md): it moves the cells with their head, and does the widths too)

## How to use it

### Your app gives

- The name of its column on each head and on each cell
- One line in the box for each column, with a name for each button that says the column
- A place where the columns are kept for this person, and they put back at the next visit
- The same columns in a file that one takes out of the table, if there is one

**The markup alone, with no script**

own-columns.html:

```html
<div data-part="own-columns" data-el="own-columns">
<div data-el="top"><button type="button" data-el="open" popovertarget="own-columns-box">Columns</button></div>
<div data-part="work-table" data-el="work-table">
<div data-part="table" data-el="table">
<table data-el="grid">
<caption>Invoices of this year</caption>
<thead><tr><th scope="col" data-column="customer" data-stays><button type="button">Customer</button><span data-bar aria-hidden="true"></span></th><th scope="col" data-column="what">For what<span data-bar aria-hidden="true"></span></th><th scope="col" data-column="day" aria-sort="descending"><button type="button">Day</button><span data-bar aria-hidden="true"></span></th><th scope="col" data-column="price" data-number><button type="button">Price</button><span data-bar aria-hidden="true"></span></th></tr></thead>
<tbody>
<tr><th scope="row" data-column="customer">Mill Bakery</th><td data-column="what">Trays</td><td data-column="day" data-value="20260304">4 Mar</td><td data-column="price" data-number data-value="240.00">240.00</td></tr>
<tr><th scope="row" data-column="customer">Harbour School</th><td data-column="what">Chairs</td><td data-column="day" data-value="20260228">28 Feb</td><td data-column="price" data-number data-value="75.50">75.50</td></tr>
<tr><th scope="row" data-column="customer">North Garage</th><td data-column="what">Paint</td><td data-column="day" data-value="20260221">21 Feb</td><td data-column="price" data-number data-value="118.00">118.00</td></tr>
<tr><th scope="row" data-column="customer">Old Mill Press</th><td data-column="what">Paper</td><td data-column="day" data-value="20260209">9 Feb</td><td data-column="price" data-number data-value="310.00">310.00</td></tr>
</tbody>
</table>
</div>
<div data-el="foot"></div>
</div>
<div data-part="popover" data-el="box" id="own-columns-box" data-from="end" popover>
<h3 data-el="heading">Columns</h3>
<ul data-el="list">
<li data-line="customer"><label><input type="checkbox" checked autocomplete="off">Customer</label><button type="button" value="narrower" aria-label="Customer: narrower"></button><button type="button" value="wider" aria-label="Customer: wider"></button><button type="button" value="earlier" aria-label="Customer: earlier"></button><button type="button" value="later" aria-label="Customer: later"></button></li>
<li data-line="what"><label><input type="checkbox" checked autocomplete="off">For what</label><button type="button" value="narrower" aria-label="For what: narrower"></button><button type="button" value="wider" aria-label="For what: wider"></button><button type="button" value="earlier" aria-label="For what: earlier"></button><button type="button" value="later" aria-label="For what: later"></button></li>
<li data-line="day"><label><input type="checkbox" checked autocomplete="off">Day</label><button type="button" value="narrower" aria-label="Day: narrower"></button><button type="button" value="wider" aria-label="Day: wider"></button><button type="button" value="earlier" aria-label="Day: earlier"></button><button type="button" value="later" aria-label="Day: later"></button></li>
<li data-line="price"><label><input type="checkbox" checked autocomplete="off">Price</label><button type="button" value="narrower" aria-label="Price: narrower"></button><button type="button" value="wider" aria-label="Price: wider"></button><button type="button" value="earlier" aria-label="Price: earlier"></button><button type="button" value="later" aria-label="Price: later"></button></li>
</ul>
<p data-el="said" role="status" data-moved="{name} is column {at} of {of}" data-sized="{name} is {wide} px wide"></p>
<button type="button" data-el="reset">As it was</button>
</div>
</div>
```

## Get the most out of it

### Words

- The button says "Columns", and not "Settings"
- A line has the same word as the head
- The way back says "As it was"

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- One row of heads, and no cell over two columns
- A column is moved in the box, and not by a drag of its head
- It does not say that a filter or a sort belongs to a column that is away
- With no script all columns are there, and the box does nothing
- No person has tested it with a screen reader

### The names can go away

**Not so.** No head says that it stays, so a person can take the names away and does not know any more whose price it is.

own-columns.bad-names.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/table.css">
<link rel="stylesheet" href="./lib/waiting.css">
<link rel="stylesheet" href="./lib/work-table.css">
<link rel="stylesheet" href="./lib/own-columns.css">
<style>th, td { height: 44px; padding: 0 12px; background: Canvas; } [data-bar] { border-inline-end: 1px solid; } [data-line] button { width: 44px; height: 44px; } [value="narrower"]::before { content: "−"; } [value="wider"]::before { content: "+"; } [value="earlier"]::before { content: "↑"; } [value="later"]::before { content: "↓"; }</style>

<div data-part="own-columns" data-el="own-columns">
<div data-el="top"><button type="button" data-el="open" popovertarget="own-columns-box">Columns</button></div>
<div data-part="work-table" data-el="work-table">
<div data-part="table" data-el="table">
<table data-el="grid">
<caption>Invoices of this year</caption>
<thead><tr><th scope="col" data-column="customer"><button type="button">Customer</button><span data-bar aria-hidden="true"></span></th><th scope="col" data-column="what">For what<span data-bar aria-hidden="true"></span></th><th scope="col" data-column="day" aria-sort="descending"><button type="button">Day</button><span data-bar aria-hidden="true"></span></th><th scope="col" data-column="price" data-number><button type="button">Price</button><span data-bar aria-hidden="true"></span></th></tr></thead>
<tbody>
<tr><th scope="row" data-column="customer">Mill Bakery</th><td data-column="what">Trays</td><td data-column="day" data-value="20260304">4 Mar</td><td data-column="price" data-number data-value="240.00">240.00</td></tr>
<tr><th scope="row" data-column="customer">Harbour School</th><td data-column="what">Chairs</td><td data-column="day" data-value="20260228">28 Feb</td><td data-column="price" data-number data-value="75.50">75.50</td></tr>
<tr><th scope="row" data-column="customer">North Garage</th><td data-column="what">Paint</td><td data-column="day" data-value="20260221">21 Feb</td><td data-column="price" data-number data-value="118.00">118.00</td></tr>
<tr><th scope="row" data-column="customer">Old Mill Press</th><td data-column="what">Paper</td><td data-column="day" data-value="20260209">9 Feb</td><td data-column="price" data-number data-value="310.00">310.00</td></tr>
</tbody>
</table>
</div>
<div data-el="foot"></div>
</div>
<div data-part="popover" data-el="box" id="own-columns-box" data-from="end" popover>
<h3 data-el="heading">Columns</h3>
<ul data-el="list">
<li data-line="customer"><label><input type="checkbox" checked autocomplete="off">Customer</label><button type="button" value="narrower" aria-label="Customer: narrower"></button><button type="button" value="wider" aria-label="Customer: wider"></button><button type="button" value="earlier" aria-label="Customer: earlier"></button><button type="button" value="later" aria-label="Customer: later"></button></li>
<li data-line="what"><label><input type="checkbox" checked autocomplete="off">For what</label><button type="button" value="narrower" aria-label="For what: narrower"></button><button type="button" value="wider" aria-label="For what: wider"></button><button type="button" value="earlier" aria-label="For what: earlier"></button><button type="button" value="later" aria-label="For what: later"></button></li>
<li data-line="day"><label><input type="checkbox" checked autocomplete="off">Day</label><button type="button" value="narrower" aria-label="Day: narrower"></button><button type="button" value="wider" aria-label="Day: wider"></button><button type="button" value="earlier" aria-label="Day: earlier"></button><button type="button" value="later" aria-label="Day: later"></button></li>
<li data-line="price"><label><input type="checkbox" checked autocomplete="off">Price</label><button type="button" value="narrower" aria-label="Price: narrower"></button><button type="button" value="wider" aria-label="Price: wider"></button><button type="button" value="earlier" aria-label="Price: earlier"></button><button type="button" value="later" aria-label="Price: later"></button></li>
</ul>
<p data-el="said" role="status" data-moved="{name} is column {at} of {of}" data-sized="{name} is {wide} px wide"></p>
<button type="button" data-el="reset">As it was</button>
</div>
</div>
<script type="module">
import './lib/own-columns.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Huge table](../parts/huge-table.md), [Work table](../parts/work-table.md), [Cells to edit](../parts/cells-to-edit.md), [Table bar](../parts/table-bar.md), [Popover](../parts/popover.md), [Move by hand](../parts/move-by-hand.md), [Two lists](../parts/two-lists.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | native: opens the box, ticks, presses a button |
| `Tab` | in the box: the tick and the buttons of one line, then reset |
| `ArrowDown, ArrowUp` | in a line: the same tick or button of the next line, of the one before |
| `Home, End` | in a line: the same one of the first line, of the last one |
| `Escape` | closes the box; while one drags, the width of before is back |

- All that a drag does is done by one press and by key too
- A screen reader hears where a column is after a move, and how wide it is
- A line that moves keeps the focus, so one can press again
- A column that is away is away for a screen reader too

## What it is made of

### Elements

- **own-columns**: any element; it is the component, round one `work-table`. Round `pick-rows`, `open-rows` or `cells-to-edit` when the table has one of them
- **top**: optional: what holds the button. The button can stand anywhere in the component, or in a `table-bar` round the table
- **open**: a native button with popovertarget: it opens the box
- **work-table**: the component `work-table`, with all of its contract
- **table**: in work-table: the component `table`
- **grid**: the native table, with one row of heads
- **foot**: in work-table: its line
- **box**: the component `popover`, in this component and beside the table; its place, its Escape and the way back of the focus are of that component
- **heading**: in the box: its name
- **list**: in the box: a list with one line for each column
- **said**: optional, in the box: one line that says where the column is now. It is heard too
- **reset**: optional, in the box: a native button that brings the columns back as the markup had them

#### Inside

- **`th[data-column]`**: a head with the name of its column. The heads with a name stand beside each other, after a tick and before the button of a row
- **`th[data-stays]`**: on the first head, that of the names: it can get another width, and it cannot go away or move
- **tbody `[data-column]`**: each cell has the name of its column too, so that rows that come later find their place
- **`[data-bar]`**: optional, the last thing in a head: a span with `aria-hidden="true"` that one drags. It is for a mouse and a finger alone: what it does the box does by key
- **`[data-line]`**: in list: one li for each column, with its name
- **`[data-line]` `input[type="checkbox"]`**: in a label with the name of the column: is it there?
- **`[data-line]` `button[value]`**: native buttons with a name that says the column: narrower, wider, earlier, later

#### Takes

- **`data-wide`**: on a head, optional: the width in px that it has from the start
- **`data-moved`**: on said: the words after a move, with {name}, {at} and {of}
- **`data-sized`**: on said: the words after another width, with {name} and {wide}

#### Layout

`own-columns.css`, and `work-table.css`, `table.css` and `hang.css` with it. A column has the width of its head, and one column with no width of its own takes the room that is left

#### The rule

the heads are the truth: their order, hidden and `data-wide`, and the cells follow. A press moves a column by one place, or by 24 px. No column is narrower than its head, for a head is never cut; a number is never cut either, for a cut number is another one. Words are cut with three dots, and the button for whole words of `work-table` shows them. The name takes a second line, and at most half of the box. A line that moves keeps the focus. Two presses on a bar take the width away again

### States

- **rest**: as it is
- **hover**: open, reset, a tick, a button of a line, a bar: `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`; a bar while one drags it
- **box open**: open: `[aria-expanded="true"]`
- **away**: the head and its cells: `[hidden]`; its tick is empty
- **at an end**: a button of a line: `[aria-disabled="true"]`: it can go no further, or the column is away
- **stays**: the tick: `:disabled`
- **another width**: the head: `[data-wide]`; its cells: `[data-cut]`
- **dragging**: `[data-drags]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {column, wide}, {column, hidden}, {column, to} or {reset: true}, before it changes, and each with columns: all of them as they will be, [{column, hidden, wide}] in their order. That list is what to keep for the next visit. wide null: as wide as its words. While one drags nothing comes; it comes one time, at the end. `preventDefault()` leaves the columns as they are. The events of the table come up too: look at e.target

#### Calls

- **setColumns(el, columns)**: puts the columns as they were kept. A column that is not there any more is left out, a new one stands at the end. No event comes
- **`columnsOf(el)`**: how they stand now, the same list

```js
import { columnsOf, setColumns } from './lib/own-columns.js';
```

### Rules

#### The library never

- keeps the columns: that is the listener's
- makes a node or writes a word of its own
- takes the names away
- cuts a head or a number

#### The library writes

- the order of the heads, the cells and the lines
- hidden on heads and cells, `data-wide` and `--wide` on heads, `data-loose` on the one that takes the room that is left, `data-cut` on cells
- checked and disabled on the ticks, `aria-disabled` and tabindex on what is in the lines
- colspan on the td below a row of `open-rows`
- the text of said

#### When your app draws the state (data-controlled)

the app draws the columns and the lines. The library sends `partchange`, and moves the focus

#### A theme draws

- a tick and four signs in a line, each 44 by 44 px, 24 or more when dense, one under the other
- a sign that can go no further
- a bar at the end of a head: quiet, clear under the mouse, and loud while one holds it
- a place for said, so that nothing moves
- what `work-table` and `popover` ask for

### Status

- **State**: (In progress)
- **Since**: [`51b916c6`](https://github.com/apcanario/toolkit/commit/51b916c6), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Columns: width, order, away" of docs/plans/ar-17/README.md, the pattern window splitter of WAI-ARIA for what a width is, and 2.5.7 of WCAG 2.2: what a drag does, one press does too. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
