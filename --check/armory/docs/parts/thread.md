[Lists and data](../components.md#lists-and-data)

# Thread

(Done)

A line of years down the page: it shows which were full and which were empty, and each year opens in its place.

It works, each theme draws it, and no change is planned.

## The component

### The diary of a garden

**Good.** The data stands in the markup, so it works when it is copied; it has a guess, a date with no day, and a silence that is seen.

thread.diary.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/instruments.css">
<link rel="stylesheet" href="./lib/instruments/thread.css">

<div style="height: 480px">
<div data-part="thread" data-el="thread" aria-label="Garden diary" data-gaps>
<div data-el="head"><p data-el="title">Diary</p><button data-el="turn" type="button">Oldest first</button></div>
<ol data-el="years"></ol>
<script type="application/json" data-el="data">
{
 "items": [
  {"id": 0, "date": "~2008", "name": "First bed dug", "group": "roots", "weight": 2},
  {"id": 1, "date": "2009-04-18", "name": "Oak planted", "group": "trees", "weight": 5},
  {"id": 2, "date": "2009-05-02", "name": "Rose sown", "group": "flowers", "weight": 1},
  {"id": 3, "date": "2010-09", "name": "Apple picked", "group": "trees", "weight": 2},
  {"id": 4, "date": "2014-03-20", "name": "Sage sown", "group": "roots", "weight": 3},
  {"id": 5, "date": "2014", "name": "Path laid", "group": "roots", "weight": 1},
  {"id": 6, "date": "2015-06-11", "name": "Iris in flower", "group": "flowers", "weight": 4},
  {"id": 7, "date": "2015-07-01", "name": "Beet dug up", "group": "roots", "weight": 1},
  {"id": 8, "date": "2015-10-24", "name": "Hazel planted", "group": "trees", "weight": 2}
 ],
 "groups": [
  {"id": "trees", "name": "Trees", "role": 1},
  {"id": "flowers", "name": "Flowers", "role": 2},
  {"id": "roots", "name": "Roots", "role": 3}
 ]
}
</script>
</div>
</div>

<script type="module">
import './lib/instruments/thread.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Thread from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py thread --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/thread.js`](../try/lib/instruments/thread.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/thread.css`](../try/lib/instruments/thread.css)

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

- Things have dates over many years, and a person goes down them in order (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i7/cases.md), thread 1: many years in order, full ones and empty ones)
- A year must open in its place, with the others still there (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i7/cases.md), thread 2: one year opens between the others)

### Not when

- All is in one month or one day, and the hour matters
  
  **Then: [History](../parts/history.md)**. One year is one disc: there is nothing to compare. A history has the time of each event.
- What is linked to what is the point
  
  **Then: [Sphere](../parts/sphere.md)**. The thread knows an order and no links.
- A person looks for one thing by its name
  
  **Then: [Field](../parts/field.md)**. A closed year does not show what is in it.
- How long a thing went on is the point
  
  **Then: Nothing here**. A thing has one date and no end. A chart with bars does it, and the library has none yet.

**Other components send you here when**

- The things go over many years, and the empty years matter (Rather than [History](history.md): there a year is a place on a line; here only the order counts)
- Dates are the point (Rather than [Sphere](sphere.md): a place on the ball says a group, and never a time)
- The things have dates and no order that one climbs (Rather than [Ladder](ladder.md): a stage has no date, and nobody climbs a year)

## How to use it

### Your app gives

- The things as plain data, each with a date and a name
- A weight for the most important thing of a year
- ~ before a year that is a guess
- `data-gaps`, when a silence must be seen
- The words, when they are not English
- A listener that shows the thing that was chosen

**The markup alone, with no script**

thread.html:

```html
<div data-part="thread" data-el="thread" aria-label="Garden diary" data-gaps>
<div data-el="head"><p data-el="title">Diary</p><button data-el="turn" type="button">Oldest first</button></div>
<ol data-el="years"></ol>
</div>
```

## Get the most out of it

### Words

- The title has up to 14 letters on a phone, for it stands beside the button
- The name of a thing has up to 34 letters: two lines beside its year
- The button says the other order in two words: Oldest first

### Limits

- 5 to 100 years, 20 to 5,000 things
- 1 to 150 things in a year are best: all of them come into the page when it opens
- In a box with a height a swipe scrolls the years, and the page only from the first or the last year on. Where a person must get past it fast, give it no height: then the page scrolls and nothing holds a finger
- No hours, no spans of time

### The plan of one day

**Not so.** All things have one date: the line has one disc, and what matters is the hour, which the thread does not know.

thread.bad-day.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/instruments.css">
<link rel="stylesheet" href="./lib/instruments/thread.css">

<div style="height: 480px">
<div data-part="thread" data-el="thread" aria-label="Plan of the day">
<div data-el="head"><p data-el="title">Today</p><button data-el="turn" type="button">Oldest first</button></div>
<ol data-el="years"></ol>
<script type="application/json" data-el="data">
{
 "items": [
  {"id": 0, "date": "2026-05-12", "name": "Water at 8", "group": "work"},
  {"id": 1, "date": "2026-05-12", "name": "Weed at 10", "group": "work"},
  {"id": 2, "date": "2026-05-12", "name": "Plant at 14", "group": "work"}
 ],
 "groups": [
  {"id": "work", "name": "Work", "role": 1}
 ]
}
</script>
</div>
</div>

