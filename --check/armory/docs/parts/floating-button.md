[Actions](../components.md#actions)

# Floating button

(In progress)

The one thing that most people come to a page for, always in reach at the foot of the window.

It works, but not each theme draws it yet.

## The component

### A long list of orders

**Good.** One can begin an order from any place of the list, and the last order still ends over the button.

floating-button.orders.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/floating-button.css">
<style>button { min-width: 44px; min-height: 44px; font: inherit; } #new { padding: 0 20px; border: 0; background: #161616; color: #fff; } [data-part="menu"] { padding: 4px; } [data-part="menu"]:popover-open { display: grid; } main { padding-bottom: 92px; } li { padding: 14px 0; border-bottom: 1px solid #ccc; }</style>

<div data-part="floating-button" data-el="floating-button" data-shrinks>
<button type="button" data-el="button" id="new" popovertarget="begin"><span data-el="words">New</span></button>
<div data-part="menu" data-el="menu" id="begin" popover data-side="over" data-from="end">
<button type="button" data-el="item" value="order">Order</button>
<button type="button" data-el="item" value="invoice">Invoice</button>
</div>
</div>
<main>
<h1>Orders</h1>
<ul>
<li><a href="#1042">Mill Bakery, twelve rye loaves</a></li>
<li><a href="#1041">Harbour School, forty rolls</a></li>
<li><a href="#1040">North Garage, two butter cakes</a></li>
<li><a href="#1039">West Clinic, twenty oat loaves</a></li>
</ul>
</main>

<script type="module">
import './lib/floating-button.js';
import { mount } from './lib/core.js';

mount(document);
document.getElementById('begin').addEventListener('partchange', e => { if (e.detail.value) location.hash = `new-${e.detail.value}`; });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Floating button from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py floating-button --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`floating-button.js`](../try/lib/floating-button.js)
- [`hang.js`](../try/lib/hang.js)
- [`menu.js`](../try/lib/menu.js)
- [`lib.css`](../try/lib/lib.css)
- [`floating-button.css`](../try/lib/floating-button.css)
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

