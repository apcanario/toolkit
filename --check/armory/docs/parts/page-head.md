[Layout and overlays](../components.md#layout-and-overlays)

# Page head

(In progress)

The top of one page: its name, how the thing on it stands, and what one can do with it.

It works, but not each theme draws it yet.

## The component

### An invoice that is late

**Good.** One sees that it is late, and the loud button is the answer to that; the others are quiet, and on a phone behind one button.

page-head.invoice.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/breadcrumbs.css">
<link rel="stylesheet" href="./lib/page-head.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-part="page-head"] { gap: 8px 24px; }
[data-el="words"] { gap: 4px 16px; }
[data-el="title"], [data-el="about"] { margin: 0; }
[data-el="actions"], [data-el="fold"]:not([popover]) { gap: 8px; }
[data-el="link"] { padding: 12px 6px; }
[data-el="fold"][popover] button { display: block; width: 100%; }
button { min-width: 44px; min-height: 44px; }
</style>

<main>
<header data-part="page-head" data-el="page-head">
<nav data-part="breadcrumbs" data-el="breadcrumbs" aria-label="Breadcrumb"><ol data-el="path"><li data-el="step"><a data-el="link" href="#invoices">Invoices</a></li><li data-el="step"><a data-el="link" href="#mill">Mill Bakery</a></li></ol></nav>
<div data-el="words"><h1 data-el="title" tabindex="-1">Invoice 1042</h1><span data-part="state" data-el="state" data-kind="fault">Late</span><p data-el="about">1,240 €, due on 14 December</p></div>
<div data-el="actions">
<button type="button" data-part="button" data-el="main" data-kind="main" value="pay">Record payment</button>
<div data-el="fold" id="i-more"><button type="button" data-part="button" data-el="action" value="edit">Edit</button><button type="button" data-part="button" data-el="action" value="remind">Send a reminder</button><button type="button" data-part="button" data-el="action" value="copy">Make a copy</button></div>
<button type="button" data-part="button" data-el="open" popovertarget="i-more" aria-expanded="false" data-away>More</button>
</div>
</header>
<p role="status"></p>
</main>

<script type="module">
import './lib/button.js';
import './lib/breadcrumbs.js';
import './lib/page-head.js';
import { mount } from './lib/core.js';

mount(document);
// one listener for all actions: each of them stands in the page one time
document.querySelector('[data-el="actions"]').addEventListener('click', e => {
  const button = e.target.closest('button[value]');
  if (button) document.querySelector('[role="status"]').textContent = `${button.textContent}: Invoice 1042`;
});
// an app that changes its pages itself brings the focus to the name of the new one: document.querySelector('[data-el="title"]').focus()
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Page head from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button and Breadcrumbs come too: the examples have them. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py page-head button breadcrumbs --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`breadcrumbs.js`](../try/lib/breadcrumbs.js)
- [`button.js`](../try/lib/button.js)
- [`hang.js`](../try/lib/hang.js)
- [`markup.js`](../try/lib/markup.js)
- [`page-head.js`](../try/lib/page-head.js)
- [`plural.js`](../try/lib/plural.js)
- [`room.js`](../try/lib/room.js)
- [`lib.css`](../try/lib/lib.css)
- [`breadcrumbs.css`](../try/lib/breadcrumbs.css)
- [`hang.css`](../try/lib/hang.css)
- [`page-head.css`](../try/lib/page-head.css)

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

