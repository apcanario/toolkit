[Navigation](../components.md#navigation)

# Trail reader

(Needs an update)

One place to read a page, go on by its links and come back, beside a list or a map that stays.

It works, and it has a known fault or a planned change: the first of its [limits](#limits) says it.

## The component

### Three pages of a cookbook

**Good.** The pages are templates in the markup, so another one needs no script; it works when it is copied.

trail-reader.cookbook.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/trail-reader.css">
<style>body { margin: 0; font: 16px/1.5 system-ui, sans-serif; } button { border: 1px solid; border-radius: 6px; background: none; color: inherit; font: inherit; } :focus-visible { outline: 3px solid; outline-offset: 2px; } [data-el="beside"] { padding: 8px 12px; } [data-el="beside"] button { display: block; width: 100%; min-height: 44px; margin-bottom: 6px; } aside { border: 1px solid; background: Canvas; } [data-el="back"]::before { content: "\2190"; } [data-el="back"][aria-disabled="true"]::before { content: "\00B7"; } [data-el="close"]::before { content: "\00D7"; } h1 { font-size: 24px; line-height: 1.2; } [data-el="stage"] { box-sizing: border-box; }</style>

<div style="height: 480px">
<div data-el="stage">
<div data-el="beside">
<button type="button" value="bread">White bread</button>
<button type="button" value="leaven">Leaven</button>
<button type="button" value="oven">The oven</button>
</div>
<aside data-part="trail-reader" data-el="trail-reader" aria-label="Page" hidden>
<header data-el="top"><button data-el="back" type="button" aria-label="Back" aria-disabled="true"></button><span data-el="kind"></span><button data-el="close" type="button" aria-label="Close"></button></header>
<p data-el="told" role="status"></p>
<div data-el="body" tabindex="0"></div>
</aside>
</div>
</div>

<template id="bread"><h1>White bread</h1><p>Begin with the <a href="#leaven" data-el="link">leaven</a>, a day before.</p><p>Mix flour, water and the leaven, and leave it alone for an hour.</p><p>Bake it in the hot <a href="#oven" data-el="link">oven</a>, with a lid.</p></template>
<template id="leaven"><h1>Leaven</h1><p>Equal parts of water and flour, in a jar. Feed it each day.</p><p>After a week it is strong enough for a <a href="#bread" data-el="link">white bread</a>.</p></template>
<template id="oven"><h1>The oven</h1><p>Heat it for 45 minutes with the pot in it.</p></template>

<script type="module">
import { fill, open } from './lib/instruments/trail-reader.js';
import { mount } from './lib/core.js';

mount(document);
const reader = document.querySelector('[data-part="trail-reader"]');
// a page is a <template> with the id that its links have. With no name given, its first heading is the name
fill(reader, { draw(id, page) { page.append(document.getElementById(id).content.cloneNode(true)); } });
// a page that is open from the start takes no focus
open(reader, 'bread', { quiet: true });
document.querySelector('[data-el="beside"]').addEventListener('click', e => {
  const button = e.target.closest('button');
  if (button) open(reader, button.value, { opener: button });
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Trail reader from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py trail-reader --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/make.js`](../try/lib/instruments/make.js)
- [`instruments/trail-reader.js`](../try/lib/instruments/trail-reader.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/trail-reader.css`](../try/lib/instruments/trail-reader.css)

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

- Things point to each other, and a person walks from one to the next beside a list or a map (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i11/cases.md), trail reader 1: a page beside a list, and on from a word in it)
- A person comes back to a page and must find the place where they were (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i11/cases.md), trail reader 2: three pages far, and back to the place)

### Not when

- The pages come in an order
  
  **Then: [Pager](../parts/pager.md)**. A link leads anywhere; nobody sees that there are five pages and that this is the second.
- A person must be done with it before the page goes on
  
  **Then: [Sheet](../parts/sheet.md)**. The reader holds nobody: what is behind it goes on working.
- Each page has an address of its own, that one can send
  
  **Then: The native `<a>`**. The way back of the browser does all of this, and the reader writes no address.
- A person looks at the links more than at the pages
  
  **Then: [Sphere](../parts/sphere.md)**. The reader shows one page and not what is round it.

**Other components send you here when**

- The pages point to each other, in no order (Rather than [Pager](pager.md): it goes on by the links in a page, and back through what was read)
- A person reads page after page, and the list behind it must stay in use (Rather than [Sheet](sheet.md): the reader holds nobody, and knows the way back)
- What is in it has links from page to page (Rather than [Side panel](side-panel.md): that one knows the way back, and the place in each page)
- A person goes on from the source to others, page after page (Rather than [Cited answer](cited-answer.md): here each source opens and closes, and there is no way through them)

## How to use it

### Your app gives

- The page for a name: at once, or later
- The list or the map that stays, and a box with a height round both
- What opened it, for the focus after it closes
- The way back of a phone: ask the reader first, and close it when it has no page to go back to
- A name and a kind for each page, or a heading in it

**The markup alone, with no script**

trail-reader.html:

```html
<div data-el="stage">
<div data-el="beside"></div>
<aside data-part="trail-reader" data-el="trail-reader" aria-label="Page" hidden>
<header data-el="top"><button data-el="back" type="button" aria-label="Back" aria-disabled="true"></button><span data-el="kind"></span><button data-el="close" type="button" aria-label="Close"></button></header>
<p data-el="told" role="status"></p>
<div data-el="body" tabindex="0"></div>
</aside>
</div>
```

## Get the most out of it

### Words

- The kind is one word over the page: Dough, Tools
- The name of a page is that of the thing, as it stands in the list
- A link has the words of the text, and not "here"

### Limits

- In Chromium, when it goes back to a page that was left at its end, the first stroke of a finger there can be lost: the page moves with the second one
- The way has 50 pages and is gone when the reader closes, or the page is loaded again
- A page is drawn again on the way back: what a person typed in it is gone
- Pictures that load late move the place a little
- It needs a box with a height; under 600 px of it the reader takes three quarters

### Three steps of a repair

**Not so.** The steps have an order, and nobody sees how many there are.

trail-reader.bad-steps.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/trail-reader.css">
<style>body { margin: 0; font: 16px/1.5 system-ui, sans-serif; } button { border: 1px solid; border-radius: 6px; background: none; color: inherit; font: inherit; } :focus-visible { outline: 3px solid; outline-offset: 2px; } aside { border: 1px solid; background: Canvas; } [data-el="back"]::before { content: "\2190"; } [data-el="close"]::before { content: "\00D7"; }</style>

<div style="height: 320px">
<div data-el="stage">
<div data-el="beside"></div>
<aside data-part="trail-reader" data-el="trail-reader" aria-label="Page" hidden>
<header data-el="top"><button data-el="back" type="button" aria-label="Back" aria-disabled="true"></button><span data-el="kind"></span><button data-el="close" type="button" aria-label="Close"></button></header>
<p data-el="told" role="status"></p>
<div data-el="body" tabindex="0"></div>
</aside>
</div>
</div>

<template id="step-1"><h1>Step 1 of 3</h1><p>Turn the water off. Then <a href="#step-2" data-el="link">the next step</a>.</p></template>
<template id="step-2"><h1>Step 2 of 3</h1><p>Take the old tap out. Then <a href="#step-3" data-el="link">the next step</a>.</p></template>
<template id="step-3"><h1>Step 3 of 3</h1><p>Put the new one in.</p></template>

<script type="module">
import { fill, open } from './lib/instruments/trail-reader.js';
import { mount } from './lib/core.js';

mount(document);
const reader = document.querySelector('[data-part="trail-reader"]');
fill(reader, { draw(id, page) { page.append(document.getElementById(id).content.cloneNode(true)); } });
open(reader, 'step-1', { quiet: true });
</script>
```

### Beside it

[Pager](../parts/pager.md), [Sheet](../parts/sheet.md), [Sphere](../parts/sphere.md), [Find all](../parts/find-all.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | through the head and the page (native) |
| `Alt+ArrowLeft` | one page back; at the first page nothing, and the browser does not leave the app |
| `Escape` | closes, when the focus is in the reader. A sheet that is open in the page, or a field with words in it, has it first |

| Gesture | What it does |
|---|---|
| tap | on a link: the next page, at its top. On what is behind: it works as before |

- The focus goes to the heading of a new page, and after the way back to the link that led away
- The button for the way back keeps the focus, also when there is no page before; then the name of the page is said
- It is a region with the name of the page, and holds nobody in it
- Not tested: a person who uses it with a screen reader

## What it is made of

### Elements

- **stage**: the box round the list and the reader; the library gives it its place, the app its height
- **beside**: what stays: the list or the map of the app
- **trail-reader**: an aside with an `aria-label`, and hidden; it is the component
- **top**: its head
- **back**: one page back
- **kind**: optional, empty: the kind of the page
- **close**: closes the reader
- **told**: role=status: the name of a page, when the focus stays on back
- **body**: empty: the page of now; it scrolls
- **link**: optional: a link in a page that the app drew, `<a href="#leaven" data-el="link">`, or `data-to="leaven"`

#### Drawn in

reading

#### Data

- **draw**: draw(id, body): the app puts the page into body, an element that is not in the document yet, and gives back its name, or { name, kind }; or a promise of it. With no name the first heading of the page is the name
- **words**: failed. WORDS has the English one

#### Layout

`trail-reader.css`, the same in each theme. Under 600 px of the stage the reader comes from the foot and takes 74 % of the height; from 600 px it comes from the side, 62 % of the width and 440 px at most. The list behind it can be scrolled free of it; at the side it leaves the place of the reader free

### States

- **closed**: hidden on the component
- **open**: `data-at`: the id of the page
- **at the first page**: `aria-disabled="true"` on back: it keeps the focus
- **a page is on its way**: `aria-busy="true"` on the component; the page before stays until then
- **a page did not load**: `data-failed` on the line that says so
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller letters, less room and lower targets, in each theme that the base draws

### Events

- **`partchange`**: before the change; `preventDefault()` keeps the page. { id, from, by }: by is link, back, or app for `open()`. For a close { id: null, from, by }: by is close, or app for `close()`

#### Calls

- **fill(part, { draw, words })**: how a page is drawn; the way and the page stay
- **open(part, id, { opener, quiet })**: opens a page from anywhere. opener: what gets the focus after the close; with none, what has it now; when that is gone, the first thing in beside. quiet: true for a page that is open from the start: the focus stays where it is
- **`back(part)`**: one page back. false: there is none to go back to, and nothing happened
- **`close(part)`**: closes, and forgets the way
- **`at(part)`, `way(part)`**: the id of the page, or null; the ids that lead back

```js
import { fill, at, way, open, back, close } from './lib/instruments/trail-reader.js';
```

### Rules

#### The library never

- asks for a page itself: the app draws it
- writes an address or hears the back of a phone: the app calls `back()`
- darkens what is behind it
- takes the focus from a person who went on while a page was on its way

#### The library writes

- `aria-label`, hidden, `data-at` and `aria-busy` on the component
- `aria-disabled` on back
- all that is in body, kind and told
- `tabindex="0"` on body, `tabindex="-1"` on the first heading of a page

#### When your app draws the state (data-controlled)

no: the library keeps the way. `preventDefault()` keeps a page

#### A theme draws

- the ground and the edge of the reader, over what is behind it
- the arrow of back, and off as another form
- the cross
- a page: headings, words, links that are underlined
- a mark while a page is on its way, and that one did not load
- a focus mark with 3:1
- words with 4.5:1

### Status

- **State**: (Needs an update)
- **Since**: [`68a2c9f`](https://github.com/apcanario/toolkit/commit/68a2c9f), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

An app of the same person that is not public; docs/plans/i11/cases.md. New here: Back leads to the place where a page was left, a page that comes late, the keys, a name for a screen reader, the reader from the side in a wide place

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
