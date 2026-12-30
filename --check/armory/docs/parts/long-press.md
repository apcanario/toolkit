[Actions](../components.md#actions)

# Long press

(Done)

Hold a thing for half a second to get what else can be done with it; a key does the same.

It works, each theme draws it, and no change is planned.

## The component

### Two rows that can be held

**Good.** A tap does the first thing, a hold the rare one.

long-press.rows.html:

```html
<style>
[data-el="held"] { -webkit-touch-callout: none; user-select: none; display: block }
</style>

<button type="button" data-part="long-press" data-el="held">Letter to the bank</button>
<button type="button" data-part="long-press" data-el="held">Order paper</button>
<p role="status"></p>

<script type="module">
import './lib/long-press.js';
import { mount } from './lib/core.js';

const said = document.querySelector('[role="status"]');
document.addEventListener('click', e => { if (e.target.matches('button')) said.textContent = `Open: ${e.target.textContent}`; });
document.addEventListener('partchange', e => { if (e.detail.hold) said.textContent = `What to do with: ${e.target.textContent}`; });
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Long press from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py long-press --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`long-press.js`](../try/lib/long-press.js)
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

- A tap has its meaning already, and a second, rarer one is needed on the same thing (Seen in [ram www/js/app.js](https://github.com/apcanario/ram/blob/95a79eb/www/js/app.js): `longPress()`, for Edit and Delete of an item that a tap ticks)
- Small screens with no room for a button in each row (Seen in [2026-12-23-components.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/2026-12-23-components.md), section 1, the behaviour that has no drawing of its own: grv, ram and rstr have it)

### Not when

- It is the only way to something that a person needs
  
  **Then: [Button](../parts/button.md)**. Nobody sees that a thing can be held.
- The hold opens a menu that a button opens too
  
  **Then: [Right click](../parts/right-click.md)**. It opens that menu at the finger, at the mouse and by key, with no code of the app.
- There is room for a button in the row
  
  **Then: [Disclosure](../parts/disclosure.md)**. A row that opens shows what can be done.
- A sound or a move goes on while the finger is down
  
  **Then: Nothing here**. A hold here is one moment, at its end nothing is sent.

**Other components send you here when**

- One thing has a second, rarer action, and there is no room for another button (Rather than [Button](button.md): a button does one thing at a tap; that component adds what a hold does)
- A hold does one single thing, and opens no menu (Rather than [Right click](right-click.md): it says that a thing was held, and the app does the rest)

## How to use it

### Your app gives

- What opens: a sheet or a menu with its own way out
- A second way to the same, that a person can see
- A vibration, if it has one

**The markup alone, with no script**

long-press.html:

```html
<button type="button" data-part="long-press" data-el="held">Letter to the bank</button>
<button type="button" data-part="tick-row" data-hold="700" data-el="held" aria-pressed="false">Order paper</button>
```

## Get the most out of it

### Words

- Say in a help text or a first use that a thing can be held
- The sheet that opens names the thing

### Limits

- One finger at a time: a second finger is not heard
- The menu of the browser does not open on this element, so on a text field paste needs another way
- With a screen reader on a phone a hold is a gesture of the reader: not tested

### The only way to delete

**Not so.** No focus, no button and no other way: a person with keys cannot reach it.

long-press.bad-only-way.html:

```html
<div data-part="long-press" data-el="held">Throw all away</div>

<script type="module">
import './lib/long-press.js';
import { mount } from './lib/core.js';

// no focus and no button: a person with keys never gets here
document.addEventListener('partchange', e => { e.target.textContent = 'All is gone'; });
mount(document);
</script>
```

### Beside it

[Button](../parts/button.md), [Sheet](../parts/sheet.md), [Tick row](../parts/tick-row.md)

## Keys and access

| Key | What it does |
|---|---|
| `ContextMenu, Shift+F10` | the same as a hold: the keys that open the menu of a thing |

- What is held must be able to take the focus, or no key reaches it
- A person who cannot hold still for half a second needs the second way

## What it is made of

### Elements

- **held**: any element that can take the focus, with `data-part="long-press"`, or with `data-hold` when it is another component already, as a tick row. The number in `data-hold` is the time in ms; with none it is 500

### States

- **rest**: as it is
- **pressed**: `:active`
- **focus**: `:focus-visible`
- **disabled**: `:disabled`, `[aria-disabled="true"]`: no hold
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: { hold }: "press" when it was held, "key" when a key asked. It changes nothing: the app opens its menu or sheet. `preventDefault()` on a press: it was no hold, and the click at its end is a tap again

### Rules

#### The library never

- draws that a hold is near
- vibrates: engines/haptics does, in the listener
- opens anything
- stops a scroll: a finger that moves 10 px is no hold

#### The library writes

- nothing. It holds back the click at the end of a hold, and the menu of the browser on this element

#### When your app draws the state (data-controlled)

no difference: there is no state

#### A theme draws

- -webkit-touch-callout: none and user-select: none on what is held, or the phone marks the words
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more

### Status

- **State**: (Done)
- **Since**: [`014954e`](https://github.com/apcanario/toolkit/commit/014954e), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/ram at 95a79eb: `www/js/app.js`:97 (longPress). Of the library: the key, and one press at a time

## Themes

- **Drawn in**: minimal, esc, ram, wado, rdr, academy, rstr, rlx, grv, portfolio, rcl, fantasy, scifi, eightbit, tube

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
