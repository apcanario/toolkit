[Lists and data](../components.md#lists-and-data)

# Record facts

(In progress)

All that is known of one thing, as names with their values: one customer, one order.

It works, but not each theme draws it yet.

## The component

### One invoice

**Good.** The title says which one, what is not there says so in words, and the long value has its own line.

record-facts.invoice.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/record-facts.css">
<style>[data-el="facts"] { column-gap: 20px; row-gap: 12px; } [data-el="name"] { font-size: 14px; }</style>

<section data-part="record-facts" data-el="record-facts" aria-labelledby="which">
<div data-el="head">
<h2 data-el="title" id="which">Invoice 1042</h2>
<a data-el="act" href="#change">Change</a>
</div>
<dl data-el="facts">
<div data-el="fact"><dt data-el="name">Customer</dt><dd data-el="value"><a href="#mill">Mill Bakery</a></dd></div>
<div data-el="fact"><dt data-el="name">Day</dt><dd data-el="value"><time datetime="2026-03-04">4 March 2026</time></dd></div>
<div data-el="fact"><dt data-el="name">Weight</dt><dd data-el="value">12 kg</dd></div>
<div data-el="fact"><dt data-el="name">Paid on</dt><dd data-el="value" data-none>Not paid yet</dd></div>
<div data-el="fact" data-wide><dt data-el="name">For what</dt><dd data-el="value">Oven mitts, four trays and the long shelf for the shop window</dd></div>
</dl>
</section>

<script type="module">
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Record facts from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py record-facts --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`lib.css`](../try/lib/lib.css)
- [`record-facts.css`](../try/lib/record-facts.css)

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

- A person opens one record and reads its facts: when, how much, who (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "The facts of one record": the facts of one record as pairs of a name and a value)
- Some facts are not known yet, and one is long (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "The facts of one record": empty value, long value that takes more columns)

### Not when

- There are many things with one fact each
  
  **Then: [Row](../parts/row.md)**. A list is read from top to bottom.
- A person compares two records or more
  
  **Then: [Table](../parts/table.md)**. There the same fact stands in one column.
- A person changes the facts
  
  **Then: [Form](../parts/form.md)**. A field looks like one that can be written in; this is only read.
- The names are words that need an explanation
  
  **Then: [Glossary](../parts/glossary.md)**. There a word is looked up in the middle of a text.

**Other components send you here when**

- The number is one of the facts of a record (Rather than [Large number](large-number.md): a price is read beside the day and the customer, and none of them is louder)

## How to use it

### Your app gives

- A title that says which record: "Invoice 1042"
- The facts in the order of what a person asks first
- Words for a value that is not there: "Not paid yet"
- The mark for a long value, so that it has the whole line

**The markup alone, with no script**

record-facts.html:

```html
<section data-part="record-facts" data-el="record-facts" aria-labelledby="record-title">
<div data-el="head">
<h3 data-el="title" id="record-title">Invoice 1042</h3>
<button type="button" data-part="button" data-el="act">Change</button>
</div>
<dl data-el="facts">
<div data-el="fact"><dt data-el="name">Customer</dt><dd data-el="value">Mill Bakery</dd></div>
<div data-el="fact"><dt data-el="name">Day</dt><dd data-el="value">4 March 2026</dd></div>
<div data-el="fact"><dt data-el="name">Price</dt><dd data-el="value">240.00</dd></div>
<div data-el="fact"><dt data-el="name">Paid on</dt><dd data-el="value" data-none>Not paid yet</dd></div>
<div data-el="fact" data-wide><dt data-el="name">For what</dt><dd data-el="value">Oven mitts, four trays and the long shelf for the shop window</dd></div>
</dl>
</section>
```

## Get the most out of it

### Words

- A name of one to three words, with no colon: "Paid on"
- A value as a person says it: "4 March 2026", and the unit with the number
- No dash and no "N/A" for what is not there: say why, or what is still to come

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- It has as many columns as have room: an app cannot ask for a number of them
- No groups in one list: take two of it, each with its title
- Nothing folds away: with more than about twenty facts take some of them out
- No person has tested it with a screen reader

### Dashes

**Not so.** A dash is not heard, and nobody knows if the bill is not paid or if the app does not know it.

record-facts.bad-dashes.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/record-facts.css">

<div data-part="record-facts" data-el="record-facts">
<dl data-el="facts">
<div data-el="fact"><dt data-el="name">Customer:</dt><dd data-el="value">Mill Bakery</dd></div>
<div data-el="fact"><dt data-el="name">Paid on:</dt><dd data-el="value">-</dd></div>
<div data-el="fact"><dt data-el="name">Weight:</dt><dd data-el="value">12</dd></div>
</dl>
</div>

<script type="module">
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Row](../parts/row.md), [Table](../parts/table.md), [Form](../parts/form.md), [Card](../parts/card.md), [Work table](../parts/work-table.md), [Copy](../parts/copy.md), [Large number](../parts/large-number.md), [History](../parts/history.md)

## Keys and access

- A screen reader hears a name and its value together, and how many facts there are
- A person who goes by key stops at its action and at a link in a value, and at nothing else
- The order that is heard is the order that is seen

## What it is made of

### Elements

- **record-facts**: any element; it is the component. A section with `aria-labelledby`, or a div
- **head**: optional: holds title and act
- **title**: optional: a native heading of the level that the place has
- **act**: optional: one native button or link, for what a person does with the record
- **facts**: a native dl
- **fact**: a div in it, one for each fact. `data-wide`: it takes the whole width, for a long value
- **name**: a native dt
- **value**: a native dd: words, a number, a time, a link. `data-none`: there is no value, and it says so in words

#### Takes

- **`data-names`**: optional: "side": the names stand at the side of the values and not over them

#### Layout

`record-facts.css`: as many columns as have room, four at most (three with the names at the side)

#### Order

- **name, value**: as one reads: the name is over the value or at its start
- **fact**: as one reads, line after line

#### Roles

those of dl, dt and dd: a name and its value are heard together

### States

- **rest**: as it is
- **no value**: `value[data-none]`
- **names at the side**: `[data-names="side"]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller

### Events

None.

### Rules

#### The library never

- has code for it: the contract is this file and its layout
- cuts a value
- writes a word for a value that is not there

#### A theme draws

- the name so that it is told from the value in more than its colour
- which value is of which name, also with a value of three lines
- a gap between two columns of 4 % of the width at most
- no value: told from a value, and still 4.5:1
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`13ff370b`](https://github.com/apcanario/toolkit/commit/13ff370b), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "The facts of one record" of docs/plans/ar-17/README.md. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
