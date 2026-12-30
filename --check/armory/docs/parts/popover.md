[Layout and overlays](../components.md#layout-and-overlays)

# Popover

(In progress)

A small box that hangs on its button, with more about it or some settings, while the page stays in use.

It works, but not each theme draws it yet.

## The component

### Which columns a list shows

**Good.** Each tick counts at once, so nothing is lost when a click beside it closes the box.

popover.columns.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">

<button type="button" data-el="opener" popovertarget="columns">Columns</button>
<p>Shown: <output>date, customer</output></p>
<div data-part="popover" data-el="popover" id="columns" popover>
<h3 data-el="heading">Columns</h3>
<label><input type="checkbox" value="date" checked> Date</label>
<label><input type="checkbox" value="customer" checked> Customer</label>
<label><input type="checkbox" value="amount"> Amount</label>
</div>

<script type="module">
import './lib/popover.js';
import { mount } from './lib/core.js';

mount(document);
const box = document.getElementById('columns');
box.addEventListener('change', () => {
  document.querySelector('output').textContent = [...box.querySelectorAll(':checked')].map(c => c.value).join(', ') || 'none';
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Popover from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py popover --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`hang.js`](../try/lib/hang.js)
- [`popover.js`](../try/lib/popover.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)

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

- Some settings of one list: which columns, which order (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Popover": opens a box with any content next to a button, while the page stays usable)
- More about one number or one name, with one thing to do (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Small question before a delete", which stands on this box)

### Not when

- A person must answer before the page goes on
  
  **Then: [Sheet](../parts/sheet.md)**. A click beside this box closes it, and the answer is lost.
- It is a list of actions alone
  
  **Then: [Menu](../parts/menu.md)**. There the arrows go from item to item, and a screen reader says how many there are.
- It is a few words about a control, with nothing to press
  
  **Then: [Tooltip](../parts/tooltip.md)**. That one needs no click, and comes with the focus.
- What opens belongs to the text and pushes it down
  
  **Then: [Disclosure](../parts/disclosure.md)**. This box lies over the page and covers what is under it.
- A word says that something is done
  
  **Then: [Toast](../parts/toast.md)**. A box that nobody opened takes the eye from the work.

**Other components send you here when**

- The box holds words, a field or a form (Rather than [Menu](menu.md): in a menu there are items alone: the arrows go from one to the next, and a field could not be typed in)
- A few settings hang on one button (Rather than [Dialog](dialog.md): a click beside it closes it, and the page does not wait)
- A small box opens over the page and closes with a click beside it (Rather than [Disclosure](disclosure.md): a disclosure pushes down what is under it, and stays open)
- There are settings or a job in the box (Rather than [Help button](help-button.md): that one has a heading and a name, and its button says what a person does there)
- A small box beside its button is enough, and the page stays in use (Rather than [Sheet](sheet.md): a click beside it closes it, and nothing of the page waits)
- There is something to type or to choose (Rather than [Small question](small-question.md): here there is a yes and a no)
- There is a link or a button in it (Rather than [Tooltip](tooltip.md): nobody can get to it: the words go when the focus leaves the control)

## How to use it

### Your app gives

- The native attribute popover and an id on the box, and popovertarget on its button
- A heading in the box, or an `aria-label` on it
- What counts when it closes: a click anywhere closes it, so save each change at once
- For a box in a dialog: its place in that dialog

**The markup alone, with no script**

popover.html:

```html
<button type="button" data-part="button" data-el="opener" popovertarget="invoice">Invoice 118</button>
<div data-part="popover" data-el="popover" id="invoice" popover>
<h3 data-el="heading">Invoice 118</h3>
<p data-el="text">Sent on 3 December. Due in 12 days.</p>
<button type="button" data-part="button" data-el="close" popovertarget="invoice" popovertargetaction="hide">Done</button>
</div>
```

## Get the most out of it

### Words

- The heading is a noun: "Columns"
- A button in it that closes it says what is so: "Done"

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- A second box closes the first, but for one that stands in it
- It has no beak that points to its button
- With the CSS property zoom on the page the box stands beside its place; the zoom of the browser changes nothing
- A second box from a button in the first one: write it into the first one. When it stands elsewhere, an older browser closes the first; only a new Chromium was tried
- In Safari on a phone before 18.3 a tap on an empty place of the page may not close it; this was read and not tried
- No person has tested it with a screen reader

### A question that must be answered

**Not so.** A click beside it closes the box with no answer: a dialog waits for one.

popover.bad-delete.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">

<button type="button" data-el="opener" popovertarget="unsaved">Leave the page</button>
<div data-part="popover" data-el="popover" id="unsaved" popover>
<h3 data-el="heading">Your invoice is not saved</h3>
<button type="button">Save it</button>
<button type="button">Throw it away</button>
</div>

<script type="module">
import './lib/popover.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Small question](../parts/small-question.md), [Menu](../parts/menu.md), [Tooltip](../parts/tooltip.md), [Sheet](../parts/sheet.md), [Disclosure](../parts/disclosure.md), [Help button](../parts/help-button.md), [Tour](../parts/tour.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | native, on the button: opens and closes it |
| `Tab` | native: from the button into the box, and out of it to what stands after the button. When the focus leaves the box, it closes |
| `Escape` | closes it, and nothing that is under it; the focus goes back to the button |

- A screen reader hears at the button that it opens a dialog, and if that is open
- The focus stays at the button; the next stop is the first control in the box
- When the focus goes on to the page the box closes, so it never covers what has the focus

## What it is made of

### Elements

- **popover**: a native popover with an id: the attribute popover, with no value. It is the component. It can stand anywhere in the page; for a button in a dialog it stands in that dialog
- **opener**: a button with `popovertarget="<id>"`, one or more
- **heading**: optional: h1 to h6, it names the box. With none the box has an `aria-label`
- **text**: optional: a word about it. Anything else can stand in the box too, and is the app's
- **close**: optional: a button in the box with `popovertarget="<id>"` and `popovertargetaction="hide"`

#### Takes

- **`data-side`**: optional: "over" or "beside". With none it is under the button
- **`data-from`**: optional: "end". Under or over, it ends where its button ends

#### Layout

`hang.css`: the box is fixed, as wide and as high as its room at the most, and scrolls when it is higher

#### The rule

under the button, over it when there is no room, and beside it when `data-side` says so; never outside the window. It goes along when something scrolls, and closes when its button is no longer in view. A click outside closes it, and a second box of this kind closes the first, but for one that stands in it

### States

- **closed**: `:not(:popover-open)`
- **open**: `:popover-open`; at the button `aria-expanded="true"`
- **opening**: @starting-style
- **closing**: transition-behavior: allow-discrete
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {open}, before it opens and before it closes. `preventDefault()` stops the opening; a close cannot be stopped
- **beforetoggle, toggle**: native

#### Calls

- show(el, at): open it in code, at a button or at anything with `getBoundingClientRect()`, as a point
- `hide(el)`: close it; the focus goes back

```js
import { show, hide } from './lib/popover.js';
```

### Rules

#### The library never

- holds the focus in the box: the page stays in use. For that there is the sheet
- moves the focus when it opens, but to an element with autofocus, as the browser does
- makes a node

#### The library writes

- role dialog
- `aria-labelledby`, from the heading
- `aria-haspopup` and `aria-expanded` on its buttons
- left, top, `--hang-wide` and `--hang-high` on the box
- `data-hangs`: the side that it took: under, over, left or right

#### When your app draws the state (data-controlled)

the browser has the state, so the app opens and closes it with the native calls, and writes the role, the name and `aria-expanded`. The library still finds the place, hears Escape and gives the focus back

#### A theme draws

- the box: a ground, an edge that tells it from the page, a padding
- no place, no greatest height and no overflow: these are the library's
- `display` on `:popover-open` only, or the box always shows
- a focus mark with 3:1 against the ground
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`b8bdc7be`](https://github.com/apcanario/toolkit/commit/b8bdc7be), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Popover" of docs/plans/ar-17/README.md, and the popover of HTML. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
