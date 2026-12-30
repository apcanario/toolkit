[Actions](../components.md#actions)

# Right click

(In progress)

The menu of a thing opens where the mouse is, with a right click, a key or a hold.

It works, but not each theme draws it yet.

## The component

### Three files

**Good.** A right click, the key, a hold and the button open the same menu, and one line of code hears all four.

right-click.files.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/right-click.css">

<div data-part="right-click" data-el="right-click" id="files">
<ul aria-label="Files">
<li data-el="thing"><span>Letter to the bank</span> <button type="button" data-el="opener" value="letter" popovertarget="actions" aria-label="Actions for Letter to the bank">…</button></li>
<li data-el="thing"><span>Plan of the garden</span> <button type="button" data-el="opener" value="plan" popovertarget="actions" aria-label="Actions for Plan of the garden">…</button></li>
<li data-el="thing"><span>Rent for March</span> <button type="button" data-el="opener" value="rent" popovertarget="actions" aria-label="Actions for Rent for March">…</button></li>
</ul>
<div data-part="menu" data-el="menu" id="actions" popover>
<button type="button" data-el="item" value="open">Open</button>
<button type="button" data-el="item" value="copy">Make a copy</button>
<hr data-el="line">
<button type="button" data-el="item" value="bin">Put in the bin</button>
</div>
</div>
<p role="status"></p>

<script type="module">
import './lib/right-click.js';
import { mount } from './lib/core.js';

mount(document);
document.getElementById('files').addEventListener('partchange', ({ detail: { thing, open, value } }) => {
  if (!thing) return; // the menu itself, on its way up
  // before it opens: the rent is paid from here, so nobody throws it away
  if (open) document.querySelector('[value="bin"]').setAttribute('aria-disabled', thing === 'rent');
  else document.querySelector('[role="status"]').textContent = `${thing}: ${value}`;
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Right click from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py right-click --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`hang.js`](../try/lib/hang.js)
- [`long-press.js`](../try/lib/long-press.js)
- [`menu.js`](../try/lib/menu.js)
- [`right-click.js`](../try/lib/right-click.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)
- [`right-click.css`](../try/lib/right-click.css)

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

- A person works through a long list with the mouse, and does something with many of its lines (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Menu on right click": opens a menu of actions for the thing under the pointer)
- Each row of a table has a menu at its end, and the mouse is far from there (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Menu on right click": the same items as the row menu)
- An app on a desktop, where people know the right click from other programs (A pattern of [WAI-ARIA: menubar](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/))

### Not when

- No button in the thing opens the same menu
  
  **Then: [Menu](../parts/menu.md)**. Nobody sees that a right click does something. Write the button first; then this component comes round it.
- A hold does one single thing, and opens no menu
  
  **Then: [Long press](../parts/long-press.md)**. It says that a thing was held, and the app does the rest.
- A person marks many things first, and then acts on all of them
  
  **Then: [Toolbar](../parts/toolbar.md)**. The menu here is of one thing alone.
- There is one action
  
  **Then: [Button](../parts/button.md)**. A menu with one item is a tap too many.
- The things are links or pictures that a person wants to save, copy or open in a new window
  
  **Then: Nothing here**. For these the menu of the browser is the better one, and people miss it.

**Other components send you here when**

- The hold opens a menu that a button opens too (Rather than [Long press](long-press.md): it opens that menu at the finger, at the mouse and by key, with no code of the app)

## How to use it

### Your app gives

- A menu, and in each thing a button that opens it, always in sight
- A value on each button, and a name that says which thing: "Actions for Rent for March"
- One listener for `partchange` on the component: detail.thing and detail.value. It hears the button, the mouse, the key and the finger
- For an item that is not for each thing: `aria-disabled` on it, written when the event with open: true comes
- To get the most out of it: put it round a work table and write `data-el="thing"` on each row, and nothing else changes

**The markup alone, with no script**

right-click.html:

```html
<div data-part="right-click" data-el="right-click">
<ul data-el="things" aria-label="Files">
<li data-el="thing"><span data-el="name">Letter to the bank</span><button type="button" data-el="opener" value="letter" popovertarget="file-actions" aria-label="Actions for Letter to the bank"></button></li>
<li data-el="thing"><span data-el="name">Plan of the garden</span><button type="button" data-el="opener" value="plan" popovertarget="file-actions" aria-label="Actions for Plan of the garden"></button></li>
<li data-el="thing"><span data-el="name">Rent for March</span><button type="button" data-el="opener" value="rent" popovertarget="file-actions" aria-label="Actions for Rent for March"></button></li>
</ul>
<div data-part="menu" data-el="menu" id="file-actions" popover>
<button type="button" data-el="item" value="open">Open</button>
<button type="button" data-el="item" value="copy">Make a copy</button>
<hr data-el="line">
<button type="button" data-el="item" value="bin">Put in the bin</button>
</div>
</div>
```

## Get the most out of it

### Words

- The words of the menu, with the most frequent action first: it stands next to the mouse
- What cannot be taken back stands last, after a line
- Say one time, in a help text or a first use, that a right click opens it

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- One thing at a time: it does not know which others are marked
- A Mac has no key for it: there the button is the way by keyboard
- It does not open on an empty place between the things
- On a touch screen the words of a thing cannot be marked, for a hold opens the menu
- The finger was tried in Chromium on a computer, with a hand that the test plays: not on a real phone, and not in Safari
- No person has tested it with a screen reader

### A right click and no button

**Not so.** Nothing shows that there is a menu. A person with a keyboard cannot come to it, so the library opens none and the browser shows its own.

right-click.bad-only-way.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/right-click.css">

<div data-part="right-click" data-el="right-click">
<p>Click a file with the right button to see what you can do.</p>
<ul aria-label="Files">
<li data-el="thing">Letter to the bank</li>
<li data-el="thing">Plan of the garden</li>
</ul>
<!-- the one button that opens the menu stands in no file, and nobody sees it -->
<button type="button" data-el="opener" popovertarget="actions" hidden>Actions</button>
<div data-part="menu" data-el="menu" id="actions" popover aria-label="Actions">
<button type="button" data-el="item" value="open">Open</button>
<button type="button" data-el="item" value="bin">Put in the bin</button>
</div>
</div>

<script type="module">
import './lib/right-click.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Menu](../parts/menu.md), [Work table](../parts/work-table.md), [Long press](../parts/long-press.md)

## Keys and access

| Key | What it does |
|---|---|
| `Shift+F10, ContextMenu` | on what has the focus in a thing: opens its menu there |
| `Enter, Space` | on the button: opens the menu at the button (native) |
| `Escape` | closes the menu; the focus goes back to where it was |

| Gesture | What it does |
|---|---|
| right button of the mouse | opens the menu of the thing at the mouse |
| a hold of half a second | the same at the finger, which moves less than 10 px |

- The button is the way for all: the keyboard, a screen reader, a person who cannot hold still
- By key the menu opens at what has the focus, and the focus goes back to there
- The menu has the name of the button, so one hears which thing it is for
- The menu of the browser is never lost: one more key held with the right button brings it

## What it is made of

### Elements

- **right-click**: any element round the things and their menu; it is the component
- **thing**: what a person points at: a line of a list, a card, the tr of a work table. With a value of its own in `data-value`, or in the button
- **opener**: in each thing: a native button with `popovertarget="<id>"` and a name that says which thing. In a work table it is the button of the row, as it is there
- **menu**: the component `menu`. One for all things, or one for each: it is the one that the button opens
- **item**: in the menu: what can be done with the thing

#### Layout

`right-click.css`, and `hang.css` for the menu

#### The rule

the same menu as the button, never a second one. The browser keeps its own menu on a link, in a field, on words that are marked, with Shift, and where the button is missing or off. The menu begins at the point, goes along when the page scrolls, and closes when its thing is out of view. When the app draws the things again, the menu stays with the one whose button has the same value, and closes when there is none

### States

- **rest**: as it is
- **hover**: the thing: `:hover`. The button: `:hover`
- **focus**: the button: `:focus-visible`
- **pressed**: the button: `:active`
- **menu open**: the thing: `:has([aria-expanded="true"])`. The button: `[aria-expanded="true"]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {thing, open, act} before the menu of a thing opens: act is its button. Now the app can turn items off for this thing; `preventDefault()` opens nothing. {thing, value, on, item, act} after a person chose: the menu is closed. Both come on the component, for a press on the button too. The events of the menu come up as well: look at e.target. In a work table that component says it, with {row}

### Rules

#### The library never

- makes a node or writes a word
- opens a menu that no button opens
- takes the menu of the browser from a link or a field
- says that a thing can be held

#### The library writes

- nothing of its own: the menu and its button are those of `menu`, or of `work-table`
- it holds back the menu of the browser, and the click at the end of a hold

#### When your app draws the state (data-controlled)

no difference: there is no state. What `menu` says of it is true here

#### A theme draws

- the button in each thing, in sight at all times: 44 px, 24 px or more when dense
- the thing whose menu is open, so a person sees what the menu is for
- what `menu` asks for

### Status

- **State**: (In progress)
- **Since**: [`f454e9a1`](https://github.com/apcanario/toolkit/commit/f454e9a1), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Menu on right click" of docs/plans/ar-17/README.md, and of WAI-ARIA the pattern menubar ("a command, such as Shift + F10, that opens a context specific menu"). No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
