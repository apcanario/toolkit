[Navigation](../components.md#navigation)

# Product menu

(In progress)

A button in the head of an app that leads to the other products of the same firm.

It works, but not each theme draws it yet.

## The component

### The products of a firm

**Good.** Four that one needs often, with what they are for, and two more after a press.

product-menu.firm.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/product-menu.css">
<style>
/* a theme draws it. With no theme these lines do */
header { display: flex; align-items: center; gap: 8px; }
[data-el="opener"] { width: 44px; height: 44px; }
[data-el="link"] { min-height: 44px; padding: 6px 12px; }
[data-el="link"][aria-current] { font-weight: 700; }
[data-el="more"] { width: 100%; min-height: 44px; }
</style>

<header>
<div data-part="product-menu" data-el="product-menu">
<button type="button" data-el="opener" aria-label="Products">&#8759;</button>
<nav data-el="box" popover>
<ul data-el="list">
<li data-el="entry"><a data-el="link" href="#tern" aria-current="true"><span data-el="name">Tern</span> <span data-el="about">Invoices and payments</span></a></li>
<li data-el="entry"><a data-el="link" href="#kite"><span data-el="name">Kite</span> <span data-el="about">Orders of the shop</span></a></li>
<li data-el="entry"><a data-el="link" href="#heron"><span data-el="name">Heron</span> <span data-el="about">Goods in the store</span></a></li>
<li data-el="entry"><a data-el="link" href="#wren"><span data-el="name">Wren</span> <span data-el="about">Pay and holidays</span></a></li>
</ul>
<button type="button" data-el="more">All 6 products</button>
<ul data-el="rest" hidden>
<li data-el="entry"><a data-el="link" href="#plover"><span data-el="name">Plover</span> <span data-el="about">Letters to customers</span></a></li>
<li data-el="entry"><a data-el="link" href="#swift"><span data-el="name">Swift</span> <span data-el="about">Trips and receipts</span></a></li>
</ul>
</nav>
</div>
<strong>Tern</strong>
</header>
<main id="tern"><p>Invoices and payments</p></main>

<script type="module">
import './lib/product-menu.js';
import { mount } from './lib/core.js';
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Product menu from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py product-menu --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`hang.js`](../try/lib/hang.js)
- [`product-menu.js`](../try/lib/product-menu.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)
- [`product-menu.css`](../try/lib/product-menu.css)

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

