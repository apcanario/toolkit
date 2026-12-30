[Navigation](../components.md#navigation)

# Many tabs

(In progress)

Tabs that are more than the row has room for: the rest is in a menu at its end, and the chosen one is always seen.

It works, but not each theme draws it yet.

## The component

### Ten views of a customer

**Good.** Make the window narrow: the tabs go into the menu, and the chosen one stays.

many-tabs.customer.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/many-tabs.css">

<h1>Mill Bakery</h1>
<div data-part="many-tabs" data-el="many-tabs">
<div data-part="tabs" data-el="tabs" aria-label="Mill Bakery">
<button type="button" data-el="tab" value="facts" aria-controls="of-facts" aria-selected="true">Facts</button>
<button type="button" data-el="tab" value="people" aria-controls="of-people">People</button>
<button type="button" data-el="tab" value="invoices" aria-controls="of-invoices">Invoices</button>
<button type="button" data-el="tab" value="orders" aria-controls="of-orders">Orders</button>
<button type="button" data-el="tab" value="prices" aria-controls="of-prices">Prices</button>
<button type="button" data-el="tab" value="letters" aria-controls="of-letters">Letters</button>
<button type="button" data-el="tab" value="deliveries" aria-controls="of-deliveries">Deliveries</button>
<button type="button" data-el="tab" value="agreements" aria-controls="of-agreements">Agreements</button>
<button type="button" data-el="tab" value="notes" aria-controls="of-notes">Notes</button>
<button type="button" data-el="tab" value="history" aria-controls="of-history">History</button>
</div>
<button type="button" data-el="more" popovertarget="more-tabs" data-away>More</button>
<div data-part="menu" data-el="menu" id="more-tabs" popover>
<button type="button" data-el="item" value="facts">Facts</button>
<button type="button" data-el="item" value="people">People</button>
<button type="button" data-el="item" value="invoices">Invoices</button>
<button type="button" data-el="item" value="orders">Orders</button>
<button type="button" data-el="item" value="prices">Prices</button>
<button type="button" data-el="item" value="letters">Letters</button>
<button type="button" data-el="item" value="deliveries">Deliveries</button>
<button type="button" data-el="item" value="agreements">Agreements</button>
<button type="button" data-el="item" value="notes">Notes</button>
<button type="button" data-el="item" value="history">History</button>
</div>
</div>
<div data-el="panel" id="of-facts">A customer since 2019.</div>
<div data-el="panel" id="of-people" hidden>Two people to write to.</div>
<div data-el="panel" id="of-invoices" hidden>41 invoices, 2 not paid.</div>
<div data-el="panel" id="of-orders" hidden>One order each Monday.</div>
<div data-el="panel" id="of-prices" hidden>Prices of the year 2026.</div>
<div data-el="panel" id="of-letters" hidden>The last letter is of May.</div>
<div data-el="panel" id="of-deliveries" hidden>Each day at six, by the back door.</div>
<div data-el="panel" id="of-agreements" hidden>One agreement, until 2028.</div>
<div data-el="panel" id="of-notes" hidden>Ring before you come.</div>
<div data-el="panel" id="of-history" hidden>The address was changed in March.</div>

<script type="module">
import './lib/many-tabs.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Many tabs from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py many-tabs --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`hang.js`](../try/lib/hang.js)
- [`many-tabs.js`](../try/lib/many-tabs.js)
- [`menu.js`](../try/lib/menu.js)
- [`tabs.js`](../try/lib/tabs.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)
- [`many-tabs.css`](../try/lib/many-tabs.css)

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

- A record has six to twelve views of the same thing, and the window can be narrow (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Tabs that do not fit": lets a person change between related parts of one page without leaving it)
- Which views there are changes with the record or with the person, so nobody knows if they fit (A pattern of [WAI-ARIA: tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/))

### Not when

- There are two to five views with short names, and all fit at 320 px
  
  **Then: [Tabs](../parts/tabs.md)**. A menu that never opens is code for nothing.
- There are more than about twelve, or groups of them
  
  **Then: [Side nav](../parts/side-nav.md)**. Most of them would be in the menu, where nobody sees that they exist.
- Each view is a page with its own address
  
  **Then: [Top bar](../parts/top-bar.md)**. Those are links; its pages fold too when there is no room.
- The entries do a thing and show no panel
  
  **Then: [Toolbar](../parts/toolbar.md)**. A tool changes the thing and not what one sees of it.
- It sets one of many values
  
  **Then: [Select](../parts/select.md)**. It shows no panel, so a list that opens is enough.

**Other components send you here when**

- The parts of the list have names, as the letters or the months (Rather than [Pagination](pagination.md): a person goes to a name; a number says nothing of what is there)
- The names do not fit in one row at 320 px (Rather than [Tabs](tabs.md): this component has no way to scroll or fold a row, so words are cut; that one puts the rest into a menu)

## How to use it

### Your app gives

- A name for the group: the thing that all views are of
- Each tab a second time, as an item of the menu, with the same value
- The panels, each with its id, and hidden on each that is not the first one
- The tabs in the order of their use: the last ones go into the menu first
- A width that comes from the page: a row in a box that is as wide as what is in it has no width

**The markup alone, with no script**

many-tabs.html:

```html
<div data-part="many-tabs" data-el="many-tabs">
<div data-part="tabs" data-el="tabs" aria-label="Mill Bakery">
<button type="button" data-el="tab" value="facts" aria-controls="of-facts" aria-selected="true">Facts</button>
<button type="button" data-el="tab" value="people" aria-controls="of-people">People</button>
<button type="button" data-el="tab" value="invoices" aria-controls="of-invoices">Invoices</button>
<button type="button" data-el="tab" value="orders" aria-controls="of-orders">Orders</button>
<button type="button" data-el="tab" value="prices" aria-controls="of-prices">Prices</button>
<button type="button" data-el="tab" value="letters" aria-controls="of-letters">Letters</button>
</div>
<button type="button" data-el="more" popovertarget="more-tabs" data-away>More</button>
<div data-part="menu" data-el="menu" id="more-tabs" popover>
<button type="button" data-el="item" value="facts">Facts</button>
<button type="button" data-el="item" value="people">People</button>
<button type="button" data-el="item" value="invoices">Invoices</button>
<button type="button" data-el="item" value="orders">Orders</button>
<button type="button" data-el="item" value="prices">Prices</button>
<button type="button" data-el="item" value="letters">Letters</button>
</div>
</div>
<div data-el="panel" id="of-facts">A customer since 2019.</div>
<div data-el="panel" id="of-people" hidden>Two people to write to.</div>
<div data-el="panel" id="of-invoices" hidden>41 invoices, 2 not paid.</div>
<div data-el="panel" id="of-orders" hidden>One order each Monday.</div>
<div data-el="panel" id="of-prices" hidden>Prices of the year 2026.</div>
<div data-el="panel" id="of-letters" hidden>The last letter is of May.</div>
```

## Get the most out of it

### Words

- One word for a tab, two at most, a noun
- The item in the menu has the same words as its tab
- The button says that there is more: "More"

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- Each name is written two times, and the app keeps them equal
- No tab can be closed, added or moved
- A row from side to side: none that stands upright
- An app that draws the choice itself and later (`data-controlled` on the tabs) also brings the focus to the tab
- An arrow shows a panel at once: a panel that loads slowly is loaded for each tab on the way
- Before the script runs the tabs take as many rows as they need, and there is no menu
- No person has tested it with a screen reader

### A row that hides its rest

**Not so.** The names say nothing, so in the menu a person must open one after the other; and two tabs have no item, so they stand in the row while others go.

many-tabs.bad-numbers.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/many-tabs.css">

<h1>Mill Bakery</h1>
<div data-part="many-tabs" data-el="many-tabs">
<div data-part="tabs" data-el="tabs">
<button type="button" data-el="tab" value="v1" aria-controls="of-v1" aria-selected="true">View 1</button>
<button type="button" data-el="tab" value="v2" aria-controls="of-v2">View 2</button>
<button type="button" data-el="tab" value="v3" aria-controls="of-v3">View 3</button>
<button type="button" data-el="tab" value="v4" aria-controls="of-v4">View 4</button>
<button type="button" data-el="tab" value="v5" aria-controls="of-v5">View 5</button>
<button type="button" data-el="tab" value="v6" aria-controls="of-v6">View 6</button>
<button type="button" data-el="tab" value="v7" aria-controls="of-v7">View 7</button>
<button type="button" data-el="tab" value="v8" aria-controls="of-v8">View 8</button>
</div>
<button type="button" data-el="more" popovertarget="more-tabs" data-away>More</button>
<div data-part="menu" data-el="menu" id="more-tabs" popover>
<button type="button" data-el="item" value="v1">View 1</button>
<button type="button" data-el="item" value="v2">View 2</button>
<button type="button" data-el="item" value="v3">View 3</button>
<button type="button" data-el="item" value="v4">View 4</button>
<button type="button" data-el="item" value="v5">View 5</button>
<button type="button" data-el="item" value="v6">View 6</button>
</div>
</div>
<div data-el="panel" id="of-v1">What view 1 shows.</div>
<div data-el="panel" id="of-v2" hidden>What view 2 shows.</div>
<div data-el="panel" id="of-v3" hidden>What view 3 shows.</div>
<div data-el="panel" id="of-v4" hidden>What view 4 shows.</div>
<div data-el="panel" id="of-v5" hidden>What view 5 shows.</div>
<div data-el="panel" id="of-v6" hidden>What view 6 shows.</div>
<div data-el="panel" id="of-v7" hidden>What view 7 shows.</div>
<div data-el="panel" id="of-v8" hidden>What view 8 shows.</div>

<script type="module">
import './lib/many-tabs.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Tabs](../parts/tabs.md), [Menu](../parts/menu.md), [Toolbar](../parts/toolbar.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | one stop for all tabs, then the button of the menu, then the panel |
| `ArrowRight, ArrowLeft` | the next tab, round the end, and its panel: also one that is not seen, which then comes into the row |
| `Home, End` | the first and the last tab |
| `ArrowDown, ArrowUp` | on the button: opens the menu, as the component menu says |

- A screen reader hears all tabs and how many there are, also those that have no room
- An arrow reaches each tab, and the one with the focus is always seen
- After a choice in the menu the focus is at the tab, and its panel is the next stop but one
- An item that is off is found and heard as off

## What it is made of

### Elements

- **many-tabs**: any element; it is the component, a frame round the component tabs and the button of its menu
- **tabs**: the component tabs, with its name (`aria-label`), its tabs and its panels: all that `parts/tabs.json` says is so here
- **tab**: a tab of it, 2 or more, each with a value and its panel (`aria-controls`)
- **panel**: a panel of it, not in the component
- **more**: a native button after the tabs: `popovertarget="<id>"` of the menu, and `data-away` in the markup
- **menu**: the component menu, in the frame, with an item for each tab that may leave the row
- **item**: an item of that menu, with the same value as its tab: it is there when the tab is not seen. A tab with no item stays in the row

#### Layout

`many-tabs.css`: one row, as wide as the page lets it be; no size comes from the tabs. Before the script runs: as many rows as it needs

#### Order

- **tab, more**: left to right, on one line

#### The rule

in the row stand as many of the first tabs as have room, the chosen one, and the one with the focus; the order does not change. The others are in the menu. An item of it clicks its tab: the tab comes into the row and has the focus. When the app refuses, the focus stays at the button. An open menu closes when its items change

### States

- **rest**: as it is
- **hover**: `tab:hover`
- **focus**: `tab:focus-visible`
- **pressed**: `tab:active`
- **chosen**: `tab[aria-selected="true"]`
- **disabled**: `tab:disabled`
- **panel off**: `panel[hidden]`
- **menu open**: `more[aria-expanded="true"]`
- **all fits**: `more[data-away]`
- **not all fits**: `more:not([data-away])`; a tab that is not seen has `data-away`
- **cut**: the chosen tab alone is wider than the row: its name ends with three dots
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: of the component tabs ({value, on, item}), also when a person chose the item in the menu. Listen at the tabs: the menu sends its own first, and it says nothing more

### Rules

#### The library never

- makes a node, or moves one
- writes a word
- changes the order of the tabs
- takes a tab away from a screen reader because there is no room

#### The library writes

- all that the component tabs writes
- `data-row` on the component, `data-away` on a tab that is not seen and on the button when all fit
- `data-asks` on the component, for the moment in which it measures
- hidden and `aria-disabled` on the items

#### When your app draws the state (data-controlled)

the app writes `data-away` and hidden, and so it decides what is in the menu. For the choice alone: `data-controlled` on the component tabs

#### A theme draws

- the room between the tabs, and that they and the button stand in one row
- each state above in each mode; chosen differs in more than its colour, and a choice makes no tab wider
- that the button opens something
- a hit area of 44 by 44 px or more, 24 or more when dense
- a focus mark with 3:1 against the ground
- text at 4.5:1
- no wrap, and nothing for a tab with `data-away`: these are the library's
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`082cd343`](https://github.com/apcanario/toolkit/commit/082cd343), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Tabs that do not fit" of docs/plans/ar-17/README.md, and the pattern tabs of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
