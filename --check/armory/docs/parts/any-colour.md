[Inputs and selection](../components.md#inputs-and-selection)

# Any colour

(In progress)

A field for any colour: one types its code or its name, or picks it by hand in a box beside it.

It works, but not each theme draws it yet.

## The component

### The colour of a shop

**Good.** The code can be typed and copied, the box is there for the eye, and the page shows the colour at each step.

any-colour.shop.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/any-colour.css">
<style>button, input { min-height: 44px; box-sizing: border-box; font: inherit; } [data-part="any-colour"] { gap: 8px; } [data-el="opener"] { width: 44px; border: 1px solid; background: var(--now); } #paint-box { width: 280px; padding: 12px; } [data-el="area"] { height: 160px; background: linear-gradient(to top, black, transparent), linear-gradient(to right, white, var(--hue)); } [data-el="area"]::before { content: ""; position: absolute; left: calc(var(--strength) * 100% - 8px); bottom: calc(var(--light) * 100% - 8px); width: 12px; height: 12px; border: 2px solid #000; outline: 2px solid #fff; } [data-el="option"]::before { content: ""; display: inline-block; width: 16px; height: 16px; margin-inline-end: 8px; background: var(--own); } [data-el="option"][aria-checked="true"] { text-decoration: underline; } #front { padding: 16px; border-block-start: 24px solid #2f6f8f; }</style>

<div data-part="field" data-el="field">
<label data-el="label" for="paint">Colour of the shop</label>
<div data-part="any-colour" data-el="any-colour">
<button type="button" data-el="opener" popovertarget="paint-box" aria-label="Pick a colour"></button>
<div data-el="box" id="paint-box" popover aria-label="Pick a colour">
<div data-el="area" role="slider" tabindex="0" aria-label="How strong and how light" aria-valuenow="67" data-text="{strength} percent strong, {light} percent light"></div>
<input data-el="hue" type="range" min="0" max="359" value="200" aria-label="Hue">
<div data-el="ready" role="radiogroup" aria-label="Colours of the shop"><button type="button" data-el="option" value="#2f6f8f">River</button><button type="button" data-el="option" value="#c8452d">Brick</button><button type="button" data-el="option" value="#e0a526">Crust</button><button type="button" data-el="option" value="#4f7a4a">Sage</button><button type="button" data-el="option" value="#6b4a7d">Plum</button><button type="button" data-el="option" value="#efe8da">Flour</button></div>
</div>
<input data-el="input" id="paint" name="paint" type="text" value="#2f6f8f" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false">
</div>
<p data-el="hint">A code as #2f6f8f, or a name as teal</p>
<p data-el="error" hidden>This is no colour. Write a code as #2f6f8f</p>
</div>
<p id="front">Mill Bakery</p>

<script type="module">
import './lib/field.js';
import './lib/any-colour.js';
import { mount } from './lib/core.js';

mount(document);
const paint = document.getElementById('paint'), front = document.getElementById('front');
// at each step of a finger too. While a code is half typed the last colour stays
paint.addEventListener('input', () => { if (/^#[0-9a-f]{6}$/.test(paint.value)) front.style.borderColor = paint.value; });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Any colour from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Field comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py any-colour field --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`any-colour.js`](../try/lib/any-colour.js)
- [`art.js`](../try/lib/art.js)
- [`entry.js`](../try/lib/entry.js)
- [`field.js`](../try/lib/field.js)
- [`hang.js`](../try/lib/hang.js)
- [`strokes.js`](../try/lib/strokes.js)
- [`lib.css`](../try/lib/lib.css)
- [`any-colour.css`](../try/lib/any-colour.css)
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

- A person knows the code of the colour, and it must be that one (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Pick any colour": type the code: the sure way)
- A drawing, a label or a shop needs a colour that nobody can foresee (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Any colour": for drawing tools)

### Not when

- There are a few colours, and no other one is right
  
  **Then: [Choice](../parts/choice.md)**. All of them are in sight, and one press is enough.
- The colour stands for a thing, such as a kind of work
  
  **Then: [Select](../parts/select.md)**. One looks for the name of the thing, and the app has the colour.
- A person sets how strong one thing is
  
  **Then: [Slider](../parts/slider.md)**. It is one number and no colour.

## How to use it

### Your app gives

- The first colour, or none
- The ready colours with their names, when there are some
- The words of the label, the hint and the error
- The same check on the server: what comes is a text

**The markup alone, with no script**

any-colour.html:

```html
<div data-part="field" data-el="field">
<label data-el="label" for="paint">Colour of the shop</label>
<div data-part="any-colour" data-el="any-colour">
<button type="button" data-el="opener" popovertarget="paint-box" aria-label="Pick a colour"></button>
<div data-el="box" id="paint-box" popover aria-label="Pick a colour">
<div data-el="area" role="slider" tabindex="0" aria-label="How strong and how light" aria-valuenow="67" data-text="{strength} percent strong, {light} percent light"></div>
<input data-el="hue" type="range" min="0" max="359" value="200" aria-label="Hue">
<div data-el="ready" role="radiogroup" aria-label="Colours of the shop"><button type="button" data-el="option" value="#2f6f8f">River</button><button type="button" data-el="option" value="#c8452d">Brick</button><button type="button" data-el="option" value="#e0a526">Crust</button><button type="button" data-el="option" value="#4f7a4a">Sage</button><button type="button" data-el="option" value="#6b4a7d">Plum</button><button type="button" data-el="option" value="#efe8da">Flour</button></div>
</div>
<input data-el="input" id="paint" name="paint" type="text" value="#2f6f8f" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false">
</div>
<p data-el="hint">A code as #2f6f8f, or a name as teal</p>
<p data-el="error" hidden>This is no colour. Write a code as #2f6f8f</p>
</div>
```

## Get the most out of it

### Words

- The label says what gets the colour: "Colour of the shop"
- The hint shows a code: "A code as #2f6f8f, or a name as teal"
- A ready colour has the name that people use for it: "Brick", and not "Red 3"

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- No colour that is seen through, no gradient, and no way to take a colour from the screen
- A newer way to write a colour, such as `oklch()`, is not read
- With no script the code goes out as it was typed, and nobody checks it
- The area is one slider for two values: a screen reader that swipes changes the strength alone; the light goes with the arrows up and down, or by typing
- No person has tested it with a screen reader, and no hand on a real phone

### Words that say nothing

**Not so.** "Colour 3" helps nobody who does not see it, no hint says how a code is written, and "Not valid" does not say what to do.

any-colour.bad-names.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/any-colour.css">
<style>button, input { min-height: 44px; box-sizing: border-box; font: inherit; } [data-part="any-colour"] { gap: 8px; } [data-el="opener"] { width: 44px; border: 1px solid; background: var(--now); } #paint-box { width: 280px; padding: 12px; } [data-el="area"] { height: 160px; background: linear-gradient(to top, black, transparent), linear-gradient(to right, white, var(--hue)); } [data-el="area"]::before { content: ""; position: absolute; left: calc(var(--strength) * 100% - 8px); bottom: calc(var(--light) * 100% - 8px); width: 12px; height: 12px; border: 2px solid #000; outline: 2px solid #fff; } [data-el="option"]::before { content: ""; display: inline-block; width: 16px; height: 16px; margin-inline-end: 8px; background: var(--own); } [data-el="option"][aria-checked="true"] { text-decoration: underline; }</style>

<div data-part="field" data-el="field">
<label data-el="label" for="paint">Colour</label>
<div data-part="any-colour" data-el="any-colour">
<button type="button" data-el="opener" popovertarget="paint-box" aria-label="Pick a colour"></button>
<div data-el="box" id="paint-box" popover aria-label="Pick a colour">
<div data-el="area" role="slider" tabindex="0" aria-label="How strong and how light" aria-valuenow="67" data-text="{strength} percent strong, {light} percent light"></div>
<input data-el="hue" type="range" min="0" max="359" value="200" aria-label="Hue">
<div data-el="ready" role="radiogroup" aria-label="Colours"><button type="button" data-el="option" value="#2f6f8f">Colour 1</button><button type="button" data-el="option" value="#c8452d">Colour 2</button><button type="button" data-el="option" value="#e0a526">Colour 3</button><button type="button" data-el="option" value="#4f7a4a">Colour 4</button><button type="button" data-el="option" value="#6b4a7d">Colour 5</button><button type="button" data-el="option" value="#efe8da">Colour 6</button></div>
</div>
<input data-el="input" id="paint" name="paint" type="text" value="#2f6f8f" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false">
</div>
<p data-el="hint">Choose well</p>
<p data-el="error" hidden>Not valid</p>
</div>

<script type="module">
import './lib/field.js';
import './lib/any-colour.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Field](../parts/field.md), [Choice](../parts/choice.md), [Slider](../parts/slider.md), [Time field](../parts/time-field.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: the button, the code. With the box open: the area, the hue, one stop in the ready colours, and out; then the box closes |
| `Enter, Space` | on the button: opens the box and closes it. On a ready colour: takes it, and the box stays |
| `ArrowRight, ArrowLeft` | on the area: one percent stronger or weaker, with Shift ten; from right to left they change places. On the hue: native. In the ready colours: the next one, and it is taken |
| `ArrowUp, ArrowDown` | on the area: one percent lighter or darker, with Shift ten. On the hue: native. In the ready colours: the one before, and the next one |
| `PageUp, PageDown` | on the area: ten percent lighter or darker |
| `Home, End` | on the area: no strength, and all of it |
| `Escape` | closes the box; the colour stays as it is now, and the focus goes back to the button |

- All of it can be done by typing: nobody needs the box
- The area is heard as one slider with both numbers in words
- Each ready colour has a name that one sees and hears
- A code that is no colour is told by the field, when one leaves it

## What it is made of

### Elements

- **field**: the component `field` round it: its label, its hint and its error, with all of its contract
- **any-colour**: any element in the field, round the button, the box and the input; it is the component
- **opener**: a native button with `type="button"`, popovertarget and a name. It shows the colour
- **box**: a native popover (the attribute popover) right after the button, with an `aria-label`
- **area**: in the box: an element with `role="slider"`, `tabindex="0"` and a name. To the side the colour gets stronger, up it gets lighter
- **hue**: in the box: a native range from 0 to 359 with a name, and no name for the form
- **ready**: optional, in the box: `role="radiogroup"` with a name, round the colours that the app offers
- **option**: in ready: a native button with `type="button"`, the code as its value and its name in words
- **input**: after the box: a native input with `type="text"` and `dir="ltr"`. Its value is the colour, and goes with the form

#### Takes

- **`data-text`**: on the area: what a screen reader hears, "{strength} percent strong, {light} percent light"
- **`data-from="end"`**: on the box, with `data-side`: as in `popover`

#### Layout

`any-colour.css`: the input takes the room that the button leaves; in the box the area, the hue and the ready colours have one width. `hang.css`: the place of the box

#### Order

- **opener, input**: as one reads: the colour, and its code after it

#### The rule

the value is that of the native input, always #rrggbb in small letters when a person left it, as a native input of the type color sends it. Typed can be: a code of 3 or 6 letters with # or without, `rgb()`, `hsl()`, and the names of CSS, but for those that stand for a colour of the page or of the system, as currentcolor or Canvas. What is seen through is no colour here. A grey keeps the hue that a person picked, and black keeps its strength too, as long as the page is open. A code that is no colour is not valid: the browser holds the form back, and the error of the field shows. Empty is no colour, and right unless the input has required

### States

- **rest**: as it is
- **hover**: `:hover`, of each control
- **focus**: `:focus-visible`, of each control
- **pressed**: `:active`, of a button, the area and the hue
- **closed**: `box:not(:popover-open)`
- **open**: `box:popover-open`; at the opener `aria-expanded="true"`
- **opening**: @starting-style
- **closing**: transition-behavior: allow-discrete
- **empty**: `data-none` on the component: no colour, or a code that nobody can read
- **not valid**: `input[aria-invalid="true"]`
- **disabled**: `input:disabled`; the opener has `aria-disabled`
- **read only**: `input:read-only`; the opener has `aria-disabled`
- **chosen**: `option[aria-checked="true"]`: the colour of the input is this one
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {value, hue, strength, light}, before the library writes a value: value as "#2f6f8f", hue from 0 to 360, the two others from 0 to 1. `preventDefault()` leaves the input as it is. From the box: {open}, and `preventDefault()` keeps it closed. {valid} comes from the field
- **input, change**: native on the input, and the same two after a colour from the box: input at each step of a finger, change when it lets go. A name or a short code that was typed is written as a code when one leaves the field, and then the two come once more. The range sends its own two too: ask e.target
- **`sync(part)`**: the app calls it after it writes value or readOnly in code

#### Calls

- **`read(text)`**: "#rrggbb" for each text that is a colour, or null

```js
import { read } from './lib/any-colour.js';
```

### Rules

#### The library never

- makes a node
- changes a code while a person types it
- judges if words can be read on the colour
- keeps the colours that were used before

#### The library writes

- value on the input; setCustomValidity on it, with the words of the error, when the app has said nothing of its own
- `--now`, `--hue`, `--strength`, `--light` and `data-none` on the component, `--own` on each option
- `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext` and `aria-disabled` on the area; the value and disabled on the hue
- role radio, `aria-checked` and tabindex on the options
- popovertarget, `aria-haspopup`, `aria-expanded` and `aria-disabled` on the opener
- what `hang.js` sets on the box: left, top, `data-hangs`

#### When your app draws the state (data-controlled)

with `data-controlled` on the component the app writes the value and all that is in `sets`. The library sends `partchange` with the new value and where the area and the hue would stand

#### A theme draws

- what `field` asks for
- the colour on the button, with an edge that tells it from the ground, and a sign that something opens
- no colour, told from white
- the area: white to `--hue` in the way one reads, black from below, with an edge
- the place on the area and on the hue with 3:1 on each colour: a line of the ink and one of the ground
- the chosen ready colour in more than its colour
- a focus mark with 3:1 against the ground
- buttons and the hue 44 px high or more, 24 or more when dense
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`def5ec2a`](https://github.com/apcanario/toolkit/commit/def5ec2a), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

The line "Pick any colour" of docs/plans/ar-17/README.md, and the patterns slider and radio group of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
