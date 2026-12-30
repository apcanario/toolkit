[Navigation](../components.md#navigation)

# Doors

(In progress)

A few panels side by side: one is open, and the others stay in view as strips with their names.

It works, but not each theme draws it yet.

## The component

### The floors of a house

**Good.** Five of them in the order in which they stand, and each name is short enough to be read on its side.

doors.floors.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/doors.css">
<style>body { margin: 16px; font: 16px/1.35 system-ui, sans-serif; } [data-part="doors"] { border: 1px solid #161616; } [data-el="door"] { transition: flex-grow .25s, grid-template-rows .25s; } [data-el="door"] + [data-el="door"] { border-inline-start: 1px solid #767676; } [data-el="name"] { gap: 10px; border: 0; background: #fff; color: #161616; font: 500 16px/1.2 system-ui, sans-serif; padding: 12px; } [data-el="name"]::before { content: "+"; } [data-el="name"][aria-expanded="true"]::before { content: "\2013"; } [data-el="name"]:focus-visible { outline: 2px solid #161616; outline-offset: -4px; } [data-el="body"] { padding: 0 12px 12px; } [data-el="body"] p { margin: 0; } @media (prefers-reduced-motion: reduce) { [data-el="door"] { transition: none; } }</style>

<main>
<div data-part="doors" data-el="doors">
<section data-el="door"><h2 data-el="head"><button type="button" data-el="name" aria-expanded="false">Cellar</button></h2>
<div data-el="body"><p>Flour and salt, dry and cold. The lift stops here first.</p></div></section>
<section data-el="door"><h2 data-el="head"><button type="button" data-el="name" aria-expanded="true">Ground</button></h2>
<div data-el="body"><p>The shop, open to the street on two sides. Bread comes out at seven.</p></div></section>
<section data-el="door"><h2 data-el="head"><button type="button" data-el="name" aria-expanded="false">First floor</button></h2>
<div data-el="body"><p>The kitchen, with two ovens and one long table.</p></div></section>
<section data-el="door"><h2 data-el="head"><button type="button" data-el="name" aria-expanded="false">Second floor</button></h2>
<div data-el="body"><p>Four rooms to rent, each with a window to the yard.</p></div></section>
<section data-el="door"><h2 data-el="head"><button type="button" data-el="name" aria-expanded="false">Roof</button></h2>
<div data-el="body"><p>Herbs in boxes, and the water for them.</p></div></section>
</div>
</main>

<script type="module">
import './lib/doors.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Doors from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py doors --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`doors.js`](../try/lib/doors.js)
- [`lib.css`](../try/lib/lib.css)
- [`doors.css`](../try/lib/doors.css)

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

- Two to seven things of the same weight, and a person looks into one after the other (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-23/README.md), the line "Doors": one open, the others stay in view as strips)
- The panels stand in a row that means something, as rooms, floors or steps of a work, and one should see what is before and after (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-23/README.md), the line "Doors": the row stays in view)

### Not when

- All names have room in one line over the panel, and the place of each says nothing
  
  **Then: [Tabs](../parts/tabs.md)**. Names that lie are read faster than names that stand, and a tab takes no width from the panel.
- A person wants two of them open at once, or none
  
  **Then: [Disclosure](../parts/disclosure.md)**. Here one is always open, and only one.
- One compares what is in two of them
  
  **Then: [Two panes](../parts/two-panes.md)**. Both are in view, and a bar says how large each is.
- The steps must be done in an order
  
  **Then: [Form steps](../parts/form-steps.md)**. Each strip here can be opened at any time.
- There are more than about seven
  
  **Then: [List to select](../parts/list-to-select.md)**. The strips take the room of the open one, and names on their side are slow to read.

**Other components send you here when**

- The row of them says something, as rooms or floors, and one should see what stands before and after the open one (Rather than [Tabs](tabs.md): each panel opens beside its own name, and the others stay in view as strips)

## How to use it

### Your app gives

- The doors with their names, and which one is open at the start
- A place with a width: it does not take that of its words
- The least width that the open door needs, when 220 px are not enough or too much
- What one reads when a door is closed: only its name. What each person must know stands outside
- Where it is kept which one was open, when that matters

**The markup alone, with no script**

doors.html:

```html
<div data-part="doors" data-el="doors">
<section data-el="door"><h3 data-el="head"><button type="button" data-el="name" aria-expanded="true">Ground</button></h3>
<div data-el="body"><p data-own>The shop, open to the street on two sides. Bread comes out at seven.</p></div></section>
<section data-el="door"><h3 data-el="head"><button type="button" data-el="name" aria-expanded="false">First floor</button></h3>
<div data-el="body"><p data-own>The kitchen, with two ovens and one long table. Nobody goes through it.</p></div></section>
<section data-el="door"><h3 data-el="head"><button type="button" data-el="name" aria-expanded="false">Roof</button></h3>
<div data-el="body"><p data-own>Herbs in boxes, and the water for them. The stairs are at the back.</p></div></section>
</div>
```

## Get the most out of it

### Words

- One to three words for a name: "First floor". It stands on its side when the door is closed
- The names are of one kind: all rooms, or all steps
- A name does not change when its door opens

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- The browser does not find words of a closed door with its search
- Names in letters that do not stand on their side, as in some scripts, are turned by the browser
- Beside each other all doors are as high as the one with the most in it
- With no script all of them are open, under each other
- No person has tested it with a screen reader, and no hand on a real phone

### Names that are sentences

**Not so.** A sentence on its side is hard to read, and the strip is as high as it is long. Give the door one word, and write the sentence in it.

