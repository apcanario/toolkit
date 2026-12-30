[Lists and data](../components.md#lists-and-data)

# Line in place

(Done)

One found line of a long record with its lines round it, and a button that brings more while it stays in view.

It works, each theme draws it, and no change is planned.

## The component

### The log of a lighthouse

**Good.** Sixty lines and a box with a height; the found line begins in the middle.

line-in-place.log.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/line-in-place.css">
<style>body { margin: 0; font: 16px/1.5 system-ui, sans-serif; } button { border: 1px solid; border-radius: 6px; background: none; color: inherit; font: inherit; } :focus-visible { outline: 3px solid; outline-offset: 2px; } [aria-current="true"]::before { background: currentColor; } [aria-current="true"] > [data-text] { font-weight: 700; } em { font-size: 14px; }</style>

<div style="height: 420px">
<section data-part="line-in-place" data-el="line-in-place" aria-label="Log of the lighthouse">
<div data-el="scroll" tabindex="0"><div data-el="lines"></div></div>
<p data-el="told" role="status"></p>
<p data-el="trouble"></p>
<button data-el="more" type="button">More of the log</button>
</section>
</div>

<script type="module">
import { fill } from './lib/instruments/line-in-place.js';
import { mount } from './lib/core.js';

mount(document);
const SAID = ['Wind from the west, four.', 'Nothing to say.', 'Oil for nine nights.', 'Fog since noon.', 'Cleaned the glass.'];
const LOG = Array.from({ length: 60 }, (_, i) => ({ when: `1931-02-${String(1 + (i >> 2)).padStart(2, '0')}`, who: i % 2 ? 'Rui' : 'Marta', text: SAID[i * 3 % 5] }));
LOG[31].text = 'The horn is broken.\nI ring the bell by hand.';
fill(document.querySelector('[data-part="line-in-place"]'), {
  id: 31,
  lines(id, before, after) {
    const from = Math.max(0, id - before), to = Math.min(LOG.length, id + after + 1);
    return { before: LOG.slice(from, id), line: LOG[id], after: LOG.slice(id + 1, to), first: from === 0, last: to === LOG.length };
  },
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Line in place from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py line-in-place --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/line-in-place.js`](../try/lib/instruments/line-in-place.js)
- [`instruments/make.js`](../try/lib/instruments/make.js)
- [`instruments/place.js`](../try/lib/instruments/place.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/line-in-place.css`](../try/lib/instruments/line-in-place.css)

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

- A search finds one line of a log, minutes or a talk, and the line alone says too little (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i11/cases.md), line in place 1: one line that says too little)
- More must come over the line and under it, and the eye must not lose it (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i11/cases.md), line in place 2: the line that is pushed down)

### Not when

- The whole text is short
  
  **Then: Nothing here**. Show all of it, and scroll to the line.
- A person goes on page by page
  
  **Then: [Pager](../parts/pager.md)**. Here there is one line that counts, and no place in an order.
- The line is one thing of a list, and opens to show more of itself
  
  **Then: [Disclosure](../parts/disclosure.md)**. What comes here is what stands round it.

**Other components send you here when**

- One line of a long text was found, and a person wants what stands round it (Rather than [Pager](pager.md): the line stays in view and more comes on both sides; there are no pages)

## How to use it

### Your app gives

- The line and those round it, as many on each side as it is asked for
- If the first and the last line of the record are among them
- Who and when, for each line
- The words of the button, with the name of the record: More of the log

**The markup alone, with no script**

line-in-place.html:

```html
<section data-part="line-in-place" data-el="line-in-place" aria-label="Log of the lighthouse">
<div data-el="scroll" tabindex="0"><div data-el="lines"></div></div>
<p data-el="told" role="status"></p>
<p data-el="trouble"></p>
<button data-el="more" type="button">More of the log</button>
</section>
```

## Get the most out of it

### Words

- A line is as it was written, with its own breaks
- Who and when are short: 1931-02-11, Rui
- The button says of what there is more

### Limits

- The lines are kept in the page: after some hundred of them a browser gets slow
- A line that changes in the record is not drawn again until the component is filled again
- The height is kept to one dot of the screen
- In Safari on a phone it was not tried while the page still rolls

### A note of three lines

**Not so.** All of it is there from the start: a list of three lines says the same.

