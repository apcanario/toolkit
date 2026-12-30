[Lists and data](../components.md#lists-and-data)

# Sphere swap

(Done)

Two balls of linked things in one place: one is large, the other waits small in a corner, and a tap changes them.

It works, each theme draws it, and no change is planned.

## The component

### A garden and a kitchen

**Good.** Two worlds that have to do with each other: what grows, and what is cooked from it. The data stands in the markup, so it works when it is copied.

sphere-swap.worlds.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/instruments.css">
<link rel="stylesheet" href="./lib/instruments/sphere.css">
<link rel="stylesheet" href="./lib/instruments/sphere-swap.css">

<div style="height: 480px">
<div data-part="sphere-swap" data-el="sphere-swap">
<div data-part="sphere" data-arcs data-el="sphere" data-value="garden" aria-label="Garden">
<p data-el="title">Garden</p>
<p data-el="note">Tap a plant</p>
<div data-el="stage">
<canvas data-el="ball" aria-hidden="true"></canvas>
<div data-el="grip"></div>
<div data-el="names" aria-hidden="true"></div>
<i data-el="mark"></i>
<ul data-el="list"></ul>
</div>
<div data-el="groups" hidden></div>
<script type="application/json" data-el="data">
{
 "points": [
  {"id": "oak", "name": "Oak", "group": "trees", "named": true},
  {"id": "apple", "name": "Apple", "group": "trees", "named": true},
  {"id": "cherry", "name": "Cherry", "group": "trees", "named": true},
  {"id": "hazel", "name": "Hazel", "group": "trees", "named": true},
  {"id": "plum", "name": "Plum", "group": "trees", "named": true},
  {"id": "linden", "name": "Linden", "group": "trees", "named": true},
  {"id": "thyme", "name": "Thyme", "group": "herbs", "named": true},
  {"id": "sage", "name": "Sage", "group": "herbs", "named": true, "state": "ring"},
  {"id": "mint", "name": "Mint", "group": "herbs", "named": true},
  {"id": "dill", "name": "Dill", "group": "herbs", "named": true, "state": "ring"},
  {"id": "fennel", "name": "Fennel", "group": "herbs", "named": true},
  {"id": "chive", "name": "Chive", "group": "herbs", "named": true},
  {"id": "beet", "name": "Beet", "group": "roots", "named": true},
  {"id": "carrot", "name": "Carrot", "group": "roots", "named": true},
  {"id": "leek", "name": "Leek", "group": "roots", "named": true},
  {"id": "garlic", "name": "Garlic", "group": "roots", "named": true},
  {"id": "radish", "name": "Radish", "group": "roots", "named": true},
  {"id": "onion", "name": "Onion", "group": "roots", "named": true}
 ],
 "links": [
  ["oak", "thyme", 3, "shades"],
  ["apple", "mint", 4, "shades"],
  ["garlic", "apple", 5, "guards"],
  ["chive", "carrot", 4, "guards"],
  ["dill", "plum", 2, "feeds"],
  ["hazel", "leek", 2, "shades"],
  ["fennel", "cherry", 3, "feeds"],
  ["onion", "beet", 3, "helps"],
  ["sage", "carrot", 4, "guards"],
  ["linden", "radish", 2, "shades"]
 ],
 "groups": [{"id": "trees", "name": "Trees", "role": 1}, {"id": "herbs", "name": "Herbs", "role": 2}, {"id": "roots", "name": "Roots", "role": 3}],
 "words": {"states": {"full": "grown", "ring": "planned"}}
}
</script>
</div>
<div data-part="sphere" data-arcs data-el="sphere" data-value="kitchen" aria-label="Kitchen">
<p data-el="title">Kitchen</p>
<p data-el="note">Tap a dish</p>
<div data-el="stage">
<canvas data-el="ball" aria-hidden="true"></canvas>
<div data-el="grip"></div>
<div data-el="names" aria-hidden="true"></div>
<i data-el="mark"></i>
<ul data-el="list"></ul>
</div>
<div data-el="groups" hidden></div>
<script type="application/json" data-el="data">
{
 "points": [
  {"id": "leek-soup", "name": "Leek soup", "group": "soups", "named": true},
  {"id": "beet-soup", "name": "Beet soup", "group": "soups", "named": true},
  {"id": "onion-soup", "name": "Onion soup", "group": "soups", "named": true},
  {"id": "broth", "name": "Broth", "group": "soups", "named": true},
  {"id": "apple-pie", "name": "Apple pie", "group": "pies", "named": true},
  {"id": "plum-tart", "name": "Plum tart", "group": "pies", "named": true},
  {"id": "onion-pie", "name": "Onion pie", "group": "pies", "named": true},
  {"id": "cherry-tart", "name": "Cherry tart", "group": "pies", "named": true},
  {"id": "mint-tea", "name": "Mint tea", "group": "drinks", "named": true},
  {"id": "linden-tea", "name": "Linden tea", "group": "drinks", "named": true},
  {"id": "apple-juice", "name": "Apple juice", "group": "drinks", "named": true},
  {"id": "sage-tea", "name": "Sage tea", "group": "drinks", "named": true}
 ],
 "links": [
  ["leek-soup", "broth", 5, "made from"],
  ["beet-soup", "broth", 4, "made from"],
  ["onion-soup", "broth", 4, "made from"],
  ["apple-pie", "mint-tea", 3, "goes with"],
  ["plum-tart", "linden-tea", 2, "goes with"],
  ["onion-pie", "onion-soup", 2, "after"],
  ["apple-pie", "apple-juice", 2, "goes with"],
  ["cherry-tart", "sage-tea", 1, "goes with"]
 ],
 "groups": [{"id": "soups", "name": "Soups", "role": 1}, {"id": "pies", "name": "Pies", "role": 2}, {"id": "drinks", "name": "Drinks", "role": 3}]
}
</script>
</div>
<button data-el="swap" type="button"><span data-el="to">Kitchen</span></button>
<p data-el="said" role="status">Garden</p>
</div>
</div>

<script type="module">
import './lib/instruments/sphere.js';
import './lib/instruments/sphere-swap.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Sphere swap from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Sphere comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py sphere-swap sphere --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`draw/ink.js`](../try/lib/draw/ink.js)
- [`draw/sphere-ink.js`](../try/lib/draw/sphere-ink.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/sphere-swap.js`](../try/lib/instruments/sphere-swap.js)
- [`instruments/sphere.js`](../try/lib/instruments/sphere.js)
- [`strokes.js`](../try/lib/strokes.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/sphere-swap.css`](../try/lib/instruments/sphere-swap.css)
- [`instruments/sphere.css`](../try/lib/instruments/sphere.css)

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

- There are two worlds of one kind, and a person goes to and fro between them (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i8/cases.md), swap 1: two worlds, each found as it was left)

