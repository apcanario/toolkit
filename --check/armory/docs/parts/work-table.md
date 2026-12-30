[Lists and data](../components.md#lists-and-data)

# Work table

(In progress)

Many records in rows and columns to work with: they load, they sort, and each row has its actions.

It works, but not each theme draws it yet.

## The component

### Invoices from a server

**Good.** The wait, a bad end and an empty list each have their words, and the menu knows its row.

work-table.invoices.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/table.css">
<link rel="stylesheet" href="./lib/waiting.css">
<link rel="stylesheet" href="./lib/work-table.css">
<style>th, td { padding: 8px 12px; background: Canvas; }</style>

<div data-part="work-table" data-el="work-table" data-is="work">
<div data-part="table" data-el="table" style="max-height: 260px">
<table data-el="grid">
<caption>Invoices</caption>
<thead><tr><th scope="col"><button type="button">Customer</button></th><th scope="col">For what</th><th scope="col" data-number><button type="button">Price</button></th><td data-act></td></tr></thead>
<tbody></tbody>
</table>
</div>
<div data-part="nothing-here" data-el="none" hidden>
<h2 data-el="title">No invoices yet</h2>
<button type="button" data-part="button" data-el="offer">Write the first one</button>
</div>
<div data-el="foot">
<div data-part="waiting" data-el="waiting">
<span data-el="sign" aria-hidden="true" hidden>…</span>
<p data-el="said" role="status"><span data-el="start" hidden>The invoices are on their way</span><span data-el="done" hidden></span><span data-el="failed" hidden>The invoices did not come</span></p>
</div>
<button type="button" data-el="again" hidden>Load again</button>
<button type="button" data-el="whole">Whole words</button>
</div>
<div data-part="menu" data-el="menu" id="row-menu" popover>
<button type="button" data-el="item" value="open">Open</button>
<button type="button" data-el="item" value="remind">Send a reminder</button>
</div>
</div>
<p id="heard" role="status"></p>

<script type="module">
import './lib/work-table.js';
import { mount } from './lib/core.js';

mount(document);
const part = document.querySelector('[data-part="work-table"]'), body = part.querySelector('tbody'), said = part.querySelector('[data-el="done"]');
const cell = (words, name) => { const td = document.createElement('td'); td.textContent = words; if (name) td.toggleAttribute(name, true); return td; };
function row([number, customer, what, price]) {
  const tr = document.createElement('tr'), head = document.createElement('th'), act = document.createElement('button'), last = cell('', 'data-act');
  Object.assign(head, { scope: 'row', textContent: customer });
  Object.assign(act, { type: 'button', value: number, textContent: '…' });
  act.setAttribute('aria-label', `Actions for invoice ${number}`);
  last.append(act);
  tr.append(head, cell(what, 'data-long'), cell(price, 'data-number'), last);
  return tr;
}
// an app asks its server here
const ask = () => new Promise(done => setTimeout(done, 2000, [['1042', 'Mill Bakery', 'Oven mitts, four trays and the long shelf for the shop window', '240'], ['1041', 'Harbour School', 'Chairs', '75'], ['1039', 'North Garage', 'Paint', '1180']]));
async function load() {
  part.dataset.is = 'work';
  try {
    const all = await ask();
    body.replaceChildren(...all.map(row));
    said.textContent = all.length ? `${all.length} invoices are there` : 'No invoices yet';
    part.dataset.is = 'done';
  } catch { part.dataset.is = 'failed'; }
}
part.querySelector('[data-el="again"]').addEventListener('click', load);
load();
part.addEventListener('partchange', ({ target, detail }) => { if (target === part && detail.row) document.getElementById('heard').textContent = `${detail.item.textContent}: invoice ${detail.row}`; });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Work table from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py work-table --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`hang.js`](../try/lib/hang.js)
- [`menu.js`](../try/lib/menu.js)
- [`said.js`](../try/lib/said.js)
- [`table.js`](../try/lib/table.js)
- [`waiting.js`](../try/lib/waiting.js)
- [`work-table.js`](../try/lib/work-table.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)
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

