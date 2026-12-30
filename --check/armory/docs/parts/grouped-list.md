[Lists and data](../components.md#lists-and-data)

# Grouped list

(Done)

Rows under their headings, the first few of each group in view, and one button for each group that brings the older ones.

It works, each theme draws it, and no change is planned.

## The component

### Two groups that wait

**Good.** The newest two of each are enough on most days.

grouped-list.waiting.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div data-part="grouped-list" data-el="grouped-list" data-show="2">
<section data-el="group" data-value="house"><h3 data-el="heading">House</h3><ul data-el="rows"><li data-el="row"><button type="button">Fix the tap</button></li><li data-el="row"><button type="button">Paint the door</button></li><li data-el="row"><button type="button">Oil the hinge</button></li><li data-el="row"><button type="button">Clean the lamp</button></li></ul><button type="button" data-el="more" data-text="+{n} older">+2 older</button></section>
<section data-el="group" data-value="post"><h3 data-el="heading">Post</h3><ul data-el="rows"><li data-el="row"><button type="button">Answer the letter</button></li></ul><button type="button" data-el="more" data-text="+{n} older" hidden>+0 older</button></section>
</div>

<script type="module">
import './lib/grouped-list.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Grouped list from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py grouped-list --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`grouped-list.js`](../try/lib/grouped-list.js)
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

- Things wait in some groups, and the newest are what a person looks for (Seen in [ram www/js/app.js](https://github.com/apcanario/ram/blob/95a79eb/www/js/app.js): `parkedGroup()`, five rows and "+N older")
- One list in a sheet must stay short (Seen in [ram www/js/app.js](https://github.com/apcanario/ram/blob/95a79eb/www/js/app.js): `lookInParked()`)

### Not when

- Each group must open and close
  
  **Then: [Disclosure](../parts/disclosure.md)**. Here a heading is no button, and the first rows are always in view.
- A person looks for one row by its words
  
  **Then: The native `<input>`**. A search finds it; a button that shows more does not.
- All rows have the same weight
  
  **Then: [Row](../parts/row.md)**. Steps or an index must not hide their end.
- The rows come from a server, page after page
  
  **Then: [Pager](../parts/pager.md)**. The button shows all that is left, one time.

**Other components send you here when**

- A list is long, and the first lines are always in sight (Rather than [Disclosure](disclosure.md): a closed disclosure shows nothing of the list)
- The list is long and only the newest rows matter (Rather than [Edit list](edit-list.md): this component shows all rows, each with its buttons)
- The list is long, and only the newest lines of each group matter (Rather than [Row](row.md): rows alone are all in sight; that component shows the first of them and a button for the rest)
- There is one level of groups (Rather than [Tree](tree.md): the first rows of each group stay in sight, and nobody has to open anything to see them)

## How to use it

### Your app gives

- The groups and the rows in their order
- The words of the button, with {n} for the number
- With `data-controlled`: the rows, after `partchange`, and a promise in `e.detail.until`

**The markup alone, with no script**

grouped-list.html:

```html
<div data-part="grouped-list" data-el="grouped-list" data-show="2">
<section data-el="group" data-value="house"><h3 data-el="heading">House</h3><ul data-el="rows"><li data-el="row"><button type="button">Fix the tap</button></li><li data-el="row"><button type="button">Paint the door</button></li><li data-el="row"><button type="button">Oil the hinge</button></li><li data-el="row"><button type="button">Clean the lamp</button></li></ul><button type="button" data-el="more" data-text="+{n} older">+2 older</button></section>
<section data-el="group" data-value="post"><h3 data-el="heading">Post</h3><ul data-el="rows"><li data-el="row"><button type="button">Answer the letter</button></li></ul><button type="button" data-el="more" data-text="+{n} older" hidden>+0 older</button></section>
</div>
```

## Get the most out of it

### Words

- The button says how many and what they are: "+2 older"
- A heading is a noun

### Limits

- There is no way back to the short list in the component
- Rows that nobody can focus take no focus: then it is lost with the button

### The steps of a recipe

**Not so.** A person needs each step: nothing may be hidden.

grouped-list.bad-steps.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div data-part="grouped-list" data-el="grouped-list" data-show="2">
<ol data-el="rows"><li data-el="row">Heat the oven</li><li data-el="row">Mix the flour</li><li data-el="row">Bake for an hour</li></ol><button type="button" data-el="more" data-text="{n} more steps">1 more steps</button>
</div>

<script type="module">
import './lib/grouped-list.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Tree](../parts/tree.md), [Row](../parts/row.md), [Disclosure](../parts/disclosure.md), [Tick row](../parts/tick-row.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | on more: the rows come, and the focus is on the first one that can take it (native) |

- The button goes away when it is used, and the focus goes to the first row that came
- A hidden row is hidden for a screen reader too
- Headings are real headings, so a person can jump from group to group

## What it is made of

### Elements

- **grouped-list**: any element; it is the component. `data-show`: how many rows of a group are in view, 5 when it says nothing
- **group**: optional, 0 or more: any element with `data-value` for the app. With none, the component is the one group
- **heading**: optional: the name of the group
- **rows**: ul or ol
- **row**: li, in the order of the app
- **more**: a button in the group. `data-text="+{n} older"`: its words

### States

- **short**: `more[hidden]`
- **closed**: `:not([data-open])` on the group
- **open**: `[data-open]` on the group: all rows, no button
- **row out of view**: `row[hidden]`
- **focus**: `more:focus-visible`
- **pressed**: `more:active`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: { open: true, value, item (the group), until } before the rows come; `preventDefault()` keeps them away. until: only with `data-controlled`, the promise that ends when the app has drawn the rows

### Rules

#### The library never

- sorts or groups
- loads rows
- closes a group again: an app that wants that takes `data-open` away and calls `sync()`
- counts what is in view

#### The library writes

- hidden on the rows and on more
- `data-open` on the group
- the words of more

#### When your app draws the state (data-controlled)

the app draws the rows that are in view, more and its words: a long list is not in the page before a person asks for it. The library sends `partchange`, and gives the focus to the first new row when `until` ends

#### A theme draws

- the heading of a group
- the line between rows, or the space
- more
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more
- text at 4.5:1

### Status

- **State**: (Done)
- **Since**: [`014954e`](https://github.com/apcanario/toolkit/commit/014954e), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/ram at 95a79eb: `www/js/app.js`:672 (parkedGroup), :535 (lookInParked: one list with no groups). Of the library: the focus on the first row that comes

## Themes

- **Drawn in**: minimal, esc, ram, wado, rdr, academy, rstr, rlx, grv, portfolio, rcl, fantasy, scifi, eightbit, tube

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
