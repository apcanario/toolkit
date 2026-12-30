[Layout and overlays](../components.md#layout-and-overlays)

# Help button

(In progress)

A small sign beside a name that opens a few words about it on a click, and keeps them there.

It works, but not each theme draws it yet.

## The component

### A number that not all people know

**Good.** The field works with no help, and who needs it finds it at the end of its line.

help-button.vat.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">

<div data-part="field" data-el="field">
<label data-el="label" for="vat">VAT number</label>
<input data-el="input" id="vat" name="vat" type="text" autocomplete="off">
<div data-part="help-button" data-el="help-button" style="display: inline-block">
<button type="button" data-el="opener" popovertarget="vat-help" aria-label="Help: VAT number">?</button>
<div data-el="box" id="vat-help" popover data-from="end">
<p data-el="text">The tax office gave it to the firm. It stands on each invoice, at the foot.</p>
<a data-el="link" href="#vat">Where to find it</a>
</div>
</div>
</div>

<script type="module">
import './lib/field.js';
import './lib/help-button.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Help button from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Field comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py help-button field --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`entry.js`](../try/lib/entry.js)
- [`field.js`](../try/lib/field.js)
- [`hang.js`](../try/lib/hang.js)
- [`help-button.js`](../try/lib/help-button.js)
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

- A word in a form or over a column that some people do not know, and most do (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Help on a click (toggletip)": opens a small help box when a person presses an info button, and keeps it open until closed)
- A person on a phone needs the same words as one with a mouse (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Help on a click (toggletip)": text only, or with a link or button inside; on a field label)

### Not when

- Each person needs the words to fill in the field: a format, a limit
  
  **Then: [Field](../parts/field.md)**. Its hint is always there, and nobody has to look for it.
- They are the name of a button with a picture, or one line about a control
  
  **Then: [Tooltip](../parts/tooltip.md)**. Those words come with the mouse and the focus, and need no button of their own.
- There are settings or a job in the box
  
  **Then: [Popover](../parts/popover.md)**. That one has a heading and a name, and its button says what a person does there.
- It is more than three sentences
  
  **Then: [Disclosure](../parts/disclosure.md)**. It pushes the page down, and one can read it beside what it is about.

**Other components send you here when**

- A person looks for help, or for a talk with someone (Rather than [Floating button](floating-button.md): the corner is for the main action, and two things there lie over each other)
- The words help with one field, each time (Rather than [Tour](tour.md): it stays there, and a person opens it when they need it)
- A word needs an explanation, and no machine is in it (Rather than [Machine mark](machine-mark.md): this sign has one meaning, and it is lost when it stands for help too)

## How to use it

### Your app gives

- A button with a name that says what the help is about: "Help: VAT number"
- A box right after the button, with an id and the native attribute popover
- Its place: after the name, or in a field after the input. Never in the label, or its words become the name of the field

**The markup alone, with no script**

help-button.html:

```html
<div data-part="field" data-el="field">
<label data-el="label" for="vat">VAT number</label>
<input data-el="input" id="vat" type="text" autocomplete="off">
<div data-part="help-button" data-el="help-button">
<button type="button" data-el="opener" popovertarget="vat-help" aria-label="Help: VAT number">?</button>
<div data-el="box" id="vat-help" popover data-from="end">
<p data-el="text">The tax office gave it to the firm. It stands on each invoice, at the foot.</p>
<a data-el="link" href="#vat">Where to find it</a>
</div>
</div>
</div>
```

## Get the most out of it

### Words

- What it is, and where one finds it: two or three sentences
- The link in it says where it goes: "Where to find it"
- Nothing that a person must know to go on

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- One more stop on the way through a form, at each field that has it: a long form has three or four, and not one at each field
- A screen reader does not read the words by itself when they open: they are the next thing in the page
- No person has tested it with a screen reader

### The format of a date in the help

**Not so.** Who does not open it writes the day in another way and gets an error: it is a hint of the field.

help-button.bad-format.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">

<label for="day">Day</label>
<input id="day" name="day" type="text" pattern="\d{4}-\d{2}-\d{2}" required>
<div data-part="help-button" data-el="help-button" style="display: inline-block">
<button type="button" data-el="opener" popovertarget="day-help" aria-label="Help: day">?</button>
<div data-el="box" id="day-help" popover>
<p data-el="text">Write the year, the month and the day: 2026-12-28.</p>
</div>
</div>

<script type="module">
import './lib/help-button.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Tooltip](../parts/tooltip.md), [Popover](../parts/popover.md), [Field](../parts/field.md), [Disclosure](../parts/disclosure.md), [Tour](../parts/tour.md), [Machine mark](../parts/machine-mark.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | native, on the button: opens and closes the box. The focus stays at the button |
| `Tab` | into the box when something in it takes the focus, and on from there. When the focus goes on, the box closes, also when it has words alone |
| `Escape` | closes the box, and nothing that is under it; the focus goes back to the button |

- The words stand in the page right after the button: a screen reader says that it is open, and reads them next
- The focus stays at the button, so the second press closes what the first one opened
- It needs no hover, and stays until a person has read it

## What it is made of

### Elements

- **help-button**: any element that can hold a div; it is the component. It stands beside the name that it explains, or in a field after the input, and never in the label
- **opener**: a native button. Its `aria-label` says what the help is about: "Help: VAT number"
- **box**: a native popover right after the button: the attribute popover, with no value
- **text**: the words: two or three sentences
- **link**: optional: a native link or a button, for a person who wants to know more. Other things can stand in the box too, and are the app's

#### Takes

- **`data-side`**: optional, on the box: "over" or "beside". With none it is under the button
- **`data-from`**: optional, on the box: "end". It ends where the button ends, as at the end of the line of a field. With none it begins where the button begins

#### Layout

`hang.css`: the box is fixed, as wide and as high as its room at the most, and scrolls when it is higher

#### The rule

it opens on a click and never on hover, so a finger has it too. It stays open until a person closes it, goes on with the Tab key, or clicks beside it. One at a time. The words come right after the button in the page: a screen reader says that it is open, and reads them next

### States

- **rest**: as it is
- **hover**: `opener:hover`
- **focus**: `:focus-visible`
- **pressed**: `opener:active`
- **closed**: `box:not(:popover-open)`
- **open**: `box:popover-open`; at the button `aria-expanded="true"`
- **opening**: @starting-style
- **closing**: transition-behavior: allow-discrete
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {open}, at the box, before it opens and before it closes. `preventDefault()` stops the opening; a close cannot be stopped

### Rules

#### The library never

- opens it on hover or on focus
- moves the focus when it opens
- makes a node, or writes a word

#### The library writes

- `aria-expanded` and `aria-controls` on the button
- popovertarget on the button and an id on the box, where one is missing
- role note on the box
- left, top, `--hang-wide`, `--hang-high` and `--hang-at` on the box
- `data-hangs`: the side that it took: under, over, left or right

#### When your app draws the state (data-controlled)

`data-controlled` on the box: the browser has the state, and the app writes the ids, the role, `aria-controls` and `aria-expanded`. The library finds the place of the box, hears Escape, closes it when the focus goes on, and gives the focus back

#### A theme draws

- the sign: a letter or a picture of 3:1 or more, small beside the name, in a hit area of 44 by 44 px or more, 24 or more when dense
- that its box is open, in more than its colour
- the box: a ground, an edge that tells it from the page, a padding and a width; no place, no greatest height and no overflow
- `display` on `:popover-open` only, or the box always shows
- a focus mark with 3:1 against the ground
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

The line "Help on a click (toggletip)" of docs/plans/ar-17/README.md, and the pattern disclosure of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
