[Navigation](../components.md#navigation)

# Skip link

(In progress)

The first link of a page: by keyboard it leads past the navigation to the content.

It works, but not each theme draws it yet.

## The component

### A page with a menu at its side

**Good.** The first stop of the keyboard shows the link, and the next thing after the jump is in the list of orders and not in the menu.

skip-link.side-menu.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/skip-link.css">
<link rel="stylesheet" href="./lib/side-nav.css">
<style>
[data-part="skip-link"] { padding: 14px 20px; background: #000; color: #fff; }
.page { display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 24px; }
/* as high as its rows, and not as the window: an example has no window of its own */
#menu:not([popover]) { height: auto; }
</style>

<a data-part="skip-link" data-el="skip-link" href="#content">To the orders</a>
<div class="page">
<nav data-part="side-nav" data-el="side-nav" id="menu" aria-label="Main">
<button type="button" data-el="rail" aria-expanded="true"><span data-el="sign" aria-hidden="true"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor"><path d="M3 3.5h14v13H3zM8 3.5v13"/></svg></span> <span data-el="words">Menu</span></button>
<button type="button" data-el="close">Close</button>
<ul data-el="list">
<li data-el="entry"><a data-el="link" href="#today"><span data-el="sign" aria-hidden="true"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor"><path d="M3 5h14v12H3zM3 9h14M7 2.5V5M13 2.5V5"/></svg></span> <span data-el="words">Today</span></a></li>
<li data-el="entry"><a data-el="link" href="#orders" aria-current="page"><span data-el="sign" aria-hidden="true"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor"><path d="M5 2.5h10v15H5zM8 7h4M8 10h4"/></svg></span> <span data-el="words">Orders</span></a></li>
</ul>
</nav>
<main data-el="content" id="content">
<h1>Orders</h1>
<p><a href="#order-114">Order 114, oats</a></p>
<p><a href="#order-115">Order 115, rye</a></p>
</main>
</div>

<script type="module">
import './lib/skip-link.js';
import './lib/side-nav.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Skip link from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Side nav comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py skip-link side-nav --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`hang.js`](../try/lib/hang.js)
- [`side-nav.js`](../try/lib/side-nav.js)
- [`skip-link.js`](../try/lib/skip-link.js)
- [`skip.js`](../try/lib/skip.js)
- [`tooltip.js`](../try/lib/tooltip.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)
- [`side-nav.css`](../try/lib/side-nav.css)
- [`skip-link.css`](../try/lib/skip-link.css)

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

- A page has a menu at its side, or a head with links, before its content (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-28/README.md), Skip link: a page whose navigation comes first)
- Pages of a site begin with the same links (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-28/README.md), Skip link: the rule 2.4.1 of WCAG)

### Not when

- The page has a `top-bar`
  
  **Then: [Top bar](../parts/top-bar.md)**. That bar has such a link in it as one of its elements, and two would say the same.
- A list of the headings of a long text
  
  **Then: [Contents](../parts/contents.md)**. It is seen by all, and leads to more than one place.
- The content is the first thing in the page
  
  **Then: Nothing here**. There is nothing to jump past, and one more stop costs a press.
- A way back to the start of a long page
  
  **Then: The native `<a>`**. That link is for all, so it is always seen.

## How to use it

### Your app gives

- Its place: the first thing in the body, before a bar or a menu
- An id on the content, as a rule on the one main of the page
- scroll-padding-top on html, as high as a bar that sticks: else the head of the content is under the bar
- To get the most out of it: let main begin with the heading of the page, so that this is what one hears after the jump
- To get the most out of it: in an app that draws a new page without a load, give the focus to that heading yourself, and not to this link

**The markup alone, with no script**

skip-link.html:

```html
<a data-part="skip-link" data-el="skip-link" href="#orders">To the content</a>
<div data-el="content" id="orders">The content of the page</div>
```

## Get the most out of it

### Words

- What one comes to: "To the content"; or the thing itself: "To the orders"
- The same words on each page of a site
- No "click here", and no "skip navigation" alone: it says what one leaves and not where one goes

### Limits

- No app has it yet, and four themes draw it: rcl, esc, portfolio and grv
- A page has one: for two places, as the content and a search, put a second landmark into the page and no second link
- It does not know if the id is there: with a wrong one it does nothing
- A dialog that is open lies over it
- Only tried in Chromium; Safari on a Mac goes to links by keyboard only when a setting of it is on
- No person has tested it with a screen reader

### A link after the menu

**Not so.** A person has gone through all links of the menu when it comes, and there is nothing left to jump past.

skip-link.bad-place.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/skip-link.css">
<style>[data-part="skip-link"] { padding: 14px 20px; background: #000; color: #fff }</style>

<nav aria-label="Pages"><a href="#today">Today</a> <a href="#orders">Orders</a> <a href="#people">People</a></nav>
<a data-part="skip-link" data-el="skip-link" href="#content">To the content</a>
<main data-el="content" id="content"><h1>Orders</h1></main>

<script type="module">
import './lib/skip-link.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Top bar](../parts/top-bar.md), [Side nav](../parts/side-nav.md), [Contents](../parts/contents.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | the first one in the page brings the focus here, and shows it; the next one goes on into the navigation. After Enter it goes on in the content |
| `Enter` | the focus goes to the content, and the page with it |

- A person with a keyboard comes to the content with two presses, on each page
- The focus moves too, so a screen reader reads on from there
- It is seen as long as it has the focus, over all that sticks to the start of the page

## What it is made of

### Elements

- **skip-link**: a native link to the id of the content (`href="#content"`), the first thing in the page that takes the focus. It is the component
- **content**: not of the component: what the link names, as a rule a native main with that id. It needs no tabindex

#### Layout

`skip-link.css`: over the start of the page, on top of a bar that stays there. It takes no room

#### The rule

the focus goes to the content, and not only the page: else the next Tab would be back in the navigation. The head of the content stands under a bar that sticks when the page gives scroll-padding-top, as `top-bar.css` does. A key held with the press (a new tab) stays with the browser. Before the script runs the link is the browser's own

### States

- **rest**: not seen, and a screen reader finds it
- **hover**: `:hover`, while it has the focus
- **focus**: `:focus`: it is seen, also after a script gave it the focus
- **pressed**: `:active`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **click**: native. `preventDefault()` leaves the jump to the app

### Rules

#### The library never

- makes the link
- writes the address of the page anew
- finds the content by itself: the link names it

#### The library writes

- `tabindex="-1"` on the content, at the first jump, when it has none

#### When your app draws the state (data-controlled)

nothing to draw: the same with `data-controlled`

#### A theme draws

- a ground and an ink that stand out of what is under it, in light and in dark: text at 4.5:1
- a focus mark with 3:1 against its ground
- a hit area of 44 by 44 px or more, 24 or more when dense
- no opacity and no place: these are the library's

### Status

- **State**: (In progress)
- **Since**: [`f57221d6`](https://github.com/apcanario/toolkit/commit/f57221d6)
- **Tested by a person with a screen reader**: Not yet

**Where it comes from**

Technique G1 of WCAG 2.2, and the comparison with other kits of 28 December 2026 (AR-24.9): Carbon has it. The element `skip` of `top-bar` did the same before, for that bar alone

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
