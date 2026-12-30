[Layout and overlays](../components.md#layout-and-overlays)

# Side panel

(In progress)

More about one thing at the side, while the page beside it stays in use.

It works, but not each theme draws it yet.

## The component

### Customers, one after the other

**Good.** Press a row and then another one: the panel changes and the list never goes away.

side-panel.customers.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/side-panel.css">

<div data-el="frame">
<div data-el="page">
<ul>
<li><button type="button" data-part="button" data-el="opener" id="row-mill" data-opens="customer">Mill Bakery</button></li>
<li><button type="button" data-part="button" data-el="opener" id="row-north" data-opens="customer">North Garage</button></li>
<li><button type="button" data-part="button" data-el="opener" id="row-lake" data-opens="customer">Lake School</button></li>
</ul>
</div>
<dialog data-part="side-panel" data-el="side-panel" id="customer" data-side="(min-width: 700px)">
<div data-el="head"><h2 data-el="heading">Mill Bakery</h2><button type="button" data-el="close" aria-label="Close">✕</button></div>
<div data-el="body"><p data-el="text">A customer since 2019. 41 invoices, 2 not paid.</p></div>
</dialog>
</div>

<script type="module">
import './lib/button.js';
import './lib/side-panel.js';
import { mount } from './lib/core.js';

const panel = document.querySelector('#customer');
const about = { 'row-mill': 'A customer since 2019. 41 invoices, 2 not paid.', 'row-north': 'A customer since March. 3 invoices, all paid.', 'row-lake': 'A customer since 2022. One invoice each month.' };
// each row that is pressed: what is in the panel is the app's
panel.addEventListener('partchange', e => {
  if (!e.detail.open) return;
  panel.querySelector('[data-el="heading"]').textContent = e.detail.item.textContent;
  panel.querySelector('[data-el="text"]').textContent = about[e.detail.item.id];
});
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Side panel from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py side-panel button --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
- [`sheet.js`](../try/lib/sheet.js)
- [`side-panel.js`](../try/lib/side-panel.js)
- [`lib.css`](../try/lib/lib.css)
- [`side-panel.css`](../try/lib/side-panel.css)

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

- A person goes through a list and looks at one row after the other (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Panel at the right that leaves the page in use": Panel from the right side for details or a short task, while the page stays in view)
- A short task needs what stands in the page: a note about what one reads there (Seen in [plan.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/plan.md), slice 5: the panel leaves the page in use)

### Not when

- A person must answer before anything goes on
  
  **Then: [Dialog](../parts/dialog.md)**. Nobody has to look at a panel: the page beside it goes on.
- The page is needed only when the box is closed again, on each screen
  
  **Then: [Sheet](../parts/sheet.md)**. It covers the page, and gives the task all of the room.
- A line or two are enough
  
  **Then: [Disclosure](../parts/disclosure.md)**. They open under their row, and nothing gets narrower.
- What is in it has links from page to page
  
  **Then: [Trail reader](../parts/trail-reader.md)**. That one knows the way back, and the place in each page.
- It is the way through the app
  
  **Then: [Side nav](../parts/side-nav.md)**. That one is always there, and says which page is open.
- It is settings that one filters a list with
  
  **Then: [Facets](../parts/facets.md)**. It counts what is left, and writes it for an address.
- The details are as long as a page, or somebody sends their address
  
  **Then: [Link](../parts/link.md)**. A page has an address and the whole width.

**Other components send you here when**

- The page must stay in use: a person looks from the list to the details and back (Rather than [Dialog](dialog.md): this box covers the page, and nothing under it can be pressed)
- A person looks at one row of a list after the other (Rather than [Sheet](sheet.md): it stands beside the list, and the list stays in use)
- The second pane comes for one thing and goes again (Rather than [Two panes](two-panes.md): it has a way to close it, and gives the page its width back by itself)
- A change asks for more than one value of a record (Rather than [Cells to edit](cells-to-edit.md): a form beside the table has room for all of them, and saves them together)
- A person looks at one record at a time, and works in it (Rather than [Open rows](open-rows.md): the rows stay where they are, and there is room for a form)

## How to use it

### Your app gives

- One frame with the page and the panel in it, and nothing else
- What is in the panel: write it in `partchange`, for the row in item
- At which width there is room for both
- An id for each row that opens it, when the list is drawn again
- What happens to words that were typed when another row takes the panel over: keep them, or say no
- A table or a list that still works when it gets narrower

**The markup alone, with no script**

side-panel.html:

```html
<div data-el="frame">
<div data-el="page">
<button type="button" data-part="button" data-el="opener" id="row-mill" data-opens="about-one">Mill Bakery</button>
<button type="button" data-part="button" data-el="opener" id="row-north" data-opens="about-one">North Garage</button>
<button type="button" data-part="button" data-el="opener" id="row-lake" data-opens="about-one">Lake School</button>
</div>
<dialog data-part="side-panel" data-el="side-panel" id="about-one" data-side="(min-width: 900px)">
<div data-el="head"><h2 data-el="heading">Mill Bakery</h2><button type="button" data-el="close" aria-label="Close"></button></div>
<div data-el="body"><p data-el="text">A customer since 2019. 41 invoices, 2 not paid.</p></div>
<div data-el="foot"><button type="button" data-part="button" data-el="act">Write to them</button></div>
</dialog>
</div>
```

## Get the most out of it

### Words

- The heading is the name of the thing, the same as in its row
- The act says what it does with that thing: "Write to them"
- No word for the cross but its name for a screen reader: "Close"

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- The focus goes into the panel with each row: who only wants to look goes back with one key
- Nothing says aloud that the words in it changed while the focus is in the page
- A person cannot drag it wider
- In a shadow root the page behind can still scroll when it lies over it: write the rule of `side-panel.css` for the page yourself
- With no script it does not open
- No person has tested it with a screen reader

### A question at the side

**Not so.** It asks if something may be deleted, and nothing stops the person from going on: a question belongs into a dialog.

side-panel.bad-question.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/side-panel.css">

<div data-el="frame">
<div data-el="page"><button type="button" data-part="button" data-el="opener" data-opens="sure">Delete Mill Bakery</button></div>
<dialog data-part="side-panel" data-el="side-panel" id="sure" data-side="(min-width: 700px)">
<div data-el="head"><h2 data-el="heading">Delete Mill Bakery?</h2><button type="button" data-el="close" aria-label="Close">✕</button></div>
<div data-el="body"><p data-el="text">Its 41 invoices go away too.</p></div>
<div data-el="foot"><button type="button" data-part="button" data-el="act">Delete it</button></div>
</dialog>
</div>

<script type="module">
import './lib/button.js';
import './lib/side-panel.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[List to select](../parts/list-to-select.md), [Open rows](../parts/open-rows.md), [Two panes](../parts/two-panes.md), [Dialog](../parts/dialog.md), [Sheet](../parts/sheet.md), [Trail reader](../parts/trail-reader.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: the panel comes after the page. Over the page it goes round in the panel |
| `Escape` | closes it when the focus is in it; in the page Escape is of the page. A dialog, a menu or a list over it closes first |
| `Enter, Space` | native, on an opener: opens it; on the same one again: closes it |

- A screen reader hears a dialog with the name of its heading, and still finds the page beside it
- A row says that it opens something, and if it is open now
- Who closes it with a key is back at the row that they came from
- Where there is no room beside the page it holds the focus, so nobody is lost behind it

## What it is made of

### Elements

- **frame**: any element with the page and the panel in it, and nothing else: it puts them in one row. Not in the component
- **page**: what stays in use: an element of the frame, before the panel. Not in the component
- **side-panel**: a native dialog with an id, after the page; it is the component
- **head**: holds the heading and a close button. It stays in view
- **heading**: h2 or h3: it names the panel, and the focus goes there
- **body**: what it says: it scrolls when there is no room
- **text**: optional: a p in the body
- **foot**: optional: the buttons. It stays in view
- **close**: a native button, 1 or more, with `aria-label` when it is a cross
- **act**: optional: a native button in the foot

#### What opens it

any button with `data-opens="<id>"`: one for each row of a list, each with an id when the app draws the list again. From your own code: show(panel, opener) and `hide(panel)` of `side-panel.js`

#### Takes

- **`data-side`**: optional: a media query, "(min-width: 900px)". Where it is true the panel stands beside the page; else it lies over the page, and then it holds the focus. With none it always stands beside the page
- **autofocus**: optional, on one element in it: the focus goes there and not to the heading

#### Layout

`side-panel.css`: beside the page 360 px (`--wide`), and never more than 62 % of the frame; the page gets the rest. It stays in view while the page scrolls, under `--side-panel-top`. Over the page it is as high as the window, at the side where a line ends, and as wide as a phone

#### The rule

it opens with the focus on its heading. When it closes, the focus goes back to the opener that was pressed last, but only when it was in the panel. When the width of the window changes its place it stays open, with what was typed, how far it was scrolled and the focus; while a dialog is over it, it waits with that until the dialog is closed

### States

- **closed**: `:not([open])`
- **open**: `[open]`
- **beside the page**: `[open]``:not(:modal)`
- **over the page**: `:modal`
- **opening**: @starting-style, over the page
- **backdrop**: ::backdrop, over the page
- **of this row**: `opener[aria-expanded="true"]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {open: true, item: the opener} before it opens, and when another opener takes it over: write there what is in it. {open: false} before it closes. `preventDefault()` stops it
- **close**: native, a moment after it closed. A change of its place sends none

### Rules

#### The library never

- covers the page where there is room
- says what is in it
- keeps it open from one visit to the next
- adds a scrim element

#### The library writes

- `aria-labelledby` on the component, `tabindex="-1"` on the heading
- closedby
- `aria-haspopup` and `aria-expanded` on the openers

#### When your app draws the state (data-controlled)

the app opens, closes and moves it, and writes `aria-expanded`. The library sends `partchange` and, over the page, keeps the focus inside

#### A theme draws

- the panel: a ground, and an edge to the page
- over the page: a ground that nothing shines through, and the ::backdrop
- a line, or room, between the head, the body and the foot
- the cross in the head: the button is empty
- which row it is open for: `opener[aria-expanded="true"]`, in more than its colour
- a hit area of 44 by 44 px or more, 24 or more when dense
- a focus mark with 3:1 against the ground, also on the heading
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`99e57a7a`](https://github.com/apcanario/toolkit/commit/99e57a7a), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Panel at the right that leaves the page in use" of docs/plans/ar-17/README.md. WAI-ARIA has no pattern for it. No app has it yet. It stands on the component sheet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