- A list is long, people read it on a phone, and the usual next step is to begin a new one (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Floating button and its menu": a round button that floats over the page for the main action)
- There are a few things to begin with, and each is as likely as the others (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Floating button and its menu": it can open a small menu)

### Not when

- The window is wide, or the page is short
  
  **Then: [Page head](../parts/page-head.md)**. There is room for the action at the title, and nothing has to lie over the page.
- It sends the form that one fills in
  
  **Then: [Button](../parts/button.md)**. That one belongs at the end of the form, where a person is when it is full.
- It acts on rows that are ticked
  
  **Then: [Act on many](../parts/act-on-many.md)**. It says how many, and has room for more than one act.
- A person looks for help, or for a talk with someone
  
  **Then: [Help button](../parts/help-button.md)**. The corner is for the main action, and two things there lie over each other.

**Other components send you here when**

- It does something and goes nowhere (Rather than [Foot bar](foot-bar.md): a person who looks for a place must not send or write something)

## How to use it

### Your app gives

- Room at the end of the page, as high as the button with its two gaps, or the last row lies under it for ever
- What the button does, or what each item of the menu begins
- Another place for the action where the window is wide
- `--foot`, when a bar stands at the foot of the page

**The markup alone, with no script**

floating-button.html:

```html
<div data-part="floating-button" data-el="floating-button" data-shrinks>
<button type="button" data-part="button" data-kind="main" data-sign="plus" data-el="button" popovertarget="begin"><span data-el="words">New</span></button>
<div data-part="menu" data-el="menu" id="begin" popover data-side="over" data-from="end">
<button type="button" data-el="item" value="order">Order</button>
<button type="button" data-el="item" value="invoice">Invoice</button>
<button type="button" data-el="item" value="customer">Customer</button>
</div>
</div>
```

## Get the most out of it

### Words

- One or two words that say what comes: "New order"
- With a menu the button says "New", and the items say what: "Order", "Invoice"
- With no words the `aria-label` says all of it: "New order", and not "Plus"

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- It covers what is under it until one scrolls on: a small button at the end of a row can be hard to hit
- One in a page. A second one lies over the first
- With no script its words stay, and the menu opens where the browser puts it
- No person has tested it with a screen reader

### A button that throws away

**Not so.** It is always under the thumb, so one presses it by mistake; and nobody comes to the page for it.

floating-button.bad-delete.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/floating-button.css">
<style>button { min-width: 44px; min-height: 44px; font: inherit; } main { padding-bottom: 92px; }</style>

<div data-part="floating-button" data-el="floating-button">
<button type="button" data-el="button"><span data-el="words">Delete all</span></button>
</div>
<main>
<h1>Orders</h1>
<p>Mill Bakery, twelve rye loaves</p>
</main>

<script type="module">
import './lib/floating-button.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Button](../parts/button.md), [Menu](../parts/menu.md), [Page head](../parts/page-head.md), [Split button](../parts/split-button.md), [Foot bar](../parts/foot-bar.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | one stop, before the content |
| `Enter, Space` | native: does the action, or opens the menu with the focus on its first item |
| `ArrowDown, ArrowUp` | on the button: opens the menu, at the first or the last item. In the menu: the next, the one before |
| `Escape` | closes the menu; the focus is on the button again |

- The keyboard reaches it before the list, and not after two hundred rows
- Its name is heard whole also when its words are gone
- What has the focus is not under it: the browser scrolls it clear
- The menu is a menu for a screen reader, with the keys of one

## What it is made of

### Elements

- **floating-button**: a div; it is the component, and it has the place. In the markup it stands before the content of the page, so the Tab key reaches it early. Outside of what has a transform, for that would take its place away
- **button**: a native button with `data-part="button"`, `data-kind="main"` and `data-sign="plus"`. With no menu it has no popovertarget, and its click is the app's
- **words**: optional: a span with the name of the action. Without it the button has an `aria-label`
- **menu**: optional: the component menu (`parts/menu.json`), right after the button: two to six ways to begin
- **item**: optional: with a menu, see `parts/menu.json`

#### Takes

- **`data-shrinks`**: optional: the words go while a person reads down, and come back on the way up
- **`data-in`**: optional: "frame". It stands at the foot of the box round it, and not of the window. The app gives that box a position
- **`--floating-edge`**: how far from both edges, 16px with none
- **`--foot`**: what the page keeps free at its foot, as a bar: the button stands over it

#### Layout

`floating-button.css`: fixed at the foot, at the end of the line, equally far from both edges. The page gets scroll-padding at its foot, so the browser scrolls what has the focus clear of the button; an own scroll-padding of the app wins. In a frame, and with the component in a shadow root, the app gives it to what scrolls there. On paper the button is not there

#### The rule

one for a page, for the one thing that most people come for. The words go after 8 px down, and come back after 8 px up and at the top of the page. They stay while the menu is open. What scrolls sideways, or in a box of its own, does not count

### States

- **rest**: as it is
- **hover**: `button:hover`
- **focus**: `button:focus-visible`
- **pressed**: `button:active`
- **closed**: `menu:not(:popover-open)`
- **open**: `menu:popover-open`; at the button `aria-expanded="true"`
- **opening**: @starting-style
- **closing**: transition-behavior: allow-discrete
- **small**: `data-small` on the component: the words are heard and not seen
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: of the menu: {open} before it opens or closes, and {value, on, item} when one was chosen (`parts/menu.json`). With no menu there is none: listen to the click of the button

### Rules

#### The library never

- hides the button
- makes room at the end of the page: the app does, or the last row lies under it
- does the action

#### The library writes

- `data-small` on the component
- what menu sets: roles, names, `aria-expanded` and the place of the menu

#### When your app draws the state (data-controlled)

`data-controlled` on the component: the app writes `data-small`. The menu has its own

#### A theme draws

- the button as the loudest thing of the page, with an opaque ground: words go past under it
- an edge or a gap that tells it from what lies under it
- the sign, with 3:1
- a square with the sign alone when it is small
- that its menu is open, with no colour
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

docs/plans/ar-17/README.md, the line "Floating button and its menu". No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
