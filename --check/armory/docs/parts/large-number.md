[Lists and data](../components.md#lists-and-data)

# Large number

(In progress)

One number that matters, large, with its name and how it changed.

It works, but not each theme draws it yet.

## The component

### How December went

**Good.** Each trend says against what, more late invoices are bad and say so, and the late ones lead to their list.

large-number.month.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/large-number.css">
<style>[data-el="group"] { column-gap: 20px; } [data-el="value"] { font-size: 34px; } [data-el="unit"] { font-size: 16px; }</style>

<ul data-el="group" role="list" aria-label="December in numbers">
<li data-el="place"><div data-part="large-number" data-el="large-number"><p data-el="name">Sales</p><p data-el="value">12,480 <span data-el="unit">€</span></p><p data-el="trend" data-way="up">8 % more than in November</p></div></li>
<li data-el="place"><a data-part="large-number" data-el="large-number" href="#late"><p data-el="name">Late invoices</p><p data-el="value">7</p><p data-el="trend" data-way="up" data-bad>3 more than in November, and that is too many</p></a></li>
<li data-el="place"><div data-part="large-number" data-el="large-number"><p data-el="name">Orders from the shop</p><p data-el="value" data-none>The shop opens in January</p></div></li>
</ul>

<script type="module">
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Large number from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py large-number --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`lib.css`](../try/lib/lib.css)
- [`large-number.css`](../try/lib/large-number.css)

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

