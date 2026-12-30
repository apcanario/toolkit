[Navigation](../components.md#navigation)

# Contents

(Done)

A list of links to the places of one page, that marks the place where a person reads.

It works, each theme draws it, and no change is planned.

## The component

### On this page

**Good.** Scroll, and the mark goes along; the links work with no script.

contents.on-this-page.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<style>
body { display: grid; grid-template-columns: 160px 1fr; gap: 24px; }
nav a { display: block; padding: 10px 0 10px 10px; border-left: 3px solid transparent; }
nav a[aria-current] { border-left-color: currentColor; font-weight: 700; }
main { height: 20rem; overflow: auto; }
section { min-height: 20rem; }
</style>

<nav data-part="contents" data-el="contents" data-follow aria-label="On this page">
<a data-el="link" href="#take">Take the files</a>
<a data-el="link" href="#write">Write the markup</a>
<a data-el="link" href="#draw">Draw it</a>
</nav>
<main tabindex="0" aria-label="The text">
<section><h2 id="take">Take the files</h2><p>One command brings them, with a lock.</p></section>
<section><h2 id="write">Write the markup</h2><p>A name on the component, a name on each element.</p></section>
<section><h2 id="draw">Draw it</h2><p>The state is in attributes.</p></section>
</main>

<script type="module">
import './lib/contents.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Contents from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py contents --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`contents.js`](../try/lib/contents.js)
- [`lib.css`](../try/lib/lib.css)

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

- A long page has headings, and a person jumps between them (Seen in [2026-12-23-components.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/2026-12-23-components.md), The page: breadcrumbs, contents: sees the place; jumps to a heading)
- The list stands beside the text and goes with it (Seen in [learning kit/shell.js](https://github.com/apcanario/learning/blob/9daef92/kit/shell.js): `inView()` and `barState()`, the outline of a unit while the whole unit scrolls)

### Not when

- The links go to other pages
  
  **Then: [Drawer](../parts/drawer.md)**. This component measures places of the page that is shown.
- One place is shown at a time
  
  **Then: [Tabs](../parts/tabs.md)**. A scroll has nothing to follow then; for a text with an order take a reader.
- It is a way back up through the pages
  
  **Then: The native `<nav>`**. Breadcrumbs are links and need no code.

**Other components send you here when**

- The links lead to the headings of one page (Rather than [Side nav](side-nav.md): it follows the reading, and this menu does not)
- A list of the headings of a long text (Rather than [Skip link](skip-link.md): it is seen by all, and leads to more than one place)
- The names are headings of one long page (Rather than [Tabs](tabs.md): all of the text stays there, and the list goes along with the scroll)
- The links lead to the headings of one page (Rather than [Top bar](top-bar.md): it follows the reading, and this bar does not)
- The page is read in one go (Rather than [Reader](reader.md): a list of the places is enough; steps would cut it for nothing)

## How to use it

### Your app gives

- The links with the words of the headings, in the order of the page
- An id on each heading
- What covers the head of the page, when something does

**The markup alone, with no script**

contents.html:

```html
<nav data-part="contents" data-el="contents" data-at="1" data-follow aria-label="On this page"><a data-el="link" href="#c-land">The land</a><a data-el="link" href="#c-river">The river</a><a data-el="link" href="#c-city">The city</a></nav>
<div data-el="pane" tabindex="0" role="region" aria-label="The text">
<h3 id="c-land">The land</h3><p>Two hills and a plain between them.</p>
<h3 id="c-river">The river</h3><p>It floods in the third month of each year, and the plain is a lake for nine days.</p>
<h3 id="c-city">The city</h3><p>Its walls are older than its name. Nobody knows who was here before.</p>
</div>
```

## Get the most out of it

### Words

- The words of the link are the words of the heading, or the first part of them
- A name for the list: "On this page"

### Limits

- One app has it
- In a shadow root it follows a pane that scrolls, and not the page itself
- A last place that is too short never gets to the head of the page, so the one before it stays marked

### A list of other pages

**Not so.** No place of this page has these ids, so nothing is ever marked.

contents.bad-pages.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<nav data-part="contents" data-el="contents" data-follow aria-label="Pages">
<a data-el="link" href="/install">Install</a>
<a data-el="link" href="/looks">Themes</a>
</nav>
<main><h1>Home</h1></main>

<script type="module">
import './lib/contents.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Reader](../parts/reader.md), [Drawer](../parts/drawer.md), [Tabs](../parts/tabs.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter` | native, on a link |

- A screen reader hears which link is the place, and is not told while the page scrolls
- The links are native, so each way to go to a place works

## What it is made of

### Elements

- **contents**: any element round the links, best a nav or an ol with a name; it is the component
- **link**: an a with `href="#<id of the place>"`, in the order of the page, 2 or more
- **pane**: optional: what scrolls, when it is not the page: any element round the places

#### Order

- **link**: as one reads: the order of the places

#### Takes

- **`data-at`**: which one is read, from 1. The app or a reader writes it
- **`data-follow`**: the scroll says which one. After a change of it: `sync(part)`
- **`data-under`**: optional: the id of what covers the head of the page, a bar that stays. Not needed when the list is in an element `data-el="bar"`
- **`data-line`**: optional: where the line is, as a part of the height of the window, or of the pane: "40%" marks a place when it is near the middle. Without it the line is 40 px under what covers the head. With it `data-under` says nothing
- **`data-current`**: optional: the word for `aria-current`, "step" or "location"; else "true"

### States

- **rest**: as it is
- **current**: `link[aria-current]`
- **hover**: `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {at, link, by: "scroll"}, before the change. Not when the app writes `data-at`

### Rules

#### The library never

- makes the list from the headings: the app writes it, so it is there with no script
- scrolls the page
- changes the address

#### The library writes

- `aria-current` on the links
- `data-at`

#### When your app draws the state (data-controlled)

the app writes `aria-current`; the library sends nothing

#### A theme draws

- current in more than its colour
- a place that is not under the bar when one goes to it: scroll-margin-top on the headings
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (Done)
- **Since**: [`12b62dc`](https://github.com/apcanario/toolkit/commit/12b62dc), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/learning at 9daef92: `kit/shell.js`:121 (barState), :145 (inView) and :147

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
