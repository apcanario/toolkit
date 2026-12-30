[Layout and overlays](../components.md#layout-and-overlays)

# Dialog

(In progress)

A box in the middle that stops the page until a person answers or closes it.

It works, but not each theme draws it yet.

## The component

### A customer, and the question before it is deleted

**Good.** Two boxes over each other: the way back closes the question alone, and the focus is at the button that asked it.

dialog.customer.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/dialog.css">

<button type="button" data-part="button" data-el="opener" data-opens="customer">Mill Bakery</button>
<dialog data-part="dialog" data-el="dialog" id="customer">
<div data-el="head"><h2 data-el="heading">Mill Bakery</h2><button type="button" data-el="close" aria-label="Close">✕</button></div>
<div data-el="body">
<p data-el="text">A customer since 2019. 41 invoices, 2 not paid.</p>
<label for="note">Note</label> <input id="note" type="text" value="Ring before you come" autocomplete="off">
</div>
<div data-el="foot"><button type="button" data-part="button" data-el="opener" data-opens="sure">Delete</button><button type="button" data-part="button" data-el="act">Save</button></div>
</dialog>
<dialog data-part="dialog" data-el="dialog" id="sure" role="alertdialog" data-wide="small">
<div data-el="head"><h2 data-el="heading">Delete Mill Bakery?</h2></div>
<div data-el="body"><p data-el="text">Its 41 invoices go away too, and nobody can bring them back.</p></div>
<div data-el="foot"><button type="button" data-part="button" data-el="close">Keep it</button><button type="button" data-part="button" data-el="act">Delete it</button></div>
</dialog>
<p id="said" role="status"></p>

<script type="module">
import './lib/button.js';
import './lib/dialog.js';
import { mount } from './lib/core.js';

const customer = document.querySelector('#customer'), sure = document.querySelector('#sure'), said = document.querySelector('#said'), row = document.querySelector('[data-opens="customer"]');
customer.querySelector('[data-el="act"]').addEventListener('click', () => { said.textContent = 'The note is kept.'; customer.close(); });
// the customer is gone, so both boxes close: the one on top first
sure.querySelector('[data-el="act"]').addEventListener('click', () => { sure.close(); customer.close(); row.textContent = 'No customer'; row.disabled = true; said.textContent = 'Mill Bakery is deleted.'; });
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Dialog from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py dialog button --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
- [`dialog.js`](../try/lib/dialog.js)
- [`markup.js`](../try/lib/markup.js)
- [`sheet.js`](../try/lib/sheet.js)
- [`lib.css`](../try/lib/lib.css)
- [`dialog.css`](../try/lib/dialog.css)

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

- A person starts something new with a few fields, and then goes on where they were (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Dialog in the middle": Window in the middle that stops the rest of the app until a person answers or closes it)
- Something goes away for good, and a person must say yes before (A pattern of [WAI-ARIA: alertdialog](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/))
- One box leads to a short question over it, and then back (Seen in [plan.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/plan.md), slice 5: two over each other, Escape closes the one on top, and the focus goes back twice)

### Not when

- The page must stay in use: a person looks from the list to the details and back
  
  **Then: [Side panel](../parts/side-panel.md)**. This box covers the page, and nothing under it can be pressed.
- It is an app for a phone first
  
  **Then: [Sheet](../parts/sheet.md)**. It comes from below, where the thumb is; this one stands in the middle of a wide window.
- It only says that something is done
  
  **Then: [Toast](../parts/toast.md)**. A person who has to close each message stops to read them.
- The thing that goes away can come back
  
  **Then: [Toast](../parts/toast.md)**. Do it, and give a button that takes it back: no question before each press.
- It has some groups of fields, or more than about seven
  
  **Then: [Form](../parts/form.md)**. A page of its own has an address and room, and no key closes it by accident.
- A few settings hang on one button
  
  **Then: [Popover](../parts/popover.md)**. A click beside it closes it, and the page does not wait.
- There would be a third box over the second one
  
  **Then: The native `<a>`**. Nobody knows any more where the way back leads: make it a page.

**Other components send you here when**

- The buttons end a dialog (Rather than [Button group](button-group.md): it has its own foot for them, and closes with them)
- It is the head of a box over the page or beside it (Rather than [Page head](page-head.md): a dialog and a side panel have a name and buttons of their own; a page has one head)
- It is an app for a wide window, and the box asks or takes a few fields (Rather than [Sheet](sheet.md): it stands in the middle, its buttons stay in view, and a click beside it never loses what was typed)
- A person must answer before anything goes on (Rather than [Side panel](side-panel.md): nobody has to look at a panel: the page beside it goes on)
- Much is lost, or a person must read what goes away (Rather than [Small question](small-question.md): the page waits, and a click beside it is no answer)
- Many ticked things go at once (Rather than [Small question](small-question.md): it has room to say which ones, and that costs a slip of the hand more)
- The person cannot go on at all until they decide (Rather than [App message](app-message.md): beside a strip the work goes on)
- The person must decide before anything goes on (Rather than [Message to close](message-to-close.md): a message can be passed by)
- Nothing goes on before the person answers (Rather than [Several notes](several-notes.md): nobody has to look at a note)

## How to use it

### Your app gives

- A native dialog with an id, a heading, and one button or more that closes it
- What opens it: a button with `data-opens`. Your own code calls `show()`
- What the act does: hear its click, do it, and then call `close()` of the dialog. While it waits the act is busy
- The role alertdialog when it is a question that costs something
- Where the focus goes when what opened it is gone, as a row that was deleted
- A no in `partchange` when what was typed would be lost

**The markup alone, with no script**

dialog.html:

```html
<button type="button" data-part="button" data-el="opener" data-opens="new-customer">New customer</button>
<dialog data-part="dialog" data-el="dialog" id="new-customer">
<div data-el="head"><h2 data-el="heading">New customer</h2><button type="button" data-el="close" aria-label="Close"></button></div>
<div data-el="body">
<p data-el="text">The number of the customer comes by itself.</p>
<div data-part="field" data-el="field"><label data-el="label" for="customer-name">Name</label><input data-el="input" id="customer-name" type="text" autocomplete="off"></div>
</div>
<div data-el="foot"><button type="button" data-part="button" data-el="close">Cancel</button><button type="button" data-part="button" data-kind="main" data-el="act">Save</button></div>
</dialog>
<button type="button" data-part="button" data-el="opener" data-opens="delete-customer">Delete</button>
<dialog data-part="dialog" data-el="dialog" id="delete-customer" role="alertdialog" data-wide="small">
<div data-el="head"><h2 data-el="heading">Delete Mill Bakery?</h2></div>
<div data-el="body"><p data-el="text">Its 41 invoices go away too, and nobody can bring them back.</p></div>
<div data-el="foot"><button type="button" data-part="button" data-el="close">Keep it</button><button type="button" data-part="button" data-kind="danger" data-el="act">Delete it</button></div>
</dialog>
```

## Get the most out of it

### Words

- The heading says the task, or asks with the thing in it: "Take Mill Bakery away?"
- The buttons are verbs that need no heading: "Keep it" and "Take it away", and not "No" and "Yes"
- The text says what goes with it, and if it can come back

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- An app that changes what is in it from step to step brings the focus to the new heading itself
- The browser puts the body back at its top each time it opens
- A second try to leave right after a refused one closes it in Chrome: the browser does not let an app hold a person
- In a shadow root the page behind can still scroll: write the rule of `dialog.css` for the page yourself
- With no script it does not open
- No person has tested it with a screen reader

### A question that says yes and no

**Not so.** Who does not read the text cannot know what "Yes" does, and the focus stands on it: one press, and the customer is gone.

dialog.bad-yes.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/dialog.css">

<button type="button" data-part="button" data-el="opener" data-opens="sure">Mill Bakery</button>
<dialog data-part="dialog" data-el="dialog" id="sure">
<div data-el="head"><h2 data-el="heading">Are you sure?</h2></div>
<div data-el="body"><p data-el="text">This cannot be undone.</p></div>
<div data-el="foot"><button type="button" data-part="button" data-el="act" autofocus>Yes</button><button type="button" data-part="button" data-el="close">No</button></div>
</dialog>

<script type="module">
import './lib/button.js';
import './lib/dialog.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Small question](../parts/small-question.md), [Sheet](../parts/sheet.md), [Side panel](../parts/side-panel.md), [Danger](../parts/danger.md), [Form](../parts/form.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | the next stop in the dialog, and round its end; Shift and Tab the one before |
| `Escape` | closes the one on top, and no other |
| `Enter, Space` | native, on a button |

- A screen reader hears a dialog with the name of its heading; in a question it hears the text at once too
- Nothing under the one on top can be reached, by key or by a screen reader
- Long words in it can be scrolled with the arrows
- A click beside it never loses what was typed, and never answers a question

## What it is made of

### Elements

- **dialog**: a native dialog with an id; it is the component. `role="alertdialog"` makes it a question that must be answered
- **head**: holds the heading, and best a close button. It stays in view
- **heading**: h2 or h3: it names the dialog
- **body**: what it is about: it scrolls when there is no room. A form stands whole in it
- **text**: optional: a p in the body
- **foot**: optional: the buttons. It stays in view. A button here sends a form of the body with `form="<id>"`
- **close**: a native button, 1 or more: the cross in the head (with `aria-label`), and the way out in the foot. Its value becomes returnValue
- **act**: optional: a native button in the foot that does it. The app hears its click and closes the dialog

#### What opens it

any button with `data-opens="<id>"`, also one in another dialog. From your own code: show(dialog, opener) of `dialog.js`

#### Takes

- **`data-wide`**: optional: "small" (400 px), "large" (800), "huge" (1120) or "full" (the whole window). With none 560 px. Never wider or higher than the window
- **autofocus**: optional, on one element in it: the focus goes there first
- **closedby**: optional: "any", or "closerequest": a click beside it does not close it. What the app writes stays

#### Layout

`dialog.css`: in the middle, 16 px free round it (`--dialog-air`), the head and the foot in view and the body scrolls. In a window under 360 px high all of it scrolls

#### Order

- **close, act**: as one reads: the way out first, the act last

#### The rule

the focus goes first to what has autofocus; in a question to the way out in the foot; else to the first field or button of the body that is in view, to a body that scrolls, or to the first button of the foot. When it closes, the focus goes back to the opener; when that is gone, to another opener or into the dialog under it. A click beside it closes it only when it is no question and has no field

### States

- **closed**: `:not([open])`
- **open**: `:modal`
- **opening**: @starting-style
- **closing**: transition-behavior: allow-discrete
- **backdrop**: ::backdrop
- **question**: `[role="alertdialog"]`
- **long**: `body[tabindex="0"]`: it scrolls, and the arrows scroll it
- **busy**: `aria-busy="true"` on the act, as button
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {open: true, item: the opener} before it opens, {open: false} before it closes, by a button, Escape or a click beside it. `preventDefault()` stops it. Chrome closes at a second Escape with no other press between
- **cancel, close**: native. close comes a moment later, and has returnValue

#### Calls

- **show(el, opener)**: opens it, for a person who pressed opener or for your own code
- **`make(words)`**: a dialog from words alone, with this markup, for you to put into the page: title and close, the words of the button that changes nothing. Optional: text; act, the words of the button that does it, and danger when it destroys; question, that must be answered; cross, the name of a close button in the head; wide, as `data-wide`; id; body, elements of your own after the text. Each word goes in as text, never as HTML. The words are read one time: for others write into the element, or make a new one

```js
import { show, make } from './lib/dialog.js';
```

### Rules

#### The library never

- asks if a person is sure
- adds a scrim element
- animates
- locks the scroll in JS (the rule is in `dialog.css`)

#### The library writes

- `aria-labelledby`, and in a question `aria-describedby`
- `aria-haspopup` on the opener
- closedby, when the app wrote none
- tabindex, `role="region"` and `aria-labelledby` on a body that scrolls

#### When your app draws the state (data-controlled)

the app opens and closes the dialog. The library sends `partchange` and keeps the focus inside. It still writes one thing outside it: `aria-haspopup` on the opener

#### A theme draws

- the dialog: a ground that nothing shines through, an edge, and the ::backdrop
- a line, or room, between the head, the body and the foot, so that one sees that the body scrolls
- the cross in the head: the button is empty
- the act of a question in the form of danger of the theme
- one over the other: the one on top is seen as such
- a hit area of 44 by 44 px or more, 24 or more when dense
- a focus mark with 3:1 against the ground, also on the act
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`99e57a7a`](https://github.com/apcanario/toolkit/commit/99e57a7a), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Dialog in the middle" of docs/plans/ar-17/README.md, and the patterns dialog (modal) and alertdialog of WAI-ARIA. No app has it yet. It stands on the component sheet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
