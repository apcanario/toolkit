[Lists and data](../components.md#lists-and-data)

# Table in levels

(In progress)

Rows that hold other rows, with the same columns for all: a person opens one and still compares across.

It works, but not each theme draws it yet.

## The component

### Costs of a year

**Good.** The sum is there at once, and what it is made of is one press away.

table-in-levels.costs.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/table-in-levels.css">
<style>table { border-spacing: 0; } th, td { padding: 8px 12px; background: Canvas; border-top: 1px solid; height: 44px; box-sizing: border-box; } [aria-expanded="false"] > :first-child::before { content: "+ "; margin-inline-start: -20px; } [aria-expanded="true"] > :first-child::before { content: "− "; margin-inline-start: -20px; }</style>

<div data-part="table-in-levels" data-el="table-in-levels" id="costs">
<div data-el="box">
<table data-el="grid">
<caption>Costs of this year</caption>
<thead><tr><th scope="col">For what</th><th scope="col" data-number>Planned</th><th scope="col" data-number>Spent</th></tr></thead>
<tbody>
<tr data-el="row" data-value="kitchen" aria-level="1" aria-expanded="true"><th scope="row" data-el="name">Kitchen</th><td data-number>9,400</td><td data-number>7,150</td></tr>
<tr data-el="row" data-value="flour" aria-level="2"><th scope="row" data-el="name">Flour</th><td data-number>6,200</td><td data-number>4,900</td></tr>
<tr data-el="row" data-value="butter" aria-level="2"><th scope="row" data-el="name">Butter</th><td data-number>3,200</td><td data-number>2,250</td></tr>
<tr data-el="row" data-value="vans" aria-level="1" aria-expanded="false"><th scope="row" data-el="name">Vans <span data-el="waits" hidden>On its way</span><span data-el="fault" hidden>It did not come</span></th><td data-number>4,000</td><td data-number>4,380</td></tr>
<tr data-el="row" data-value="rent" aria-level="1"><th scope="row" data-el="name">Rent</th><td data-number>12,000</td><td data-number>9,000</td></tr>
</tbody>
</table>
</div>
<p data-el="said" role="status" data-done="The rows are there"></p>
</div>
<script type="module">
import './lib/table-in-levels.js';
import { mount } from './lib/core.js';

mount(document);
document.getElementById('costs').addEventListener('partchange', e => {
  const { value, open, item, late } = e.detail;
  // late: closed and opened again, and the rows are asked for already
  if (value !== 'vans' || !open || late || item.dataset.here) return;
  // your server: the rows come when somebody asks for them
  e.detail.until = new Promise(done => setTimeout(done, 1500)).then(() => {
    item.dataset.here = '';
    for (const [name, planned, spent] of [['Repairs', '1,400', '1,480'], ['Fuel', '2,600', '2,900']]) {
      const row = item.cloneNode(true);
      for (const at of ['aria-expanded', 'aria-busy', 'data-here', 'hidden']) row.removeAttribute(at);
      row.dataset.value = name; row.setAttribute('aria-level', '2');
      [name, planned, spent].forEach((words, i) => { if (i) row.cells[i].textContent = words; else row.cells[0].replaceChildren(words); });
      item.after(row);
    }
  });
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Table in levels from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py table-in-levels --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`said.js`](../try/lib/said.js)
- [`table-in-levels.js`](../try/lib/table-in-levels.js)
- [`lib.css`](../try/lib/lib.css)
- [`table-in-levels.css`](../try/lib/table-in-levels.css)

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

- A sum is made of others, and a person asks where it comes from: a cost, its kinds, each item (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Rows in levels": shows records inside other records and keeps the columns aligned)
- The rows of a branch come from a server, when somebody opens it (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Rows in levels": closed, open, no children, loading at one level)

### Not when

- There are no columns, only names in names
  
  **Then: [Tree](../parts/tree.md)**. It chooses one thing, and it needs less room.
- What opens is a text or a list, and has not the same columns
  
  **Then: [Open rows](../parts/open-rows.md)**. What is below a row there is as wide as the box.
- No row is in another one
  
  **Then: [Work table](../parts/work-table.md)**. It sorts, and it has ticks and a menu for each row.
- A person compares rows of two branches with each other
  
  **Then: [Work table](../parts/work-table.md)**. One flat list with a column for the branch can be sorted.

**Other components send you here when**

- What opens has its own rows with the same columns (Rather than [Open rows](open-rows.md): its rows stand under each other, as deep as there are levels)
- Each thing has numbers or facts in columns (Rather than [Tree](tree.md): the columns stay under each other in each level)

## How to use it

### Your app gives

- The rows in their order: what is in a row stands right after it
- How deep each row is
- The sums: a closed row shows the sum of what is in it
- A value for each row that no other one has
- The rows of a branch when they come later, and the promise of them, so the component can say that they did not come

**The markup alone, with no script**

table-in-levels.html:

```html
<div data-part="table-in-levels" data-el="table-in-levels">
<div data-el="box">
<table data-el="grid">
<caption>Costs of this year</caption>
<thead><tr><th scope="col">For what</th><th scope="col" data-number>Planned</th><th scope="col" data-number>Spent</th><th scope="col" data-number>Left</th></tr></thead>
<tbody>
<tr data-el="row" data-value="kitchen" aria-level="1" aria-expanded="true"><th scope="row" data-el="name">Kitchen</th><td data-number>9,400</td><td data-number>7,150</td><td data-number>2,250</td></tr>
<tr data-el="row" data-value="flour" aria-level="2" aria-expanded="true"><th scope="row" data-el="name">Flour</th><td data-number>6,200</td><td data-number>4,900</td><td data-number>1,300</td></tr>
<tr data-el="row" data-value="rye" aria-level="3"><th scope="row" data-el="name">Rye</th><td data-number>3,800</td><td data-number>3,100</td><td data-number>700</td></tr>
<tr data-el="row" data-value="spelt" aria-level="3"><th scope="row" data-el="name">Spelt</th><td data-number>2,400</td><td data-number>1,800</td><td data-number>600</td></tr>
<tr data-el="row" data-value="butter" aria-level="2"><th scope="row" data-el="name">Butter</th><td data-number>3,200</td><td data-number>2,250</td><td data-number>950</td></tr>
<tr data-el="row" data-value="vans" aria-level="1" aria-expanded="false"><th scope="row" data-el="name">Vans <span data-el="waits" hidden>On its way</span><span data-el="fault" hidden>It did not come</span></th><td data-number>4,000</td><td data-number>4,380</td><td data-number>−380</td></tr>
<tr data-el="row" data-value="fuel" aria-level="2"><th scope="row" data-el="name">Fuel</th><td data-number>2,600</td><td data-number>2,900</td><td data-number>−300</td></tr>
<tr data-el="row" data-value="repairs" aria-level="2"><th scope="row" data-el="name">Repairs</th><td data-number>1,400</td><td data-number>1,480</td><td data-number>−80</td></tr>
<tr data-el="row" data-value="rent" aria-level="1"><th scope="row" data-el="name">Rent</th><td data-number>12,000</td><td data-number>9,000</td><td data-number>3,000</td></tr>
</tbody>
</table>
</div>
<p data-el="said" role="status" data-done="The rows are there"></p>
</div>
```

## Get the most out of it

### Words

- The caption says what the numbers are: "Costs of this year"
- The name of a row does not say its branch again: "Rye" under "Flour"
- The words of a wait are short, for they stand in the row: "On its way"

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- No sort and no ticks in it
- From the sixth level on a name stands no further in
- All rows are in the page, and each change looks at all of them. With 1,000 rows and more let the branches come when they are opened
- With no script all rows are there, and nothing closes
- No person has tested it with a screen reader

### One row in each row

**Not so.** Each row opens to the same row again. One flat table says it with no press.

table-in-levels.bad-one.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/table-in-levels.css">
<style>table { border-spacing: 0; } th, td { padding: 8px 12px; background: Canvas; border-top: 1px solid; height: 44px; box-sizing: border-box; } [aria-expanded="false"] > :first-child::before { content: "+ "; margin-inline-start: -20px; } [aria-expanded="true"] > :first-child::before { content: "− "; margin-inline-start: -20px; }</style>

<div data-part="table-in-levels" data-el="table-in-levels" id="costs">
<div data-el="box">
<table data-el="grid">
<caption>Bread</caption>
<thead><tr><th scope="col">Bread</th><th scope="col" data-number>Price</th></tr></thead>
<tbody>
<tr data-el="row" data-value="rye" aria-level="1" aria-expanded="false"><th scope="row" data-el="name">Rye</th><td data-number>5.40</td></tr>
<tr data-el="row" data-value="rye-1" aria-level="2"><th scope="row" data-el="name">Rye, one loaf</th><td data-number>5.40</td></tr>
<tr data-el="row" data-value="spelt" aria-level="1" aria-expanded="false"><th scope="row" data-el="name">Spelt</th><td data-number>6.20</td></tr>
<tr data-el="row" data-value="spelt-1" aria-level="2"><th scope="row" data-el="name">Spelt, one loaf</th><td data-number>6.20</td></tr>
</tbody>
</table>
</div>
<p data-el="said" role="status" data-done="The rows are there"></p>
</div>
<script type="module">
import './lib/table-in-levels.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Tree](../parts/tree.md), [Open rows](../parts/open-rows.md), [Work table](../parts/work-table.md), [Table](../parts/table.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | one stop: at the row where one was, or at the first one. From a row it goes on to the buttons and links in it, and then out |
| `ArrowDown, ArrowUp` | the next row that is in view, and the one before; from a cell, the cell under it and over it |
| `ArrowRight` | opens a closed row; on an open one, and on one with nothing in it, into its first cell; from there to the next cell. From right to left it is ArrowLeft |
| `ArrowLeft` | closes an open row; on any other, to the row that it is in; from a cell to the one before, and from the first cell to the row. From right to left it is ArrowRight |
| `Enter, Space` | on a row that opens, or on its first cell: opens or closes it. On a button or a link: what the browser does |
| `Home, End` | the first row, the last one; in a cell: the first cell of the row, the last one |
| `Ctrl+Home, Ctrl+End` | in a cell: the same column in the first row, in the last one |
| `PageDown, PageUp` | ten rows on, ten rows back |

| Gesture | What it does |
|---|---|
| press | on the first cell of a row that opens: opens it or closes it. On another cell: the row has the focus |

- A screen reader hears a table with levels: how deep a row is, whether it is open, and which one of how many
- All rows are one stop of the keyboard, and one goes into the cells and back
- A row that closes round the focus has it
- Rows that come later are told when they are asked for, when they are there, and when they did not come

## What it is made of

### Elements

- **table-in-levels**: any element; it is the component. With an id when the app draws it again in its listener
- **box**: round the table: it scrolls, and not the page
- **grid**: a native table with a caption, a thead and one tbody or more
- **row**: each tr of the tbody, in the order of the page: what is in a row comes right after it. `aria-level` says how deep it is, from "1". `aria-expanded="true"` when it is open, "false" when it is closed and its rows come later. A value of its own in `data-value`
- **name**: the first cell of a row, a th `scope="row"`: its name, and the room before it for the arrow. A field in it does its own work, and stays a stop of the Tab key
- **waits**: optional, in the first cell of a row whose rows come later: the words for that, with hidden
- **fault**: optional, beside waits: the words when they did not come, with hidden
- **said**: optional: an empty p with `role="status"`. A screen reader hears there that rows are on their way, that they did not come, and with `data-done` that they are there

#### Inside

- **`[data-number]`**: on the head and the cells of a column of numbers: they stand at the right

#### Layout

`table-in-levels.css`: the head and the names stay while the box scrolls; a name stands further in with each level, five steps at most. With no script all rows are there

#### The rule

the rows are one native table, so the columns of all levels stand under each other. A closed row hides all that is in it, and what was open in it is open again when it opens. A row that closes round the focus has it. The pattern of the W3C does nothing with Left on a closed row; here it goes to the row above it, as in `tree`

### States

- **rest**: as it is
- **hover**: `row:hover`, and the first cell of a row that opens
- **focus**: `row:focus-visible`, and a cell
- **pressed**: the first cell of a row that opens: `:active`
- **open**: `row[aria-expanded="true"]`
- **closed**: `row[aria-expanded="false"]`
- **on its way**: `row[aria-busy="true"]`
- **failed**: `row[data-failed]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {value, open, item}, at the component, before a row opens or closes. `preventDefault()` keeps it as it is. To bring its rows when it opens: put the promise into detail.until and write the rows after item, each with its `aria-level`. While it runs the row is on its way; when it fails or gives false, the row is closed again and says so, and the next opening asks once more. late: true, when the row is closed or opened again while its rows are on their way: they are asked for already, so do not ask again

### Rules

#### The library never

- makes a row
- adds up the numbers of a branch
- sorts: a sort that knows no levels would tear the branches apart
- keeps which rows were open after the page is gone

#### The library writes

- role on the table, and its name from the caption
- `aria-expanded="false"` on a row that has rows and says nothing; `aria-level` where it is missing; `aria-posinset` and `aria-setsize`
- hidden on the rows, on waits and fault
- `aria-busy` and `data-failed` on a row, when detail.until has a promise
- tabindex on rows, on the cell with the focus, and on buttons and links
- the words of said

#### When your app draws the state (data-controlled)

the app writes all of these, tabindex too. The library sends `partchange` and moves the focus

#### A theme draws

- an arrow that says open or closed, and none where there is nothing to open
- a step to the side for each level, and what joins the rows of a branch
- that a row that opens can be pressed
- that one is on its way, and that one did not come
- a ground for the head and the names, or the cells show through
- a focus mark with 3:1 against the ground, on a row and on a cell
- a height of 44 px or more for a row that opens; 24 or more when dense
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`2811390c`](https://github.com/apcanario/toolkit/commit/2811390c), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

The line "Rows in levels" of docs/plans/ar-17/README.md, and of WAI-ARIA the pattern treegrid. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
