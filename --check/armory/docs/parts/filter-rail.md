[Inputs and selection](../components.md#inputs-and-selection)

# Filter rail

(Done)

Which groups are seen, in one short row of marks; a tap opens the list in which one turns them on and off.

It works, each theme draws it, and no change is planned.

## The component

### The beds of a garden

**Good.** Five groups, a state and an order; the line under it says the set, so one sees that it is one event.

filter-rail.beds.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/instruments.css">
<link rel="stylesheet" href="./lib/instruments/filter-rail.css">

<div data-part="filter-rail" data-el="filter-rail">
<button data-el="rail" type="button" aria-label="Filter"><span data-el="marks"></span><span data-el="count">All</span></button>
<div data-el="list" popover="auto" aria-label="Filter"></div>
<script type="application/json" data-el="data">
{
 "sections": [
  {
   "id": "beds",
   "name": "Beds",
   "items": [
    {
     "id": "trees",
     "name": "Trees",
     "count": 18
    },
    {
     "id": "flowers",
     "name": "Flowers",
     "count": 24
    },
    {
     "id": "herbs",
     "name": "Herbs",
     "count": 16
    },
    {
     "id": "fruit",
     "name": "Fruit",
     "count": 15
    },
    {
     "id": "roots",
     "name": "Roots",
     "count": 13
    }
   ]
  },
  {
   "id": "state",
   "name": "State",
   "items": [
    {
     "id": "grown",
     "name": "Grown",
     "count": 71
    },
    {
     "id": "planned",
     "name": "Planned",
     "count": 15
    }
   ]
  },
  {
   "id": "order",
   "name": "Order",
   "kind": "order",
   "items": [
    {
     "id": "name",
     "name": "Name",
     "ways": [
      "A to Z",
      "Z to A"
     ]
    },
    {
     "id": "size",
     "name": "Size",
     "ways": [
      "large first",
      "small first"
     ]
    }
   ]
  }
 ]
}
</script>
</div>
<p id="set"></p>

<script type="module">
import './lib/instruments/filter-rail.js';
import { mount } from './lib/core.js';

mount(document);
document.querySelector('[data-part="filter-rail"]').addEventListener('partchange', e => { document.getElementById('set').textContent = JSON.stringify(e.detail.set); });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Filter rail from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py filter-rail --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`instruments/filter-rail.js`](../try/lib/instruments/filter-rail.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/filter-rail.css`](../try/lib/instruments/filter-rail.css)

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

- Five to twelve groups are seen at the same time, and which are on must be seen all the time (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i8/cases.md), rail 1: which groups are on, in one line)
- A person looks at one group alone, and then wants all back (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i8/cases.md), rail 2: none, one, all)

### Not when

- There are three or four groups and nothing else to filter
  
  **Then: [Choice](../parts/choice.md)**. All of them have room as buttons, and one tap less.
- One of the groups is seen at a time
  
  **Then: [Tabs](../parts/tabs.md)**. Here several are on together.
- A person looks for one thing by its name
  
  **Then: [Field](../parts/field.md)**. A search is faster than a filter.
- It is one setting that is on or off
  
  **Then: [Switch](../parts/switch.md)**. A rail of one mark says nothing.

**Other components send you here when**

- Five or more groups are on or off over one picture, and the row must stay one line of a phone (Rather than [Choice](choice.md): it shows a small mark for each, and the names and counts in a list that opens)

## How to use it

### Your app gives

- The groups with their counts, and more sections when it needs them
- A listener that puts the set on what is seen, and stores it
- The set of the last time
- What to show when nothing is on
- The words, when they are not English

**The markup alone, with no script**

filter-rail.html:

```html
<div data-part="filter-rail" data-el="filter-rail">
<button data-el="rail" type="button" aria-label="Filter"><span data-el="marks"></span><span data-el="count">All</span></button>
<div data-el="list" popover="auto" aria-label="Filter"></div>
</div>
```

## Get the most out of it

### Words

- The name of a group has up to 20 letters
- A section has one noun as its name
- The two ways of an order have up to 12 letters: A to Z

### Limits

- 12 groups on a phone; with more the marks are cut
- It needs a browser with popover: Safari 17, Chrome 114, Firefox 125
- A count is a text of the app: it does not change by itself when another section filters

### Yes or no

**Not so.** One group that is on or off: a switch says it with no list.

filter-rail.bad-switch.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/instruments.css">
<link rel="stylesheet" href="./lib/instruments/filter-rail.css">

<div data-part="filter-rail" data-el="filter-rail">
<button data-el="rail" type="button" aria-label="Filter"><span data-el="marks"></span><span data-el="count">All</span></button>
<div data-el="list" popover="auto" aria-label="Filter"></div>
<script type="application/json" data-el="data">
{
 "sections": [
  {
   "id": "weeds",
   "name": "Weeds",
   "items": [
    {
     "id": "weeds",
     "name": "Show weeds"
    }
   ]
  }
 ]
}
</script>
</div>

<script type="module">
import './lib/instruments/filter-rail.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Choice](../parts/choice.md), [Sphere](../parts/sphere.md), [Field](../parts/field.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | on the rail: the list comes or goes. On a row: on or off |
| `Tab` | from the rail into the list |
| `ArrowDown, ArrowUp, Home, End` | from row to row in a section |
| `Escape` | the list goes, and the focus is on the rail. The way back of a phone does it too, where the browser closes a popover with it |

| Gesture | What it does |
|---|---|
| tap | on the rail: the list. On a row: on or off. On an order that is on: the other way. Beside the list: it goes |

- The rail says how many groups are on, and the browser says if the list is open
- Each row says its name, its count and if it is on
- The focus is back on the rail when the list goes
- Not tested: a person who uses it with a screen reader

## What it is made of

### Elements

- **filter-rail**: any element; it is the component
- **rail**: the button that opens the list
- **marks**: in rail, empty: the library writes a mark for each group
- **count**: in rail: how many are on, with a text in it
- **list**: the popover, empty, with an `aria-label`: the library writes the sections
- **data**: optional: script type=application/json with { sections, set, words }, for small data

#### Data

- **sections**: [{ id, name, kind, items }]: the first one is the groups, and has the marks. kind: "order" for one of many that turns round, else many of many
- **items**: [{ id, name, role, count, state }]: role 1 to 6 is the number of a colour of the theme, and of a sign (`--sign`); in the first section it is 1 to 6 when it is left out, and from the seventh group on the same six again. state: "ring", "dashed" or "hole": the mark of the row has the form that a point of the data sphere has. In an order: ways, two words: ["A to Z", "Z to A"]
- **set**: { `<section>`: `[ids]`, `<order>`: { id, way } }: way is 0 or 1. A section that is left out has all on
- **words**: what the component says, when it is not English: rail, count, every, all, none, which. WORDS has the English ones

#### Layout

`filter-rail.css`, the same in each theme: the rail is 44 px high in the middle of the component; marks of 12 px, 8 px wide when there are nine or more; the list is 320 px wide or as wide as the window less 24 px, under the rail or over it, and scrolls in itself. Each row has 44 px. A theme decides the ground, the mark on and off, a row on and off

### States

- **open**: `data-open` on the component; `:popover-open` on list
- **on**: `data-on` on a mark; `aria-pressed="true"` on a row
- **the way of an order**: `data-way="0"` or "1" on its row
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller letters, less room and lower targets, in each theme that the base draws

### Events

- **`partchange`**: before the change; `preventDefault()` keeps it from the screen. { phase: "set", section, set }: set is the whole of what is on, in all sections, whatever was tapped. The app puts it on its data and stores it

#### Calls

- **fill(part, { sections, set, words })**: the data; the same call again brings other data: what a person put away stays away, what is new is on, and the focus stays on its row. It can be called while the event is heard
- **set(part, set)**: by the app, with no event; a part of a set is enough
- **`chosen(part)`**: the whole set, a copy
- **`close(part)`**: the list goes

```js
import { fill, set, chosen, close } from './lib/instruments/filter-rail.js';
```

### Rules

#### The library never

- filters the data of the app
- stores the set
- puts a colour on a row that is no group

#### The library writes

- the marks, and all that is in the list
- `aria-label` on the rail, the words of count
- `aria-pressed` on the rows
- popover on list, popoverTargetElement on rail
- left, top, bottom, width and max-height on list

#### When your app draws the state (data-controlled)

`data-controlled`: a tap only sends `partchange`; the app calls `set()`

#### A theme draws

- a mark that is on and one that is off, not by colour alone
- the list, over anything
- a row that is on and one that is off, not by colour alone
- a row of an order, and its way
- the focus

### Status

- **State**: (Done)
- **Since**: [`0b616dc`](https://github.com/apcanario/toolkit/commit/0b616dc), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

An app of the same person that is not public: the marks, the list with its counts, all and none, the order that turns round. New here: one event with the whole set, the place of the list, the names for a screen reader. Used of the library: `arrows()` of `core.js`, as choice with `data-many`; the list is a native popover, as the note of toast. disclosure and switch do not fit: a disclosure pushes the page down and stays open when one taps beside it, and a switch has no count and no "all"

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
