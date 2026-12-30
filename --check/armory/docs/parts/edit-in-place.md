[Inputs and selection](../components.md#inputs-and-selection)

# Edit in place

(In progress)

A value that stands in the page as words: a press makes a field of it, and one key gives the old value back.

It works, but not each theme draws it yet.

## The component

### A phone number that is written to a server

**Good.** The field stays open until the write is done, and a number that is too short says why.

edit-in-place.phone.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/edit-in-place.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-part="edit-in-place"] { max-width: 320px; }
[data-el="show"], [data-el="save"], [data-el="cancel"] { min-width: 44px; min-height: 44px; border: 0; background: none; color: inherit; font: inherit; }
[data-el="show"] { padding: 0; border-bottom: 1px solid; }
[data-el="sign"] { margin-inline-start: auto; }
[data-el="input"] { min-height: 44px; box-sizing: border-box; }
</style>

<main>
<div data-part="edit-in-place" data-el="edit-in-place">
<div data-part="field" data-el="field">
<label data-el="label" for="phone">Phone</label>
<button type="button" data-el="show"><span data-el="words">+351 210 000 000</span><span data-el="sign" role="img" aria-label="Change">✎</span></button>
<div data-el="edit" hidden>
<input data-el="input" id="phone" type="tel" value="+351 210 000 000" minlength="9" required autocomplete="off">
<button type="button" data-el="save" aria-label="Save">✓</button>
<button type="button" data-el="cancel" aria-label="Cancel">✕</button>
</div>
<p data-el="error" hidden>Write the whole number, with 9 digits or more</p>
<p data-el="said" role="status"><span data-el="start" hidden>Saving</span><span data-el="done" hidden>Saved</span><span data-el="failed" hidden>Not saved. Your words are still here</span></p>
</div>
</div>
</main>

<script type="module">
import './lib/field.js';
import './lib/edit-in-place.js';
import { mount } from './lib/core.js';

mount(document);
// a server that is made up: it needs a second
const write = value => new Promise(done => setTimeout(done, 1000, value));
document.addEventListener('partchange', e => { if ('was' in e.detail) e.detail.until = write(e.detail.value); });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Edit in place from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Field comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py edit-in-place field --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`edit-in-place.js`](../try/lib/edit-in-place.js)
- [`entry.js`](../try/lib/entry.js)
- [`field.js`](../try/lib/field.js)
- [`said.js`](../try/lib/said.js)
- [`lib.css`](../try/lib/lib.css)
- [`edit-in-place.css`](../try/lib/edit-in-place.css)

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

