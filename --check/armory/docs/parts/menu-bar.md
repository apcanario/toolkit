[Actions](../components.md#actions)

# Menu bar

(In progress)

A row of names with a menu behind each: all that a program can do, in one place.

It works, but not each theme draws it yet.

## The component

### The row of a drawing program

**Good.** Three names, one item that leads two levels down, ticks for what is shown, and one listener for all of it.

menu-bar.drawing.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/menu-bar.css">
<style>[data-part="menu"] > button { display: block; width: 100%; min-height: 44px; text-align: start } [aria-checked="true"]::before { content: "✓ " } [data-part="menu"] [popovertarget]::after { content: " ›" }</style>

<div data-part="menu-bar" data-el="menu-bar" aria-label="Drawing">
<button type="button" data-el="opener" popovertarget="file">File</button>
<div data-part="menu" data-el="menu" id="file" popover>
<button type="button" data-el="item" value="open">Open…</button>
<button type="button" data-el="item" popovertarget="save-as">Save as</button>
<div data-part="menu" data-el="menu" id="save-as" popover>
<button type="button" data-el="item" popovertarget="picture">Picture</button>
<div data-part="menu" data-el="menu" id="picture" popover>
<button type="button" data-el="item" value="small">Small</button>
<button type="button" data-el="item" value="large">Large</button>
</div>
<button type="button" data-el="item" value="paper">Paper</button>
</div>
</div>
<button type="button" data-el="opener" popovertarget="edit">Edit</button>
<div data-part="menu" data-el="menu" id="edit" popover>
<button type="button" data-el="item" value="undo" aria-disabled="true">Undo</button>
<button type="button" data-el="item" value="copy">Copy</button>
</div>
<button type="button" data-el="opener" popovertarget="view">View</button>
<div data-part="menu" data-el="menu" id="view" popover>
<button type="button" data-el="item" value="grid" aria-checked="true">Show the grid</button>
<button type="button" data-el="item" value="rulers" aria-checked="false">Show the rulers</button>
</div>
</div>
<p role="status"></p>

<script type="module">
import './lib/menu-bar.js';
import { mount } from './lib/core.js';

mount(document);
// one listener for all of it: an item that was chosen has a value, a menu that opens or closes has none
document.querySelector('[data-part="menu-bar"]').addEventListener('partchange', ({ detail }) => {
  if (detail.value) document.querySelector('[role="status"]').textContent = detail.item.hasAttribute('aria-checked') ? `${detail.value} is ${detail.on ? 'on' : 'off'}` : `Done: ${detail.value}`;
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Menu bar from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py menu-bar --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`hang.js`](../try/lib/hang.js)
- [`menu-bar.js`](../try/lib/menu-bar.js)
- [`menu.js`](../try/lib/menu.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)
- [`menu-bar.css`](../try/lib/menu-bar.css)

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

- An editor or another tool has twenty or more commands, and a person looks for one of them by its kind (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-28/README.md), Menu bar: a program with many commands)
- A person knows the same row from the programs of a computer, and uses the tool all day (A pattern of [WAI-ARIA: menubar](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/))

### Not when

- The entries are the pages of a site or an app
  
  **Then: [Top bar](../parts/top-bar.md)**. A page is a link: one opens it in a new window, and it says which one is open. It folds by itself where there is no room.
- On a phone, beside the button with the three lines
  
  **Then: [Drawer](../parts/drawer.md)**. Two places to look for the way: a person opens both and finds half in each. Put what is needed into the drawer, and leave this row away under about 600 px.
- There are five actions for one thing
  
  **Then: [Menu](../parts/menu.md)**. One button is enough, and takes less room.
- The same few tools are used again and again
  
  **Then: [Toolbar](../parts/toolbar.md)**. One press and not two, and each tool is seen.
- A person knows what the command is called
  
  **Then: [Commands](../parts/commands.md)**. A few letters find it at any depth.

**Other components send you here when**

- A program has twenty or more commands of some kinds (Rather than [Menu](menu.md): a row with a name for each kind, and a menu behind each)

## How to use it

### Your app gives

- A name for the row (`aria-label`): that of the program or of the thing
- Each menu right after its name, and each level below right after its item, in the same row
- One listener for `partchange` on the row: detail.value says which item, at any level
- `aria-disabled` on what cannot be done now, and never an item that comes and goes
- To get the most out of it: the order that people know, from the file at the start to the help at the end
- To get the most out of it: put the ten that are used most into a toolbar too, and the same values, so that one listener does both

**The markup alone, with no script**

menu-bar.html:

```html
<div data-part="menu-bar" data-el="menu-bar" aria-label="Drawing">
<button type="button" data-el="opener" popovertarget="file">File</button>
<div data-part="menu" data-el="menu" id="file" popover>
<button type="button" data-el="item" value="open">Open…</button>
<button type="button" data-el="item" popovertarget="save-as">Save as</button>
<div data-part="menu" data-el="menu" id="save-as" popover>
<button type="button" data-el="item" popovertarget="picture">Picture</button>
<div data-part="menu" data-el="menu" id="picture" popover>
<button type="button" data-el="item" value="small">Small</button>
<button type="button" data-el="item" value="large">Large</button>
</div>
<button type="button" data-el="item" value="paper">Paper</button>
</div>
</div>
<button type="button" data-el="opener" popovertarget="edit">Edit</button>
<div data-part="menu" data-el="menu" id="edit" popover>
<button type="button" data-el="item" value="undo" aria-disabled="true">Undo</button>
<button type="button" data-el="item" value="copy">Copy</button>
</div>
<button type="button" data-el="opener" popovertarget="view">View</button>
<div data-part="menu" data-el="menu" id="view" popover>
<button type="button" data-el="item" value="grid" aria-checked="true">Show the grid</button>
<button type="button" data-el="item" value="rulers" aria-checked="false">Show the rulers</button>
</div>
</div>
```

## Get the most out of it

### Words

- A name is one word: "File", "Edit", "View"
- An item is a verb, or a verb and a noun: "Make a copy"
- Three dots at the end when more is asked before it is done: "Open…"
- What cannot be taken back stands last, after a line

### Limits

- No app has it yet, and four themes draw it: rcl, esc, portfolio and grv
- Three levels are the most that a hand can follow, and nothing stops you at the fourth
- On a narrow window a level below stands under or over its item, and covers what is there
- The names go on in a second line and do not fold away
- No short cut of the keyboard is shown beside an item
- No item that is one of some, as in a set of radios
- Only tried in Chromium; the finger is one that the test plays
- No person has tested it with a screen reader

### The pages of a shop

**Not so.** These are links: nobody can open one in a new window, a screen reader says menu where a person looks for the way, and on a phone it stands beside the other menu.

menu-bar.bad-pages.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/menu-bar.css">

<div data-part="menu-bar" data-el="menu-bar" aria-label="Pages">
<button type="button" data-el="opener" popovertarget="shop">Shop</button>
<div data-part="menu" data-el="menu" id="shop" popover>
<button type="button" data-el="item" value="/oats">Oats</button>
<button type="button" data-el="item" value="/rye">Rye</button>
</div>
<button type="button" data-el="opener" popovertarget="help">Help</button>
<div data-part="menu" data-el="menu" id="help" popover>
<button type="button" data-el="item" value="/post">Post and prices</button>
<button type="button" data-el="item" value="/back">Send it back</button>
</div>
</div>

<script type="module">
import './lib/menu-bar.js';
import { mount } from './lib/core.js';

mount(document);
document.querySelector('[data-part="menu-bar"]').addEventListener('partchange', ({ detail }) => { if (detail.value) location.hash = detail.value; });
</script>
```

### Beside it

[Menu](../parts/menu.md), [Toolbar](../parts/toolbar.md), [Commands](../parts/commands.md), [Top bar](../parts/top-bar.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | to the name that had the focus last, and out of the bar: it is one stop. In a menu: closes all, and the focus goes on |
| `ArrowRight, ArrowLeft` | on a name: the next name, the one before, and round. In a menu: into the level below and back out of it; where there is no such level, the menu of the next name or of the one before opens; at a name that is off nothing is open any more, and one opens the next by hand. From right to left the other way round |
| `ArrowDown, ArrowUp` | on a name: opens its menu, the focus on the first item or on the last. In a menu: the next item, the one before |
| `Enter, Space` | on a name: opens its menu. On an item: does it, or opens its level below |
| `Home, End` | the first and the last name, or item |
| `a letter` | the next name, or item, that begins with it |
| `Escape` | closes one level; from the first one the focus goes back to the name |

- It is one stop of the keyboard, and all of it is reached from there
- A screen reader hears a menu bar with its name, and at each name that a menu is behind it
- An item that is off is reached and heard as off
- By mouse, by finger and by keyboard the same is there; a finger opens each level with a tap
- With text of twice the size the names go on in the next line, and none is cut

## What it is made of

### Elements

- **menu-bar**: any element with a name (`aria-label`); it is the component
- **opener**: a child of it, one for each menu: a native button with its name in it and `popovertarget="<id>"` of its menu. `aria-disabled="true"`: it is off
- **menu**: the component `menu`, right after its name and in the bar, with all of its contract: items, ticks, lines, and the levels below
- **item**: as in `menu`. `popovertarget="<id>"` opens the level below, which stands right after it

#### Layout

`menu-bar.css`: the names in one line, and in more lines where there is no room. The menus: `hang.css`

#### Order

- **opener**: as one reads

#### The rule

a press on a name opens its menu, and the next press closes it. With one menu open, the mouse opens the next one as it goes along the names. In the bar a menu has as many levels as the app writes; outside of it, one below and no more. A name that is off takes the focus and opens nothing

### States

- **rest**: as it is
- **hover**: `opener:hover`
- **focus**: `opener:focus-visible`
- **pressed**: `opener:active`
- **menu open**: `opener[aria-expanded="true"]`
- **off**: `opener[aria-disabled="true"]`. Also `:disabled`, and then no key reaches it
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: that of `menu`, and it comes through the bar: {value, on, item} for an item that a person chose, at any level, and {open} before a menu opens or closes. One listener on the bar hears all

### Rules

#### The library never

- makes a node
- folds a name away
- does what the item says: the app does it

#### The library writes

- role menubar on the component and menuitem on the names
- tabindex: 0 on one name and -1 on the others
- what `menu` sets on the names and the menus

#### When your app draws the state (data-controlled)

the app writes the roles and the tabindex; the library moves the focus and opens the menus

#### A theme draws

- the row, told from the page
- the name whose menu is open, in more than its colour or with 3:1
- a hit area of 44 by 44 px or more, 24 or more when dense
- a focus mark with 3:1 against the ground
- text at 4.5:1
- what `menu` asks for

### Status

- **State**: (In progress)
- **Since**: [`f57221d6`](https://github.com/apcanario/toolkit/commit/f57221d6)
- **Tested by a person with a screen reader**: Not yet

**Where it comes from**

The pattern menubar of WAI-ARIA, and the comparison with other kits of 28 December 2026 (AR-24.9): shadcn/ui has it. The menus in it are the component `menu`

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
