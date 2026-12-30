[Layout and overlays](../components.md#layout-and-overlays)

# Wide

(Done)

A frame for a drawing that is wider than the screen: it scrolls sideways and says that there is more.

It works, each theme draws it, and no change is planned.

## The component

### The way of a river

**Good.** A line stands only at the side with more, and the words go when all is in view.

wide.river.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/wide.css">
<style>
[data-part="wide"] { max-width: 320px; border: solid transparent; border-width: 0 4px; }
[data-more*="l"] { border-left-color: currentColor; } [data-more*="r"] { border-right-color: currentColor; }
ol { display: flex; width: max-content; margin: 0; padding: 0; list-style: none; } li { width: 120px; padding: 12px 0; border-top: 2px solid; }
</style>

<div data-part="wide" data-el="wide" aria-label="The way of the river">
<ol data-el="drawing"><li><b>Spring</b> 0 km</li><li><b>Gorge</b> 14 km</li><li><b>Mill</b> 31 km</li><li><b>Town</b> 52 km</li><li><b>Marsh</b> 70 km</li><li><b>Sea</b> 88 km</li></ol>
</div>
<p data-el="cue" hidden>Scroll sideways for the whole river</p>

<script type="module">
import './lib/wide.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Wide from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py wide --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`wide.js`](../try/lib/wide.js)
- [`lib.css`](../try/lib/lib.css)
- [`wide.css`](../try/lib/wide.css)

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

- A figure loses its words when it is made as small as a phone (Seen in [learning kit/shell.js](https://github.com/apcanario/learning/blob/9daef92/kit/shell.js): `vizFrames()` and `vizEdge()`, .viz-scroll)
- The start of a drawing is an empty margin, and a person must see the first box at once (Seen in [learning kit/shell.js](https://github.com/apcanario/learning/blob/9daef92/kit/shell.js): `vizFrames()`, `data-x`0 and `data-xr`)

### Not when

- It is a table
  
  **Then: [Table](../parts/table.md)**. There the head and the names stay in view while the rows go under them; a frame moves all of it away.
- The picture can be made smaller and is still read
  
  **Then: Nothing here**. max-width: 100% does that, with no component.
- It holds many equal things that one turns through
  
  **Then: [Pager](../parts/pager.md)**. A frame does not say how many there are.
- The text itself is wider than the screen
  
  **Then: Nothing here**. Text must break into lines; a frame would hide the fault.

**Other components send you here when**

- It is a drawing and has no rows and columns (Rather than [Table](table.md): a drawing has no head that must stay in view)

## How to use it

### Your app gives

- A name for the frame (`aria-label`): without it the keyboard cannot scroll it in each browser
- The words of the cue
- Where the drawing begins, when it has an empty margin

**The markup alone, with no script**

wide.html:

```html
<div data-part="wide" data-el="wide" aria-label="The way of the river">
<ol data-el="drawing"><li><b>Spring</b> 0 km</li><li><b>Gorge</b> 14 km</li><li><b>Mill</b> 31 km</li><li><b>Town</b> 52 km</li><li><b>Marsh</b> 70 km</li><li><b>Sea</b> 88 km</li></ol>
</div>
<p data-el="cue" hidden>Scroll sideways for the whole river</p>
```

## Get the most out of it

### Words

- The cue says what to do and what one gets: "Scroll sideways for the whole river"

### Limits

- One app has it
- A frame that is taken out of the page and put back begins at its left end again
- A content that grows in a frame of the same size is measured at the next change of size, or when the app calls `sync(part)`
- Where the drawing begins is not counted from right to left
- `stop()` does not end the listener of a frame that was there

### A sentence that does not break

**Not so.** A person must scroll for each line: let the text break.

wide.bad-text.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/wide.css">
<style>
[data-part="wide"] { max-width: 260px; white-space: nowrap; }
</style>

<div data-part="wide" data-el="wide" aria-label="A sentence"><p>This is one long sentence that a person must read, and for each few words of it they must scroll the frame to the side.</p></div>

<script type="module">
import './lib/wide.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Table](../parts/table.md), [Pager](../parts/pager.md)

## Keys and access

| Key | What it does |
|---|---|
| `the arrows` | scroll the frame when it has the focus (native) |

- The words of the cue are read, for a person who does not see the edge
- With a name it is a stop for the keyboard and a region with that name, only when there is more to see

## What it is made of

### Elements

- **wide**: any element; it is the component. Give it a name (`aria-label`): then it is a stop for the keyboard when there is more
- **cue**: optional: the element right after it, with words that say that it scrolls
- **drawing**: optional: what is wider, when it has an empty margin

#### Takes

- **`data-from`**: optional: where the drawing begins, a share of the width of the element drawing, 0 to 1. The frame opens there
- **`data-to`**: optional: what must be in view when it opens, a share too

#### Layout

`wide.css`, one for all themes: the frame scrolls to the side and the page does not; on paper it does not scroll and the cue is not there

### States

- **more at the right**: `[data-more="r"]`
- **more at the left**: `[data-more="l"]`
- **more on both sides**: `[data-more="lr"]`
- **all in view**: `:not([data-more])`, and the cue is hidden
- **focus**: `:focus-visible`

### Events

None.

### Rules

#### The library never

- makes the content smaller
- adds buttons
- makes the cue: the app writes its words

#### The library writes

- `data-more`
- hidden on the cue
- `data-begin`: the px at which it opened
- tabindex 0 and role region, when it has a name and there is more; the tabindex goes when all is in view

#### When your app draws the state (data-controlled)

the app writes `data-more` and hidden

#### A theme draws

- the edge with more: a line at that side, or a fade that no word stands in
- the cue
- a focus mark with 3:1 against the ground
- text at 4.5:1

### Status

- **State**: (Done)
- **Since**: [`12b62dc`](https://github.com/apcanario/toolkit/commit/12b62dc), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/learning at 9daef92: `kit/shell.js`:75 to :106 (vizFrames, vizEdge). Of the library: the stop for the keyboard

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
