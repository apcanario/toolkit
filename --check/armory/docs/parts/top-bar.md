[Navigation](../components.md#navigation)

# Top bar

(In progress)

The head of an app: its name, its main pages, a search and some tools, in one row that stays.

It works, but not each theme draws it yet.

## The component

### The head of an app for invoices

**Good.** Make the window narrow: the search folds first, then the pages, and the button says which page one is on.

top-bar.app.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/top-bar.css">

<header data-part="top-bar" data-el="top-bar">
<a data-el="skip" href="#content">To the content</a>
<a data-el="name" href="#today">Tern</a>
<button type="button" data-el="open" popovertarget="pages" data-away>Pages: <span data-el="now"></span></button>
<nav data-el="fold" id="pages" aria-label="Pages">
<a data-el="link" href="#today">Today</a>
<a data-el="link" href="#invoices" aria-current="page">Invoices</a>
<a data-el="link" href="#people">People</a>
<a data-el="link" href="#reports">Reports</a>
</nav>
<button type="button" data-el="open" popovertarget="find" data-away>Search</button>
<form data-el="fold" id="find" role="search" aria-label="All of Tern"><label for="words">Search</label> <input type="search" id="words" name="words"></form>
<div data-el="end">
<button type="button" data-el="tool" popovertarget="account">Account</button>
</div>
</header>
<div data-part="menu" id="account" popover>
<button type="button" data-el="item" value="settings">Settings</button>
<button type="button" data-el="item" value="out">Sign out</button>
</div>
<main id="content"><h1>Invoices</h1><p>Make the window narrow, and the bar folds.</p></main>
<p role="status"></p>

<script type="module">
import './lib/top-bar.js';
import './lib/menu.js';
import { mount } from './lib/core.js';

mount(document);
// an app that draws its pages itself: it moves the mark, and the button follows
const status = document.querySelector('[role="status"]');
document.querySelector('#pages').addEventListener('click', ({ target }) => {
  const link = target.closest('a');
  if (!link) return;
  for (const one of document.querySelectorAll('#pages a')) if (one === link) one.setAttribute('aria-current', 'page'); else one.removeAttribute('aria-current');
  document.querySelector('h1').textContent = link.textContent;
});
document.querySelector('#find').addEventListener('submit', e => { e.preventDefault(); status.textContent = `You look for: ${new FormData(e.target).get('words')}`; });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Top bar from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Menu comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py top-bar menu --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`hang.js`](../try/lib/hang.js)
- [`menu.js`](../try/lib/menu.js)
- [`skip.js`](../try/lib/skip.js)
- [`top-bar.js`](../try/lib/top-bar.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)
- [`top-bar.css`](../try/lib/top-bar.css)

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

