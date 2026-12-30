[Layout and overlays](../components.md#layout-and-overlays)

# Tooltip

(In progress)

A few words about a control, while the mouse or the focus of the keyboard is on it.

It works, but not each theme draws it yet.

## The component

### A picture that has a name, and a button with a warning

**Good.** The first words are the name of the button, the second ones say more; both are there with no mouse too.

tooltip.picture.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">

<button type="button" data-el="opener" aria-labelledby="undo">&#8630;</button>
<button type="button" data-el="opener" aria-describedby="lock">Close the month</button>
<div data-part="tooltip" data-el="tooltip" id="undo" popover="manual">Undo</div>
<div data-part="tooltip" data-el="tooltip" id="lock" popover="manual">Nobody can change December after this</div>

<script type="module">
import './lib/tooltip.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Tooltip from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py tooltip --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`hang.js`](../try/lib/hang.js)
- [`tooltip.js`](../try/lib/tooltip.js)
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

- A button has a picture and no word: these words are its name (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Button with a picture only": always with a tooltip)
- A control has its word, and one short line more helps some people (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Tooltip": a few words about a control when the pointer or the focus is on it)

### Not when

- There is a link or a button in it
  
  **Then: [Popover](../parts/popover.md)**. Nobody can get to it: the words go when the focus leaves the control.
- Each person needs it: a format, a price, a reason
  
  **Then: Nothing here**. A finger has no hover and sees no tooltip. Write it on the page, as the hint of a field.
- It says what is wrong with a value
  
  **Then: [Field](../parts/field.md)**. An error stays until it is repaired.
- It tells that something was done
  
  **Then: [Toast](../parts/toast.md)**. That comes by itself, and not when a mouse passes.

**Other components send you here when**

- They are the name of a button with a picture, or one line about a control (Rather than [Help button](help-button.md): those words come with the mouse and the focus, and need no button of their own)
- It is a few words about a control, with nothing to press (Rather than [Popover](popover.md): that one needs no click, and comes with the focus)
- A button with a picture needs its name (Rather than [Tour](tour.md): it is there at each visit, and a tour is seen one time)

## How to use it

### Your app gives

- An element with an id, `popover="manual"` and words alone, beside the control
- `aria-labelledby` on the control when the words are its name, `aria-describedby` when they say more
- For a control in a dialog: its place in that dialog

**The markup alone, with no script**

tooltip.html:

```html
<button type="button" data-part="button" data-el="opener" data-kind="quiet" aria-labelledby="put-away"><svg data-own viewBox="0 0 16 16" aria-hidden="true"><path d="M1.500 1.500h13v3h-13zM2.500 4.500v10h11v-10M6 7.500h4"/></svg></button>
<button type="button" data-part="button" data-el="opener" aria-describedby="when">Publish</button>
<div data-part="tooltip" data-el="tooltip" id="put-away" popover="manual">Put away</div>
<div data-part="tooltip" data-el="tooltip" id="when" popover="manual">It goes out at six in the evening</div>
```

## Get the most out of it

### Words

- The name of a button is what it does: "Undo"
- One line of ten words or less, and no full stop
- Not the word that stands on the control already

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- A finger sees none
- A control that is off with the native disabled takes no focus and tells no mouse: write `aria-disabled` when its words count
- No person has tested it with a screen reader

### A link in a tooltip

**Not so.** The keyboard cannot reach the link, for the words go with the focus: that is a popover.

tooltip.bad-link.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">

<button type="button" data-el="opener" aria-describedby="rate">Rate</button>
<div data-part="tooltip" data-el="tooltip" id="rate" popover="manual">The rate of today. <a href="#rates">All rates</a></div>

<script type="module">
import './lib/tooltip.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Button](../parts/button.md), [Popover](../parts/popover.md), [Help button](../parts/help-button.md), [Tour](../parts/tour.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | to the control: the words come at once; away from it: they go |
| `Escape` | takes the words away, and nothing that is under them; the focus stays where it is |

- The words are the name or the description of the control also while nobody sees them
- They stay while the mouse is on them, so a person who makes the page larger can read them
- One key takes them away, and the focus stays where it is

## What it is made of

### Elements

- **tooltip**: an element with an id and `popover="manual"`; it is the component, and holds words alone: no link, no button, no field
- **opener**: the control that names it: `aria-labelledby="<id>"` when the words are its name (a button with a picture only), `aria-describedby="<id>"` when they say more about it

#### Takes

- **`data-side`**: optional: "over" or "beside". With none it is under the control

#### Layout

`hang.css`: the box is fixed, and never outside the window

#### The rule

the mouse rests half a second on the control, then the words come; for the next control at once. They stay while the mouse is on the control or on the words, and while the control has the focus of the keyboard. A press on the control takes them away. One at a time

### States

- **closed**: `:not(:popover-open)`
- **open**: `:popover-open`
- **opening**: @starting-style
- **closing**: transition-behavior: allow-discrete
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {open}, before the words come and before they go. `preventDefault()` stops the first one

#### Calls

- show(el, at): show the words at a control, in code
- `close()`: take away the words that are there

```js
import { show, close } from './lib/tooltip.js';
```

### Rules

#### The library never

- gives it the focus
- shows it to a finger, which has no hover: what a person needs stands on the page
- writes the words

#### The library writes

- role tooltip
- left, top, `--hang-wide` and `--hang-high` on the box
- `data-hangs`: the side that it took

#### When your app draws the state (data-controlled)

the app writes the role. The library still opens, places and closes the words

#### A theme draws

- the box: a ground, an edge that tells it from the page, a padding and a greatest width
- no place and no greatest height: these are the library's
- `display` on `:popover-open` only, or the words always show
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

The line "Tooltip" of docs/plans/ar-17/README.md, the pattern tooltip of WAI-ARIA and WCAG 1.4.13. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
