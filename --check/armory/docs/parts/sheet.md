[Layout and overlays](../components.md#layout-and-overlays)

# Sheet

(Done)

One task or one question over the page, which waits under it until a person is done.

It works, each theme draws it, and no change is planned.

## The component

### One word to change

**Good.** One task and one way out: each close keeps what was typed, so nobody loses a word.

sheet.name.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<button type="button" data-part="button" data-el="opener" data-opens="list">Name the list</button>
<dialog id="list" data-part="sheet" data-el="sheet">
<h2 data-el="heading">Name of the list</h2>
<button type="button" data-part="button" data-el="close">Done</button>
<div data-el="body">
<p data-el="text">It stands over the list, on each phone that has it.</p>
<label data-el="label" for="name">Name</label>
<input data-el="field" id="name" type="text" value="Saturday market" autocomplete="off">
</div>
</dialog>
<p id="said">The list is “Saturday market”.</p>

<script type="module">
import './lib/button.js';
import './lib/sheet.js';
import { mount } from './lib/core.js';

const sheet = document.querySelector('[data-part="sheet"]'), said = document.querySelector('#said');
// Done, a tap beside it and the way back: each of them ends in `close`, so what was typed is kept
sheet.addEventListener('close', () => { said.textContent = `The list is “${document.querySelector('[data-el="field"]').value.trim() || 'No name'}”.`; });
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Sheet from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button and Facets and Cited answer come too: the examples have them. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py sheet button facets cited-answer --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
- [`choice.js`](../try/lib/choice.js)
- [`disclosure.js`](../try/lib/disclosure.js)
- [`instruments/cited-answer.js`](../try/lib/instruments/cited-answer.js)
- [`instruments/facets.js`](../try/lib/instruments/facets.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/make.js`](../try/lib/instruments/make.js)
- [`sheet.js`](../try/lib/sheet.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/cited-answer.css`](../try/lib/instruments/cited-answer.css)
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

- All settings of a one-page app, which a person opens, changes and leaves (Seen in [esc index.html](https://github.com/apcanario/esc/blob/070c8f4/index.html): #sheet, "Settings", with `data-part="sheet"`)
- Some choices that belong together come before one action (Seen in [rstr src/app/App.tsx](https://github.com/apcanario/rstr/blob/652497f/src/app/App.tsx): `data-testid="export-sheet"`, formats, size and file, then Save)
- A person must answer before something large goes away (Seen in [ram www/js/app.js](https://github.com/apcanario/ram/blob/95a79eb/www/js/app.js): `confirmDelete()`, which asks one time before a category goes)
- What one can do with one thing: rename it, copy it, throw it away (Seen in [groovebox src/ui/sheets.tsx](https://github.com/apcanario/groovebox/blob/762b969/src/ui/sheets.tsx): the sheet "Section A" with a field and its buttons)

### Not when

- It only says that something is done
  
  **Then: [Toast](../parts/toast.md)**. A person who has to close each message stops to read them.
- A person needs to see or use the page meanwhile
  
  **Then: [Disclosure](../parts/disclosure.md)**. The sheet covers the page and holds the focus; a disclosure opens beside the rest.
- It has some groups, and a person goes back and forth between them and the page
  
  **Then: [Tabs](../parts/tabs.md)**. A panel that stays in the page needs no opening and closing.
- It is long, or somebody sends its address to another person
  
  **Then: [Link](../parts/link.md)**. A page has an address, and the way back of the browser goes to the place before.
- A small thing goes away, and it can come back
  
  **Then: [Toast](../parts/toast.md)**. Do it, and give a button that takes it back: no question before each tap.
- The controls lie over a picture, and go away while nobody touches them
  
  **Then: [Hidden controls](../parts/hidden-controls.md)**. A sheet lies over the page for one task, and waits until it is closed.
- A person reads page after page, and the list behind it must stay in use
  
  **Then: [Trail reader](../parts/trail-reader.md)**. The reader holds nobody, and knows the way back.
- It is the way through a site with many pages
  
  **Then: [Drawer](../parts/drawer.md)**. A person goes on from it and answers nothing; on a wide screen it is a list in the page.
- A small box beside its button is enough, and the page stays in use
  
  **Then: [Popover](../parts/popover.md)**. A click beside it closes it, and nothing of the page waits.
- It is an app for a wide window, and the box asks or takes a few fields
  
  **Then: [Dialog](../parts/dialog.md)**. It stands in the middle, its buttons stay in view, and a click beside it never loses what was typed.
- A person looks at one row of a list after the other
  
  **Then: [Side panel](../parts/side-panel.md)**. It stands beside the list, and the list stays in use.
- It is a short list of what one can do with one thing, on a screen with a mouse
  
  **Then: [Menu](../parts/menu.md)**. The menu opens at its button and goes away with the choice; on a phone the sheet has more room.

**Other components send you here when**

- The person stands in the middle of other work, and must answer now (Rather than [Danger](danger.md): the page waits then; put this component into the sheet)
- Each choice needs a line that explains it (Rather than [Menu](menu.md): a menu has short words; the sheet has room for them, and waits)
- Two or three fields that a person fills in without leaving the page (Rather than [Form](form.md): the box holds them, and all are in view: their own errors are enough)
- A person must answer before they go on (Rather than [Drawer](drawer.md): a sheet holds the focus and the page behind it is dead; a drawer is a way round)
- Settings of the page open for a moment, on each screen (Rather than [Drawer](drawer.md): there is nothing to stand at the side, and a sheet is what the other settings use)
- A person must be done with it before the page goes on (Rather than [Trail reader](trail-reader.md): the reader holds nobody: what is behind it goes on working)
- It is an app for a phone first (Rather than [Dialog](dialog.md): it comes from below, where the thumb is; this one stands in the middle of a wide window)
- The page must wait until a person is done with it (Rather than [Disclosure](disclosure.md): a disclosure has no end: nobody has to finish or to close it)
- The controls lie over the page for one task and then leave (Rather than [Hidden controls](hidden-controls.md): a sheet holds the focus and has a way out that a person can see)
- The thing has more than a line: a text, a picture, a form (Rather than [Picked card](picked-card.md): the card is as high as its few words; a sheet has room, and a page behind it)
- A person must answer before the page goes on (Rather than [Popover](popover.md): a click beside this box closes it, and the answer is lost)
- The page is needed only when the box is closed again, on each screen (Rather than [Side panel](side-panel.md): it covers the page, and gives the task all of the room)
- A person must finish something before the page goes on (Rather than [Tiles](tiles.md): the page stays in reach here, and the focus is not held)
- The write needs a yes first (Rather than [Tick row](tick-row.md): this row changes before the write)
- The person must answer before anything goes on (Rather than [Alert](alert.md): an alert can be passed by)
- A person must answer before anything goes on (Rather than [Toast](toast.md): a toast goes away by itself, and no answer is an answer then)

## How to use it

### Your app gives

- A native dialog with an id, a heading in it, and one button or more with `data-el="close"`
- What opens it: any element with `data-opens="<id>"`. Your own code calls `showModal()`
- What counts when it closes. Three ways close it: the button, a tap beside it, and the way back. So save each change at once, or treat all three as the same answer
- Autofocus on the element that comes first, when it is not the first one
- Display on the open dialog only: a theme that gives it to a closed one shows it always

**The markup alone, with no script**

sheet.html:

```html
<button type="button" data-part="button" data-el="opener" data-opens="sheet">Open sheet</button>
<dialog id="sheet" data-part="sheet" data-el="sheet">
<h2 data-el="heading">Settings</h2>
<button type="button" data-part="button" data-el="close">Done</button>
<div data-el="body">
<p data-el="text">This sheet stays open when the look changes. So do the words and the focus.</p>
<label data-el="label" for="words">The words</label>
<input data-el="field" id="words" type="text" value="Slow water" autocomplete="off">
<button type="button" data-part="button" data-el="next" data-kind="main">Next look</button>
</div>
</dialog>
```

## Get the most out of it

### Words

- The heading says the task or the thing: "Name of the list"
- The button that closes says what it leaves: "Done" when all is saved already, "Cancel" when nothing is
- A question is one sentence with the thing in it, and its buttons are verbs: "Throw away" and "Keep", and not "Yes" and "No"

### Limits

- One sheet over another one works, and is a sign that the first one is two tasks
- The browser puts a sheet that scrolls back at its top each time it opens
- In a shadow root the page behind can still scroll: write the rule of `lib.css` for the page yourself
- Chrome 126 to 133 does not know closedby: there the way back closes a sheet also when you wrote `closedby="none"`
- With no script it does not open
- The themes are not tested from right to left
- No person has tested it with a screen reader

### A message that waits for OK

**Not so.** Nothing is asked, and the page is shut until a person taps: a toast says it and goes away.

sheet.bad-message.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<button type="button" data-part="button" data-el="opener" data-opens="saved">Save</button>
<dialog id="saved" data-part="sheet" data-el="sheet">
<h2 data-el="heading">Saved</h2>
<div data-el="body"><p data-el="text">Your list is saved.</p></div>
<button type="button" data-part="button" data-el="close">OK</button>
</dialog>

<script type="module">
import './lib/button.js';
import './lib/sheet.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Toast](../parts/toast.md), [Disclosure](../parts/disclosure.md), [Field](../parts/field.md)

## Keys and access

- A screen reader hears a dialog with the name of its heading, and the page under it is not there for it
- The focus stays in the sheet, and goes back to what opened it
- A tap beside it and the way back of a phone close it too. An app that refuses this in cancel must say why
- Each opener is heard as one that opens a dialog

## What it is made of

### Elements

- **sheet**: a native dialog with an id; it is the component
- **heading**: h1 to h3: it names the sheet
- **close**: a button, 1 or more
- **body**: scrolls

#### What opens it

any element with `data-opens="<id>"`

#### Takes

- **`--sheet-come`**: how the sheet and what lies behind it come and go, as a transition of translate (or clip-path), opacity, display and overlay, the last two with allow-discrete: of the theme
- **`--a-sheet`, `--a-sheet-from`, `--a-sheet-what`**: the time and the curve alone, from where it comes, and what of it moves

#### What the browser does

- **focus**: `showModal()` moves the focus: to the element with `autofocus`, or the first that can take it, or the dialog itself. A tap in the sheet that hits no control gives the focus to the dialog: a front end that wants no ring round it says so
- **scroll**: `showModal()` puts a sheet that scrolls back at its top. An app that wants the old place reads scrollTop in its own listener on the opener, which runs before the library, and writes it back in a later listener of the same tap. `close()` stops a scroll that is still moving
- **back**: the back button and the back gesture of Android close a native dialog, in Chromium with `closedby="any"` (what the library gives) and "closerequest". An app that writes `closedby="none"` keeps back for itself: then Escape is the app's to hear too, and a tap on the scrim still closes, by the library. Chrome 126 to 133 does not know closedby, and back closes there
- **scrim**: iOS gives a click only to an element that listens for one: the library puts an empty listener on the dialog. iOS can then flash a tap on an empty place of the sheet: -webkit-tap-highlight-color: transparent on the dialog, by the front end

### States

- **closed**: `:not([open])`
- **open**: `:modal`
- **opening**: @starting-style
- **closing**: transition-behavior: allow-discrete
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **cancel**: native: Escape and a tap on the scrim; the app can refuse
- **close**: native
- **`partchange`**: only with `data-controlled`: {open}, before it opens and before it closes. The app does it

### Rules

#### The library never

- sets the position or the size
- adds a scrim element
- animates
- locks the scroll in JS (the rule is in `lib.css`)

#### The library writes

- `aria-labelledby`
- `aria-haspopup` on the opener
- closedby

#### When your app draws the state (data-controlled)

the app opens and closes the dialog; the library sends `partchange` {open} for the opener, the close button, the scrim and Escape, and keeps the focus inside. It still writes one thing outside the sheet: `aria-haspopup` on the opener

#### A theme draws

- the open sheet and its ::backdrop
- the close control
- a focus mark with 3:1 against the ground
- a body that scrolls at 390 by 600 px

### Status

- **State**: (Done)
- **Since**: [`034ebda`](https://github.com/apcanario/toolkit/commit/034ebda), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.4.0 (2026-12-28)
- Version 0.1.0 (2026-12-25)

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