- A page is about one thing, as an invoice, that has a state and some actions (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Head of a page: title, state, actions": title, path, state and the main actions of that page)
- An app changes its pages itself, and a person who does not see the screen must hear that another one is there (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Head of a page: title, state, actions": code can move focus to the title)

### Not when

- It is for the whole app: its name, its pages, the search
  
  **Then: [Top bar](../parts/top-bar.md)**. That one is the same on each page, and stays in view.
- It is the head of a box over the page or beside it
  
  **Then: [Dialog](../parts/dialog.md)**. A dialog and a side panel have a name and buttons of their own; a page has one head.
- There are many tools that a person uses again and again
  
  **Then: [Toolbar](../parts/toolbar.md)**. It is one stop of the keyboard, and only what has no room leaves the row.
- There is a name and nothing else
  
  **Then: Nothing here**. A native h1 is enough: with no state and no action there is nothing to put in order.

**Other components send you here when**

- The window is wide, or the page is short (Rather than [Floating button](floating-button.md): there is room for the action at the title, and nothing has to lie over the page)

## How to use it

### Your app gives

- One native h1, with the name that the title of the window has too
- The actions, the one that most people come for first
- A word for the button that holds the others
- The focus to the name after it changed the page: `title.focus()`
- The way back up without the page itself: the name stands right under it

**The markup alone, with no script**

page-head.html:

```html
<header data-part="page-head" data-el="page-head">
<nav data-part="breadcrumbs" data-el="breadcrumbs" aria-label="Breadcrumb">
<ol data-el="path">
<li data-el="step"><a data-el="link" href="#customers">Customers</a></li>
<li data-el="step"><a data-el="link" href="#mill">Mill Bakery</a></li>
</ol>
</nav>
<div data-el="words">
<h1 data-el="title" tabindex="-1">Invoice 1042</h1>
<span data-part="state" data-el="state" data-kind="fault">Late</span>
<p data-el="about">1,240 € for 40 loaves of rye, due on 14 December</p>
</div>
<div data-el="actions">
<button type="button" data-part="button" data-el="main" data-kind="main">Record payment</button>
<div data-el="fold" id="more-acts">
<button type="button" data-part="button" data-el="action">Edit</button>
<button type="button" data-part="button" data-el="action">Send again</button>
<button type="button" data-part="button" data-el="action">Download</button>
</div>
<button type="button" data-part="button" data-el="open" popovertarget="more-acts" aria-expanded="false" data-away>More</button>
</div>
</header>
```

## Get the most out of it

### Words

- The name says which one: "Invoice 1042", and not "Invoice details"
- An action begins with a verb: "Record payment"
- One line under the name, with what one must know first: the sum and the day

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- It goes away with the page: nothing of it stays at the top while one scrolls
- All actions but the main one fold together; it does not keep two of them because two would fit
- The box is no menu for a screen reader: its actions are buttons, and the arrows do nothing
- With no script all actions stand in as many lines as they need
- No person has tested it with a screen reader

### Four loud buttons

**Not so.** Nothing says what one does here most, and with no button for the rest four of them fill half of a phone.

page-head.bad-loud.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/page-head.css">
<style>
[data-el="actions"], [data-el="fold"] { gap: 8px; }
button { min-height: 44px; background: CanvasText; color: Canvas; font-weight: 700; }
</style>

<header data-part="page-head" data-el="page-head">
<div data-el="words"><h1 data-el="title" tabindex="-1">Invoice details</h1></div>
<div data-el="actions">
<button type="button" data-part="button" data-el="main" data-kind="main">PAYMENT</button>
<div data-el="fold" id="l-more"><button type="button" data-part="button" data-el="action">EDIT</button><button type="button" data-part="button" data-el="action">REMINDER</button><button type="button" data-part="button" data-el="action">DELETE</button></div>
</div>
</header>

<script type="module">
import './lib/button.js';
import './lib/page-head.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Breadcrumbs](../parts/breadcrumbs.md), [State](../parts/state.md), [Toolbar](../parts/toolbar.md), [Top bar](../parts/top-bar.md), [Split button](../parts/split-button.md), [Floating button](../parts/floating-button.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: the way up, the main action, the others or their button, and into the open box |
| `Enter, Space` | native: does what the button says; on the button of the box: opens and closes it |
| `Escape` | closes the box, and the focus goes back to its button |

- The name is the heading of the page, and takes the focus from code; a person who goes on by key does not stop at it
- The state is read after the name, in words
- Each action stands in the page one time, also when it is behind the button
- In the open box one goes from action to action, and the focus goes back to the button when it closes

## What it is made of

### Elements

- **page-head**: a native header at the start of the main part of the page. It is the component. One for a page
- **breadcrumbs**: optional: the component breadcrumbs, first in it. The page of now is not in it: the name says it right under it
- **words**: what holds the name, the state and the line under them
- **title**: a native h1: the name of the page
- **state**: optional: the component state, beside the name
- **about**: optional: a p with one line that says what one must know first
- **actions**: optional: what holds the buttons
- **main**: optional: the component button, first in the actions: what one does here most. It never folds
- **fold**: optional: a div with an id, after the main action: the others. With no button (open) they stay in the line
- **action**: a native button, or an a, in it
- **open**: optional: a native button after the fold, with `popovertarget="<id>"` of it, a word of its own, and `data-away` in the markup

#### Layout

`page-head.css`: the way up in its own line; the name, and the actions at the end of its line. When the name would have less than 16 times the size of its letters, the actions go under it. Before the script runs: as many lines as it needs

#### The rule

the actions fold in one go, all but the main one, when they are wider than the head. They are one element in both places. When what has the focus is folded, the focus goes to the button, and back when there is room. An action that is pressed closes the box, but one that opens a box of its own does not. The name is never cut

### States

- **rest**: as it is
- **hover**: `main:hover`, `action:hover`, `open:hover`
- **focus**: `:focus-visible`, the title too
- **pressed**: `:active`
- **disabled**: optional: `:disabled`, or `aria-disabled="true"` on an action
- **busy**: optional: `aria-busy="true"` on an action
- **all fits**: no `fold[popover]`; open has `data-away`
- **folded**: `fold[popover]`; open has no `data-away`
- **open**: `fold:popover-open`; `aria-expanded="true"` at its button
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **click**: native, at each action, in the line and in the box: it is the same button
- **`partchange`**: {open}, at the fold, before its box opens and before it closes. `preventDefault()` stops the opening

### Rules

#### The library never

- makes a node, or moves one
- writes a word
- cuts the name
- stays at the top while the page scrolls

#### The library writes

- tabindex -1 on the title, so that an app which changes its pages itself can bring the focus there: `title.focus()`
- `data-row` on the component
- popover on the fold when it has no room
- `data-away` and `aria-expanded` on the button
- left, top, `--hang-wide`, `--hang-high`, `--hang-at` and `data-hangs` on the open box

#### When your app draws the state (data-controlled)

the app writes all of these, and so it decides what is folded. The library finds the place of an open box, hears Escape and gives the focus back

#### A theme draws

- the name, larger than each other word of the page
- one loud action, and the others quiet
- the box of the fold: `fold[popover]`; a ground, an edge, a padding, and no place
- that the button of the box opens something
- a hit area of 44 by 44 px or more, 24 or more when dense
- a focus mark with 3:1 against the ground, on the name too
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`a1f91368`](https://github.com/apcanario/toolkit/commit/a1f91368), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Head of a page: title, state, actions" of docs/plans/ar-17/README.md. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
