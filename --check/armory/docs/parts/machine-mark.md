[Reading and media](../components.md#reading-and-media)

# Machine mark

(In progress)

A mark on words or a value that a machine made. A press opens how it came to them, and how wrong they can be.

It works, but not each theme draws it yet.

## The component

### A summary, and one value

**Good.** One sees which words are the machine's, and the box says what it read. When a person writes over the value the mark goes.

machine-mark.week.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/machine-mark.css">
<style>[data-el="made"]::before { content: ""; position: absolute; inset-block: 0; inset-inline-start: 0; border-inline-start: 4px dashed; } [data-el="line"] { gap: 8px; margin-top: 16px; } [data-el="opener"], input { min-width: 44px; min-height: 44px; box-sizing: border-box; font: inherit; } [data-small] [data-el="opener"]::before { content: "M"; } [popover] { width: 300px; padding: 12px; }</style>

<section data-el="made" aria-labelledby="week">
<h2 data-el="title" id="week">The week in two lines</h2>
<p data-el="words">Flour costs 12 percent more than last year. Rye bread sold best on Friday.</p>
<div data-part="machine-mark" data-el="machine-mark">
<button type="button" data-el="opener" popovertarget="week-mark">Written by a machine</button>
<div data-el="box" id="week-mark" popover>
<p data-el="text">A machine read 14 invoices and the sales of 6 days, and wrote these lines. It can be wrong: look at the numbers before you use them.</p>
</div>
</div>
</section>
<div data-el="line">
<label for="sales">Sales in January</label> <input id="sales" value="48,200" autocomplete="off">
<div data-part="machine-mark" data-el="machine-mark" data-small id="mark">
<button type="button" data-el="opener" popovertarget="sales-mark" aria-label="Machine: how it came to 48,200"></button>
<div data-el="box" id="sales-mark" popover>
<p data-el="text">Worked out by a machine from the last three Januaries. Most years it is wrong by up to 4,000.</p>
</div>
</div>
</div>

<script type="module">
import './lib/machine-mark.js';
import { mount } from './lib/core.js';

mount(document);
// what a person writes is theirs: the mark goes
document.getElementById('sales').addEventListener('input', () => { document.getElementById('mark').hidden = true; });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Machine mark from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py machine-mark --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`hang.js`](../try/lib/hang.js)
- [`machine-mark.js`](../try/lib/machine-mark.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)
- [`machine-mark.css`](../try/lib/machine-mark.css)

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

