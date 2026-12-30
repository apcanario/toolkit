[Layout and overlays](../components.md#layout-and-overlays)

# Disclosure

(Done)

A heading that opens more under it, in the place where it is, while the rest of the page stays in use.

It works, each theme draws it, and no change is planned.

## The component

### Two lists, one open at a time

**Good.** Each heading says what is in it, and the count in it changes with the ticks.

disclosure.packing.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<details data-part="disclosure" data-el="disclosure" name="packing" data-name="Clothes" open>
<summary data-el="summary">Clothes, 2 to pack</summary>
<div data-el="body"><label><input type="checkbox"> Rain coat</label> <label><input type="checkbox"> Socks</label></div>
</details>
<details data-part="disclosure" data-el="disclosure" name="packing" data-name="Papers">
<summary data-el="summary">Papers, 2 to pack</summary>
<div data-el="body"><label><input type="checkbox"> Ticket</label> <label><input type="checkbox"> Map</label></div>
</details>

<script type="module">
import './lib/disclosure.js';
import { mount } from './lib/core.js';

// the two have the same name, so one closes the other. Take the name away, and both can be open
for (const list of document.querySelectorAll('[data-part="disclosure"]')) {
  // only the words of the summary change: a theme can have a mark beside them
  const words = [...list.querySelector('summary').childNodes].find(node => node.nodeType === Node.TEXT_NODE && node.data.trim());
  const count = () => { words.data = `${list.dataset.name}, ${list.querySelectorAll('[type="checkbox"]:not(:checked)').length || 'nothing'} to pack`; };
  list.addEventListener('change', count);
  addEventListener('pageshow', count); // the way back: the browser puts the ticks in again
}
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Disclosure from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py disclosure --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`disclosure.js`](../try/lib/disclosure.js)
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

