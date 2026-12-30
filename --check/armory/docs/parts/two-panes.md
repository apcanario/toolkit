[Layout and overlays](../components.md#layout-and-overlays)

# Two panes

(In progress)

Two parts of a page side by side, and a bar between them that a person moves to give one of them more room.

It works, but not each theme draws it yet.

## The component

### Stops, and one of them

**Good.** Each pane has a least size that fits its words, and the place of the bar is there again after the page was closed.

two-panes.stops.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/two-panes.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-el="bar"] { width: 44px; background: linear-gradient(GrayText, GrayText) center / 1px 100% no-repeat, linear-gradient(CanvasText, CanvasText) center / 4px 32px no-repeat; }
[data-folded] > [data-el="bar"] { background: linear-gradient(CanvasText, CanvasText) center / 12px 32px no-repeat; }
[data-el="bar"]:focus-visible { outline: 2px solid; outline-offset: -2px; }
[data-under] { gap: 24px; }
</style>

<main>
<div data-part="two-panes" data-el="two-panes">
<section data-el="first" id="s-stops" aria-labelledby="s-one" data-least="140"><h2 id="s-one">Stops</h2><ol><li>Mill Bakery</li><li>Harbour café</li><li>Quay kiosk</li></ol></section>
<div data-el="bar" aria-valuenow="30" data-text="{value} percent" data-shut="Closed"></div>
<section data-el="second" aria-labelledby="s-two" data-least="180"><h2 id="s-two">Mill Bakery</h2><p>40 loaves of rye, before seven. The door at the yard is open.</p></section>
</div>
</main>

<script type="module">
import { fold, place } from './lib/two-panes.js';
import { mount } from './lib/core.js';

