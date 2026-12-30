[Inputs and selection](../components.md#inputs-and-selection)

# Facets

(Needs an update)

A filter over a list: several groups at once, with how many things are left at each choice before one taps it.

It works, and it has a known fault or a planned change: the first of its [limits](#limits) says it.

## The component

### Evening classes

**Good.** Four groups and a list that the page filters itself in three lines; it works when it is copied.

facets.classes.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/facets.css">
<style>body { margin: 0; font: 16px/1.45 system-ui, sans-serif; } [data-pip] { border: 1.5px solid; } [data-pip][data-on] { background: currentColor; } [aria-pressed="true"], [aria-checked="true"] { outline: 3px solid; outline-offset: -3px; font-weight: 700; } [aria-disabled="true"] { opacity: .6; text-decoration: line-through; } [data-cross]::before { content: "\00D7"; } [data-el="results"] { padding: 12px; } [data-turn]::before { content: "+"; } details[open] > summary > [data-turn]::before { content: "\2212"; }</style>

<div data-part="facets" data-el="facets" aria-label="Find an evening class">
<div data-el="bar"><button data-el="opener" type="button">Filter</button><p data-el="left" role="status"></p></div>
<ul data-el="chips" aria-label="Filters that are on"></ul>
<div data-el="side"></div>
<dialog data-part="sheet" data-el="sheet">
<div data-el="top"><h2 data-el="heading">Filter</h2><button data-el="clear" type="button">Clear all</button></div>
<div data-el="groups"></div>
<div data-el="foot"><p data-el="told" role="status"></p><button data-el="close" type="button">Show</button></div>
</dialog>
<div data-el="results"><ul>
<li id="0">Bread for beginners</li>
<li id="1">Fix your own bicycle</li>
<li id="2">Drawing a face</li>
<li id="3">Welding, first steps</li>
<li id="4">Songs for many voices</li>
<li id="5">Knots and ropes</li>
<li id="6">Clay on the wheel</li>
<li id="7">Soups of five countries</li>
</ul></div>
<script type="application/json" data-el="data">
{
 "groups": [
  {
   "id": "day",
   "name": "Day",
   "choices": [
    {
     "id": "mon",
     "name": "Monday"
    },
    {
     "id": "tue",
     "name": "Tuesday"
    },
    {
     "id": "wed",
     "name": "Wednesday"
    },
    {
     "id": "sat",
     "name": "Saturday"
    }
   ]
  },
  {
   "id": "level",
   "name": "Level",
   "choices": [
    {
     "id": "easy",
     "name": "Easy"
    },
    {
     "id": "medium",
     "name": "Medium"
    },
    {
     "id": "hard",
     "name": "Hard"
    }
   ]
  },
  {
   "id": "place",
   "name": "Place",
   "one": true,
   "choices": [
    {
     "id": "kitchen",
     "name": "Kitchen"
    },
    {
     "id": "workshop",
     "name": "Workshop"
    },
    {
     "id": "studio",
     "name": "Studio"
    },
    {
     "id": "hall",
     "name": "Hall"
    }
   ]
  },
  {
   "id": "q",
   "name": "Search",
   "search": true
  }
 ],
 "items": [
  {
   "id": "0",
   "text": "Bread for beginners",
   "in": {
    "day": [
     "mon"
    ],
    "level": "easy",
    "place": "kitchen"
   }
  },
  {
   "id": "1",
   "text": "Fix your own bicycle",
   "in": {
    "day": [
     "wed"
    ],
    "level": "easy",
    "place": "workshop"
   }
  },
  {
   "id": "2",
   "text": "Drawing a face",
   "in": {
    "day": [
     "tue"
    ],
    "level": "medium",
    "place": "studio"
   }
  },
  {
   "id": "3",
   "text": "Welding, first steps",
   "in": {
    "day": [
     "wed",
     "sat"
    ],
    "level": "medium",
    "place": "workshop"
   }
  },
  {
   "id": "4",
   "text": "Songs for many voices",
   "in": {
    "day": [
     "mon"
    ],
    "level": "easy",
    "place": "hall"
   }
  },
  {
   "id": "5",
   "text": "Knots and ropes",
   "in": {
    "day": [
     "sat"
    ],
    "level": "medium",
    "place": "hall"
   }
  },
  {
   "id": "6",
   "text": "Clay on the wheel",
   "in": {
    "day": [
     "tue",
     "sat"
    ],
    "level": "hard",
    "place": "studio"
   }
  },
  {
   "id": "7",
   "text": "Soups of five countries",
   "in": {
    "day": [
     "wed"
    ],
    "level": "easy",
    "place": "kitchen"
   }
  }
 ],
 "words": {
  "left": {
   "one": "{n} of {all} classes",
   "other": "{n} of {all} classes"
  }
 }
}
</script>
</div>

<script type="module">
import './lib/instruments/facets.js';
import { mount } from './lib/core.js';

mount(document);
document.querySelector('[data-part="facets"]').addEventListener('partchange', e => {
  for (const li of document.querySelectorAll('[data-el="results"] li')) li.hidden = !e.detail.ids.includes(li.id);
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Facets from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py facets --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`choice.js`](../try/lib/choice.js)
- [`disclosure.js`](../try/lib/disclosure.js)
- [`instruments/facets.js`](../try/lib/instruments/facets.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/make.js`](../try/lib/instruments/make.js)
- [`sheet.js`](../try/lib/sheet.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/facets.css`](../try/lib/instruments/facets.css)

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

- A list is too long to read, and its things differ in several ways at once (Seen in [wado-ryu site/index.html](https://github.com/apcanario/wado-ryu/blob/5b5b03a/site/index.html): KumiteDrillsLibrary, 88 drills by category, level and format)
- A person must see before the tap if a choice leads to something (Seen in [wado-ryu site/index.html](https://github.com/apcanario/wado-ryu/blob/5b5b03a/site/index.html): FilterPill, a count in each pill that knows the other groups)
- What is on must be seen, and taken away one by one, when the groups are out of view (Seen in [wado-ryu site/index.html](https://github.com/apcanario/wado-ryu/blob/5b5b03a/site/index.html): FilterSummaryPill, a chip for each choice under the closed panel)

### Not when

- There is one group with two to five choices
  
  **Then: [Choice](../parts/choice.md)**. A sheet, chips and a line with a number are too much for one tap.
- Each choice shows another view of the same thing
  
  **Then: [Tabs](../parts/tabs.md)**. A filter takes things away; it does not change what one sees of them.
- A person knows the name of the thing
  
  **Then: [Field](../parts/field.md)**. One word is quicker than groups; a field can also be one of the groups here.
- A person has a word and does not know of which kind the thing is
  
  **Then: [Find all](../parts/find-all.md)**. It looks through all kinds at the same time, and shows each in a group.
- A person sets a range, as a price from and to
  
  **Then: [Range slider](../parts/range-slider.md)**. A choice is on or off. A range with two ends is a component of its own.

**Other components send you here when**

- A long list gets short with some groups of choices at the same time (Rather than [Choice](choice.md): it says at each choice how many are left, before the tap)
- The things are of one kind, and differ in several ways (Rather than [Find all](find-all.md): a person who has no word can still choose; and each choice says how many are left)
- Several conditions at the same time make a list shorter, with the number of hits beside each (Rather than [Multiselect](multiselect.md): here nobody sees how many there are of each)
- It is settings that one filters a list with (Rather than [Side panel](side-panel.md): it counts what is left, and writes it for an address)
- A person picks the filters (Rather than [Table bar](table-bar.md): take both: the bar shows what is on, and facets has all the choices with their numbers)

## How to use it

### Your app gives

- The groups with their choices, in the order in which a person thinks of them
- The things with their values, and the component counts; or its own counts after each event
- The list itself: the app shows what is left, in the listener
- A listener that writes the state into the address, when a person must be able to send it
- A name for the filter (`aria-label`), and the words with the name of the things: 12 of 300 recipes

**The markup alone, with no script**

facets.html:

```html
<div data-part="facets" data-el="facets" aria-label="Find a task">
<div data-el="bar"><button data-el="opener" type="button">Filter</button><p data-el="left" role="status"></p></div>
<ul data-el="chips" aria-label="Filters that are on"></ul>
<div data-el="side"></div>
<dialog data-part="sheet" data-el="sheet">
<div data-el="top"><h2 data-el="heading">Filter</h2><button data-el="clear" type="button">Clear all</button></div>
<div data-el="groups"></div>
<div data-el="foot"><p data-el="told" role="status"></p><button data-el="close" type="button">Show</button></div>
</dialog>
<div data-el="results"></div>
</div>
```

## Get the most out of it

### Words

- A group is one noun: Level, Time
- A choice is one to three words and says what is left, not what goes
- The line has the number first, then the noun

### Limits

- In Safari before 17.4 it stops with an error
- 2 to 8 groups, 2 to 20 choices in a group
- Up to 5,000 things when the component counts; for more the app counts
- A group has no choices in choices
- The state is not in the address until the app writes it

### Three things and one group

**Not so.** One sees three things at a glance: there is nothing to filter.

facets.bad-three.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/facets.css">
<style>body { margin: 0; font: 16px/1.45 system-ui, sans-serif; } [data-pip] { border: 1.5px solid; } [data-pip][data-on] { background: currentColor; } [aria-pressed="true"], [aria-checked="true"] { outline: 3px solid; outline-offset: -3px; font-weight: 700; } [aria-disabled="true"] { opacity: .6; text-decoration: line-through; } [data-cross]::before { content: "\00D7"; } [data-el="results"] { padding: 12px; } [data-turn]::before { content: "+"; } details[open] > summary > [data-turn]::before { content: "\2212"; }</style>

<div data-part="facets" data-el="facets" aria-label="Find a cup">
<div data-el="bar"><button data-el="opener" type="button">Filter</button><p data-el="left" role="status"></p></div>
<ul data-el="chips" aria-label="Filters that are on"></ul>
<div data-el="side"></div>
<dialog data-part="sheet" data-el="sheet">
<div data-el="top"><h2 data-el="heading">Filter</h2><button data-el="clear" type="button">Clear all</button></div>
<div data-el="groups"></div>
<div data-el="foot"><p data-el="told" role="status"></p><button data-el="close" type="button">Show</button></div>
</dialog>
<div data-el="results"><ul>
<li id="a">Red cup</li>
<li id="b">Blue cup</li>
<li id="c">Small red cup</li>
</ul></div>
<script type="application/json" data-el="data">
{
 "groups": [
  {
   "id": "colour",
   "name": "Colour",
   "choices": [
    {
     "id": "red",
     "name": "Red"
    },
    {
     "id": "blue",
     "name": "Blue"
    }
   ]
  }
 ],
 "items": [
  {
   "id": "a",
   "in": {
    "colour": "red"
   }
  },
  {
   "id": "b",
   "in": {
    "colour": "blue"
   }
  },
  {
   "id": "c",
   "in": {
    "colour": "red"
   }
  }
 ]
}
</script>
</div>

<script type="module">
import './lib/instruments/facets.js';
import { mount } from './lib/core.js';

mount(document);
document.querySelector('[data-part="facets"]').addEventListener('partchange', e => {
  for (const li of document.querySelectorAll('[data-el="results"] li')) li.hidden = !e.detail.ids.includes(li.id);
});
</script>
```

### Beside it

[Task cards](../parts/task-cards.md), [Choice](../parts/choice.md), [Sheet](../parts/sheet.md), [Field](../parts/field.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | each choice of a group of many; one stop in a group of one |
| `ArrowRight, ArrowLeft, ArrowDown, ArrowUp` | from choice to choice; in a group of one they choose. A choice that leads to nothing is stepped over |
| `Enter, Space` | on or off; Enter in the field shows the list |
| `Escape` | closes the sheet |

| Gesture | What it does |
|---|---|
| tap | on a choice: on or off. On a chip: it goes. On the dark place round the sheet: it closes |

- How many are left is said each time that it changes, and not for each letter of a search
- A choice says its number, and one that leads to nothing says so and cannot be tapped
- A chip says what it takes away: Take away Level: Easy. The focus goes to the next one
- In a narrow place the groups are a dialog with its name; the focus goes in, and back to the button
- Not tested: a person who uses it with a screen reader

## What it is made of

### Elements

- **facets**: any element with an `aria-label`; it is the component. `data-wide-from`: from how many px the groups stand beside the list, 680 when it is not there
- **bar**: the line over the list
- **opener**: the button of the sheet; the library names it and opens the sheet
- **left**: role=status: how many are left
- **told**: role=status in the sheet: the same words, for a screen reader alone
- **chips**: empty: what is on, and clear all
- **side**: optional, empty: here the groups stand in a wide place
- **results**: the app's own list
- **sheet**: a dialog, the component sheet: the groups in a narrow place
- **top**: its head
- **heading**: the name of the sheet
- **clear**: clear all, in the sheet
- **groups**: empty: the library writes the groups in it
- **foot**: its foot
- **close**: closes the sheet, and says how many it will show
- **data**: optional: script type=application/json with what `fill()` takes

#### Drawn in

tasks

#### Data

- **groups**: [{ id, name, choices: [{ id, name }] }]. one: true: only one choice of the group can be on. every: true: a thing must have all that is on in the group, and not only one of it. search: true, and no choices: a field; all words must be in the text of a thing, in any order, without accents
- **items**: [{ id, in: { level: "easy", tags: ["a", "b"] }, text }]: then the component counts. Leave it away when the app counts
- **state**: { level: ["easy"], q: "soup" }: what is on at the start
- **left, all, counts**: of an app that counts itself: { level: { easy: 12 } }
- **words**: lang, left, none, blank, any, item, empty, off, found, opener, see, clear, count; left, opener and see have the plural of the language, see has zero too. WORDS has the English ones

#### Layout

`facets.css`, the same in each theme. Narrow: the button and how many are left, the chips, the list. From 680 px of its own width: the groups in a column of 288 px, and at its right the line, the chips and the list. The groups are the same elements in both

### States

- **wide**: `data-wide` on the component
- **on**: `aria-pressed="true"`, or `aria-checked="true"` in a group of one
- **leads to nothing**: `aria-disabled="true"` on a choice with 0 that is not on; it says so in words
- **nothing left**: `data-none` on the component
- **counting**: `aria-busy="true"` on left: the app has not said yet how many
- **how many are on**: `data-on` on opener
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller letters, less room and lower targets, in each theme that the base draws

### Events

- **`partchange`**: one kind, before the change; `preventDefault()` keeps all as it is. { phase: "change", state, ids, left, group, choice, on, by }: the whole state, the ids and how many are left when the component counts, and what the person did. group: null is clear all. by: hand, key. What a person wrote and what was not told yet is in the same event

#### Calls

- **fill(part, data)**: the groups and the things; the same call again keeps what is on, when it has no state
- **choose(part, state)**: the whole state, by the app; no event. In the listener it wins over what the person did
- **count(part, { left, all, counts, state })**: what the app counted, in the listener or later. With state, the one that it counted, an answer for an old state is left away
- **`state(part)`, `ids(part)`**: what is on; what is left
- **`write(state)`, read(groups, text)**: the state as the words of an address, and back. What the groups do not have is left away

```js
import { write, read, state, fill, choose, count, ids } from './lib/instruments/facets.js';
```

### Rules

#### The library never

- filters the list: the app does, with ids or with its own data
- writes the address
- writes in the field while a person does
- takes a choice away that leads to nothing: it stays in its place and says so

#### The library writes

- `role="group"` on the component
- all that is in chips and groups
- the text of left, close, clear and opener
- `data-wide`, `data-none` on the component
- `data-opens` on opener

#### When your app draws the state (data-controlled)

no: the library draws the state. An app that keeps it for itself calls `preventDefault()`, and then `choose()`

#### A theme draws

- a choice: free, on and leading to nothing, each another form
- its number
- a chip with its cross, with no words
- a group with its mark that turns
- the field
- the sheet, its foot and its main button
- how many are on, on the opener
- a focus mark with 3:1
- words with 4.5:1

### Status

- **State**: (Needs an update)
- **Since**: [`143d9bb`](https://github.com/apcanario/toolkit/commit/143d9bb), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

wado-ryu `site/index.html`, KumiteDrillsLibrary, FilterPill and FilterSummaryPill at 5b5b03a: the groups with a count at each choice, what is on as chips, clear all, how many are left. New here: several choices in a group, a search, the sheet, the place beside the list, a choice that leads to nothing says so, the state for an address, keys

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
