[Lists and data](../components.md#lists-and-data)

# Huge table

(In progress)

A table for thousands of rows, with no pages and no wait: only the rows that one sees are drawn.

It works, but not each theme draws it yet.

## The component

### 10,000 orders with ticks

**Good.** Scroll to the end and back: a row that was ticked still is, and the arrows go on from where one was.

huge-table.orders.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/table.css">
<link rel="stylesheet" href="./lib/waiting.css">
<link rel="stylesheet" href="./lib/toolbar.css">
<link rel="stylesheet" href="./lib/act-on-many.css">
<link rel="stylesheet" href="./lib/work-table.css">
<link rel="stylesheet" href="./lib/huge-table.css">
<style>th, td { box-sizing: border-box; height: 44px; padding: 0 12px; background: Canvas; } [data-part="table"] { height: 420px; } [data-tick] input { width: 24px; height: 24px; } button { min-width: 44px; min-height: 44px; } [data-part="act-on-many"] { display: flex; align-items: center; gap: 12px; min-height: 48px; }</style>

<div data-part="huge-table" data-el="huge-table" id="orders" data-total="10000">
<div data-part="pick-rows" data-el="pick-rows">
<div data-part="work-table" data-el="work-table">
<div data-part="table" data-el="table">
<table data-el="grid">
<caption>Orders of 2026</caption>
<thead><tr><td data-tick><input type="checkbox" aria-label="Tick all orders"></td><th scope="col" data-names data-longest="Harbour School"><button type="button">Customer</button></th><th scope="col" data-number data-longest="10,000"><button type="button">Order</button></th><th scope="col" data-number data-longest="1,019.75"><button type="button">Price</button></th></tr></thead>
<tbody></tbody>
</table>
</div>
<div data-el="foot"><p data-el="place" data-text="{from} to {to} of {total}"></p></div>
</div>
<textarea data-el="value" name="orders" autocomplete="off" hidden></textarea><input type="checkbox" data-el="entire" name="all-orders" autocomplete="off" hidden>
<div data-part="act-on-many" data-el="acts" data-none="Nothing is ticked" data-one="1 ticked" data-text="{count} ticked">
<p data-el="said" role="status">Nothing is ticked</p><button type="button" data-el="clear">Take all ticks away</button>
<div data-part="toolbar" data-el="toolbar" aria-label="For the ticked orders"><button type="button" data-el="tool" value="send">Send</button></div>
</div>
</div>
</div>
<script type="module">
import { putRows } from './lib/huge-table.js';
import { mount } from './lib/core.js';

const table = document.getElementById('orders'), NAMES = ['Mill Bakery', 'Harbour School', 'North Garage', 'West Clinic'];
const orders = Array.from({ length: 10000 }, (_, i) => ({ number: 10000 - i, name: NAMES[i * 7 % 4], price: 20 + i * 37 % 4000 / 4 }));
const digits = (n, places = 0) => n.toLocaleString('en', { minimumFractionDigits: places });
const by = [null, (a, b) => a.name.localeCompare(b.name), (a, b) => a.number - b.number, (a, b) => a.price - b.price];

function row(at) {
  const { number, name, price } = orders[at], tr = document.createElement('tr');
  tr.innerHTML = `<td data-tick><input type="checkbox" value="${number}" aria-label="Tick order ${number}"></td><th scope="row"></th><td data-number>${digits(number)}</td><td data-number>${digits(price, 2)}</td>`;
  tr.querySelector('th').textContent = name; // words of a person are no markup
  return tr;
}
table.addEventListener('partchange', ({ detail }) => {
  if (detail.rows) putRows(table, detail, row);
  // a head was pressed: the list gets its order here
  if (detail.order) orders.sort((a, b) => by[detail.column](a, b) * (detail.order === 'ascending' ? 1 : -1));
  // a tick with Shift: all from the one to the other
  if (detail.span) {
    const [from, to] = detail.span.map(value => orders.findIndex(order => String(order.number) === value)).sort((a, b) => a - b);
    detail.values = orders.slice(from, to + 1).map(order => order.number);
  }
});
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Huge table from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py huge-table --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`act-on-many.js`](../try/lib/act-on-many.js)
- [`art.js`](../try/lib/art.js)
- [`hang.js`](../try/lib/hang.js)
- [`huge-table.js`](../try/lib/huge-table.js)
- [`menu.js`](../try/lib/menu.js)
- [`pick-rows.js`](../try/lib/pick-rows.js)
- [`plural.js`](../try/lib/plural.js)
- [`said.js`](../try/lib/said.js)
- [`table.js`](../try/lib/table.js)
- [`toolbar.js`](../try/lib/toolbar.js)
- [`waiting.js`](../try/lib/waiting.js)
- [`work-table.js`](../try/lib/work-table.js)
- [`lib.css`](../try/lib/lib.css)
- [`act-on-many.css`](../try/lib/act-on-many.css)
- [`hang.css`](../try/lib/hang.css)
- [`huge-table.css`](../try/lib/huge-table.css)
- [`pick-rows.css`](../try/lib/pick-rows.css)
- [`table.css`](../try/lib/table.css)
- [`toolbar.css`](../try/lib/toolbar.css)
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

