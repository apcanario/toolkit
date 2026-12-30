[Navigation](../components.md#navigation)

# Continue

(Done)

A link back to the last page that a person read, or a way to begin when there is none.

It works, each theme draws it, and no change is planned.

## The component

### A course with a place

**Good.** Open a unit, reload, and the link goes there.

continue.course.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<nav id="go" data-part="continue" data-el="continue" aria-label="Course">
<a data-el="link" href="" hidden>Continue: <b data-el="words"></b></a>
<a data-el="start" href="#u1">Begin: 1 The land</a>
</nav>
<main><h2 id="u1"><a href="#u1">1 The land</a></h2><h2 id="u2"><a href="#u2">2 The river</a></h2></main>

<script type="module">
import { resume } from './lib/continue.js';
import { mount } from './lib/core.js';

const show = () => {
  const id = localStorage.getItem('last'), unit = id && document.getElementById(id);
  resume(document.getElementById('go'), unit ? { href: `#${id}`, words: unit.textContent } : null);
};
// the browser tells of a new address a moment later: who leaves before that, or comes in by a link to a unit, is kept too
const keep = () => { if (location.hash) localStorage.setItem('last', location.hash.slice(1)); show(); };
for (const type of ['hashchange', 'pagehide']) addEventListener(type, keep);
mount(document);
keep();
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Continue from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py continue --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`continue.js`](../try/lib/continue.js)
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

- A course has many pages, and a person comes back after days (Seen in [learning kit/shell.js](https://github.com/apcanario/learning/blob/9daef92/kit/shell.js): `updateContinue()`, the button of each course)
- The same button says how to begin the first time (Seen in [learning kit/shell.js](https://github.com/apcanario/learning/blob/9daef92/kit/shell.js): `updateContinue()`, .hbtn.start)

### Not when

- It goes to the next page of a row
  
  **Then: [Pager](../parts/pager.md)**. Next is not where one was.
- It remembers the place inside one page
  
  **Then: [Reader](../parts/reader.md)**. The reader has the step; this has the page.
- The browser's own way back is meant
  
  **Then: Nothing here**. A second button for it goes wrong when a person came from elsewhere.

**Other components send you here when**

- It goes back to the page that a person left days ago (Rather than [Link](link.md): the address changes with each page that is read, and before the first one there is another way)

## How to use it

### Your app gives

- What is kept and where: one page for each course is enough
- That the page is still there: ask before you call `resume()`
- The call, again after each page that a person opens

**The markup alone, with no script**

continue.html:

```html
<div data-part="continue" data-el="continue"><a data-el="link" href="#walls"><span data-el="say">Continue </span><b data-el="words">7 The walls</b></a><a data-el="start" href="#land" hidden><span data-el="say">Begin </span><b data-el="first">1 The land</b></a></div>
```

## Get the most out of it

### Words

- The link has the name of the page: "Continue: 7 The walls"
- The way to begin has the name of the first page

### Limits

- One app has it
- On another device the page is not known, unless the app keeps it elsewhere
- With no script the way to begin is there and the link is not, if the markup hides it

### Continue with no name

**Not so.** A person does not know where it goes.

continue.bad-blind.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div data-part="continue" data-el="continue"><a data-el="link" href="#somewhere">Continue</a></div>

<script type="module">
import './lib/continue.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Reader](../parts/reader.md), [Pager](../parts/pager.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter` | native, on a link |

- Both are native links, and what is not there is hidden for a screen reader too
- The link says where it goes: the word and the name of the page are read as one

## What it is made of

### Elements

- **continue**: any element round the links; it is the component
- **link**: an a: back to the last page
- **say**: optional: in a link, "Continue" or "Begin"
- **words**: optional: in the link, the name of that page
- **start**: optional: an a to begin, seen only when there is no last page
- **first**: optional: in the way to begin, the name of the first page

### States

- **a place**: `start[hidden]`
- **no place yet**: `link[hidden]`
- **hover**: `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

None.

#### Calls

- **resume(part, {href, words})**: there is a place to go back to; null: there is none

```js
import { resume } from './lib/continue.js';
```

### Rules

#### The library never

- stores a page
- asks where a person was

#### The library writes

- href and hidden on the link
- hidden on start
- the text of words

#### When your app draws the state (data-controlled)

the app writes them itself, and does not call `resume()`

#### A theme draws

- the link as the first thing that one does on the page
- the name of the page, larger than the word before it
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

https://github.com/apcanario/learning at 9daef92: `kit/shell.js`:247 to :260 (updateContinue)

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