- A machine wrote a summary, and a person may send it on as their own (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Machine mark": a machine wrote this)
- One value among others is a guess of a machine, and the others were counted (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Mark on what a machine wrote": says that a machine wrote or worked out a value, and opens an explanation)

### Not when

- Each fact of an answer has a source that one can open
  
  **Then: [Cited answer](../parts/cited-answer.md)**. There each fact leads to its own place; this mark is for the whole.
- A person watches a machine at its work, step by step
  
  **Then: [Work steps](../parts/work-steps.md)**. It shows what goes on now; this mark says who made what is done.
- A word needs an explanation, and no machine is in it
  
  **Then: [Help button](../parts/help-button.md)**. This sign has one meaning, and it is lost when it stands for help too.
- A plain sum or a sort
  
  **Then: Nothing here**. It is always right, and a mark on each number is soon not seen any more.

## How to use it

### Your app gives

- The knowledge that a machine made it, and since when
- What it was made from, and how wrong it can be, in the box
- The end of the mark: when a person writes over it, take it away
- For a small one an `aria-label` that says what it opens

**The markup alone, with no script**

machine-mark.html:

```html
<section data-el="made" aria-labelledby="week-title">
<h3 data-el="title" id="week-title">The week in two lines</h3>
<p data-el="words">Flour costs 12 percent more than last year. Rye bread sold best on Friday.</p>
<div data-part="machine-mark" data-el="machine-mark">
<button type="button" data-el="opener" popovertarget="week-mark">Written by a machine</button>
<div data-el="box" id="week-mark" popover>
<p data-el="text">A machine read the numbers of the week and wrote these lines. It can be wrong: look at the numbers before you use them.</p>
<dl data-el="facts">
<div data-el="fact"><dt data-el="name">Made from</dt><dd data-el="value">14 invoices, 6 days of sales</dd></div>
<div data-el="fact"><dt data-el="name">Made on</dt><dd data-el="value">28 December, 06:00</dd></div>
<div data-el="fact"><dt data-el="name">Checked by</dt><dd data-el="value">Nobody yet</dd></div>
</dl>
<a data-el="link" href="#week-title">See the 14 invoices</a>
</div>
</div>
</section>
<div data-el="line">
<span data-el="words">Sales in January: 48,200</span>
<div data-part="machine-mark" data-el="machine-mark" data-small>
<button type="button" data-el="opener" popovertarget="sales-mark" aria-label="Machine: how it came to 48,200"></button>
<div data-el="box" id="sales-mark" popover>
<p data-el="text">Worked out by a machine from the last three Januaries. Most years it is wrong by up to 4,000.</p>
</div>
</div>
</div>
```

## Get the most out of it

### Words

- The button says who and what, in up to four words: "Written by a machine", "Counted by a machine"
- The box says it so that one can check it: "Made from: 14 invoices", and not "made with care"
- How wrong it can be, with a number where there is one: "Most years it is wrong by up to 4,000"

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- Words that are copied into another program lose the mark
- One mark for a table is better than one in each row: each is one more stop for a person with a keyboard
- With no script the box opens still, and does not hang at its button
- No person has tested it with a screen reader

### A mark that says nothing more

**Not so.** "Made with a clever machine" is no answer: nobody knows what it read, or if one can trust it.

machine-mark.bad-empty.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/machine-mark.css">
<style>button { min-width: 44px; min-height: 44px; font: inherit; } [popover] { width: 260px; padding: 12px; }</style>

<p data-el="words">Flour costs 12 percent more than last year.</p>
<div data-part="machine-mark" data-el="machine-mark">
<button type="button" data-el="opener" popovertarget="empty-mark">Clever</button>
<div data-el="box" id="empty-mark" popover>
<p data-el="text">Made with a clever machine.</p>
</div>
</div>

<script type="module">
import './lib/machine-mark.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Cited answer](../parts/cited-answer.md), [Work steps](../parts/work-steps.md), [Help button](../parts/help-button.md), [State](../parts/state.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | native, on the button: opens and closes the box. The focus stays at the button |
| `Tab` | into the box when something in it takes the focus, and on from there. When the focus goes on, the box closes, also when it has words alone |
| `Escape` | closes the box, and nothing that is under it; the focus goes back to the button. A link in it closes it too |

- The mark is a button with words, so a screen reader hears that a machine made it
- The words of the box stand right after the button: a screen reader says that it is open, and reads them next
- It needs no hover, and stays until a person has read it
- The strip at the edge is drawn and is not heard: the button says it

## What it is made of

### Elements

- **machine-mark**: any element that can hold a div; it is the component. It stands in or right after what the machine made. In a p take a span for it and for its box, and only spans in the box
- **opener**: a native button. Its words say who made it: "Written by a machine". With `data-small` on the component it has no words, and an `aria-label` that says what it opens: "Machine: how it came to 48,200"
- **box**: a native popover right after the button: the attribute popover, with no value
- **text**: what the machine did, from what, and how wrong it can be: two or three sentences
- **facts**: optional: a native dl with the facts of it. Anything else can stand in the box too, and is the app's
- **fact**: optional: in facts: a div round one name and its value
- **name**: optional: a dt: "Made from", "Made on", "Checked by"
- **value**: optional: a dd
- **link**: optional: a native link to what it was made from
- **made**: optional: round words that a machine made, with the mark in it: it gets a strip along its edge
- **title**: optional: in made: a native heading
- **words**: in made or in line: what the machine made
- **line**: optional: round one value and its mark

#### Takes

- **`data-small`**: optional, on the component: the sign alone, for one value in a line
- **`data-side`**: optional, on the box: "over" or "beside". With none it is under the button
- **`data-from`**: optional, on the box: "end". It ends where the button ends

#### Layout

`machine-mark.css`: the place of the strip, and the line of a value. `hang.css`: the box is fixed, as wide and as high as its room at the most, and scrolls when it is higher

#### The rule

it says who made the thing and opens how it came to it, and does nothing else: a button that makes it anew is another one. When a person writes over the words or the value, they are the person's, and the app takes the mark away

### States

- **rest**: as it is
- **hover**: `opener:hover`
- **focus**: `:focus-visible`
- **pressed**: `opener:active`
- **small**: `[data-small]`: the sign alone
- **closed**: `box:not(:popover-open)`
- **open**: `box:popover-open`; at the button `aria-expanded="true"`
- **opening**: @starting-style
- **closing**: transition-behavior: allow-discrete
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {open}, at the box, before it opens and before it closes. `preventDefault()` stops the opening; a close cannot be stopped

### Rules

#### The library never

- knows if a machine made it: the app says so
- opens it on hover or on focus
- moves the focus when it opens
- makes a node, or writes a word

#### The library writes

- `aria-expanded` and `aria-controls` on the button
- popovertarget on the button and an id on the box, where one is missing
- role note on the box
- left, top, `--hang-wide`, `--hang-high` and `--hang-at` on the box
- `data-hangs`: the side that it took: under, over, left or right

#### When your app draws the state (data-controlled)

`data-controlled` on the box: the browser has the state, and the app writes the ids, the role, `aria-controls` and `aria-expanded`. The library finds the place of the box, hears Escape, closes it when the focus goes on, and gives the focus back

#### A theme draws

- one sign for all that a machine made, with 3:1, and the same sign small and with words
- what is made by a machine told from the rest with no colour
- a hit area of 44 by 44 px or more, 24 or more when dense
- that its box is open, in more than its colour
- the box: a ground, an edge that tells it from the page, a padding and a width; no place, no greatest height and no overflow
- a focus mark with 3:1 against the ground
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`0c2eb12b`](https://github.com/apcanario/toolkit/commit/0c2eb12b), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

The line "Mark on what a machine wrote" of docs/plans/ar-17/README.md, and the pattern disclosure of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
