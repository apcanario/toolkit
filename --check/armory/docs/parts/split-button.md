[Actions](../components.md#actions)

# Split button

(In progress)

One main action, and an arrow beside it with the other ways to do the same thing.

It works, but not each theme draws it yet.

## The component

### Send now, tomorrow, or keep it

**Good.** One press for most people, and the others see that there is more.

split-button.send.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/split-button.css">

<div data-part="split-button" data-el="split-button">
<button type="button" data-el="main">Send</button>
<button type="button" data-el="more" popovertarget="ways" aria-label="Other ways to send">&#9662;</button>
<div data-part="menu" data-el="menu" id="ways" popover>
<button type="button" data-el="item" value="later">Send tomorrow</button>
<button type="button" data-el="item" value="copy">Send with a copy to me</button>
<button type="button" data-el="item" value="draft">Keep as a draft</button>
</div>
</div>
<p role="status"></p>

<script type="module">
import './lib/split-button.js';
import { mount } from './lib/core.js';

mount(document);
const say = words => { document.querySelector('[role="status"]').textContent = words; };
document.querySelector('[data-el="main"]').addEventListener('click', () => say('sent'));
// a menu that opens or closes sends the same event, with no value
document.getElementById('ways').addEventListener('partchange', ({ detail }) => { if (detail.value) say(detail.value); });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Split button from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py split-button --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`hang.js`](../try/lib/hang.js)
- [`menu.js`](../try/lib/menu.js)
- [`split-button.js`](../try/lib/split-button.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)
- [`split-button.css`](../try/lib/split-button.css)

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

- Most people send now, and some want it tomorrow, or with a copy (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Split button": one main action plus a menu)
- A place has room for one button, and the job has three ways to end (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Split button": a split or combo form also has one main action beside it)

### Not when

- No way is more usual than the others
  
  **Then: [Menu](../parts/menu.md)**. One button with one name opens all of them, and none looks like the right one.
- There are two actions
  
  **Then: [Button](../parts/button.md)**. Two buttons are both seen, and need one press each.
- The actions are different things, as print and delete
  
  **Then: [Toolbar](../parts/toolbar.md)**. A person looks for another thing under its own name, and not behind an arrow of this one.
- A person sets a value, and it stays
  
  **Then: [Select](../parts/select.md)**. An item here does its work at once.

**Other components send you here when**

- One is what most people want, and the others are ways to do the same (Rather than [Button group](button-group.md): one button is seen, and the rare ways are in its menu)

## How to use it

### Your app gives

- Two native buttons, the main one first, and a name for the arrow: "Other ways to send"
- A menu with an id and a value on each item
- What each one does: the click of the main button, and the value that the menu tells
- While it works: the busy state on the main button, and no second answer to a click

**The markup alone, with no script**

split-button.html:

```html
<div data-part="split-button" data-el="split-button">
<button type="button" data-part="button" data-kind="main" data-el="main">Send</button>
<button type="button" data-part="button" data-kind="main" data-el="more" popovertarget="ways" aria-label="Other ways to send"></button>
<div data-part="menu" data-el="menu" id="ways" popover>
<button type="button" data-el="item" value="later">Send tomorrow</button>
<button type="button" data-el="item" value="copy">Send with a copy to me</button>
<hr data-el="line">
<button type="button" data-el="item" value="draft">Keep as a draft</button>
</div>
</div>
```

## Get the most out of it

### Words

- The main button is a verb: "Send"
- An item says the whole action, with its verb: "Send tomorrow"
- What the main button does is not in the menu again

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- The last way is not remembered: the main button is always the same
- Before the script runs the menu opens, and its place is that of the browser
- No person has tested it with a screen reader

### Delete behind the arrow of save

**Not so.** It is no way to save: who looks for it does not find it, and who opens the menu can press it by mistake.

split-button.bad-other.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/split-button.css">

<div data-part="split-button" data-el="split-button">
<button type="button" data-el="main">Save</button>
<button type="button" data-el="more" popovertarget="others" aria-label="More">&#9662;</button>
<div data-part="menu" data-el="menu" id="others" popover>
<button type="button" data-el="item" value="print">Print</button>
<button type="button" data-el="item" value="delete">Delete the invoice</button>
</div>
</div>

<script type="module">
import './lib/split-button.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Button](../parts/button.md), [Menu](../parts/menu.md), [Toolbar](../parts/toolbar.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: two stops, the main button and then the arrow |
| `Enter, Space` | on the main button: does it. On the arrow: opens the menu, the focus on the first item |
| `ArrowDown, ArrowUp` | on the arrow: opens the menu, the focus on the first item or on the last. On the main button nothing. In the menu as the component menu says |
| `Escape` | closes the menu; the focus goes back to the arrow |

- Two buttons with two names: a person hears that there is more, and what kind
- The menu has the name of the arrow, and the keys of each menu here
- The arrow keeps the focus while it is off, so the place is not lost

## What it is made of

### Elements

- **split-button**: any element; it is the component
- **main**: a native button, first: what most people want. It says what it does, and it is not in the menu again
- **more**: a native button after it, with `popovertarget="<id>"` of the menu and a name of its own: "Other ways to send"
- **menu**: the component menu, in the split button: the other ways to do the same thing
- **item**: an item of that menu, with a value

#### Takes

- **`data-side`**: optional, on the menu: "over". With none it is under the two buttons
- **`data-from`**: optional, on the menu: "end". It ends where the arrow ends, for a split button at the end of a line

#### Layout

`split-button.css`: two buttons side by side, with one height, and never wider than their place. With a width from the page the main one grows. The menu begins where the main button begins, and is as wide as both or wider

#### Order

- **main, more**: left to right, on one line

#### The rule

the main button never changes: what a person chose in the menu is done one time, and does not become the main action. While the main action is busy the arrow is off, and an open menu closes; the app turns the main button off itself. An arrow that the app turned off before stays off; one that it turns off while the main button is busy comes on at the end, so turn that one off after it

### States

- **rest**: as it is
- **hover**: `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **disabled**: `:disabled`, `[aria-disabled="true"]`; each of the two has its own
- **busy**: `main[aria-busy="true"]`; the arrow has `aria-disabled="true"` for that time
- **menu open**: `more[aria-expanded="true"]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **click**: native, at the main button
- **`partchange`**: of the component menu: {value, on, item} for the way that a person chose, and {open}; the split button has none of its own

### Rules

#### The library never

- makes a node, or writes a word
- changes what the main button does or says
- does what an item says: the app does it

#### The library writes

- `aria-disabled` and `data-waits` on the arrow, while the main button is busy
- all that the component menu sets: roles, tabindex, names, `aria-haspopup`, `aria-expanded`, the place

#### When your app draws the state (data-controlled)

the app writes `aria-disabled` on the arrow. The menu has a `data-controlled` of its own

#### A theme draws

- the two as one thing, and a line or a gap that tells them apart
- a sign on the arrow
- each state above in each mode, for each of the two
- the menu, as for the component menu
- a hit area of 44 by 44 px or more for each, 24 or more when dense
- a focus mark with 3:1 against the ground, whole at each of the two
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`17ab22e0`](https://github.com/apcanario/toolkit/commit/17ab22e0), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Split button" of docs/plans/ar-17/README.md, and the pattern menu-button of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
