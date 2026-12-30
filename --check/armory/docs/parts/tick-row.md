[Lists and data](../components.md#lists-and-data)

# Tick row

(Done)

One thing to do: a tap crosses it out at once, and it goes back by itself when the app cannot write it.

It works, each theme draws it, and no change is planned.

## The component

### Three things of a day

**Good.** Each is done one time, and a tap says so.

tick-row.day.html:

```html
<style>
[data-el="tick-row"] { display: block }
[aria-pressed="true"] [data-el="label"] { text-decoration: line-through }
[aria-pressed="true"] [data-el="box"]::before { content: "✓ " }
</style>

<button type="button" data-part="tick-row" data-el="tick-row" aria-pressed="false"><i data-el="box" aria-hidden="true"></i><span data-el="label">Water the plants</span></button>
<button type="button" data-part="tick-row" data-el="tick-row" aria-pressed="true"><i data-el="box" aria-hidden="true"></i><span data-el="label">Send the letter</span></button>
<button type="button" data-part="tick-row" data-el="tick-row" aria-pressed="false" disabled><i data-el="box" aria-hidden="true"></i><span data-el="label">Buy bread</span></button>

<script type="module">
import './lib/tick-row.js';
import { mount } from './lib/core.js';

// the write of the app. It is refused here for one row, and that row goes back
const save = row => new Promise((done, refused) => setTimeout(row.textContent.includes('letter') ? refused : done, 400));
document.addEventListener('partchange', e => { if (e.detail.phase === 'turn') e.detail.until = save(e.target); });
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Tick row from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py tick-row --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`tick-row.js`](../try/lib/tick-row.js)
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

- A person ticks things off through the day and must never wait (Seen in [ram www/js/app.js](https://github.com/apcanario/ram/blob/95a79eb/www/js/app.js): `ticker()`, for the items and the daily chips)
- The list is the work and not a setting (Seen in [2026-12-23-components.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/2026-12-23-components.md), section 1, "tick row, habit chips")

### Not when

- It turns something on that works from then on
  
  **Then: [Switch](../parts/switch.md)**. A switch says on and off; a line through the words says that it is over.
- It picks some things for a next step
  
  **Then: [Choice](../parts/choice.md)**. Many of a set that a button then uses are choices.
- The write needs a yes first
  
  **Then: [Sheet](../parts/sheet.md)**. This row changes before the write.
- A person changes the words or the order of the rows
  
  **Then: [Edit list](../parts/edit-list.md)**. A tick is the only thing that a tap can do here.

**Other components send you here when**

- It is a thing to do, and then it is over (Rather than [Switch](switch.md): "on" says that something works from now; a tick says that it is done)
- A person does the rows and does not change them (Rather than [Edit list](edit-list.md): a tick is one tap; a row of fields and buttons is in its way)
- A tap on a row does its work at once (Rather than [Pick rows](pick-rows.md): there is nothing to collect first)
- A tap on the line says that it is done (Rather than [Row](row.md): a row is read; that component is a button that changes at once, and goes back when the app cannot write it)

## How to use it

### Your app gives

- The words
- The write, as a promise in `e.detail.until`
- What is drawn in the box, when it is not CSS
- A message when a write is refused: the row goes back in silence

**The markup alone, with no script**

tick-row.html:

```html
<button type="button" data-part="tick-row" data-el="tick-row" aria-pressed="false"><i data-el="box" aria-hidden="true"></i><span data-el="label">Water the plants</span></button>
<button type="button" data-part="tick-row" data-el="tick-row" aria-pressed="true"><i data-el="box" aria-hidden="true"></i><span data-el="label">Send the letter</span></button>
<button type="button" data-part="tick-row" data-el="tick-row" aria-pressed="false" disabled><i data-el="box" aria-hidden="true"></i><span data-el="label">Buy bread</span></button>
```

## Get the most out of it

### Words

- Begin with the verb: "Water the plants"
- No count and no date in the words

### Limits

- The way back has no motion of its own
- A tap during a write counts: the last one decides, and the writes of the app must end in their order

### A setting

**Not so.** Messages are on or off and never done: a switch.

tick-row.bad-setting.html:

```html
<button type="button" data-part="tick-row" data-el="tick-row" aria-pressed="false"><i data-el="box" aria-hidden="true"></i><span data-el="label">Send me messages</span></button>

<script type="module">
import './lib/tick-row.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Button](../parts/button.md), [Switch](../parts/switch.md), [Choice](../parts/choice.md), [Long press](../parts/long-press.md), [Edit list](../parts/edit-list.md), [Fit](../parts/fit.md), [Pick rows](../parts/pick-rows.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | as a tap: native |

- A screen reader hears a button that is pressed or not
- The line through the words is not the only sign: the state is told
- A row that goes back is not told by itself: the app says why in a live region

## What it is made of

### Elements

- **tick-row**: a native button; it is the component, and the whole row is the target
- **label**: the words
- **box**: optional, `aria-hidden`: where the theme draws the tick

### States

- **to do**: `[aria-pressed="false"]`
- **done**: `[aria-pressed="true"]`
- **hover**: `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **disabled**: `:disabled`, `[aria-disabled="true"]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: { on, phase, until } before each change; `preventDefault()` keeps it as it is. phase: turn (a person did it), back (the write was refused, and the row goes back to what is written). The listener of a turn sets `e.detail.until` to the promise of its write: refused is one that fails, or that gives false

### Rules

#### The library never

- waits for the write before it draws
- says why a write was refused
- counts
- moves a row that is done

#### The library writes

- `aria-pressed`

#### When your app draws the state (data-controlled)

the app writes `aria-pressed`, also the way back

#### A theme draws

- to do and done, which differ in more than their colour: a line, a box
- the words when they are done: they can still be read
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (Done)
- **Since**: [`014954e`](https://github.com/apcanario/toolkit/commit/014954e), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/ram at 95a79eb: `www/js/app.js`:188 (ticker), :201 (an item), :210 (a chip). Of the library: the way back when a write is refused

## Themes

- **Drawn in**: minimal, esc, ram, wado, rdr, academy, rstr, rlx, grv, portfolio, rcl, fantasy, scifi, eightbit, tube

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
