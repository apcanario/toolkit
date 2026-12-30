[Navigation](../components.md#navigation)

# Drawer

(Needs an update)

The menu of a site with many pages: a panel at the side on a phone, a list that is always there on a wide screen.

It works, and it has a known fault or a planned change: the first of its [limits](#limits) says it.

## The component

### A small manual

**Good.** Two groups of links; under 700 px it opens from the side, over that it stands there.

drawer.manual.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/drawer.css">
<style>
[data-part="drawer"] { padding: 16px; background: Canvas; border-inline-end: 1px solid; }
[data-part="drawer"] a { display: block; padding: 12px 0; }
[data-scrim][data-open] { background: rgb(0 0 0 / .4); }
@media (min-width: 700px) { [data-drawer] { display: none; } body { display: grid; grid-template-columns: 260px 1fr; gap: 24px; } }
</style>

<button type="button" data-el="opener" data-drawer="menu" aria-expanded="false" aria-controls="menu">Open contents</button>
<aside id="menu" data-part="drawer" data-el="drawer" data-side="(min-width: 700px)" data-accordion aria-label="Contents" aria-hidden="true">
<button type="button" data-el="close">Close</button>
<div data-el="group">
<button type="button" data-el="head" aria-expanded="true">Begin</button>
<div data-el="body"><a href="#install" aria-current="page">Install</a><a href="#first">The first page</a></div>
</div>
<div data-el="group">
<button type="button" data-el="head" aria-expanded="false">Go on</button>
<div data-el="body"><a href="#looks">Themes</a><a href="#keys">Keys</a></div>
</div>
</aside>
<main><h1 id="install">Install</h1><p>From 700 px the list stands beside the text. Under that it is a menu.</p></main>
<div data-scrim="menu"></div>

<script type="module">
import './lib/drawer.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Drawer from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py drawer --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`drawer.js`](../try/lib/drawer.js)
- [`lib.css`](../try/lib/lib.css)
- [`drawer.css`](../try/lib/drawer.css)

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

- A site has more pages than a top bar can hold, in groups (Seen in [learning kit/shell.js](https://github.com/apcanario/learning/blob/9daef92/kit/shell.js): .drawer, `openDrawer()` and `openGroup()`, a menu of 16 courses and 269 units)
- The same list stands beside the text on a wide screen (Seen in [learning kit/shell.js](https://github.com/apcanario/learning/blob/9daef92/kit/shell.js): `syncWide()`, the drawer is a sidebar from 1100 px)

### Not when

- A person must answer before they go on
  
  **Then: [Sheet](../parts/sheet.md)**. A sheet holds the focus and the page behind it is dead; a drawer is a way round.
- Settings of the page open for a moment, on each screen
  
  **Then: [Sheet](../parts/sheet.md)**. There is nothing to stand at the side, and a sheet is what the other settings use.
- There are seven pages or less
  
  **Then: [Top bar](../parts/top-bar.md)**. A row of links in the top bar is seen; a menu is not.
- It is the menu of an app, and each main page has a picture that people know
  
  **Then: [Side nav](../parts/side-nav.md)**. It can fold to a rail of pictures and leave its width to the page.
- One block of a page opens and closes
  
  **Then: [Disclosure](../parts/disclosure.md)**. A drawer is for the way through a site.

**Other components send you here when**

- The entries are the pages of the site (Rather than [Menu](menu.md): a page is a link: one opens it in a new window, and it says which one is open)
- On a phone, beside the button with the three lines (Rather than [Menu bar](menu-bar.md): two places to look for the way: a person opens both and finds half in each. Put what is needed into the drawer, and leave this row away under about 600 px)
- The entries are pages (Rather than [Toolbar](toolbar.md): a page is a link, and a tool is no way through a site)
- The links go to other pages (Rather than [Contents](contents.md): this component measures places of the page that is shown)
- It is a site or a course to read, with hundreds of pages (Rather than [Side nav](side-nav.md): nobody knows a picture for each of them, so a rail says nothing; a list of words does)
- It is the way through a site with many pages (Rather than [Sheet](sheet.md): a person goes on from it and answers nothing; on a wide screen it is a list in the page)

## How to use it

### Your app gives

- A name for it
- The links, and `aria-current` on the one of the page that is shown: the drawer brings it into view when it opens
- `shut()` before it shows another page without a load; a link with an address of its own closes it alone
- Where the groups that a person opened are kept: write `aria-expanded` before `mount()`, and listen to `partchange`
- At the width where it stands at the side: the place for it in the page, and no opener
- For a page with no script: a second way, a page with all links, for nothing opens it then

**The markup alone, with no script**

drawer.html:

```html
<button type="button" data-part="button" data-el="opener" data-drawer="drawer" aria-expanded="false" aria-controls="drawer">Contents</button>
<div data-el="scrim" data-scrim="drawer"></div>
<aside id="drawer" data-part="drawer" data-el="drawer" data-accordion aria-labelledby="drawer-name" aria-hidden="true">
<h2 data-el="heading" id="drawer-name">Contents</h2>
<button type="button" data-el="close">Close</button>
<div data-el="group">
<button type="button" data-el="head" aria-expanded="true">The land</button>
<div data-el="body"><a data-el="link" href="#rivers" aria-current="page">Rivers</a><a data-el="link" href="#hills">Hills</a></div>
</div>
<div data-el="group">
<button type="button" data-el="head" aria-expanded="false">The city</button>
<div data-el="body"><a data-el="link" href="#walls">Walls</a><a data-el="link" href="#roads">Roads</a></div>
</div>
</aside>
```

## Get the most out of it

### Words

- The name of a group is a noun, and says what is in it
- The opener says what it opens: "Open contents", not "Menu button"

### Limits

- An open drawer that is taken out of the page leaves its scrim until the next tap, and with `data-behind` the page dead: call `shut()` first
- One app has it
- In a shadow root the keyboard closes it only while the focus is in that root, and the page itself keeps what is behind it still
- `stop()` does not end the listener of the media query
- An element of `data-behind` that the app draws anew while the drawer is open is inert after `sync(drawer)`
- No person has tested it with a screen reader

### A form in a drawer

**Not so.** A person can go on in the page behind it with half a form: this is a sheet.

drawer.bad-form.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/drawer.css">
<style>
[data-part="drawer"] { padding: 16px; background: Canvas; border-inline-end: 1px solid; }
[data-part="drawer"] a { display: block; padding: 12px 0; }
[data-scrim][data-open] { background: rgb(0 0 0 / .4); }
</style>

<button type="button" data-drawer="form" aria-expanded="false" aria-controls="form">New entry</button>
<aside id="form" data-part="drawer" data-el="drawer" aria-label="New entry" aria-hidden="true">
<button type="button" data-el="close">Close</button>
<label for="title">Title</label> <input id="title" type="text">
<button type="button">Save</button>
</aside>
<div data-scrim="form"></div>
<main><a href="#other">Another page</a></main>

<script type="module">
import './lib/drawer.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Sheet](../parts/sheet.md), [Disclosure](../parts/disclosure.md), [Contents](../parts/contents.md), [Top bar](../parts/top-bar.md), [Side nav](../parts/side-nav.md)

## Keys and access

| Key | What it does |
|---|---|
| `Escape` | closes it, and gives the focus back to the opener. Not while a modal dialog is open: that one takes it |
| `Enter, Space` | on a head: fold and unfold (native) |

- The opener says if the drawer is open, a head says if its group is
- When it opens, the focus is on its close button; when it closes, on the opener again
- A closed drawer is not read and the keyboard does not go through it. Where it stands at the side it is read as a part of the page
- The page behind an open drawer can still be reached by the keyboard: it is no dialog

## What it is made of

### Elements

- **drawer**: any element with an id, best an aside with a name; it is the component
- **heading**: optional: its title, best the name of the component (`aria-labelledby`)
- **close**: a button, 1 or more. It is away where the drawer stands at the side
- **group**: optional: a block of the list that folds. No group in a group
- **head**: optional: a button in the group, `aria-expanded="true"` when it begins unfolded
- **body**: optional: what the group shows; the head may stand in a heading
- **link**: optional: an a in a group, or beside the groups. `aria-current` on the one of the page that is shown
- **opener**: optional: any button with `data-drawer="<id>"`, 1 or more. The one that was used gets the focus back; on an open drawer it closes
- **scrim**: optional: an empty element with `data-scrim="<id>"`, anywhere in the page

#### Takes

- **`data-side`**: optional: a media query, "(min-width:1100px)". Where it is true the drawer is a list in the page that is always there; the app takes the opener away in the same query
- **`data-behind`**: optional: the id of an element that holds the page behind it. It is inert while the drawer is open over the page, so no key and no screen reader goes there. The drawer, its scrim and a toast stand outside it, and the drawer has a close button, for that gets the focus
- **`data-accordion`**: on the drawer, or on an element round some groups: one of them is unfolded at a time

#### Layout

`drawer.css`, one for all themes: over the page at the side where a line begins, 360 px wide at the most, out of sight and out of the way of the keyboard when it is closed; a list in the page where it stands at the side; a folded group shows its head alone; the page behind the open drawer does not scroll. In a shadow root the page writes that last rule itself

### States

- **closed**: `:not([data-open])``[aria-hidden="true"]`
- **open**: `[data-open]`, on the scrim too
- **side**: `:not([data-open])``[aria-hidden="false"]`: the media query of `data-side` is true
- **folded**: `head[aria-expanded="false"]`
- **unfolded**: `head[aria-expanded="true"]`
- **current**: `link[aria-current]`, which the app writes
- **hover**: `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {open, group}, before the change; group is null for the drawer itself. For a group also closes: the groups that fold because this one opens. Not for `unfold()`

#### Calls

- **`shut(drawer)`**: closes it and leaves the focus alone: before the app shows another page, and before it takes the drawer out of the page
- **`unfold(group)`**: opens the group of the page that one is on, with no event

```js
import { shut, unfold } from './lib/drawer.js';
```

### Rules

#### The library never

- animates
- stores which groups are open
- holds the focus inside: a sheet does, and `data-behind` takes the page out of its way
- makes a native details of a group: one of them closes for another one, the app opens one with no event, and a wide screen shows the list as a part of the page. An answer or a block of text that folds is a disclosure

#### The library writes

- `data-open` on the drawer and the scrim
- `aria-hidden` on the drawer
- `aria-expanded` on the openers and the heads
- inert on the element of `data-behind`

#### When your app draws the state (data-controlled)

the app writes `data-open`, `aria-hidden` and `aria-expanded`, and inert on the page behind it, and moves the focus; the library sends `partchange`

#### A theme draws

- the open drawer, with a ground that nothing shines through, and its scrim
- the way in and out, if there is one: a transition of translate, and visibility after it on the way out
- a folded and an unfolded group, with no words
- current in more than its colour
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (Needs an update)
- **Since**: [`12b62dc`](https://github.com/apcanario/toolkit/commit/12b62dc), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/learning at 9daef92: `kit/shell.js`:42 to :73 (openDrawer, closeDrawer, syncWide, openGroup). Of the library: the layout, the sides from right to left

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
