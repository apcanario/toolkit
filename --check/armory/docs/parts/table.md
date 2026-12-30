[Lists and data](../components.md#lists-and-data)

# Table

(Done)

Facts about some things in columns, so that a person can compare them.

It works, each theme draws it, and no change is planned.

## The component

### A week in five lines

**Good.** The names stay when it scrolls to the side, the numbers stand under each other, and each head sorts.

table.week.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/table.css">
<style>th, td { padding: 8px 12px; background: Canvas; }</style>

<div data-part="table" data-el="table" style="max-height: 240px">
<table data-el="grid">
<caption>This week</caption>
<thead><tr>
<th scope="col" aria-sort="ascending"><button type="button">Thing</button></th>
<th scope="col"><button type="button">Day</button></th>
<th scope="col" data-number><button type="button">Minutes</button></th>
</tr></thead>
<tbody>
<tr><th scope="row">Long run</th><td data-value="6">Saturday</td><td data-number>95</td></tr>
<tr><th scope="row">Read</th><td data-value="7">Sunday</td><td data-number>40</td></tr>
<tr><th scope="row">Stretch</th><td data-value="1">Monday</td><td data-number>15</td></tr>
<tr><th scope="row">Swim</th><td data-value="3">Wednesday</td><td data-number>50</td></tr>
<tr><th scope="row">Write</th><td data-value="2">Tuesday</td><td data-number>120</td></tr>
</tbody>
</table>
</div>

<script type="module">
import './lib/table.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Table from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py table --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`table.js`](../try/lib/table.js)
- [`lib.css`](../try/lib/lib.css)
- [`table.css`](../try/lib/table.css)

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

- The same facts about some things stand under each other, and a person compares them (Seen in [2026-12-23-components.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/2026-12-23-components.md), comparison table: portfolio compares in columns)

### Not when

- There is one fact for each thing
  
  **Then: [Row](../parts/row.md)**. A list is read faster, and it fits on a phone.
- Each thing needs a sentence or a picture
  
  **Then: [Card](../parts/card.md)**. A sentence makes a column that nobody can read.
- A person changes the values in it
  
  **Then: [Cells to edit](../parts/cells-to-edit.md)**. One types in the cells there, and the arrows go from one to the next.
- How the numbers went over a time is the point
  
  **Then: [Chart](../parts/chart.md)**. A line shows it at once, and the chart has this table below it.
- It is only there to put things beside each other
  
  **Then: Nothing here**. That is a layout: a screen reader counts its rows and columns.
- It is a drawing and has no rows and columns
  
  **Then: [Wide](../parts/wide.md)**. A drawing has no head that must stay in view.

**Other components send you here when**

- The numbers of some things are compared (Rather than [Card](card.md): in cards no two numbers stand in one column)
- It is a table (Rather than [Wide](wide.md): there the head and the names stay in view while the rows go under them; a frame moves all of it away)
- A person looks for one number, or compares two of them exactly (Rather than [Chart](chart.md): on a line one sees about how much, and in a table how much)
- Parts of a whole that change by a little, as shares of 24 and 26 in a hundred (Rather than [Chart](chart.md): in a pile only the one on the ground begins at 0, so a person cannot compare the others by eye)
- There are many numbers, and a person compares them (Rather than [Large number](large-number.md): there the digits stand under each other, and seven large numbers are none)
- There are three or four columns (Rather than [Own columns](own-columns.md): all of them fit, and the box would be larger than the table)
- A person compares two records or more (Rather than [Record facts](record-facts.md): there the same fact stands in one column)
- There are two facts or more for each, and a person compares them (Rather than [Row](row.md): a table says which number is what, and a screen reader reads the head of the column)
- It is a small table that is only read, and it is there from the start (Rather than [Work table](work-table.md): no menu, no wait: less code for the same picture)
- The states are numbers or words (Rather than [Compare](compare.md): two columns say the difference, and can be read aloud)
- The words are the main thing, and one compares them (Rather than [Picture row](picture-row.md): in a table the numbers stand under each other)
- A cell holds words or a number (Rather than [Step grid](step-grid.md): a step has place for one short sign)

## How to use it

### Your app gives

- A native table with a caption, a head for each column, and th `scope="row"` on the first cell of a row
- `data-number` on the head and the cells of a column of numbers
- A height for the box, when the head must stay in sight: max-height on the component
- A button in each head that sorts, and `aria-sort` on the one that it is sorted by now
- `data-value` on a cell that is sorted by something else than its words: a date, a day, "1 h 20"
- The file `table.css` of the library: the layout is there

**The markup alone, with no script**

table.html:

```html
<div data-part="table" data-el="table">
<table data-el="grid">
<caption>This week</caption>
<thead><tr><th scope="col" aria-sort="ascending"><button type="button">Thing</button></th><th scope="col"><button type="button">Day</button></th><th scope="col" data-number><button type="button">Minutes</button></th><th scope="col" data-number><button type="button">Times</button></th></tr></thead>
<tbody>
<tr><th scope="row">Long run</th><td data-value="6">Saturday</td><td data-number>95</td><td data-number>1</td></tr>
<tr><th scope="row">Read</th><td data-value="7">Sunday</td><td data-number>40</td><td data-number>2</td></tr>
<tr><th scope="row">Stretch</th><td data-value="1">Monday</td><td data-number>15</td><td data-number>5</td></tr>
<tr><th scope="row">Swim</th><td data-value="3">Wednesday</td><td data-number>50</td><td data-number>1</td></tr>
<tr><th scope="row">Write</th><td data-value="2">Tuesday</td><td data-number>120</td><td data-number>4</td></tr>
</tbody>
</table>
</div>
```

## Get the most out of it

### Words

- The caption says what it is: "This week"
- The first column has the names: a person reads from there
- The unit is in the head and not in each cell: "Minutes"
- One or two words for a head

### Limits

- No public app runs on this component yet
- On a phone it scrolls to the side: with more than about five columns a person loses the place
- One row of heads, and no cell over two rows or columns when it can be sorted
- Some hundred rows: it draws all of them, and a sort of 500 rows of 20 columns takes 0.2 to 0.3 s. `work-table` is made for them
- The themes are not tested from right to left
- No person has tested it with a screen reader

### Days in the order of their letters

**Not so.** With no `data-value` Friday comes before Monday.

table.bad-days.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/table.css">
<style>th, td { padding: 8px 12px; background: Canvas; }</style>

<div data-part="table" data-el="table" style="max-height: 240px">
<table data-el="grid">
<caption>This week</caption>
<thead><tr>
<th scope="col"><button type="button">Thing</button></th>
<th scope="col" aria-sort="ascending"><button type="button">Day</button></th>
<th scope="col" data-number><button type="button">Minutes</button></th>
</tr></thead>
<tbody>
<tr><th scope="row">Stretch</th><td>Monday</td><td data-number>15</td></tr>
<tr><th scope="row">Long run</th><td>Saturday</td><td data-number>95</td></tr>
<tr><th scope="row">Read</th><td>Sunday</td><td data-number>40</td></tr>
<tr><th scope="row">Write</th><td>Tuesday</td><td data-number>120</td></tr>
<tr><th scope="row">Swim</th><td>Wednesday</td><td data-number>50</td></tr>
</tbody>
</table>
</div>

<script type="module">
import './lib/table.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Cells to edit](../parts/cells-to-edit.md), [Huge table](../parts/huge-table.md), [Row](../parts/row.md), [Card](../parts/card.md), [Work table](../parts/work-table.md), [Record facts](../parts/record-facts.md)

## Keys and access

| Key | What it does |
|---|---|
| `the arrows` | scroll the box when it has the focus (native) |
| `Enter, Space` | sort by this column; a second time turns the order (native) |

- The caption is the name of the table and of the box that scrolls
- A cell is heard with its head and the name of its row
- The box can be scrolled with the keyboard
- The order is heard on the head: up or down

## What it is made of

### Elements

- **table**: the box that scrolls; it is the component
- **grid**: a native table in it

#### Inside

- **caption**: the name of the table
- **thead `th[scope="col"]`**: a head. With a button in it the column can be sorted
- **tbody `th[scope="row"]`**: the first cell of a row: its name
- **`[data-number]`**: on the head and the cells of a column of numbers: they stand at the right
- **`[data-value]`**: optional: what a cell is sorted by, when its words are no number or have another order
- **tfoot**: optional: a sum. It is not sorted

#### Layout

`table.css`, one for all themes: the box scrolls and not the page, the head stays on top, the first column stays at its side, numbers stand at the right. The box needs a height, or the page scrolls and the head goes with it

#### At 360

nothing is left out and nothing is folded: the names stay, and the other columns go under them

### States

- **rest**: as it is
- **sorted up**: `th[aria-sort="ascending"]`
- **sorted down**: `th[aria-sort="descending"]`
- **hover**: th `button:hover`
- **focus**: th `button:focus-visible`
- **pressed**: th `button:active`
- **focus of the box**: `:focus-visible`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **click**: native
- **`partchange`**: {column, order}, before the rows move. `preventDefault()` leaves the order to the app: for rows that are not all in the page

### Rules

#### The library never

- reads a date or a unit out of the words: write `data-value`
- hides a column
- sorts a table with cells over two rows or columns

#### The library writes

- tabindex 0, role region and the name on the box
- `aria-sort` on the heads
- the order of the rows

#### When your app draws the state (data-controlled)

the app writes `aria-sort` and the rows

#### A theme draws

- a ground for the head and for the first column: the rows go under them
- which column is sorted, and which way, without colour
- a line between the rows, or air
- a head with a button: 44 px high
- a focus mark with 3:1 against the ground
- text at 4.5:1

### Status

- **State**: (Done)
- **Since**: [`ffec0da`](https://github.com/apcanario/toolkit/commit/ffec0da), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)
- Version 0.1.0 (2026-12-25)

## Themes

- **Drawn in**: minimal, esc, ram, wado, rdr, academy, rstr, rlx, grv, portfolio, rcl, fantasy, scifi, eightbit, tube

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
