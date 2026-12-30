[Actions](../components.md#actions)

# Menu

(In progress)

A few actions for one thing, behind one button.

It works, but not each theme draws it yet.

## The component

### What one can do with an invoice

**Good.** Five actions behind one button, those that go to a person are one level below, and the page says what was done.

menu.record.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">

<button type="button" data-el="opener" popovertarget="record">Invoice 118: actions</button>
<div data-part="menu" data-el="menu" id="record" popover>
<button type="button" data-el="item" value="copy">Make a copy</button>
<button type="button" data-el="item" value="print" aria-disabled="true">Print</button>
<button type="button" data-el="item" popovertarget="send">Send to</button>
<div data-part="menu" data-el="menu" id="send" popover>
<button type="button" data-el="item" value="customer">The customer</button>
<button type="button" data-el="item" value="books">The bookkeeper</button>
</div>
<hr data-el="line">
<button type="button" data-el="item" value="star" aria-checked="false">On my list</button>
</div>
<p role="status"></p>

<script type="module">
import './lib/menu.js';
import { mount } from './lib/core.js';

mount(document);
document.getElementById('record').addEventListener('partchange', ({ detail }) => {
  // a menu that opens or closes sends the same event, with no value
  if (detail.value) document.querySelector('[role="status"]').textContent = `${detail.value}: ${detail.on ? 'done' : 'taken away'}`;
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Menu from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py menu --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`hang.js`](../try/lib/hang.js)
- [`menu.js`](../try/lib/menu.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)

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

- One record has five things that one can do with it, and there is room for one button (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Menu of actions": a short list of actions or choices that opens from a control)
- A view has some settings that are on or off, and one changes them now and then (A pattern of [WAI-ARIA: menubar](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/))
- A button in a row of a table opens what one can do with that row (A pattern of [WAI-ARIA: menu-button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/))

### Not when

- A person takes them again and again, and there is a row for them
  
  **Then: [Toolbar](../parts/toolbar.md)**. A tool in the row is one click; only what does not fit stands in its menu.
- There is room for the two or three buttons
  
  **Then: [Button](../parts/button.md)**. What is behind a menu is not seen, and costs one more tap.
- The box holds words, a field or a form
  
  **Then: [Popover](../parts/popover.md)**. In a menu there are items alone: the arrows go from one to the next, and a field could not be typed in.
- A person picks a value that goes out with a form
  
  **Then: [Select](../parts/select.md)**. A menu does something; a select has a value, a label and an error.
- The entries are the pages of the site
  
  **Then: [Drawer](../parts/drawer.md)**. A page is a link: one opens it in a new window, and it says which one is open.
- Each choice needs a line that explains it
  
  **Then: [Sheet](../parts/sheet.md)**. A menu has short words; the sheet has room for them, and waits.
- A program has twenty or more commands of some kinds
  
  **Then: [Menu bar](../parts/menu-bar.md)**. A row with a name for each kind, and a menu behind each.
- There are more than about twelve, or a person looks for a command by typing
  
  **Then: [Commands](../parts/commands.md)**. A few letters find it among all of them, with no mouse.

**Other components send you here when**

- One button stands for five actions (Rather than [Button](button.md): each action has its word there, and the row stays short)
- There are five actions for one thing (Rather than [Menu bar](menu-bar.md): one button is enough, and takes less room)
- No button in the thing opens the same menu (Rather than [Right click](right-click.md): nobody sees that a right click does something. Write the button first; then this component comes round it)
- No way is more usual than the others (Rather than [Split button](split-button.md): one button with one name opens all of them, and none looks like the right one)
- There is room for one button and not for a row (Rather than [Toolbar](toolbar.md): a menu shows its words when one asks for them; a row shows them always)
- A tap does something, and no value stays (Rather than [Select](select.md): a select keeps what one chose and sends it with the form)
- The commands are all about one thing on the page (Rather than [Commands](commands.md): they hang on that thing, and there are few enough to read)
- The entries do something, and lead nowhere (Rather than [Product menu](product-menu.md): those are actions, and a menu has the arrows for them)
- The entries do something and lead nowhere (Rather than [Side nav](side-nav.md): an action has no page that one could be on)
- It opens a menu of commands that closes after a tap (Rather than [Disclosure](disclosure.md): a details stays open after a tap in it, and has no role of a menu)
- It is a list of actions alone (Rather than [Popover](popover.md): there the arrows go from item to item, and a screen reader says how many there are)
- It is a short list of what one can do with one thing, on a screen with a mouse (Rather than [Sheet](sheet.md): the menu opens at its button and goes away with the choice; on a phone the sheet has more room)
- The actions are for one row (Rather than [Act on many](act-on-many.md): it hangs on the button of that row)

## How to use it

### Your app gives

- The native attribute popover and an id on the menu, and popovertarget on its button
- A listener for `partchange` on the menu: detail.value says which item. The same event with no value says that it opens or closes
- `aria-checked` on each item that has a tick, and `aria-disabled` on one that is off
- For a menu in a dialog: its place in that dialog
- One menu for many buttons is fine, each with a value of its own: it takes the name of the button that opens it, and `right-click` says which one it was

**The markup alone, with no script**

menu.html:

```html
<button type="button" data-part="button" data-el="opener" popovertarget="actions">Actions</button>
<div data-part="menu" data-el="menu" id="actions" popover>
<button type="button" data-el="item" value="rename">Rename</button>
<button type="button" data-el="item" value="move" aria-disabled="true">Move</button>
<button type="button" data-el="item" popovertarget="send-to">Send to</button>
<div data-part="menu" data-el="menu" id="send-to" popover>
<button type="button" data-el="item" value="print">Printer</button>
<button type="button" data-el="item" value="mail">Email</button>
</div>
<hr data-el="line">
<button type="button" data-el="item" value="grid" aria-checked="true">Show the grid</button>
</div>
```

## Get the most out of it

### Words

- A verb, or a verb and a noun, in one to three words: "Make a copy"
- Three dots at the end when more is asked before it is done: "Rename…"
- An item with a tick keeps its word: "Show the grid", and not "Hide the grid"
- What cannot be taken back stands last, after a line, and asks in a dialog

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- One level below, and no more: a menu in three levels is lost under a hand. Only in a `menu-bar` there are more
- No item that is one of some, as in a set of radios: take a choice in the box of a popover
- No key of its own beside an item ("Ctrl D")
- A menu from a button in a popover: write it into that popover. When it stands elsewhere, an older browser closes the popover; only a new Chromium was tried
- With the CSS property zoom on the page it stands beside its place; the zoom of the browser changes nothing
- With the right button of the mouse it opens only inside the component right-click
- In Safari on a phone before 18.3 a tap on an empty place of the page may not close it; this was read and not tried
- No person has tested it with a screen reader

### The pages of a site

**Not so.** These are links: nobody can open one in a new window, and a screen reader says menu where a person looks for the way through the site.

menu.bad-pages.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">

<button type="button" data-el="opener" popovertarget="pages">Pages</button>
<div data-part="menu" data-el="menu" id="pages" popover>
<button type="button" data-el="item" value="/invoices">Invoices</button>
<button type="button" data-el="item" value="/customers">Customers</button>
</div>

<script type="module">
import './lib/menu.js';
import { mount } from './lib/core.js';

mount(document);
document.getElementById('pages').addEventListener('partchange', ({ detail }) => { if (detail.value) location.hash = detail.value; });
</script>
```

### Beside it

[Menu bar](../parts/menu-bar.md), [Product menu](../parts/product-menu.md), [Popover](../parts/popover.md), [Button](../parts/button.md), [Toolbar](../parts/toolbar.md), [Right click](../parts/right-click.md), [Split button](../parts/split-button.md), [Floating button](../parts/floating-button.md), [Commands](../parts/commands.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | on the button: opens it, the focus on the first item. On an item: does it, or opens its level below |
| `ArrowDown, ArrowUp` | on the button: opens it, the focus on the first item or on the last. In the menu: the next one, the one before, and round |
| `ArrowRight, ArrowLeft` | into the level below, and back out of it; from right to left the other way round |
| `Home, End` | the first item, the last one |
| `a letter` | the next item that begins with it |
| `Escape` | closes the level that has the focus; the focus goes back to what opened it |
| `Tab` | closes all levels; the focus goes on from the button |

- A screen reader hears a menu with the name of its button, how many items it has, and which of them have a tick
- An item that is off is reached and heard as off, so a person knows that it exists
- The focus is in the menu while it is open, and goes back to the button
- The same is there for the keyboard alone, the mouse and the finger

## What it is made of

### Elements

- **menu**: a native popover with an id: the attribute popover, with no value. It is the component. A second one in it is the level below. In a `menu-bar` there can be more
- **opener**: a button with `popovertarget="<id>"`
- **item**: a native button in the menu, with a value. `aria-checked`: it has a tick, on or off. `aria-disabled="true"`: it is off. `popovertarget="<id>"`: it opens the level below
- **line**: optional: a native hr between two groups

#### Takes

- **`data-side`**: optional: "over" or "beside". With none the menu is under its button, and a level below stands beside its item
- **`data-from`**: optional: "end". Under or over, the menu ends where its button ends

#### Layout

`hang.css`: the box is fixed, as high as its room at the most, and scrolls when it is higher

#### The rule

one level below and no more: a third one does not open, but in a `menu-bar`, where each level opens. An item that is off takes the focus and does nothing, so a person can find it. The mouse gives its item the focus, and a level below opens after 200 ms

### States

- **closed**: `:not(:popover-open)`
- **open**: `:popover-open`; at the button `aria-expanded="true"`
- **opening**: @starting-style
- **closing**: transition-behavior: allow-discrete
- **rest**: as it is
- **hover**: `:hover`, and the item has the focus then
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **off**: `[aria-disabled="true"]`
- **on**: `[aria-checked="true"]`
- **level below open**: `[aria-expanded="true"]` on its item
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {value, on, item} for an item that a person chose: the menu is closed and the button has the focus. on: what the tick becomes; with no tick true. `preventDefault()` leaves the tick to the app. And {open}, before a menu opens and before it closes; `preventDefault()` stops the opening. Do not take the menu out of the page in answer to {open: false}: the value comes after it

#### Calls

- openMenu(el, at, end): open it in code, at a button or at anything with `getBoundingClientRect()`, as a point; the focus goes to the first item, or to the last

```js
import { openMenu } from './lib/menu.js';
```

### Rules

#### The library never

- makes a node
- writes a word
- does what the item says: the app does it

#### The library writes

- role menu, menuitem and menuitemcheckbox
- tabindex -1 on the items
- `aria-labelledby` on the menu, from its button
- `aria-haspopup` and `aria-expanded` on what opens a menu
- `aria-checked`
- left, top, `--hang-wide` and `--hang-high` on the menu
- `data-hangs`: the side that it took: under, over, left or right

#### When your app draws the state (data-controlled)

the browser has open and closed. The app writes the roles, the tabindex, the names, `aria-expanded` and `aria-checked`; the library opens, places, moves the focus and sends `partchange`

#### A theme draws

- the box: a ground, an edge that tells it from the page, a padding
- no place, no greatest height and no overflow: these are the library's
- `display` on `:popover-open` only, or the menu always shows
- the item of the mouse and that of the keyboard
- a tick, a sign for a level below that turns from right to left, and the line
- a hit area of 44 px for an item, 24 px or more when dense
- a focus mark with 3:1 against the ground, in the box: it scrolls and cuts
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`b8bdc7be`](https://github.com/apcanario/toolkit/commit/b8bdc7be), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Menu of actions" of docs/plans/ar-17/README.md, and the patterns menu-button and menubar of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