- Up to 500 records with many facts each, and a person finds one, compares and does something with it (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Data table for work": shows many records so that a person can compare them, sort them and act on them)
- The rows come from a server, and there may be none (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Data table for work": loading, empty)

### Not when

- A person does the same thing with many rows at once
  
  **Then: [Pick rows](../parts/pick-rows.md)**. It is this component with ticks, and one line for all of the ticked rows.
- It is a small table that is only read, and it is there from the start
  
  **Then: [Table](../parts/table.md)**. No menu, no wait: less code for the same picture.
- There is one fact for each thing
  
  **Then: [Row](../parts/row.md)**. A list is read faster, and it fits on a phone.
- There are more than 500 rows
  
  **Then: [Pagination](../parts/pagination.md)**. Take both: 50 rows on a page, and the server sorts.
- A person goes through thousands of rows by eye, with no pages
  
  **Then: [Huge table](../parts/huge-table.md)**. It stands round this table, and draws only the rows that one sees.
- A person writes in the cells
  
  **Then: [Cells to edit](../parts/cells-to-edit.md)**. It stands round this table, and one types in the cells.

**Other components send you here when**

- Nobody changes anything in it (Rather than [Cells to edit](cells-to-edit.md): a screen reader reads a table in its own way, and there are fewer keys to know)
- Many cells of a table are long (Rather than [Cut words](cut-words.md): it has one button that shows all of them, and not one in each cell)
- Many files, and one looks for a name or a date (Rather than [File preview](file-preview.md): rows can be sorted, and a hundred names are read faster than a hundred tiles)
- A person sorts the events, or looks for one kind of them (Rather than [History](history.md): a column can be sorted and searched, a line of time cannot)
- There are up to 500 rows (Rather than [Huge table](huge-table.md): it draws all of them, so the browser finds words in it, and a row can be as high as its words)
- A person compares some facts of each (Rather than [List to select](list-to-select.md): in columns the same fact stands under the same)
- Each row has buttons of its own (Rather than [List to select](list-to-select.md): a screen reader reads a row of this list as one text, and finds no button in it)
- The order follows from the rows: by name, by day, by price (Rather than [Move by hand](move-by-hand.md): a press on a head sorts, and nobody does by hand what a rule can do)
- Each person needs what is below the row (Rather than [Open rows](open-rows.md): what is folded is not read: give it a column)
- The words of one column are only long (Rather than [Open rows](open-rows.md): it has one button that shows all long words whole)
- All people do the same work in it (Rather than [Own columns](own-columns.md): choose the right columns yourself, and nobody has to)
- Only the words of one column are cut (Rather than [Own columns](own-columns.md): it has one button that shows all long words whole)
- Each action is for one row (Rather than [Pick rows](pick-rows.md): the menu of a row has it, with no tick first)
- There are hundreds of pieces of work, to sort and to search (Rather than [Plan](plan.md): a plan has no search, and each piece of work takes a row)
- No row is in another one (Rather than [Table in levels](table-in-levels.md): it sorts, and it has ticks and a menu for each row)
- A person compares rows of two branches with each other (Rather than [Table in levels](table-in-levels.md): one flat list with a column for the branch can be sorted)
- It is a table for work (Rather than [Grey forms](grey-forms.md): it has its own words for a wait, and its head can be read meanwhile)

## How to use it

### Your app gives

- All that `table` asks for: a caption, heads, a name for each row
- A height for the box, or the head goes away with the page
- That the rows are on their way, there, or did not come
- The words for each of these, and for nothing here
- A name for the button of each row that says the row: "Actions for invoice 1042"
- What a choice in the menu does, and a question before it takes something away for good. Close the question first, and then take the row away: so the focus is at the row in its place
- When the server sorts: the rows in the new order

**The markup alone, with no script**

work-table.html:

```html
<div data-part="work-table" data-el="work-table" data-fixed="2">
<div data-part="table" data-el="table">
<table data-el="grid">
<caption>Invoices of this year</caption>
<thead><tr><th scope="col"><button type="button">Customer</button></th><th scope="col"><button type="button">Number</button></th><th scope="col">For what</th><th scope="col" aria-sort="descending"><button type="button">Day</button></th><th scope="col" data-number><button type="button">Price</button></th><td data-act></td></tr></thead>
<tbody>
<tr><th scope="row">Mill Bakery</th><td>1042</td><td data-long>Oven mitts, four trays and the long shelf for the shop window</td><td data-value="20260304">4 Mar</td><td data-number data-value="240.00">240.00</td><td data-act><button type="button" value="1042" aria-label="Actions for invoice 1042"></button></td></tr>
<tr><th scope="row">Harbour School</th><td>1041</td><td data-long>Chairs</td><td data-value="20260228">28 Feb</td><td data-number data-value="75.50">75.50</td><td data-act><button type="button" value="1041" aria-label="Actions for invoice 1041"></button></td></tr>
<tr><th scope="row">North Garage</th><td>1039</td><td data-long>Paint for the doors and the gate, in two colours</td><td data-value="20260221">21 Feb</td><td data-number data-value="1180.00">1,180.00</td><td data-act><button type="button" value="1039" aria-label="Actions for invoice 1039"></button></td></tr>
<tr><th scope="row">Old Mill Press</th><td>1036</td><td data-long>Paper</td><td data-value="20260209">9 Feb</td><td data-number data-value="310.00">310.00</td><td data-act><button type="button" value="1036" aria-label="Actions for invoice 1036"></button></td></tr>
<tr><th scope="row">West Clinic</th><td>1034</td><td data-long>Lamps for the hall</td><td data-value="20260202">2 Feb</td><td data-number data-value="96.20">96.20</td><td data-act><button type="button" value="1034" aria-label="Actions for invoice 1034"></button></td></tr>
</tbody>
</table>
</div>
<div data-part="nothing-here" data-el="none" hidden>
<h3 data-el="title">No invoices this year</h3>
<p data-el="text">The first one comes with the first order.</p>
<button type="button" data-part="button" data-el="offer">Write an invoice</button>
</div>
<div data-el="foot">
<div data-part="waiting" data-el="waiting">
<span data-el="sign" aria-hidden="true" hidden></span>
<p data-el="said" role="status"><span data-el="start" hidden>The invoices are on their way</span><span data-el="done" hidden>5 invoices are there</span><span data-el="failed" hidden>The invoices did not come</span></p>
</div>
<button type="button" data-el="again" hidden>Load again</button>
<button type="button" data-el="whole" aria-pressed="false">Whole words</button>
</div>
<div data-part="menu" data-el="menu" id="row-actions" popover>
<button type="button" data-el="item" value="open">Open</button>
<button type="button" data-el="item" value="remind">Send a reminder</button>
<hr data-el="line">
<button type="button" data-el="item" value="void">Make it void</button>
</div>
</div>
```

## Get the most out of it

### Words

- The caption says what the rows are: "Invoices of 2026"
- "Load again" and not "Retry"
- The end of a wait says how many: "12 invoices are there"
- Two or three words for an action, a verb first: "Send a reminder"

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- 500 rows of 20 columns: it draws each row that it gets, and more rows are slower
- No filter: those stand over it, in `table-bar`. Rows that one ticks are `pick-rows`, a frame round this one
- The pattern of the W3C has a stop for each button in a table. Here a person must know that the arrows go from row to row
- Rows that go with no wait are not said aloud: the app has a line for it
- On a phone two columns stay only when they are narrow
- One column with buttons, and one button in a row
- No person has tested it with a screen reader

### An empty table while it loads

**Not so.** It says that there is nothing, and two seconds later there are rows; and each button has the same name.

work-table.bad-empty.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/table.css">
<link rel="stylesheet" href="./lib/waiting.css">
<link rel="stylesheet" href="./lib/work-table.css">
<style>th, td { padding: 8px 12px; background: Canvas; }</style>

<div data-part="work-table" data-el="work-table" data-is="done">
<div data-part="table" data-el="table" style="max-height: 260px">
<table data-el="grid">
<caption>Invoices</caption>
<thead><tr><th scope="col"><button type="button">Customer</button></th><th scope="col">For what</th><th scope="col" data-number><button type="button">Price</button></th><td data-act></td></tr></thead>
<tbody></tbody>
</table>
</div>
<div data-part="nothing-here" data-el="none" hidden>
<h2 data-el="title">No invoices yet</h2>
<button type="button" data-part="button" data-el="offer">Write the first one</button>
</div>
<div data-el="foot">
<div data-part="waiting" data-el="waiting">
<span data-el="sign" aria-hidden="true" hidden>…</span>
<p data-el="said" role="status"><span data-el="start" hidden>Loading</span><span data-el="done" hidden></span><span data-el="failed" hidden>The invoices did not come</span></p>
</div>
<button type="button" data-el="again" hidden>Load again</button>
<button type="button" data-el="whole">Whole words</button>
</div>
<div data-part="menu" data-el="menu" id="row-menu" popover>
<button type="button" data-el="item" value="open">Open</button>
<button type="button" data-el="item" value="remind">Send a reminder</button>
</div>
</div>
<p id="heard" role="status"></p>

<script type="module">
import './lib/work-table.js';
import { mount } from './lib/core.js';

mount(document);
const part = document.querySelector('[data-part="work-table"]'), body = part.querySelector('tbody'), said = part.querySelector('[data-el="done"]');
const cell = (words, name) => { const td = document.createElement('td'); td.textContent = words; if (name) td.toggleAttribute(name, true); return td; };
function row([number, customer, what, price]) {
  const tr = document.createElement('tr'), head = document.createElement('th'), act = document.createElement('button'), last = cell('', 'data-act');
  Object.assign(head, { scope: 'row', textContent: customer });
  Object.assign(act, { type: 'button', value: number, textContent: '…' });
  act.setAttribute('aria-label', 'Actions');
  last.append(act);
  tr.append(head, cell(what, 'data-long'), cell(price, 'data-number'), last);
  return tr;
}
// an app asks its server here
const ask = () => new Promise(done => setTimeout(done, 2000, [['1042', 'Mill Bakery', 'Oven mitts, four trays and the long shelf for the shop window', '240'], ['1041', 'Harbour School', 'Chairs', '75'], ['1039', 'North Garage', 'Paint', '1180']]));
body.replaceChildren(...(await ask()).map(row));
part.addEventListener('partchange', ({ target, detail }) => { if (target === part && detail.row) document.getElementById('heard').textContent = `${detail.item.textContent}: invoice ${detail.row}`; });
</script>
```

### Beside it

[Huge table](../parts/huge-table.md), [Own columns](../parts/own-columns.md), [Cells to edit](../parts/cells-to-edit.md), [Open rows](../parts/open-rows.md), [Right click](../parts/right-click.md), [Table](../parts/table.md), [Pick rows](../parts/pick-rows.md), [Nothing here](../parts/nothing-here.md), [Waiting](../parts/waiting.md), [Pagination](../parts/pagination.md), [Menu](../parts/menu.md), [Table bar](../parts/table-bar.md), [Record facts](../parts/record-facts.md), [State](../parts/state.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | one stop for the box, one for each head that sorts, one for all buttons of the rows. From the tick of a row it goes to the button of that row |
| `ArrowDown, ArrowUp` | on the button of a row: the next row, the one before. On the box: scroll (native) |
| `PageDown, PageUp` | on the button of a row: ten rows on, ten rows back |
| `Home, End` | on the button of a row: the first row, the last one |
| `Enter, Space` | a head sorts, a button opens the menu of its row (native) |
| `Escape` | closes the menu; the focus is at the button of the row |

- A screen reader reads it as a table: each cell with its head and the name of its row
- All buttons of the rows are one stop, and the focus is never under the head or a column that stays
- Words that are cut are heard whole, and one button shows them whole to all
- The start and the end of a wait are heard, with how many rows there are
- When a row goes, the focus is at the row that has its place

## What it is made of

### Elements

- **work-table**: any element; it is the component, with `data-is`
- **table**: the component `table`, with its box that scrolls: all of its contract is true here
- **grid**: in the table: the native table
- **none**: the component `nothing-here`, with hidden in the markup: it takes the place of the table
- **foot**: what holds the line under the table: waiting, again and whole
- **waiting**: the component `waiting`, in the foot. Its good end is heard for rows and for none: "500 invoices are there", "No invoice has these letters"
- **again**: optional: a native button in the foot, with hidden in the markup: it shows after a bad end
- **whole**: optional: a native button in the foot that shows long words whole
- **menu**: optional: one component `menu` for all rows, in the component and beside the table
- **item**: in the menu: what can be done with a row

#### Limit

- **rows**: 500
- **columns**: 20
- **why**: The library draws each row that it gets. 500 rows of 20 columns are 10,000 cells: a sort takes 0.2 to 0.3 s on a computer, and 0.8 to 1.6 s on one that is 4 times slower; 1,000 rows take two times as long (`docs/plans/ar-18/measure-9.mjs`). With more: pages, by `pagination`, and the app sorts

#### Inside

- **`[data-long]`**: on the cells of a column of long words: they are cut with three dots
- **`[data-tick]`**: optional: on the first cell of each row and of the head, with a native checkbox in it: the ticks of `pick-rows`; or with a button: the arrow of `open-rows`; or with both. The names stand beside them, and both stay
- **`[data-act]`**: on the last cell of each row, and on an empty td at the end of the head: the column of the buttons
- **tbody `[data-act]` button**: optional: a native button, with the value of the row and a name that says which row

#### Takes

- **`data-is`**: the app writes it: "work", then "done" or "failed". With none the rows are there from the start. An empty table with no wait is "nothing here", so a page that loads its rows comes with "work"
- **`data-fixed`**: optional: "2": the second column stays at its side too, where both and the buttons take at most 60 % of the width. It is read when a size changes: write it in the markup

#### Layout

`work-table.css`, and `table.css`, `waiting.css` and `hang.css` with it. The box needs a height, as in `table`

#### The rule

it is a table and no grid: a screen reader reads the cells in its own way, and hears each cell with its head. The pattern of the W3C gives each button in a table a stop of its own; with 500 rows that is 500, so the buttons are one group here. The focus of the rows is not lost: a row that is drawn again or moved keeps it, also with its menu open; a row that goes, is hidden or is off gives it to the row in its place; a table that goes gives it to what comes, a button that goes to the box

### States

- **rest**: as it is
- **hover**: a head, a button of a row, again, whole: `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **menu open**: the button of a row: `[aria-expanded="true"]`
- **on its way**: `[data-is="work"]`: with no rows the heads stay and the wait has their place; rows that are there stay
- **nothing here**: `[data-bare]` and no wait: none shows, the table is hidden
- **failed**: `[data-is="failed"]`
- **whole words**: `[data-whole]`
- **two columns stay**: `[data-two]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {row, value, on, act, item}: act is the button. It comes on the component, after the menu is closed: what a person chose for which row. {whole} before the long words change; `preventDefault()` leaves them. The events of the table and of the menu come up too: look at e.target

### Rules

#### The library never

- makes a node or writes a word
- cuts a name or a number
- selects a row
- loads, filters or pages

#### The library writes

- hidden on the table, none, again and whole
- `data-bare`, `data-whole` and `data-two` on the component
- `data-is` and `data-region` on waiting
- `aria-pressed` on whole
- tabindex and `aria-haspopup` on the button of each row, `aria-expanded` on the one of an open menu
- `aria-labelledby` on the menu: the button of the row
- tabindex -1 on none, when it takes the focus
- `--held-tick`, `--held-first`, `--held-start`, `--held-end` `--held-top` and `--held-wide` on the component: how much stays at each side, and how wide the box is

#### When your app draws the state (data-controlled)

the app writes hidden, tabindex and `data-whole`. The library opens the menu, moves the focus, measures what stays, and says what a person chose

#### A theme draws

- a ground for each cell that stays: the head, the first two columns, the buttons
- a line where other cells go under what stays
- a place for the wait with no rows, and a line under the table that is always there: so nothing moves when one waits
- a head with a button and the button of a row: 44 px, 24 px or more when dense
- the row of an open menu
- what `table`, `menu`, `waiting` and `nothing-here` ask for

### Status

- **State**: (In progress)
- **Since**: [`ea78adb2`](https://github.com/apcanario/toolkit/commit/ea78adb2), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Data table for work" of docs/plans/ar-17/README.md, and the patterns table and grid of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
