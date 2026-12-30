[Navigation](../components.md#navigation)

# Side nav

(In progress)

The main menu of an app at its side: in full, as a rail of pictures, or over the page on a phone.

It works, but not each theme draws it yet.

## The component

### The menu of an app for invoices

**Good.** It folds to its pictures and keeps that for the next visit; on a phone a button opens it over the page.

side-nav.app.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/side-nav.css">
<style>
body { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 16px; margin: 0; }
@media (max-width: 699.98px) { body { grid-template-columns: minmax(0, 1fr); } }
#menu:not([data-rail]) { width: 240px; }
/* as high as its rows, and not as the window: an example has no window of its own */
#menu:not([popover]) { height: auto; }
#menu :is(a, button) { display: flex; align-items: center; gap: 12px; min-height: 44px; }
#menu [aria-current] { font-weight: 700; }
</style>

<nav data-part="side-nav" data-el="side-nav" id="menu" aria-label="Main" data-side="(min-width: 700px)">
<button type="button" data-el="rail" aria-expanded="true"><span data-el="sign" aria-hidden="true"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor"><path d="M3 3.5h14v13H3zM8 3.5v13"/></svg></span> <span data-el="words">Menu</span></button>
<button type="button" data-el="close">Close</button>
<ul data-el="list">
<li data-el="entry"><a data-el="link" href="#today"><span data-el="sign" aria-hidden="true"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor"><path d="M3 5h14v12H3zM3 9h14M7 2.5V5M13 2.5V5"/></svg></span> <span data-el="words">Today</span></a></li>
<li data-el="entry"><a data-el="link" href="#invoices" aria-current="page"><span data-el="sign" aria-hidden="true"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor"><path d="M5 2.5h10v15H5zM8 7h4M8 10h4"/></svg></span> <span data-el="words">Invoices</span></a></li>
<li data-el="group"><button type="button" data-el="head" aria-expanded="false"><span data-el="sign" aria-hidden="true"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor"><path d="M10 3a3.2 3.2 0 1 1 0 6.4A3.2 3.2 0 0 1 10 3zM3.5 17v-4.5h13V17"/></svg></span> <span data-el="words">Customers</span></button>
<div data-el="body" id="of-customers"><p data-el="title">Customers</p><ul data-el="list"><li data-el="entry"><a data-el="link" href="#all-customers">All customers</a></li><li data-el="entry"><a data-el="link" href="#groups">Groups</a></li></ul></div></li>
<li data-el="group"><button type="button" data-el="head" aria-expanded="false"><span data-el="sign" aria-hidden="true"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor"><path d="M3 17V9h4v8M8 17V3h4v14M13 17v-6h4v6"/></svg></span> <span data-el="words">Reports</span></button>
<div data-el="body" id="of-reports"><p data-el="title">Reports</p><ul data-el="list"><li data-el="entry"><a data-el="link" href="#by-month">By month</a></li><li data-el="entry"><a data-el="link" href="#by-customer">By customer</a></li></ul></div></li>
</ul>
</nav>
<main>
<button type="button" data-el="opener" popovertarget="menu" data-away>Menu</button>
<h1>Invoices</h1>
<p>Fold the menu, then make the window narrow.</p>
</main>

<script type="module">
import './lib/side-nav.js';
import { mount } from './lib/core.js';

const menu = document.querySelector('#menu'), KEY = 'rail';
// before mount(): what the person chose the last time, else the width of the window
menu.toggleAttribute('data-rail', (localStorage.getItem(KEY) ?? (innerWidth < 1200 ? '1' : '0')) === '1');
menu.addEventListener('partchange', ({ target, detail }) => { if (target === menu && 'rail' in detail) localStorage.setItem(KEY, detail.rail ? '1' : '0'); });
mount(document);
// an app that draws its pages itself: it moves the mark, and the head of a closed group follows
menu.addEventListener('click', ({ target }) => {
  const link = target.closest('a');
  if (!link) return;
  for (const one of menu.querySelectorAll('a')) if (one === link) one.setAttribute('aria-current', 'page'); else one.removeAttribute('aria-current');
  document.querySelector('h1').textContent = link.textContent.trim();
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Side nav from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py side-nav --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`hang.js`](../try/lib/hang.js)
- [`side-nav.js`](../try/lib/side-nav.js)
- [`tooltip.js`](../try/lib/tooltip.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)
- [`side-nav.css`](../try/lib/side-nav.css)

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

- An app has more than seven main pages, or groups of them, and a person changes page all day (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Main menu at the side": main menu at the side of the app, with groups, that can fold to save space)
- A wide table needs the room of the menu, and the way to the other pages stays in sight (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Main menu at the side": folded to a rail of icons)

### Not when

- There are seven main pages or less, and no groups
  
  **Then: [Top bar](../parts/top-bar.md)**. A row takes no width from the page.
- It is a site or a course to read, with hundreds of pages
  
  **Then: [Drawer](../parts/drawer.md)**. Nobody knows a picture for each of them, so a rail says nothing; a list of words does.
- The entries do something and lead nowhere
  
  **Then: [Menu](../parts/menu.md)**. An action has no page that one could be on.
- The links lead to the headings of one page
  
  **Then: [Contents](../parts/contents.md)**. It follows the reading, and this menu does not.
- It holds the folders and papers of a person, in more than two levels
  
  **Then: [Tree](../parts/tree.md)**. That one has as many levels as there are, and chooses a thing where this one goes to a page.

**Other components send you here when**

- It is the way between the main pages (Rather than [Breadcrumbs](breadcrumbs.md): this line has only what stands over the page)
- A person must find it with no help: the first way to a page (Rather than [Commands](commands.md): a menu shows what there is, and here one must know what to type)
- It is the menu of an app, and each main page has a picture that people know (Rather than [Drawer](drawer.md): it can fold to a rail of pictures and leave its width to the page)
- There are more than five places (Rather than [Foot bar](foot-bar.md): six words have no room beside each other, and in the menu they stand in groups)
- There are more than about twelve, or groups of them (Rather than [Many tabs](many-tabs.md): most of them would be in the menu, where nobody sees that they exist)
- There are many pages in groups (Rather than [Product menu](product-menu.md): it has room for them, and says where one is)
- There are more than about seven pages, or groups of them (Rather than [Top bar](top-bar.md): a list at the side has room for groups; a row does not)
- It is the way through the app (Rather than [Side panel](side-panel.md): that one is always there, and says which page is open)
- The first pane is the menu of the app (Rather than [Two panes](two-panes.md): it folds to a rail of pictures, and lies over the page on a phone)
- The entries are the pages of an app (Rather than [Tree](tree.md): a page has an address, so its entry is a link; here one chooses a thing and goes nowhere)

## How to use it

### Your app gives

- A name for the menu and an id
- A column of its own for it in the page, and `--side-nav-top` when a bar stands over it
- A picture for each row outside a group
- `aria-current="page"` on the link of the page that is open, or "true" when the page stands under it
- Where the rail is kept: it writes `data-rail` before `mount()` and listens for the change
- A button that opens it on a phone, in the bar at the top or in the page

**The markup alone, with no script**

side-nav.html:

```html
<nav data-part="side-nav" data-el="side-nav" id="menu" aria-label="Main">
<button type="button" data-el="rail" aria-expanded="true"><span data-el="sign" aria-hidden="true"><svg data-own viewBox="0 0 20 20"><path d="M3 3.5h14v13H3zM8 3.5v13"/></svg></span><span data-el="words">Menu</span></button>
<button type="button" data-el="close">Close</button>
<ul data-el="list">
<li data-el="entry"><a data-el="link" href="#today"><span data-el="sign" aria-hidden="true"><svg data-own viewBox="0 0 20 20"><path d="M3 5h14v12H3zM3 9h14M7 2.5V5M13 2.5V5"/></svg></span><span data-el="words">Today</span></a></li>
<li data-el="entry"><a data-el="link" href="#invoices" aria-current="page"><span data-el="sign" aria-hidden="true"><svg data-own viewBox="0 0 20 20"><path d="M5 2.5h10v15H5zM8 7h4M8 10h4"/></svg></span><span data-el="words">Invoices</span></a></li>
<li data-el="group"><button type="button" data-el="head" aria-expanded="false"><span data-el="sign" aria-hidden="true"><svg data-own viewBox="0 0 20 20"><path d="M3 17V9h4v8M8 17V3h4v14M13 17v-6h4v6"/></svg></span><span data-el="words">Reports</span></button>
<div data-el="body" id="reports"><p data-el="title">Reports</p><ul data-el="list"><li data-el="entry"><a data-el="link" href="#month">By month</a></li><li data-el="entry"><a data-el="link" href="#customer">By customer</a></li></ul></div></li>
</ul>
</nav>
```

## Get the most out of it

### Words

- One word for a page, a noun: "Invoices"
- A group has the name of what is in it: "Reports", then "By month"
- The button that folds it says "Menu", in full and as a rail

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- One level of groups: no group in a group
- A finger sees no words in the rail: on a tablet it needs pictures that people know, or it begins in full
- Before the script runs it stands in the page in full, on a phone over the content
- Over the page it is no dialog: the page behind it can scroll
- Its width is of the theme; no person can drag it
- No person has tested it with a screen reader

### A rail with no pictures

**Not so.** The rows are empty when it is a rail, no button brings the words back, and the current page is told by a colour alone.

side-nav.bad-blind.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/side-nav.css">
<style>#menu { height: auto; }</style>

<nav data-part="side-nav" data-el="side-nav" id="menu" data-rail>
<ul data-el="list">
<li data-el="entry"><a data-el="link" href="#today"><span data-el="words">Today</span></a></li>
<li data-el="entry"><a data-el="link" href="#invoices" style="color: red"><span data-el="words">Invoices</span></a></li>
<li data-el="group"><button type="button" data-el="head"><span data-el="words">Reports</span></button>
<div data-el="body" id="of-reports"><ul data-el="list"><li data-el="entry"><a data-el="link" href="#month">By month</a></li></ul></div></li>
</ul>
</nav>
<main><h1>Invoices</h1></main>

<script type="module">
import './lib/side-nav.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Tree](../parts/tree.md), [Top bar](../parts/top-bar.md), [Drawer](../parts/drawer.md), [Breadcrumbs](../parts/breadcrumbs.md), [Tooltip](../parts/tooltip.md), [Foot bar](../parts/foot-bar.md), [Skip link](../parts/skip-link.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: each button and each link, and into the open box of a group |
| `Enter, Space` | native, on a button: folds the menu, opens and closes a group. Enter follows a link |
| `Escape` | closes the box of a group, the words of a row, or the menu over the page. The focus goes back to its button |

- A screen reader finds it as a region with a name, with lists in it
- The current page is said, and a closed group says that it holds the page
- A head says if its group is open
- In the rail each picture has its words as its name, and they are seen with the mouse and with the keyboard
- Over the page the focus goes into it, and back to its button

## What it is made of

### Elements

- **side-nav**: a native nav with an id and a name of its own (`aria-label`). It is the component
- **opener**: optional: a native button with `popovertarget="<id>"` and `data-away` in the markup, anywhere in the page, as in a top-bar before the name. It is there when the window is narrow. 1 or more
- **rail**: optional: a native button that folds the menu to its pictures and back, with `aria-expanded="true"` for in full. Its words stay the same
- **close**: optional: a native button. It is there when the menu lies over the page
- **group**: optional: a block that folds, best an li: its head and its body. No group in a group
- **head**: a native button in the group, `aria-expanded="true"` when the group begins open. It may stand in a heading
- **body**: what the group shows: a div with an id and a list of links. A sibling of the head, or of its heading
- **title**: optional: a p in the body, first, with the name of the group. It is seen in the box of the rail alone
- **list**: best a ul: one for the menu, and one in each body
- **entry**: an li with one link
- **link**: a link. `aria-current="page"` on the one that is open: the app writes it
- **sign**: optional: a picture in a link, a head or a button, with `aria-hidden="true"`. A row that has none is empty in the rail
- **words**: a span with the words of that link, head or button. Not needed in a body

#### Takes

- **`data-side`**: optional: a media query, "(min-width: 700px)". Where it is true the menu stands at the side; else it lies over the page, and the opener opens it. With none it always stands at the side
- **`data-rail`**: optional: the menu begins as a rail. The app writes it before `mount()`, or later, from what it kept or from the width of the window

#### Layout

`side-nav.css`: at the side it stays in its place while the page scrolls, as high as the window under `--side-nav-top`; over the page it is min(86%, 360px) wide. The app gives it a column of its own (grid-template-columns: auto minmax(0, 1fr)). A theme gives the two widths

#### The rule

a closed group with the current page in it has the mark at its head, and in the rail always. A group that was open before the rail is open after it. Over the page the menu is always in full, and the focus goes to the current page when it opens; it closes with a link, also when the app takes the click (preventDefault), and when the focus goes on to the page. When the width changes the place, the focus stays with the menu or its opener

### States

- **rest**: as it is
- **hover**: `link:hover`, `head:hover`, `rail:hover`, `close:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **current**: `link[aria-current]`, but for `aria-current="false"`; `head[aria-current="true"]`: the current page is in this closed group
- **in full**: no popover and no `data-rail` on the component
- **rail**: `[data-rail]``:not([popover])`: pictures alone, and the words of a row are its tooltip (`words[popover]`)
- **over the page**: the component has popover; `:popover-open` when it is open
- **group open**: `head[aria-expanded="true"]`. In the rail the body is a box beside it (`body[popover]``:popover-open`)
- **group closed**: `head[aria-expanded="false"]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {rail}, at the component, before it becomes a rail or is in full again: keep it here. {open}, at the body of a group, or at the component over the page, before it opens or closes. `preventDefault()` stops it, but for the closing of a box. The tooltips of the rail send one too, at their words
- **click**: native, at each link

### Rules

#### The library never

- says which page is the current one
- makes a node, or moves one
- keeps the rail or the open groups from one visit to the next
- gives a role menu: that asks for other keys

#### The library writes

- `data-rail` on the component, by its button
- popover on the component, where `data-side` is not true
- `data-away` and `aria-expanded` on the openers
- `aria-expanded` on the rail button and the heads
- `aria-current="true"` on the head of a group
- in the rail: popover, `data-side` and an id on the bodies, popovertarget on the heads; `data-part="tooltip"`, role, popover, `data-side` and an id on the words, `aria-labelledby` on their rows
- left, top, `--hang-wide`, `--hang-high`, `--hang-at` and `data-hangs` on an open box

#### When your app draws the state (data-controlled)

the app writes all of these, but for the place of an open box. The library sends `partchange`, hears Escape, closes what lies over the page after a link, and gives the focus back

#### A theme draws

- the menu: a ground that nothing shines through, an edge to the page, its width in full and as a rail
- what is behind it over the page: ::backdrop
- a row of a height that is the same in full and in the rail, with its picture in the same place
- the current page, in more than its colour, in full and in the rail, and at the head of a closed group
- an open and a closed group, with no words
- the box of a group: `body[popover]`, and the words of a row as a tooltip: `words[popover]`; a ground, an edge, a padding, and no place
- a hit area of 44 by 44 px or more, 24 or more when dense
- a focus mark with 3:1 against the ground
- text at 4.5:1, a picture at 3:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`ab3b47f0`](https://github.com/apcanario/toolkit/commit/ab3b47f0), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Main menu at the side" of docs/plans/ar-17/README.md, and the W3C example "Disclosure navigation menu". No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
