[Layout and overlays](../components.md#layout-and-overlays)

# Tour

(In progress)

Small boxes that show a new person round: each stands beside one thing of the page and says what it is for.

It works, but not each theme draws it yet.

## The component

### The first visit to a bakery

**Good.** It begins by itself one time, takes three steps, and a button shows it again.

tour.bakery.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/tour.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-part="tour"]::backdrop { background: rgb(0 0 0 / .5); }
[data-part="tour"] > * { padding: 8px 16px; } [data-el="head"], [data-el="foot"] { display: flex; justify-content: space-between; gap: 8px; } [data-el="count"], [data-el="text"], h2 { margin: 0; } h2 { font-size: 20px; }
button { min-width: 44px; min-height: 44px; font: inherit; } [data-el="back"][aria-disabled="true"] { opacity: .5; } [data-el="forward"], [data-el="done"] { font-weight: bold; }
</style>

<button type="button" data-part="button" data-el="opener" data-opens="round" id="show-round">Show me round</button>
<button type="button" data-part="button" data-el="thing" id="new-order">New order</button>
<dialog data-part="tour" data-el="tour" id="round">
<div data-el="head"><p data-el="count" data-text="{at} of {all}"></p><button type="button" data-el="close" aria-label="End the tour">&#10005;</button></div>
<div data-el="steps">
<div data-el="step" data-value="welcome"><h2 data-el="heading">Three things to know</h2><p data-el="text">It takes less than a minute. Escape ends it.</p></div>
<div data-el="step" data-about="new-order" hidden><h2 data-el="heading">An order begins here</h2><p data-el="text">It is saved as you write, so you can leave it half done.</p></div>
<div data-el="step" data-about="show-round" hidden><h2 data-el="heading">See this again</h2><p data-el="text">The tour stays behind this button.</p></div>
</div>
<div data-el="foot"><button type="button" data-part="button" data-el="back">Back</button><button type="button" data-part="button" data-el="forward" data-kind="main">Next</button><button type="button" data-part="button" data-el="done" data-kind="main" hidden>Done</button></div>
</dialog>

<script type="module">
import './lib/button.js';
import { mount } from './lib/core.js';
import { show } from './lib/tour.js';

mount(document);
const tour = document.getElementById('round');
// one visit is enough, also for a person who ended it early. Your server keeps it for a person with two computers
const seen = { get: () => { try { return localStorage.getItem('round'); } catch { return 'yes'; } }, set: () => { try { localStorage.setItem('round', 'seen'); } catch { /* it is not kept */ } } };
tour.addEventListener('partchange', e => { if (e.detail.open === false) seen.set(); });
if (!seen.get()) show(tour);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Tour from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py tour button --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
- [`hang.js`](../try/lib/hang.js)
- [`said.js`](../try/lib/said.js)
- [`sheet.js`](../try/lib/sheet.js)
- [`tour.js`](../try/lib/tour.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)
- [`tour.css`](../try/lib/tour.css)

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