### Not when

- There are three worlds or more
  
  **Then: [Tabs](../parts/tabs.md)**. One corner holds one ball. Tabs name all of them.
- The two are to be compared point for point
  
  **Then: Nothing here**. One of them is always small. Two balls beside each other do it, on a wide page.
- One of the two has no links and no groups
  
  **Then: [Tabs](../parts/tabs.md)**. Only a ball can wait as a small ball.

## How to use it

### Your app gives

- Two sets of data, and a call that fills each of the two spheres
- A name for each world (`aria-label`), and a `data-value`
- The words of the button, when they are not English
- A listener, when something beside the ball belongs to one world only

**The markup alone, with no script**

sphere-swap.html:

```html
<div data-part="sphere-swap" data-el="sphere-swap">
<div data-part="sphere" data-arcs data-el="sphere" data-value="garden" aria-label="Garden">
<p data-el="title">Garden</p>
<p data-el="note">Tap a plant</p>
<div data-el="stage">
<canvas data-el="ball" aria-hidden="true"></canvas>
<div data-el="grip"></div>
<div data-el="names" aria-hidden="true"></div>
<i data-el="mark"></i>
<ul data-el="list"></ul>
</div>
<div data-el="groups" hidden></div>
</div>
<div data-part="sphere" data-arcs data-el="sphere" data-value="kitchen" aria-label="Kitchen">
<p data-el="title">Kitchen</p>
<p data-el="note">Tap a dish</p>
<div data-el="stage">
<canvas data-el="ball" aria-hidden="true"></canvas>
<div data-el="grip"></div>
<div data-el="names" aria-hidden="true"></div>
<i data-el="mark"></i>
<ul data-el="list"></ul>
</div>
<div data-el="groups" hidden></div>
</div>
<button data-el="swap" type="button"><span data-el="to">Kitchen</span></button>
<p data-el="said" role="status">Garden</p>
</div>
```

