[Reading and media](../components.md#reading-and-media)

# Cited answer

(Done)

A text with small numbers after its facts: a tap on one opens the source that the fact comes from, over the text.

It works, each theme draws it, and no change is planned.

## The component

### Two facts of a museum

**Good.** A source is a template in the markup; one number has lost its source, and nothing opens there.

cited-answer.museum.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/cited-answer.css">
<style>body { margin: 0; font: 16px/1.5 system-ui, sans-serif; } button { border: 1px solid; border-radius: 6px; background: none; color: inherit; font: inherit; } :focus-visible { outline: 3px solid; outline-offset: 2px; } [data-el="mark"] { border: 0; } [data-ink] { border: 1px solid; border-radius: 4px; font-size: 12px; } [data-gone] > [data-ink] { border-style: dotted; } [data-el="mark"]:focus-visible { outline: 0; } [data-el="mark"]:focus-visible > [data-ink] { outline: 3px solid; } [data-el="close"]::before { content: "\00D7"; } [data-el="heading"] { font-size: 20px; }</style>

<article data-part="cited-answer" data-el="cited-answer" aria-label="Answer">
<div data-el="text" tabindex="0"></div>
<dialog data-part="sheet" data-el="source">
<div data-el="top"><h2 data-el="heading">Source</h2><button data-el="close" type="button" aria-label="Close"></button></div>
<p data-el="told" role="status"></p>
<div data-el="page" tabindex="0"></div>
</dialog>
</article>
<template id="s2"><p>Dear Clara, the stairs are done.</p><p><mark>The blue room I finished in May of 1911; the ceiling must wait.</mark></p></template>
<template id="s5"><p>To the house on the hill, for the year 1913:</p><p><mark>Ceiling of the blue room, twelve days, two men.</mark></p></template>

<script type="module">
import { fill } from './lib/instruments/cited-answer.js';
import { mount } from './lib/core.js';

mount(document);
fill(document.querySelector('[data-part="cited-answer"]'), {
  text: 'The blue room was painted in 1911 [2], and the ceiling two years later [2, 5].\n\nThe floor is older than both. The one letter about it is lost [7].',
  sources: [{ n: 2, id: 's2', name: 'letter of the painter' }, { n: 5, id: 's5', name: 'bill of the workshop' }, { n: 7, id: 's7', name: 'letter of the carpenter', gone: true }],
  // the place that the fact stands on is a <mark>: it comes into view
  show(id, page) { page.append(document.getElementById(id).content.cloneNode(true)); },
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Cited answer from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py cited-answer --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`instruments/cited-answer.js`](../try/lib/instruments/cited-answer.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/make.js`](../try/lib/instruments/make.js)
- [`sheet.js`](../try/lib/sheet.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/cited-answer.css`](../try/lib/instruments/cited-answer.css)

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

- A text sums up other texts, and the reader must be able to check it (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i11/cases.md), cited answer 1: the text that one fact stands on)
- A mark must say which source it is, also to a person who does not see it (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i11/cases.md), cited answer 2: a mark that says only a letter and a number)

### Not when

- All of the text has one source
  
  **Then: Nothing here**. Write it one time under the text.
- The mark leads to another site
  
  **Then: The native `<a>`**. A link says that one leaves, and opens in a new window.
- A person goes on from the source to others, page after page
  
  **Then: [Trail reader](../parts/trail-reader.md)**. Here each source opens and closes, and there is no way through them.
- It is a note of the writer, and no source
  
  **Then: [Disclosure](../parts/disclosure.md)**. A note opens in its place and is read with the text.

**Other components send you here when**

- Each fact of an answer has a source that one can open (Rather than [Machine mark](machine-mark.md): there each fact leads to its own place; this mark is for the whole)

## How to use it

### Your app gives

- The text with its numbers in square brackets; as a text, as nodes, or as HTML that the app made safe
- The name of each source: letter of the painter
- The source itself, with the place marked on which the fact stands
- Which sources are not there any more

**The markup alone, with no script**

cited-answer.html:

```html
<article data-part="cited-answer" data-el="cited-answer" aria-label="Answer">
<div data-el="text" tabindex="0"></div>
<dialog data-part="sheet" data-el="source">
<div data-el="top"><h2 data-el="heading">Source</h2><button data-el="close" type="button" aria-label="Close"></button></div>
<p data-el="told" role="status"></p>
<div data-el="page" tabindex="0"></div>
</dialog>
</article>
```

## Get the most out of it

### Words

- The name of a source says what it is and whose, without the word source: letter of the painter
- One number for one source in the whole text
- Up to three numbers for one fact

### Limits

- A number takes 44 px for a finger, so two facts close beside each other share some of it: the nearest number opens
- A number that the app does not know stays in the text as it was written
- In code and in links nothing is marked
- Each time that the text is filled again a selection in it is gone, so nobody copies from an answer that still grows
- A word of more than 16 letters does not hold its number on its line

### One leaflet for all

**Not so.** Four numbers say the same: the leaflet belongs under the text, one time.

