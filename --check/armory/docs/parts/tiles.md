[Layout and overlays](../components.md#layout-and-overlays)

# Tiles

(Done)

A few things side by side; one tap opens the whole of one in the same page, under all of them.

It works, each theme draws it, and no change is planned.

## The component

### Three things of a shop

**Good.** The row stays whole, the pictures are equal squares, and the panel comes under it at its full width.

tiles.shop.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<style>
.row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.row [data-el="tile"] { display: flex; flex-direction: column; gap: 6px; padding: 6px; font: inherit; }
.row [data-el="tile"] img { display: block; width: 100%; height: auto; aspect-ratio: 1; object-fit: cover; } /* equal squares, whatever the files are */
.row [aria-expanded="true"] { outline: 3px solid; }
.place { grid-column: 1 / -1; display: grid; grid-template-rows: 0fr; transition: grid-template-rows .35s; }
.place[data-open] { grid-template-rows: 1fr; }
.place > * { min-height: 0; overflow: hidden; }
.place [data-el="close"] { min-height: 44px; min-width: 44px; }
@media (prefers-reduced-motion: reduce) { .place { transition: none; } }
</style>

<div data-part="tiles" data-el="tiles" class="row">
<button type="button" data-el="tile" value="tent" aria-controls="shop-tent" aria-expanded="false"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E" alt="" width="800" height="800"><span data-el="name">Tent</span></button>
<button type="button" data-el="tile" value="stove" aria-controls="shop-stove" aria-expanded="false"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 6 8'%3E%3Cpath fill='%23dfe3e0' d='M0 0h6v8h-6z'/%3E%3Cpath fill='%235b6770' d='M1.5 5.4h3v1h-3z'/%3E%3Cpath fill='%23a9b4b8' d='M2 3h2v2.2H2z'/%3E%3Cpath fill='%23c2641d' d='M3 5.3l.4-.5h-.8z'/%3E%3Cpath fill='%235b6770' d='M1.8 2.7h2.4v0.3h-2.4z'/%3E%3C/svg%3E" alt="" width="800" height="800"><span data-el="name">Stove</span></button>
<button type="button" data-el="tile" value="lamp" aria-controls="shop-lamp" aria-expanded="false"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 6 6'%3E%3Cpath fill='%232d3a52' d='M0 0h6v6h-6z'/%3E%3Ccircle cx='3' cy='3.1' r='1.7' fill='%234a5570'/%3E%3Cpath fill='%23f0b75e' d='M2.2 2.2h1.6v2H2.2z'/%3E%3Cpath fill='%23e2dccf' d='M2 1.8h2v0.4h-2z'/%3E%3Cpath fill='%23e2dccf' d='M2 4.2h2v0.5h-2z'/%3E%3C/svg%3E" alt="" width="800" height="800"><span data-el="name">Lamp</span></button>
<div data-el="place" class="place">
<article data-el="panel" id="shop-tent" aria-labelledby="shop-tent-title" hidden><h3 data-el="title" id="shop-tent-title">Tent</h3><p data-el="text">For two, 1.4 kg. It stands in five minutes.</p><button type="button" data-part="button" data-el="close">Close</button></article>
<article data-el="panel" id="shop-stove" aria-labelledby="shop-stove-title" hidden><h3 data-el="title" id="shop-stove-title">Stove</h3><p data-el="text">Boils a litre in four minutes.</p><button type="button" data-part="button" data-el="close">Close</button></article>
<article data-el="panel" id="shop-lamp" aria-labelledby="shop-lamp-title" hidden><h3 data-el="title" id="shop-lamp-title">Lamp</h3><p data-el="text">Forty hours of light, and a hook.</p><button type="button" data-part="button" data-el="close">Close</button></article>
</div>
</div>

<script type="module">
import './lib/tiles.js';
import { mount } from './lib/core.js';

// on a phone the panel can open under the screen: the app goes to it. In the listener it is not there yet, in the next moment it is.
// The place opens in a motion, and has no height before its end: who goes there sooner stops at the first line
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelector('[data-part="tiles"]').addEventListener('partchange', e => {
  if (e.target !== e.currentTarget) return; // a component in a panel tells its own change
  const { open, item } = e.detail, panel = document.getElementById(item.getAttribute('aria-controls'));
  if (open) queueMicrotask(async () => {
    await Promise.allSettled(panel.parentElement.getAnimations().map(motion => motion.finished));
    if (item.getAttribute('aria-expanded') === 'true') panel.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
  });
});
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Tiles from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py tiles --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`tiles.js`](../try/lib/tiles.js)
- [`lib.css`](../try/lib/lib.css)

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

