[Actions](../components.md#actions)

# Toolbar

(In progress)

The tools that a person needs often for one thing, in one row; what does not fit is in a menu at its end.

It works, but not each theme draws it yet.

## The component

### The tools over a plan

**Good.** The tools stand in the order of their use, so the rare ones go into the menu first, and the page listens one time.

toolbar.plan.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/toolbar.css">

<div data-part="toolbar" data-el="toolbar" aria-label="Tools for the plan">
<button type="button" data-part="button" data-el="tool" value="task">New task</button>
<button type="button" data-part="button" data-el="tool" value="weeks" aria-pressed="true">Weeks</button>
<button type="button" data-part="button" data-el="tool" value="done" aria-pressed="false">Done tasks</button>
<hr data-el="line">
<button type="button" data-part="button" data-el="tool" value="undo" aria-disabled="true">Undo</button>
<hr data-el="line">
<button type="button" data-part="button" data-el="tool" value="print">Print</button>
<button type="button" data-part="button" data-el="more" popovertarget="more-tools" data-away>More</button>
<div data-part="menu" data-el="menu" id="more-tools" popover>
<button type="button" data-el="item" value="task">New task</button>
<button type="button" data-el="item" value="weeks" aria-checked="true">Weeks</button>
<button type="button" data-el="item" value="done" aria-checked="false">Done tasks</button>
<hr data-el="line">
<button type="button" data-el="item" value="undo" aria-disabled="true">Undo</button>
<hr data-el="line">
<button type="button" data-el="item" value="print">Print</button>
</div>
</div>
<p role="status"></p>

<script type="module">
import './lib/button.js';
import './lib/toolbar.js';
import { mount } from './lib/core.js';

mount(document);
// one listener, at the row: a tool in the menu is clicked too
document.querySelector('[data-part="toolbar"]').addEventListener('click', ({ target }) => {
  const tool = target.closest('[data-el="tool"]');
  if (!tool || tool.getAttribute('aria-disabled') === 'true') return;
  document.querySelector('[role="status"]').textContent = `You took: ${tool.textContent}`;
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Toolbar from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py toolbar button --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
- [`hang.js`](../try/lib/hang.js)
- [`menu.js`](../try/lib/menu.js)
- [`toolbar.js`](../try/lib/toolbar.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)
- [`toolbar.css`](../try/lib/toolbar.css)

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

- A plan or a text has five or more tools that a person takes again and again, and they stand over it (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Toolbar": puts often used tools in one row, so the keyboard passes the row in one step)
- Some tools do a thing and some stay on, and all are of the same page (A pattern of [WAI-ARIA: toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/))

### Not when

- There are one or two buttons
  
  **Then: [Button](../parts/button.md)**. A row of its own needs three or more; two buttons have their two stops and need no name for the group.
- There is room for one button and not for a row
  
  **Then: [Menu](../parts/menu.md)**. A menu shows its words when one asks for them; a row shows them always.
- One of some values stays chosen
  
  **Then: [Choice](../parts/choice.md)**. A person must hear how many there are and which one it is, and there an arrow chooses.
- Each button shows another panel
  
  **Then: [Tabs](../parts/tabs.md)**. The panel has the name of its tab; a tool changes the thing and not what one sees of it.
- The entries are pages
  
  **Then: [Drawer](../parts/drawer.md)**. A page is a link, and a tool is no way through a site.
- A person types in it, as in a search over a list
  
  **Then: [Search](../parts/search.md)**. The arrows go from tool to tool, and in a field they go from letter to letter: let the field stand beside the row.

**Other components send you here when**

- There are three or more tools for one thing, side by side (Rather than [Button](button.md): the keyboard passes them in one step, and what has no room goes into a menu)
- There are four tools or more for one thing (Rather than [Button group](button-group.md): the keyboard passes them in one step, and what has no room goes into a menu)
- A person takes them again and again, and there is a row for them (Rather than [Menu](menu.md): a tool in the row is one click; only what does not fit stands in its menu)
- The same few tools are used again and again (Rather than [Menu bar](menu-bar.md): one press and not two, and each tool is seen)
- A person marks many things first, and then acts on all of them (Rather than [Right click](right-click.md): the menu here is of one thing alone)
- The actions are different things, as print and delete (Rather than [Split button](split-button.md): a person looks for another thing under its own name, and not behind an arrow of this one)
- An app has five commands (Rather than [Commands](commands.md): all of them are seen, and nobody has to learn a key)
- The entries do a thing and show no panel (Rather than [Many tabs](many-tabs.md): a tool changes the thing and not what one sees of it)
- The row has tools for the thing that is open (Rather than [Top bar](top-bar.md): those go when the page goes; what stands here is the same on each page)
- There are many tools that a person uses again and again (Rather than [Page head](page-head.md): it is one stop of the keyboard, and only what has no room leaves the row)
- The tools are for the whole page and always there (Rather than [Act on many](act-on-many.md): it has no number, and it never waits for a tick)
- The tools are for a drawing or a text (Rather than [Table bar](table-bar.md): there are no rows to count and no filters)

## How to use it

### Your app gives

- A name for the row, when the page has more than one: "Tools for the plan"
- Each tool that may leave the row a second time, as an item of the menu, with the same value: the library shows one of the two
- A listener for click at the tools, or one at the row. An item of the menu clicks its tool, so nothing is heard twice
- A width that comes from the page: a row in a box that is as wide as what is in it, as a small dialog, has no width
- A tooltip, or an `aria-label`, for a tool with a picture only; its item in the menu has words

**The markup alone, with no script**

toolbar.html:

```html
<div data-part="toolbar" data-el="toolbar" aria-label="Tools for the plan">
<button type="button" data-part="button" data-el="tool" value="new">New</button>
<button type="button" data-part="button" data-el="tool" value="grid" aria-pressed="true">Grid</button>
<hr data-el="line">
<button type="button" data-part="button" data-el="tool" value="undo">Undo</button>
<button type="button" data-part="button" data-el="tool" value="redo" aria-disabled="true">Redo</button>
<hr data-el="line">
<button type="button" data-part="button" data-el="tool" value="print">Print</button>
<button type="button" data-part="button" data-el="more" popovertarget="rest" data-away>More</button>
<div data-part="menu" data-el="menu" id="rest" popover>
<button type="button" data-el="item" value="new">New</button>
<button type="button" data-el="item" value="grid" aria-checked="true">Grid</button>
<hr data-el="line">
<button type="button" data-el="item" value="undo">Undo</button>
<button type="button" data-el="item" value="redo" aria-disabled="true">Redo</button>
<hr data-el="line">
<button type="button" data-el="item" value="print">Print</button>
</div>
</div>
```

## Get the most out of it

### Words

- One or two words for a tool, a verb or the name of what stays on: "Undo", "Weeks"
- The item in the menu has the same words as its tool, or the words of its picture
- The button at the end says that there is more: "More"

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- One row, from side to side: no row that stands upright
- No field and no set of radios in it: the arrows are of the row
- The last tools go first; the app says what is important by the order alone
- A tool that opens a menu needs a level below in the menu at the end, so its items are written twice, and the app keeps their ticks equal
- Before the script runs the tools take as many rows as they need, and there is no menu
- No person has tested it with a screen reader

### Tools that have no way into the menu

**Not so.** No tool has an item in the menu, so on a phone the last ones stand out of the page, and nobody hears what the row is for: it has no name.

toolbar.bad-lost.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/toolbar.css">

<div data-part="toolbar" data-el="toolbar">
<button type="button" data-part="button" data-el="tool">Task</button>
<button type="button" data-part="button" data-el="tool">Weeks</button>
<hr data-el="line">
<button type="button" data-part="button" data-el="tool">Undo</button>
<button type="button" data-part="button" data-el="tool">Print</button>
<button type="button" data-part="button" data-el="more" popovertarget="other" data-away>More</button>
<div data-part="menu" data-el="menu" id="other" popover>
<button type="button" data-el="item" value="help">Help</button>
</div>
</div>

<script type="module">
import './lib/button.js';
import './lib/toolbar.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Button](../parts/button.md), [Button group](../parts/button-group.md), [Menu](../parts/menu.md), [Tooltip](../parts/tooltip.md), [Choice](../parts/choice.md), [Act on many](../parts/act-on-many.md), [Table bar](../parts/table-bar.md), [Split button](../parts/split-button.md), [Text editor](../parts/text-editor.md), [Undo](../parts/undo.md), [Menu bar](../parts/menu-bar.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | into the row and out of it: one stop, the tool that had the focus last, or the first that is not off |
| `ArrowRight, ArrowLeft` | the next tool, the one before, and round; from right to left the other way round |
| `Home, End` | the first tool, the last one |
| `Enter, Space` | native: does what the tool says |
| `ArrowDown, ArrowUp` | on a button with a menu: opens it, as the component menu says; on another tool nothing |

- A screen reader hears a toolbar and its name, and each tool as a button, pressed or not
- The keyboard passes the row with one step, and comes back to the tool of the last time
- A tool that is off is reached and heard as off, so a person knows that it exists
- A tool that went into the menu is not in the row for anyone, and is heard in the menu with the same state
- When the row gets narrower under a person, the focus stays in it

## What it is made of

### Elements

- **toolbar**: any element; it is the component, with a name (`aria-label` or `aria-labelledby`)
- **tool**: a native button (or an a) with a value. `aria-pressed`: it stays on, and is the component button too. `aria-disabled="true"` or disabled: it is off. popovertarget: it opens a menu
- **line**: optional: a native hr between two groups, in the row and in the menu. One that stands between nothing goes
- **more**: optional: the button of the menu for the rest, after the tools: `popovertarget="<id>"`, and `data-away` in the markup. With none each tool stays in the row
- **menu**: optional: the component menu, in the toolbar, with an item for each tool that may leave the row
- **item**: optional: an item of that menu. The same value as its tool: it is there when the tool is not. With no tool of its value it is always there

#### Layout

`toolbar.css`: one row, as wide as the page lets it be; no size comes from the tools. Before the script runs: as many rows as it needs

#### Order

- **tool, more**: left to right, on one line

#### The rule

the last tools go first. A tool with no item in the menu never goes, and one that opens a menu goes only when its item has a level below. When the tool with the focus goes, the focus goes to the button of the menu; when that button goes, to the last tool. An open menu closes when its items change. A tool with `aria-disabled` takes the focus, so a person can find it; one with disabled does not

### States

- **rest**: as it is
- **hover**: `tool:hover`
- **focus**: `tool:focus-visible`
- **pressed**: `tool:active`
- **disabled**: `tool:disabled`
- **off**: `tool[aria-disabled="true"]`
- **on**: `tool[aria-pressed="true"]`
- **busy**: `tool[aria-busy="true"]`
- **menu open**: `[aria-expanded="true"]` on its button
- **all fits**: `more[data-away]`
- **not all fits**: `more:not([data-away])`; a tool that is in the menu has `data-away`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **click**: native, at the tool: also when a person chose its item in the menu, so the app listens to the tools alone
- **`partchange`**: of the component button ({on}, a tool that stays on) and of the component menu ({value, on, item}); the toolbar has none of its own

### Rules

#### The library never

- makes a node, or moves one
- writes a word
- takes away a tool that is not in the menu

#### The library writes

- role toolbar
- tabindex on the tools
- `aria-orientation` on an hr in the row
- `data-away` on what is not in the row, `data-row` on the toolbar
- hidden on the items and the lines of the menu
- `aria-disabled` and `aria-checked` on an item, from its tool

#### When your app draws the state (data-controlled)

the app writes all of these, and so it decides what is in the menu. The library moves the focus, and clicks the tool of an item that is chosen

#### A theme draws

- the room between the tools, and the line between two groups
- each state above in each mode; on and off differ in more than their colour, and a press moves no other tool
- that the button for the rest opens something
- a hit area of 44 by 44 px or more, 24 or more when dense
- a focus mark with 3:1 against the ground
- text at 4.5:1
- no wrap, no width and no shrinking of a tool: these are the library's
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`5c58c9dd`](https://github.com/apcanario/toolkit/commit/5c58c9dd), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Toolbar" of docs/plans/ar-17/README.md, and the pattern toolbar of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
