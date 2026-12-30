[Layout and overlays](../components.md#layout-and-overlays)

# Small question

(In progress)

A small box beside the button that was pressed: it asks one time if a person means it.

It works, but not each theme draws it yet.

## The component

### Invoices that go one by one

**Good.** One box serves all of them, and its words name the one that goes.

small-question.invoices.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<style>#sure { width: 280px; padding: 12px; border: 1px solid; } button { min-height: 44px; } li { display: flex; gap: 12px; align-items: center; justify-content: space-between; max-width: 340px; }</style>

<ul id="invoices">
<li>1042, Mill Bakery <button type="button" data-el="opener" popovertarget="sure" value="1042" data-name="invoice 1042" aria-label="Delete invoice 1042">Delete</button></li>
<li>1041, Harbour School <button type="button" data-el="opener" popovertarget="sure" value="1041" data-name="invoice 1041" aria-label="Delete invoice 1041">Delete</button></li>
<li>1039, North Garage <button type="button" data-el="opener" popovertarget="sure" value="1039" data-name="invoice 1039" aria-label="Delete invoice 1039">Delete</button></li>
</ul>
<div data-part="small-question" data-el="small-question" id="sure" popover>
<p data-el="ask" data-text="Delete {name}?">Delete this invoice?</p>
<p data-el="text">Nobody can bring it back.</p>
<p data-el="said" role="status"><span data-el="start" hidden>It is being deleted</span><span data-el="failed" hidden>It is still there. Try it again</span></p>
<div data-el="foot">
<button type="button" data-el="keep">Keep it</button>
<button type="button" data-el="act">Delete it</button>
</div>
</div>
<script type="module">
import './lib/small-question.js';
import { mount } from './lib/core.js';

mount(document);
document.getElementById('sure').addEventListener('partchange', e => {
  if (!e.detail.yes) return;
  // your server: the box waits for this promise, and says so when it fails
  e.detail.until = new Promise(done => setTimeout(done, 600)).then(() => e.detail.at.closest('li').remove());
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Small question from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py small-question --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`hang.js`](../try/lib/hang.js)
- [`said.js`](../try/lib/said.js)
- [`small-question.js`](../try/lib/small-question.js)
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

- A thing of a list goes for good, and one sentence says what is lost (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Small question before a delete": small question beside the button, before a delete or a similar act is done)
- The act needs a moment, and a person must see if it was done (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Small question before a delete": closed, open, busy after OK; danger style)

### Not when

- The thing can come back
  
  **Then: [Toast](../parts/toast.md)**. Do it, and offer the way back: no question before each press.
- Much is lost, or a person must read what goes away
  
  **Then: [Dialog](../parts/dialog.md)**. The page waits, and a click beside it is no answer.
- There is one such button on the page, at its end
  
  **Then: [Danger](../parts/danger.md)**. The words stand in the page and nothing has to open.
- There is something to type or to choose
  
  **Then: [Popover](../parts/popover.md)**. Here there is a yes and a no.
- Many ticked things go at once
  
  **Then: [Dialog](../parts/dialog.md)**. It has room to say which ones, and that costs a slip of the hand more.

**Other components send you here when**

- It cannot be taken back, such as a letter that is sent (Rather than [Undo](undo.md): it asks before. A step that says it goes back and does not is worse than none)

## How to use it

### Your app gives

- The question, with the name of the thing in it
- A button for each thing, with its value and its name
- The work itself, when it hears a yes, and its promise when it takes time
- Where the focus goes when the last thing of the list is gone

**The markup alone, with no script**

small-question.html:

```html
<button type="button" data-part="button" data-el="opener" popovertarget="sure" value="1042" data-name="invoice 1042">Delete</button>
<div data-part="small-question" data-el="small-question" id="sure" popover>
<p data-el="ask" data-text="Delete {name}?">Delete this invoice?</p>
<p data-el="text">Nobody can bring it back.</p>
<p data-el="said" role="status"><span data-el="start" hidden>It is being deleted</span><span data-el="failed" hidden>It is still there. Try it again</span></p>
<div data-el="foot">
<button type="button" data-part="button" data-el="keep">Keep it</button>
<button type="button" data-part="button" data-kind="danger" data-el="act">Delete it</button>
</div>
</div>
```

## Get the most out of it

### Words

- The question says the verb and the thing: "Take away invoice 1042?", and not "Are you sure?"
- The two buttons can be read alone: "Keep it" and "Take it away", and not "No" and "Yes"
- One sentence says what is lost, or that it cannot come back

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- A click beside it is a no: a person who slips has to ask again
- When a person closes it while the work goes on, a bad end is not said here
- With no script it opens and closes, the focus stays at the button, and the buttons do nothing
- No person has tested it with a screen reader

### Are you sure

**Not so.** Nobody can see which one goes, and a yes to words that say nothing is given without reading.

small-question.bad-sure.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<style>#sure { width: 280px; padding: 12px; border: 1px solid; } button { min-height: 44px; } li { display: flex; gap: 12px; align-items: center; justify-content: space-between; max-width: 340px; }</style>

<ul>
<li>1042, Mill Bakery <button type="button" data-el="opener" popovertarget="sure" value="1042" data-name="invoice 1042" aria-label="Delete invoice 1042">Delete</button></li>
<li>1041, Harbour School <button type="button" data-el="opener" popovertarget="sure" value="1041" data-name="invoice 1041" aria-label="Delete invoice 1041">Delete</button></li>
<li>1039, North Garage <button type="button" data-el="opener" popovertarget="sure" value="1039" data-name="invoice 1039" aria-label="Delete invoice 1039">Delete</button></li>
</ul>
<div data-part="small-question" data-el="small-question" id="sure" popover>
<p data-el="ask">Are you sure?</p>
<p data-el="said" role="status"><span data-el="start" hidden>It is being deleted</span><span data-el="failed" hidden>It is still there. Try it again</span></p>
<div data-el="foot">
<button type="button" data-el="keep">No</button>
<button type="button" data-el="act">Yes</button>
</div>
</div>
<script type="module">
import './lib/small-question.js';
import { mount } from './lib/core.js';

mount(document);
document.getElementById('sure').addEventListener('partchange', e => { if (e.detail.yes) e.detail.at.closest('li').remove(); });
</script>
```

### Beside it

[Danger](../parts/danger.md), [Dialog](../parts/dialog.md), [Popover](../parts/popover.md), [Toast](../parts/toast.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | native, on the button: opens and closes it. In the box: presses the button with the focus. An Enter that is held answers nothing |
| `Tab` | from keep to act, and out of the box to what stands after the button. Then the box closes, and nothing was done |
| `Escape` | closes it, and nothing that is under it; nothing was done, and the focus goes back to the button |

- The focus goes to the button that changes nothing, so a second press by mistake loses nothing
- A screen reader hears the question as the name of the box, and then what is lost
- The focus goes back to the button, or on to the next thing when this one is gone
- That it is being done, and that it was not, is said aloud

## What it is made of

### Elements

- **small-question**: a native popover with an id: the attribute popover, with no value. It is the component. One for all things of a kind: it hangs on the button that was pressed. For a button in a dialog it stands in that dialog
- **opener**: a native button with `popovertarget="<id>"`, one for each thing. value: which thing; `data-name`: its name in the words of the question. It stands outside the box
- **ask**: the question. With `data-text="Delete {name}?"` the library writes the name of the thing into it
- **text**: optional: what is lost, in one sentence. It can have `data-text` too
- **said**: optional, and needed when the write takes time: a line with role status that holds start and failed
- **start**: in said, with hidden: it is being done
- **failed**: in said, with hidden: it was not done, and what now
- **foot**: what holds the two buttons
- **keep**: a native button: nothing changes. It stands first
- **act**: a native button: it does it

#### Takes

- **`data-side`**: optional: "over" or "beside". With none it is under the button
- **`data-from`**: optional: "end". Under or over, it ends where its button ends: for a button at the end of a line
- **`data-text`**: optional, on ask and on text: the words with {name} in them, which is the `data-name` of the button

#### Layout

`hang.css`: the box is fixed, as wide and as high as its room at the most, and scrolls when it is higher

#### The rule

it opens with the focus on the button that changes nothing, so a second Enter by mistake loses nothing. The page stays in use: a click beside it is a no. After a yes the focus goes back to the button; when the app takes the thing away, then or later, it goes to the same button of the next thing, of the one before, or to what one can press in the row that has its place now. With nothing of these the app brings the focus on. What was begun goes on when a person closes the box meanwhile, and then the app says a bad end itself

### States

- **rest**: as it is
- **hover**: keep and act: `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **closed**: `:not(:popover-open)`
- **open**: `:popover-open`; at the button `aria-expanded="true"`
- **on its way**: `[data-is="work"]`: keep and act are `aria-disabled`
- **failed**: `[data-is="failed"]`
- **opening**: @starting-style
- **closing**: transition-behavior: allow-discrete
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {yes: true, value, at}: a person means it. value: that of the button; at: the button. Do it in the listener. When it takes time, set `e.detail.until` to the promise of it: the box stays and says so, closes when it is done, and says failed when the promise is false or fails. `preventDefault()` leaves the box open. And {open, value, at}, before it opens and before it closes: `preventDefault()` stops the opening; a close cannot be stopped

#### Calls

- show(el, at): open it in code at the button of the thing, as after a menu
- `hide(el)`: close it; the focus goes back

```js
import { show, hide } from './lib/small-question.js';
```

### Rules

#### The library never

- does the thing, or brings it back
- holds the focus in the box: for a loss that needs that there is the dialog
- makes a node, or writes a word that the app did not give

#### The library writes

- role dialog, `aria-labelledby` from ask and `aria-describedby` from text
- the words of what has `data-text`
- `aria-haspopup` and `aria-expanded` on its buttons
- `data-is` on the component, hidden on start and failed, `aria-disabled` on keep and act
- autofocus on keep, while it opens
- left, top, `--hang-wide`, `--hang-high` and `--hang-at` on the box
- `data-hangs`: the side that it took: under, over, left or right

#### When your app draws the state (data-controlled)

the browser has the state of open and closed. The app writes the role, the names, the words, `aria-expanded`, and what is on its way; it closes the box with `hidePopover()`. The library finds the place, hears Escape, gives the focus, and says what a person answered

#### A theme draws

- the box: a ground, an edge that tells it from the page, a padding; no place, no greatest height and no overflow
- `display` on `:popover-open` only, or the box always shows
- the two buttons, 44 px high or more, 24 or more when dense, with room between them or a line; act is told from keep by more than its colour
- that both are off while it is on its way
- a focus mark with 3:1 against the ground
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`62b3b3ac`](https://github.com/apcanario/toolkit/commit/62b3b3ac), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Small question before a delete" of docs/plans/ar-17/README.md, and the pattern dialog of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
