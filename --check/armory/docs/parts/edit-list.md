[Lists and data](../components.md#lists-and-data)

# Edit list

(Needs an update)

A short list that a person keeps: each row is renamed in its place, moved, removed, and a new one is added at the end.

It works, and it has a known fault or a planned change: the first of its [limits](#limits) says it.

## The component

### Three habits

**Good.** One kind of thing, one name each, the order is the order of the day.

edit-list.habits.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<style>
[data-el="up"]::before { content: "↑" } [data-el="down"]::before { content: "↓" } [data-el="remove"]::before { content: "×" }
[aria-disabled="true"] { opacity: .4 }
</style>

<div data-part="edit-list" data-el="edit-list" role="group" aria-label="Habits">
<div data-el="row" data-value="a"><input data-el="name" type="text" aria-label="Habit 1" value="Stretch"><button type="button" data-el="up" aria-label="Move Stretch up"></button><button type="button" data-el="down" aria-label="Move Stretch down"></button><button type="button" data-el="remove" aria-label="Remove Stretch"></button></div>
<div data-el="row" data-value="b"><input data-el="name" type="text" aria-label="Habit 2" value="Write"><button type="button" data-el="up" aria-label="Move Write up"></button><button type="button" data-el="down" aria-label="Move Write down"></button><button type="button" data-el="remove" aria-label="Remove Write"></button></div>
<div data-el="row" data-value="c"><input data-el="name" type="text" aria-label="Habit 3" value="Long run"><button type="button" data-el="up" aria-label="Move Long run up"></button><button type="button" data-el="down" aria-label="Move Long run down"></button><button type="button" data-el="remove" aria-label="Remove Long run"></button></div>
<div data-el="new"><input data-el="field" type="text" aria-label="Add a habit"><button type="button" data-el="add">Add</button></div>
</div>
<p role="status"></p>

<script type="module">
import { undo } from './lib/edit-list.js';
import { mount } from './lib/core.js';

const list = document.querySelector('[data-part="edit-list"]'), said = document.querySelector('[role="status"]');
let ids = 0;
list.addEventListener('partchange', e => {
  const { what, text } = e.detail;
  // the app makes the row that was added. Its write is a promise: e.detail.until = save(...)
  if (what === 'add') {
    const row = list.querySelector('[data-el="row"]').cloneNode(true), name = row.querySelector('[data-el="name"]');
    row.dataset.value = `new-${++ids}`; name.value = text; name.setAttribute('aria-label', text);
    for (const [el, does] of [['up', 'up'], ['down', 'down'], ['remove', '']]) row.querySelector(`[data-el="${el}"]`).setAttribute('aria-label', does ? `Move ${text} ${does}` : `Remove ${text}`);
    list.querySelector('[data-el="new"]').before(row);
  }
  if (what === 'remove') { const back = document.createElement('button'); back.textContent = 'Undo'; back.onclick = () => { undo(list); said.replaceChildren(); }; said.replaceChildren('Removed ', back); }
});
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Edit list from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py edit-list --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`edit-list.js`](../try/lib/edit-list.js)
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

- A person sets up names that the app shows somewhere else, some to about twenty (Seen in [ram www/js/app.js](https://github.com/apcanario/ram/blob/95a79eb/www/js/app.js): `labelList()`, for the daily habits and for the fixed items of a category)
- The order of the rows matters (Seen in [2026-12-23-components.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/2026-12-23-components.md), section 1, "list to edit": ram and grv have one)

### Not when

- A person does the rows and does not change them
  
  **Then: [Tick row](../parts/tick-row.md)**. A tick is one tap; a row of fields and buttons is in its way.
- The list is long and only the newest rows matter
  
  **Then: [Grouped list](../parts/grouped-list.md)**. This component shows all rows, each with its buttons.
- Each row has more than one value
  
  **Then: The native `<table>`**. A row has one name; more columns want a head that names them.
- The rows are there to be read
  
  **Then: [Row](../parts/row.md)**. A field says that the words can change.
- Only the order changes, and by more than a place or two
  
  **Then: [Move by hand](../parts/move-by-hand.md)**. A handle to drag, and one key to the top.

**Other components send you here when**

- It is a list of names, and each can be moved and taken out too (Rather than [Edit in place](edit-in-place.md): it has the rows, their order, and the way back for a row that went)
- There are some names in a list, and each can be written, moved and taken out (Rather than [Field](field.md): one field knows no row, no order and no way back for a row that went)
- A few names in a list are written, moved and taken out (Rather than [Form](form.md): it knows rows and their order; a form has fields that are known before)
- A person writes names that nobody knows yet (Rather than [Multiselect](multiselect.md): words that are no answer are an error here)
- A person writes words that nobody knows yet (Rather than [Tag field](tag-field.md): words that are no answer are an error here)
- A person puts things of the app in an order (Rather than [Upload](upload.md): this place takes files of the device, and its rows do not move)
- A person renames the rows too, takes some away and adds new ones (Rather than [Move by hand](move-by-hand.md): it has a field in each row, and two buttons are enough for a list that seldom changes its order)
- A person drags the lines into another order (Rather than [Row](row.md): no component moves a line with a drag. That one has two buttons in the line, up and down, for a finger and for a keyboard)
- A person changes the names, the order or the number of the lines (Rather than [Row](row.md): a row is read, and nothing in it can be written)
- A person writes names, changes them and moves them (Rather than [Tag](tag.md): there the words can be changed, and each row has its place)
- A person changes the words or the order of the rows (Rather than [Tick row](tick-row.md): a tick is the only thing that a tap can do here)

## How to use it

### Your app gives

- The rows, each with an id in `data-value`
- A name for each field and button that says which row it is of
- The row that was added: the library asks for it with `partchange` and does not make it
- The write, as a promise in `e.detail.until`
- A message with a way back after a remove, which calls `undo()`

**The markup alone, with no script**

edit-list.html:

```html
<div data-part="edit-list" data-el="edit-list" role="group" aria-label="Habits">
<div data-el="row" data-value="a"><input data-el="name" type="text" aria-label="Habit 1" value="Stretch"><button type="button" data-el="up" aria-label="Move Stretch up"></button><button type="button" data-el="down" aria-label="Move Stretch down"></button><button type="button" data-el="remove" aria-label="Remove Stretch"></button></div>
<div data-el="row" data-value="b"><input data-el="name" type="text" aria-label="Habit 2" value="Write"><button type="button" data-el="up" aria-label="Move Write up"></button><button type="button" data-el="down" aria-label="Move Write down"></button><button type="button" data-el="remove" aria-label="Remove Write"></button></div>
<div data-el="row" data-value="c"><input data-el="name" type="text" aria-label="Habit 3" value="Long run"><button type="button" data-el="up" aria-label="Move Long run up"></button><button type="button" data-el="down" aria-label="Move Long run down"></button><button type="button" data-el="remove" aria-label="Remove Long run"></button></div>
<div data-el="new"><input data-el="field" type="text" aria-label="Add a habit"><button type="button" data-el="add">Add</button></div>
</div>
```

## Get the most out of it

### Words

- A name is one to three words
- The button says what it does and to which row: "Move Stretch up", not "Up"

### Limits

- No drag
- The names of the fields and buttons are the app's: after a move or a rename it writes them again
- Only the last removed row can come back with `undo()`

### Prices with no names

**Not so.** A row says what it costs and not what it is: two values want a table.

edit-list.bad-prices.html:

```html
<div data-part="edit-list" data-el="edit-list" role="group" aria-label="Prices">
<div data-el="row" data-value="1200"><input data-el="name" type="text" aria-label="Price of the first" value="1200"><button type="button" data-el="remove" aria-label="Remove the first"></button></div>
<div data-el="row" data-value="900"><input data-el="name" type="text" aria-label="Price of the second" value="900"><button type="button" data-el="remove" aria-label="Remove the second"></button></div>
</div>

<script type="module">
import './lib/edit-list.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Edit in place](../parts/edit-in-place.md), [Field](../parts/field.md), [Row](../parts/row.md), [Tick row](../parts/tick-row.md), [Move by hand](../parts/move-by-hand.md), [Undo](../parts/undo.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter` | in a name: sends it, and the focus stays. In the field of a new row: adds it, and the field is empty for the next one |
| `Tab` | each field and button is a stop: native |

- The focus stays on the button or the field that was used, also when its row moves
- After a remove the focus is in the next row, so the next one can go too
- The ends are off and keep the focus
- The app says in a live region that a row went, with the way back

## What it is made of

### Elements

- **edit-list**: any element, named by `aria-label`; it is the component
- **row**: any element, 0 or more, with `data-value`: its id for the app. The rows are neighbours in one parent
- **name**: a native text field in the row, with a name of its own
- **up**: optional: a button
- **down**: optional: a button
- **remove**: optional: a button
- **new**: optional: holds field and add
- **field**: optional: a native text field for the words of a new row
- **add**: optional: a button

### States

- **rest**: as it is
- **first**: `up[aria-disabled="true"]`
- **last**: `down[aria-disabled="true"]`
- **focus**: `:focus-visible` on a field or a button
- **pressed**: `:active`
- **disabled**: `:disabled`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: { what, value, item (the row), until } before the change; `preventDefault()` keeps it as it is. what: rename ({ text, was }), move ({ from, to }), remove ({ from, by: "tap" or "empty" }), add ({ text }, with no row). The listener sets `e.detail.until` to the promise of its write: when that fails, or gives false, the row goes back to its place. Words that were typed stay in their field, and are sent again with the next change of it or with `commit()`

#### Calls

- **`read(part)`**: [{ value, text }] in the order of the page, for an app that writes the whole list. In a listener: after the change, so from a microtask on
- **`undo(part)`**: the row that was removed last is there again, in its place, with the focus on its name. Gives back the row or null
- **`commit(part)`**: sends the names that are changed and not left yet, when the app is put away
- **`unsent(part)`**: the fields of the names whose words the app does not have: changed and not left yet, or refused. An app that draws the list again leaves them alone, and does not close over them
- **wrote(row, text)**: the app wrote a name itself

```js
import { read, unsent, undo, commit, wrote } from './lib/edit-list.js';
```

### Rules

#### The library never

- makes a row: the app draws the one that was added, after `add`
- keeps the list
- asks before it removes
- shows the way back: the app has its own message, and calls `undo()`
- moves a row with a drag
- takes a press for another control than the one on which it began, also when the app draws the list again under the finger

#### The library writes

- `aria-disabled` on up of the first row and down of the last: they keep the focus
- the order of the rows, and takes a removed one out
- the value of the field of a new row: empty, when the app has the words

#### When your app draws the state (data-controlled)

the app draws the rows and `aria-disabled`; the library sends `partchange`, and empties the field of a new row

#### A theme draws

- the row at rest
- a button at its end, which keeps the focus
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (Needs an update)
- **Since**: [`014954e`](https://github.com/apcanario/toolkit/commit/014954e), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/ram at 95a79eb: `www/js/app.js`:963 (labelList: rename in place, up, down, remove with an undo, add with Enter). Of the library: the rows stay, the focus stays with the hand, a refused write goes back

## Themes

- **Drawn in**: minimal, esc, ram, wado, rdr, academy, rstr, rlx, grv, portfolio, rcl, fantasy, scifi, eightbit, tube

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
