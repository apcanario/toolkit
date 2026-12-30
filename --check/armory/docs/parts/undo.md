[Actions](../components.md#actions)

# Undo

(In progress)

The steps of a whole tool go back and come again, one by one, by two buttons and by the keys.

It works, but not each theme draws it yet.

## The component

### A plan of a room

**Good.** Things come in, move and get a name, and all of it lies in one order. In the field of the name the keys take back the letters; outside it they take back the last thing that was done.

undo.room.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/undo.css">
<style>body { margin: 16px; font: 16px/1.35 system-ui, sans-serif; } main { display: grid; gap: 16px; max-width: 560px; } [data-part="undo"] { gap: 6px 4px; } [data-el="said"] { padding-inline-start: 8px; font-size: 14px; } button, input { box-sizing: border-box; min-width: 44px; min-height: 44px; padding: 0 12px; border: 1px solid #161616; border-radius: 0; background: #fff; color: #161616; font: inherit; } button[aria-disabled="true"] { border-color: #767676; color: #767676; } :is(button, input):focus-visible { outline: 2px solid #161616; outline-offset: 2px; } .row { display: flex; flex-wrap: wrap; align-items: end; gap: 8px; } label { display: grid; gap: 4px; } #room { display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 8px; min-height: 120px; margin: 0; padding: 8px; border: 1px solid #161616; list-style: none; } #room li { display: grid; place-items: center; min-height: 64px; border: 1px solid #161616; background: #e4e4e4; }</style>

<main>
<div data-part="undo" data-el="undo" aria-label="Steps">
<button type="button" data-part="button" data-el="back" data-sign="back" aria-disabled="true">Undo</button>
<button type="button" data-part="button" data-el="forward" data-sign="forward" aria-disabled="true">Redo</button>
<output data-el="said" data-undone="Undone: {step}" data-redone="Redone: {step}" data-first="Nothing more to undo" data-last="Nothing more to redo" data-failed="That did not work: {step}"></output>
</div>
<div class="row"><label>Name of the room <input id="name" value="Kitchen" autocomplete="off"></label><button type="button" data-add="Table">Add a table</button><button type="button" data-add="Chair">Add a chair</button></div>
<ul id="room" aria-label="What stands in the room"></ul>
</main>

<script type="module">
import { did } from './lib/undo.js';
import { mount } from './lib/core.js';

mount(document);
const steps = document.querySelector('[data-part="undo"]'), room = document.getElementById('room'), name = document.getElementById('name');

// one step for one act: what it was, how it goes back, and how it is done again
for (const button of document.querySelectorAll('[data-add]')) button.addEventListener('click', () => {
  const thing = document.createElement('li');
  thing.textContent = button.dataset.add;
  const put = () => room.append(thing);
  put();
  did(steps, { words: `Add a ${button.dataset.add.toLowerCase()}`, back: () => thing.remove(), forward: put });
});

let old = name.value;
name.addEventListener('change', () => {
  const from = old, to = name.value, put = value => { name.value = old = value; };
  old = to;
  did(steps, { words: `Call the room ${to}`, back: () => put(from), forward: () => put(to) });
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Undo from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py undo --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`undo.js`](../try/lib/undo.js)
- [`lib.css`](../try/lib/lib.css)
- [`undo.css`](../try/lib/undo.css)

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

- A person makes something in many small steps, such as a plan or a drawing, and tries things out (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-23/README.md), the line "Undo": steps back and forward for a whole tool, by two buttons and the keys)
- The steps are of many kinds, in a field, on a drawing and in a list, and one order holds all of them (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-23/README.md), the line "Undo": the app gives the steps, and the component holds their order)

### Not when

- A row was just taken off a list, and only that can come back
  
  **Then: [Several notes](../parts/several-notes.md)**. The note says which row it was and has the way back on it. Nobody has to know how many steps ago that was.
- It is one text that a person writes
  
  **Then: [Text editor](../parts/text-editor.md)**. The browser takes back the typing there, letter by letter, and knows the place in the words.
- One wants to read who changed what last week
  
  **Then: [History](../parts/history.md)**. The steps here are gone when the page is closed.
- It cannot be taken back, such as a letter that is sent
  
  **Then: [Small question](../parts/small-question.md)**. It asks before. A step that says it goes back and does not is worse than none.

**Other components send you here when**

- A person makes something in many steps, and goes back over some of them in their order (Rather than [Several notes](several-notes.md): one order for the whole tool, and it goes forward again too. A note brings back its own thing alone)

## How to use it

### Your app gives

- One call of `did()` for each thing that a person did, when it is done: what it was, how it goes back, and how it is done again
- One step for one act: a drag is one when the hand is off, a field is one at change, and not one for each letter
- No `did()` after an await in `back()` or `forward()`: it would count as a new step
- `clear()` when another piece of work is opened
- `data-of` with the id of the tool, when a page has two tools that each have their steps
- False or a failed promise when a step did not work: then it stays where it was and a word says so
- The five sentences on the line that is said, in the language of the page

**The markup alone, with no script**

undo.html:

```html
<div data-part="undo" data-el="undo" aria-label="Steps">
<button type="button" data-part="button" data-el="back" data-sign="back" aria-disabled="true">Undo</button>
<button type="button" data-part="button" data-el="forward" data-sign="forward" aria-disabled="true">Redo</button>
<output data-el="said" data-undone="Undone: {step}" data-redone="Redone: {step}" data-first="Nothing more to undo" data-last="Nothing more to redo" data-failed="That did not work: {step}"></output>
</div>
```

## Get the most out of it

### Words

- A step is a verb and its thing, as one would tell it: "Move the title". It stands in a sentence: "Undone: Move the title"
- No number and no "Change": five steps with one name say nothing
- The buttons are one word each: "Undo", "Redo"

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- The steps are gone when the page is loaded anew, and when the element of the component is drawn anew
- The list of steps is not shown, so one cannot go back ten at once
- It stands beside a toolbar and not in it: a tool there calls `back()` and `forward()`
- Small steps of one kind, such as ten presses of an arrow, stay ten steps
- A sentence of more than two rows moves what is under it
- A field in a closed shadow root is not known as a field: stop the key there
- In a frame of another page the keys are of that page
- No person has tested it with a screen reader

### Steps with no names

**Not so.** Each step is called "Change". One hears "Undone: Change" and does not know what went, and a person who cannot see the plan never finds out.

undo.bad-names.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/undo.css">
<style>body { margin: 16px; font: 16px/1.35 system-ui, sans-serif; } main { display: grid; gap: 16px; max-width: 560px; } [data-part="undo"] { gap: 6px 4px; } [data-el="said"] { padding-inline-start: 8px; font-size: 14px; } button, input { box-sizing: border-box; min-width: 44px; min-height: 44px; padding: 0 12px; border: 1px solid #161616; border-radius: 0; background: #fff; color: #161616; font: inherit; } button[aria-disabled="true"] { border-color: #767676; color: #767676; } :is(button, input):focus-visible { outline: 2px solid #161616; outline-offset: 2px; } .row { display: flex; flex-wrap: wrap; align-items: end; gap: 8px; } label { display: grid; gap: 4px; } #room { display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 8px; min-height: 120px; margin: 0; padding: 8px; border: 1px solid #161616; list-style: none; } #room li { display: grid; place-items: center; min-height: 64px; border: 1px solid #161616; background: #e4e4e4; }</style>

<main>
<div data-part="undo" data-el="undo" aria-label="Steps">
<button type="button" data-part="button" data-el="back" data-sign="back" aria-disabled="true">Undo</button>
<button type="button" data-part="button" data-el="forward" data-sign="forward" aria-disabled="true">Redo</button>
<output data-el="said" data-undone="Undone: {step}" data-redone="Redone: {step}" data-first="Nothing more to undo" data-last="Nothing more to redo" data-failed="That did not work: {step}"></output>
</div>
<div class="row"><label>Name of the room <input id="name" value="Kitchen" autocomplete="off"></label><button type="button" data-add="Table">Add a table</button><button type="button" data-add="Chair">Add a chair</button></div>
<ul id="room" aria-label="What stands in the room"></ul>
</main>

<script type="module">
import { did } from './lib/undo.js';
import { mount } from './lib/core.js';

mount(document);
const steps = document.querySelector('[data-part="undo"]'), room = document.getElementById('room'), name = document.getElementById('name');

for (const button of document.querySelectorAll('[data-add]')) button.addEventListener('click', () => {
  const thing = document.createElement('li');
  thing.textContent = button.dataset.add;
  const put = () => room.append(thing);
  put();
  did(steps, { words: 'Change', back: () => thing.remove(), forward: put });
});

let old = name.value;
name.addEventListener('change', () => {
  const from = old, to = name.value, put = value => { name.value = old = value; };
  old = to;
  did(steps, { words: 'Change', back: () => put(from), forward: () => put(to) });
});
</script>
```

### Beside it

[Several notes](../parts/several-notes.md), [Toolbar](../parts/toolbar.md), [Text editor](../parts/text-editor.md), [Edit list](../parts/edit-list.md), [History](../parts/history.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: each button is one stop |
| `Enter, Space` | native, on a button |
| `Control+Z` | one step back. On a Mac it is the command key |
| `Control+Shift+Z, Control+Y` | one step forward again. On a Mac the command key with Shift and Z alone |

- What went back is said aloud and stands beside the buttons, also when a key did it
- Each button says which step is next, when a person asks for more than its name
- A button with no step left keeps the focus and is heard as off; a key says that there is nothing more
- A field keeps its own undo: no key is taken there
- When the thing with the focus goes with its step, the focus is on the button and not nowhere. The app can bring it to a better place in `back()` and `forward()`
- Nothing glides and nothing moves

## What it is made of

### Elements

- **undo**: any element with a name (`aria-label` or `aria-labelledby`): "Steps". It is the component
- **back**: a native button with `data-sign="back"` and its word: "Undo". With only the arrow the word is an `aria-label`
- **forward**: a native button with `data-sign="forward"` and its word: "Redo". With only the arrow the word is an `aria-label`
- **said**: needed: a native output, empty at the start, with the five sentences of the app. It is seen and heard

#### Takes

- **`data-most`**: on the component, optional: how many steps can go back, 100 with none. The oldest go, and what they did stays done
- **`data-of`**: on the component, optional: the id of its tool. Then the keys are its own only while the focus is in that tool or in the component. With none it hears the whole page
- **`data-undone`, `data-redone`, `data-failed`**: on said: the sentences for a step that went back, one that came again, and one that did not work. {step} is what the app said of it
- **`data-first`, `data-last`**: on said: what is said to a key when no step is left to go back, and when none is left to come again
- **`--undo-sign`**: the arrow, as a clip-path on a square of 16: of the theme. The one for forward is its mirror

#### Layout

`undo.css`: the two buttons, and beside them the line that says what went back, or under them where there is no room. The line has the room of two rows from the beginning, so nothing under it moves for a sentence that has room in them. A longer one is whole and takes a row more

#### Order

- **back, forward**: left to right, on one line

#### The rule

in a field where a person types the keys are the browser's: they take back the typing there, also when none is left. Outside they are the step of the tool, and the browser does not hear them. A button is always the step of the tool. The component that a person cannot see, or that stands behind an open dialog, hears no key. A component inside the tool that took the key itself keeps it

### States

- **rest**: as it is
- **hover**: a button: `:hover`
- **focus**: a button: `:focus-visible`
- **pressed**: a button: `:active`
- **at an end**: `aria-disabled="true"` on a button that has no step now. It keeps the focus
- **busy**: `aria-busy="true"` on the button of the way that waits for the app; the other one is off so long
- **said**: words in said: the last step that went back or came again. A new step empties it
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {way: "back" or "forward", words}, at the component, before a step goes back or comes again. `preventDefault()` keeps it as it is

#### Calls

- **did(el, {words, back, forward})**: the app did something. words: what it was, "Move the title". `back()` takes it back, `forward()` does it again; each can give a promise. One that throws, that fails or that gives false did not work, and the step stays where it was. After it nothing can come again of what went back before. A call from inside a `back()` or a `forward()` is no new step up to its first await. After that nobody can tell it from a thing that a person did meanwhile, so do not call it there
- **`back(el)`, `forward(el)`**: one step, as the button does it: for an item of a menu or a tool of a toolbar. Gives true, false, or a promise of it
- **`clear(el)`**: another piece of work is there: no step is left
- **`stepsOf(el)`**: {back, forward}: the words of the steps, the next one first

```js
import { did, clear, stepsOf, back, forward } from './lib/undo.js';
```

### Rules

#### The library never

- knows what a step does, or keeps it after the page is loaded anew
- takes the last step of edit-list, several-notes or text-editor: that is theirs
- takes a key from a field where a person types
- starts a step while another one waits

#### The library writes

- `role="group"` on the component, `role="status"` on said and `aria-keyshortcuts` on the buttons, when they are not in the markup
- `aria-disabled`, `aria-busy` and title on the buttons: the title is the step that is next
- the text of said

#### When your app draws the state (data-controlled)

the app holds the steps itself, as an editor does that has its own: the component sends `partchange` with {way} for a press and for a key, and writes nothing. The app writes `aria-disabled`, `aria-busy` and the text of said

#### A theme draws

- each button with an arrow and its word
- a button that has no step now, in more than colour
- that a button is busy
- what is said, at 4.5:1
- a focus mark with 3:1, whole, also on a button that is off
- a hit area of 44 by 44 px or more; 24 or more when dense

### Status

- **State**: (In progress)
- **Since**: [`60b3e4c8`](https://github.com/apcanario/toolkit/commit/60b3e4c8), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

docs/plans/ar-23/README.md, the line "Undo", and WCAG 2.2, 4.1.3: what changes with no move of the focus is said. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