line-in-place.bad-note.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/line-in-place.css">
<style>body { margin: 0; font: 16px/1.5 system-ui, sans-serif; } button { border: 1px solid; border-radius: 6px; background: none; color: inherit; font: inherit; } :focus-visible { outline: 3px solid; outline-offset: 2px; } [aria-current="true"]::before { background: currentColor; } [aria-current="true"] > [data-text] { font-weight: 700; } em { font-size: 14px; }</style>

<section data-part="line-in-place" data-el="line-in-place" aria-label="A note">
<div data-el="scroll" tabindex="0"><div data-el="lines"></div></div>
<p data-el="told" role="status"></p>
<p data-el="trouble"></p>
<button data-el="more" type="button">More of the note</button>
</section>

<script type="module">
import { fill } from './lib/instruments/line-in-place.js';
import { mount } from './lib/core.js';

mount(document);
fill(document.querySelector('[data-part="line-in-place"]'), { id: 1, lines: () => ({ before: [{ text: 'Buy milk.' }], line: { text: 'Call the school.' }, after: [{ text: 'Water the plants.' }], first: true, last: true }) });
</script>
```

### Beside it

[Find all](../parts/find-all.md), [Pager](../parts/pager.md), [Disclosure](../parts/disclosure.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | to the lines, which the arrows then scroll, and to more |
| `Enter, Space` | more (native); the focus stays on the button, and goes to the found line when the button goes |

| Gesture | What it does |
|---|---|
| tap | on more: ten more on each side, and the found line stays where it is |

- The found line is marked for a screen reader as the one of now
- New lines are not read out: one sentence says how many came on each side
- When all of it is there the button goes, and the focus goes to the found line
- Not tested: a person who uses it with a screen reader

## What it is made of

### Elements

- **line-in-place**: a section with an `aria-label`; it is the component
- **scroll**: what scrolls when the component stands in a box with a height
- **lines**: empty: the library writes the lines in it
- **told**: role=status: how many came
- **trouble**: empty: more did not come, for the eye
- **more**: the button for more, with the words of the app
- **line**: optional: a line, written by the library

#### Drawn in

reading

#### Data

- **id**: which line
- **lines**: lines(id, before, after): gives { before: [], line, after: [], first, last } or a promise of it; null when the line is not there any more. before: the lines before it, the oldest first; first and last: true when that end of the record is in it. A line is { who, when, text }
- **words**: each, sides, over, under, all, gone, failed. WORDS has the English ones

#### Layout

`line-in-place.css`, the same in each theme: the lines, the found one with a line in a place of 12 px at its side, and the button under them. In a box with a height the lines scroll and the found one begins in the middle; with none the page scrolls

### States

- **the found line**: `aria-current="true"`
- **the lines are on their way**: `aria-busy="true"` on the component, `aria-disabled="true"` on more
- **all of it**: more is hidden
- **the line is gone, or did not load**: `data-none` on the sentence. When lines are there already they stay, and trouble says it
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller letters, less room and lower targets, in each theme that the base draws

### Events

- **`partchange`**: before more lines are asked for; `preventDefault()` keeps them away. { phase: "more", id, before, after, by }: how many there will be on each side; hand or key

#### Calls

- **fill(part, data)**: the found line with three on each side; again with another id: that one
- **`more(part)`**: ten more on each side, by the app; no event

```js
import { fill, more } from './lib/instruments/line-in-place.js';
```

### Rules

#### The library never

- reads the record itself
- cuts a line, or changes its line breaks
- reads the new lines aloud: it says how many came

#### The library writes

- all that is in lines, told and trouble
- `aria-busy` on the component
- hidden and `aria-disabled` on more
- `tabindex="0"` on scroll
- `--place-room` on the component

#### When your app draws the state (data-controlled)

no

#### A theme draws

- the line at the side of the found line
- who and when, over the words
- the button, and that it waits
- what did not load
- a focus mark with 3:1
- words with 4.5:1

### Status

- **State**: (Done)
- **Since**: [`68a2c9f`](https://github.com/apcanario/toolkit/commit/68a2c9f), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

An app of the same person that is not public; docs/plans/i11/cases.md. New here: the found line stays under the eye, a line at its side and not a colour alone, what a screen reader hears

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
