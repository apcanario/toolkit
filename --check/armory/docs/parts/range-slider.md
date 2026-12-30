[Inputs and selection](../components.md#inputs-and-selection)

# Range slider

(In progress)

A least and a most on one line, each with a thumb of its own.

It works, but not each theme draws it yet.

## The component

### Lamps from 20 to 80 euros

**Good.** The list changes while the thumb moves, and the number that is left is said.

range-slider.lamps.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/range-slider.css">
<style>
/* a theme draws it. With no theme the browser draws the two thumbs, and this line the track */
[data-el="low"], [data-el="high"] { background: none; }
</style>

<div data-part="range-slider" data-el="range-slider">
<span data-el="name" id="lamp">Price</span>
<span data-el="words"><label data-el="low-label" for="lamp-low">from</label> <output data-el="low-says" for="lamp-low" data-text="{value} €">0 €</output> <label data-el="high-label" for="lamp-high">to</label> <output data-el="high-says" for="lamp-high" data-text="{value} €">120 €</output></span>
<div data-el="track">
<input data-el="low" id="lamp-low" name="low" type="range" min="0" max="120" step="5" value="0" autocomplete="off">
<input data-el="high" id="lamp-high" name="high" type="range" min="0" max="120" step="5" value="120" autocomplete="off">
</div>
</div>
<ul>
<li data-price="25">Desk lamp, 25 €</li>
<li data-price="60">Floor lamp, 60 €</li>
<li data-price="110">Ceiling lamp, 110 €</li>
</ul>
<p role="status">3 lamps</p>

<script type="module">
import './lib/range-slider.js';
import { mount } from './lib/core.js';

mount(document);
const low = document.getElementById('lamp-low'), high = document.getElementById('lamp-high'), lamps = [...document.querySelectorAll('[data-price]')];
document.addEventListener('input', () => { for (const lamp of lamps) lamp.hidden = +lamp.dataset.price < +low.value || +lamp.dataset.price > +high.value; });
// said when the thumb has come to rest, and not at each step
document.addEventListener('change', () => { document.querySelector('[role="status"]').textContent = `Lamps in the list: ${lamps.filter(lamp => !lamp.hidden).length}`; });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Range slider from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py range-slider --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`entry.js`](../try/lib/entry.js)
- [`range-slider.js`](../try/lib/range-slider.js)
- [`lib.css`](../try/lib/lib.css)
- [`range-slider.css`](../try/lib/range-slider.css)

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