- A person goes through thousands of records by eye, sorts them, and themes from one end to the other (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Thousands of rows": keeps a table with thousands of rows fast: it draws only the rows in view and loads more on scroll)
- Rows are ticked all over a long list, and something is done with all of them (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Huge table": thousands of rows, no wait)

### Not when

- There are up to 500 rows
  
  **Then: [Work table](../parts/work-table.md)**. It draws all of them, so the browser finds words in it, and a row can be as high as its words.
- A person comes back to the same place, or sends somebody the address of it
  
  **Then: [Pagination](../parts/pagination.md)**. A page has a number, and a place in a long scroll has none.
- A person looks for one record and knows its name
  
  **Then: [Find all](../parts/find-all.md)**. Some letters are faster than a scroll through thousands.
- Nobody knows how many rows there are
  
  **Then: [Pagination](../parts/pagination.md)**. It can say that there is a next page and no more; here the bar at the side needs the number.

**Other components send you here when**

- A person wants to go from one end of the list to the other with no stop (Rather than [Pagination](pagination.md): it is one list that one scrolls through, with the rows drawn as they come into view)
- A person goes through thousands of rows by eye, with no pages (Rather than [Work table](work-table.md): it stands round this table, and draws only the rows that one sees)

## How to use it

### Your app gives

- How many rows there are, and the rows that the event asks for, each with its place in the list
- The list in its new order when a head is pressed, or when a filter is on
- The longest word or number of each column
- With ticks: the values between two rows, when a person ticks all from the one to the other
- A search over it: that of the browser finds only the rows that are drawn

**The markup alone, with no script**

huge-table.html:

```html
<div data-part="huge-table" data-el="huge-table" data-total="5">
<div data-part="work-table" data-el="work-table">
<div data-part="table" data-el="table">
<table data-el="grid">
<caption>Orders of 2026</caption>
<thead><tr><th scope="col" data-names data-longest="Harbour School"><button type="button">Customer</button></th><th scope="col" data-number data-longest="9,412" aria-sort="descending"><button type="button">Order</button></th><th scope="col" data-longest="24 Dec">Day</th><th scope="col" data-number data-longest="1,180.00"><button type="button">Price</button></th></tr></thead>
<tbody>
<tr data-at="0"><th scope="row">Mill Bakery</th><td data-number>9,412</td><td>24 Dec</td><td data-number>240.00</td></tr>
<tr data-at="1"><th scope="row">Harbour School</th><td data-number>9,411</td><td>24 Dec</td><td data-number>75.50</td></tr>
<tr data-at="2"><th scope="row">North Garage</th><td data-number>9,410</td><td>23 Dec</td><td data-number>1,180.00</td></tr>
<tr data-at="3"><th scope="row">Old Mill Press</th><td data-number>9,409</td><td>23 Dec</td><td data-number>310.00</td></tr>
<tr data-at="4"><th scope="row">West Clinic</th><td data-number>9,408</td><td>22 Dec</td><td data-number>96.20</td></tr>
</tbody>
</table>
</div>
<div data-el="foot">
<p data-el="place" data-text="{from} to {to} of {total}">1 to 5 of 5</p>
</div>
</div>
</div>
```

## Get the most out of it

### Words

- The caption says what the rows are: "Orders of 2026"
- The place is numbers with two small words: "401 to 420 of 10,000"
- Short words in the cells: a long one is cut, and stands whole where one opens the record

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- The search of the browser, a print and a copy of all have only the rows that are drawn: give a search, and a file to take out
- All rows are of one height, so long words are cut and no row opens under itself: not for `open-rows`
- A screen reader that goes through the cells with its own keys comes to the end of the drawn rows, and new ones come only when the box scrolls with it. No person has tried that: for people who need all of it, offer pages
- Not tried with `cells-to-edit`
- With no script one sees the rows that the page came with

### Columns that move

**Not so.** No head says how long its longest number is, so a column gets wider while one scrolls, and all others go to the side.

huge-table.bad-widths.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/table.css">
<link rel="stylesheet" href="./lib/waiting.css">
<link rel="stylesheet" href="./lib/work-table.css">
<link rel="stylesheet" href="./lib/huge-table.css">
<style>th, td { box-sizing: border-box; height: 44px; padding: 0 12px; background: Canvas; } [data-part="table"] { height: 420px; } button { min-width: 44px; min-height: 44px; }</style>

<div data-part="huge-table" data-el="huge-table" id="orders" data-total="10000">
<div data-part="work-table" data-el="work-table">
<div data-part="table" data-el="table">
<table data-el="grid">
<caption>Orders of 2026</caption>
<thead><tr><th scope="col">No</th><th scope="col" data-number>Kilos</th><th scope="col" data-number>Sum</th></tr></thead>
<tbody></tbody>
</table>
</div>
<div data-el="foot"><p data-el="place" data-text="{from} to {to} of {total}"></p></div>
</div>
</div>
<script type="module">
import { putRows } from './lib/huge-table.js';
import { mount } from './lib/core.js';

const table = document.getElementById('orders');
function row(at) {
  const tr = document.createElement('tr');
  tr.innerHTML = `<th scope="row">${at + 1}</th><td data-number>${at}</td><td data-number>${(at * at * 7).toLocaleString('en')}.00</td>`;
  return tr;
}
table.addEventListener('partchange', ({ detail }) => { if (detail.rows) putRows(table, detail, row); });
mount(document);
</script>
```

### Beside it

[Work table](../parts/work-table.md), [Pagination](../parts/pagination.md), [Pick rows](../parts/pick-rows.md), [Own columns](../parts/own-columns.md), [Find all](../parts/find-all.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | as in `work-table` and `pick-rows`: one stop for all ticks, one for all buttons of the rows. It comes in at the row of before, or at the first one in view when that one is out of view |
| `ArrowDown, ArrowUp` | on a tick or a button of a row: the next row, the one before, also when it was not in the page yet. On the box: scroll (native) |
| `PageDown, PageUp` | on a tick or a button of a row: as many rows as one sees, less one |
| `Home, End` | on a tick or a button of a row: the first row of the list, the last one |
| `Space, Enter` | on a row that is out of view: it comes into view, and the key does what it does |
| `Control+A` | on a tick: all of the list |

- A screen reader hears how many rows the list has, and the number of each row, also when 70 of them are in the page
- The row with the focus is never taken out of the page
- All rows are reached by key, and one stop is enough for them
- Nobody ticks a row that is out of view: it comes back into view first

## What it is made of

### Elements

- **huge-table**: any element; it is the component, with `data-total`. Round one `work-table`, or round `pick-rows` with one in it, and `own-columns` can stand round it
- **work-table**: the component `work-table`, with its contract, but for whole and `[data-more]`: a row has one height
- **table**: in work-table: the component `table`. It needs a height, or a height at most: it is what scrolls
- **grid**: the native table, with one tbody and one row of heads
- **foot**: in work-table: its line
- **place**: optional, in the foot: which rows one sees, as "401 to 420 of 10,000"

#### Limit

- **rows**: 10000
- **why**: Measured with 10,000 rows of 8 columns, also on a computer that is 6 times slower: `docs/plans/ar-18/measure-24.mjs`. About 70 rows are in the page, however long the list is

#### Inside

- **tbody `tr[data-at]`**: each row has its place in the list: 0 is the first one. The rows stand in this order
- **`tr[aria-busy="true"]`**: optional: a row whose words are not there yet. It has its cells, so it is as high as the others, and no tick and no button
- **`th[data-longest]`**: optional: the longest word or number of the column, so that it is as wide from the start. A theme can put it in the type of the cells
- **`th[data-names]`**: on the head of the names: on a phone they take at most half of the box

#### Takes

- **`data-total`**: how many rows the list has. It is not read again by itself: call showRows(el, total)
- **`data-text`**: on place: the words, with {from}, {to} and {total}

#### Layout

`huge-table.css`, and `work-table.css`, `table.css`, `waiting.css` and `hang.css` with it. All rows are of one height, that of the first one: no word takes a second line, a long one is cut with three dots, a number never

#### The rule

the row with the focus is always in the page, also when a person scrolls away from it: an arrow goes on from there. What is ticked is a list of values, so it stays when its row goes out of the page. The tick in the head is for all of the list, so `pick-rows` has its entire here. The number of the rows is of the list, and so is the number of each row; the head is row 1, as the W3C says it. After a sort one is at the top. When all rows get higher or lower, the one at the top stays

### States

- **rest**: as it is
- **hover**: what `work-table` has: a head, a tick, a button of a row: `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **on its way**: `tr[aria-busy="true"]`: its cells are empty
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more. The row at the top stays there

### Events

- **`partchange`**: {rows, fresh}: the places of the rows that must be in the page now, in their order: those that one sees, some before and after, and the one with the focus. The app draws these and no others. fresh: the list is another one, so the rows that are there are of the old one. Listen before `mount()`, or call `showRows(el)` after it. Of the table comes {column, order}, when a head was pressed: sort your list in this listener; the library marks the head and asks for the first rows. `preventDefault()` on it: you do both yourself. Of `pick-rows` comes {span: [value, value], values}, when a person ticks with Shift: put the values from the one to the other into `e.detail.values`, with both

#### Calls

- **showRows(el, total, {top})**: the list is another one: a filter, a new row, one that went. It asks for the rows again. When a ticked row went from the list, take its value out with `pick()` of `pick-rows`. top: from the first one on
- **goToRow(el, at)**: the row with this place stands in the middle. The focus stays where it is
- **putRows(el, detail, make)**: for an app with no framework: puts the rows of the event in. `make(at)` gives a tr. A row that is there already stays, and so does its focus

```js
import { showRows, goToRow, putRows } from './lib/huge-table.js';
```

### Rules

#### The library never

- makes a row or writes a word of its own
- loads, sorts or filters
- says aloud which rows one sees

#### The library writes

- `aria-rowcount` on the grid, `aria-rowindex` on the head and on each row
- `data-gap` and a height on a row that the next one does not follow; `--before` and `--after` on the tbody
- `aria-sort` on the heads
- `data-total`, by `showRows()`
- the text of place

#### When your app draws the state (data-controlled)

the app writes `aria-rowcount`, `aria-rowindex`, `aria-sort` and place. The library says which rows it needs, keeps the room of the others, and moves the focus

#### A theme draws

- all rows of one height, with no border that only some of them have
- a row that is on its way, and a least width for the ticks and the buttons, so that no column moves when its words come
- a place for the words of place, so that nothing moves
- what `work-table` and `pick-rows` ask for

### Status

- **State**: (In progress)
- **Since**: [`39de7e09`](https://github.com/apcanario/toolkit/commit/39de7e09), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Thousands of rows" of docs/plans/ar-17/README.md, and of WAI-ARIA the practice for tables of which only some rows are in the page. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
