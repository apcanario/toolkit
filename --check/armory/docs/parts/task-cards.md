[Lists and data](../components.md#lists-and-data)

# Task cards

(Done)

A list of things to do: closed, a card says what it is and how long it takes; open, it says how to do it.

It works, each theme draws it, and no change is planned.

## The component

### A recipe, a machine and a lesson

**Good.** The data stands in the markup, so it works when it is copied; it has a warning, steps with who and how long, and two roles.

task-cards.week.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/role-rows.css">
<link rel="stylesheet" href="./lib/instruments/task-cards.css">
<style>body { margin: 0; font: 16px/1.45 system-ui, sans-serif; } [data-pip] { border: 1.5px solid; } [data-pip][data-on] { background: currentColor; } [data-card], [data-warning] { border: 1px solid; } [data-turn]::before { content: "+"; } details[open] > summary > [data-turn]::before { content: "\2212"; }</style>

<div data-part="task-cards" data-el="task-cards" data-address="task" aria-label="This week">
<ul data-el="cards"></ul>
<script type="application/json" data-el="data">
{
 "groups": [
  {
   "id": "cook",
   "name": "Recipe"
  },
  {
   "id": "machine",
   "name": "Machine"
  },
  {
   "id": "lesson",
   "name": "Lesson"
  }
 ],
 "levels": [
  "Easy",
  "Medium",
  "Demanding"
 ],
 "scale": [
  {
   "name": "Light",
   "about": "You can talk and sing."
  },
  {
   "name": "Easy",
   "about": "You can talk."
  },
  {
   "name": "Steady",
   "about": "You talk in short sentences."
  },
  {
   "name": "Hard",
   "about": "One word at a time."
  },
  {
   "name": "All out",
   "about": "No word, and only for some seconds."
  }
 ],
 "open": [
  "drill"
 ],
 "tasks": [
  {
   "id": "soup",
   "name": "Tomato soup for four",
   "length": "35 min",
   "level": 1,
   "group": "cook",
   "tags": [
    "Quick"
   ],
   "steps": [
    "Cut the onion and the garlic.",
    {
     "text": "Cook them slowly in oil.",
     "who": "Cook",
     "length": "10 min"
    },
    {
     "text": "Add the tomatoes and wait.",
     "length": "20 min"
    }
   ],
   "roles": [
    {
     "name": "Cook",
     "does": "Stirs, and tastes.",
     "at": 2
    },
    {
     "name": "Helper",
     "does": "Cuts, and lays the table.",
     "at": 1
    }
   ]
  },
  {
   "id": "drill",
   "name": "Change the belt of a pillar drill",
   "length": "25 min",
   "level": 2,
   "group": "machine",
   "tags": [
    "Workshop"
   ],
   "text": "When the drill slips under load.",
   "warnings": [
    "The motor can start. Pull the plug first."
   ],
   "steps": [
    "Pull the plug.",
    "Open the cover.",
    {
     "text": "Loosen the motor and take the belt off.",
     "who": "Fitter"
    },
    {
     "text": "Put the new belt on and pull the motor back.",
     "who": "Both",
     "length": "5 min"
    }
   ],
   "roles": [
    {
     "name": "Fitter",
     "does": "Works at the belt.",
     "at": 3
    },
    {
     "name": "Second",
     "does": "Holds the motor, which is heavy.",
     "at": 4
    }
   ],
   "links": [
    {
     "name": "Which belt fits",
     "href": "#belts"
    }
   ]
  },
  {
   "id": "weather",
   "name": "First lesson: the weather",
   "length": "45 min",
   "level": 1,
   "group": "lesson",
   "steps": [
    "Ask what they saw on the way.",
    "Write ten words on the board.",
    "Each pair says what tomorrow brings."
   ]
  }
 ]
}
</script>
</div>

<script type="module">
import './lib/instruments/task-cards.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Task cards from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py task-cards --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`disclosure.js`](../try/lib/disclosure.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/make.js`](../try/lib/instruments/make.js)
- [`instruments/place.js`](../try/lib/instruments/place.js)
- [`instruments/role-rows.js`](../try/lib/instruments/role-rows.js)
- [`instruments/task-cards.js`](../try/lib/instruments/task-cards.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/role-rows.css`](../try/lib/instruments/role-rows.css)
- [`instruments/task-cards.css`](../try/lib/instruments/task-cards.css)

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

- A person looks through many things to do, and does one of them step by step (Seen in [wado-ryu site/index.html](https://github.com/apcanario/wado-ryu/blob/5b5b03a/site/index.html): KumiteDrillsLibrary, 88 drills as cards that open in the list)
- Two or more people do it together, and each looks for their own tasks (Seen in [wado-ryu site/index.html](https://github.com/apcanario/wado-ryu/blob/5b5b03a/site/index.html): SKDrillCard, a box with who does what in the open card)
- A person compares two of them, so both must be open (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i9/cases.md), task cards 2: the first card closes, and the second one jumps out of view)

### Not when

- It is one text that folds, with no steps, no length and no level
  
  **Then: [Disclosure](../parts/disclosure.md)**. The card has places that would stay empty.
- The things come one after the other, and one stands at one of them
  
  **Then: [Ladder](../parts/ladder.md)**. The cards have no order that counts, and do not know where a person is.
- A tap goes to a page of its own
  
  **Then: [Card](../parts/card.md)**. A task card opens in the list and stays there.
- A person ticks what is done
  
  **Then: Nothing here**. The steps are read and not ticked. A list with ticks is another component, and the library does not have it.

**Other components send you here when**

- What opens has steps, a length and a level, and there are many of them (Rather than [Disclosure](disclosure.md): a card says how long and how hard while it is closed)
- The thing has steps in time and not people (Rather than [Role rows](role-rows.md): a role is there from the start to the end; a step comes after another one)
- Any order is right (Rather than [Ladder](ladder.md): the ladder says that one comes after the other)

## How to use it

### Your app gives

- The tasks as plain data, each with an id and a name
- The names of the levels and of the steps of the scale, when the tasks have them
- `data-address` with a word, when an address must open a card
- A listener that writes the address, when a card that is open must be in it
- The words, when they are not English

**The markup alone, with no script**

task-cards.html:

```html
<div data-part="task-cards" data-el="task-cards" aria-label="Tasks">
<ul data-el="cards"></ul>
</div>
```

## Get the most out of it

### Words

- The name of a task says what comes out of it, up to 40 letters: two lines on a phone
- A step begins with what one does: Cut the onion
- Up to four tags, each one or two words
- A warning says what can happen, and what to do: The oil is hot. Wear gloves

### Limits

- 3 to 300 tasks: with 300 and a filter, a tap shows the new list in a tenth of a second on a slow phone
- The browser finds a word only in a card that was open before: put the words in the search of the filter
- 2 to 7 levels, 2 to 7 steps
- Before the script runs there is no list
- A second tap on the same address does nothing: the browser tells nobody

### Questions with one answer

**Not so.** A question with one line of text has no length, no level and no steps: it is a disclosure with too much round it.

task-cards.bad-questions.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/role-rows.css">
<link rel="stylesheet" href="./lib/instruments/task-cards.css">
<style>body { margin: 0; font: 16px/1.45 system-ui, sans-serif; } [data-pip] { border: 1.5px solid; } [data-pip][data-on] { background: currentColor; } [data-turn]::before { content: "+"; } details[open] > summary > [data-turn]::before { content: "\2212"; }</style>

<div data-part="task-cards" data-el="task-cards" data-address="task" aria-label="Questions">
<ul data-el="cards"></ul>
<script type="application/json" data-el="data">
{
 "tasks": [
  {
   "id": "when",
   "name": "When are you open?",
   "text": "Each day from nine to six."
  },
  {
   "id": "where",
   "name": "Where can I park?",
   "text": "Behind the house."
  }
 ]
}
</script>
</div>

<script type="module">
import './lib/instruments/task-cards.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Facets](../parts/facets.md), [Role rows](../parts/role-rows.md), [Disclosure](../parts/disclosure.md), [Ladder](../parts/ladder.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | from card to card, and into an open one |
| `Enter, Space` | open and close (native) |

| Gesture | What it does |
|---|---|
| tap | on the head: it opens, or closes. The head stays under the finger, also when the page is shorter after it: the component gets empty room at its end (`--place-room`), and it goes as the person scrolls away |

- A closed card is one line for a screen reader: its name, how long, its level in words, its tags
- A level and a role are heard as words: 2 of 3, medium
- A warning comes before the steps, and is a note of its own
- With less motion a card opens with no way down
- Not tested: a person who uses it with a screen reader

## What it is made of

### Elements

- **task-cards**: any element with an `aria-label`; it is the component. `data-address`: the first word of the address of a card; the head of the card has it as its id, and its scroll-margin-top says how far from the top it stops. `data-scroll`: the component stands in a box with a height, and the cards scroll in it. `data-heading="3"`: the name of a card is a heading of that level
- **cards**: empty: the library writes the cards in it
- **data**: optional: script type=application/json with what `fill()` takes

#### Drawn in

tasks

#### Data

- **tasks**: [{ id, name, length, level, tags, group, text, warnings, steps, roles, links }]: only id and name are needed. length is a text ("25 min"). level is a number from 1, a step of levels. steps: a text, or { text, who, length }. roles: { name, does, at }, a step of scale. links: { name, href }; an href that runs a script is left away. A role that is no step of the scale: `fill()` throws, and all stays as it was
- **groups**: [{ id, name, role }]: role 1 to 6 is the number of a colour of the theme, and of a sign (`--sign`). The name of the group is the first tag
- **levels**: the names of the levels, 2 to 7
- **scale**: the steps for the roles, as in role-rows
- **open**: the ids that are open at the start
- **words**: what the component says, when it is not English: steps, roles, warning, links, and those of role-rows. WORDS has the English ones

#### Layout

`task-cards.css`, the same in each theme: a card is 64 px high or more, the sign and the name, under it the length, the level and the tags. In a wide place there are columns of 320 px or more (`--cards-wide`). The head of an open card stays at the top as long as one sees the card, `--cards-head` under it: a theme gives it a ground that one cannot see through. With `data-scroll` the cards scroll in the box that the component stands in; without it the page scrolls

### States

- **closed**: `details:not([open])`
- **open**: `details[open]`
- **opening**: `data-opening` on the details, until its motion ends
- **away**: hidden on the card: `show()` took it out of the list
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller letters, less room and lower targets, in each theme that the base draws

### Events

- **`partchange`**: before the change; `preventDefault()` keeps the card as it is. { phase: "open", id, on, by }. by: hand, key
- **toggle**: native, after each change

#### Calls

- **fill(part, data)**: the data; the same call again brings other data, and what is open stays
- **open(part, id, { near })**: opens a card, no event. near: it comes to the top and has the focus
- **close(part, id)**: no event
- **`opened(part)`**: the ids that are open
- **show(part, ids)**: only these are in the list; null: all

```js
import { fill, open, close, opened, show } from './lib/instruments/task-cards.js';
```

### Rules

#### The library never

- closes a card because another one opens
- writes the address
- has what is in a card in the page before it opened

#### The library writes

- `role="group"` on the component, `role="list"` on cards
- all that is in cards
- `--place-room` and, for the time of a change, `data-holding` on the component
- `data-seed` on a card: 0 to 7, always the same for one id, for a theme that varies its drawing

#### When your app draws the state (data-controlled)

`data-controlled`: a tap and a key only send `partchange`; the app calls `open()` and `close()`

#### A theme draws

- the card, closed and open
- the mark that turns, with no words
- the sign of the group: `--sign`, not by colour alone
- the marks of a level and of a role: full and empty, not by colour alone
- a warning, as another thing than text
- the number of a step
- a focus mark with 3:1
- words with 4.5:1

### Status

- **State**: (Done)
- **Since**: [`143d9bb`](https://github.com/apcanario/toolkit/commit/143d9bb), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

wado-ryu `site/index.html`, SKDrillCard and ExpandableCard at 5b5b03a: the closed card with its length and its tags, the open one with who does what. New here: a key opens it, many are open, what the finger is on does not move, the address of a card, the print, the steps with who and how long, the warnings before them

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