- A person makes a list shorter by a price, a size or an age, from this to that (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Two-end slider": price from 10 to 50)
- About right is enough, and one sees the list change with it (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Slider with two thumbs": picks a lowest and a highest value with two handles on one track)

### Not when

- There is one amount
  
  **Then: [Slider](../parts/slider.md)**. A second thumb asks a question that nobody has.
- A person knows the two numbers
  
  **Then: [Number field](../parts/number-field.md)**. To hit 1250 on a line of 300 px takes luck. Two fields, "From" and "To".
- The two are days
  
  **Then: [Date range](../parts/date-range.md)**. A day has a name and a place in a week, and a line shows neither.
- There are five spans or less, and each has a name
  
  **Then: [Choice](../parts/choice.md)**. "under 20 €" is one press.
- One finger sets two amounts that have nothing to do with each other
  
  **Then: [Touch pad](../parts/touch-pad.md)**. Here the one is always the end of the other.

**Other components send you here when**

- It is a range of amounts, as a price (Rather than [Date range](date-range.md): about right is enough there, and a day is exact)
- A person sets a range, as a price from and to (Rather than [Facets](facets.md): a choice is on or off. A range with two ends is a component of its own)
- A least and a most, and about right is enough (Rather than [Number field](number-field.md): one sees the whole span, and two drags set it)
- A person picks a least and a most on one line (Rather than [Slider](slider.md): there is one thumb here, and two sliders with a name each can cross)

## How to use it

### Your app gives

- Two native ranges with the same least, most and step, and a name each for the form
- A name for both, and a short one for each thumb
- The words of a value when they are more than the number and a unit: "1.250 €"
- `sync(part)` after it writes a value in code
- To get the most out of it: begin with the whole span, so that nothing is hidden before a person moves it

**The markup alone, with no script**

range-slider.html:

```html
<div data-part="range-slider" data-el="range-slider">
<span data-el="name" id="price">Price</span>
<span data-el="words"><label data-el="low-label" for="price-low">from</label> <output data-el="low-says" for="price-low" data-text="{value} €">10 €</output> <label data-el="high-label" for="price-high">to</label> <output data-el="high-says" for="price-high" data-text="{value} €">50 €</output></span>
<div data-el="track">
<input data-el="low" id="price-low" name="price-low" type="range" min="0" max="100" value="10">
<input data-el="high" id="price-high" name="price-high" type="range" min="0" max="100" value="50">
</div>
</div>
```

## Get the most out of it

### Words

- The name is the thing: "Price"
- The names of the thumbs are "from" and "to"; read after the name they make sense alone: "Price from"
- A value has its unit: "50 €"
- When the top end is open, the words say so: "200 € and more"

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- A screen reader says the ends of the whole line and not that the other thumb stops this one: HTML asks to write no other end on a native range
- An exact number is slow to hit: put two fields beside it where it matters
- Two thumbs on one place look like one; the words say it
- On a phone with a screen reader on it was not tried
- It lies flat
- Before the script runs a finger moves nothing, and the keys can put one thumb past the other
- No person has tested it with a screen reader

### Two thumbs with one name

**Not so.** Both are read as "Price": who does not see the line cannot tell the least from the most.

range-slider.bad-names.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/range-slider.css">
<style>
/* a theme draws it. With no theme the browser draws the two thumbs, and this line the track */
[data-el="low"], [data-el="high"] { background: none; }
</style>

<div data-part="range-slider" data-el="range-slider" aria-label="Price">
<div data-el="track">
<input data-el="low" name="low" type="range" min="0" max="120" step="5" value="20" aria-label="Price">
<input data-el="high" name="high" type="range" min="0" max="120" step="5" value="80" aria-label="Price">
</div>
</div>

<script type="module">
import './lib/range-slider.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Slider](../parts/slider.md), [Facets](../parts/facets.md), [Number field](../parts/number-field.md), [Date range](../parts/date-range.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: the lower thumb, then the higher one, wherever they are |
| `ArrowRight, ArrowUp` | native: one step more, up to the other thumb |
| `ArrowLeft, ArrowDown` | native: one step less, down to the other thumb |
| `PageUp, PageDown` | native: a larger step |
| `Home, End` | native: to the end, or to the other thumb when that comes first |

- Each thumb is a native range: a screen reader says its name and the words of its value, and can change it
- The names have the thing in them, so a list of controls says "Price from" and not "from"
- The keyboard comes to the lower one first and then to the higher one, also when both are on one place
- The words of the values are not said a second time

## What it is made of

### Elements

- **range-slider**: any element round all of it; it is the component, and it is heard as a group
- **name**: optional when the component has `aria-label`: what the two values are of, "Price"
- **words**: optional: round the words of the two values
- **low-label**: optional when low has `aria-label`: the name of the lower thumb, "from". It is read after the name of the component
- **low-says**: optional: an output with the lower value in words
- **high-label**: optional in the same way: the name of the higher one, "to"
- **high-says**: optional: the same for the higher one
- **track**: round the two inputs, and only them: it hears the finger
- **low**: a native input `type="range"`, with a name of its own for the form
- **high**: the same, after it, with the same min, max and step

#### Takes

- **`data-text`**: on low-says and high-says: the words with "{value}", as "{value} €". With none the app writes the output

#### Layout

`range-slider.css`: both inputs lie on one track. `--thumb` on the component says how wide a thumb of the theme is, in px (16px)

#### Order

- **low, high**: low at the left, high at the right

#### The rule

the two do not cross: the one that moves stops at the other one, and both can have the same value. A press on the track takes the thumb that is nearer. When both lie on each other, the first move that changes a value says which one goes. A touch that becomes a scroll of the page changes nothing. The values go with the form as those of two native ranges

### States

- **rest**: as it is
- **hover**: `track:hover`
- **focus**: `low:focus-visible`, `high:focus-visible`
- **held**: `data-held="low"` or "high" on the component: a finger or a mouse has that thumb
- **disabled**: `input:disabled`. One of the two can be off alone: then it stays, and the other one goes up to it
- **minimum**: `--low`: 0
- **maximum**: `--high`: 1
- **both on one place**: `--low` and `--high` are the same
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **input**: native, at the input that moved, for each step of a key or of a finger. A move that the other thumb stops is no event
- **change**: native, at the same input, when the finger leaves
- **`sync(part)`**: the app calls it after it writes a value, min or max in code

### Rules

#### The library never

- pushes the other thumb, or changes the two
- replaces the native ranges
- makes a node
- knows a number format: the app writes such words

#### The library writes

- value on the input that a finger moves, and on one that would lie past the other
- `--low` and `--high` on the component, 0 to 1
- `data-held` on the component
- the text of low-says and high-says, only with `data-text`; `aria-live="off"` on them
- `aria-valuetext` on each input, from its words
- role group and `aria-labelledby` on the component, `aria-labelledby` on the inputs

#### When your app draws the state (data-controlled)

the app writes `--low`, `--high`, the words, `aria-valuetext`, the role and the names. The library still moves the values, holds them apart and writes `data-held`

#### A theme draws

- one track, and what lies between the two thumbs in another way than the rest
- two thumbs, as wide as `--thumb`, on inputs with no ground of their own
- a track that is 44 px high, 24 px or more when dense
- a focus mark with 3:1 against the ground, at the thumb that has the focus
- disabled, and a thumb that is held

### Status

- **State**: (In progress)
- **Since**: [`68c541a9`](https://github.com/apcanario/toolkit/commit/68c541a9), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Slider with two thumbs" of docs/plans/ar-17/README.md, and the pattern slider (multi-thumb) of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
