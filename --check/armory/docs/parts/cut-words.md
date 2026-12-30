[Lists and data](../components.md#lists-and-data)

# Cut words

(In progress)

A text that is cut after some lines, with a button that shows all of it.

It works, but not each theme draws it yet.

## The component

### A note, and the name of a file

**Good.** Two lines are enough to see what the note is about, and of the file one sees the number at its end.

cut-words.note.html:

```html
<link rel="stylesheet" href="./lib/lib.css"><link rel="stylesheet" href="./lib/cut-words.css">
<style>main { max-width: 340px; } button { min-height: 44px; }</style>
<main>
<h1 id="order">Order 1042</h1>
<div data-part="cut-words" data-el="cut-words" data-lines="2"><p data-el="words">The bakery is closed on Monday, so bring the flour on Tuesday before seven. The door at the back is open then. Ring two times, and put the bags on the wooden boards and not on the floor, for it is wet in the morning.</p><button type="button" data-el="all" aria-describedby="order"><span data-el="more">Show all</span><span data-el="less" hidden>Show less</span></button></div>
<h2 id="paper">Papers</h2>
<div data-part="cut-words" data-el="cut-words" data-lines="1"><p data-el="words" dir="auto"><span data-el="start">Quotation for the kitchen of the school by the river, second version, </span><span data-el="end">2026-1104.pdf</span></p><button type="button" data-el="all" aria-describedby="paper"><span data-el="more">Show all</span><span data-el="less" hidden>Show less</span></button></div>
</main>
<script type="module">
  import "./lib/cut-words.js";
  import { mount } from "./lib/core.js";
  mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Cut words from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py cut-words --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`cut-words.js`](../try/lib/cut-words.js)
- [`said.js`](../try/lib/said.js)
- [`lib.css`](../try/lib/lib.css)
- [`cut-words.css`](../try/lib/cut-words.css)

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

- A note or a description of unknown length stands in a list or a record, and one reads most of them only in part (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Long words that are cut": show more and show less)
- A long name of a file must fit in one line, and its end says which one it is (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Long words that are cut": cut at the start, middle or end)

### Not when

- It is a title, a label or an error
  
  **Then: Nothing here**. Let it break into more lines: one must read all of it before one does anything.
- Many cells of a table are long
  
  **Then: [Work table](../parts/work-table.md)**. It has one button that shows all of them, and not one in each cell.
- It is a name on a button or a tile
  
  **Then: [Fit](../parts/fit.md)**. There is no room for a second button, and a smaller size often is enough.
- What is away is a piece of its own, with a title
  
  **Then: [Disclosure](../parts/disclosure.md)**. The title says what is in it before one opens it.

## How to use it

### Your app gives

- All of the words, and how many lines stand
- The words of the button for both ways
- For a name that is cut in the middle: its two pieces
- In a list: which thing the button belongs to

**The markup alone, with no script**

cut-words.html:

```html
<div data-part="cut-words" data-el="cut-words" data-lines="2"><p data-el="words">The bakery is closed on Monday, so bring the flour on Tuesday before seven. The door at the back is open then. Ring two times, and put the bags on the wooden boards and not on the floor, for it is wet in the morning.</p><button type="button" data-el="all"><span data-el="more">Show all</span><span data-el="less" hidden>Show less</span></button></div>
<div data-part="cut-words" data-el="cut-words" data-lines="1"><p data-el="words"><span data-el="start">Quotation for the kitchen of the school by the river, second version, </span><span data-el="end">2026-1104.pdf</span></p><button type="button" data-el="all"><span data-el="more">Show all</span><span data-el="less" hidden>Show less</span></button></div>
```

## Get the most out of it

### Words

- What the button does, in two words: "Show all", "Show less"
- The first line says what matters: most people read no more
- No three dots of your own

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- Before the script runs the words are cut, and the button does nothing
- Each text is measured when its place changes: for some hundred rows take a table
- A name that is cut in the middle can have a space at the cut when one copies it
- It goes line by line: a picture or a table in the words can be cut in the middle
- No person has tested it with a screen reader

### An error

**Not so.** What one must do stands in the piece that is cut.

cut-words.bad-error.html:

```html
<link rel="stylesheet" href="./lib/lib.css"><link rel="stylesheet" href="./lib/cut-words.css">
<style>main { max-width: 340px; } button { min-height: 44px; }</style>
<main>
<div data-part="cut-words" data-el="cut-words" data-lines="1"><p data-el="words" role="alert">The order was not sent: the bank said no to the card. Take another card, or pay by bank.</p><button type="button" data-el="all"><span data-el="more">Show all</span><span data-el="less" hidden>Show less</span></button></div>
</main>
<script type="module">
  import "./lib/cut-words.js";
  import { mount } from "./lib/core.js";
  mount(document);
</script>
```

### Beside it

[Fit](../parts/fit.md), [Disclosure](../parts/disclosure.md), [Work table](../parts/work-table.md), [Tooltip](../parts/tooltip.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | to the button, and to a link in the words: when that link is in what is cut, all of it is shown |
| `Enter, Space` | on the button: shows all of it, and cuts it again |

- A screen reader reads all the words also while they are cut
- The button says if all of it is there, and the focus stays on it
- A link in what is cut is shown when the focus comes to it

## What it is made of

### Elements

- **cut-words**: any block; it is the component
- **words**: the text, in a p or a div. All of it is in the page
- **start**: optional, in words: the piece that is cut, when the end must be seen: the name of a file, a long number. For one line. On a page from right to left give words `dir="auto"`, and a name in Latin letters is read as it is written
- **end**: optional, with start: the piece that always stands whole, 20 letters or less
- **all**: a native button, after the words. It is there only when something is cut. In a list it says what it belongs to: `aria-describedby` with the id of the title
- **more**: in the button: a span with its words when the text is cut
- **less**: in the button: a span with its words when all of it is there; hidden in the markup

#### Takes

- **`data-lines`**: on the component: how many lines stand, 1 to 6. With none it is 3

#### Layout

`cut-words.css`

#### The rule

nothing is cut with no way to read it, and there is no button that does nothing: in another width and another face it is measured again. On paper all of it stands. A button that has the focus stays until one goes on

### States

- **cut**: `:not([data-open])`
- **open**: `[data-open]`, with `aria-expanded="true"` on the button
- **whole**: `all[hidden]`: nothing is cut, and there is no button
- **hover**: `all:hover`
- **focus**: `all:focus-visible`
- **pressed**: `all:active`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {open}, before all of it is shown or cut again. `preventDefault()` stops it

### Rules

#### The library never

- takes a word out of the page
- cuts by a number of letters
- writes a title: a finger and a keyboard get nothing from it
- makes a node

#### The library writes

- `data-open` on the component, `aria-expanded` and `aria-controls` on the button
- hidden on the button, on more and on less
- an id on the words when they have none

#### When your app draws the state (data-controlled)

the app writes `data-open`, `aria-expanded` and hidden. The library sends `partchange` and measures nothing

#### A theme draws

- the button in a paint that is not that of the words
- a hit area of 44 by 44 px or more, 24 or more when dense
- a focus mark with 3:1 against the ground
- text at 4.5:1
- the button near the words that it opens

### Status

- **State**: (In progress)
- **Since**: [`3b02da72`](https://github.com/apcanario/toolkit/commit/3b02da72), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Long words that are cut" of docs/plans/ar-17/README.md, the pattern disclosure of WAI-ARIA, and "Show more" of Carbon. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
