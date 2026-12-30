[Navigation](../components.md#navigation)

# Commands

(In progress)

One field that finds each command and each page of an app and runs it, opened by a key from anywhere.

It works, but not each theme draws it yet.

## The component

### The commands of a bakery

**Good.** Commands and pages in groups, other words for them, one that is off with its reason, and the last ones used on top.

commands.bakery.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/commands.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-part="commands"]::backdrop { background: rgb(0 0 0 / .4); }
[data-el="head"], [data-el="said"] { padding: 8px 16px; }
[data-el="input"], [data-el="close"], [data-el="option"], [data-el="opener"] { box-sizing: border-box; min-height: 44px; font: inherit; }
[data-el="input"] { width: calc(100% - 56px); font-size: 18px; } [data-el="close"] { width: 44px; } [data-el="label"] { display: block; }
[data-el="name"] { margin: 0; padding: 8px 16px 4px; font-size: 14px; }
[data-el="option"] { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 4px 16px; border: 0; background: none; color: inherit; text-decoration: none; }
[data-el="option"][data-now] { background: CanvasText; color: Canvas; outline: 3px solid Highlight; outline-offset: -3px; } [data-el="option"][aria-disabled="true"] { opacity: .6; font-style: italic; }
[data-el="said"] > p { margin: 0; }
</style>

<p><label for="note">A note for the baker</label> <input id="note" value="Forty loaves, not sliced"></p>
<button type="button" data-part="button" data-el="opener" data-opens="commands">Commands <kbd data-el="keys">Ctrl K</kbd></button>
<dialog data-part="commands" data-el="commands" id="commands" data-key="k">
<div data-el="head"><label data-el="label" for="command">Find a command or a page</label><input data-el="input" id="command" type="text"><button type="button" data-el="close" aria-label="Close">&#10005;</button></div>
<div data-el="list">
<div data-el="group" data-recent><p data-el="name">Used last</p><button type="button" data-el="option" value="invoice"><span data-el="word">New invoice</span> <kbd data-el="keys">Ctrl I</kbd></button></div>
<div data-el="group"><p data-el="name">Do</p><button type="button" data-el="option" value="order" data-words="add create"><span data-el="word">New order</span> <kbd data-el="keys">Ctrl O</kbd></button><button type="button" data-el="option" value="invoice" data-words="add create bill"><span data-el="word">New invoice</span> <kbd data-el="keys">Ctrl I</kbd></button><button type="button" data-el="option" value="send" aria-disabled="true"><span data-el="word">Send the invoice</span> <span data-el="why">No invoice is open</span></button></div>
<div data-el="group"><p data-el="name">Go to</p><a data-el="option" href="#orders"><span data-el="word">Orders</span></a><a data-el="option" href="#customers"><span data-el="word">Customers</span></a></div>
</div>
<div data-el="said"><p data-el="wait" hidden>Looking for customers</p><p data-el="none" hidden>Nothing has these words. Try fewer letters</p><p data-el="found" data-one="{count} found" data-text="{count} found"></p></div>
</dialog>
<p id="did" role="status"></p>

<script type="module">
import './lib/button.js';
import './lib/commands.js';
import { mount } from './lib/core.js';