cited-answer.bad-one.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/cited-answer.css">
<style>body { margin: 0; font: 16px/1.5 system-ui, sans-serif; } button { border: 1px solid; border-radius: 6px; background: none; color: inherit; font: inherit; } :focus-visible { outline: 3px solid; outline-offset: 2px; } [data-el="mark"] { border: 0; } [data-ink] { border: 1px solid; border-radius: 4px; font-size: 12px; } [data-gone] > [data-ink] { border-style: dotted; } [data-el="mark"]:focus-visible { outline: 0; } [data-el="mark"]:focus-visible > [data-ink] { outline: 3px solid; } [data-el="close"]::before { content: "\00D7"; } [data-el="heading"] { font-size: 20px; }</style>

<article data-part="cited-answer" data-el="cited-answer" aria-label="Answer">
<div data-el="text" tabindex="0"></div>
<dialog data-part="sheet" data-el="source">
<div data-el="top"><h2 data-el="heading">Source</h2><button data-el="close" type="button" aria-label="Close"></button></div>
<p data-el="told" role="status"></p>
<div data-el="page" tabindex="0"></div>
</dialog>
</article>

<script type="module">
import { fill } from './lib/instruments/cited-answer.js';
import { mount } from './lib/core.js';

mount(document);
fill(document.querySelector('[data-part="cited-answer"]'), {
  text: 'The house is red [1]. It has two floors [1]. The door is at the back [1], and it is locked [1].',
  sources: [{ n: 1, id: 'leaflet', name: 'leaflet of the house' }],
  show(id, page) { page.append('The leaflet of the house: it is red, it has two floors.'); },
});
</script>
```

### Beside it

[Trail reader](../parts/trail-reader.md), [Sheet](../parts/sheet.md), [Work steps](../parts/work-steps.md), [Machine mark](../parts/machine-mark.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | from mark to mark, in the order of the text |
| `Enter, Space` | open the source (native) |
| `Escape` | closes it, and the focus is on the mark again |

| Gesture | What it does |
|---|---|
| tap | on a number, or near it: where the boxes of two numbers lie over each other, the nearest one opens |

- A number is heard with the name of its source, and that it opens something
- After the source closes the focus is on the same number
- A number whose source is gone says so, and is no button
- Not tested: a person who uses it with a screen reader

## What it is made of

### Elements

- **cited-answer**: an article with an `aria-label`; it is the component
- **text**: the text; the library writes it, or the app has it there
- **mark**: optional: a number in the text, a button that the library writes; its value is the id of the source
- **source**: optional: a dialog, the component sheet, in which a source opens; with none the app opens it in a way of its own
- **top**: optional: its head
- **heading**: optional: the name of the source
- **close**: optional: closes it
- **told**: optional: role=status in the sheet: that a late source is here, or did not load
- **page**: optional, empty: the source

#### Drawn in

reading

#### Data

- **text**: a text with [2] or [2, 5] in it, in which an empty line begins a paragraph; or nodes. With none the library takes what is in the element, so an app can write HTML there that it made safe
- **sources**: [{ n, id, name, gone }]. n: the number in the text; name: what it is, "letter of the painter"; gone: true when it is not there any more
- **show**: show(id, page): the app puts the source into page, or gives a promise. A `<mark>` in it comes into view
- **words**: mark, gone, here, failed. WORDS has the English ones

#### Layout

`cited-answer.css`, the same in each theme: a number of 20 px in a box of 44 by 44 px whose margins take back the rest; two numbers of one fact stand beside each other. The source comes from the foot of the screen, 560 px wide at most

### States

- **a mark**: a button with `aria-haspopup="dialog"`
- **its source is gone**: `data-gone`: a number, and no button
- **open**: open on source
- **the source is on its way**: `aria-busy="true"` on page
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller letters, less room and lower targets, in each theme that the base draws

### Events

- **`partchange`**: before the source opens; `preventDefault()` keeps it closed. { id, mark, by }: the id of the source, the number, and hand or key

#### Calls

- **fill(part, data)**: writes the text and the marks. Again with no text: other sources for the text that is there
- **open(part, id)**: opens a source, by the app; no event

```js
import { fill, open } from './lib/instruments/cited-answer.js';
```

### Rules

#### The library never

- makes HTML of a text
- makes a mark for a number that the app does not know
- looks for [2] in code, in a link or in a button

#### The library writes

- the marks in text, each with `aria-label`
- all that is in heading, told and page
- `tabindex="0"` on text and page

#### When your app draws the state (data-controlled)

no. `preventDefault()` keeps the source closed, and the app shows it itself

#### A theme draws

- the number: small, and clear against the words round it
- a number whose source is gone, as another form
- the sheet with its cross, and that a source is on its way
- a place that is marked in a source
- a focus mark with 3:1 round the number
- words with 4.5:1

### Status

- **State**: (Done)
- **Since**: [`68a2c9f`](https://github.com/apcanario/toolkit/commit/68a2c9f), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

An app of the same person that is not public; docs/plans/i11/cases.md. New here: the name of a source for a screen reader, a target of 44 px that moves no line, the nearest mark for a finger, a mark that stays with its word

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
