[Lists and data](../components.md#lists-and-data)

# List to select

(In progress)

A list in which one row is chosen, and the page shows what that row is about.

It works, but not each theme draws it yet.

## The component

### Messages, and the one that is open

**Good.** One goes past a message with no harm, and opens it when one wants to.

list-to-select.messages.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/list-to-select.css">
<style>[data-el="item"] { min-height: 52px; padding: 4px 12px; column-gap: 12px; } [aria-selected="true"] { box-shadow: inset 4px 0; font-weight: 600; } main { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; } @media (min-width: 600px) { main { grid-template-columns: 260px minmax(0, 1fr); } }</style>

<main>
<ul data-part="list-to-select" data-el="list-to-select" id="messages" aria-label="Messages">
<li data-el="item" data-value="mill" aria-selected="true"><span data-el="name">Mill Bakery</span> <span data-el="end">9:40</span> <span data-el="about">The oven is here</span></li>
<li data-el="item" data-value="harbour"><span data-el="name">Harbour School</span> <span data-el="end">8:15</span> <span data-el="about">Twelve chairs, or fourteen?</span></li>
<li data-el="item" data-value="garage"><span data-el="name">North Garage</span> <span data-el="end">Sunday</span> <span data-el="about">Paint for the gate</span></li>
</ul>
<section aria-labelledby="from"><h2 id="from">Mill Bakery</h2><p id="text">The oven is here, and it fits through the door.</p></section>
</main>
<script type="module">
import './lib/list-to-select.js';
import { mount } from './lib/core.js';

const TEXTS = { mill: 'The oven is here, and it fits through the door.', harbour: 'We counted again. Do you have fourteen chairs?', garage: 'Two colours, please: red for the gate and grey for the doors.' };
document.getElementById('messages').addEventListener('partchange', ({ detail }) => {
  document.getElementById('from').textContent = detail.item.querySelector('[data-el="name"]').textContent;
  document.getElementById('text').textContent = TEXTS[detail.value];
});
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use List to select from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py list-to-select --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`letters.js`](../try/lib/letters.js)
- [`list-to-select.js`](../try/lib/list-to-select.js)
- [`lib.css`](../try/lib/lib.css)
- [`list-to-select.css`](../try/lib/list-to-select.css)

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

- A list stands beside what it is about: messages and the one that is open, customers and their facts (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "List of rows to select": shows items in one column that a person can open, select or act on)
- A person goes from one to the next and back, and must see at each moment which one it is (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "List to select": one row is chosen)

### Not when

- There are two to seven short values, side by side
  
  **Then: [Choice](../parts/choice.md)**. They need no column of their own.
- Each row leads to a page with an address
  
  **Then: [Row](../parts/row.md)**. That is a link: it opens in a new window too, and the browser knows the way back.
- It is an answer in a form
  
  **Then: [Radio](../parts/radio.md)**. Radios go out with the form and can be required; this value is for the page alone.
- The things lie in folders
  
  **Then: [Tree](../parts/tree.md)**. That one has levels, and this one has none.
- A person compares some facts of each
  
  **Then: [Work table](../parts/work-table.md)**. In columns the same fact stands under the same.
- A person picks some of them, to do one thing with all
  
  **Then: [Pick rows](../parts/pick-rows.md)**. It has ticks, and a line for what can be done.
- Each row has buttons of its own
  
  **Then: [Work table](../parts/work-table.md)**. A screen reader reads a row of this list as one text, and finds no button in it.

**Other components send you here when**

- They stand in a column beside what they are about, and each has a second line (Rather than [Choice](choice.md): a button of a choice has room for one or two words, and an arrow chooses at once)
- There are more than about seven (Rather than [Doors](doors.md): the strips take the room of the open one, and names on their side are slow to read)
- One of the rows is picked, and the page shows it (Rather than [Move by hand](move-by-hand.md): there a press chooses, and here it takes the row in the hand)
- One of the lines is chosen, and the page beside it is about that one (Rather than [Row](row.md): it holds which one is chosen, and one goes through it with the arrows)
- There are no levels (Rather than [Tree](tree.md): a screen reader hears a list there, and not a tree with one level)

## How to use it

### Your app gives

- A name for the list, and a value for each row
- Which one is chosen at the start
- What the page shows for the chosen one
- Which one is chosen next, when the chosen one goes

**The markup alone, with no script**

list-to-select.html:

