[Inputs and selection](../components.md#inputs-and-selection)

# Two lists

(In progress)

What is there on one side, what a person chose from it on the other, and the way between them.

It works, but not each theme draws it yet.

## The component

### The columns of a report

**Good.** The order of the right list is the order in the report, and both go out with the form.

two-lists.report.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/two-lists.css">
<style>button, input { box-sizing: border-box; min-width: 44px; min-height: 44px; font: inherit; } [data-el="lists"] { gap: 16px; } [data-el="from"], [data-el="to"] { border: 1px solid; } [data-el="head"], [data-el="none"] { padding: 8px; } [data-el="item"] { min-height: 44px; padding: 0 8px; } [data-el="item"][aria-selected="true"] { font-weight: 700; } [data-el="item"][aria-selected="true"]::before { content: "\2713\00a0"; } [aria-disabled="true"] { opacity: .6; }</style>

<form id="report">
<div data-part="two-lists" data-el="two-lists" role="group" aria-label="Columns of the report">
<div data-el="lists">
<div data-el="from">
<div data-el="head"><h2 data-el="name">Not in the report</h2><span data-el="count" data-none="{all} in all" data-text="{count} of {all} ticked">4 in all</span></div>
<ul data-el="list">
<li data-el="item" data-value="tax"><span data-el="words">Tax</span></li>
<li data-el="item" data-value="due"><span data-el="words">Due date</span></li>
<li data-el="item" data-value="phone"><span data-el="words">Phone</span></li>
<li data-el="item" data-value="note"><span data-el="words">Note</span></li>
</ul>
<p data-el="none" hidden>All of them are in the report</p>
</div>
<div data-el="ways">
<button type="button" data-el="add" data-text="{count} added">Add</button>
<button type="button" data-el="take" data-text="{count} taken out">Take out</button>
<div data-el="order">
<button type="button" data-el="up" data-one="{name} is number {at} of {all}" data-text="{count} went up">Up</button>
<button type="button" data-el="down" data-one="{name} is number {at} of {all}" data-text="{count} went down">Down</button>
</div>
</div>
<div data-el="to">
<div data-el="head"><h2 data-el="name">In the report</h2><span data-el="count" data-none="{all} in all" data-text="{count} of {all} ticked">3 in all</span></div>
<ul data-el="list">
<li data-el="item" data-value="number" aria-disabled="true"><span data-el="words">Invoice number</span></li>
<li data-el="item" data-value="customer"><span data-el="words">Customer</span></li>
<li data-el="item" data-value="sum"><span data-el="words">Sum</span></li>
</ul>
<p data-el="none" hidden>Nothing is in the report yet</p>
</div>
</div>
<p data-el="said" role="status"></p>
<input type="hidden" data-el="value" name="columns">
</div>
<button type="submit">Make the report</button> <button type="reset">As it was</button>
</form>

<script type="module">
import './lib/two-lists.js';
import { mount } from './lib/core.js';

mount(document);
document.getElementById('report').addEventListener('submit', e => {
  e.preventDefault();
  console.log('columns, in this order:', new FormData(e.target).get('columns').split('\n'));
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Two lists from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py two-lists --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`letters.js`](../try/lib/letters.js)
- [`plural.js`](../try/lib/plural.js)
- [`said.js`](../try/lib/said.js)
- [`two-lists.js`](../try/lib/two-lists.js)
- [`lib.css`](../try/lib/lib.css)
- [`two-lists.css`](../try/lib/two-lists.css)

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

- A person takes some of many things, and must see all that is chosen while they choose (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Two lists, move between them": from what is there to what is chosen)
- The order of what is chosen counts, as with the columns of a report (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Two lists, move between them": order in the target)

### Not when

- The order does not count, and a few are chosen
  
  **Then: [Multiselect](../parts/multiselect.md)**. A field with a list is a tenth as high, and says the same.
- There are seven things or fewer
  
  **Then: [Checkbox](../parts/checkbox.md)**. All of them are in view, and a tick is the whole work.
- It is about the columns of the table on this page
  
  **Then: [Own columns](../parts/own-columns.md)**. There the table changes at once, and one sees what one did.
- All of them stay, and the order alone changes
  
  **Then: [Move by hand](../parts/move-by-hand.md)**. It has one list, and one can drag.
- One must compare facts of each before one picks
  
  **Then: [Pick rows](../parts/pick-rows.md)**. It is a table with ticks: a list has one name for each.

## How to use it

### Your app gives

- Both lists as markup, in the order that a person should find them
- A name for each list, and words for each when it is empty
- The words that are said after each move, in the language of the page
- `aria-disabled` on what cannot leave its list
- What happens with the value: a form that is sent, or the listener

**The markup alone, with no script**

two-lists.html:

```html
<div data-part="two-lists" data-el="two-lists" role="group" aria-label="Columns of the invoice list">
<div data-el="lists">
<div data-el="from">
<div data-el="head"><h3 data-el="name">Not in the list</h3><span data-el="count" data-none="{all} in all" data-text="{count} of {all} ticked">2 of 5 ticked</span></div>
<input type="search" data-el="search" aria-label="Find one that is not in the list" placeholder="Find" autocomplete="off" data-text="{count} found">
<ul data-el="list">
<li data-el="item" data-value="address"><span data-el="words">Address</span></li>
<li data-el="item" data-value="due" aria-selected="true"><span data-el="words">Due date</span></li>
<li data-el="item" data-value="tax"><span data-el="words">Tax</span></li>
<li data-el="item" data-value="phone"><span data-el="words">Phone</span></li>
<li data-el="item" data-value="order" aria-selected="true"><span data-el="words">Order number</span></li>
</ul>
<p data-el="none" hidden>All of them are in the list</p>
<p data-el="nothing" hidden>Nothing has these letters</p>
</div>
<div data-el="ways">
<button type="button" data-part="button" data-sign="plus" data-el="add" data-text="{count} added">Add</button>
<button type="button" data-part="button" data-sign="minus" data-el="take" data-text="{count} taken out">Take out</button>
<div data-el="order">
<button type="button" data-part="button" data-sign="up" data-el="up" aria-label="Up" data-one="{name} is number {at} of {all}" data-text="{count} went up"></button>
<button type="button" data-part="button" data-sign="down" data-el="down" aria-label="Down" data-one="{name} is number {at} of {all}" data-text="{count} went down"></button>
</div>
</div>
<div data-el="to">
<div data-el="head"><h3 data-el="name">In the list</h3><span data-el="count" data-none="{all} in all" data-text="{count} of {all} ticked">4 in all</span></div>
<input type="search" data-el="search" aria-label="Find one that is in the list" placeholder="Find" autocomplete="off" data-text="{count} found">
<ul data-el="list">
<li data-el="item" data-value="number" aria-disabled="true"><span data-el="words">Invoice number</span></li>
<li data-el="item" data-value="customer"><span data-el="words">Customer</span></li>
<li data-el="item" data-value="sum"><span data-el="words">Sum</span></li>
<li data-el="item" data-value="state"><span data-el="words">State</span></li>
</ul>
<p data-el="none" hidden>Nothing is in the list yet</p>
<p data-el="nothing" hidden>Nothing has these letters</p>
</div>
</div>
<p data-el="said" role="status"></p>
<input type="hidden" data-el="value" name="columns">
</div>
```

## Get the most out of it

### Words

- The names of the lists say in and out of one thing: "Not in the report", "In the report"
- A name that does not begin as the one before it, for one goes there by letter
- The buttons are verbs: "Add", "Take out"

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- No drag from one list to the other
- No button that takes all: Ctrl+A does it, and with a finger one ticks each
- On a phone the two lists stand under each other, and one scrolls to see the second one
- One level: no groups in a list
- A reset knows the things that were there when the page began, and not those that came later
- With no script they are two lists that nobody can change
- No person has tested it with a screen reader

### One country of all

**Not so.** Only one can be right, so the second list and its buttons are work for nothing: a field with a search does it.

two-lists.bad-one.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/two-lists.css">
<style>button, input { box-sizing: border-box; min-width: 44px; min-height: 44px; font: inherit; } [data-el="lists"] { gap: 16px; } [data-el="from"], [data-el="to"] { border: 1px solid; } [data-el="head"], [data-el="none"] { padding: 8px; } [data-el="item"] { min-height: 44px; padding: 0 8px; } [data-el="item"][aria-selected="true"] { font-weight: 700; } [data-el="item"][aria-selected="true"]::before { content: "\2713\00a0"; } [aria-disabled="true"] { opacity: .6; }</style>

<div data-part="two-lists" data-el="two-lists" role="group" aria-label="Your country">
<div data-el="lists">
<div data-el="from">
<div data-el="head"><h2 data-el="name">All countries</h2><span data-el="count" data-none="{all} in all" data-text="{count} of {all} ticked">4 in all</span></div>
<ul data-el="list">
<li data-el="item" data-value="at"><span data-el="words">Austria</span></li>
<li data-el="item" data-value="it"><span data-el="words">Italy</span></li>
<li data-el="item" data-value="pt"><span data-el="words">Portugal</span></li>
<li data-el="item" data-value="es"><span data-el="words">Spain</span></li>
</ul>
<p data-el="none" hidden>None is left</p>
</div>
<div data-el="ways"><button type="button" data-el="add" data-text="{count} added">Add</button><button type="button" data-el="take" data-text="{count} taken out">Take out</button></div>
<div data-el="to">
<div data-el="head"><h2 data-el="name">Your country</h2><span data-el="count" data-none="{all} in all" data-text="{count} of {all} ticked">0 in all</span></div>
<ul data-el="list">

</ul>
<p data-el="none" hidden>Choose one</p>
</div>
</div>
<p data-el="said" role="status"></p>
</div>

<script type="module">
import './lib/two-lists.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Multiselect](../parts/multiselect.md), [Own columns](../parts/own-columns.md), [Move by hand](../parts/move-by-hand.md), [List to select](../parts/list-to-select.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | one stop for each list, at the item where one was, else at the first ticked one; then the searches and the buttons |
| `ArrowDown, ArrowUp` | the next item, the one before |
| `Home, End` | the first, the last |
| `PageDown, PageUp` | ten on, ten back |
| `a letter` | the next one whose name begins with it; letters that come soon are one word |
| `Space` | ticks the item, or takes the tick away |
| `Shift+Space` | ticks all from the last tick to here |
| `Shift+ArrowDown, Shift+ArrowUp` | goes there and ticks it |
| `Ctrl+Shift+Home, Ctrl+Shift+End` | ticks all from here to the first, or the last |
| `Ctrl+A, Cmd+A` | ticks all that the search shows, or takes these ticks away when all have one |
| `Enter` | in from: adds the ticked ones, or this one when none is ticked |
| `Delete, Backspace` | in to: takes them out, in the same way |
| `Alt+ArrowUp, Alt+ArrowDown` | in to: one place up, one place down |

| Gesture | What it does |
|---|---|
| press | on an item: ticks it, or takes the tick away |
| press with Shift | ticks all from the last tick to here |

- Each list is one stop of the keyboard, and says its name and that one can pick many
- After each move one hears what was done, and the count is in words
- All of it goes by key, also the order, and the focus is never lost
- A button with nothing to do keeps the focus, and says that it is off

## What it is made of

### Elements

- **two-lists**: a div with `role="group"` and a name (`aria-label` or `aria-labelledby`); it is the component
- **lists**: round the two sides and what stands between them
- **from**: a div: what is there and not chosen. In it: head, search, list, none, nothing
- **to**: the same for what is chosen, in its order
- **head**: round name and count
- **name**: a heading: it names the list
- **count**: optional: how many are ticked. `data-text` and `data-none` are its words, with {count} and {all}
- **search**: optional, in each side: a native input of type search with an `aria-label`. `data-text` and `data-one`: what is said of how many it found
- **list**: a ul
- **item**: an li with `data-value`, and words in it. `aria-selected="true"`: it is ticked. `aria-disabled="true"`: it stays in its list, and keeps its place unless others go past it
- **words**: a span in the item: its name
- **none**: a p with hidden: words for a list with nothing in it
- **nothing**: optional: with search, a p with hidden: words for a search that found nothing
- **ways**: round the buttons
- **add**: a native button: the ticked ones go over. `data-one` and `data-text`: what is said after it, with {count}
- **take**: optional: a native button, the way back. Without it nothing goes back
- **order**: optional: round up and down
- **up**: optional: a native button: the ticked ones go one place up. `data-one` can have {name}, {at} and {all}
- **down**: optional: the same, down
- **said**: a p with `role="status"`: what was done
- **value**: optional: a native input of type hidden with a name: the values that are chosen, one on each line

#### Limit

- **items**: 200
- **why**: All of them are in the page. With more: a table with ticks, or a search that asks the server

#### Layout

`two-lists.css`: beside each other with the buttons between them, and under each other in 560 px or less. Both are equally high (`--lists-high`), and each scrolls by itself

#### The rule

a tick stays while a search hides its item, the count has it, and it goes over with the others. What was added stands at the end of to; what goes back stands where it was, and one that began in to at the end of from. After a move by key the focus is on the next item that stayed, or the one before; when none stayed, on the item that went. After a button it stays on the button. While to has letters in its search nothing changes its order, for one does not see what it would go past. A reset of the form brings the lists and their ticks back to how the page began; what the app put there later stays where it is. In a fieldset that is disabled nothing changes, and a button with disabled turns off its key too. When the app draws the lists again in its listener, that is the state: the focus goes to the item with the same `data-value`. An app that puts a whole new component there gives it the same id

### States

- **rest**: as it is
- **hover**: an item, a button or a search: `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **ticked**: `item[aria-selected="true"]`
- **off**: `item[aria-disabled="true"]`: it takes the focus and no tick. A `button[aria-disabled="true"]`: nothing is ticked, or it is at the end. It keeps the focus
- **new**: `item[data-new]`: it went over with the last move
- **nothing in it**: none has no hidden, and the list has
- **none found**: nothing has no hidden
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: before it changes. "tick": {values, on}. "add" and "take": {values, value}. "up" and "down": {values, value}. All with {does}. values: the ones that go; value: all that is chosen after it, in its order. `preventDefault()` stops it

### Rules

#### The library never

- makes an item
- sorts a list
- sends the form
- asks a server for what a search finds

#### The library writes

- role, name and `aria-multiselectable` on the lists; role, `aria-selected` and tabindex on the items
- `aria-disabled` and `aria-keyshortcuts` on the buttons
- hidden on items, lists, none and nothing
- `data-new` on what went over
- the words of count and said
- the value of value, and an id on a name

#### When your app draws the state (data-controlled)

the library sends `partchange`, and draws nothing: the app writes the ticks, moves the items and writes the words

#### A theme draws

- a ticked item, in more than colour
- one that stays where it is, told from one that can be ticked
- what went over just now, in more than colour
- that a list goes on under its edge
- the edge of a search, with 3:1
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more, 24 or more when dense
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`def5ec2a`](https://github.com/apcanario/toolkit/commit/def5ec2a), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

docs/plans/ar-17/README.md, the line "Two lists, move between them", and of WAI-ARIA the pattern listbox with its example of two lists. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