<script type="module">
import './lib/instruments/thread.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Sphere](../parts/sphere.md), [Disclosure](../parts/disclosure.md), [Row](../parts/row.md), [History](../parts/history.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | one stop for the years, then one for the days of each open year |
| `ArrowDown, ArrowUp` | from year to year, from day to day |
| `ArrowRight` | opens the year; again: its first day |
| `ArrowLeft` | closes the year; on a day: back to its year |
| `Home, End` | the first, the last |
| `PageDown, PageUp` | ten years |
| `Enter, Space` | opens and closes, chooses |
| `Escape` | from a day back to its year |

| Gesture | What it does |
|---|---|
| tap | on a year: it opens in its place, or closes; many can be open. On a day: it is chosen |
| scroll | the years come in as one gets to them. In a box with a height a swipe scrolls the years; at the first or the last year a swipe that goes on outward scrolls the page. The swipe that comes to the end stops there, and the next one is of the page |

- A year says how many things it has, the most important one, and if it is open
- A date that is not exact is said as such: about 1987, some time in 2019
- The keyboard stops one time at the years and one time at the days of each open year
- With less motion the years stand still and open at once
- Not tested: a person who uses it with a screen reader

## What it is made of

### Elements

- **thread**: any element with an `aria-label`; it is the component. `data-gaps`: years with nothing between two others are shown, as high as they are long. `data-still`: less motion
- **head**: optional: the line over the years
- **title**: optional: the name
- **turn**: optional: the button that turns the order round; pressed is: the oldest first
- **years**: empty: the library writes the years in it, and on each if it is in view (`data-view`: in, out); a theme draws nothing for that
- **data**: optional: script type=application/json with { items, groups, order, words }, for small data

#### Data

- **items**: [{ id, date, name, group, weight }]: date is "2019", "2019-05", "2019-05-12" or "~2019" (about). weight says which thing stands beside the year: the highest
- **groups**: [{ id, name, role }]: role 1 to 6 is the number of a colour of the theme (`--r1` to `--r6`), and of a sign (`--sign`)
- **order**: "back" (now, going back) or "start"
- **words**: what the component says, when it is not English: lang, things, more, year, about, some, day, item, gap; things, more and gap have the plural of the language. The names of the months come from the browser. WORDS has the English ones

#### Layout

`thread.css`, the same in each theme: the line 20 px from the left, a stem of half to all of a third of the width, the disc at its end, the words at the right. A year is 96 px high or more, a day 44 px. In a box with a height the years scroll in it; with none the page scrolls

### States

- **closed**: `aria-expanded="false"`
- **open**: `aria-expanded="true"`; `data-unfolded` on the row; its days are in the page only then
- **seen**: `data-seen`: a person has scrolled to the year, and it came in
- **chosen**: `aria-current="true"` on a day
- **nothing**: `data-gap` on a row, with `--years`
- **focus**: `:focus-visible` on a year or a day
- **off**: `aria-disabled="true"` on the component
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller letters, less room and lower targets, in each theme that the base draws

### Events

- **`partchange`**: before the change; `preventDefault()` keeps it from the screen. { phase: "open", year, on, by }, { phase: "choose", id, item, by }, { phase: "order", order, by }. by: hand, key

#### Calls

- **fill(part, { items, groups, order, words })**: the data; the same call again brings other data, and what is open and chosen stays
- **open(part, year, on)**: opens a year, or closes it with false; no event
- **select(part, id)**: a day is the chosen one, and its year is open; null: none. No event
- **order(part, way)**: "back" or "start"; no event
- **`opened(part)`**: the years that are open

```js
import { fill, open, select, order, opened } from './lib/instruments/thread.js';
```

### Rules

#### The library never

- knows what a thing is
- has a colour
- makes a node outside years
- has the days of a closed year in the page

#### The library writes

- `role="group"` on the component, `role="list"` on years
- all that is in years
- `aria-pressed` on turn
- `data-calm` on the component: less motion
- `--thread-r` and `--thread-long` on a row, `--years` on a gap

#### When your app draws the state (data-controlled)

`data-controlled`: a tap and a key only send `partchange`; the app calls `open()`, `select()` and `order()`

#### A theme draws

- the line, and the line where there is nothing
- the stem
- the disc: full, and open as another thing, not by colour alone
- the small points
- a day, and the chosen one
- a focus mark with 3:1
- words with 4.5:1

### Status

- **State**: (Done)
- **Since**: [`cc1dbce`](https://github.com/apcanario/toolkit/commit/cc1dbce), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.1.0 (2026-12-25)

**Where it comes from**

An app of the same person that is not public: the line, the stem and its length, the disc as large as the year is full, the small points that go round it, the opening of a year in its place, the days that come in one after the other, the order that turns round. New here: the arrows, the words for a date that is not exact, the years with nothing, the words of the app

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
