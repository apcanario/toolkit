[Reading and media](../components.md#reading-and-media)

# Picture row

(In progress)

Pictures or cards in one row, some in view, and a person goes on to the rest.

It works, but not each theme draws it yet.

## The component

### What goes with a tent

**Good.** Only whole pictures stand in the row, each has a name and a price, and a link goes to all of them.

picture-row.tent.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/picture-row.css">
<style>body { margin: 16px; font: 16px/1.35 system-ui, sans-serif; } [data-part="picture-row"] { --row-gap: 16px; } [data-el="head"] { gap: 0 16px; margin-bottom: 16px; } h2 { font-size: 21px; } a { color: inherit; } [data-el="link"] { text-decoration: none; } [data-el="name"] { margin-top: 10px; font-weight: 500; } [data-el="foot"] { gap: 12px 6px; margin-top: 16px; } [data-el="line"] { background: linear-gradient(#767676 0 0) center / 100% 1px no-repeat; } [data-el="line"]::before { background: #161616; } button { width: 44px; height: 44px; border: 1px solid; background: none; color: inherit; font: inherit; } button[aria-disabled="true"] { color: #999; } [data-sign="before"]::before { content: "\2190"; } [data-sign="after"]::before { content: "\2192"; } :focus-visible { outline: 2px solid; outline-offset: 2px; }</style>

<main>
<div data-part="picture-row" data-el="picture-row" role="group" aria-labelledby="goes-with">
<div data-el="head"><h2 data-el="heading" id="goes-with">Goes with the tent</h2><a data-el="all" href="#all">Show all 7</a></div>
<ul data-el="list" role="list">
<li data-el="item"><a data-el="link" href="#rain-cover"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%233d2c22' d='M1.3 2h.2v3h-.2zM6.5 2h.2v3h-.2z'/%3E%3Cpath fill='%23c2641d' d='M.8 2.4L4 1.2l3.2 1.2v.5H.8z'/%3E%3C/svg%3E" alt="A rain cover, stretched over two poles" width="800" height="600" loading="lazy"><span data-el="name">Rain cover</span><span data-el="more">64 €</span></a></li>
<li data-el="item"><a data-el="link" href="#ground-sheet"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23e2dccf' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%23c9bfa9' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%235b6e78' d='M1.8 2.5h4.4v2.500H1.8z'/%3E%3Cpath fill='%2341525b' d='M1.8 3.300h4.4v.2H1.8zM1.8 4.100h4.4v.2H1.8z'/%3E%3C/svg%3E" alt="A ground sheet, folded" width="800" height="600" loading="lazy"><span data-el="name">Ground sheet</span><span data-el="more">28 €</span></a></li>
<li data-el="item"><a data-el="link" href="#lamp"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%231f2a44' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%2318202f' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%233d2c22' d='M2.900 1h2.200v.2H2.900zM2.900 1h.2v1h-.2zM4.900 1h.2v1h-.2zM2.500 4.400h3V5h-3z'/%3E%3Cpath fill='%23f3bd63' d='M2.700 2h2.600v2.400H2.700z'/%3E%3C/svg%3E" alt="A lamp with a handle, lit" width="800" height="600" loading="lazy"><span data-el="name">Lamp</span><span data-el="more">35 €</span></a></li>
<li data-el="item"><a data-el="link" href="#pegs"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23e2dccf' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%23c9bfa9' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%233d2c22' d='M1.500 1.200h.7v.3h-.4V4.500l-.15.4-.15-.4z'/%3E%3Cpath fill='%233d2c22' d='M2.900 1.200h.7v.3h-.4V4.500l-.15.4-.15-.4z'/%3E%3Cpath fill='%233d2c22' d='M4.300 1.200h.7v.3h-.4V4.500l-.15.4-.15-.4z'/%3E%3Cpath fill='%233d2c22' d='M5.700 1.200h.7v.3h-.4V4.500l-.15.4-.15-.4z'/%3E%3C/svg%3E" alt="Four pegs beside each other" width="800" height="600" loading="lazy"><span data-el="name">Pegs, 10</span><span data-el="more">9 €</span></a></li>
<li data-el="item"><a data-el="link" href="#stove"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23e2dccf' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%23c9bfa9' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%235b6e78' d='M2.700 3h2.600v2H2.700z'/%3E%3Cpath fill='%233d2c22' d='M3.700 2.300h.6V3h-.6zM2.200 2h3.600v.3H2.200z'/%3E%3Cpath fill='%23c2641d' d='M2.700 3.700h2.600v.5H2.700z'/%3E%3C/svg%3E" alt="A gas stove with its bottle" width="800" height="600" loading="lazy"><span data-el="name">Stove</span><span data-el="more">48 €</span></a></li>
<li data-el="item"><a data-el="link" href="#sleeping-bag"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23e2dccf' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%23c9bfa9' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%236d8052' d='M1.700 2.800h4.600V5H1.700z'/%3E%3Cpath fill='%233d2c22' d='M2.600 2.800h.3V5h-.3zM5.100 2.800h.3V5h-.3z'/%3E%3C/svg%3E" alt="A sleeping bag, rolled up" width="800" height="600" loading="lazy"><span data-el="name">Sleeping bag</span><span data-el="more">79 €</span></a></li>
<li data-el="item"><a data-el="link" href="#mug"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23e2dccf' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%23c9bfa9' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%237d8d95' d='M2.700 2.200h2.400V5H2.700z'/%3E%3Cpath fill='%2341525b' d='M5.100 2.700h1v1.600h-1V4h.7V3h-.7zM2.700 2.200h2.400v.2H2.700z'/%3E%3C/svg%3E" alt="A mug of steel" width="800" height="600" loading="lazy"><span data-el="name">Mug</span><span data-el="more">7 €</span></a></li>
</ul>
<div data-el="foot" hidden><span data-el="line" aria-hidden="true"></span><p data-el="at" data-text="{from} to {to} of {all}" data-one="{n} of {all}">1 to 2 of 7</p><button type="button" data-part="button" data-el="before" data-sign="before" aria-label="Pictures before"></button><button type="button" data-part="button" data-el="after" data-sign="after" aria-label="More pictures"></button></div>
<p data-el="told" role="status"></p>
</div>
</main>

<script type="module">
import './lib/picture-row.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Picture row from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py picture-row --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`picture-row.js`](../try/lib/picture-row.js)
- [`said.js`](../try/lib/said.js)
- [`lib.css`](../try/lib/lib.css)
- [`picture-row.css`](../try/lib/picture-row.css)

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

- A shop shows some things that go with this one, and the page has other work (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Picture row": for shops)
- There are more pictures or cards than the width has room for, and all are of the same weight (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Carousel": a row of pictures or cards that a person moves through, some at a time)

### Not when

- The pictures show one thing, and one of them is large
  
  **Then: [Gallery](../parts/gallery.md)**. A small one brings the large one, and the text beside it stays.
- A person looks for one of many things
  
  **Then: Nothing here**. A grid of cards on a page shows all of them, and what is out of view here is seldom found.
- News go by at the top of a page
  
  **Then: Nothing here**. Few people see the second one: write the most important one, and leave the others out.
- The words are the main thing, and one compares them
  
  **Then: [Table](../parts/table.md)**. In a table the numbers stand under each other.

**Other components send you here when**

- They are different things, as what goes with a product (Rather than [Gallery](gallery.md): each of them has a page of its own, and none is the large one)

## How to use it

### Your app gives

- The items as markup, the most useful one first, for the last ones are seen least
- A file for each picture that is as large as it is shown, and `loading="lazy"` for the later ones
- A page with all of them, when there are more than about ten
- How many stand in view, when the numbers of the component do not fit

**The markup alone, with no script**

picture-row.html:

```html
<div data-part="picture-row" data-el="picture-row" role="group" aria-labelledby="goes-with">
<div data-el="head"><h2 data-el="heading" id="goes-with">Goes with the tent</h2><a data-el="all" href="#all">Show all 7</a></div>
<ul data-el="list" role="list">
<li data-el="item"><a data-el="link" href="#rain-cover"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%233d2c22' d='M1.3 2h.2v3h-.2zM6.5 2h.2v3h-.2z'/%3E%3Cpath fill='%23c2641d' d='M.8 2.4L4 1.2l3.2 1.2v.5H.8z'/%3E%3C/svg%3E" alt="A rain cover, stretched over two poles" width="800" height="600" loading="lazy"><span data-el="name">Rain cover</span><span data-el="more">64 €</span></a></li>
<li data-el="item"><a data-el="link" href="#ground-sheet"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23e2dccf' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%23c9bfa9' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%235b6e78' d='M1.8 2.5h4.4v2.500H1.8z'/%3E%3Cpath fill='%2341525b' d='M1.8 3.300h4.4v.2H1.8zM1.8 4.100h4.4v.2H1.8z'/%3E%3C/svg%3E" alt="A ground sheet, folded" width="800" height="600" loading="lazy"><span data-el="name">Ground sheet</span><span data-el="more">28 €</span></a></li>
<li data-el="item"><a data-el="link" href="#lamp"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%231f2a44' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%2318202f' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%233d2c22' d='M2.900 1h2.200v.2H2.900zM2.900 1h.2v1h-.2zM4.900 1h.2v1h-.2zM2.500 4.400h3V5h-3z'/%3E%3Cpath fill='%23f3bd63' d='M2.700 2h2.600v2.400H2.700z'/%3E%3C/svg%3E" alt="A lamp with a handle, lit" width="800" height="600" loading="lazy"><span data-el="name">Lamp</span><span data-el="more">35 €</span></a></li>
<li data-el="item"><a data-el="link" href="#pegs"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23e2dccf' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%23c9bfa9' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%233d2c22' d='M1.500 1.200h.7v.3h-.4V4.500l-.15.4-.15-.4z'/%3E%3Cpath fill='%233d2c22' d='M2.900 1.200h.7v.3h-.4V4.500l-.15.4-.15-.4z'/%3E%3Cpath fill='%233d2c22' d='M4.300 1.200h.7v.3h-.4V4.500l-.15.4-.15-.4z'/%3E%3Cpath fill='%233d2c22' d='M5.700 1.200h.7v.3h-.4V4.500l-.15.4-.15-.4z'/%3E%3C/svg%3E" alt="Four pegs beside each other" width="800" height="600" loading="lazy"><span data-el="name">Pegs, 10</span><span data-el="more">9 €</span></a></li>
<li data-el="item"><a data-el="link" href="#stove"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23e2dccf' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%23c9bfa9' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%235b6e78' d='M2.700 3h2.600v2H2.700z'/%3E%3Cpath fill='%233d2c22' d='M3.700 2.300h.6V3h-.6zM2.200 2h3.600v.3H2.200z'/%3E%3Cpath fill='%23c2641d' d='M2.700 3.700h2.600v.5H2.700z'/%3E%3C/svg%3E" alt="A gas stove with its bottle" width="800" height="600" loading="lazy"><span data-el="name">Stove</span><span data-el="more">48 €</span></a></li>
<li data-el="item"><a data-el="link" href="#sleeping-bag"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23e2dccf' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%23c9bfa9' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%236d8052' d='M1.700 2.800h4.600V5H1.700z'/%3E%3Cpath fill='%233d2c22' d='M2.600 2.800h.3V5h-.3zM5.100 2.800h.3V5h-.3z'/%3E%3C/svg%3E" alt="A sleeping bag, rolled up" width="800" height="600" loading="lazy"><span data-el="name">Sleeping bag</span><span data-el="more">79 €</span></a></li>
<li data-el="item"><a data-el="link" href="#mug"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23e2dccf' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%23c9bfa9' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%237d8d95' d='M2.700 2.200h2.400V5H2.700z'/%3E%3Cpath fill='%2341525b' d='M5.100 2.700h1v1.600h-1V4h.7V3h-.7zM2.700 2.200h2.400v.2H2.700z'/%3E%3C/svg%3E" alt="A mug of steel" width="800" height="600" loading="lazy"><span data-el="name">Mug</span><span data-el="more">7 €</span></a></li>
</ul>
<div data-el="foot" hidden><span data-el="line" aria-hidden="true"></span><p data-el="at" data-text="{from} to {to} of {all}" data-one="{n} of {all}">1 to 2 of 7</p><button type="button" data-part="button" data-el="before" data-sign="before" aria-label="Pictures before"></button><button type="button" data-part="button" data-el="after" data-sign="after" aria-label="More pictures"></button></div>
<p data-el="told" role="status"></p>
</div>
```

## Get the most out of it

### Words

- The name of the row says why these are here: "Goes with the tent", and not "Recommended"
- The words of a picture say what is on it
- The link to all says how many there are: "Show all 7"
- The buttons say what comes: "More pictures"

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- It does not move by itself, and there is no setting for it
- With many items the keyboard stops at each link; one key goes to the last one, and from there out of the row
- A mouse cannot drag the row: it has the buttons and the wheel
- With no script there are no buttons and no words: the bar of the browser is there, and a finger and the keyboard go through the row
- No person has tested it with a screen reader, and no hand on a real phone

### One large picture that says everything

**Not so.** Three messages share one place: most people see the first one alone, and words in a picture do not get larger. Write the one that matters into the page.

picture-row.bad-banner.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/picture-row.css">
<style>body { margin: 16px; font: 16px/1.35 system-ui, sans-serif; } [data-part="picture-row"] { --row-gap: 16px; } [data-el="head"] { gap: 0 16px; margin-bottom: 16px; } h2 { font-size: 21px; } a { color: inherit; } [data-el="link"] { text-decoration: none; } [data-el="name"] { margin-top: 10px; font-weight: 500; } [data-el="foot"] { gap: 12px 6px; margin-top: 16px; } [data-el="line"] { background: linear-gradient(#767676 0 0) center / 100% 1px no-repeat; } [data-el="line"]::before { background: #161616; } button { width: 44px; height: 44px; border: 1px solid; background: none; color: inherit; font: inherit; } button[aria-disabled="true"] { color: #999; } [data-sign="before"]::before { content: "\2190"; } [data-sign="after"]::before { content: "\2192"; } :focus-visible { outline: 2px solid; outline-offset: 2px; }</style>

<main>
<div data-part="picture-row" data-el="picture-row" role="group" aria-label="News" style="--row-view: 1; --row-shape: 8 / 3">
<ul data-el="list" role="list">
<li data-el="item"><a data-el="link" href="#1"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='300' viewBox='0 0 800 300'%3E%3Cpath fill='%2341525b' d='M0 0h800v300H0z'/%3E%3Ctext x='40' y='165' fill='white' font-family='sans-serif' font-size='44'%3EWinter prices until Sunday%3C/text%3E%3C/svg%3E" alt="Banner 1" width="800" height="300"></a></li>
<li data-el="item"><a data-el="link" href="#2"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='300' viewBox='0 0 800 300'%3E%3Cpath fill='%233d2c22' d='M0 0h800v300H0z'/%3E%3Ctext x='40' y='165' fill='white' font-family='sans-serif' font-size='44'%3EClosed on 1 January%3C/text%3E%3C/svg%3E" alt="Banner 2" width="800" height="300"></a></li>
<li data-el="item"><a data-el="link" href="#3"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='300' viewBox='0 0 800 300'%3E%3Cpath fill='%238f430f' d='M0 0h800v300H0z'/%3E%3Ctext x='40' y='165' fill='white' font-family='sans-serif' font-size='44'%3ENew: tents for four%3C/text%3E%3C/svg%3E" alt="Banner 3" width="800" height="300"></a></li>
</ul>
<div data-el="foot" hidden><span data-el="line" aria-hidden="true"></span><p data-el="at" data-text="{from} to {to} of {all}" data-one="{n} of {all}">1 of 3</p><button type="button" data-part="button" data-el="before" data-sign="before" aria-label="Pictures before"></button><button type="button" data-part="button" data-el="after" data-sign="after" aria-label="More pictures"></button></div>
<p data-el="told" role="status"></p>
</div>
</main>

<script type="module">
import './lib/picture-row.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Gallery](../parts/gallery.md), [Large picture](../parts/large-picture.md), [Pager](../parts/pager.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: each link is a stop, and the browser brings it into view; then the two buttons. When nothing in the items can be pressed, the row itself is one stop |
| `ArrowLeft, ArrowRight` | on an item: to the next one that has something to press, as one reads. On the row itself: one item on. No way round at an end |
| `Home, End` | to the first and to the last item |
| `Enter, Space` | native: a link opens, a button moves the row by as many items as are in view. The focus stays on the button |

- A list with a name: a screen reader says how many items there are, and reaches those that are out of view too
- After a button, or an arrow on the row itself, a screen reader hears which ones are in view now, one time, when the row stands still
- The focus stays on the button, so one can press it again; at the end it is off and keeps the focus
- Nobody must swipe: the two buttons and the keys do all of it
- With less motion the row jumps and does not glide

## What it is made of

### Elements

- **picture-row**: any element with `role="group"`, named by `aria-labelledby` or `aria-label`; it is the component
- **head**: optional: round the name and the link
- **heading**: optional: a native heading, the name of the row
- **all**: optional: a native link to a page with all of them: the second way to the rest
- **list**: a ul with `role="list"`. It scrolls
- **item**: an li, one for each picture or card. All are equally wide
- **link**: optional, in item: a native link round the picture and its words. Another control in its place works too
- **name**: optional, in item: what it is, in a few words
- **more**: optional, in item: one more line, as a price or a day
- **foot**: with `hidden` in the markup: round the line, the words and the buttons. The library shows it when not all items fit
- **line**: in foot, with `aria-hidden="true"`: it shows which piece of the row is in view
- **at**: in foot: which ones are in view, in words
- **before**: in foot: a button with `aria-label`, to the items before
- **after**: in foot: a button with `aria-label`, to the items after
- **told**: with `role="status"`: what a screen reader hears after a button, or a key on the row itself, moved it. Not seen

#### Takes

- **`data-text`**: on at: the words, with {from}, {to} and {all}
- **`data-one`**: on at: the words when one item is in view, with {n} and {all}
- **`--row-view`**: how many stand in view at once, 1 for one large picture at a time. With none: 2, and 3 from 520 px of its own width, 4 from 800, 5 from 1100
- **`--row-shape`**: the shape of a picture, 4 / 3 with none

#### Layout

`picture-row.css`: one row with as many whole items as it has room for, so it begins and ends at the edges of its place. It needs a place with a width of its own. A finger, a wheel and a button always stop at the edge of an item. The name of the row and the link stand over it; the line, the words and the two buttons under it. On paper all items are there, in rows

#### Order

- **name, more**: as one reads: under the picture
- **before, after**: as one reads: before comes first

#### The rule

it never moves by itself. All items are always there for a screen reader, as a list, also those that are not in view

### States

- **rest**: as it is
- **hover**: `link:hover`, `all:hover`, before and `after:hover`
- **focus**: `link:focus-visible`, `all:focus-visible`, before and `after:focus-visible`, `list:focus-visible`
- **pressed**: `link:active`, `all:active`, before and `after:active`
- **at an end**: before or after with `aria-disabled="true"`; it keeps the focus
- **all in view**: `foot[hidden]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: { at, item, by } on the component, before the row moves: the number and the element of the first item that will be in view, and what moved it: button, key, focus or app. `preventDefault()` keeps the row where it is. A finger or a wheel sends nothing

#### Calls

- **show(el, item)**: brings an item into view, if it is not

```js
import { show } from './lib/picture-row.js';
```

### Rules

#### The library never

- moves by itself
- goes round from the last item to the first
- hides an item from a screen reader
- loads a picture, or asks for more items
- moves the focus to an item when a button moves the row

#### The library writes

- hidden on foot
- `aria-disabled` on before and after
- the text of at and of told
- `--row-from` and `--row-part` on the component, for the line
- `tabindex="0"` and `data-stop` on the list, with the name of the component, when nothing in it can be pressed

#### When your app draws the state (data-controlled)

with `data-controlled` on the component the app writes all of these and scrolls the list; the library sends `partchange`. When `by` is focus, the app puts the focus on the item too

#### A theme draws

- the pictures on one grid, all of one shape
- the piece of the line that is in view with 3:1, and thicker than the rest of it
- a button at its end
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more, 24 or more when dense
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`2127b2e4`](https://github.com/apcanario/toolkit/commit/2127b2e4), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

The line "Carousel" of docs/plans/ar-17/README.md ("Picture row" in short-list.md), and the WAI-ARIA pattern carousel for the buttons and the words. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