- A person reads a record most of the time, and changes one value of it now and then (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Edit in place": click a value, change it)
- Each value is saved alone, and nobody waits for a Save at the end of the page (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Cells that one edits": lets a person change a value in its place)

### Not when

- A person fills in all of it, one after the other
  
  **Then: [Form](../parts/form.md)**. Each value would need one press more, and each would be saved alone.
- The values go out together
  
  **Then: [Field](../parts/field.md)**. A field is open at once, and its value waits for the button of the form.
- It is a list of names, and each can be moved and taken out too
  
  **Then: [Edit list](../parts/edit-list.md)**. It has the rows, their order, and the way back for a row that went.
- It is one of a few named values
  
  **Then: [Select](../parts/select.md)**. One press shows the values and the next one picks: words in between would only cost a press.
- The value is on or off
  
  **Then: [Switch](../parts/switch.md)**. One press does it, and there is nothing to type.
- The change cannot be taken back, as a price that all customers see
  
  **Then: [Danger](../parts/danger.md)**. Here to leave the field is to save it.

**Other components send you here when**

- The value is read most of the time, and changed now and then (Rather than [Field](field.md): it stands there as words, and a press makes this part of it)
- One value on a page changes now and then (Rather than [Cells to edit](cells-to-edit.md): it has its label over it, and a button to save)
- One person writes one note about a record, and changes it later (Rather than [Comments](comments.md): one text needs no names and no thread)

## How to use it

### Your app gives

- The value two times: in the words and in the input
- A word for the sign: "Change"
- A listener of `partchange` that writes the value, and sets `e.detail.until` to the promise of it
- An error for a wrong value, and with `setCustomValidity()` one for a value that the server does not take
- `sync(part)` after it writes the value in code
- To get the most out of it: put the values where one reads them, with no second page to change them

**The markup alone, with no script**

edit-in-place.html:

```html
<div data-part="edit-in-place" data-el="edit-in-place">
<div data-part="field" data-el="field">
<label data-el="label" for="company">Company</label>
<button type="button" data-el="show"><span data-el="words">North Mill</span><span data-el="none" hidden>No company yet</span><span data-el="sign" role="img" aria-label="Change"></span></button>
<div data-el="edit" hidden>
<input data-el="input" id="company" type="text" value="North Mill" required maxlength="60" autocomplete="off">
<button type="button" data-el="save" aria-label="Save"></button>
<button type="button" data-el="cancel" aria-label="Cancel"></button>
</div>
<p data-el="hint">As it stands on the bill</p>
<p data-el="error" hidden>Write the name of the company</p>
<p data-el="said" role="status"><span data-el="start" hidden>Saving</span><span data-el="done" hidden>Saved</span><span data-el="failed" hidden>Not saved. Your words are still here</span></p>
</div>
</div>
<div data-part="edit-in-place" data-el="edit-in-place">
<div data-part="field" data-el="field">
<label data-el="label" for="contact">Contact</label>
<button type="button" data-el="show" hidden><span data-el="words">Front desk</span><span data-el="sign" role="img" aria-label="Change"></span></button>
<div data-el="edit">
<input data-el="input" id="contact" type="text" value="Front desk" autocomplete="off">
<button type="button" data-el="save" aria-label="Save"></button>
<button type="button" data-el="cancel" aria-label="Cancel"></button>
</div>
<p data-el="error" hidden>Write a name</p>
</div>
</div>
```

## Get the most out of it

### Words

- The label is that of a field: "Company"
- With no value it says so, and not only a line: "No address yet"
- The lines are short: "Saving", "Saved". The bad end says that nothing is lost: "Not saved. Your words are still here"

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- To leave the field is to save it. A person who does not know that finds it out one time: the lines say it
- For words, numbers and a textarea. A date or a select in it was not tried
- Not for a form that is sent: a wrong value that is closed cannot get the focus
- A write that never ends leaves the field read only: the app needs a time after which it fails
- In a cell of a table it was not tried
- A textarea opens as high as its words only where the browser knows field-sizing; else it has its rows
- Before the script runs the words are a button that does nothing
- No person has tested it with a screen reader

### A value with no sign

**Not so.** It looks as any other words: nobody finds out that one can press it, and a screen reader says a button with no word for what it does.

edit-in-place.bad-hidden.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/edit-in-place.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-part="edit-in-place"] { max-width: 320px; }
[data-el="show"], [data-el="save"], [data-el="cancel"] { min-width: 44px; min-height: 44px; border: 0; background: none; color: inherit; font: inherit; }
[data-el="show"] { padding: 0; }
[data-el="input"] { min-height: 44px; box-sizing: border-box; }
</style>

<main>
<div data-part="edit-in-place" data-el="edit-in-place">
<div data-part="field" data-el="field">
<label data-el="label" for="phone">Phone</label>
<button type="button" data-el="show"><span data-el="words">+351 210 000 000</span></button>
<div data-el="edit" hidden>
<input data-el="input" id="phone" type="tel" value="+351 210 000 000" minlength="9" required autocomplete="off">
<button type="button" data-el="save" aria-label="Save">✓</button>
<button type="button" data-el="cancel" aria-label="Cancel">✕</button>
</div>
<p data-el="error" hidden>Write the whole number, with 9 digits or more</p>
<p data-el="said" role="status"><span data-el="start" hidden>Saving</span><span data-el="done" hidden>Saved</span><span data-el="failed" hidden>Not saved. Your words are still here</span></p>
</div>
</div>
</main>

<script type="module">
import './lib/field.js';
import './lib/edit-in-place.js';
import { mount } from './lib/core.js';

mount(document);
// a server that is made up: it needs a second
const write = value => new Promise(done => setTimeout(done, 1000, value));
document.addEventListener('partchange', e => { if ('was' in e.detail) e.detail.until = write(e.detail.value); });
</script>
```

### Beside it

[Comments](../parts/comments.md), [Cells to edit](../parts/cells-to-edit.md), [Field](../parts/field.md), [Edit list](../parts/edit-list.md), [Form](../parts/form.md), [Waiting](../parts/waiting.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | on the words: the field opens, with its words picked, or with the caret at the end of a textarea. On a button: native |
| `Enter` | in the input: saves. In a textarea it is a new line |
| `Ctrl+Enter, Meta+Enter` | in a textarea: saves |
| `Escape` | anywhere in it while it is open: the old value is back, and the focus is on it. What is round it hears no Escape, so a dialog stays open. While a value is on its way it does nothing |
| `Tab` | native: the input, save, cancel; one step further leaves the field, which saves |

- The words are a native button, read with the label, the value and what a press does
- The focus goes into the field, and back to the words after it: also when the old value comes back
- On its way and saved are said by a live region. The field is read only for that time and not off, so the focus stays
- An error is that of `field`: said as it comes, and tied to the input

## What it is made of

### Elements

- **edit-in-place**: any element round all of it; it is the component
- **field**: in it: the component `field`, with its label, its hint and its error, and with all of its contract
- **label**: the label of the field. A press on it opens the field too
- **show**: in the field: a native button with `type="button"`. It holds the value while nobody edits it. The library gives it its name: the label, the value and the sign
- **words**: in it: the value as one reads it, the same as in the input
- **none**: optional, in it: what stands there while there is no value, "No company yet"
- **sign**: optional, in it: a picture with `role="img"` and `aria-label="Change"`
- **edit**: in the field: round the input and its two buttons, with hidden
- **input**: in it: a native input for words or for a number, or a textarea
- **save**: optional: a native button with `type="button"` and a name
- **cancel**: optional: the same, for the way back
- **said**: optional: what holds the three lines below: a screen reader hears when one of them comes. Only for an app that gives `until`
- **start**: in it: "Saving", with hidden
- **done**: in it: "Saved", with hidden
- **failed**: in it: "Not saved. Your words are still here", with hidden

#### Takes

- **`data-text`**: on the component, optional: the words round the value, as "{value} €"

#### Layout

`edit-in-place.css`: the words, or the field with its buttons at the end of the row

#### Order

- **input, save, cancel**: as one reads

#### The rule

the value of the input is the truth, and the words follow it. Enter, save and leaving the field save; only Escape and cancel throw away. A value that did not change is not sent. A wrong one is not taken: the field stays open with its error, also when one leaves it. When the window loses the focus nothing is saved. An error that the app wrote with `setCustomValidity()` when it said no shows at once, and goes while one types

### States

- **rest**: as it is
- **hover**: `:hover`, of show, the input and the two buttons
- **focus**: `:focus-visible`, of the same
- **pressed**: `:active`, of a button
- **empty**: `none:not([hidden])`
- **editing**: `edit:not([hidden])`, and show has hidden
- **not valid**: `input[aria-invalid="true"]`
- **saving**: `[data-is="work"]` on the component: the input is read only, and the two buttons have `aria-disabled`
- **saved**: `[data-is="done"]`, until it is opened again
- **failed**: `[data-is="failed"]`: it stays open with what was typed, until one types on
- **disabled**: `show:disabled`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {open}, before it opens, and before it closes with the old value. {value, was}, before a new value is taken; `preventDefault()` keeps it open with what was typed. The listener can set `e.detail.until` to the promise of its write: until then it is open and read only, and when that fails, or gives false, it stays open. {valid} comes from the field
- **`sync(part)`**: the app calls it after it writes the value in code

### Rules

#### The library never

- keeps or sends the value: that is the listener's
- throws away what was typed, but for Escape and cancel
- asks before it saves
- writes a word, or a number format

#### The library writes

- hidden on show, edit and none
- the text of words
- `aria-labelledby` on show, when it has no `aria-label`
- the old value in the input, after Escape or cancel
- `data-is` on the component, readonly on the input and `aria-disabled` on the two buttons, for `until`
- role status and `aria-atomic` on said, hidden on its three lines

#### When your app draws the state (data-controlled)

the app opens and closes it: it writes hidden, the words, the name and the value. The library sends `partchange`, and moves the focus after it

#### A theme draws

- the words as something that one can press, also with no mouse over them: a line, a sign or a frame
- the words and the field at the same height and with the same letters, so that nothing jumps
- a mark on save and on cancel
- what `field` asks for
- a place for the three lines, so that nothing moves

### Status

- **State**: (In progress)
- **Since**: [`b9924ba7`](https://github.com/apcanario/toolkit/commit/b9924ba7), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Edit in place" of docs/plans/ar-17/short-list.md, and the line "Cells that one edits" of docs/plans/ar-17/README.md. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
