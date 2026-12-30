[Lists and data](../components.md#lists-and-data)

# Cells to edit

(In progress)

A table in which one types as in a sheet: go to a cell, write, and go on to the next one.

It works, but not each theme draws it yet.

## The component

### Prices of a bakery

**Good.** One goes from price to price, a wrong one says how it is written, and the sum of the day cannot be changed.

cells-to-edit.prices.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/table.css">
<link rel="stylesheet" href="./lib/waiting.css">
<link rel="stylesheet" href="./lib/work-table.css">
<link rel="stylesheet" href="./lib/cells-to-edit.css">
<style>th, td { height: 44px; padding: 0 12px; background: Canvas; } td[aria-busy] { font-style: italic; } td[aria-invalid] { outline: 2px solid; outline-offset: -2px; } [data-el="error"] { padding: 8px 12px; }</style>

<div data-part="cells-to-edit" data-el="cells-to-edit" id="prices">
<div data-part="work-table" data-el="work-table">
<div data-part="table" data-el="table">
<table data-el="grid">
<caption>Prices of the bakery</caption>
<thead><tr><th scope="col" data-column="bread"><button type="button">Bread</button></th><th scope="col" data-column="shelf">Shelf</th><th scope="col" data-column="price" data-number>Price</th><th scope="col" data-column="sold" data-number>Sold</th></tr></thead>
<tbody>
<tr data-row="rye"><th scope="row">Rye</th><td data-value="window">Window</td><td data-number data-value="5.40">5.40</td><td data-number>41</td></tr>
<tr data-row="spelt"><th scope="row">Spelt</th><td data-value="window">Window</td><td data-number data-value="6.20">6.20</td><td data-number>18</td></tr>
<tr data-row="oat"><th scope="row">Oat</th><td data-value="back">Back</td><td data-number data-value="4.90">4.90</td><td data-number>23</td></tr>
<tr data-row="plait"><th scope="row">Plait</th><td data-value="counter">Counter</td><td data-number data-value="3.10">3.10</td><td data-number>60</td></tr>
</tbody>
</table>
</div>
<div data-el="foot"></div>
</div>
<div data-el="outcome"><p data-el="said" role="status"><span data-el="start" hidden>Saving</span><span data-el="done" hidden>Saved</span><span data-el="failed" hidden>Not saved. What you typed is still in its cell</span></p></div>
<p data-el="error" role="alert" popover="manual"></p>
<div data-el="fields" hidden>
<div data-field="shelf"><select autocomplete="off"><option value="window">Window</option><option value="counter">Counter</option><option value="back">Back</option></select></div>
<div data-field="price"><input type="text" inputmode="decimal" required pattern="[0-9]+[.][0-9][0-9]" autocomplete="off" data-wrong="Write the price as 5.40"></div>
</div>
</div>
<script type="module">
import { isUnsaved } from './lib/cells-to-edit.js';
import { mount } from './lib/core.js';

mount(document);
const prices = document.getElementById('prices');
/** Here your app writes. A promise that fails keeps what was typed in its cell. */
const write = (row, column, value) => new Promise(done => setTimeout(done, 600, { row, column, value }));
prices.addEventListener('partchange', e => {
  const { row, column, value } = e.detail;
  if (e.target === prices && value !== undefined) e.detail.until = write(row, column, value);
});
addEventListener('beforeunload', e => { if (isUnsaved(prices)) e.preventDefault(); });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Cells to edit from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py cells-to-edit --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`cells-to-edit.js`](../try/lib/cells-to-edit.js)
- [`hang.js`](../try/lib/hang.js)
- [`menu.js`](../try/lib/menu.js)
- [`said.js`](../try/lib/said.js)
- [`table.js`](../try/lib/table.js)
- [`waiting.js`](../try/lib/waiting.js)
- [`work-table.js`](../try/lib/work-table.js)
- [`lib.css`](../try/lib/lib.css)
- [`cells-to-edit.css`](../try/lib/cells-to-edit.css)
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