- A person works in two or more products of one firm, and goes from one to the other in a day (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Product menu": go to another product)
- There are more products than a head has room for, and each person needs three or four of them (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Change of product": all products or only recent and frequent ones)

### Not when

- The links lead to the pages of this app
  
  **Then: [Top bar](../parts/top-bar.md)**. Pages are seen all the time; what is behind a button is found by few.
- There are many pages in groups
  
  **Then: [Side nav](../parts/side-nav.md)**. It has room for them, and says where one is.
- The entries do something, and lead nowhere
  
  **Then: [Menu](../parts/menu.md)**. Those are actions, and a menu has the arrows for them.
- There is one other product
  
  **Then: The native `<a>`**. One link is one press, and a box makes it two.

## How to use it

### Your app gives

- The products that this person has. One that they cannot open is not in it
- `aria-current="true"` on the product that is open
- First the ones that a person needs often, and in rest those that they seldom need
- A place that stays the same in each of the products: first or last in the head

**The markup alone, with no script**

product-menu.html:

```html
<div data-part="product-menu" data-el="product-menu">
<button type="button" data-el="opener" aria-label="Products"></button>
<nav data-el="box" popover>
<ul data-el="list">
<li data-el="entry"><a data-el="link" href="#tern" aria-current="true"><span data-el="name">Tern</span> <span data-el="about">Invoices and payments</span></a></li>
<li data-el="entry"><a data-el="link" href="#kite"><span data-el="name">Kite</span> <span data-el="about">Orders of the shop</span></a></li>
<li data-el="entry"><a data-el="link" href="#heron"><span data-el="name">Heron</span> <span data-el="about">Goods in the store</span></a></li>
<li data-el="entry"><a data-el="link" href="#wren"><span data-el="name">Wren</span> <span data-el="about">Pay and holidays</span></a></li>
</ul>
<button type="button" data-el="more">All 6 products</button>
<ul data-el="rest" hidden>
<li data-el="entry"><a data-el="link" href="#plover"><span data-el="name">Plover</span> <span data-el="about">Letters to customers</span></a></li>
<li data-el="entry"><a data-el="link" href="#swift"><span data-el="name">Swift</span> <span data-el="about">Trips and receipts</span></a></li>
</ul>
</nav>
</div>
```

## Get the most out of it

### Words

- The button has the name "Products"
- The name of a product, and two to four words on what it is for: "Pay and holidays"
- The button for the rest says how many there are: "All 7 products"

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- A person with a keyboard goes to one link after the other, and no key goes a line down in the grid
- No search: with more than about twenty products a page for them is better
- With no script the button opens nothing
- No person has tested it with a screen reader

### The pages of the app behind it

**Not so.** Three pages have room in the head. Behind nine squares nobody looks for them, and none says that it is the current one.

product-menu.bad-pages.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/product-menu.css">
<style>
/* a theme draws it. With no theme these lines do */
header { display: flex; align-items: center; gap: 8px; }
[data-el="opener"] { width: 44px; height: 44px; }
[data-el="link"] { min-height: 44px; padding: 6px 12px; }
[data-el="link"][aria-current] { font-weight: 700; }
[data-el="more"] { width: 100%; min-height: 44px; }
</style>

<header>
<div data-part="product-menu" data-el="product-menu">
<button type="button" data-el="opener" aria-label="Menu">&#8759;</button>
<nav data-el="box" popover>
<ul data-el="list">
<li data-el="entry"><a data-el="link" href="#today"><span data-el="name">Today</span></a></li>
<li data-el="entry"><a data-el="link" href="#invoices"><span data-el="name">Invoices</span></a></li>
<li data-el="entry"><a data-el="link" href="#people"><span data-el="name">People</span></a></li>
</ul>
</nav>
</div>
<strong>Tern</strong>
</header>

<script type="module">
import './lib/product-menu.js';
import { mount } from './lib/core.js';
mount(document);
</script>
```

### Beside it

[Top bar](../parts/top-bar.md), [Menu](../parts/menu.md), [Popover](../parts/popover.md), [Side nav](../parts/side-nav.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | on the opener: opens and closes the box, and the focus stays there. On more: shows the rest, with the focus on its first link |
| `Tab` | native: from the opener through the links. When the focus leaves the box, it closes |
| `Enter` | native: follows a link, and the box closes |
| `Escape` | closes the box, and the focus goes back to the opener |

- A screen reader finds the open box as a region with a name, and hears how many products there are
- The product of now is heard as the current one
- These are links and no menu, so a person goes through them as through any links of a page
- After a link, and when the box closes, the focus is on the button

## What it is made of

### Elements

- **product-menu**: any element, as the first or the last one in the head of the app; it is the component
- **opener**: in it: a native button with `type="button"`. With a sign alone it has a name (`aria-label`). The library ties it to the box
- **box**: after the opener: a nav that is a native popover (the attribute popover). It takes the name of the opener, or its own `aria-label`
- **list**: in the box: a ul with the products that a person has, each one in an entry
- **entry**: in the list and in the rest: a li, one for each product
- **link**: in the entry: a link to the product. `aria-current="true"` on the one that is open: the app writes it
- **name**: in the link: the name of the product
- **about**: optional, in the link: what it is for, in two to four words
- **more**: optional, after the list: a native button with `type="button"` that shows the rest
- **rest**: optional, after more: a ul as the list, with hidden, for what one seldom needs

#### Takes

- **`--products`**: a CSS property on the box: how many products stand side by side. 1 when it is missing
- **`data-side`, `data-from`**: on the box: as in `popover`

#### Layout

`product-menu.css`: the products in columns. `hang.css`: the place of the box, and it scrolls when it is higher than its room

#### The rule

a link that a person takes closes the box, also when the app takes the click (preventDefault), and the focus is on the opener again. With Ctrl, Cmd or Shift the link opens beside this page, and the box stays. The rest is away each time the box opens; while the product of now is in it, it always shows. A key that is held opens the box one time, and follows no link

### States

- **rest**: as it is
- **hover**: `opener:hover`, `link:hover`, `more:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **closed**: `box:not(:popover-open)`
- **open**: `box:popover-open`; at the opener `aria-expanded="true"`
- **opening**: @starting-style
- **closing**: transition-behavior: allow-discrete
- **current**: `link[aria-current]`, but for `aria-current="false"`
- **all of them**: rest has no hidden, and more has it
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {open}, at the box, before it opens and before it closes. `preventDefault()` stops the opening. {all: true}, at the component, before the rest shows; `preventDefault()` leaves it away
- **click**: native, at each link

### Rules

#### The library never

- makes a node
- says which product is open, or which ones a person has
- counts which ones are used often
- has the role menu: these are links

#### The library writes

- popovertarget and `aria-expanded` on the opener
- `aria-label` on the box, from the opener
- hidden on rest and more
- what `hang.js` sets on the box: left, top, `data-hangs`

#### When your app draws the state (data-controlled)

the app writes hidden, the name of the box and `aria-expanded`, and ties the opener to the box. The library sends `partchange`, closes the box after a link and gives the focus back

#### A theme draws

- a sign on the opener, and one that says that a press closes it while the box is open
- the name of a product stronger than what it is for
- the product of now in more than its colour
- a hit area of 44 by 44 px or more, 24 or more when dense
- a focus mark with 3:1 against the ground
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`196c249c`](https://github.com/apcanario/toolkit/commit/196c249c), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.5.0 (2026-12-28)

**Where it comes from**

The line "Change of product" of docs/plans/ar-17/README.md, and the disclosure navigation of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
