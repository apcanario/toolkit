[Navigation](../components.md#navigation)

# Foot bar

(In progress)

The three to five main places of an app, in a bar at the foot of a phone.

It works, but not each theme draws it yet.

## The component

### The four places of a bakery

**Good.** Four words that one knows, the open one is marked, and in a wide window the same places stand at the top.

foot-bar.bakery.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/count.css">
<link rel="stylesheet" href="./lib/foot-bar.css">
<style>body { margin: 0; } [data-part="foot-bar"] { border-top: 1px solid; background: Canvas; } [data-el="link"] { min-height: 60px; gap: 4px; color: inherit; text-decoration: none; } [data-el="link"][aria-current] { font-weight: 700; box-shadow: inset 0 4px; } svg { width: 24px; height: 24px; fill: none; stroke: currentColor; } [data-part="count"] { min-width: 20px; height: 20px; background: #161616; color: #fff; font-size: 14px; } main { padding: 16px; } li a { display: block; padding: 14px 0; } #wide { display: none; } @media (min-width: 900px) { [data-part="foot-bar"] { display: none; } #wide { display: flex; gap: 24px; padding: 16px; } }</style>

<nav id="wide" aria-label="Main, at the top"><a href="#today">Today</a><a href="#orders">Orders</a><a href="#stock">Stock</a><a href="#shop">Shop</a></nav>
<main>
<h1>Today</h1>
<ul>
<li><a href="#1042">Mill Bakery, twelve rye loaves</a></li>
<li><a href="#1041">Harbour School, forty rolls</a></li>
<li><a href="#1040">North Garage, two butter cakes</a></li>
<li><a href="#1039">West Clinic, twenty oat loaves</a></li>
</ul>
</main>
<nav data-part="foot-bar" data-el="foot-bar" aria-label="Main">
<ul data-el="list" role="list">
<li data-el="entry"><a data-el="link" href="#today" aria-current="page"><span data-el="mark"><svg data-own viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14v12H3zM3 9h14M7 2.500V5M13 2.500V5"/></svg></span><span data-el="words">Today</span></a></li>
<li data-el="entry"><a data-el="link" href="#orders"><span data-el="mark"><svg data-own viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.500h10v15H5zM8 7h4M8 10h4"/></svg><span data-part="count" data-el="count" data-count="3" data-one="1 new" data-text="{count} new"><span data-el="number" aria-hidden="true">3</span><span data-el="words">3 new</span></span></span><span data-el="words">Orders</span></a></li>
<li data-el="entry"><a data-el="link" href="#stock"><span data-el="mark"><svg data-own viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6.500 10 3l7 3.500v7L10 17l-7-3.500zM3 6.500l7 3.500 7-3.500M10 10v7"/></svg></span><span data-el="words">Stock</span></a></li>
<li data-el="entry"><a data-el="link" href="#shop"><span data-el="mark"><svg data-own viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8.500 4.500 3h11L17 8.500zM4.500 8.500V17h11V8.500M8.500 17v-5h3v5"/></svg></span><span data-el="words">Shop</span></a></li>
</ul>
</nav>

<script type="module">
import './lib/count.js';
import './lib/foot-bar.js';
import { mount } from './lib/core.js';

mount(document);
// an app that stays on one page says itself which place is open
const bar = document.querySelector('[data-part="foot-bar"]');
bar.addEventListener('click', e => {
  const link = e.target.closest('[data-el="link"]');
  if (!link) return;
  for (const one of bar.querySelectorAll('[aria-current]')) one.removeAttribute('aria-current');
  link.setAttribute('aria-current', 'page');
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Foot bar from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Count comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py foot-bar count --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`count.js`](../try/lib/count.js)
- [`foot-bar.js`](../try/lib/foot-bar.js)
- [`plural.js`](../try/lib/plural.js)
- [`said.js`](../try/lib/said.js)
- [`lib.css`](../try/lib/lib.css)
- [`count.css`](../try/lib/count.css)
- [`foot-bar.css`](../try/lib/foot-bar.css)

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

- People go to and fro between a few places all day, with the phone in one hand (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Foot bar": phone menu)
- The main menu at the side has no room on a phone, and its first places are used most (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Bar at the foot of a phone": the few main places of the app)

### Not when

- There are more than five places
  
  **Then: [Side nav](../parts/side-nav.md)**. Six words have no room beside each other, and in the menu they stand in groups.
- It does something and goes nowhere
  
  **Then: [Floating button](../parts/floating-button.md)**. A person who looks for a place must not send or write something.
- It shows another part of the same page
  
  **Then: [Tabs](../parts/tabs.md)**. The bar goes to another page, and the way back of the browser comes back.
- It is a window with a mouse
  
  **Then: [Top bar](../parts/top-bar.md)**. The foot is near to a thumb, and far from a mouse.

## How to use it

### Your app gives

- The places, in the order of how often people go there
- `aria-current` on the one that is open
- The number of what is new, when a person must know it
- The other menu for a wide window, and the rule that takes the bar away there

**The markup alone, with no script**

foot-bar.html:

```html
<nav data-part="foot-bar" data-el="foot-bar" aria-label="Main">
<ul data-el="list" role="list">
<li data-el="entry"><a data-el="link" href="#today" aria-current="page"><span data-el="mark"><svg data-own viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14v12H3zM3 9h14M7 2.500V5M13 2.500V5"/></svg></span><span data-el="words">Today</span></a></li>
<li data-el="entry"><a data-el="link" href="#orders"><span data-el="mark"><svg data-own viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.500h10v15H5zM8 7h4M8 10h4"/></svg><span data-part="count" data-el="count" data-count="3" data-one="1 new" data-text="{count} new"><span data-el="number" aria-hidden="true">3</span><span data-el="words">3 new</span></span></span><span data-el="words">Orders</span></a></li>
<li data-el="entry"><a data-el="link" href="#stock"><span data-el="mark"><svg data-own viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6.500 10 3l7 3.500v7L10 17l-7-3.500zM3 6.500l7 3.500 7-3.500M10 10v7"/></svg></span><span data-el="words">Stock</span></a></li>
<li data-el="entry"><a data-el="link" href="#shop"><span data-el="mark"><svg data-own viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8.500 4.500 3h11L17 8.500zM4.500 8.500V17h11V8.500M8.500 17v-5h3v5"/></svg></span><span data-el="words">Shop</span></a></li>
</ul>
</nav>
```

## Get the most out of it

### Words

- One short word for each place: "Orders", and not "Order management"
- The same word as over the page that it opens
- The count says of what: "3 new"

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- No menu in it for what has no place: the rest stands in side-nav, or on a page of its own
- A second press on the open place does not go to the top of the page
- With no script `--foot` is not there: the last row can be under it, unless the app writes one
- No person has tested it with a screen reader, and no hand on a real phone

### Signs with no words, and an act between places

**Not so.** Nobody knows what a sign alone means, nothing says where one is, and one of them is no place.

foot-bar.bad-signs.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/count.css">
<link rel="stylesheet" href="./lib/foot-bar.css">
<style>body { margin: 0; } [data-part="foot-bar"] { border-top: 1px solid; background: Canvas; } [data-el="link"] { min-height: 60px; gap: 4px; color: inherit; text-decoration: none; } [data-el="link"][aria-current] { font-weight: 700; box-shadow: inset 0 4px; } svg { width: 24px; height: 24px; fill: none; stroke: currentColor; } [data-part="count"] { min-width: 20px; height: 20px; background: #161616; color: #fff; font-size: 14px; } </style>

<nav data-part="foot-bar" data-el="foot-bar" aria-label="Main">
<ul data-el="list" role="list">
<li data-el="entry"><a data-el="link" href="#today"><span data-el="mark"><svg data-own viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14v12H3zM3 9h14M7 2.500V5M13 2.500V5"/></svg></span><span data-el="words"></span></a></li>
<li data-el="entry"><a data-el="link" href="#orders"><span data-el="mark"><svg data-own viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.500h10v15H5zM8 7h4M8 10h4"/></svg></span><span data-el="words"></span></a></li>
<li data-el="entry"><a data-el="link" href="#new"><span data-el="mark"><svg data-own viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v14M3 10h14"/></svg></span><span data-el="words"></span></a></li>
<li data-el="entry"><a data-el="link" href="#shop"><span data-el="mark"><svg data-own viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8.500 4.500 3h11L17 8.500zM4.500 8.500V17h11V8.500M8.500 17v-5h3v5"/></svg></span><span data-el="words"></span></a></li>
</ul>
</nav>

<script type="module">
import './lib/count.js';
import './lib/foot-bar.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Side nav](../parts/side-nav.md), [Top bar](../parts/top-bar.md), [Floating button](../parts/floating-button.md), [Tabs](../parts/tabs.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: each link is a stop, from the first to the last |
| `Enter` | native: goes there |

- A landmark with a name, and in it a list: a screen reader says how many places there are
- The open place is told by `aria-current`, and to the eye by a line, stronger words and a stronger sign
- What has the focus is not under the bar: the browser scrolls it clear
- With larger letters the words take two lines, and the page keeps more room free

## What it is made of

### Elements

- **foot-bar**: a nav with an `aria-label`; it is the component. As a child of the body, there the page keeps its last row clear of it
- **list**: a ul with `role="list"`, three to five places
- **entry**: an li
- **link**: a native link. `aria-current="page"` on the one that is open: the app writes it
- **mark**: in the link: round the sign, and a count when there is one
- **words**: in the link: its name, one short word. It is always seen
- **count**: optional, in mark after the sign: the component count, how many are new

#### Takes

- **`--foot-bar-most`**: how wide one place gets, 220px with none
- **contain: layout**: on a box round it: then it stands at the foot of that box and not of the window, as in a frame. What scrolls is in that box, and is not that box itself

#### Layout

`foot-bar.css`: fixed at the foot, over the whole width, with places that are equally wide. The sign is over the words, and beside them from 600 px on. Under it is the room that a phone keeps for its own line. The body that holds it gets a padding at its foot, and the page a scroll-padding, so neither the last row nor what has the focus is under it; an own one of the app wins. In a frame, and with the component in a shadow root, the app gives them to what scrolls there, with `--foot`. On paper the bar is not there

#### Order

- **mark, words**: as one reads: the sign stands over the words, or before them

#### The rule

the same places in the same order on each page, and none is ever off or away: a place with nothing in it says so itself. It is for places and not for acts: an act is the floating button. The app takes the bar away where the main menu has room at the side; then `--foot` goes too

### States

- **rest**: as it is
- **hover**: `link:hover`
- **focus**: `link:focus-visible`
- **pressed**: `link:active`
- **current**: `link[aria-current]`, but for `aria-current="false"`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **none**: a link is a link: the browser goes there. An app that stays on one page listens to the click, and then writes `aria-current`

### Rules

#### The library never

- hides the bar, or lets it go while one reads
- says which place is open
- counts what is new

#### The library writes

- `--foot` on the root of the page, or on the box that holds the bar: how high it is, with no room for the line of the phone in it

#### When your app draws the state (data-controlled)

with `data-controlled` on the component the app writes `--foot`

#### A theme draws

- an opaque ground and an edge: the page goes past under it
- the place that is open in more than its colour
- the sign with 3:1
- words on one line or on two, and none cut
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

The line "Bar at the foot of a phone" of docs/plans/ar-17/README.md. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
