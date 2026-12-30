[Actions](../components.md#actions)

# Button group

(In progress)

Two or three actions for one thing, side by side as one, and only one of them at a time.

It works, but not each theme draws it yet.

## The component

### An answer to an order

**Good.** A press takes a second, the others wait for it, and the words under it say what became of the order.

button-group.answer.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/button-group.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-part="button-group"] { gap: 1px; }
[data-el="button"] { min-height: 44px; padding: 0 16px; }
</style>

<p>Order 1042, Mill Bakery: 40 loaves for tomorrow</p>
<div data-part="button-group" data-el="button-group" aria-label="Your answer to order 1042">
<button type="button" data-part="button" data-el="button" value="approved">Approve</button>
<button type="button" data-part="button" data-el="button" value="sent back">Send back</button>
<button type="button" data-part="button" data-el="button" value="declined">Decline</button>
</div>
<p role="status"></p>

<script type="module">
import './lib/button.js';
import './lib/button-group.js';
import { mount } from './lib/core.js';

mount(document);
const said = document.querySelector('[role="status"]');
// your server answers here
const save = () => new Promise(done => setTimeout(done, 1500));
document.querySelector('[data-part="button-group"]').addEventListener('click', async e => {
  const button = e.target.closest('button');
  if (!button) return;
  // this one word makes the others wait
  button.setAttribute('aria-busy', 'true');
  said.textContent = 'One moment';
  try { await save(); said.textContent = `Order 1042 is ${button.value}`; } catch { said.textContent = 'That did not work. Press it again'; }
  button.setAttribute('aria-busy', 'false');
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Button group from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py button-group button --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button-group.js`](../try/lib/button-group.js)
- [`button.js`](../try/lib/button.js)
- [`lib.css`](../try/lib/lib.css)
- [`button-group.css`](../try/lib/button-group.css)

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

- A person decides about one thing: approve it, send it back, or decline it (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Group of buttons": keeps buttons that belong together side by side)
- A press takes a moment on the server, and a second press on its neighbour would do harm (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-18/README.md), under AR-18.31: yes and no to the same order, both sent)

### Not when

- One of them stays chosen
  
  **Then: [Choice](../parts/choice.md)**. A person must hear which one it is, and its value can go out with a form.
- There are four tools or more for one thing
  
  **Then: [Toolbar](../parts/toolbar.md)**. The keyboard passes them in one step, and what has no room goes into a menu.
- One is what most people want, and the others are ways to do the same
  
  **Then: [Split button](../parts/split-button.md)**. One button is seen, and the rare ways are in its menu.
- It is one action that cannot be taken back
  
  **Then: [Danger](../parts/danger.md)**. It has a form and a place of its own, so nobody presses it by habit.
- The buttons end a dialog
  
  **Then: [Dialog](../parts/dialog.md)**. It has its own foot for them, and closes with them.
- Each button goes to another page
  
  **Then: [Link](../parts/link.md)**. A page can be opened in a new window, and a button cannot.

**Other components send you here when**

- Two or three buttons answer one question, such as approve and decline (Rather than [Button](button.md): while one of them works the others wait, and with no room all of them go under each other)

## How to use it

### Your app gives

- A name that says what it is about: "Your answer to order 1042"
- The main one first. It then stands at the left, and on top on a phone
- `aria-busy="true"` on the button that was pressed, from the press until the answer is there. That one word is what makes the others wait
- `aria-busy="false"` when it is done or has failed, and words for a failure beside the thing
- `data-upright`, when the group stands in a narrow column at the side and must not change its form
- `type="button"` on each that does not send the form

**The markup alone, with no script**

button-group.html:

```html
<div data-part="button-group" data-el="button-group" id="answer" aria-label="Your answer"><button type="button" data-part="button" data-kind="main" data-el="button" value="yes">Approve</button><button type="button" data-part="button" data-el="button" value="back">Send back</button><button type="button" data-part="button" data-el="button" value="no">Decline</button></div>
```

## Get the most out of it

### Words

- One to three words, and a verb first: "Send back"
- Words of about the same length: all buttons get the width of the longest one
- No "Yes" and "No": "Approve" and "Decline" can be read alone

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- Before the script runs the buttons stand in one line, also where there is no room
- When only a neighbour in the same line gets smaller, the group does not hear of the new room: call `sync(group)` after it
- It does not say aloud that something is on its way: put `waiting` or a line with `role="status"` beside it
- No person has tested it with a screen reader

### A choice made of buttons

**Not so.** One of the three stays pressed, but nobody hears that it is one of three. That is a choice.

button-group.bad-choice.html:

```html
<link rel="stylesheet" href="./lib/lib.css"><link rel="stylesheet" href="./lib/button-group.css">
<style>button { min-height: 44px; padding: 0 16px; } button[aria-pressed="true"] { font-weight: bold; }</style>
<div data-part="button-group" data-el="button-group" aria-label="Show"><button type="button" data-part="button" data-el="button" aria-pressed="true">Day</button><button type="button" data-part="button" data-el="button" aria-pressed="false">Week</button><button type="button" data-part="button" data-el="button" aria-pressed="false">Month</button></div>
<script type="module">
  import "./lib/button.js";
  import "./lib/button-group.js";
  import { mount } from "./lib/core.js";
  mount(document);
  // the page puts the others off by hand: `choice` does it, says "one of three", and keeps the value for a form
  const all = [...document.querySelectorAll("button")];
  for (const one of all) one.addEventListener("click", () => all.forEach(o => o.setAttribute("aria-pressed", o === one)));
</script>
```

### Beside it

[Button](../parts/button.md), [Choice](../parts/choice.md), [Toolbar](../parts/toolbar.md), [Split button](../parts/split-button.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: each button is a stop |
| `Enter, Space` | native: presses the button |

- A screen reader says the name of the group before the first button
- While one is busy the others are heard as off and keep their place, so the focus is never lost
- Under each other the way of the keyboard is the same as side by side
- In a large type the buttons go under each other sooner, and no word is cut

## What it is made of

### Elements

- **button-group**: any element with `aria-label` or `aria-labelledby`: what the buttons are about. It is the component. Optional: `data-upright`, for buttons that always stand under each other
- **button**: the component `button`, two or three of them, the main one first. They stand right in the group. In a form the app gives each its type

#### Layout

`button-group.css`: all buttons as wide as the widest, in one line. When their words have no room there, all of them stand under each other, and the main one is on top

#### Order

- **button**: as one reads: the main one first, at the left or on top

#### The rule

one thing at a time: while a button is busy the others are off, and a second press on the busy one does nothing. They come on again when it is done. A button that the app turned off before stays off; one that it turns off while another is busy comes on at the end, so turn that one off after it. The words are never cut to make room

### States

- **rest**: as it is
- **hover**: `button:hover`
- **focus**: `button:focus-visible`
- **pressed**: `button:active`
- **disabled**: `button:disabled`, `button[aria-disabled="true"]`
- **busy**: `button[aria-busy="true"]`
- **the others wait**: `button[data-waits]`, which has `aria-disabled="true"` too
- **under each other**: `[data-under]`, or `[data-upright]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **click**: native, at each button. While one is busy it does not reach the app, and no form is sent. Only a listener with capture: true above the group still hears it

### Rules

#### The library never

- makes a node, or writes a word
- keeps one of them chosen: choice does
- puts a button away into a menu: toolbar does
- turns the busy one off, or on again: the app does

#### The library writes

- role group on the component, when it is missing
- `aria-disabled` and `data-waits` on the other buttons, while one is busy
- `data-under` on the component

#### When your app draws the state (data-controlled)

the app writes `aria-disabled` and `data-under`. A press while one is busy is stopped all the same

#### A theme draws

- the buttons as one thing, and a line or a gap that tells them apart
- the main one in more than its colour
- each state above in each mode
- a focus mark with 3:1 against the ground, whole at each button
- a hit area of 44 by 44 px or more for each, 24 or more when dense
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`f38344f6`](https://github.com/apcanario/toolkit/commit/f38344f6), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.5.0 (2026-12-28)

**Where it comes from**

The line "Group of buttons" of docs/plans/ar-17/README.md, and the button groups of Carbon and of React Spectrum. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
