[Lists and data](../components.md#lists-and-data)

# Sphere

(Done)

A ball of linked things in a few groups, that a person turns by hand to walk from one thing to the next.

It works, each theme draws it, and no change is planned.

## The component

### A small garden

**Good.** The data stands in the markup, so it works when it is copied; the groups have short names and each link has its word.

sphere.garden.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/instruments.css">
<link rel="stylesheet" href="./lib/instruments/sphere.css">

<div style="height: 480px">
<div data-part="sphere" data-el="sphere" aria-label="Garden">
<p data-el="title">Garden</p>
<p data-el="note">Tap a plant</p>
<div data-el="stage">
<canvas data-el="ball" aria-hidden="true"></canvas>
<div data-el="grip"></div>
<div data-el="names" aria-hidden="true"></div>
<i data-el="mark"></i>
<ul data-el="list"></ul>
</div>
<div data-el="groups"></div>
<script type="application/json" data-el="data">
{
 "points": [
  {"id": "oak", "name": "Oak", "group": "trees", "named": true},
  {"id": "birch", "name": "Birch", "group": "trees", "named": true},
  {"id": "hazel", "name": "Hazel", "group": "trees", "named": true},
  {"id": "rowan", "name": "Rowan", "group": "trees", "named": true},
  {"id": "willow", "name": "Willow", "group": "trees", "named": true},
  {"id": "larch", "name": "Larch", "group": "trees", "named": true},
  {"id": "elm", "name": "Elm", "group": "trees", "named": true},
  {"id": "yew", "name": "Yew", "group": "trees", "named": true},
  {"id": "maple", "name": "Maple", "group": "trees", "named": true},
  {"id": "holly", "name": "Holly", "group": "trees", "named": true},
  {"id": "alder", "name": "Alder", "group": "trees", "named": true},
  {"id": "linden", "name": "Linden", "group": "trees", "named": true},
  {"id": "rose", "name": "Rose", "group": "flowers", "named": true},
  {"id": "iris", "name": "Iris", "group": "flowers", "named": true},
  {"id": "tulip", "name": "Tulip", "group": "flowers", "named": true},
  {"id": "aster", "name": "Aster", "group": "flowers", "named": true},
  {"id": "lily", "name": "Lily", "group": "flowers", "named": true},
  {"id": "poppy", "name": "Poppy", "group": "flowers", "named": true},
  {"id": "peony", "name": "Peony", "group": "flowers", "named": true},
  {"id": "dahlia", "name": "Dahlia", "group": "flowers", "named": true},
  {"id": "violet", "name": "Violet", "group": "flowers", "named": true},
  {"id": "lupin", "name": "Lupin", "group": "flowers", "named": true},
  {"id": "crocus", "name": "Crocus", "group": "flowers", "named": true},
  {"id": "foxglove", "name": "Foxglove", "group": "flowers", "named": true},
  {"id": "sage", "name": "Sage", "group": "herbs", "named": true},
  {"id": "thyme", "name": "Thyme", "group": "herbs", "named": true},
  {"id": "mint", "name": "Mint", "group": "herbs", "named": true},
  {"id": "dill", "name": "Dill", "group": "herbs", "named": true},
  {"id": "basil", "name": "Basil", "group": "herbs", "named": true},
  {"id": "fennel", "name": "Fennel", "group": "herbs", "named": true},
  {"id": "chive", "name": "Chive", "group": "herbs", "named": true},
  {"id": "tarragon", "name": "Tarragon", "group": "herbs", "named": true},
  {"id": "lovage", "name": "Lovage", "group": "herbs", "named": true},
  {"id": "hyssop", "name": "Hyssop", "group": "herbs", "named": true},
  {"id": "oregano", "name": "Oregano", "group": "herbs", "named": true},
  {"id": "parsley", "name": "Parsley", "group": "herbs", "named": true}
 ],
 "links": [
  ["oak", "iris", 3, "grows well beside"],
  ["rose", "mint", 2, "grows well beside"],
  ["sage", "oak", 4, "likes the shade of"],
  ["birch", "peony", 3, "grows well beside"],
  ["iris", "hyssop", 2, "grows well beside"],
  ["thyme", "oak", 4, "likes the shade of"],
  ["hazel", "foxglove", 3, "grows well beside"],
  ["tulip", "basil", 2, "grows well beside"],
  ["mint", "oak", 4, "likes the shade of"],
  ["rowan", "lily", 3, "grows well beside"],
  ["aster", "parsley", 2, "grows well beside"],
  ["dill", "birch", 4, "likes the shade of"],
  ["willow", "lupin", 3, "grows well beside"],
  ["lily", "chive", 2, "grows well beside"],
  ["basil", "birch", 4, "likes the shade of"],
  ["larch", "tulip", 3, "grows well beside"],
  ["poppy", "thyme", 2, "grows well beside"],
  ["fennel", "birch", 4, "likes the shade of"],
  ["elm", "dahlia", 3, "grows well beside"],
  ["peony", "lovage", 2, "grows well beside"],
  ["chive", "hazel", 4, "likes the shade of"],
  ["yew", "rose", 3, "grows well beside"],
  ["dahlia", "dill", 2, "grows well beside"],
  ["tarragon", "hazel", 4, "likes the shade of"],
  ["maple", "poppy", 3, "grows well beside"],
  ["violet", "oregano", 2, "grows well beside"],
  ["lovage", "hazel", 4, "likes the shade of"],
  ["holly", "crocus", 3, "grows well beside"],
  ["lupin", "fennel", 2, "grows well beside"],
  ["hyssop", "rowan", 4, "likes the shade of"],
  ["alder", "aster", 3, "grows well beside"],
  ["crocus", "sage", 2, "grows well beside"],
  ["oregano", "rowan", 4, "likes the shade of"],
  ["linden", "violet", 3, "grows well beside"],
  ["foxglove", "tarragon", 2, "grows well beside"],
  ["parsley", "rowan", 4, "likes the shade of"]
 ],
 "groups": [
  {"id": "trees", "name": "Trees", "role": 1},
  {"id": "flowers", "name": "Flowers", "role": 2},
  {"id": "herbs", "name": "Herbs", "role": 3}
 ]
}
</script>
</div>
</div>

<script type="module">
import { wear } from './lib/instruments/sphere.js';
import { mount } from './lib/core.js';

mount(document);
// the library says where each point is, and a theme draws it: here an edge, the links and a dot for each point
wear(document.querySelector('[data-part="sphere"]'), { frame(part, ball) {
  const { g } = ball;
  g.strokeStyle = g.fillStyle = getComputedStyle(part).color;
  g.beginPath(); g.arc(0, 0, ball.R, 0, 7); g.stroke();
  g.beginPath(); for (const link of ball.links) ball.bow(g, link, true); g.stroke();
  ball.dots(g, { paint(g, group, alpha) { g.globalAlpha = alpha; g.fill(); } });
} });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Sphere from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py sphere --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`draw/ink.js`](../try/lib/draw/ink.js)
- [`draw/sphere-ink.js`](../try/lib/draw/sphere-ink.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/sphere.js`](../try/lib/instruments/sphere.js)
- [`strokes.js`](../try/lib/strokes.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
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

- A person looks round with no question in mind, and goes from a thing to what is linked to it (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i7/cases.md), sphere 1: from a point to what is linked to it)
- The groups, and how full each is, must be seen at a glance (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i7/cases.md), sphere 2: the groups at a glance, and one put away)
- What a link says matters, and not only that there is one: each has a word on its arc (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i8/cases.md), arcs 1: the words of the links of a chosen point)
- Some things are there and some are only planned, and one must see it with no colour (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i8/cases.md), arcs 2: a state is a form)

### Not when

- A person looks for one thing by its name
  
  **Then: [Field](../parts/field.md)**. A search is faster; the ball shows ten names at a time.
- Dates are the point
  
  **Then: [Thread](../parts/thread.md)**. A place on the ball says a group, and never a time.
- There are less than 30 things
  
  **Then: [Row](../parts/row.md)**. All of them can be read in a list.
- Amounts must be compared
  
  **Then: Nothing here**. What is far is drawn small: a size on a ball is no measure. A chart with bars does it, and the library has none yet.

**Other components send you here when**

- A person looks at the links more than at the pages (Rather than [Trail reader](trail-reader.md): the reader shows one page and not what is round it)
- What is linked to what is the point (Rather than [Thread](thread.md): the thread knows an order and no links)

## How to use it

### Your app gives

- The points, links and groups as plain data
- Which points are the important ones (named)
- A name for the whole, and a line that says what one can do
- The words, when they are not English
- A place with a height
- Another way to the same things: a list or a search
- With arcs: a word for each link, and at the most two or three links for a point

**The markup alone, with no script**

sphere.html:

```html
<div data-part="sphere" data-el="sphere" aria-label="Garden">
<p data-el="title">Garden</p>
<p data-el="note">Tap a plant</p>
<div data-el="stage">
<canvas data-el="ball" aria-hidden="true"></canvas>
<div data-el="grip"></div>
<div data-el="names" aria-hidden="true"></div>
<i data-el="mark"></i>
<ul data-el="list"></ul>
</div>
<div data-el="groups"></div>
</div>
```

## Get the most out of it

### Words

- The title has up to 20 letters, the line under it up to 36
- The name of a point has up to 18 letters; a longer one is cut at its end
- With five groups on a phone the name of a group has up to 8 letters
- The word of a link says what it is from the chosen point: grows well beside
- The word on an arc has up to 12 letters: a longer one finds no free place on a phone

### Limits

- 100 to 1,000 points are best, 3,000 with 9,000 links are the most
- 20 to 150 named points; when all are named, no name is important
- 90 links of one point are drawn, the strongest
- A finger on the ball does not scroll the page: leave a place beside it
- 8 names at rest and 9 beside a chosen point are the most; where the points stand close together, long names make it fewer
- Not measured on a real phone
- 60 points and 200 arcs are the most that one can still read; with more, 400 of the strongest arcs are drawn

### Three shops

**Not so.** Three things with no link: a list says more, and all of it at once.

sphere.bad-shops.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/instruments.css">
<link rel="stylesheet" href="./lib/instruments/sphere.css">

<div style="height: 480px">
<div data-part="sphere" data-el="sphere" aria-label="Shops">
<p data-el="title">Shops</p>
<p data-el="note">Tap a shop</p>
<div data-el="stage">
<canvas data-el="ball" aria-hidden="true"></canvas>
<div data-el="grip"></div>
<div data-el="names" aria-hidden="true"></div>
<i data-el="mark"></i>
<ul data-el="list"></ul>
</div>
<div data-el="groups"></div>
<script type="application/json" data-el="data">
{
 "points": [
  {"id": 0, "name": "North", "group": "shops", "named": true},
  {"id": 1, "name": "Harbour", "group": "shops", "named": true},
  {"id": 2, "name": "Station", "group": "shops", "named": true}
 ],
 "links": [
  
 ],
 "groups": [
  {"id": "shops", "name": "Shops", "role": 1}
 ]
}
</script>
</div>
</div>

<script type="module">
import { wear } from './lib/instruments/sphere.js';
import { mount } from './lib/core.js';

mount(document);
// the library says where each point is, and a theme draws it: here an edge, the links and a dot for each point
wear(document.querySelector('[data-part="sphere"]'), { frame(part, ball) {
  const { g } = ball;
  g.strokeStyle = g.fillStyle = getComputedStyle(part).color;
  g.beginPath(); g.arc(0, 0, ball.R, 0, 7); g.stroke();
  g.beginPath(); for (const link of ball.links) ball.bow(g, link, true); g.stroke();
  ball.dots(g, { paint(g, group, alpha) { g.globalAlpha = alpha; g.fill(); } });
} });
</script>
```

### Beside it

[Thread](../parts/thread.md), [Sphere swap](../parts/sphere-swap.md), [Picked card](../parts/picked-card.md), [Filter rail](../parts/filter-rail.md), [Field](../parts/field.md), [Row](../parts/row.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | one stop for the ball, then the groups |
| `ArrowDown, ArrowRight` | the next point: it comes to the front |
| `ArrowUp, ArrowLeft` | the one before |
| `PageDown, PageUp` | ten further |
| `Home, End` | the first, the last |
| `a letter` | the next name that begins with it |
| `Enter, Space` | chooses. Then the list has the point and its links, the strongest first, and the arrows go from link to link. On the chosen one: back |
| `Escape` | back to all |
| `+, -` | nearer, farther |

| Gesture | What it does |
|---|---|
| drag | turns the ball; it runs on and slows down |
| pinch, wheel | 0.6 to 3.4 times as near. The wheel only when the ball has the focus, so that a page that scrolls past changes nothing |
| tap | a point within 22 px: it flies to the front, its links grow, two rings leave it. A free place: all go back, or the ball stops and goes on |

- The named points are a real list, in step with the ball: name, group, number of links; after a choice it is the list of the links
- A small point with no name is not in that list until a point that is linked to it is chosen
- The ball turns by itself: a tap on a free place stops it, and so does the focus
- With less motion nothing turns or flies, and the same is shown
- Not tested: a person who uses it with a screen reader
- A state has a word in the list, when the app gives the words of the states

## What it is made of

### Elements

- **sphere**: any element with an `aria-label`; it is the component. `data-turn="off"`: it does not turn by itself. `data-still`: less motion. `data-arcs`: each link with a word is an arc
- **title**: the name of the whole; the name of what is chosen
- **note**: optional: one line of the app; for what is chosen its group and how many links it has
- **stage**: the ball is in its middle
- **ball**: the canvas that a theme draws on
- **grip**: the round place where a finger holds the ball
- **names**: empty: the library writes the names in it, and with `data-arcs` the words of the strong arcs (`data-word`) and, where an arc goes over the edge, the name of its far end
- **mark**: the ring of 44 px round the point that the arrows are at
- **list**: empty: the library writes the named points in it, as a listbox
- **groups**: optional, empty: the library writes a button for each group
- **data**: optional: script type=application/json with { points, links, groups, words }, for small data

#### Data

- **points**: [{ id, name, group, size, named, state }]: named is one of the important ones, that has a name on the ball and a place in the list; size says how large it is, when it is not the number of its links; state is "full", "ring", "dashed" or "hole", and is drawn on a named point
- **links**: [[a, b, weight, word]]: two ids; the strongest are drawn first; word is said in the list, and stands on the arc with `data-arcs`. Two links between the same two points are one: as strong as the stronger one, with the words of both. A link to an id that is not there is left out
- **groups**: [{ id, name, role }]: role 1 to 6 is the number of a colour of the theme (`--r1` to `--r6`), and of a sign (`--sign`); when it is left out they are given in order, and from the seventh group on again
- **words**: what the component says, when it is not English: lang, point, link, note, links { one, other, with {n} in it: in some languages 0 takes `one` }, linked, groups, states { full, ring, dashed, hole }: what a state says, after the point and in the note. WORDS has the English ones
- **scale**: "log": the size of a named point is an amount, and ten times as much is always the same step, from the smallest amount that is there to the largest

#### Layout

`sphere.css`, the same in each theme: the title, the note, the stage from edge to edge, a row of groups with targets of 44 px. The radius is 40 % of the width or 43 % of the height of the stage, 330 px at the most. A point is in the same place each time, for its place is worked out from its id and its group. A name stands beside its point: at the right, the left, over it, under it or at a corner. It covers no other name and no mark (a point with a name, and the ends of the links of what is chosen), and it is nearer to its own mark than to another one. A name with no ground in the theme (no `background`, or one that is more than half clear) keeps off the ring of the ball and the links too, so fewer names have room. It keeps its side while the ball turns. When there is no room it goes, the less important one first, and comes back half a second later at a free side: it never jumps. In a ball that turns fast no new name comes. The name of what is chosen goes one time at the most while the point flies, and comes when it is nearly at the front; it covers a mark that the choice made dim only when it has no other room. The small points with no name can lie under a name. A theme decides the material of the ball, how a point, a link, a ring and a name are drawn, and what stands round the ball

### States

- **rest**: as it is
- **chosen**: `data-chosen="<id>"` on the component; `data-chosen` on its name
- **down**: `data-down`: a finger holds the ball
- **focus**: `data-focus`: the arrows are on it, and the mark is seen. After a tap the list has the focus and there is no mark, until a key; the same when the focus comes back after a mouse
- **stopped**: `data-rest`: a tap on a free place stopped the ball
- **group off**: `aria-pressed="false"` on its button
- **off**: `aria-disabled="true"` on the component
- **pointed at**: `data-over`: with `data-arcs`, the mouse is over a point: its arcs are strong, and the ball waits. The arrows do the same
- **in a corner**: `--sphere-in` on the component goes from 1 to 0 on the first 40 % of the way, and with it the names

### Events

- **`partchange`**: before the change; `preventDefault()` keeps it from the screen. { phase: "choose", id, point, by }, { phase: "back", id: null, point, by }, { phase: "group", group, on, by }: when the group of the chosen point goes, the choice goes with it and there is no "back"; ask `chosen()`. `fill()` can be called while an event is heard. by: hand, key, click (a screen reader)
- **sphereplace**: heard, not sent: another component tells the sphere its place. detail: what `place()` takes

#### Calls

- **select(part, id)**: chosen by the app, with no event; null: all go back. A group that is put away comes back for it
- **focus(part, id)**: a point comes to the front and is not chosen
- **groups(part, ids)**: only these groups are seen; null: all
- **`chosen(part)`**: the id, or null
- **wear(part, look)**: the drawing of a theme: { frame(part, ball, still, now), whole }. ball has the points from the back to the front, and what draws many of them at once: skin, map, make, write, dust, dots, line, bow, quiet, form, sign, ink. whole: the theme stands on whole dots, so a small ball is not a large one made small
- **fill(part, { points, links, groups, words, scale })**: the data; the same call again brings other data, and what is chosen stays when it is still there
- **place(part, spot)**: the ball is in a corner of its stage, or on the way there: { q, x, y, r, near, keep, moving }; null: it has the stage. sphere-swap does it

```js
import { fill, select, focus, groups, chosen, wear, place } from './lib/instruments/sphere.js';
```

### Rules

#### The library never

- knows what a point is
- has a colour
- runs a frame out of view, or when nothing moves
- makes a node outside names, list and groups

#### The library writes

- `role="group"` on the component
- `role="listbox"`, tabindex, `aria-label` and `aria-activedescendant` on the list, and its options
- `aria-live="polite"` on title and note
- the words of title and note while one is chosen
- `aria-pressed`, `data-group` and `data-role` on the buttons
- `--sphere-grip` on the component

#### When your app draws the state (data-controlled)

`data-controlled`: a tap and a key only send `partchange`; the app calls `select()` and `groups()`

#### A theme draws

- the ball, as a thing of its own material
- a point: small, with a name, dim, in a group that is put away
- a link, as far as it has grown
- the quiet arcs (quiet), behind weaker than in front, both times b.hush; a strong one is a link
- a state as its form (form)
- the chosen point and its rings
- the plate of a word (`data-word`), quieter than a name, with 4.5:1
- the plate of a name, with 4.5:1
- the mark, with 3:1
- a group that is on and off, not by colour alone
- all of it with less motion

### Status

- **State**: (Done)
- **Since**: [`065276d`](https://github.com/apcanario/toolkit/commit/065276d), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.3.0 (2026-12-26)
- Version 0.1.0 (2026-12-25)

**Where it comes from**

An app of the same person that is not public: the ball that runs on after the finger, the zoom, the flight to a chosen point, the links that grow out of it, the two rings, the names that never lie over each other, the first show. New here, for the app has none of it: the list for the keys and a screen reader, the arrows and the mark, the groups as buttons, the bow of a link over the ball, the wheel that needs the focus, the tap that stops the ball. Of step I8, from the same app: the arcs with their words, the state of a point as its form, the size by a log scale. New: the point under the mouse, and the event sphereplace

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
