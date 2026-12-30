[Navigation](../components.md#navigation)

# Breadcrumbs

(In progress)

Where a page stands in an app, and the way back up, in one line over its heading.

It works, but not each theme draws it yet.

## The component

### The way up from an invoice

**Good.** Make the window narrow: the first step and the last two stay, and the others are one tap away.

breadcrumbs.record.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/breadcrumbs.css">
<style>
[data-el="step"] + [data-el="step"]::before { content: "/" / ""; padding: 0 8px; }
[data-el="link"], [data-el="here"] { line-height: 44px; }
[data-el="open"] { min-width: 44px; min-height: 44px; }
</style>

<nav data-part="breadcrumbs" data-el="breadcrumbs" aria-label="Breadcrumb">
<ol data-el="path">
<li data-el="step"><a data-el="link" href="#tern">Tern</a></li>
<li data-el="step"><button type="button" data-el="open" popovertarget="between" aria-label="2 steps between" aria-expanded="false" data-away>…</button>
<ol data-el="fold" id="between">
<li data-el="step"><a data-el="link" href="#customers">Customers</a></li>
<li data-el="step"><a data-el="link" href="#mill">Mill Bakery</a></li>
</ol></li>
<li data-el="step"><a data-el="link" href="#invoices">Invoices</a></li>
<li data-el="step"><span data-el="here" aria-current="page">Invoice 1042</span></li>
</ol>
</nav>
<h1>Invoice 1042</h1>
<p>Make the window narrow, and the steps in the middle fold.</p>

<script type="module">
import './lib/breadcrumbs.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Breadcrumbs from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py breadcrumbs --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`breadcrumbs.js`](../try/lib/breadcrumbs.js)
- [`hang.js`](../try/lib/hang.js)
- [`markup.js`](../try/lib/markup.js)
- [`plural.js`](../try/lib/plural.js)
- [`lib.css`](../try/lib/lib.css)
- [`breadcrumbs.css`](../try/lib/breadcrumbs.css)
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

- A record stands three levels down or more, and a person came to it from a search or from a link (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Breadcrumbs": row of links that shows where the page is and lets a person go back up)
- A person goes from one record up to its list, or to what the list belongs to (A pattern of [WAI-ARIA: breadcrumb](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/))

### Not when

- The app has one level of pages
  
  **Then: Nothing here**. The main menu says already where one is; one link back is enough.
- It shows how far a person is in a row of steps
  
  **Then: [Ladder](../parts/ladder.md)**. Those steps are done one after the other; these stand one in the other.
- It leads to the page before and the page after
  
  **Then: [Pager](../parts/pager.md)**. That way goes on, and this one goes up.
- It is the way between the main pages
  
  **Then: [Side nav](../parts/side-nav.md)**. This line has only what stands over the page.

## How to use it

### Your app gives

- A name for the line
- A link for each level, from the top of the app down, always in the same order
- The number of steps in the name of the button: "2 steps between"
- An id on the list in the middle, when there are more than three steps

**The markup alone, with no script**

breadcrumbs.html:

```html
<nav data-part="breadcrumbs" data-el="breadcrumbs" aria-label="Breadcrumb">
<ol data-el="path">
<li data-el="step"><a data-el="link" href="#tern">Tern</a></li>
<li data-el="step"><button type="button" data-el="open" popovertarget="between" aria-label="2 steps between" aria-expanded="false" data-away></button><ol data-el="fold" id="between">
<li data-el="step"><a data-el="link" href="#customers">Customers</a></li>
<li data-el="step"><a data-el="link" href="#mill">Mill Bakery</a></li>
</ol></li>
<li data-el="step"><a data-el="link" href="#invoices">Invoices</a></li>
<li data-el="step"><span data-el="here" aria-current="page">1042</span></li>
</ol>
</nav>
```

## Get the most out of it

### Words

- The name of the page that the link leads to, as its heading says it
- The first step has the name of the app

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- The middle folds in one go and not step by step
- A name that is cut has no way to be read whole in the line: the heading of the page has it
- Before the script runs it takes as many lines as it needs
- No person has tested it with a screen reader

### The pages that a person has seen

**Not so.** It tells the history, which the browser has, and not the place; the signs between the steps are read aloud, and the last step is a link to the page that is open already.

breadcrumbs.bad-visited.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/breadcrumbs.css">

<nav data-part="breadcrumbs" data-el="breadcrumbs">
<ol data-el="path">
<li data-el="step"><a data-el="link" href="#search">Search</a> &gt;&nbsp;</li>
<li data-el="step"><a data-el="link" href="#1041">Invoice 1041</a> &gt;&nbsp;</li>
<li data-el="step"><a data-el="link" href="#search">Search</a> &gt;&nbsp;</li>
<li data-el="step"><a data-el="link" href="#1042">Invoice 1042</a></li>
</ol>
</nav>
<h1>Invoice 1042</h1>

<script type="module">
import './lib/breadcrumbs.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Page head](../parts/page-head.md), [Side nav](../parts/side-nav.md), [Top bar](../parts/top-bar.md), [Pager](../parts/pager.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: each link and the button, and into the open box |
| `Enter` | native: follows a link; on the button as Space |
| `Space` | native, on the button: opens and closes the box |
| `Escape` | closes the box, and the focus goes back to its button |

- A screen reader finds it as a region with a name, and hears how many steps there are
- The last step is said as the current page
- The signs between the steps are not read
- Each link is in the page one time, folded or not

## What it is made of

### Elements

- **breadcrumbs**: a native nav with a name (`aria-label="Breadcrumb"`). It is the component
- **path**: an ol in it: the steps from the top of the app down to this page
- **step**: an li, 2 or more, each with one link, or with the open button and the fold
- **link**: a link to a page over this one, 1 or more
- **here**: optional: the page that is open, last, with `aria-current="page"`: a span, or a link. It can be left out when the heading of the page says it right under the line
- **open**: optional: a native button with `popovertarget="<id>"` of the fold, and `data-away` in the markup. It has a name with the number: "2 steps between". It is there when the middle is folded
- **fold**: optional: an ol with an id beside the open button: the steps between the first one and the last two. With no button it stays in the line

#### Layout

`breadcrumbs.css`: one line, as wide as the page lets it be. Before the script runs: as many lines as it needs

#### The rule

the middle folds in one go, so the first step and the last two stay. The fold is one element in both places, so each link stands in the page one time. When what has the focus is folded, the focus goes to the button, and back when there is room. An open box closes when the line gets another width, and when a person takes a link in it, also when the app takes the click (preventDefault)

### States

- **rest**: as it is
- **hover**: `link:hover`, `open:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **current**: `[data-el="here"]`
- **all fits**: no `fold[popover]`; open has `data-away`
- **folded**: `fold[popover]`; open has no `data-away`
- **open**: `fold:popover-open`; `aria-expanded="true"` at its button
- **cut**: `[data-cut]`: folded and still no room. The last step ends with three dots and keeps 4em, then the one over it is cut; the first one has 40% of the line at most
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {open}, at the fold, before its box opens and before it closes. `preventDefault()` stops the opening
- **click**: native, at each link

#### Calls

- **`make(words)`**: the line from its pages, with this markup, for you to put into the page: name, that of the line, and steps, the pages over this one, the top one first, each {words, href}. Optional: here, the name of this page; between, the name of the button for the steps in the middle, as "{count} steps between", or a form for each plural of the language of the page, as {one, other}. With no between nothing folds. Each word goes in as text, never as HTML, and an href with another scheme than http, https, mailto, tel or that of your page, as javascript:, is left out

```js
import { make } from './lib/breadcrumbs.js';
```

### Rules

#### The library never

- makes a node by itself, or moves one: `make()` makes it, when your app calls it
- reads the address of the page
- folds what has no button

#### The library writes

- `data-row` on the component, and `data-cut` when the words have no room
- `data-asks` on it, for the moment in which it measures
- popover on the fold when it has no room
- `data-away` and `aria-expanded` on the button
- left, top, `--hang-wide`, `--hang-high`, `--hang-at` and `data-hangs` on the open box

#### When your app draws the state (data-controlled)

the app writes all of these, and so it decides what is folded. The library finds the place of an open box, hears Escape and gives the focus back

#### A theme draws

- a sign between two steps, which is not read: a shape, or content with an empty alternative
- the last step, that it is no link and the place where one is
- the box of the fold: `fold[popover]`; a ground, an edge, a padding, and no place
- a hit area of 44 by 44 px or more, 24 or more when dense
- a focus mark with 3:1 against the ground
- text at 4.5:1
- no wrap in the line
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`ab3b47f0`](https://github.com/apcanario/toolkit/commit/ab3b47f0), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Breadcrumbs" of docs/plans/ar-17/README.md, and the pattern breadcrumb of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
