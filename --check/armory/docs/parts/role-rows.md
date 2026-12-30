[Lists and data](../components.md#lists-and-data)

# Role rows

(Done)

Who does what in a thing that people do together, and how hard each one works, on one scale for all.

It works, each theme draws it, and no change is planned.

## The component

### Four people carry a piano

**Good.** One task, four roles, a scale of five steps that says how it feels.

role-rows.piano.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/role-rows.css">
<style>body { margin: 0; font: 16px/1.45 system-ui, sans-serif; } [data-pip] { border: 1.5px solid; } [data-pip][data-on] { background: currentColor; } [data-turn]::before { content: "+"; } details[open] > summary > [data-turn]::before { content: "\2212"; }</style>

<div data-part="role-rows" data-el="role-rows" aria-label="Who does what with the piano">
<div data-el="scroll">
<ul data-el="rows"></ul>
<div data-el="key"></div>
</div>
<script type="application/json" data-el="data">
{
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
 "roles": [
  {
   "name": "Lead",
   "does": "Walks in front and calls each step of the stairs.",
   "at": 2
  },
  {
   "name": "Top end",
   "does": "Holds the strap short and goes up backwards.",
   "at": 4
  },
  {
   "name": "Bottom end",
   "does": "Carries most of the weight. Never lets go first.",
   "at": 5
  },
  {
   "name": "Doors",
   "does": "Opens doors and keeps the way free.",
   "at": 1
  }
 ]
}
</script>
</div>

<script type="module">
import './lib/instruments/role-rows.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Role rows from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py role-rows --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`disclosure.js`](../try/lib/disclosure.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/make.js`](../try/lib/instruments/make.js)
- [`instruments/place.js`](../try/lib/instruments/place.js)
- [`instruments/role-rows.js`](../try/lib/instruments/role-rows.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/role-rows.css`](../try/lib/instruments/role-rows.css)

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

- Two or more people do one thing, and one of them works harder than the other (Seen in [wado-ryu site/index.html](https://github.com/apcanario/wado-ryu/blob/5b5b03a/site/index.html): SKRoleRow, a role with a step of the scale and what to do)
- The steps of the scale need a word of their own that a person must learn (Seen in [wado-ryu site/index.html](https://github.com/apcanario/wado-ryu/blob/5b5b03a/site/index.html): RIScaleLegend, the four steps with what each one means)

### Not when

- A person sets how hard it is
  
  **Then: [Slider](../parts/slider.md)**. The rows are read: no step can be chosen.
- The number changes while one looks
  
  **Then: The native `<meter>`**. A step stands for the whole task and has a word.
- The thing has steps in time and not people
  
  **Then: [Task cards](../parts/task-cards.md)**. A role is there from the start to the end; a step comes after another one.
- Each row has one value and no scale
  
  **Then: [Row](../parts/row.md)**. With no scale the marks and the key say nothing.

**Other components send you here when**

- It is how hard a task is, or how sure a value (Rather than [Stars](stars.md): stars are heard as praise)

## How to use it

### Your app gives

- The roles, each with a name and a step
- The scale, from light to hard, each step with a name and what it means
- A name for the group (`aria-label`)
- The words, when they are not English

**The markup alone, with no script**

role-rows.html:

```html
<div data-part="role-rows" data-el="role-rows" aria-label="Who does what">
<div data-el="scroll">
<ul data-el="rows"></ul>
<div data-el="key"></div>
</div>
</div>
```

## Get the most out of it

### Words

- A role is a noun: Cook, Front left
- What it does is one sentence with a verb, up to 90 letters
- A step has one or two words, and what it means is something that one can feel: You can talk and sing

### Limits

- 2 to 7 steps: more cannot be told apart at a glance
- 2 to 8 roles; with more a person does not find their own
- One scale for all rows of a component
- Nothing says that two roles change places

### Stars for a shop

**Not so.** A shop is no role and its stars are no effort: nobody does something in this list.

role-rows.bad-stars.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/role-rows.css">
<style>body { margin: 0; font: 16px/1.45 system-ui, sans-serif; } [data-pip] { border: 1.5px solid; } [data-pip][data-on] { background: currentColor; } [data-turn]::before { content: "+"; } details[open] > summary > [data-turn]::before { content: "\2212"; }</style>

<div data-part="role-rows" data-el="role-rows" aria-label="Shops">
<div data-el="scroll">
<ul data-el="rows"></ul>
<div data-el="key"></div>
</div>
<script type="application/json" data-el="data">
{
 "scale": [
  "Bad",
  "Poor",
  "Fair",
  "Good",
  "Best"
 ],
 "roles": [
  {
   "name": "Shoe shop",
   "at": 4
  },
  {
   "name": "Bakery",
   "at": 5
  }
 ]
}
</script>
</div>

<script type="module">
import './lib/instruments/role-rows.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Task cards](../parts/task-cards.md), [Row](../parts/row.md), [Slider](../parts/slider.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | one stop: the key |
| `Enter, Space` | open and close the key (native) |

- A step is heard as words: 4 of 5, hard. The marks alone are not read
- Full and empty marks differ in form, so the scale works in grey
- The key is one stop for the keyboard, and stands under the rows
- Not tested: a person who uses it with a screen reader

## What it is made of

### Elements

- **role-rows**: any element with an `aria-label`; it is the component. `data-inside`: it stands in another component and has no edge of its own
- **scroll**: what scrolls when the component stands in a box with a height; in another component it is not there
- **rows**: empty: the library writes the rows in it
- **key**: optional, empty: the library writes the key of the scale in it
- **data**: optional: script type=application/json with { roles, scale, words }

#### Drawn in

tasks

#### Data

- **roles**: [{ id, name, does, at }]: at is a step of the scale, from 1
- **scale**: [{ name, about }], 2 to 7 steps, the lightest first. about: what the step means, for the key
- **words**: step ("{at} of {of}, {name}") and key. WORDS has the English ones

#### Layout

`role-rows.css`, the same in each theme: the name at the left, the marks with their word at the right, what the role does under them. In a place of 250 px or less the marks go under the name

### States

- **a step**: `data-scale="3"`; `data-on` on each mark up to it
- **the key**: `details[open]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller letters, less room and lower targets, in each theme that the base draws

### Events

- **`partchange`**: before the key opens or closes; `preventDefault()` keeps it. { phase: "key", on, by }. by: hand, key

#### Calls

- **fill(part, { roles, scale, words })**: the data; the same call again brings other data
- **mark(scale, at)**: the marks of one step alone, for a place in the app
- **build(data, name)**: a component in an element that is not in the page yet

```js
import { mark, fill, build } from './lib/instruments/role-rows.js';
```

### Rules

#### The library never

- shows a step by its colour alone
- has a control for the step: the rows are read

#### The library writes

- `role="group"` on the component, `role="list"` on rows
- all that is in rows and in key
- `--place-room` on the component

#### When your app draws the state (data-controlled)

`data-controlled`: a tap only sends `partchange`

#### A theme draws

- a mark that is full and one that is empty: another form, not another colour alone
- the word of the step
- a line between the rows
- the mark that turns
- a focus mark with 3:1
- words with 4.5:1

### Status

- **State**: (Done)
- **Since**: [`143d9bb`](https://github.com/apcanario/toolkit/commit/143d9bb), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

wado-ryu `site/index.html`, SKRoleRow, SK_RI and RIScaleLegend at 5b5b03a: a role, a word for how hard, what to do, and the key of the scale. New here: the marks, so that it is no colour alone; the words for a screen reader; a layout that holds long names at 320 px; the key that folds

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