- A person opens a page to see how things stand, before they look at a list (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Large number with its trend": shows one important number large, with its name and how it changed)
- The number leads to its list: seven late invoices, and a press shows them (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Large number with its trend": in a card that opens a detail)
- Some numbers come later than the page, or there is none yet (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Large number with its trend": loading, no data)

### Not when

- There are many numbers, and a person compares them
  
  **Then: [Table](../parts/table.md)**. There the digits stand under each other, and seven large numbers are none.
- The number is one of the facts of a record
  
  **Then: [Record facts](../parts/record-facts.md)**. A price is read beside the day and the customer, and none of them is louder.
- It says how much of a job is done
  
  **Then: [Progress](../parts/progress.md)**. A job has an end, and a bar shows how far it is.
- How it went over a year is the point
  
  **Then: [Chart](../parts/chart.md)**. One trend has two points in time, and a line shows all of them.

**Other components send you here when**

- One number says it, and how it stands now is the point (Rather than [Chart](chart.md): a number is read faster than an axis)
- The number is what one came for (Rather than [Count](count.md): it is large, has a name, and says which way it goes)
- There is no limit (Rather than [Used space](used-space.md): a bar needs an end)

## How to use it

### Your app gives

- The number as a person of that country reads it: Intl.NumberFormat
- The words of the trend, with what it is compared to, and its sign
- The mark for bad, for more is not always better
- Words when there is no number, or when it did not come
- A line that a screen reader hears, when one changes while a person looks and it matters

**The markup alone, with no script**

large-number.html:

```html
<ul data-el="group" role="list" aria-label="December in numbers">
<li data-el="place"><div data-part="large-number" data-el="large-number"><p data-el="name">Sales</p><p data-el="value">12,480 <span data-el="unit">€</span></p><p data-el="trend" data-way="up">8 % more than in November</p></div></li>
<li data-el="place"><a data-part="large-number" data-el="large-number" href="#late"><p data-el="name">Late invoices</p><p data-el="value">7</p><p data-el="trend" data-way="up" data-bad>3 more than in November</p></a></li>
<li data-el="place"><div data-part="large-number" data-el="large-number"><p data-el="name">Orders sent back</p><p data-el="value">4</p><p data-el="trend" data-way="down">2 fewer than in November</p></div></li>
<li data-el="place"><div data-part="large-number" data-el="large-number"><p data-el="name">Time until paid</p><p data-el="value">19 <span data-el="unit">days</span></p><p data-el="trend" data-way="same">The same as in November</p></div></li>
<li data-el="place"><div data-part="large-number" data-el="large-number" data-is="work"><p data-el="name">New customers</p><p data-el="value">On its way</p></div></li>
<li data-el="place"><div data-part="large-number" data-el="large-number"><p data-el="name">Orders from the shop</p><p data-el="value" data-none>The shop opens in January</p></div></li>
</ul>
```

## Get the most out of it

### Words

- A name of one to three words: "Late invoices"
- A trend that stands alone: "3 more than in November", and not "+3"
- A number with as few digits as one needs: "12,480 €", and not "12,480.37 €"
- Why there is none: "The shop opens in January", and no 0 and no dash

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- The words where there is no number have two or three lines: longer ones push the trends of that line down
- A number that is longer than its place breaks: give the group its wide form, or write "1.2 million"
- Three to six in one band: with more of them none is important
- Printed with no grounds the signs are gone, and the words stay
- No drawing of the way it went, and no digits that count up
- No person has tested it with a screen reader

### Signs with no words

**Not so.** "+8 %" does not say since when, and that three more late invoices are bad hangs on the red alone.

large-number.bad-signs.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/large-number.css">

<ul data-el="group" role="list" aria-label="Numbers">
<li data-el="place"><div data-part="large-number" data-el="large-number"><p data-el="name">Sales</p><p data-el="value">12,480.37</p><p data-el="trend" data-way="up">+8 %</p></div></li>
<li data-el="place"><div data-part="large-number" data-el="large-number"><p data-el="name">Late invoices</p><p data-el="value">7</p><p data-el="trend" data-way="up" data-bad>+3</p></div></li>
</ul>

<script type="module">
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Chart](../parts/chart.md), [Used space](../parts/used-space.md), [Record facts](../parts/record-facts.md), [Table](../parts/table.md), [Progress](../parts/progress.md), [State](../parts/state.md), [Count](../parts/count.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter` | on one that is a link: native. One that is no link takes no focus |

- The name, the number, its unit and its trend are heard in this order
- The sign is drawn and is not heard: the words say it
- With no colour one still sees which way is bad: that sign is a full one
- One that is a link is one stop of the keyboard, and all of it is its name
- A number that changes says nothing aloud by itself: the line of the app does

## What it is made of

### Elements

- **group**: optional: a ul with `role="list"` and a name (`aria-label`), for some of them beside each other. In it one place for each
- **place**: optional, in group: a li with one component in it and nothing else
- **large-number**: any element, as a div; it is the component. One that leads to its list is a native a, all of it
- **name**: what the number is of, in words. It stands before the number, for it is heard first
- **value**: the number, or words when there is none. `data-none`: there is no number, and it says so
- **unit**: optional, in value: what stands before or after the digits: €, days, kg
- **trend**: optional: words that say how much it changed, and against what. `data-way`: the sign beside them. `data-bad`: the way it goes is not good

#### Takes

- **`data-way`**: on trend: "up", "down" or "same". The app writes it, for the library reads no number
- **`data-bad`**: on trend: optional. More is not always better: three more late invoices are up, and bad
- **`data-is`**: on the component, optional: "work", while the number is on its way. Its words stand in value: "On its way", and the app takes the old trend out
- **`data-wide`**: on group, optional: numbers of eight digits and more. Fewer stand beside each other

#### Layout

`large-number.css`: as many beside each other as have room, all of one width; the names, the numbers and the trends of a line stand at one height each

#### Roles

none of its own: its words are read in their place, the name first. One that changes while a person looks says nothing by itself: a clock that is heard each second is noise. When a new number matters, a line with `role="status"` that was in the page before says it one time

### States

- **rest**: as it is
- **hover**: `:hover`, when it is a link
- **focus**: `:focus-visible`, when it is a link
- **pressed**: `:active`, when it is a link
- **up**: `trend[data-way="up"]`
- **down**: `trend[data-way="down"]`
- **the same**: `trend[data-way="same"]`
- **up and bad**: `trend[data-way="up"]``[data-bad]`
- **down and bad**: `trend[data-way="down"]``[data-bad]`
- **on its way**: `[data-is="work"]`
- **no value**: `value[data-none]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller

### Events

None.

### Rules

#### The library never

- has code for it: the contract is this file and its layout
- counts, rounds or writes a number
- says if more is good or bad: the app does, with `data-bad` and in words

#### A theme draws

- the digits larger than all that is round them
- a sign for each way, with a form of its own, also for the two that are bad, so that the five are told with no colour
- the sign at 3:1 against the ground, the words at 4.5:1
- no number, and a number on its way: words in the size of a text, in a place as high as a number
- one that is a link: told from one that is none, a focus mark with 3:1, a hit area of 44 by 44 px or more

### Status

- **State**: (In progress)
- **Since**: [`ec672f65`](https://github.com/apcanario/toolkit/commit/ec672f65), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Large number with its trend" of docs/plans/ar-17/README.md. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