- A person is in the app for the first time, and two or three things decide if they can work with it (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Guided tour": small boxes that point at parts of the screen, one after another, to teach the app)
- Something moved, and people who know the app look for it in the old place (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Tour": shows a new person round)

### Not when

- The words help with one field, each time
  
  **Then: [Help button](../parts/help-button.md)**. It stays there, and a person opens it when they need it.
- A button with a picture needs its name
  
  **Then: [Tooltip](../parts/tooltip.md)**. It is there at each visit, and a tour is seen one time.
- Nothing is there yet, and a person must begin
  
  **Then: [Nothing here](../parts/nothing-here.md)**. The empty place itself says what to do first.
- A person fills in one step after another
  
  **Then: [Form steps](../parts/form-steps.md)**. A tour takes nothing in, and is gone when it is closed.
- It is news, or something to buy
  
  **Then: [Message to close](../parts/message-to-close.md)**. It stops nobody, and stays until it is closed.

## How to use it

### Your app gives

- Three steps at the most, on one page. When you need more, the page itself needs work
- An id on each thing, and a step with `data-about` for it. A first step with no thing says how long it takes
- A button that begins it again, in the help or in the menu of the person
- `show()` on the first visit, when the page is ready and before a person has begun to type
- A place that keeps who has seen it, also of one who ended it early: nobody wants it twice

**The markup alone, with no script**

tour.html:

```html
<button type="button" data-part="button" data-el="opener" data-opens="round" id="show-round">Tour</button>
<button type="button" data-part="button" data-el="thing" data-kind="main" id="new-order">New order</button>
<dialog data-part="tour" data-el="tour" id="round">
<div data-el="head"><p data-el="count" data-text="{at} of {all}"></p><button type="button" data-el="close" aria-label="End the tour"></button></div>
<div data-el="steps">
<div data-el="step" data-value="welcome"><h2 data-el="heading">Three things to know</h2><p data-el="text">It takes less than a minute. Escape ends it.</p></div>
<div data-el="step" data-about="new-order" hidden><h2 data-el="heading">An order begins here</h2><p data-el="text">It is saved as you write, so you can leave it half done.</p></div>
<div data-el="step" data-about="show-round" hidden><h2 data-el="heading">See this again</h2><p data-el="text">The tour stays behind this button.</p></div>
</div>
<div data-el="foot"><button type="button" data-part="button" data-el="back">Back</button><button type="button" data-part="button" data-el="forward" data-kind="main">Next</button><button type="button" data-part="button" data-el="done" data-kind="main" hidden>Done</button></div>
</dialog>
```

## Get the most out of it

### Words

- The heading says what the thing does for a person: "An order begins here", and not "The New button"
- One or two short sentences, with no picture and no joke
- The buttons: "Back", "Next", and "Done" at the end
- The button with the cross says that it ends the tour, for it has no words that one sees

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- A person cannot try the thing while the box is open: the page waits
- It stays on one page: a step cannot lead to another one, and it opens no menu to show what is in it
- A browser from before 2024 can show the page with no veil: the box is still beside its thing
- No person has tested it with a screen reader

### A step for each button

**Not so.** Seven steps that read the buttons aloud. After the third nobody reads, and the names say it already.

tour.bad-long.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/tour.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-part="tour"]::backdrop { background: rgb(0 0 0 / .5); }
[data-part="tour"] > * { padding: 8px 16px; } [data-el="head"], [data-el="foot"] { display: flex; justify-content: space-between; gap: 8px; } [data-el="count"], [data-el="text"], h2 { margin: 0; } h2 { font-size: 20px; }
button { min-width: 44px; min-height: 44px; font: inherit; } [data-el="back"][aria-disabled="true"] { opacity: .5; } [data-el="forward"], [data-el="done"] { font-weight: bold; }
</style>

<button type="button" data-part="button" data-el="opener" data-opens="long" id="show-long">Show me round</button>
<p><button type="button" data-part="button" data-el="thing" id="b0">Orders</button> <button type="button" data-part="button" data-el="thing" id="b1">Customers</button> <button type="button" data-part="button" data-el="thing" id="b2">Invoices</button> <button type="button" data-part="button" data-el="thing" id="b3">Search</button> <button type="button" data-part="button" data-el="thing" id="b4">New order</button> <button type="button" data-part="button" data-el="thing" id="b5">Help</button> <button type="button" data-part="button" data-el="thing" id="b6">Settings</button></p>
<dialog data-part="tour" data-el="tour" id="long">
<div data-el="head"><p data-el="count" data-text="{at} of {all}"></p><button type="button" data-el="close" aria-label="End the tour">&#10005;</button></div>
<div data-el="steps">
<div data-el="step" data-about="b0"><h2 data-el="heading">The button Orders</h2><p data-el="text">Press it to go to Orders.</p></div>
<div data-el="step" data-about="b1" hidden><h2 data-el="heading">The button Customers</h2><p data-el="text">Press it to go to Customers.</p></div>
<div data-el="step" data-about="b2" hidden><h2 data-el="heading">The button Invoices</h2><p data-el="text">Press it to go to Invoices.</p></div>
<div data-el="step" data-about="b3" hidden><h2 data-el="heading">The button Search</h2><p data-el="text">Press it to go to Search.</p></div>
<div data-el="step" data-about="b4" hidden><h2 data-el="heading">The button New order</h2><p data-el="text">Press it to go to New order.</p></div>
<div data-el="step" data-about="b5" hidden><h2 data-el="heading">The button Help</h2><p data-el="text">Press it to go to Help.</p></div>
<div data-el="step" data-about="b6" hidden><h2 data-el="heading">The button Settings</h2><p data-el="text">Press it to go to Settings.</p></div>
</div>
<div data-el="foot"><button type="button" data-part="button" data-el="back">Back</button><button type="button" data-part="button" data-el="forward" data-kind="main">Next</button><button type="button" data-part="button" data-el="done" data-kind="main" hidden>Done</button></div>
</dialog>

<script type="module">
  import "./lib/button.js";
  import "./lib/tour.js";
  import { mount } from "./lib/core.js";
  mount(document);
</script>
```

### Beside it

[Help button](../parts/help-button.md), [Tooltip](../parts/tooltip.md), [Popover](../parts/popover.md), [Dialog](../parts/dialog.md), [Nothing here](../parts/nothing-here.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | presses back, forward, done or close (native). The focus is on forward at the start and stays there, and goes to done at the last step |
| `Tab` | through the buttons of the box, and round: the focus stays in it |
| `Escape` | ends it at any step |

- Each box is heard as a dialog with its heading as the name, and a step that comes is read
- The count is in words, and is heard too
- All of it goes with one key, and another one ends it at any step
- At the end the focus is where it was before, and so is the page

## What it is made of

### Elements

- **opener**: a native button outside it with `data-opens="<id of the tour>"`, with an id of its own: a person can see it again
- **thing**: optional: what a step speaks of, anywhere in the page, with an id
- **tour**: a native dialog with an id; it is the component
- **head**: in it: count and close
- **count**: which step of how many: the library writes it. `data-text` has {at} and {all}: "{at} of {all}"
- **close**: a native button with a name: it ends the tour at any step
- **steps**: what holds the steps; a screen reader hears each one that comes
- **step**: one step, all but the first with hidden in the markup
- **heading**: in a step: a heading. It is the name of the box
- **text**: in a step: one or two sentences
- **foot**: back, forward and done
- **back**: a native button: one step back
- **forward**: a native button: one step on
- **done**: a native button: at the last step, in the place of forward

#### Takes

- **`data-about`**: on a step: the id of the thing that it speaks of. A step whose thing is not in the page, or cannot be seen on this screen, is left out and not counted. A step with no `data-about` stands in the middle
- **`data-side`**: on a step: "beside" or "over". With none, or with no room there, under its thing, and over it when there is more room
- **`data-value`**: on a step: its name for the app. With none it is `data-about`

#### Layout

`tour.css` and `hang.css`: a small box beside the thing, never out of the window. On a thing as large as the window it stands at its lower end. `--wide`: its width, 320px when it is missing. The hole in the ::backdrop is at `--tour-x`, `--tour-y`, with `--tour-w` and `--tour-h`

#### Order

- **back, forward**: as one reads: the one that goes on is last

#### The rule

the page waits while it is open: what a step speaks of is seen and cannot be pressed. The thing comes into view by itself, and the box and the hole go along when it moves. At the end the focus goes back to where it was, and all that was scrolled is where it was. A press beside the box ends nothing. A key that is held goes one step. With one step there is no count and no back

### States

- **closed**: not `[open]`
- **open**: `[open]`
- **opening**: @starting-style
- **closing**: transition-behavior: allow-discrete
- **backdrop**: ::backdrop
- **hover**: `:hover`, of each button
- **focus**: `:focus-visible`, of each button
- **pressed**: `:active`, of each button
- **a step about a thing**: `[data-lit]`: the ::backdrop has a hole where the thing is
- **at an end**: `back[aria-disabled="true"]`, at the first step
- **the last step**: `done:not([hidden])`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {open: true, item} before it begins. {step, at, all} before each other step: its name, its number, and how many there are. {open: false, done: true} after the last one, and {open: false} when a person ends it before: keep that they saw it. `preventDefault()` leaves it as it is

#### Calls

- `show(el)`: begin it in code, for a person who is here for the first time. False: there is no step to show
- hide(el, done): end it in code

```js
import { show, hide } from './lib/tour.js';
```

### Rules

#### The library never

- begins by itself, or keeps who has seen it: the app does
- opens what a step speaks of
- dims the page with an element of its own

#### The library writes

- what `sheet` sets on a dialog; `closedby="closerequest"`, `aria-labelledby` and `aria-describedby` on the component
- hidden on the steps, on count, back, forward and done
- `aria-disabled` on back
- the words of count
- `aria-live` on count and on steps
- `data-lit`, `data-side`, `--tour-x`, `--tour-y`, `--tour-w`, `--tour-h`, and what `hang.js` sets on a box: left, top, `--hang-wide`, `--hang-high`, `data-hangs`

#### When your app draws the state (data-controlled)

the app opens and closes it, and writes the state of the steps and of the buttons. The library sends `partchange`

#### A theme draws

- the box: a ground, an edge that tells it from the page, a padding; no place and no size
- the ::backdrop: a veil, and a line round the hole with 3:1 against it
- the button that goes on in more than its colour
- a focus mark with 3:1 against the ground
- a hit area of 44 px for each button, 24 px or more when dense
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`efd197ea`](https://github.com/apcanario/toolkit/commit/efd197ea), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.5.0 (2026-12-28)

**Where it comes from**

The line "Guided tour" of docs/plans/ar-17/README.md, and the pattern dialog-modal of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