```html
<ul data-part="list-to-select" data-el="list-to-select" aria-label="Messages">
<li data-el="item" data-value="mill" aria-selected="true"><span data-el="name">Mill Bakery</span> <span data-el="end">9:40</span> <span data-el="about">The oven is here</span></li>
<li data-el="item" data-value="harbour"><span data-el="name">Harbour School</span> <span data-el="end">8:15</span> <span data-el="about">Twelve chairs, or fourteen?</span></li>
<li data-el="item" data-value="garage"><span data-el="name">North Garage</span> <span data-el="end">Sunday</span> <span data-el="about">Paint for the gate</span></li>
<li data-el="item" data-value="clinic"><span data-el="name">West Clinic</span> <span data-el="end">Friday</span> <span data-el="about">Lamps for the hall</span></li>
</ul>
```

## Get the most out of it

### Words

- The name of the row first: a person hears it to the end each time, and a letter leads there
- No word that all names begin with
- A second line of five words or less

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- One row at a time, and no groups in the list
- No button, link or field in a row: what one does with the chosen one stands beside the list
- It sends nothing with a form
- With no script it is a list, and nobody can choose
- No person has tested it with a screen reader

### Names that begin the same

**Not so.** Each row begins with "Order number": a letter leads nowhere, and one hears it with each row.

list-to-select.bad-names.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/list-to-select.css">
<style>[data-el="item"] { min-height: 44px; padding: 4px 12px; } [aria-selected="true"] { box-shadow: inset 4px 0; font-weight: 600; }</style>

<ul data-part="list-to-select" data-el="list-to-select" aria-label="Orders">
<li data-el="item" data-value="1042" aria-selected="true"><span data-el="name">Order number 1042 from Mill Bakery</span></li>
<li data-el="item" data-value="1041"><span data-el="name">Order number 1041 from Harbour School</span></li>
<li data-el="item" data-value="1040"><span data-el="name">Order number 1040 from North Garage</span></li>
</ul>
<script type="module">
import './lib/list-to-select.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Tree](../parts/tree.md), [Two panes](../parts/two-panes.md), [Side panel](../parts/side-panel.md), [Row](../parts/row.md), [Choice](../parts/choice.md), [Move by hand](../parts/move-by-hand.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | one stop: at the chosen one, or at the first |
| `ArrowDown, ArrowUp` | the next one, the one before; at the ends it stops |
| `PageDown, PageUp` | ten rows on, ten rows back |
| `Home, End` | the first one, the last one |
| `Enter, Space` | chooses the one with the focus |
| `a letter` | the next one whose name begins with it; letters that come soon after each other are one word, with its spaces. An accent does not count |

| Gesture | What it does |
|---|---|
| press | on a row: chooses it |

- A screen reader hears the name, the place among all, and if it is chosen
- The keyboard stops one time at the list, at the chosen one
- To go past a row does not choose it, so nothing else on the page changes meanwhile
- A row that goes gives the focus to the one in its place

## What it is made of

### Elements

- **list-to-select**: a ul with a name (`aria-label`, or `aria-labelledby`). It is the component. With an id when the app draws it again in its listener
- **item**: an li: one row, what one sees and presses. Its value in `data-value`. `aria-selected="true"` on the one that is chosen, `aria-disabled="true"` on one that cannot be. No button and no link in it
- **name**: in it: its name, that no other row begins with
- **about**: optional: a second line in small type
- **end**: optional: one short thing at the end of the first line: a day, a sum

#### Limit

- **rows**: 200
- **why**: All of them are in the page, and a person goes through them by eye. With more: a search over it, or a table

#### Layout

`list-to-select.css`. The list scrolls when it has a height

#### The rule

one row is chosen, or none, and the arrows choose nothing: to go past a row must not load it in the app. The W3C allows both. A row that goes gives the focus to the one in its place, and one that is drawn again keeps it. When the chosen row goes, none is chosen: the app says which one comes next

### States

- **rest**: as it is
- **hover**: `item:hover`
- **focus**: `item:focus-visible`
- **pressed**: `item:active`
- **chosen**: `item[aria-selected="true"]`
- **off**: `item[aria-disabled="true"]`: it has the focus as the others, and it is not chosen
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {value, on: true, item}, at the component, before it changes; not when it was chosen already. `preventDefault()` keeps the one of before

### Rules

#### The library never

- makes a node
- chooses more than one
- loads what the row is about
- sends the value with a form

#### The library writes

- role on the component and on the rows
- `aria-selected` and tabindex on the rows

#### When your app draws the state (data-controlled)

the app writes `aria-selected` and tabindex. The library sends `partchange` and moves the focus

#### A theme draws

- that the row under the mouse can be pressed
- the chosen one, in more than its colour
- that one is off
- a focus mark with 3:1 against the ground
- a row of 44 px or more; 24 or more when dense
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`39de7e09`](https://github.com/apcanario/toolkit/commit/39de7e09), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "List of rows to select" of docs/plans/ar-17/README.md, and of WAI-ARIA the pattern listbox. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