- An app has two to seven main pages, and a person goes from one to the other all day (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Bar at the top of the app": bar that stays at the top of the app with the product name, search, shared tools and the account)
- A search, a help and the account are asked for on each page (A pattern of [WAI-ARIA: landmarks](https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/))

### Not when

- There are more than about seven pages, or groups of them
  
  **Then: [Side nav](../parts/side-nav.md)**. A list at the side has room for groups; a row does not.
- The entries change what one sees of one thing
  
  **Then: [Tabs](../parts/tabs.md)**. A page has an address of its own, and a tab has none.
- The row has tools for the thing that is open
  
  **Then: [Toolbar](../parts/toolbar.md)**. Those go when the page goes; what stands here is the same on each page.
- The links lead to the headings of one page
  
  **Then: [Contents](../parts/contents.md)**. It follows the reading, and this bar does not.
- It is a page to read, with a name and two links
  
  **Then: The native `<nav>`**. Nothing has to fold, so nothing needs a script.

**Other components send you here when**

- The entries are the pages of a site or an app (Rather than [Menu bar](menu-bar.md): a page is a link: one opens it in a new window, and it says which one is open. It folds by itself where there is no room)
- There are seven pages or less (Rather than [Drawer](drawer.md): a row of links in the top bar is seen; a menu is not)
- It is a window with a mouse (Rather than [Foot bar](foot-bar.md): the foot is near to a thumb, and far from a mouse)
- Each view is a page with its own address (Rather than [Many tabs](many-tabs.md): those are links; its pages fold too when there is no room)
- The links lead to the pages of this app (Rather than [Product menu](product-menu.md): pages are seen all the time; what is behind a button is found by few)
- There are seven main pages or less, and no groups (Rather than [Side nav](side-nav.md): a row takes no width from the page)
- The page has a `top-bar` (Rather than [Skip link](skip-link.md): that bar has such a link in it as one of its elements, and two would say the same)
- It is for the whole app: its name, its pages, the search (Rather than [Page head](page-head.md): that one is the same on each page, and stays in view)
- The tools are for the whole app (Rather than [Table bar](table-bar.md): it stays on each page; this one goes with its table)

## How to use it

### Your app gives

- A header that is a child of the body, or of what holds the whole page
- An id on the content of the page, for the link that goes there
- `aria-current="page"` on the link of the page that is open, and on no other
- An id on what may fold, and a button for it: with no button it stays in the row and can stand out of the page
- One form for the search, and what is found: the bar finds nothing
- The height of the bar as `--top-bar-high` on html, when the theme draws it higher or lower than 4.5em

**The markup alone, with no script**

top-bar.html:

```html
<header data-part="top-bar" data-el="top-bar">
<a data-el="skip" href="#content">To the content</a>
<a data-el="name" href="#home">Tern</a>
<button type="button" data-el="open" popovertarget="pages" data-away>Pages: <span data-el="now">Invoices</span></button>
<nav data-el="fold" id="pages" aria-label="Pages">
<a data-el="link" href="#today">Today</a>
<a data-el="link" href="#invoices" aria-current="page">Invoices</a>
<a data-el="link" href="#people">People</a>
</nav>
<button type="button" data-el="open" data-sign="lens" popovertarget="find" aria-label="Search" data-away></button>
<form data-el="fold" id="find" role="search" aria-label="All of Tern"><input data-el="input" type="search" name="words" aria-label="Search"></form>
<div data-el="end">
<button type="button" data-el="tool" aria-label="Help">?</button>
</div>
</header>
```

## Get the most out of it

### Words

- One word for a page, a noun: "Invoices"
- The button of the pages says what it opens, and then the current page: "Pages: Invoices"
- The link to the content says where it goes: "To the content"
- A tool with a picture has a name of one or two words: "Search", "Help"

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- One level of pages: no page opens a list of more pages
- The name and the tools at the end never fold: with a long name and five tools a phone has no room
- The last thing that can fold goes first; the app says by the order what stays longer
- A page in a shadow root writes the rule for the focus under the bar itself (`top-bar.css`)
- Before the script runs the bar takes as many rows as it needs, and nothing is folded
- No person has tested it with a screen reader

### Pages with no way back in

**Not so.** The pages have no button, so on a phone the last ones stand out of the page; none says that it is the current one, and no link goes to the content.

top-bar.bad-lost.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/top-bar.css">

<header data-part="top-bar" data-el="top-bar">
<a data-el="skip" href="#">Skip</a>
<a data-el="name" href="#today">Tern</a>
<nav data-el="fold" id="pages">
<a data-el="link" href="#today">Today</a>
<a data-el="link" href="#invoices" style="color: red">Invoices</a>
<a data-el="link" href="#people">People</a>
<a data-el="link" href="#reports">Reports</a>
</nav>
</header>
<main><h1>Invoices</h1></main>

<script type="module">
import './lib/top-bar.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Product menu](../parts/product-menu.md), [Page head](../parts/page-head.md), [Side nav](../parts/side-nav.md), [Breadcrumbs](../parts/breadcrumbs.md), [Drawer](../parts/drawer.md), [Menu](../parts/menu.md), [Tooltip](../parts/tooltip.md), [Search](../parts/search.md), [Foot bar](../parts/foot-bar.md), [Skip link](../parts/skip-link.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: first the link to the content, then each thing in the row, and into an open box |
| `Enter` | native: follows a link; on the link to the content the focus goes there; on a button as Space |
| `Space` | native, on a button: opens or does what it says |
| `Escape` | closes the open box, and the focus goes back to its button |

- A screen reader finds it as the banner of the page, and the pages as a region with a name
- The first stop of the keyboard is a link to the content, and the focus goes there with it
- The current page is said in the row, and at the button when the pages are folded
- Each link is in the page one time, so nobody hears it twice
- What has the focus on the page does not stand under the bar

## What it is made of

### Elements

- **top-bar**: a native header, and a child of the body or of what holds the whole page: then it is the banner. It is the component
- **skip**: a link to the id of the content (`href="#content"`), first in the bar. It is seen when it has the focus
- **name**: a link home with the name of the app
- **open**: optional: a native button with `popovertarget="<id>"` of a fold, and `data-away` in the markup. It is there when its fold is folded
- **now**: optional: a span in the button of the pages. The library writes the words of the current page into it
- **fold**: optional, 1 or 2: what may leave the row, with an id: a nav with a name for the pages, a form with `role="search"` for the search. A child of the bar. With no button of its own it stays in the row
- **link**: optional: a link in the fold of the pages. `aria-current="page"` on the one that is open: the app writes it
- **input**: optional: a native search input in the fold of the search, with a name (`aria-label` or a label)
- **end**: optional: what stands at the end of the row and never folds: tools and the account
- **tool**: optional: a native button or a link in it. With a picture only it has a name (`aria-label`), and a tooltip. popovertarget: it opens a menu, as that of the account

#### Layout

`top-bar.css`: one row that stays at the top of the page, under an app-message when there is one, as wide as the page lets it be. `--top-bar-high` on html: how high it is, so that what has the focus is not under it (4.5em with none). Before the script runs: as many rows as it needs

#### Order

- **name, open, link, tool**: left to right, on one line

#### The rule

the last fold folds first, so the pages stay in the row longer than the search. A fold is one element in both places, so each link stands in the page one time. When what has the focus is folded, the focus goes to its button, and back when there is room. An open box closes when the bar gets another width, and when a person takes a link in it, also when the app takes the click (preventDefault). A search that a person opens has the focus

### States

- **rest**: as it is
- **hover**: `link:hover`, `name:hover`, `open:hover`, `tool:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **current**: `link[aria-current]`, but for `aria-current="false"`
- **all fits**: no `fold[popover]`; each open has `data-away`
- **folded**: `fold[popover]`; its open has no `data-away`
- **open**: `fold:popover-open`; at its button `aria-expanded="true"`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {open}, at the fold, before its box opens and before it closes. `preventDefault()` stops the opening
- **click**: native, at each link and each tool

### Rules

#### The library never

- makes a node, or moves one
- says which page is the current one
- folds what has no button

#### The library writes

- `data-row` on the bar
- popover on a fold that has no room
- `data-away` on the button of a fold that has room
- `aria-expanded` on the buttons of the folds
- the text of now
- tabindex -1 on the content, when a person goes there with the link
- left, top, `--hang-wide`, `--hang-high`, `--hang-at` and `data-hangs` on an open box

#### When your app draws the state (data-controlled)

the app writes all of these, and so it decides what is folded. The library brings the focus to the content, finds the place of an open box, hears Escape and gives the focus back

#### A theme draws

- the bar: a ground that nothing shines through, and an edge to the page
- the room between its things, and one line of a height that does not change when something folds
- the current page, in more than its colour, in the row and in the box
- the box of a fold: `fold[popover]`; a ground, an edge, a padding, and no place
- that a button opens something
- the link to the content when it has the focus
- a hit area of 44 by 44 px or more, 24 or more when dense
- a focus mark with 3:1 against the ground
- text at 4.5:1
- no wrap in the row
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`be17e397`](https://github.com/apcanario/toolkit/commit/be17e397), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Bar at the top of the app" of docs/plans/ar-17/README.md, and the landmark banner of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