doors.bad-sentences.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/doors.css">
<style>body { margin: 16px; font: 16px/1.35 system-ui, sans-serif; } [data-part="doors"] { border: 1px solid #161616; } [data-el="door"] { transition: flex-grow .25s, grid-template-rows .25s; } [data-el="door"] + [data-el="door"] { border-inline-start: 1px solid #767676; } [data-el="name"] { gap: 10px; border: 0; background: #fff; color: #161616; font: 500 16px/1.2 system-ui, sans-serif; padding: 12px; } [data-el="name"]::before { content: "+"; } [data-el="name"][aria-expanded="true"]::before { content: "\2013"; } [data-el="name"]:focus-visible { outline: 2px solid #161616; outline-offset: -4px; } [data-el="body"] { padding: 0 12px 12px; } [data-el="body"] p { margin: 0; } @media (prefers-reduced-motion: reduce) { [data-el="door"] { transition: none; } }</style>

<main>
<div data-part="doors" data-el="doors">
<section data-el="door"><h2 data-el="head"><button type="button" data-el="name" aria-expanded="true">Everything about the shop on the ground floor</button></h2>
<div data-el="body"><p>Open from seven.</p></div></section>
<section data-el="door"><h2 data-el="head"><button type="button" data-el="name" aria-expanded="false">What you should know about our kitchen</button></h2>
<div data-el="body"><p>Two ovens.</p></div></section>
<section data-el="door"><h2 data-el="head"><button type="button" data-el="name" aria-expanded="false">How to get up to the roof and what grows there</button></h2>
<div data-el="body"><p>By the stairs at the back.</p></div></section>
</div>
</main>

<script type="module">
import './lib/doors.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Tabs](../parts/tabs.md), [Disclosure](../parts/disclosure.md), [Two panes](../parts/two-panes.md), [Compare](../parts/compare.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: each name is a stop, and what is in the open door |
| `Enter, Space` | native: opens that door. On the one that is open they do nothing |
| `ArrowRight, ArrowLeft` | beside each other: the focus goes to the next name, round at the end; from right to left the other way. Nothing opens |
| `ArrowDown, ArrowUp` | under each other: the same |
| `Home, End` | the first name, the last one |

- Each name is a button in a heading: a screen reader says it, and if it is open
- The open one says that it cannot be closed, for one is always open
- What is in a closed door cannot be reached, by key or by a screen reader
- No name goes away when its door closes
- With less motion a door is open at once, with no slide

## What it is made of

### Elements

- **doors**: any element; it is the component. It needs a width: it does not take that of its words
- **door**: two to about seven, children of it. With hidden it is not there
- **head**: a heading of the level that fits the page (h2 to h6), the first child of a door
- **name**: a native button in it, with one to three words. `aria-expanded="true"` on the one that is open at the start
- **body**: the second child of a door: anything

#### Takes

- **`data-value` on a door**: what the app hears when it opens. With none its id, and else the words of its name
- **`data-least` on the component**: px: with less than that for the open door they lie under each other. 220 with none
- **`--door-strip`**: how wide a strip is. With none the size of a target: 44 px, 28 dense
- **`--doors-slide`**: how a door opens and closes, as a transition of flex-grow, grid-template-rows, visibility and padding: of the theme. One value for the doors and for what is in them. With none twice the time that the theme has for all, 400 ms at the most, with its curve

#### Layout

`doors.css`: the open door has all the room that the strips leave. What is in a door is as wide as that from the beginning, closed too, so no word breaks anew while it slides, and all doors are as high as the highest one. The name of a strip goes down, as on the back of a book; that of the open door lies over its body. Under each other each is as high as what is in it

#### The rule

one is open, always and only one. A closed one keeps its name in view. The place on the page does not change: beside each other nothing round the component moves, and under each other the name that was pressed stays in the window

### States

- **closed**: `name[aria-expanded="false"]`: a strip with its name, and inert on the body
- **open**: `name[aria-expanded="true"]`
- **hover**: the name of a closed door: `:hover`
- **focus**: `name:focus-visible`
- **pressed**: the name of a closed door: `:active`
- **under each other**: `[data-under]` on the component
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: { value, item } on the component, before another door opens: its value and its element. `preventDefault()` keeps the one that is open. An app that draws the component again in its listener gives it an id: the focus goes on

#### Calls

- **show(el, door)**: opens this door in code, and sends nothing
- **`sync(el)`**: of `core.js`, after the app wrote `aria-expanded`, `data-least` or `--door-strip` itself

```js
import { show } from './lib/doors.js';
import { sync } from './lib/core.js';
```

### Rules

#### The library never

- closes all of them
- opens one because the focus or the mouse is on it
- makes a node
- keeps which one was open after the page is gone: the app does, with the event

#### The library writes

- `aria-expanded`, `aria-controls`, `aria-disabled` on the open one, and an id on the names
- `role="region"`, `aria-labelledby`, inert and an id on the bodies
- `data-under` and `--doors-many` on the component

#### When your app draws the state (data-controlled)

the app writes `aria-expanded`, and inert on the bodies of the closed ones. The library sends `partchange`, moves the focus with the arrows, and still writes `data-under` and `--doors-many`, for they are the room and no state

#### A theme draws

- a strip that says it can be pressed, in more than its place
- which one is open, in more than colour
- a line between two doors
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more; 24 or more when dense
- text at 4.5:1, that of the strips too
- the slide of the width (flex-grow) and, under each other, of the height (grid-template-rows); none with prefers-reduced-motion

### Status

- **State**: (In progress)
- **Since**: [`0d19a11a`](https://github.com/apcanario/toolkit/commit/0d19a11a), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

docs/plans/ar-23/README.md, the line "Doors", and the pattern accordion of WAI-ARIA, in the form where one is always open. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