mount(document);
const did = document.getElementById('did');
const DOES = { order: () => 'A new order is open', invoice: () => 'A new invoice is open' };
document.getElementById('commands').addEventListener('partchange', e => {
  const { value, open } = e.detail;
  // with "open" it opens or closes. Without it a command was chosen: the list is closed now, and the focus is back
  if (open !== undefined || !DOES[value]) return;
  did.textContent = DOES[value]();
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Commands from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py commands button --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
- [`commands.js`](../try/lib/commands.js)
- [`hang.js`](../try/lib/hang.js)
- [`pick-list.js`](../try/lib/pick-list.js)
- [`plural.js`](../try/lib/plural.js)
- [`sheet.js`](../try/lib/sheet.js)
- [`lib.css`](../try/lib/lib.css)
- [`commands.css`](../try/lib/commands.css)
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

- A person works in the app all day, and the hands stay on the keyboard (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Command list on a key": finds and runs any command or page from one field, without the mouse)
- There are more pages and commands than a menu can show, and a person knows the name of what they want (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Commands": Ctrl K, type, run)

### Not when

- A person looks for a record, and wants to compare what is found
  
  **Then: [Table bar](../parts/table-bar.md)**. The rows stay and get fewer, and here the list closes with the first choice.
- A value goes into a form
  
  **Then: [Combobox](../parts/combobox.md)**. It stands in the form, says when it is wrong, and its value goes out.
- The commands are all about one thing on the page
  
  **Then: [Menu](../parts/menu.md)**. They hang on that thing, and there are few enough to read.
- A person must find it with no help: the first way to a page
  
  **Then: [Side nav](../parts/side-nav.md)**. A menu shows what there is, and here one must know what to type.
- An app has five commands
  
  **Then: [Toolbar](../parts/toolbar.md)**. All of them are seen, and nobody has to learn a key.

**Other components send you here when**

- There are more than about twelve, or a person looks for a command by typing (Rather than [Menu](menu.md): a few letters find it among all of them, with no mouse)
- A person knows what the command is called (Rather than [Menu bar](menu-bar.md): a few letters find it at any depth)
- One looks for a thing to go there (Rather than [At name](at-name.md): the list opens with a key from everywhere, and nothing is written)
- A person looks for a command, as in a menu (Rather than [Find all](find-all.md): a row says where a thing is, and a command does something)

## How to use it

### Your app gives

- Each command as a button with a value, and each page as a link: the list is in the markup, in groups
- What a command does, when it hears of it: the list is closed by then, and the focus is back
- A button that opens it, with the key in it: nobody finds a key that is not shown, and a phone has none
- A group with what this person used last, three to five of them, written anew when it changes
- Other words for the same thing: a person types "bill" and means the invoice
- `aria-disabled="true"` and the reason on what is not possible now, or leave it out
- A question of its own before something is lost: the first command is marked, and one key runs it

**The markup alone, with no script**

commands.html:

```html
<button type="button" data-part="button" data-el="opener" data-opens="commands">Commands <kbd data-el="keys">Ctrl K</kbd></button>
<dialog data-part="commands" data-el="commands" id="commands" data-key="k">
<div data-el="head"><label data-el="label" for="command">Find a command or a page</label><input data-el="input" id="command" type="text"><button type="button" data-el="close" aria-label="Close"></button></div>
<div data-el="list">
<div data-el="group" data-recent><p data-el="name">Used last</p><button type="button" data-el="option" value="invoice"><span data-el="word">New invoice</span> <kbd data-el="keys">Ctrl I</kbd></button></div>
<div data-el="group"><p data-el="name">Do</p><button type="button" data-el="option" value="order" data-words="add create"><span data-el="word">New order</span> <kbd data-el="keys">Ctrl O</kbd></button><button type="button" data-el="option" value="invoice" data-words="add create bill"><span data-el="word">New invoice</span> <kbd data-el="keys">Ctrl I</kbd></button><button type="button" data-el="option" value="send" aria-disabled="true"><span data-el="word">Send the invoice</span> <span data-el="why">No invoice is open</span></button></div>
<div data-el="group"><p data-el="name">Go to</p><a data-el="option" href="#orders"><span data-el="word">Orders</span></a><a data-el="option" href="#customers"><span data-el="word">Customers</span></a></div>
</div>
<div data-el="said"><p data-el="wait" hidden>Looking for customers</p><p data-el="none" hidden>Nothing has these words</p><p data-el="found" data-one="{count} found" data-text="{count} found"></p></div>
</dialog>
```

## Get the most out of it

### Words

- A command begins with a verb: "New order", "Send the invoice". A page is a noun: "Orders"
- The same words as on the button that does it elsewhere in the app
- The label says what can be found: "Find a command or a page"
- None says what to try, and not "No results" alone
- At most two words for the name of a group

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- In a shadow root its key is heard while the focus is in that root. For an app that is one, listen in the page and call `show()`
- The browser has a use for some keys: a page can take Ctrl+K, and not Ctrl+N or Ctrl+T
- All commands are in the page: up to some hundreds. For thousands of records let the app find them
- A letter that is left out or wrong finds nothing
- No person has tested it with a screen reader

### A key that nobody is told of

**Not so.** No button opens it and no word names the key: a person on a phone never sees it.

commands.bad-hidden.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/commands.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-part="commands"]::backdrop { background: rgb(0 0 0 / .4); }
[data-el="head"], [data-el="said"] { padding: 8px 16px; }
[data-el="input"], [data-el="close"], [data-el="option"], [data-el="opener"] { box-sizing: border-box; min-height: 44px; font: inherit; }
[data-el="input"] { width: calc(100% - 56px); font-size: 18px; } [data-el="close"] { width: 44px; } [data-el="label"] { display: block; }
[data-el="name"] { margin: 0; padding: 8px 16px 4px; font-size: 14px; }
[data-el="option"] { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 4px 16px; border: 0; background: none; color: inherit; text-decoration: none; }
[data-el="option"][data-now] { background: CanvasText; color: Canvas; outline: 3px solid Highlight; outline-offset: -3px; } [data-el="option"][aria-disabled="true"] { opacity: .6; font-style: italic; }
[data-el="said"] > p { margin: 0; }
</style>

<p>Orders of today</p>
<dialog data-part="commands" data-el="commands" id="commands" data-key="k">
<div data-el="head"><label data-el="label" for="command">Find a command or a page</label><input data-el="input" id="command" type="text"><button type="button" data-el="close" aria-label="Close">&#10005;</button></div>
<div data-el="list">
<div data-el="group" data-recent><p data-el="name">Used last</p><button type="button" data-el="option" value="invoice"><span data-el="word">New invoice</span> <kbd data-el="keys">Ctrl I</kbd></button></div>
<div data-el="group"><p data-el="name">Do</p><button type="button" data-el="option" value="order" data-words="add create"><span data-el="word">New order</span> <kbd data-el="keys">Ctrl O</kbd></button><button type="button" data-el="option" value="invoice" data-words="add create bill"><span data-el="word">New invoice</span> <kbd data-el="keys">Ctrl I</kbd></button><button type="button" data-el="option" value="send" aria-disabled="true"><span data-el="word">Send the invoice</span> <span data-el="why">No invoice is open</span></button></div>
<div data-el="group"><p data-el="name">Go to</p><a data-el="option" href="#orders"><span data-el="word">Orders</span></a><a data-el="option" href="#customers"><span data-el="word">Customers</span></a></div>
</div>
<div data-el="said"><p data-el="wait" hidden>Looking for customers</p><p data-el="none" hidden>Nothing has these words. Try fewer letters</p><p data-el="found" data-one="{count} found" data-text="{count} found"></p></div>
</dialog>

<script type="module">
  import "./lib/commands.js";
  import { mount } from "./lib/core.js";
  // nothing in the page says that Ctrl K is there: put a button with the key in its words beside the search
  mount(document);
</script>
```

### Beside it

[Combobox](../parts/combobox.md), [Menu](../parts/menu.md), [Search](../parts/search.md), [Dialog](../parts/dialog.md), [Side nav](../parts/side-nav.md)

## Keys and access

| Key | What it does |
|---|---|
| `Ctrl+K` | with `data-key="k"`, from anywhere in the root that the library is mounted on: opens it, and closes it. On a Mac ⌘+K. A person with another alphabet presses the same key |
| `letters` | the list gets shorter: each word that is typed must begin a word of the command, with no regard to capitals, accents and order. When no command has that, one that has it anywhere |
| `ArrowDown, ArrowUp` | the next command, the one before, and round |
| `Enter` | runs the marked one. One that is off does nothing |
| `Escape` | closes it; nothing runs |
| `Tab` | to the button that closes it, and back: the focus stays in it |
| `ArrowLeft, ArrowRight, Home, End` | native, in the words |

- A screen reader says the name of the dialog, the field, and the command that is marked, with its group
- When a person rests, the number of commands that fit is told; with none, the line for none
- The keys beside a command are read with its name, and are not in a tooltip alone
- One that is off can be reached, and its reason is heard

## What it is made of

### Elements

- **opener**: optional, for the app can open it in code, and needed by each person with no keyboard: a native button outside it with `data-opens="<id of the list>"`: for a finger, and for a person who does not know the key. More than one can open it
- **keys**: optional: a kbd in the opener or in an option: the keys as words, such as "Ctrl K". On a Mac the library writes ⌘ for Ctrl. It is told and not heard: the keys of a command are the app's work
- **commands**: a native dialog with an id; it is the component
- **head**: in it: label, input and close
- **label**: a label: what can be found. It names the dialog, the input and the list
- **input**: a native input with `type="text"`
- **close**: a native button with a name: a phone has no Escape
- **list**: what holds the groups
- **group**: in the list: some options under one name
- **name**: in a group: its name
- **option**: in a group: one command, a native button with a value, or one page, a link with href. Its value is value, `data-value`, or its word. `aria-disabled="true"` on one that is not possible now
- **word**: in an option: its name. It is what the letters find
- **why**: optional, in an option that is off: why it is off
- **said**: what holds the three lines below: a screen reader hears when one of them comes
- **wait**: optional, needed with `data-asks`: words for the time until the answers are there, with hidden in the markup
- **none**: words for no command with these letters, with hidden in the markup
- **found**: optional: how many there are. `data-one`, `data-text` and so on, with {count}, as in `count`

#### Takes

- **`data-key`**: on the component: a letter. Ctrl and this letter opens the list from anywhere in the document, on a Mac the command key and this letter; again, and it closes. Without it no key opens it. In a shadow root the key is heard while the focus is in that root: for an app that is one, listen in the page and call `show()`
- **`data-words`**: on an option: other words that it is found by, such as "add create"
- **`data-recent`**: on a group: it shows while nothing is typed. For what this person used last
- **`data-asks`**: on the component: the app finds some answers itself, as on a server
- **`data-asked`**: on a group: its options are those answers, and they show as they are

#### Layout

`commands.css`: over the page, high up, at the same height whatever is found. The head and said stay in view, the list scrolls. `--wide`: its width, 600px when it is missing

#### Order

- **label, input**: as one reads: the name is over the input

#### The rule

one is always marked, the first that can run, so a few letters and Enter are enough. The marked one stays marked when answers come in later. The focus goes back to where it was, with the place in the text, before the command runs. When nothing had the focus, the opener has it, and the page does not move. A key that is held runs one command. Under a dialog that waits for an answer the key opens nothing

#### Answers

with `data-asks` the library writes `aria-busy="true"` on the list and sends {text, signal}. The app writes the options into the group with `data-asked`, and takes `aria-busy` away, also when it found none and when it failed. A newer question, and the end, abort the signal of the older one: give it to `fetch()`. The other groups are searched by the library, and are there at once

#### What the browser does

a link is a link: Ctrl and a press opens it in a new tab, and the list stays

### States

- **closed**: not `[open]`
- **open**: `[open]`
- **opening**: @starting-style
- **closing**: transition-behavior: allow-discrete
- **backdrop**: ::backdrop
- **rest**: as it is
- **hover**: `:hover`, of each control
- **focus**: `:focus-visible`, of the opener, the input and close
- **pressed**: `:active`
- **typed**: `[data-typed]`: there are letters in the input
- **marked**: `option[data-now]`: Enter runs this one
- **off**: `option[aria-disabled="true"]`
- **waits**: `wait:not([hidden])`; `list[aria-busy="true"]`
- **none found**: `none:not([hidden])`, and the list is hidden
- **counted**: found with words in it
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {open: true, item} before it opens and {open: false} before it closes; `preventDefault()` keeps it as it is. When a command is chosen: first {open: false, value}, then the list closes and the focus goes back, and then {value, item}: now the app runs it. So a command can open a dialog or move the focus. For a link, `preventDefault()` at {value, item} keeps the browser from following it. With `data-asks`: {text, signal}, when it opens and 200 ms after the last letter
- **click**: native, at the option, after the list is closed

#### Calls

- `show(el)`: open it in code. The focus goes back to what has it now
- `hide(el)`: close it in code

```js
import { show, hide } from './lib/commands.js';
```

### Rules

#### The library never

- makes a command, or keeps which ones were used last: the app writes that group
- listens for the keys of a command
- puts them in another order

#### The library writes

- what `sheet` sets on a dialog; `aria-labelledby` on the component and on the list
- role combobox, `aria-autocomplete`, `aria-controls`, `aria-expanded`, `aria-activedescendant`, autocomplete and enterkeyhint on the input, and its value: empty each time
- role listbox, tabindex -1 and `aria-busy` on the list; role group and `aria-labelledby` on a group; role option, tabindex -1, `aria-selected` and `data-now` on an option
- `data-typed` on the component; hidden on the options, the groups, the list, wait and none
- the words of found, and of keys on a Mac
- role status on said
- `aria-haspopup` and `aria-keyshortcuts` on the opener

#### When your app draws the state (data-controlled)

the app opens and closes it, and writes hidden, the mark and the lines. The library sends `partchange`, moves the mark by key, and presses it with Enter

#### A theme draws

- what `dialog` asks for: a ground, an edge, a backdrop
- the marked command in more than its colour
- one that is off, told from the others with no colour
- the name of a group, told from a command
- the keys at the end of the line, quieter than the name
- a focus mark with 3:1 against the ground
- a hit area of 44 px for a command and for close, 24 px or more when dense
- text at 4.5:1; 16 px or more in the input

### Status

- **State**: (In progress)
- **Since**: [`efd197ea`](https://github.com/apcanario/toolkit/commit/efd197ea), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.5.0 (2026-12-28)

**Where it comes from**

The line "Command list on a key" of docs/plans/ar-17/README.md, and the patterns combobox and dialog-modal of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
