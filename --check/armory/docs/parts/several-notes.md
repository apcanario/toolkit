[Feedback and status](../components.md#feedback-and-status)

# Several notes

(In progress)

Short notes over the page that something is done, one over the other, each with its own way back.

It works, but not each theme draws it yet.

## The component

### Things off a list, one after the other

**Good.** The name stands in each note, so one knows which Undo brings the milk back. The focus goes to the next row, so a person with a keyboard goes on.

several-notes.shopping.html:

```html
<link rel="stylesheet" href="./lib/lib.css"><link rel="stylesheet" href="./lib/several-notes.css">
<style>
/* a theme draws the notes and says where they stand. With no theme these lines do */
[data-el="box"] { inset: auto 16px 16px; border: 1px solid; background: #fff; } [data-el="note"] { padding: 0 0 0 16px; } button { min-width: 44px; min-height: 44px; } #list li { display: flex; align-items: center; gap: 16px; }
</style>
<h1 tabindex="-1">To buy</h1>
<ul id="list" role="list"></ul>
<section data-part="several-notes" data-el="several-notes" id="notes" aria-label="Notes">
<p data-el="told" role="status"></p>
<div data-el="box" popover="manual">
<ol data-el="list" role="list">
<li data-el="note" hidden><span data-el="text"></span><button type="button" data-el="action">Undo</button><button type="button" data-el="close" aria-label="Close">×</button></li>
<li data-el="note" hidden><span data-el="text"></span><button type="button" data-el="action">Undo</button><button type="button" data-el="close" aria-label="Close">×</button></li>
<li data-el="note" hidden><span data-el="text"></span><button type="button" data-el="action">Undo</button><button type="button" data-el="close" aria-label="Close">×</button></li>
</ol>
<button type="button" data-el="rest" aria-expanded="false" hidden><span data-el="more" data-text="{count} more"></span><span data-el="less" hidden>Show fewer</span></button>
</div>
</section>

<script type="module">
import { note } from './lib/several-notes.js';
import { mount } from './lib/core.js';

const list = document.querySelector('#list'), notes = document.querySelector('#notes');
const things = ['Bread', 'Tea', 'Milk', 'Rice', 'Salt'], gone = new Set();
function draw() {
  list.replaceChildren(...things.filter(thing => !gone.has(thing)).map(thing => {
    const row = document.createElement('li'), button = document.createElement('button');
    row.append(thing, button);
    button.type = 'button';
    button.textContent = 'Take off';
    button.setAttribute('aria-label', `Take ${thing} off`);
    button.addEventListener('click', () => {
      const at = [...list.children].indexOf(row);
      gone.add(thing);
      draw();
      // the button went with its row, so the focus goes to the next one, and to the title when none is left
      ((list.children[at] ?? list.lastElementChild)?.querySelector('button') ?? document.querySelector('h1')).focus();
      note(notes, `${thing} is off the list`, { value: thing });
    });
    return row;
  }));
}
// value says which one: each note has its own
notes.addEventListener('partchange', e => {
  if (e.detail.why !== 'action') return;
  const { value } = e.detail;
  gone.delete(value);
  draw();
  // the note goes after this. Then, if nothing has the focus, the thing that came back gets it
  queueMicrotask(() => { if (document.activeElement === document.body) list.querySelector(`[aria-label="Take ${value} off"]`).focus(); });
});
draw();
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Several notes from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py several-notes button --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
- [`plural.js`](../try/lib/plural.js)
- [`said.js`](../try/lib/said.js)
- [`several-notes.js`](../try/lib/several-notes.js)
- [`toast.js`](../try/lib/toast.js)
- [`lib.css`](../try/lib/lib.css)
- [`several-notes.css`](../try/lib/several-notes.css)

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

- A person does the same thing some times in a row, such as taking rows off a list, and may want any of them back (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Notes, more than one": a new one takes the Undo of the old one with it)
- Work goes on by itself, and two ends of it can come close to each other (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Notes, more than one": info, good, warning, with one action, and more than one at a time)

### Not when

- There is never more than one at a time
  
  **Then: [Toast](../parts/toast.md)**. It is less code, and each theme draws it.
- A person picks many things and does one thing to all of them
  
  **Then: [Act on many](../parts/act-on-many.md)**. Then one note with one way back is for all of them, and not twenty notes.
- It went wrong and the person must do something
  
  **Then: [Alert](../parts/alert.md)**. It must stand in the page, beside what went wrong, and stay there.
- Nothing goes on before the person answers
  
  **Then: [Dialog](../parts/dialog.md)**. Nobody has to look at a note.
- One wants to read next week what was done
  
  **Then: [History](../parts/history.md)**. A note that is closed is gone.
- A person makes something in many steps, and goes back over some of them in their order
  
  **Then: [Undo](../parts/undo.md)**. One order for the whole tool, and it goes forward again too. A note brings back its own thing alone.
- A person looked away, and wants to read it again
  
  **Then: [Old notes](../parts/old-notes.md)**. It keeps what the notes said, in a box at a button.

**Other components send you here when**

- A row was just taken off a list, and only that can come back (Rather than [Undo](undo.md): the note says which row it was and has the way back on it. Nobody has to know how many steps ago that was)
- It was done just now, and can be taken back (Rather than [Old notes](old-notes.md): each note there has its Undo; here it can be read, and no more)
- A second one can come while the first is there, and each has a way back (Rather than [Toast](toast.md): there each note keeps its own Undo)

## How to use it

### Your app gives

- The section in the page from the start, with one or more empty notes in it
- The words of each note, and a value that says which thing it is about
- What the way back does: the app hears the value again and puts the thing back
- The place of the focus when the row that had it goes away: at the next row
- A no when the way back takes time or fails: then the note stays until the app takes it away
- One line where a person reads about keys, that F8 goes to the notes

**The markup alone, with no script**

several-notes.html:

```html
<button type="button" data-part="button" data-el="opener" data-notes="news" data-text="Milk is off the list" data-value="milk">Take milk off</button>
<section data-part="several-notes" data-el="several-notes" id="news" aria-label="Notes">
<p data-el="told" role="status"></p>
<div data-el="box" popover="manual">
<ol data-el="list" role="list">
<li data-el="note" hidden><span data-el="text"></span><button type="button" data-el="action">Undo</button><button type="button" data-el="close" aria-label="Close"></button></li>
<li data-el="note" hidden><span data-el="text"></span><button type="button" data-el="action">Undo</button><button type="button" data-el="close" aria-label="Close"></button></li>
<li data-el="note" hidden><span data-el="text"></span><button type="button" data-el="action">Undo</button><button type="button" data-el="close" aria-label="Close"></button></li>
</ol>
<button type="button" data-el="rest" aria-expanded="false" hidden><span data-el="more" data-text="{count} more"></span><span data-el="less" hidden>Show fewer</span></button>
</div>
</section>
```

## Get the most out of it

### Words

- The name of the thing first, and what became of it: "Milk is off the list". With only "Deleted" three notes are the same
- The way back is one verb: "Undo"
- The button for the rest has a number: "2 more"

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- One section for a page
- In another page of the app the notes are gone, when that page is loaded anew: the app keeps the way back itself, if it must last
- While a dialog is open nobody can press a note that stands outside it. A note with a way back waits for the end of the dialog
- The notes lie over the foot of the page: a page that ends there needs room under its last row
- With no script none comes
- No person has tested it with a screen reader

### An error in a note that goes

**Not so.** After six seconds nothing on the page says that the invoice is still here.

several-notes.bad-errors.html:

```html
<link rel="stylesheet" href="./lib/lib.css"><link rel="stylesheet" href="./lib/several-notes.css">
<style>
/* a theme draws the notes and says where they stand. With no theme these lines do */
[data-el="box"] { inset: auto 16px 16px; border: 1px solid; background: #fff; } [data-el="note"] { padding: 0 0 0 16px; } button { min-width: 44px; min-height: 44px; } #list li { display: flex; align-items: center; gap: 16px; }
</style>
<button type="button" data-part="button" data-el="opener" data-notes="notes" data-plain data-text="The invoice was not sent">Send the invoice</button>
<section data-part="several-notes" data-el="several-notes" id="notes" aria-label="Notes">
<p data-el="told" role="status"></p>
<div data-el="box" popover="manual">
<ol data-el="list" role="list">
<li data-el="note" hidden><span data-el="text"></span><button type="button" data-el="action">Undo</button><button type="button" data-el="close" aria-label="Close">×</button></li>
<li data-el="note" hidden><span data-el="text"></span><button type="button" data-el="action">Undo</button><button type="button" data-el="close" aria-label="Close">×</button></li>
<li data-el="note" hidden><span data-el="text"></span><button type="button" data-el="action">Undo</button><button type="button" data-el="close" aria-label="Close">×</button></li>
</ol>
<button type="button" data-el="rest" aria-expanded="false" hidden><span data-el="more" data-text="{count} more"></span><span data-el="less" hidden>Show fewer</span></button>
</div>
</section>

<script type="module">
import './lib/button.js';
import './lib/several-notes.js';
import { mount } from './lib/core.js';
mount(document);
</script>
```

### Beside it

[Toast](../parts/toast.md), [Act on many](../parts/act-on-many.md), [History](../parts/history.md), [Old notes](../parts/old-notes.md), [Alert](../parts/alert.md), [Undo](../parts/undo.md)

## Keys and access

| Key | What it does |
|---|---|
| `F8` | goes to the newest note, and from the notes back to where one was |
| `Tab` | from button to button; the notes stand in the page where their section stands |
| `Enter, Space` | on a button: takes it back, or closes the note. Then the focus is on the same button of the next note, and after the last one where it was before |
| `Escape` | in the notes: back to where one was. It closes nothing |

- A screen reader hears the words of each new note and stays where it is. Some that come at once are said together
- A note with a way back has no time that runs out
- F8 goes to the newest note and back again, so one does not have to go through the page
- Each Undo is read with the words of its note
- With less motion a note is there at once

## What it is made of

### Elements

- **several-notes**: a section with an id and a name (`aria-label`), always in the page, one per page; it is the component. Put it soon after what opens it
- **told**: an empty p, the first in it, outside the box: the library writes the words of a new note in it, for the ear alone
- **box**: `popover="manual"`, one; it holds the list and the button for the rest
- **list**: an ol with `role="list"`, in it the notes
- **note**: an li with hidden, empty. One or more: the library keeps the last empty one and copies it for the next note, so none has an id in it that the app needs. A closed one goes out of the page and is not used again
- **text**: in the note: a span. The library writes the words in it
- **action**: in the note: a native button, the way back: "Undo". The library hides it in a note that has none
- **close**: in the note: a native button with `aria-label`
- **rest**: in the box, after the list: a native button with hidden. It opens the notes that are folded, and folds them again
- **more**: in rest: a span with `data-text="{count} more"`, and `data-one` or `data-few` where the language has other words for it
- **less**: in rest: a span with its words when all are open; hidden in the markup

#### Takes

- **`data-time`**: on the component: ms until a note with no way back goes. 6000; 0: it stays
- **`data-most`**: on the component: how many stand there before the older ones fold. 3
- **`data-key`**: on the component: the key that goes to the notes and back. F8; "": none. One with a letter is of the text while a person writes in a field

#### What opens it

any element with `data-notes="<id>"` and `data-text="<words>"`, and `data-value` to know it again; with `data-plain` there is no way back. Or note(part, words, {value, action, opener}) in code

#### Layout

`several-notes.css`: with all of them open the list scrolls, and the box stays under the top of the window and over `--foot`

#### Order

- **action, close**: left to right: the close button is the last one

#### The rule

a new note takes the place of none. One with a way back stays until a person uses it or closes it, and folds under the rest when more come. One with none goes after its time. A new one stands on top, so those that stand there do not move. While the pointer, a finger or the focus is at the notes no time runs and none folds. The second half of a double click does nothing: it would hit the note that came into the place of the first one. Enter that is held presses one time, and nothing of the page after it

### States

- **closed**: `box:not(:popover-open)`
- **open**: `box:popover-open`
- **opening**: @starting-style
- **closing**: transition-behavior: allow-discrete
- **newest**: note:first-child
- **with no way back**: `action[hidden]`
- **folded**: `[data-folded]` on the note, and rest is there
- **all open**: `[data-open]` on the component, with `aria-expanded="true"` on rest
- **rest**: as it is
- **hover**: the buttons `:hover`
- **focus**: the buttons `:focus-visible`
- **pressed**: the buttons `:active`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {open: true, text, value}, then {open: false, why: 'action' | 'close' | 'time', value, note}, before the change; {all} before the rest opens or folds. `preventDefault()` keeps it as it is: a way back that takes time keeps its note, and `away(note)` takes it when it worked

#### Calls

- **note(part, words, {value, action, opener})**: a new note; gives back its li, or null when the app said no or the section is out of the page. action: false with no way back
- **`away(note)`**: takes one away in code, when its words are not true any more. The app is not asked. On one that is closed already it does nothing

```js
import { note, away } from './lib/several-notes.js';
```

### Rules

#### The library never

- takes a way back from a person
- takes the focus when a note comes
- says a button aloud with the words
- closes all of them at one press

#### The library writes

- the words of text, told and more
- hidden on the notes, on action and on rest
- `data-folded` on the notes, `data-open` on the component
- `aria-describedby` on action and close, `aria-expanded` and `aria-controls` on rest, `aria-keyshortcuts` on the component, role status on told
- an id on text and list when they have none
- a copy of the last empty note, the order of the notes, and the place of the list when it scrolls
- pointer-events on the box, while a finger is down beside it

#### When your app draws the state (data-controlled)

the app draws the notes, opens and closes the box, writes told and has the time. The library sends `partchange` for the openers and the buttons

#### A theme draws

- the box over the page, clear of `--foot` (what the page keeps free at its foot), at the lower edge: a new note then pushes none
- the newest told from the others with no colour
- the end of one note and the begin of the next
- a hit area of 44 px for action, close and rest, 24 or more when dense
- a focus mark with 3:1 against the ground
- text at 4.5:1
- no motion with prefers-reduced-motion

### Status

- **State**: (In progress)
- **Since**: [`814d5be0`](https://github.com/apcanario/toolkit/commit/814d5be0), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Notes, more than one" of docs/plans/ar-17/README.md: the newest on top is of Atlassian, that one with an action does not go by itself is of React Spectrum, the time that a person needs is WCAG 2.2, 2.2.1. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