const part = document.querySelector('[data-part="two-panes"]');
let kept = null;
try { kept = JSON.parse(localStorage.getItem('stops')); } catch { /* a private window */ }
if (kept) { place(part, kept.value); fold(part, !kept.open); }
mount(document);
part.addEventListener('partchange', ({ detail: { value, open, ends } }) => {
  if (ends) try { localStorage.setItem('stops', JSON.stringify({ value, open })); } catch { /* a private window */ }
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Two panes from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py two-panes --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`two-panes.js`](../try/lib/two-panes.js)
- [`lib.css`](../try/lib/lib.css)
- [`two-panes.css`](../try/lib/two-panes.css)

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

- A list or a tree stands beside what it chooses, and its names are short for one person and long for another (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Two panes with a bar to move": two or more areas with a bar between them that a person drags to change the sizes)
- A person wants all of the room for one pane for a while, and then the other one back (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Two panes with a bar to move": smallest and largest size; fold one side)

### Not when

- The second pane comes for one thing and goes again
  
  **Then: [Side panel](../parts/side-panel.md)**. It has a way to close it, and gives the page its width back by itself.
- One looks at one pane at a time
  
  **Then: [Tabs](../parts/tabs.md)**. Each has all of the room, and nobody has to share it out.
- The first pane is the menu of the app
  
  **Then: [Side nav](../parts/side-nav.md)**. It folds to a rail of pictures, and lies over the page on a phone.
- One size is right for each person
  
  **Then: Nothing here**. Two columns of CSS do it. A bar that nobody needs is one more stop for the keyboard.

**Other components send you here when**

- One compares what is in two of them (Rather than [Doors](doors.md): both are in view, and a bar says how large each is)

## How to use it

### Your app gives

- The two panes, each with a name, and the least size at which each can still be used
- Where the bar stands at the start, and where it is kept: write it when a move is over
- A height, when each pane is to scroll by itself; with the bar lying down it is needed
- Buttons for two or three sizes, where many people cannot hold and pull and have no keyboard: they call `place()`

**The markup alone, with no script**

two-panes.html:

```html
<div data-part="two-panes" data-el="two-panes">
<div data-el="first" id="stops" role="region" aria-label="Stops" data-least="84"><p data-own>Mill Bakery</p><p data-own>Harbour café</p></div>
<div data-el="bar" aria-valuenow="40" data-text="{value} percent" data-shut="Closed"></div>
<div data-el="second" role="region" aria-label="The stop" data-least="100"><p data-own>40 loaves of rye, before seven</p></div>
</div>
```

## Get the most out of it

### Words

- The bar has the name of the first pane: "Papers", and not "Resize"

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- Two panes: for three put one inside another
- One pointer with no drag closes and opens, and gives no size between: that needs buttons of your own
- Only the first pane closes
- With no script the two stand beside each other where there is room, and there is no bar
- No person has tested it with a screen reader

### No least size

**Not so.** The bar goes on until the words are one letter wide, and on a phone the two stay beside each other.

two-panes.bad-least.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/two-panes.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-el="bar"] { width: 44px; background: linear-gradient(GrayText, GrayText) center / 1px 100% no-repeat, linear-gradient(CanvasText, CanvasText) center / 4px 32px no-repeat; }
[data-folded] > [data-el="bar"] { background: linear-gradient(CanvasText, CanvasText) center / 12px 32px no-repeat; }
[data-el="bar"]:focus-visible { outline: 2px solid; outline-offset: -2px; }
[data-under] { gap: 24px; }
</style>

<div data-part="two-panes" data-el="two-panes">
<div data-el="first" role="region" aria-label="Stops"><p>Mill Bakery</p><p>Harbour café</p></div>
<div data-el="bar" aria-valuenow="10"></div>
<div data-el="second" role="region" aria-label="The stop"><p>40 loaves of rye, before seven</p></div>
</div>

<script type="module">
import './lib/two-panes.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[List to select](../parts/list-to-select.md), [Tree](../parts/tree.md), [Side panel](../parts/side-panel.md), [Side nav](../parts/side-nav.md), [Tabs](../parts/tabs.md), [Doors](../parts/doors.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | one stop at the bar, between what is in the two panes |
| `ArrowLeft, ArrowRight` | the bar goes 2 hundredths to that side; with `data-way="down"` they do nothing. A closed pane opens at its least size |
| `ArrowUp, ArrowDown` | the same, with `data-way="down"` alone |
| `Home, End` | the first pane as small as it can be, as large as it can be |
| `Enter` | closes the first pane; the next time it is back, with the size that it had |

| Gesture | What it does |
|---|---|
| drag | the bar goes with the finger. Under half of its least size the first pane closes, and the same drag opens it again |
| press | with no move: as Enter |

- The bar is one stop of the keyboard between the two panes, and a screen reader hears whose size it is and how large
- All that a drag does is done by key too
- What is in a closed pane cannot be reached, and a focus in it goes to the bar
- With no room for both they stand under each other, also when a person makes the page four times as large

## What it is made of

### Elements

- **two-panes**: a div round the two panes and their bar. It is the component. With a height that the app gives when each pane is to scroll by itself, and with `data-way="down"` always
- **first**: a child of it: the pane whose size the bar says. With a name (`aria-label` or `aria-labelledby`): the bar takes it
- **bar**: an empty div between the two. `aria-valuenow` is where it stands at the start: the part of the whole that the first pane has, in hundredths. `aria-disabled="true"` when it does not move
- **second**: a child of it: the other pane, which has the rest

#### Takes

- **`data-way`**: on the component: down, when the panes stand under each other and the bar goes up and down
- **`data-least`**: on each pane: its least size in px. With the bar the two say when there is no room for both
- **`data-stays`**: on the component: the first pane never closes
- **`data-folded`**: on the component: the first pane is closed. The library writes it too
- **`data-text`**: on the bar, optional: what a screen reader says of its place, with {value}: "{value} percent"
- **`data-shut`**: on the bar, optional: what it says when the first pane is closed

#### Layout

`two-panes.css`: the first pane, the bar with the width that the theme gives it, and the rest for the second one. With no room for both least sizes beside each other they stand under each other and there is no bar; with no script too. With `data-way="down"` and too little height the component scrolls

#### The rule

no pane is smaller than its least size, also when the window changes. The place that a person chose stays in mind: a window that gets smaller and then larger brings it back. What is in a closed pane cannot be reached, and a focus in it goes to the bar

### States

- **rest**: as it is
- **hover**: `bar:hover`
- **focus**: `bar:focus-visible`
- **pressed**: `bar:active`, and `bar[data-held]` as long as a finger or the mouse holds it
- **folded**: `[data-folded]` on the component, and hidden on the first pane
- **off**: `bar[aria-disabled="true"]`: it does not move
- **under each other**: `[data-under]` on the component
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: a bar of 24 px or more

### Events

- **`partchange`**: at the component, before it changes: {value, open, by, ends}. value: the place, in hundredths; when the pane closes, the place that it comes back to. open: is the first pane there? by: key, drag, press. ends: false while a drag goes on, true when it is over, and then the app keeps the place. `preventDefault()` leaves the bar where it is. An app that draws the component again in its listener gives it an id, and writes value into `aria-valuenow`: the focus and a drag then go on

#### Calls

- **place(part, value)**: moves the bar in code, and opens a closed pane. It sends no event
- **fold(part, on)**: closes the first pane, or opens it at the size that it had. It sends no event
- **`sync(part)`**: of `core.js`, after the app wrote `aria-valuenow`, `aria-disabled`, `data-least` or `data-folded` itself

```js
import { place, fold } from './lib/two-panes.js';
import { sync } from './lib/core.js';
```

### Rules

#### The library never

- makes a node
- keeps the place after the page is gone: the app does, with the event
- moves by itself: the bar is where the finger is
- closes the second pane

#### The library writes

- role, tabindex, `aria-orientation`, `aria-controls` and the name of the bar
- `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-valuetext`
- `--at`, `--low` and `--high` on the component
- `data-folded` and `data-under` on the component, hidden on the first pane
- `data-held` on the bar
- an id on the first pane when it has none

#### When your app draws the state (data-controlled)

the app writes all of these. The library sends `partchange`

#### A theme draws

- a bar that says it can be moved, and its width: 44 px or more, 24 or more when dense
- that it is held, and that it is off
- another sign when the first pane is closed, for the bar is then the way back to it
- a focus mark with 3:1 against the ground
- the space between the panes when they stand under each other

### Status

- **State**: (In progress)
- **Since**: [`c57d7799`](https://github.com/apcanario/toolkit/commit/c57d7799), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Two panes with a bar to move" of docs/plans/ar-17/README.md, and of WAI-ARIA the pattern window splitter. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
