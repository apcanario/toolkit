[Lists and data](../components.md#lists-and-data)

# Act on many

(In progress)

One line that says how many are ticked, and has what can be done with all of them at once.

It works, but not each theme draws it yet.

## The component

### Pictures for an album

**Good.** The line is there before the first tick, says how many, and takes all away in one press.

act-on-many.photos.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/toolbar.css">
<link rel="stylesheet" href="./lib/act-on-many.css">
<style>[data-part="act-on-many"] { min-height: 44px; gap: 8px; } label { display: inline-flex; gap: 8px; align-items: center; min-height: 44px; margin-inline-end: 16px; }</style>

<div id="photos">
<label><input type="checkbox" value="gate"> The gate</label>
<label><input type="checkbox" value="mill"> The mill</label>
<label><input type="checkbox" value="quay"> The quay</label>
</div>
<div data-part="act-on-many" data-el="act-on-many" data-count="0" data-none="Tick pictures to act on them" data-one="1 picture ticked" data-text="{count} pictures ticked">
<p data-el="said" role="status">Tick pictures to act on them</p>
<button type="button" data-el="clear" hidden>Take all ticks away</button>
<div data-part="toolbar" data-el="toolbar" aria-label="For the ticked pictures" hidden>
<button type="button" data-el="tool" value="send">Send a sender</button>
<button type="button" data-el="tool" value="album">Put in an album</button>
<button type="button" data-el="more" popovertarget="photo-rest" data-away>More</button>
<div data-part="menu" data-el="menu" id="photo-rest" popover>
<button type="button" data-el="item" value="send">Send a sender</button>
<button type="button" data-el="item" value="album">Put in an album</button>
</div>
</div>
</div>
<p id="heard" role="status"></p>

<script type="module">
import './lib/act-on-many.js';
import { mount } from './lib/core.js';

mount(document);
const line = document.querySelector('[data-part="act-on-many"]'), ticks = [...document.querySelectorAll('#photos input')];
const count = () => { line.dataset.count = ticks.filter(one => one.checked).length; };
document.getElementById('photos').addEventListener('change', count);
line.addEventListener('partchange', ({ target, detail }) => {
  if (target !== line) return;
  if (detail.clear) { for (const one of ticks) one.checked = false; ticks[0].focus(); count(); }
  if (detail.act) document.getElementById('heard').textContent = `${detail.tool.textContent}: ${line.dataset.count}`;
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Act on many from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py act-on-many --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`act-on-many.js`](../try/lib/act-on-many.js)
- [`art.js`](../try/lib/art.js)
- [`hang.js`](../try/lib/hang.js)
- [`menu.js`](../try/lib/menu.js)
- [`plural.js`](../try/lib/plural.js)
- [`said.js`](../try/lib/said.js)
- [`toolbar.js`](../try/lib/toolbar.js)
- [`lib.css`](../try/lib/lib.css)
- [`act-on-many.css`](../try/lib/act-on-many.css)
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

- A person has ticked some rows or pictures and does one thing with all of them (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Actions for the selected rows": shows the actions for all marked rows at once, with a count and a way to stop)

### Not when

- The actions are for one row
  
  **Then: [Menu](../parts/menu.md)**. It hangs on the button of that row.
- The tools are for the whole page and always there
  
  **Then: [Toolbar](../parts/toolbar.md)**. It has no number, and it never waits for a tick.
- The ticks are in a table
  
  **Then: [Pick rows](../parts/pick-rows.md)**. It has this line in it, and keeps the ticks.

**Other components send you here when**

- It acts on rows that are ticked (Rather than [Floating button](floating-button.md): it says how many, and has room for more than one act)
- It says how many rows are ticked (Rather than [Count](count.md): there it is heard at each change, and beside it stands what one can do)
- A person picks many things and does one thing to all of them (Rather than [Several notes](several-notes.md): then one note with one way back is for all of them, and not twenty notes)

## How to use it

### Your app gives

- How many are ticked, in `data-count`; in `pick-rows` that component writes it
- The words for none, for one and for a number
- A value and a word for each tool, and the same ones in the menu
- What happens after a press, and after "take all away"
- One height for the line, when you draw it yourself

**The markup alone, with no script**

act-on-many.html:

```html
<div data-part="act-on-many" data-el="act-on-many" data-count="3" data-none="Tick rows to act on them" data-one="1 ticked" data-text="{count} ticked">
<p data-el="said" role="status">3 ticked</p>
<button type="button" data-el="clear" aria-label="Take all ticks away"></button>
<button type="button" data-el="every" hidden>All 214</button>
<div data-part="toolbar" data-el="toolbar" aria-label="For the ticked invoices">
<button type="button" data-part="button" data-el="tool" value="remind">Remind</button>
<button type="button" data-part="button" data-el="tool" value="paid">Mark as paid</button>
<button type="button" data-part="button" data-el="tool" value="void">Make void</button>
<button type="button" data-part="button" data-el="more" popovertarget="many-rest" data-away>More</button>
<div data-part="menu" data-el="menu" id="many-rest" popover>
<button type="button" data-el="item" value="remind">Remind</button>
<button type="button" data-el="item" value="paid">Mark as paid</button>
<button type="button" data-el="item" value="void">Make void</button>
</div>
</div>
</div>
```

## Get the most out of it

### Words

- With none ticked it says what to do: "Tick rows to act on them"
- A verb first: "Mark as paid"
- The first tool is the one that is used most: the last ones go into the menu

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- It takes the height of one line also with none ticked
- No question before it takes something away for good: the app asks
- No person has tested it with a screen reader

### A bar that comes over the list

**Not so.** With the first tick the list jumps down under the finger, and nobody hears that a bar came.

act-on-many.bad-jumps.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/toolbar.css">
<link rel="stylesheet" href="./lib/act-on-many.css">
<style>[data-part="act-on-many"] { min-height: 44px; gap: 8px; } label { display: inline-flex; gap: 8px; align-items: center; min-height: 44px; margin-inline-end: 16px; }</style>

<div data-part="act-on-many" data-el="act-on-many" data-count="0" hidden data-none="Tick pictures to act on them" data-one="1 picture ticked" data-text="{count} pictures ticked">
<p data-el="said" role="status">Tick pictures to act on them</p>
<button type="button" data-el="clear" hidden>Take all ticks away</button>
<div data-part="toolbar" data-el="toolbar" aria-label="For the ticked pictures" hidden>
<button type="button" data-el="tool" value="send">Send a sender</button>
<button type="button" data-el="tool" value="album">Put in an album</button>
<button type="button" data-el="more" popovertarget="bad-rest" data-away>More</button>
<div data-part="menu" data-el="menu" id="bad-rest" popover>
<button type="button" data-el="item" value="send">Send a sender</button>
<button type="button" data-el="item" value="album">Put in an album</button>
</div>
</div>
</div>
<div id="photos">
<label><input type="checkbox" value="gate"> The gate</label>
<label><input type="checkbox" value="mill"> The mill</label>
<label><input type="checkbox" value="quay"> The quay</label>
</div>

<script type="module">
import './lib/act-on-many.js';
import { mount } from './lib/core.js';

mount(document);
const line = document.querySelector('[data-part="act-on-many"]');
document.getElementById('photos').addEventListener('change', () => { line.dataset.count = document.querySelectorAll('#photos input:checked').length; line.hidden = line.dataset.count === '0'; });
</script>
```

### Beside it

[Several notes](../parts/several-notes.md), [Pick rows](../parts/pick-rows.md), [Toolbar](../parts/toolbar.md), [Menu](../parts/menu.md), [Work table](../parts/work-table.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | clear, every, and one stop for the tools |
| `ArrowRight, ArrowLeft, Home, End` | from tool to tool, as in `toolbar` |
| `Enter, Space` | native: does what the button says |

- How many is said aloud after each change, and the line is in the page before the first one
- A person goes past all tools in one step
- When the buttons go, the focus stays in the line, or goes back to the rows in `pick-rows`

## What it is made of

### Elements

- **act-on-many**: any element; it is the component, with `data-count`
- **said**: a p with words in it: how many are ticked, or that none is. It is the live region, so it is always there
- **clear**: a native button with a name: takes all ticks away
- **every**: optional: a native button, with hidden in the markup: takes the whole list and not this page alone. Its words say how many
- **toolbar**: the component `toolbar`, with a name: what can be done with all of them
- **tool**: in the toolbar: a native button with a value
- **more**: in the toolbar: the button of the menu for the rest
- **menu**: in the toolbar: the component `menu`
- **item**: in the menu: the same value as its tool

#### Takes

- **`data-count`**: how many are ticked. pick-rows writes it; without that component the app does
- **`data-none`**: the words for none
- **`data-text`**: the words for a number, with {count}. The digits are written as the language of the page writes them
- **`data-one`**: optional: the words for the form `one`. In English that is 1 alone; in a language where 21 has it too, write {count} in it. A language with more forms has `data-two`, `data-few`, `data-many`, by the names of Intl.PluralRules
- **`data-offer`**: optional: every is there. pick-rows writes it

#### Layout

`act-on-many.css`, and `toolbar.css` and `hang.css` with it. One line in each state: a theme gives it one height

#### The rule

the line is there with none ticked too, so its coming moves nothing, and the place of the tools is known. When what has the focus goes, the focus goes to clear, or to the words

### States

- **rest**: some are ticked: `data-count` is 1 or more
- **none ticked**: `[data-bare]`: the words for none, and nothing to press
- **all of the list**: `[data-offer]`: every is there
- **hover**: clear, every, tool, more: `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **off**: `tool[aria-disabled="true"]`
- **menu open**: `more[aria-expanded="true"]`
- **not all fits**: `more:not([data-away])`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: on the component: {act, tool}: the value of the tool and the tool, also when a person chose its item in the menu. {clear: true} and {every: true}: the app writes the new number, or pick-rows does. The events of the menu come up too: look at e.target

### Rules

#### The library never

- makes a node
- knows how many a list has
- asks before it takes something away for good: that is the app's

#### The library writes

- the words in said, from `data-none`, `data-one`, `data-text` and so on
- role status on said, and tabindex -1 when it takes the focus
- hidden on clear, every and the toolbar
- `data-bare` on the component

#### When your app draws the state (data-controlled)

the app writes the words and hidden; the library says what was pressed

#### A theme draws

- one height, with none ticked and with some
- how many, as the loud part of the line
- the sign on clear, when it has no words
- the tools, and the menu on the ground of the page
- what `toolbar` and `menu` ask for

### Status

- **State**: (In progress)
- **Since**: [`08f80ef8`](https://github.com/apcanario/toolkit/commit/08f80ef8), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Actions for the selected rows" of docs/plans/ar-17/README.md, the pattern toolbar of WAI-ARIA and WCAG 2.2, 4.1.3. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