## Get the most out of it

### Words

- The name of a world has up to 12 letters: it stands under a ball of 52 px

### Limits

- Two worlds and no more
- Both worlds are in the page all the time: together 3,000 points are the most
- While the two pass each other nothing in them can be tapped
- Not measured on a real phone

### A garden and its help

**Not so.** The second ball holds three texts of help: nobody looks for help in a ball, and a link says it better.

sphere-swap.bad-help.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/instruments.css">
<link rel="stylesheet" href="./lib/instruments/sphere.css">
<link rel="stylesheet" href="./lib/instruments/sphere-swap.css">

<div style="height: 480px">
<div data-part="sphere-swap" data-el="sphere-swap">
<div data-part="sphere" data-arcs data-el="sphere" data-value="garden" aria-label="Garden">
<p data-el="title">Garden</p>
<p data-el="note">Tap a plant</p>
<div data-el="stage">
<canvas data-el="ball" aria-hidden="true"></canvas>
<div data-el="grip"></div>
<div data-el="names" aria-hidden="true"></div>
<i data-el="mark"></i>
<ul data-el="list"></ul>
</div>
<div data-el="groups" hidden></div>
<script type="application/json" data-el="data">
{
 "points": [
  {"id": "oak", "name": "Oak", "group": "trees", "named": true},
  {"id": "apple", "name": "Apple", "group": "trees", "named": true},
  {"id": "cherry", "name": "Cherry", "group": "trees", "named": true},
  {"id": "hazel", "name": "Hazel", "group": "trees", "named": true},
  {"id": "plum", "name": "Plum", "group": "trees", "named": true},
  {"id": "linden", "name": "Linden", "group": "trees", "named": true},
  {"id": "thyme", "name": "Thyme", "group": "herbs", "named": true},
  {"id": "sage", "name": "Sage", "group": "herbs", "named": true, "state": "ring"},
  {"id": "mint", "name": "Mint", "group": "herbs", "named": true},
  {"id": "dill", "name": "Dill", "group": "herbs", "named": true, "state": "ring"},
  {"id": "fennel", "name": "Fennel", "group": "herbs", "named": true},
  {"id": "chive", "name": "Chive", "group": "herbs", "named": true},
  {"id": "beet", "name": "Beet", "group": "roots", "named": true},
  {"id": "carrot", "name": "Carrot", "group": "roots", "named": true},
  {"id": "leek", "name": "Leek", "group": "roots", "named": true},
  {"id": "garlic", "name": "Garlic", "group": "roots", "named": true},
  {"id": "radish", "name": "Radish", "group": "roots", "named": true},
  {"id": "onion", "name": "Onion", "group": "roots", "named": true}
 ],
 "links": [
  ["oak", "thyme", 3, "shades"],
  ["apple", "mint", 4, "shades"],
  ["garlic", "apple", 5, "guards"],
  ["chive", "carrot", 4, "guards"],
  ["dill", "plum", 2, "feeds"],
  ["hazel", "leek", 2, "shades"],
  ["fennel", "cherry", 3, "feeds"],
  ["onion", "beet", 3, "helps"],
  ["sage", "carrot", 4, "guards"],
  ["linden", "radish", 2, "shades"]
 ],
 "groups": [{"id": "trees", "name": "Trees", "role": 1}, {"id": "herbs", "name": "Herbs", "role": 2}, {"id": "roots", "name": "Roots", "role": 3}],
 "words": {"states": {"full": "grown", "ring": "planned"}}
}
</script>
</div>
<div data-part="sphere" data-arcs data-el="sphere" data-value="help" aria-label="Help">
<p data-el="title">Help</p>
<p data-el="note">Tap a text</p>
<div data-el="stage">
<canvas data-el="ball" aria-hidden="true"></canvas>
<div data-el="grip"></div>
<div data-el="names" aria-hidden="true"></div>
<i data-el="mark"></i>
<ul data-el="list"></ul>
</div>
<div data-el="groups" hidden></div>
<script type="application/json" data-el="data">
{
 "points": [
  {"id": 0, "name": "How to plant", "group": "help", "named": true},
  {"id": 1, "name": "How to water", "group": "help", "named": true},
  {"id": 2, "name": "Who we are", "group": "help", "named": true}
 ],
 "links": [

 ],
 "groups": [{"id": "help", "name": "Help", "role": 1}]
}
</script>
</div>
<button data-el="swap" type="button"><span data-el="to">Help</span></button>
<p data-el="said" role="status">Garden</p>
</div>
</div>

