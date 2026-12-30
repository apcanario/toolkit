[Lists and data](../components.md#lists-and-data)

# Pick rows

(In progress)

Rows that a person ticks, one, some or all of them, to do one thing with all of the ticked ones.

It works, but not each theme draws it yet.

## The component

### Invoices that are paid

**Good.** A person ticks some, says once that they are paid, and hears how many; then the ticks are gone and the focus is at the rows.

pick-rows.paid.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/table.css">
<link rel="stylesheet" href="./lib/waiting.css">
<link rel="stylesheet" href="./lib/work-table.css">
<link rel="stylesheet" href="./lib/toolbar.css">
<link rel="stylesheet" href="./lib/act-on-many.css">
<style>th, td { padding: 8px 12px; background: Canvas; } [data-tick] input { width: 24px; height: 24px; } [data-part="act-on-many"] { min-height: 44px; gap: 8px; }</style>

<div data-part="pick-rows" data-el="pick-rows" data-total="4">
<div data-part="work-table" data-el="work-table">
<div data-part="table" data-el="table" style="max-height: 260px">
<table data-el="grid">
<caption>Open invoices</caption>
<thead><tr><td data-tick><input type="checkbox" aria-label="Tick all on this page"></td><th scope="col"><button type="button">Customer</button></th><th scope="col" data-number><button type="button">Price</button></th></tr></thead>
<tbody>
<tr><td data-tick><input type="checkbox" value="1042" aria-label="Tick invoice 1042"></td><th scope="row">Mill Bakery</th><td data-number>240</td></tr>
<tr><td data-tick><input type="checkbox" value="1041" aria-label="Tick invoice 1041"></td><th scope="row">Harbour School</th><td data-number>75</td></tr>
<tr><td data-tick><input type="checkbox" value="1039" aria-label="Tick invoice 1039"></td><th scope="row">North Garage</th><td data-number>1180</td></tr>
<tr><td data-tick><input type="checkbox" value="1036" aria-label="Tick invoice 1036"></td><th scope="row">Old Mill Press</th><td data-number>310</td></tr>
</tbody>
</table>
</div>
<div data-part="nothing-here" data-el="none" hidden>
<h2 data-el="title">No open invoices</h2>
</div>
<div data-el="foot">
<div data-part="waiting" data-el="waiting">
<span data-el="sign" aria-hidden="true" hidden>…</span>
<p data-el="said" role="status"><span data-el="start" hidden>The invoices are on their way</span><span data-el="done" hidden>The invoices are there</span><span data-el="failed" hidden>The invoices did not come</span></p>
</div>
</div>
</div>
<textarea data-el="value" autocomplete="off" hidden></textarea>
<input type="checkbox" data-el="entire" autocomplete="off" hidden>
<div data-part="act-on-many" data-el="acts" data-none="Tick rows to act on them" data-one="1 invoice ticked" data-text="{count} invoices ticked">
<p data-el="said" role="status">Tick rows to act on them</p>
<button type="button" data-el="clear" hidden>Take all ticks away</button>
<button type="button" data-el="every" hidden>All 4 invoices</button>
<div data-part="toolbar" data-el="toolbar" aria-label="For the ticked invoices" hidden>
<button type="button" data-el="tool" value="remind">Send a reminder</button>
<button type="button" data-el="tool" value="paid">Mark as paid</button>
<button type="button" data-el="more" popovertarget="paid-rest" data-away>More</button>
<div data-part="menu" data-el="menu" id="paid-rest" popover>
<button type="button" data-el="item" value="remind">Send a reminder</button>
<button type="button" data-el="item" value="paid">Mark as paid</button>
</div>
</div>
</div>
</div>
<p id="heard" role="status"></p>

<script type="module">
import { pick } from './lib/pick-rows.js';
import { mount } from './lib/core.js';

mount(document);
const part = document.querySelector('[data-part="pick-rows"]'), heard = document.getElementById('heard');
part.addEventListener('partchange', ({ target, detail }) => {
  if (target !== part || !detail.act) return;
  // an app sends this to its server: with `all` it is the whole list but `except`
  if (detail.act === 'paid') {
    for (const input of part.querySelectorAll('tbody [data-tick] input')) if (input.checked) input.closest('tr').remove();
    part.dataset.total -= detail.count;
  }
  heard.textContent = `${detail.tool.textContent}: ${detail.count}`;
  pick(part); // the work is done: no tick is left
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Pick rows from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py pick-rows --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`act-on-many.js`](../try/lib/act-on-many.js)
- [`art.js`](../try/lib/art.js)
- [`hang.js`](../try/lib/hang.js)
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

- A person does the same thing with 5 or 500 records, and picks them by eye (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Rows that one selects": lets a person mark one, many or all rows before an action)
- The list has pages, and what is ticked on page 1 counts on page 3 (Seen in [plan.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/plan.md), slice 11: a change of page or of sort keeps them, or says that it does not)

### Not when

- Each action is for one row
  
  **Then: [Work table](../parts/work-table.md)**. The menu of a row has it, with no tick first.
- A person picks some of a list of words, for a form
  
  **Then: [Multiselect](../parts/multiselect.md)**. It is one field, and it needs no table.
- There are five things to say yes or no to
  
  **Then: [Checkbox](../parts/checkbox.md)**. A set of boxes with one that leads: no line for many.
- A tap on a row does its work at once
  
  **Then: [Tick row](../parts/tick-row.md)**. There is nothing to collect first.

**Other components send you here when**

- One must compare facts of each before one picks (Rather than [Two lists](two-lists.md): it is a table with ticks: a list has one name for each)
- The ticks are in a table (Rather than [Act on many](act-on-many.md): it has this line in it, and keeps the ticks)
- A person picks some of them, to do one thing with all (Rather than [List to select](list-to-select.md): it has ticks, and a line for what can be done)
- Records are ticked, and compared by their values (Rather than [Page strip](page-strip.md): a table has their columns, and it can sort)
- A person does the same thing with many rows at once (Rather than [Work table](work-table.md): it is this component with ticks, and one line for all of the ticked rows)

## How to use it

### Your app gives

- All that `work-table` asks for
- A value for each tick, one that the row keeps on each page, and a name that says the row: "Tick invoice 1042"
- How many rows of the whole list can be ticked (`data-total`: a row that is off does not count), when a person may take all of it
- What is done, and a question before it takes something away for good. The question says how many
- After the work: `pick(el)`, so no tick is left. Take rows that went away first, then the ticks
- With `all`: the work on the server, for all that fits the filter of now, but `except`. A row that is off is for the app to leave out
- After a new filter: a word on what counts, or `pick(el)`

**The markup alone, with no script**

pick-rows.html:

```html
<div data-part="pick-rows" data-el="pick-rows" data-total="214">
<div data-part="work-table" data-el="work-table">
<div data-part="table" data-el="table">
<table data-el="grid">
<caption>Open invoices</caption>
<thead><tr><td data-tick><input type="checkbox" aria-label="Tick all on this page"></td><th scope="col"><button type="button">Customer</button></th><th scope="col" aria-sort="descending"><button type="button">Number</button></th><th scope="col">For what</th><th scope="col" data-number><button type="button">Price</button></th></tr></thead>
<tbody>
<tr><td data-tick><input type="checkbox" value="1042" aria-label="Tick invoice 1042" checked></td><th scope="row">Mill Bakery</th><td>1042</td><td data-long>Oven mitts, four trays and the long shelf for the shop window</td><td data-number data-value="240.00">240.00</td></tr>
<tr><td data-tick><input type="checkbox" value="1041" aria-label="Tick invoice 1041"></td><th scope="row">Harbour School</th><td>1041</td><td data-long>Chairs</td><td data-number data-value="75.50">75.50</td></tr>
<tr><td data-tick><input type="checkbox" value="1039" aria-label="Tick invoice 1039" checked></td><th scope="row">North Garage</th><td>1039</td><td data-long>Paint for the doors and the gate, in two colours</td><td data-number data-value="1180.00">1,180.00</td></tr>
<tr><td data-tick><input type="checkbox" value="1036" aria-label="Tick invoice 1036"></td><th scope="row">Old Mill Press</th><td>1036</td><td data-long>Paper</td><td data-number data-value="310.00">310.00</td></tr>
<tr><td data-tick><input type="checkbox" value="1034" aria-label="Tick invoice 1034"></td><th scope="row">West Clinic</th><td>1034</td><td data-long>Lamps for the hall</td><td data-number data-value="96.20">96.20</td></tr>
</tbody>
</table>
</div>
<div data-part="nothing-here" data-el="none" hidden>
<h3 data-el="title">No open invoices</h3>
<p data-el="text">All of them are paid.</p>
</div>
<div data-el="foot">
<div data-part="waiting" data-el="waiting">
<span data-el="sign" aria-hidden="true" hidden></span>
<p data-el="said" role="status"><span data-el="start" hidden>The invoices are on their way</span><span data-el="done" hidden>5 invoices are there</span><span data-el="failed" hidden>The invoices did not come</span></p>
</div>
<button type="button" data-el="whole" aria-pressed="false">Whole words</button>
</div>
</div>
<textarea data-el="value" name="invoices" autocomplete="off" hidden>1042
1039</textarea>
<input type="checkbox" data-el="entire" name="all-invoices" autocomplete="off" hidden>
<div data-part="act-on-many" data-el="acts" data-count="2" data-none="Tick rows to act on them" data-one="1 ticked" data-text="{count} ticked">
<p data-el="said" role="status">2 ticked</p>
<button type="button" data-el="clear" aria-label="Take all ticks away"></button>
<button type="button" data-el="every" hidden>All 214</button>
<div data-part="toolbar" data-el="toolbar" aria-label="For the ticked invoices">
<button type="button" data-part="button" data-el="tool" value="remind">Remind</button>
<button type="button" data-part="button" data-el="tool" value="paid">Mark as paid</button>
<button type="button" data-part="button" data-el="tool" value="void">Make void</button>
<button type="button" data-part="button" data-el="more" popovertarget="pick-rest" data-away>More</button>
<div data-part="menu" data-el="menu" id="pick-rest" popover>
<button type="button" data-el="item" value="remind">Remind</button>
<button type="button" data-el="item" value="paid">Mark as paid</button>
<button type="button" data-el="item" value="void">Make void</button>
</div>
</div>
</div>
</div>
```

## Get the most out of it

### Words

- "Tick all on this page" for the box in the head, and not "Select all": it is this page
- The thing and the number: "3 invoices ticked", or "3 ticked" where there is little room
- "All 214" says how many the whole list has

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- One key takes all ticks away, and there is no way back: an app that wants one keeps the last list
- A value whose row the app took away stays in the list until the app says `pick(el)`
- A person must know the keys that go from tick to tick and take some: nothing on the page says them
- Ticks of rows that the filter hides count too, and the line does not say how many of them nobody sees
- One row only, as with radios, is not built
- No person has tested it with a screen reader

### Boxes with one name, and no number

**Not so.** A screen reader hears "Tick" for each row and knows none of them, and nobody hears how many are ticked.

pick-rows.bad-names.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/table.css">
<link rel="stylesheet" href="./lib/waiting.css">
<link rel="stylesheet" href="./lib/work-table.css">
<link rel="stylesheet" href="./lib/toolbar.css">
<link rel="stylesheet" href="./lib/act-on-many.css">
<style>th, td { padding: 8px 12px; background: Canvas; } [data-tick] input { width: 24px; height: 24px; } [data-part="act-on-many"] { min-height: 44px; gap: 8px; }</style>

<div data-part="pick-rows" data-el="pick-rows" data-total="4">
<div data-part="work-table" data-el="work-table">
<div data-part="table" data-el="table" style="max-height: 260px">
<table data-el="grid">
<caption>Open invoices</caption>
<thead><tr><td data-tick><input type="checkbox" aria-label="Tick"></td><th scope="col"><button type="button">Customer</button></th><th scope="col" data-number><button type="button">Price</button></th></tr></thead>
<tbody>
<tr><td data-tick><input type="checkbox" value="1042" aria-label="Tick"></td><th scope="row">Mill Bakery</th><td data-number>240</td></tr>
<tr><td data-tick><input type="checkbox" value="1041" aria-label="Tick"></td><th scope="row">Harbour School</th><td data-number>75</td></tr>
<tr><td data-tick><input type="checkbox" value="1039" aria-label="Tick"></td><th scope="row">North Garage</th><td data-number>1180</td></tr>
<tr><td data-tick><input type="checkbox" value="1036" aria-label="Tick"></td><th scope="row">Old Mill Press</th><td data-number>310</td></tr>
</tbody>
</table>
</div>
<div data-part="nothing-here" data-el="none" hidden>
<h2 data-el="title">No open invoices</h2>
</div>
<div data-el="foot">
<div data-part="waiting" data-el="waiting">
<span data-el="sign" aria-hidden="true" hidden>…</span>
<p data-el="said" role="status"><span data-el="start" hidden>The invoices are on their way</span><span data-el="done" hidden>The invoices are there</span><span data-el="failed" hidden>The invoices did not come</span></p>
</div>
</div>
</div>
<textarea data-el="value" autocomplete="off" hidden></textarea>
<input type="checkbox" data-el="entire" autocomplete="off" hidden>
<div data-part="act-on-many" data-el="acts" data-none="Tick rows to act on them" data-one="Ticked" data-text="Ticked">
<p data-el="said" role="status">Tick rows to act on them</p>
<button type="button" data-el="clear" hidden>Take all ticks away</button>
<button type="button" data-el="every" hidden>All 4 invoices</button>
<div data-part="toolbar" data-el="toolbar" aria-label="For the ticked invoices" hidden>
<button type="button" data-el="tool" value="remind">Send a reminder</button>
<button type="button" data-el="tool" value="paid">Mark as paid</button>
<button type="button" data-el="more" popovertarget="bad-rest" data-away>More</button>
<div data-part="menu" data-el="menu" id="bad-rest" popover>
<button type="button" data-el="item" value="remind">Send a reminder</button>
<button type="button" data-el="item" value="paid">Mark as paid</button>
</div>
</div>
</div>
</div>

<script type="module">
import './lib/pick-rows.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Huge table](../parts/huge-table.md), [Act on many](../parts/act-on-many.md), [Work table](../parts/work-table.md), [Checkbox](../parts/checkbox.md), [Tick row](../parts/tick-row.md), [Multiselect](../parts/multiselect.md), [Pagination](../parts/pagination.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | the tick in the head, then one stop for all ticks of the rows |
| `Space` | native: ticks the row |
| `Shift+Space` | all from the last one that was pressed to this one, as Shift with a click |
| `ArrowDown, ArrowUp` | the next tick, the one before |
| `Shift+ArrowDown, Shift+ArrowUp` | ticks this row and the next, or the one before, and goes there |
| `PageDown, PageUp` | ten rows on, ten rows back |
| `Home, End` | the first row, the last one |
| `Control+A` | on a tick: all on this page; Command on a Mac |
| `Escape` | on a tick: takes all ticks away. With none ticked the key is that of the dialog round it |

- Each tick is heard with the name of its row, and the one in the head as partly on when some are
- How many are ticked is said aloud after each change, one time for many at once
- A person goes past all ticks in one step, and from the tick of a row to the button of that row
- Some rows in a line are taken in one go with the mouse or by key, and nothing needs a drag
- When a row goes, the focus is at the row that has its place

## What it is made of

### Elements

- **pick-rows**: any element; it is the component, with `data-total`
- **work-table**: the component `work-table`, with all of its contract: table, grid, none, foot, waiting, whole, and a menu when a row has one
- **table**: in work-table: the component `table`
- **grid**: the native table
- **none**: in work-table: the component `nothing-here`
- **foot**: in work-table: its line
- **waiting**: in the foot: the component `waiting`
- **whole**: optional, in the foot: long words whole
- **value**: a native textarea with hidden and `autocomplete="off"`: what is ticked, one value on each line. With a name it goes out with the form
- **entire**: optional, and with none the whole list is not on offer: a native checkbox with hidden: on when all of the list is ticked. Then the lines of value are those that are not. With a name it goes out with the form
- **acts**: the component `act-on-many`, after the table

#### Inside

- **`[data-tick]`**: on the first cell of each row, a td, and on the first one of the head
- **tbody `[data-tick]` input**: a native checkbox with the value of the row and a name that says the row: "Tick invoice 1042". disabled: this row cannot be ticked
- **thead `[data-tick]` input**: a native checkbox: all on this page

#### Takes

- **`data-total`**: how many rows of the whole list can be ticked, so without those that are off. With it, with entire, and with all on this page ticked, a person is offered the whole list. After a new number: `sync(el)`. While entire is on and rows are in the page it stays a number above 0, or the line says none

#### Layout

`work-table.css`: the ticks stay at their side, and the names beside them; and `act-on-many.css`

#### The rule

what is ticked is a list of values and not a state of the rows, so a sort, a filter and another page keep it, also for a row that is not in the page. The tick in the head is for this page: a row that is hidden or off is not in it. All of the list is a wish of its own, after all of the page

### States

- **rest**: as it is
- **hover**: a tick: `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **on**: `tick:checked`; the row: `tr:has([data-tick] :checked)`
- **some of them**: the one in the head: :indeterminate
- **disabled**: `tick:disabled`
- **none ticked**: `act-on-many[data-bare]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: on the component, before the state changes: {all, values, except, count, on, row}: what is ticked then. row: the value of the row that was pressed, or null for many at once. `preventDefault()` leaves all as it is. And {act, tool, all, values, except, count}: what a person wants to do with them. Round a `huge-table` also {span}, as its contract says. The events of the table, the menu and the line come up too: look at e.target

#### Calls

- **`picksOf(el)`**: {all, values, except, count}. all: the whole list but `except`, so also what is not in the page
- **pick(el, values, {all})**: ticks these and no others, with no event. `pick(el)` takes all away: call it when the work is done, for a value whose row is gone stays in the list

```js
import { picksOf, pick } from './lib/pick-rows.js';
```

### Rules

#### The library never

- makes a node or writes a word of its own
- loads the rest of the list: with all it says `all`, and the server does the work
- does anything with what is ticked

#### The library writes

- checked on the ticks, and indeterminate on the one in the head
- the lines of value, and checked on entire
- tabindex on the ticks of the rows
- `data-count` and `data-offer` on act-on-many
- tabindex -1 on none, when it takes the focus

#### When your app draws the state (data-controlled)

the app writes checked, value and tabindex. The library says what a person pressed, and moves the focus

#### A theme draws

- a tick, on, off and some of them, with a place of 44 px, 24 px or more when dense
- a ground for a ticked row that is not that of the mouse alone
- what `work-table` and `act-on-many` ask for

### Status

- **State**: (In progress)
- **Since**: [`08f80ef8`](https://github.com/apcanario/toolkit/commit/08f80ef8), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Rows that one selects" of docs/plans/ar-17/README.md, and the patterns checkbox, listbox and grid of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
