[Layout and overlays](../components.md#layout-and-overlays)

# Fit

(Done)

A name of one line that gets smaller until it is in its box, and is cut only at the smallest size that can be read.

It works, each theme draws it, and no change is planned.

## The component

### Two names on buttons

**Good.** The long one is a little smaller, the short one keeps its size.

fit.names.html:

```html
<style>
[data-el="words"] { display: block; width: 150px; font: 400 24px/1.3 sans-serif; white-space: nowrap; overflow: hidden; text-overflow: ellipsis }
</style>

<button type="button" data-part="fit" data-el="words">Garden and balcony</button>
<button type="button" data-part="fit" data-el="words">Coaching</button>

<script type="module">
import './lib/fit.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Fit from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py fit --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`fit.js`](../try/lib/fit.js)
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

- A person types the names, and the tile or button has a fixed place (Seen in [ram www/js/fit.js](https://github.com/apcanario/ram/blob/95a79eb/www/js/fit.js): `fit()`, on tiles, chips and buttons)
- Large type in a narrow column (Seen in [2026-12-23-components.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/2026-12-23-components.md), section 1, the behaviour that has no drawing of its own: ram, rstr, grv and portfolio have it)

### Not when

- It is a sentence
  
  **Then: Nothing here**. Text breaks into lines; small text in one line is worse to read.
- The box has a known width and the words are the app's own
  
  **Then: Nothing here**. A size in cqi or `clamp()` needs no script.
- The names of a group must have one size
  
  **Then: Nothing here**. Each element is fitted alone.

**Other components send you here when**

- The words of the button come from a person, and its place is fixed (Rather than [Button](button.md): a long name is cut in a button; that component makes the words smaller until they are in it)
- It is a name on a button or a tile (Rather than [Cut words](cut-words.md): there is no room for a second button, and a smaller size often is enough)

## How to use it

### Your app gives

- One line: nowrap, and what cuts it
- A call of `fitAll()` after it wrote words, changed the width or showed a view

**The markup alone, with no script**

fit.html:

```html
<button type="button" data-part="fit" data-el="words">Garden and balcony</button>
<button type="button" data-part="button" data-fit="14" data-el="words">Coaching</button>
```

## Get the most out of it

### Words

- Short names first: this is the net, not the plan

### Limits

- It reads and writes for each px: keep it for some dozens of names, not for a table
- It does not see that a box got another width: the app says it
- Words in a face of whole dots get sizes between two dots

### A sentence

**Not so.** It ends in three dots at 12 px: let it break.

fit.bad-sentence.html:

```html
<style>
[data-el="words"] { display: block; width: 200px; font: 400 24px/1.3 sans-serif; white-space: nowrap; overflow: hidden; text-overflow: ellipsis }
</style>

<p data-part="fit" data-el="words">A sentence that a person must read to the end is not a name: it breaks into lines.</p>

<script type="module">
import './lib/fit.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Button](../parts/button.md), [Card](../parts/card.md), [Row](../parts/row.md), [Cut words](../parts/cut-words.md)

## Keys and access

- The words are whole for a screen reader, also when they are cut
- A person who makes the text larger gets less of it on names that are at their limit: keep the smallest size at 12 px or more

## What it is made of

### Elements

- **words**: any element with words in one line, with `data-part="fit"`, or with `data-fit` when it is another component already. The number in `data-fit` is the smallest size in px; with none it is 12

### States

- **fits**: as it is
- **smaller**: font-size in the style of the element
- **cut**: at the smallest size, with text-overflow of the front end
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

None.

#### Calls

- **fitAll(root, selector)**: each one in `root` again, also `root` itself. The app calls it when it wrote other words, when the width changes, when a hidden view is shown, and when document.fonts is ready. selector: another mark than `[data-fit]`
- **fit(el, floor)**: one element

```js
import { fit, fitAll } from './lib/fit.js';
```

### Rules

#### The library never

- makes words larger
- breaks a line
- goes under the smallest size
- listens to the size of the page

#### The library writes

- font-size in the style of the element, in whole px under the size of the front end

#### When your app draws the state (data-controlled)

no difference: there is no state

#### A theme draws

- white-space: nowrap, overflow: hidden, text-overflow: ellipsis and the full size, in a style sheet: the component takes a font-size in the style of the element away
- text that can be read at the smallest size

### Status

- **State**: (Done)
- **Since**: [`014954e`](https://github.com/apcanario/toolkit/commit/014954e), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/ram at 95a79eb: `www/js/fit.js`

## Themes

- **Drawn in**: minimal, esc, ram, wado, rdr, academy, rstr, rlx, grv, portfolio, rcl, fantasy, scifi, eightbit, tube

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