<script type="module">
import './lib/instruments/sphere.js';
import './lib/instruments/sphere-swap.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Sphere](../parts/sphere.md), [Tabs](../parts/tabs.md), [Picked card](../parts/picked-card.md), [Filter rail](../parts/filter-rail.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | the large ball, its groups, the button |
| `Enter, Space` | on the button: the two change |

| Gesture | What it does |
|---|---|
| tap | on the small ball: the two change. On the way: they turn back. `aria-disabled="true"` on the button: nothing |

- The small ball is one button that says where it goes
- Nothing in the small ball is read or reached
- The new world is said one time, when it is there
- With less motion the two change at once
- Not tested: a person who uses it with a screen reader

## What it is made of

### Elements

- **sphere-swap**: any element; it is the component, and holds two spheres. `data-at`: the `data-value` of the one that is large at the start. `data-text="Go to {name}"`: what the button says
- **sphere**: two of them, each with an `aria-label`, and `data-value` for the events. Each has all that the component sphere has
- **swap**: the button over the small ball
- **to**: in the button: the name of the other world, seen under the small ball
- **said**: an element with `role="status"`: it says which one is large, when it is there

#### Layout

`sphere-swap.css`, the same in each theme. Both spheres lie over the whole component. The small ball is at the foot on the right: a radius of 26 px, and 46 px in a part of 600 px or wider; its target is 60 and 100 px. Its name is under it, 24 px high. No name of the large ball goes there. On their way the balls take two sides, and in the middle they stand beside each other; the last names of the one that goes fade out in the first 40 % of the way, and the other ball can pass over them. A theme draws the ground of the component, the name, and the focus of the button; the balls are those of its sphere

### States

- **rest**: `data-at`: the one that is large
- **on the way**: `data-moving` on the component; both spheres are inert; `--sphere-in` on each
- **small**: inert on that sphere
- **in front**: `data-front` on that sphere

### Events

- **`partchange`**: before the change; `preventDefault()` keeps it from the screen. { phase: "swap", to, by }: to is the `data-value` of the one that gets large. by: hand, key. The events of the two spheres go through the component: look at phase

#### Calls

- **to(part, value)**: this one gets large, with no event. In the middle of a way the two turn round where they are
- **`large(part)`**: the `data-value` of the one that is large, or on its way to be

```js
import { to, large } from './lib/instruments/sphere-swap.js';
```

### Rules

#### The library never

- takes the data of a sphere: the app fills each of the two
- changes the turn, the nearness or the choice of a sphere
- draws the small ball in each frame when it stands

#### The library writes

- `aria-label` on the button
- the words of to and said
- inert and `data-front` on the spheres
- `--swap-x`, `--swap-y`, `--swap-size` on the component
- the event sphereplace to each sphere

#### When your app draws the state (data-controlled)

`data-controlled`: a tap and a key only send `partchange`; the app calls `to()`

#### A theme draws

- the ground of the component
- the name of the other world, with 4.5:1
- the focus of the button

### Status

- **State**: (Done)
- **Since**: [`0b616dc`](https://github.com/apcanario/toolkit/commit/0b616dc), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.3.0 (2026-12-26)
- Version 0.1.0 (2026-12-25)

**Where it comes from**

An app of the same person that is not public: two worlds in one place, the small ball in the corner, the 1.8 s in which they pass each other, the names at the end. New here: the way back from the middle, the two ways that do not touch, the name of the other world, the button for keys and a screen reader

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
