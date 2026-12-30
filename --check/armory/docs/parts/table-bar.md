[Lists and data](../components.md#lists-and-data)

# Table bar

(In progress)

What stands over a table: the search, the tools, how many rows there are, and which filters are on.

It works, but not each theme draws it yet.

## The component

### Filters over a list of invoices

**Good.** Each filter that is on has its words and a cross, and the number is right after each change.

table-bar.invoices.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/toolbar.css">
<link rel="stylesheet" href="./lib/table-bar.css">
<style>[data-el="upper"] { gap: 8px 16px; } [data-el="lower"] { gap: 0 12px; min-height: 44px; } [data-el="tags"] { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; list-style: none; } [data-part="search"] { display: flex; }</style>

<div data-part="table-bar" data-el="table-bar" aria-label="Search and filters of the invoices">
<div data-el="upper">
<form data-part="search" data-el="search" role="search">
<input data-el="input" type="search" aria-label="Find an invoice" placeholder="Name of the customer" autocomplete="off">
<button type="button" data-el="clear" aria-label="Clear the search" hidden>×</button>
</form>
<div data-part="toolbar" data-el="toolbar" aria-label="Tools for the invoices">
<button type="button" data-el="tool" value="late" aria-pressed="false">Late</button>
<button type="button" data-el="tool" value="porto" aria-pressed="false">Porto</button>
<button type="button" data-el="tool" value="export">Export</button>
<button type="button" data-el="more" popovertarget="bar-rest" data-away>More</button>
<div data-part="menu" data-el="menu" id="bar-rest" popover>
<button type="button" data-el="item" value="export">Export</button>
</div>
</div>
</div>
<div data-el="lower">
<p data-el="count">4 invoices</p>
<ul data-el="tags" aria-label="Filters that are on"></ul>
<button type="button" data-el="all-off" hidden>Take all away</button>
</div>
</div>
<ul id="rows"></ul>

<script type="module">
import './lib/button.js';
import './lib/table-bar.js';
import { mount } from './lib/core.js';

const all = [['Mill Bakery', 'late', 'porto'], ['Harbour School', 'late'], ['North Garage', 'porto'], ['West Clinic']];
const bar = document.querySelector('[data-part="table-bar"]'), tags = bar.querySelector('[data-el="tags"]'), input = bar.querySelector('input'), tools = [...bar.querySelectorAll('[data-el="tool"][aria-pressed]')];
const on = () => [...tags.children].map(tag => tag.dataset.value);
function draw() {
  const left = all.filter(([name, ...facts]) => name.toLowerCase().includes(input.value.toLowerCase()) && on().every(value => facts.includes(value)));
  document.getElementById('rows').replaceChildren(...left.map(([name]) => Object.assign(document.createElement('li'), { textContent: name })));
  bar.querySelector('[data-el="count"]').textContent = left.length === all.length ? `${all.length} invoices` : `${left.length} of ${all.length} invoices`;
  for (const tool of tools) tool.setAttribute('aria-pressed', on().includes(tool.value));
}
function put({ value, textContent }) {
  const tag = document.createElement('li');
  Object.assign(tag.dataset, { part: 'tag', el: 'tag', value });
  tag.innerHTML = '<span data-el="words"></span> <button type="button" data-el="remove" aria-label="Remove">×</button>';
  tag.firstChild.textContent = textContent;
  tags.append(tag);
}
bar.addEventListener('click', ({ target }) => {
  if (!tools.includes(target)) return;
  if (on().includes(target.value)) tags.querySelector(`[data-value="${target.value}"]`).remove(); else put(target);
  draw();
});
// a filter goes after the app has heard it, so the rows are drawn in the next task
bar.addEventListener('partchange', () => setTimeout(draw));
bar.addEventListener('submit', e => e.preventDefault());
input.addEventListener('input', draw);
put(tools[0]);
draw();
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Table bar from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py table-bar button --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
- [`hang.js`](../try/lib/hang.js)
- [`menu.js`](../try/lib/menu.js)
- [`search.js`](../try/lib/search.js)
- [`table-bar.js`](../try/lib/table-bar.js)
- [`tag.js`](../try/lib/tag.js)
- [`toolbar.js`](../try/lib/toolbar.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)
- [`table-bar.css`](../try/lib/table-bar.css)
- [`toolbar.css`](../try/lib/toolbar.css)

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

- A person looks for some of many records, by letters and by filters, and must see why the others are not there (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Bar over the table": holds the search, the filters, the settings and the main action that apply to the whole table)
- The table has a main action and some tools of its own, as other columns and a file of it (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Bar over the table": up to five actions and then a menu)

### Not when

- There is a search and nothing else
  
  **Then: [Search](../parts/search.md)**. It says by itself how many there are.
- The tools are for a drawing or a text
  
  **Then: [Toolbar](../parts/toolbar.md)**. There are no rows to count and no filters.
- A person picks the filters
  
  **Then: [Facets](../parts/facets.md)**. Take both: the bar shows what is on, and facets has all the choices with their numbers.
- The tools are for the whole app
  
  **Then: [Top bar](../parts/top-bar.md)**. It stays on each page; this one goes with its table.
- The filter needs an "or", or a person saves it
  
  **Then: [Filter rules](../parts/filter-rules.md)**. It is built from rules, and it is read as one sentence.

**Other components send you here when**

- A person looks for a record, and wants to compare what is found (Rather than [Commands](commands.md): the rows stay and get fewer, and here the list closes with the first choice)
- A few filters are enough, and all of them are true together (Rather than [Filter rules](filter-rules.md): one press for each, and what is on stands there as a tag)
- A person wants to see fewer rows (Rather than [Own columns](own-columns.md): a search and filters take rows away, and not columns)

## How to use it

### Your app gives

- The search and the filters themselves: the bar only tells
- A tag for each filter that is on, with its value, and the way to more of them behind a tool
- How many rows there are in words, after each change
- Where the bar stands over a work table whose wait says the number too: the number in one of the two, or it is heard two times
- A name for the bar that says of what: "Search and filters of the invoices"
- When rows can be ticked: the actions for them in the place that the bar has, no higher than the search and the tools

**The markup alone, with no script**

table-bar.html:

```html
<div data-part="table-bar" data-el="table-bar" aria-label="Search and filters of the invoices">
<div data-el="upper">
<form data-part="search" data-el="search" role="search">
<input data-el="input" type="search" name="q" aria-label="Find an invoice" placeholder="Name or number" value="mill" autocomplete="off" enterkeyhint="search">
<button type="button" data-el="clear" aria-label="Clear the search"></button>
</form>
<div data-part="toolbar" data-el="toolbar" aria-label="Tools for the invoices">
<button type="button" data-part="button" data-el="tool" value="filter">Filters</button>
<button type="button" data-part="button" data-el="tool" value="columns">Columns</button>
<button type="button" data-part="button" data-el="tool" value="export">Export</button>
<button type="button" data-part="button" data-el="more" popovertarget="bar-rest" data-away>More</button>
<div data-part="menu" data-el="menu" id="bar-rest" popover>
<button type="button" data-el="item" value="columns">Columns</button>
<button type="button" data-el="item" value="export">Export</button>
</div>
</div>
</div>
<div data-el="lower">
<p data-el="count">12 of 500 invoices</p>
<ul data-el="tags" aria-label="Filters that are on">
<li data-part="tag" data-el="tag" data-value="late"><span data-el="words">Late</span><button type="button" data-el="remove" aria-label="Remove"></button></li>
<li data-part="tag" data-el="tag" data-value="porto"><span data-el="words">Porto</span><button type="button" data-el="remove" aria-label="Remove"></button></li>
</ul>
<button type="button" data-el="all-off">Take all away</button>
</div>
</div>
```

## Get the most out of it

### Words

- How many of how many: "12 of 500 invoices", and "500 invoices" with no filter
- A filter in the words of its choice: "Late", "Harbourtown"
- "Take all away" and not "Reset"
- One word for a tool; the main action says what comes: "New invoice"

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- It filters nothing
- Filters with no room take more lines, and the table goes down: on a phone from the second one. There is no "+3"
- The actions for ticked rows are not in it, only their place
- No person has tested it with a screen reader

### A number on a button

**Not so.** "Filters 2" does not say which two: a person thinks that the other invoices are lost. And nothing says how many are left.

table-bar.bad-number.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/toolbar.css">
<link rel="stylesheet" href="./lib/table-bar.css">

<div data-part="table-bar" data-el="table-bar" aria-label="Table">
<div data-el="upper">
<div data-part="toolbar" data-el="toolbar" aria-label="Tools">
<button type="button" data-el="tool" value="filter">Filters 2</button>
<button type="button" data-el="tool" value="reset">Reset</button>
</div>
</div>
<div data-el="lower"><p data-el="count">Filters are on</p></div>
</div>

<script type="module">
import './lib/table-bar.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Own columns](../parts/own-columns.md), [Work table](../parts/work-table.md), [Search](../parts/search.md), [Toolbar](../parts/toolbar.md), [Tag](../parts/tag.md), [Facets](../parts/facets.md), [Table](../parts/table.md), [Filter rules](../parts/filter-rules.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | the search, its button, the tools as one stop, each filter that can go, all-off |
| `Escape` | in the search: empties it, as `search` says |
| `ArrowRight, ArrowLeft` | from tool to tool, as `toolbar` says |
| `Enter, Space` | a button (native) |
| `Delete, Backspace` | on the button of a filter: takes it away, as `tag` says |

- How many rows there are is heard after each change, with all of its words
- The search is a place that a screen reader can go to, and the bar is a group with a name
- After the last filter is gone the focus is on the number of rows, and a person goes on from there
- All tools are one stop

## What it is made of

### Elements

- **table-bar**: any element; it is the component, with a name (`aria-label`) that says of what
- **upper**: the first line: the search, the tools, instead. It can lack each of them
- **search**: optional: the component `search`. Its input can have its name in `aria-label`
- **toolbar**: optional: the component `toolbar`: the filters, the columns, the main action. Five at most in the row, the rest in its menu
- **instead**: optional: any element with a name (`aria-label`) and with hidden in the markup: what can be done with the ticked rows, no higher than the search and the tools, or the table moves. With no hidden it stands in the place of the search and the tools
- **lower**: the second line, always there: count, tags, all-off
- **count**: how many rows there are, in words: the app writes it
- **tags**: optional: a ul with a name (`aria-label`), for one component `tag` for each filter that is on, with a `data-value`
- **all-off**: optional: a native button that takes away each filter that can go. It shows from two of them on

#### Layout

`table-bar.css`, and `toolbar.css` and `hang.css` with it. 600 px or wider: the search and the tools beside each other; less: one under the other

#### Order

- **upper, lower**: as one reads: one under the other

#### The rule

a filter that goes gives the focus to the one in its place, also when the app takes it out later or draws all of them again. What else goes with the focus on it gives it to count, which says what is there now: the last filter, all-off, and instead when it goes. When instead comes while the focus is in the search or on a tool, instead takes it. The app that moved the focus itself keeps it

### States

- **rest**: as it is
- **hover**: clear, all-off, a tool, the button of a tag: `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **no filter or one**: `all-off[hidden]`
- **rows are ticked**: `instead:not([hidden])`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more. As dense as the table under it

### Events

- **`partchange`**: {clear: true, values, item} on the component, before all filters go; `preventDefault()` leaves them. One filter that goes is told by its tag ({value, on: false, item}), an emptied search by `search` ({value: ""}): look at e.target
- **input, submit**: native, of the search
- **click**: native, of a tool

### Rules

#### The library never

- searches, filters or counts
- makes a tag or writes a word
- shows or hides instead: the app does, or the component for the ticked rows

#### The library writes

- role group on the component, role status on count
- hidden on all-off
- tabindex -1 on count and on instead, when they take the focus

#### When your app draws the state (data-controlled)

the app writes hidden on all-off, takes the filters out and moves the focus. The components in the bar have their own `data-controlled`

#### A theme draws

- the search, the tools, the count and the filters so that each is told from the others
- the room between them; the lower line as high with no filter as with one
- a ground of its own for instead when it needs one: what it stands over is not seen
- a focus mark with 3:1 on count too
- text at 4.5:1; 44 by 44 px or more for each control, 24 or more when dense
- what `search`, `toolbar`, `menu` and `tag` ask for

### Status

- **State**: (In progress)
- **Since**: [`13ff370b`](https://github.com/apcanario/toolkit/commit/13ff370b), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Bar over the table" of docs/plans/ar-17/README.md; the actions that take the place of the tools are of Carbon (data table, batch actions). No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