- A small shop shows all its products at a glance, and a person reads one at a time and does not leave the page (Seen in [shomen-sports index.html](https://github.com/apcanario/shomen-sports/blob/0722cd5/index.html): #produtos, four tiles and one .sheet under them with four products)
- A button shows and hides a section that does not stand next to it (A pattern of [WAI-ARIA: disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/))

### Not when

- The panel comes right under its own button
  
  **Then: [Disclosure](../parts/disclosure.md)**. The browser has that component, and it works with no script.
- One panel must always show
  
  **Then: [Tabs](../parts/tabs.md)**. Here a second tap closes it, and then nothing is open.
- It sets a value
  
  **Then: [Choice](../parts/choice.md)**. An open panel is no value, and a value that a second tap takes away surprises.
- A person must finish something before the page goes on
  
  **Then: [Sheet](../parts/sheet.md)**. The page stays in reach here, and the focus is not held.
- A tap leads to a page of its own, or starts something
  
  **Then: [Card](../parts/card.md)**. Nothing opens here then, and a card can be a link.
- There are many things, or people send a link to one of them
  
  **Then: The native `<a>`**. A page for each has an address, a title and a way back; here the app must build that.

**Other components send you here when**

- All panels can be closed, and a person sees the things first and then opens one (Rather than [Tabs](tabs.md): one tab is always chosen, and its panel always shows)
- A few of them stand in a row, and the whole of one opens under the row (Rather than [Card](card.md): the row stays as it is, and one place serves all of them)
- Some things stand side by side, and what opens needs the whole width under all of them (Rather than [Disclosure](disclosure.md): a disclosure opens under its own heading, and pushes its neighbours out of their row)

## How to use it

### Your app gives

- For each tile the id of its panel (`aria-controls`), and hidden on each panel that is closed at the start
- A name in each panel: a heading, and `aria-labelledby` when the panel is an article or a section
- The way to the panel: when the tiles are more than one screen high the panel opens out of sight, so the app scrolls to it. When the place opens in a motion, after its end: before that the panel has no height
- What a link to one panel does: the library never reads or writes the address
- A menu of the app that lies over the tiles closes first: its listener keeps the key for itself

**The markup alone, with no script**

tiles.html:

```html
<div data-part="tiles" data-el="tiles">
<button type="button" data-el="tile" value="tent" aria-controls="tile-tent" aria-expanded="false"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E" alt="" width="800" height="800"><span data-el="name">Tent</span></button>
<button type="button" data-el="tile" value="stove" aria-controls="tile-stove" aria-expanded="true"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 6 8'%3E%3Cpath fill='%23dfe3e0' d='M0 0h6v8h-6z'/%3E%3Cpath fill='%235b6770' d='M1.5 5.4h3v1h-3z'/%3E%3Cpath fill='%23a9b4b8' d='M2 3h2v2.2H2z'/%3E%3Cpath fill='%23c2641d' d='M3 5.3l.4-.5h-.8z'/%3E%3Cpath fill='%235b6770' d='M1.8 2.7h2.4v0.3h-2.4z'/%3E%3C/svg%3E" alt="" width="800" height="800"><span data-el="name">Stove</span></button>
<button type="button" data-el="tile" value="lamp" aria-controls="tile-lamp" aria-expanded="false"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 6 6'%3E%3Cpath fill='%232d3a52' d='M0 0h6v6h-6z'/%3E%3Ccircle cx='3' cy='3.1' r='1.7' fill='%234a5570'/%3E%3Cpath fill='%23f0b75e' d='M2.2 2.2h1.6v2H2.2z'/%3E%3Cpath fill='%23e2dccf' d='M2 1.8h2v0.4h-2z'/%3E%3Cpath fill='%23e2dccf' d='M2 4.2h2v0.5h-2z'/%3E%3C/svg%3E" alt="" width="800" height="800"><span data-el="name">Lamp</span></button>
<div data-el="place" data-open>
<article data-el="panel" id="tile-tent" aria-labelledby="tile-tent-title" hidden><h3 data-el="title" id="tile-tent-title">Tent</h3><p data-el="text">For two, 1.4 kg. It stands in five minutes.</p><button type="button" data-part="button" data-el="close">Close</button></article>
<article data-el="panel" id="tile-stove" aria-labelledby="tile-stove-title"><h3 data-el="title" id="tile-stove-title">Stove</h3><p data-el="text">Boils a litre in four minutes.</p><button type="button" data-part="button" data-el="close">Close</button></article>
<article data-el="panel" id="tile-lamp" aria-labelledby="tile-lamp-title" hidden><h3 data-el="title" id="tile-lamp-title">Lamp</h3><p data-el="text">Forty hours of light, and a hook.</p><button type="button" data-part="button" data-el="close">Close</button></article>
</div>
</div>
```

## Get the most out of it

### Words

- The tile has the name that the heading of its panel has
- A sign that says open and close is drawn, and is not the only sign
- One or two short words for a tile: with three in a row on a phone a word of more than ten letters breaks

### Limits

- With no script no panel opens: an app that must work then puts links in the place of the buttons
- Nothing says to a screen reader that the panel came after the last tile, and not after this one
- No person has tested it with a screen reader

### Tiles as a setting

**Not so.** A second tap leaves no level on: this is a choice.

tiles.bad-settings.html:

```html
<div data-part="tiles" data-el="tiles">
<button type="button" data-el="tile" value="low" aria-controls="set-low" aria-expanded="true">Low</button>
<button type="button" data-el="tile" value="high" aria-controls="set-high" aria-expanded="false">High</button>
<div data-el="place" data-open>
<p data-el="panel" id="set-low">Low is on.</p>
<p data-el="panel" id="set-high" hidden>High is on.</p>
</div>
</div>

<script type="module">
import './lib/tiles.js';
import { mount } from './lib/core.js';

// a second tap on Low closes it, and then no level is on. One of many that always has one is a choice
mount(document);
</script>
```

### Beside it

[Disclosure](../parts/disclosure.md), [Tabs](../parts/tabs.md), [Sheet](../parts/sheet.md), [Card](../parts/card.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | open and close (native) |
| `Escape` | closes the open panel, from anywhere on the page, when no modal dialog is open; of two components the one that has the focus. A sheet, an open popover and a menu of the app come first: the menu calls `preventDefault()` in a listener on itself, or in one that was there before `mount()`. A key that is held down closes one thing |
| `Tab` | each tile |

- A tile says if its panel is open
- The focus stays on the tile when its panel opens: the panel is found by reading on
- A panel that closes gives the focus back to its tile, so nobody starts again at the top of the page

## What it is made of

### Elements

- **tiles**: any element round the tiles; it is the component
- **tile**: a button, 2 or more, with `aria-controls="<id of its panel>"`; its value is `value`, or that id. A picture in it has `alt=""`: the name says it
- **name**: optional: the words of the tile
- **place**: optional: the one element round all panels. A front end folds it
- **panel**: any element with that id, in the same root, one for each tile, in the component, with `data-el="panel"`. The markup hides all but the open one. It can hold components of its own, also tiles
- **title**: optional: the heading of a panel, and its name with `aria-labelledby`
- **text**: optional: what is in the panel; the app writes it
- **close**: optional: a button in a panel, after its words

#### Takes

- **`--tiles-open`**: how the place under the tiles opens, as a transition of grid-template-rows, and how a tile changes its colours: of the theme

#### What the browser does

- **fold**: a front end can fold the place with a transition of its own. When the last panel closes it stays in the place until that has ended, with inert, and is hidden then. With no transition, and when another panel takes its place, it is hidden at once. An animation that is over, that stands or that never ends is no fold

### States

- **closed**: `tile[aria-expanded="false"]`, `panel[hidden]`
- **open**: `tile[aria-expanded="true"]`, `place[data-open]`
- **hover**: `tile:hover`
- **focus**: `tile:focus-visible`
- **pressed**: `tile:active`
- **disabled**: `tile:disabled`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: { value, open, item, by } of the component itself (look at e.target: that of a component in a panel goes through it too), before the change; by is "tile", "close" or "key". One event when a tile takes the place of another: { open: true } for the new one. `preventDefault()` leaves the state to the app. What an app does with the open panel (scroll to it, write the address) it does in `queueMicrotask()` in its listener: then the panel is there

#### Calls

- **`sync(el)`**: of `core.js`: an app that writes `aria-expanded` itself, for a link to one panel, writes it before `mount()` or calls `sync(el)` after it. When one is open already, the new one takes its place

```js
import { sync } from './lib/core.js';
```

### Rules

#### The library never

- scrolls to the panel
- changes the address
- animates
- gives the arrow keys a meaning: each tile is a stop, as in a list of links

#### The library writes

- `aria-expanded` on the tiles
- hidden on the panels
- inert on a panel while its place folds shut
- `data-open` on the place
- the focus on the tile when its panel closes, and on the new tile when the panel that goes had it

#### When your app draws the state (data-controlled)

the app writes `aria-expanded`, hidden and `data-open`; the library sends `partchange` and moves the focus

#### A theme draws

- each state above in each mode; the open tile differs in more than its colour
- the pictures of the tiles as equal squares in one line, whatever the files and the length of the names are
- three tiles in a row; `--tiles` on the component is another number (the themes of this library: 2 when there are four)
- the place: with no fold a panel is there at once
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (Done)
- **Since**: [`ead3d27`](https://github.com/apcanario/toolkit/commit/ead3d27), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/shomen-sports at ff30b81: `docs/plans/sport-1/lib/tiles.js`, and `index.html`:570 (#produtos: four tiles, one place for four products). Of the library: only a motion that runs and ends is a fold; one press of Escape closes one thing; a panel whose tile is gone closes; the focus stays when a panel opens another one

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
