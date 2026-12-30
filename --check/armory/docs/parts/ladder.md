[Feedback and status](../components.md#feedback-and-status)

# Ladder

(Done)

Stages in a fixed order: one sees all of them, where one stands, and what the next one asks.

It works, each theme draws it, and no change is planned.

## The component

### A course in pottery

**Good.** Six stages, one stands at the third, and the fourth says what it asks and what is done of it.

ladder.pottery.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/ladder.css">
<style>body { margin: 0; font: 16px/1.45 system-ui, sans-serif; } [data-pip] { border: 1.5px solid; } [data-pip][data-on] { background: currentColor; } [data-rung], [data-way] > i { border: 2px solid; border-radius: 50%; } [data-is="done"] [data-rung], [data-way] > [data-is="done"] { background: currentColor; } [data-is="now"] [data-rung], [data-way] > [data-is="now"] { border-width: 7px; } [data-is="later"] [data-rung], [data-way] > [data-is="later"] { border-style: dotted; } [data-box] { border: 2px solid; } [data-ask="done"] > [data-box] { background: currentColor; } [data-turn]::before { content: "+"; } details[open] > summary > [data-turn]::before { content: "\2212"; }</style>

<div data-part="ladder" data-el="ladder" data-address="stage" aria-label="Pottery course">
<div data-el="scroll">
<div data-el="here"></div>
<ol data-el="stages"></ol>
</div>
<script type="application/json" data-el="data">
{
 "at": "coil",
 "stages": [
  {
   "id": "clay",
   "name": "Clay",
   "about": "Know the material",
   "asks": [
    "Wedge one kilo with no air in it"
   ]
  },
  {
   "id": "pinch",
   "name": "Pinch pot",
   "about": "One ball, two thumbs",
   "asks": [
    "Three bowls with an even wall"
   ]
  },
  {
   "id": "coil",
   "name": "Coil",
   "about": "Build upwards",
   "asks": [
    "A vase of 25 cm",
    "A lid that fits"
   ]
  },
  {
   "id": "wheel",
   "name": "Wheel",
   "about": "Centre and pull",
   "text": "The first weeks nothing stands. That is the way it goes.",
   "asks": [
    {
     "text": "Centre the clay in a minute",
     "done": true
    },
    "A cylinder of 15 cm",
    "Six equal cups"
   ]
  },
  {
   "id": "glaze",
   "name": "Glaze",
   "about": "Colour and chemistry",
   "asks": [
    "Mix two glazes from powder"
   ]
  },
  {
   "id": "kiln",
   "name": "Kiln",
   "about": "Load it and fire it",
   "asks": [
    "Fire one full load alone"
   ]
  }
 ]
}
</script>
</div>

<script type="module">
import './lib/instruments/ladder.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Ladder from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py ladder --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`disclosure.js`](../try/lib/disclosure.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/ladder.js`](../try/lib/instruments/ladder.js)
- [`instruments/make.js`](../try/lib/instruments/make.js)
- [`instruments/place.js`](../try/lib/instruments/place.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/ladder.css`](../try/lib/instruments/ladder.css)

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

- A person goes up through grades or levels over months, and each one asks for something (Seen in [wado-ryu site/index.html](https://github.com/apcanario/wado-ryu/blob/5b5b03a/site/index.html): ExamListView, the grades in their order under the bar of the belts)
- A person reads what one stage asks, and goes to the one before or after (Seen in [wado-ryu site/index.html](https://github.com/apcanario/wado-ryu/blob/5b5b03a/site/index.html): ExamDetailView, the page of one grade with what it asks)

### Not when

- A person goes through pages one by one, now
  
  **Then: [Pager](../parts/pager.md)**. The ladder shows a way of months; a pager turns a page.
- The things have dates and no order that one climbs
  
  **Then: [Thread](../parts/thread.md)**. A stage has no date, and nobody climbs a year.
- Any order is right
  
  **Then: [Task cards](../parts/task-cards.md)**. The ladder says that one comes after the other.
- It is a form with some sections, done in five minutes
  
  **Then: [Form steps](../parts/form-steps.md)**. A form with steps holds what one types and says what is wrong.

**Other components send you here when**

- It is a way of weeks or months, as grades (Rather than [Form steps](form-steps.md): nobody types in it, and what it asks is done outside the page)
- It shows how far a person is in a row of steps (Rather than [Breadcrumbs](breadcrumbs.md): those steps are done one after the other; these stand one in the other)
- The pages are stages of a long way, and a person stands on one of them (Rather than [Pager](pager.md): a ladder shows all stages, and what the next one asks)
- It shows how far a person is in a row of steps (Rather than [Pagination](pagination.md): those are done one after the other; any page of a list is right)
- The steps are known before, and a person sees how far they are (Rather than [History](history.md): that shows what is still to come; a history has only what was)
- The things come one after the other, and one stands at one of them (Rather than [Task cards](task-cards.md): the cards have no order that counts, and do not know where a person is)
- A person sees where they stand on a way of stages (Rather than [Progress](progress.md): there the person does the work, and each stage has its words)

## How to use it

### Your app gives

- The stages in their order, the first one first
- Where the person stands: the component never decides it
- What each stage asks, and which of it is done
- A listener that shows more of a stage, when it has a page of its own
- The words, when they are not English

**The markup alone, with no script**

ladder.html:

```html
<div data-part="ladder" data-el="ladder" aria-label="Pottery course">
<div data-el="scroll">
<div data-el="here"></div>
<ol data-el="stages"></ol>
</div>
</div>
```

## Get the most out of it

### Words

- A stage has one to three words: Wheel, Third grade
- What it asks can be seen by another person: Six equal cups, and not Get better at cups
- Up to six things for a stage

### Limits

- 3 to 15 stages: more do not stand in one view
- One way only: a ladder does not branch
- One stage is open at a time
- Nobody can tick a thing here: the app says what is done
- At the top of the page a stage goes up when a longer one over it closes: there is nothing that could come down

### The days of a week

**Not so.** Nobody earns Tuesday: a day comes by itself and asks nothing.

ladder.bad-week.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/ladder.css">
<style>body { margin: 0; font: 16px/1.45 system-ui, sans-serif; } [data-pip] { border: 1.5px solid; } [data-pip][data-on] { background: currentColor; } [data-rung], [data-way] > i { border: 2px solid; border-radius: 50%; } [data-is="done"] [data-rung], [data-way] > [data-is="done"] { background: currentColor; } [data-is="now"] [data-rung], [data-way] > [data-is="now"] { border-width: 7px; } [data-is="later"] [data-rung], [data-way] > [data-is="later"] { border-style: dotted; } [data-box] { border: 2px solid; } [data-ask="done"] > [data-box] { background: currentColor; } [data-turn]::before { content: "+"; } details[open] > summary > [data-turn]::before { content: "\2212"; }</style>

<div data-part="ladder" data-el="ladder" data-address="stage" aria-label="Days">
<div data-el="scroll">
<div data-el="here"></div>
<ol data-el="stages"></ol>
</div>
<script type="application/json" data-el="data">
{
 "at": "tue",
 "stages": [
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
   "id": "thu",
   "name": "Thursday"
  },
  {
   "id": "fri",
   "name": "Friday"
  }
 ]
}
</script>
</div>

<script type="module">
import './lib/instruments/ladder.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Pager](../parts/pager.md), [Task cards](../parts/task-cards.md), [Disclosure](../parts/disclosure.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | from stage to stage, and into the open one |
| `ArrowDown, ArrowUp` | the stage after, the stage before |
| `Home, End` | the first, the last |
| `Enter, Space` | open and close (native) |

| Gesture | What it does |
|---|---|
| tap | on a stage: it opens in its place, the other one closes, and the stage stays under the finger. At the top of the page nothing can come down: then it goes up by what closed over it. On the way to the next: it opens where this one was |

- A stage says its name, its state in words, and if it is open
- Where one stands is marked as the present step, too
- A box that is done is heard as such
- With the way to the next stage the focus goes along
- Not tested: a person who uses it with a screen reader

## What it is made of

### Elements

- **ladder**: any element with an `aria-label`; it is the component. `data-address`: the first word of the address of a stage; the head of the stage has it as its id
- **scroll**: what scrolls when the component stands in a box with a height
- **here**: optional, empty: where one stands and what the next one asks
- **stages**: empty: the library writes the stages in it
- **data**: optional: script type=application/json with what `fill()` takes

#### Drawn in

tasks

#### Data

- **stages**: [{ id, name, about, text, asks, role }], the first one first. asks: a text, or { text, done, href }
- **at**: the id of the stage where the person stands; null: before the first one
- **open**: the id that is open at the start
- **words**: done, now, next, later, here, start, end, asks, met, ready, open, before, after. WORDS has the English ones

#### Layout

`ladder.css`, the same in each theme: over it where one stands, the way as a row of marks, and what the next one asks; then one line with a rung of 26 px for each stage, 56 px high or more. In a box with a height it scrolls; with none the page scrolls

### States

- **done, now, next, later**: `data-is` on a stage, and on its mark in the way; the same in words on the stage
- **now**: `aria-current="step"` too
- **open**: `details[open]`, one at a time
- **asked, and done**: `data-ask="done"` or "open"
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller letters, less room and lower targets, in each theme that the base draws

### Events

- **`partchange`**: before the change; `preventDefault()` keeps it. { phase: "open", id, on, by } for a tap on a stage, { phase: "go", id, from, by } for the way to the one before or after. by: hand, key

#### Calls

- **fill(part, data)**: the data; the same call again brings other data, and what is open stays
- **stand(part, id)**: where the person stands now; null: before the first one. No event
- **open(part, id), `close(part)`**: no event
- **`opened(part)`**: the id that is open, or null

```js
import { fill, stand, opened, open, close } from './lib/instruments/ladder.js';
```

### Rules

#### The library never

- decides where a person stands
- lets a person tick what a stage asks
- says a state by its colour alone

#### The library writes

- `role="group"` on the component, `role="list"` on stages
- all that is in here and in stages
- `--place-room` on the component

#### When your app draws the state (data-controlled)

`data-controlled`: a tap only sends `partchange`; the app calls `open()` and `close()`

#### A theme draws

- a rung for each of the four states: another form, not another colour alone
- the line between them, behind one and before one
- the way as a row of small marks
- a box that is empty and one that is done
- the mark that turns
- the two buttons with their arrows
- a focus mark with 3:1
- words with 4.5:1

### Status

- **State**: (Done)
- **Since**: [`143d9bb`](https://github.com/apcanario/toolkit/commit/143d9bb), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

wado-ryu `site/index.html`, ExamListView and ExamDetailView at 5b5b03a: the grades in their order with the bar of the belts, and a page with what one grade asks. New here: where one stands, what the next one asks is seen at once, a stage opens in its place, the way to the one before and after, the state in form and word

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