- Many values of the same kind change one after the other, as the prices of a week (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Cells that one edits": lets a person change a value in its place and stay in the table)
- A person compares a value with the rows beside it while changing it (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Cells that one edits": read, hover with edit sign, editing, changed, saving, error, read-only cell)

### Not when

- One value on a page changes now and then
  
  **Then: [Edit in place](../parts/edit-in-place.md)**. It has its label over it, and a button to save.
- A change asks for more than one value of a record
  
  **Then: [Side panel](../parts/side-panel.md)**. A form beside the table has room for all of them, and saves them together.
- Nobody changes anything in it
  
  **Then: [Work table](../parts/work-table.md)**. A screen reader reads a table in its own way, and there are fewer keys to know.
- People count with it, or paste whole columns
  
  **Then: Nothing here**. That is a sheet of its own: give them a file to take out and to bring in.

**Other components send you here when**

- A person changes the values in it (Rather than [Table](table.md): one types in the cells there, and the arrows go from one to the next)
- A person writes in the cells (Rather than [Work table](work-table.md): it stands round this table, and one types in the cells)

## How to use it

### Your app gives

- Which row and which column each cell is of
- One field for each column in which one writes, with what is right in it
- The words for what is wrong
- The write, and a promise of it, so that the cell can say when it did not go through
- A question before a person leaves the page with something that is not saved

**The markup alone, with no script**

cells-to-edit.html:

```html
<div data-part="cells-to-edit" data-el="cells-to-edit">
<div data-part="work-table" data-el="work-table">
<div data-part="table" data-el="table">
<table data-el="grid">
<caption>Prices of the bakery</caption>
<thead><tr><th scope="col" data-column="bread"><button type="button">Bread</button></th><th scope="col" data-column="shelf">Shelf</th><th scope="col" data-column="price" data-number>Price</th><th scope="col" data-column="sold" data-number>Sold</th></tr></thead>
<tbody>
<tr data-row="rye"><th scope="row">Rye</th><td data-value="window">Window</td><td data-number data-value="5.40">5.40</td><td data-number>41</td></tr>
<tr data-row="spelt"><th scope="row">Spelt</th><td data-value="window">Window</td><td data-number data-value="6.20">6.20</td><td data-number>18</td></tr>
<tr data-row="oat"><th scope="row">Oat</th><td data-value="back">Back</td><td data-number data-value="4.90">4.90</td><td data-number>23</td></tr>
<tr data-row="plait"><th scope="row">Plait</th><td data-value="counter">Counter</td><td data-number data-value="3.10">3.10</td><td data-number>60</td></tr>
</tbody>
</table>
</div>
<div data-el="foot"></div>
</div>
<div data-el="outcome"><p data-el="said" role="status"><span data-el="start" hidden>Saving</span><span data-el="done" hidden>Saved</span><span data-el="failed" hidden>Not saved. What you typed is still in its cell</span></p></div>
<p data-el="error" role="alert" popover="manual"></p>
<div data-el="fields" hidden>
<div data-field="shelf"><select autocomplete="off"><option value="window">Window</option><option value="counter">Counter</option><option value="back">Back</option></select></div>
<div data-field="price"><input type="text" inputmode="decimal" required pattern="[0-9]+[.][0-9][0-9]" autocomplete="off" data-wrong="Write the price as 5.40"></div>
</div>
</div>
```

## Get the most out of it

### Words

- What is wrong says what to write: "Write the price as 5.40", and not "Not valid"
- The unit stands in the head
- After a write that failed: that it is not saved, and that nothing is lost

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- One cell at a time: no block of cells, no copy and paste of many
- No way back after a save: keep the last value, and offer it
- The field is as wide as its column: a narrow one shows the end of a long text alone
- A tick or a switch in a cell is not of this component
- No second table of this kind in a row that is open
- With no script it is a table to read
- No person has tested it with a screen reader

### A long text in a cell

**Not so.** A letter of ten lines does not fit into one line of a table: open it beside the table.

cells-to-edit.bad-text.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/table.css">
<link rel="stylesheet" href="./lib/waiting.css">
<link rel="stylesheet" href="./lib/work-table.css">
<link rel="stylesheet" href="./lib/cells-to-edit.css">
<style>th, td { height: 44px; padding: 0 12px; background: Canvas; } td[aria-busy] { font-style: italic; } td[aria-invalid] { outline: 2px solid; outline-offset: -2px; } [data-el="error"] { padding: 8px 12px; }</style>

<div data-part="cells-to-edit" data-el="cells-to-edit">
<div data-part="work-table" data-el="work-table">
<div data-part="table" data-el="table">
<table data-el="grid">
<caption>Letters to customers</caption>
<thead><tr><th scope="col" data-column="who">To</th><th scope="col" data-column="text">Letter</th></tr></thead>
<tbody>
<tr data-row="1"><th scope="row">Mill Bakery</th><td>Dear friends, the oven comes on Monday, and two people bring it up. Please leave the door of the yard open, and keep the cat inside.</td></tr>
<tr data-row="2"><th scope="row">Harbour School</th><td>Dear friends, the chairs are ready. We can bring them in the holidays, or on a Saturday, when the yard is empty.</td></tr>
</tbody>
</table>
</div>
<div data-el="foot"></div>
</div>
<div data-el="outcome"><p data-el="said" role="status"><span data-el="start" hidden>Saving</span><span data-el="done" hidden>Saved</span><span data-el="failed" hidden>Not saved</span></p></div>
<p data-el="error" role="alert" popover="manual"></p>
<div data-el="fields" hidden><div data-field="text"><input type="text" autocomplete="off"></div></div>
</div>
<script type="module">
import './lib/cells-to-edit.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Work table](../parts/work-table.md), [Own columns](../parts/own-columns.md), [Edit in place](../parts/edit-in-place.md), [Side panel](../parts/side-panel.md), [Field](../parts/field.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | one stop for all cells. In a field: saves, and opens the next cell that one can change; from the last one it goes on out of the table |
| `ArrowRight, ArrowLeft, ArrowDown, ArrowUp` | on a cell: the next one on that side; at the edge it stays. A tick, an arrow or the button of a row is a cell too. In a field they move the caret |
| `Home, End` | on a cell: the first one of the row, the last one |
| `Ctrl+Home, Ctrl+End` | on a cell: the first one of the table, the last one |
| `PageDown, PageUp` | on a cell: ten rows on, ten rows back |
| `Enter` | on a cell: opens it, with its words picked. In a field: saves, and goes one down; with Shift one up |
| `F2, Space` | on a cell: opens it. F2 in a field: saves, and stays at the cell |
| `a letter, a digit` | on a cell: opens it and takes the place of what stands there |
| `Delete, Backspace` | on a cell: opens it empty. Nothing is lost before it is saved |
| `Escape` | in a field: the old value is back, and the focus is on the cell. What is round it hears no Escape, so a dialog stays open |

- The keyboard stops one time at the cells and goes on with the arrows, as a screen reader knows it from a sheet
- The field has the name of its row and of its column
- A screen reader hears which cells cannot be changed, and what is wrong
- The focus is not lost when the app draws the rows again

## What it is made of

### Elements

- **cells-to-edit**: any element; it is the component, round one `work-table`. Round `pick-rows` or `open-rows` when the rows have ticks or open
- **work-table**: the component `work-table`, with all of its contract, but for the role of the table
- **table**: in work-table: the component `table`
- **grid**: the native table, with one row of heads
- **foot**: in work-table: its line
- **outcome**: optional: what holds the three lines below, under the table. Only for an app that gives `until`
- **said**: in it: a screen reader hears when one of the lines comes
- **start**: in said: "Saving", with hidden
- **done**: in said: "Saved", with hidden
- **failed**: in said: "Not saved. What you typed is still in its cell", with hidden
- **error**: beside the table: one element with `popover="manual"`, for what is wrong: it hangs at the cell
- **fields**: beside the table: one element with hidden: the fields stand in it while no cell is open

#### Inside

- **`th[data-column]`**: a head with the name of its column. The cells have it too when `own-columns` stands round the table
- **`tr[data-row]`**: on each row: which one it is
- **`[data-field]`**: in fields: one for each column in which a person writes, with the name of the column. In it stands one native input, select or textarea, with no name attribute: it is no field of a form
- **`[data-field]` `[data-wrong]`**: on the input: the words for a value that required, pattern, min or max refuse
- **`td[aria-readonly="true"]`**: optional: this one cannot be changed, though its column has a field
- **`td[data-value]`**: the value, where the words of the cell are others: "back" for Back

#### Takes

- **`data-text`**: on `[data-field]`, optional: the words round the value, as "{value} €"

#### Layout

`cells-to-edit.css`, and `work-table.css`, `table.css` and `hang.css` with it. The field lies over its cell, so no row and no column moves

#### The rule

it is a grid, for here a person goes from cell to cell. One press on a cell opens it, so nobody has to know that a cell can be opened. Enter, Tab and leaving the field save; only Escape throws away. A value that did not change is not sent. A wrong one is not taken: the cell stays open and says why. While a value is on its way that cell does not open, and all others do. When it could not be saved, what was typed stays in the cell: open it and press Enter to send it once more. When the window loses the focus nothing is saved. A row that the app draws again keeps the focus, and also a field that is open in it

### States

- **rest**: as it is
- **hover**: a cell that one can change, a head: `:hover`
- **focus**: a cell, the field: `:focus-visible`
- **pressed**: a head: `:active`
- **editing**: the cell that holds `[data-field]`
- **not valid**: `[aria-invalid="true"]` on the field: error hangs at the cell
- **saving**: `[aria-busy="true"]` on the cell
- **failed**: `[aria-invalid="true"]` on the cell: what was typed is still in it
- **read only**: `[aria-readonly="true"]` on the cell
- **saved**: `outcome[data-is="done"]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {open, row, column, cell}, before a cell opens, and before it closes with the old value; `preventDefault()` leaves it. {row, column, value, was, words, cell}, before a new value is taken: was is the last one that was saved. `preventDefault()` keeps the cell open with what was typed; write why with `setCustomValidity()` on its field. Set `e.detail.words` when the cell shows other words than the value, and `e.detail.until` to the promise of the write: the person types on meanwhile, and when it fails, or gives false, the cell says so. The events of the table come up too: look at e.target

#### Calls

- **`isUnsaved(el)`**: is something typed and not saved, on its way, or refused by the server? Ask it before a person leaves the page

```js
import { isUnsaved } from './lib/cells-to-edit.js';
```

### Rules

#### The library never

- keeps or sends a value: that is the listener's
- throws away what was typed, but for Escape
- writes a number format, or a word of its own
- adds a row, or counts a sum
- goes into a second table of this kind in a row that is open

#### The library writes

- role grid on the table, `aria-readonly` on the cells of a column with no field, `data-edits` on the head of one that has one
- tabindex on the cell that the Tab key stops at
- the field into the open cell and back, its value, `aria-labelledby`, `aria-invalid` and `aria-describedby`
- the words of a cell and its `data-value`, after a save
- `aria-busy` and `aria-invalid` on a cell, `data-is` on outcome, hidden on its three lines
- the text of error

#### When your app draws the state (data-controlled)

the app writes the role, the cells, tabindex, `aria-busy` and `aria-invalid`. The library opens the field, sends `partchange`, and moves the focus

#### A theme draws

- a sign in the head of a column in which one writes: with no mouse nobody sees the hover
- the cell of the focus, and the field in it with the letters of the cell, so that nothing jumps
- a ground for the field, or the words show through
- a cell that is on its way, and one that was not saved, also with no colour
- error as a small box, and a place for the three lines
- what `work-table` asks for

### Status

- **State**: (In progress)
- **Since**: [`51b916c6`](https://github.com/apcanario/toolkit/commit/51b916c6), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Cells that one edits" of docs/plans/ar-17/README.md, and the pattern grid of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