- A list of things, each with its details, and a person opens the one that they want (Seen in [learning kit/build.py](https://github.com/apcanario/learning/blob/9daef92f/kit/build.py): `unit_tile()`, a details whose summary is the tile of a history unit and whose body is its list of modules)
- The first line says enough for most people, and the rest is for a few (Seen in [portfolio tools/build.py](https://github.com/apcanario/portfolio/blob/8f9a22a/tools/build.py): `early_html()`, each result a details with its title, and its number if it has one, in sight and the rest folded, but for one that is marked open)
- A line of a list opens in its place, and the one before it closes (Seen in [ram www/js/app.js](https://github.com/apcanario/ram/blob/95a79eb/www/js/app.js): `parkedRow()`, where openRow is the one that is open)

### Not when

- The page must wait until a person is done with it
  
  **Then: [Sheet](../parts/sheet.md)**. A disclosure has no end: nobody has to finish or to close it.
- One of some panels always shows
  
  **Then: [Tabs](../parts/tabs.md)**. Here all can be closed, and an open one pushes the next heading down.
- Each person needs what is in it: a price, an error, the next step
  
  **Then: Nothing here**. What is folded is not read. Write it on the page.
- It turns a thing on
  
  **Then: [Switch](../parts/switch.md)**. To open a place is not to turn a thing on.
- A tap goes to a page with the details
  
  **Then: [Link](../parts/link.md)**. A page has an address and room for a long text.
- It opens a menu of commands that closes after a tap
  
  **Then: [Menu](../parts/menu.md)**. A details stays open after a tap in it, and has no role of a menu.
- What opens has steps, a length and a level, and there are many of them
  
  **Then: [Task cards](../parts/task-cards.md)**. A card says how long and how hard while it is closed.
- A list is long, and the first lines are always in sight
  
  **Then: [Grouped list](../parts/grouped-list.md)**. A closed disclosure shows nothing of the list.
- Some things stand side by side, and what opens needs the whole width under all of them
  
  **Then: [Tiles](../parts/tiles.md)**. A disclosure opens under its own heading, and pushes its neighbours out of their row.
- All controls go away so that a person sees what is under them
  
  **Then: [Hidden controls](../parts/hidden-controls.md)**. Here the button stays, and one block opens at it.
- It is what a machine did for an answer, and it says what it does now
  
  **Then: [Work steps](../parts/work-steps.md)**. The line of now stands where the fold comes after it, and nothing moves.
- A person tries to answer before they look
  
  **Then: [Questions](../parts/questions.md)**. The question stays in view and is not the thing that one taps.
- A small box opens over the page and closes with a click beside it
  
  **Then: [Popover](../parts/popover.md)**. A disclosure pushes down what is under it, and stays open.

**Other components send you here when**

- There is room for a button in the row (Rather than [Long press](long-press.md): a row that opens shows what can be done)
- It only opens more settings under it (Rather than [Switch](switch.md): to open a place is not to turn a thing on. When it does both, take a switch and a disclosure)
- A person wants two of them open at once, or none (Rather than [Doors](doors.md): here one is always open, and only one)
- One block of a page opens and closes (Rather than [Drawer](drawer.md): a drawer is for the way through a site)
- It opens more in the place where it is (Rather than [Link](link.md): a link goes away from here)
- One block opens and closes (Rather than [Tabs](tabs.md): tabs always show one panel)
- More of it opens in the same place (Rather than [Card](card.md): nothing in a card is folded)
- It is more than three sentences (Rather than [Help button](help-button.md): it pushes the page down, and one can read it beside what it is about)
- One block opens and closes at its own button (Rather than [Hidden controls](hidden-controls.md): there the button stays and says what it does; here a touch anywhere acts)
- What opens belongs to the text and pushes it down (Rather than [Popover](popover.md): this box lies over the page and covers what is under it)
- A person needs to see or use the page meanwhile (Rather than [Sheet](sheet.md): the sheet covers the page and holds the focus; a disclosure opens beside the rest)
- A line or two are enough (Rather than [Side panel](side-panel.md): they open under their row, and nothing gets narrower)
- The panel comes right under its own button (Rather than [Tiles](tiles.md): the browser has that component, and it works with no script)
- What is away is a piece of its own, with a title (Rather than [Cut words](cut-words.md): the title says what is in it before one opens it)
- Each group must open and close (Rather than [Grouped list](grouped-list.md): here a heading is no button, and the first rows are always in view)
- The line is one thing of a list, and opens to show more of itself (Rather than [Line in place](line-in-place.md): what comes here is what stands round it)
- There are no columns (Rather than [Open rows](open-rows.md): one line of words and a text need no table)
- A line opens and shows more under it (Rather than [Row](row.md): a row has no body and does not say that it is open)
- It is one text that folds, with no steps, no length and no level (Rather than [Task cards](task-cards.md): the card has places that would stay empty)
- What opens is a text, a form or a picture (Rather than [Tree](tree.md): here each line is one name; a disclosure holds anything)
- It is a text that a person opens, and nothing works (Rather than [Work steps](work-steps.md): the line of now and the count would never be used)
- It is a note of the writer, and no source (Rather than [Cited answer](cited-answer.md): a note opens in its place and is read with the text)
- One word in a text needs a line of help, there and now (Rather than [Glossary](glossary.md): a person who has to leave the sentence does not come back to it)
- They are questions of visitors with the answers of the site (Rather than [Questions](questions.md): the question itself opens then; here it stays in view and the answer is what one waits for)

## How to use it

### Your app gives

- A native details with a summary as its first child, and one element for the body
- Open, on one that is open at the start
- The same name on all of a group, when one closes the other
- In an app that draws its own state (React, Preact): a native details with open and onToggle, or a button with `aria-expanded`, and no `data-part`. With `data-controlled` a tap opens nothing until the listener of `partchange` sets open
- When the body must load: do it in the listener of `partchange`, which comes before it opens
- When the button stands under the text or has other words when it is open: the form with a button (in the contract), and in your own CSS how the closed body folds, for no look here draws this form
- When the theme folds the body with a script: `e.detail.until`, a promise that ends with the motion

**The markup alone, with no script**

disclosure.html:

```html
<details data-part="disclosure" data-el="disclosure" name="more" open>
<summary data-el="summary">Sound</summary>
<div data-el="body">Rain, wind and the sea, in any mix.</div>
</details>
<details data-part="disclosure" data-el="disclosure" name="more">
<summary data-el="summary">Motion</summary>
<div data-el="body">The light moves with each note.</div>
</details>
```

## Get the most out of it

### Words

- The heading says what is in it, not that there is more: "Shoes and bags", and not "More"
- The heading is the same when it is open: the mark of the theme shows the state
- A number or a date that decides if a person opens it stands in the heading

### Limits

- One that the browser closes for its name sends no `partchange`: listen to the native toggle for that
- In the form with a button the closed text is inert: a screen reader does not read it, also when a part of it is in sight, and some browsers do not find words of it
- While a body folds with a script, a screen reader still hears that it is open
- A heading (h2, h3) in the summary is not heard as a heading by each screen reader
- The themes are not tested from right to left
- No person has tested it with a screen reader

### What each person must know, folded away

**Not so.** The closed day stands in a body that nobody opens: that line belongs on the page.

disclosure.bad-hidden.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<p>The boat goes each hour, from nine to six.</p>
<details data-part="disclosure" data-el="disclosure">
<summary data-el="summary">More</summary>
<div data-el="body">There is no boat on Monday.</div>
</details>

<script type="module">
import './lib/disclosure.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Open rows](../parts/open-rows.md), [Tree](../parts/tree.md), [Sheet](../parts/sheet.md), [Tabs](../parts/tabs.md), [Row](../parts/row.md), [Cited answer](../parts/cited-answer.md), [Help button](../parts/help-button.md), [Cut words](../parts/cut-words.md), [Doors](../parts/doors.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | open and close (native) |

- It is a native details: a screen reader says the heading and if it is open, and it works with no script
- Each heading is a stop of the keyboard. What is in a closed body is no stop
- The browser finds words of a closed body with its search in some browsers only: put nothing there that a person must find

## What it is made of

### Elements

- **disclosure**: a native details; it is the component. The same `name` on some of them: one is open at a time
- **summary**: its first child
- **body**: what it shows

#### Takes

- **`--disclosure-open`**: how the sign turns and the words come, as a transition of rotate and opacity: of the theme
- **`--a-fold-ink`**: how much of the words is seen when they begin to come: 0 with none
- **a button with `data-el="head"`**: optional, for a button at any place, under the text too. Then the component is an element that is no details and has no summary: a button with `data-el="head"` and the body, side by side in any order. `aria-expanded="true"` when it begins open. Open is `[data-open]` on the component; the closed body has inert. The app changes its words in the listener; when it writes `aria-expanded` itself it calls `sync(part)`

### States

- **closed**: `:not([open])`
- **open**: `[open]`
- **hover**: `summary:hover`
- **focus**: `summary:focus-visible`
- **pressed**: `summary:active`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {open}, before the change, when a person opens or closes it. Not for one that the browser closes for its `name`. A listener that folds the body first sets `e.detail.until` to a promise (`body.animate(…).finished`): `open` goes when the promise ends, also when it fails; a tap before that sends {open: true} and the body stays. Until then a screen reader hears "expanded". A front end that folds in CSS alone needs none of this: ::details-content with transition-behavior: allow-discrete
- **toggle**: native, after each change

### Rules

#### The library never

- animates the height
- writes `open`, but at the end of that fold

#### The library writes

- `open` goes at the end of a fold that the app asked to wait for (`e.detail.until`); else nothing
- with a button: `aria-expanded` and `aria-controls` on it, `data-open` on the component, inert on the closed body

#### When your app draws the state (data-controlled)

the app writes `open`; with a button `aria-expanded`, `data-open` and inert

#### A theme draws

- a mark that shows open and closed, with no words
- the body
- with a button: how the closed body folds, in CSS on `:not([data-open])`. The library does not hide it, and `e.detail.until` is not read there
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (Done)
- **Since**: [`361cd11`](https://github.com/apcanario/toolkit/commit/361cd11), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
