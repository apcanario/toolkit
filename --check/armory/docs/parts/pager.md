[Navigation](../components.md#navigation)

# Pager

(Done)

One on, one back: a person goes through things in their order and sees at which one they are.

It works, each theme draws it, and no change is planned.

## The component

### The steps of a recipe

**Good.** The steps have an order, there is a first and a last one, and one sees how far it is.

pager.recipe.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div data-part="pager" data-el="pager" data-at="1" data-count="4" data-text="{at} of {count}" aria-label="Steps of the soup">
<button type="button" data-el="step" data-step="-1" aria-label="Step before">←</button>
<output data-el="output">1 of 4</output>
<button type="button" data-el="step" data-step="1" aria-label="Step after">→</button>
</div>
<p aria-live="polite">Cut two onions.</p>

<script type="module">
import './lib/pager.js';
import { mount } from './lib/core.js';

const steps = ['Cut two onions.', 'Fry them for ten minutes, slowly.', 'Add a litre of water and salt.', 'Cook it for half an hour.'];
// the pager counts from 1, a list from 0
document.querySelector('[data-part="pager"]').addEventListener('partchange', e => { document.querySelector('p').textContent = steps[e.detail.at - 1]; });
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Pager from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py pager --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`pager.js`](../try/lib/pager.js)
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

- Pages of the same kind, and how many there are changes with the data (Seen in [rstr src/app/App.tsx](https://github.com/apcanario/rstr/blob/652497f/src/app/App.tsx): `data-testid="kept-prev"` and "kept-next", pages of saved designs, and between the buttons the place, as "1 / 3", and a help)
- Days or weeks, with a first one and no last one (Seen in [ram www/js/app.js](https://github.com/apcanario/ram/blob/95a79eb/www/js/app.js): `renderPlan()`, where #plan-prev is off on the first day that one can plan)
- Chapters that one reads in their order (Seen in [learning kit/shell.js](https://github.com/apcanario/learning/blob/9daef92f/kit/shell.js): prevB and nextB, which are off at the first and the last page of a course)

### Not when

- There are two to five views, each has a name, and any order is right
  
  **Then: [Tabs](../parts/tabs.md)**. Then all names are in sight, and a person goes to the one that they want with one tap.
- The pages are pictures of one thing, and any order is right
  
  **Then: [Gallery](../parts/gallery.md)**. Small pictures show all of them, and one tap goes to any.
- Each page has its own address
  
  **Then: [Link](../parts/link.md)**. Two links do it with no script, and can be opened in a new window.
- There are more than about thirty, or a person goes to the middle at once
  
  **Then: [Pagination](../parts/pagination.md)**. One tap is one step here; that one has the numbers, and a field for a page that is far.
- It sets a number: how many, how fast
  
  **Then: [Dial: number](../parts/dial.md#forms)**. A drag goes far, and after a tap one can type the number; a pager says at which one a person is.
- After the last one the first one comes again
  
  **Then: Nothing here**. The pager stops at both ends. Two buttons and a line of words do it.
- The pages are stages of a long way, and a person stands on one of them
  
  **Then: [Ladder](../parts/ladder.md)**. A ladder shows all stages, and what the next one asks.
- The pages point to each other, in no order
  
  **Then: [Trail reader](../parts/trail-reader.md)**. It goes on by the links in a page, and back through what was read.
- One line of a long text was found, and a person wants what stands round it
  
  **Then: [Line in place](../parts/line-in-place.md)**. The line stays in view and more comes on both sides; there are no pages.
- Each step is a part of one long text
  
  **Then: [Reader](../parts/reader.md)**. A pager counts; a reader has the list of the steps, the whole text and the place of a link.

**Other components send you here when**

- A person goes one on or one back, and looks at each (Rather than [Slider](slider.md): a drag passes over ten of them before one sees the first)
- It leads to the page before and the page after (Rather than [Breadcrumbs](breadcrumbs.md): that way goes on, and this one goes up)
- It goes to the next page of a row (Rather than [Continue](continue.md): next is not where one was)
- One goes through a few things in their order: days, steps, chapters (Rather than [Pagination](pagination.md): one on and one back is all that it needs, with the name of the place between)
- The views are steps that come in an order (Rather than [Tabs](tabs.md): tabs say that any order is right)
- The pages come in an order (Rather than [Trail reader](trail-reader.md): a link leads anywhere; nobody sees that there are five pages and that this is the second)
- It holds many equal things that one turns through (Rather than [Wide](wide.md): a frame does not say how many there are)
- The rows come from a server, page after page (Rather than [Grouped list](grouped-list.md): the button shows all that is left, one time)
- A person goes on page by page (Rather than [Line in place](line-in-place.md): here there is one line that counts, and no place in an order)
- A person goes through pages one by one, now (Rather than [Ladder](ladder.md): the ladder shows a way of months; a pager turns a page)
- The pictures come in an order, as the pages of a story (Rather than [Gallery](gallery.md): small pictures say that any order is right)
- It is one set of three to seven pictures in their order (Rather than [Picture dictionary](picture-dictionary.md): a search and groups are too much for what one sees with some taps)
- It turns through pictures or records (Rather than [Reader](reader.md): a pager counts and draws nothing)

## How to use it

### Your app gives

- A name for the group: what the pages are (`aria-label`)
- `data-at`, from 1, and `data-count`, when there is a last one
- Two buttons with `data-step` and a name each: "Day before", "Day after"
- The place in words: `data-text="{at} of {count}"`, or the app writes the output
- The page itself, in the listener of `partchange`: the component only counts

**The markup alone, with no script**

pager.html:

```html
<div data-part="pager" data-el="pager" data-at="2" data-count="5" data-text="{at} of {count}" aria-label="Page">
<button type="button" data-el="step" data-step="-1" aria-label="Page before"></button>
<output data-el="output">2 of 5</output>
<button type="button" data-el="step" data-step="1" aria-label="Page after"></button>
</div>
```

## Get the most out of it

### Words

- The names of the buttons say what comes: "Day after", and not "Next"
- The place is short, "2 of 5", or it is the name of the page, "Tue 5 May"

### Limits

- No swipe
- No way to go far at once: no first, no last and no list of numbers
- The output with `data-text` knows no plural and no number format
- With no script the buttons do nothing
- The pictures on the buttons are of the theme, and are not tested from right to left
- No person has tested it with a screen reader

### Three views with a name

**Not so.** A person must tap to find out that there is a year: tabs show all three names.

pager.bad-views.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div data-part="pager" data-el="pager" data-at="1" data-count="3" aria-label="Plan">
<button type="button" data-el="step" data-step="-1" aria-label="View before">←</button>
<output data-el="output">Day</output>
<button type="button" data-el="step" data-step="1" aria-label="View after">→</button>
</div>

<script type="module">
import './lib/pager.js';
import { mount } from './lib/core.js';

document.querySelector('[data-part="pager"]').addEventListener('partchange', e => { document.querySelector('output').textContent = ['Day', 'Week', 'Year'][e.detail.at - 1]; });
mount(document);
</script>
```

### Beside it

[Tabs](../parts/tabs.md), [Slider](../parts/slider.md), [Pagination](../parts/pagination.md), [Picture row](../parts/picture-row.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | a step (native) |

- It is heard as a group with its name, and each button with its own
- A button at an end keeps the focus and is heard as not available, so nobody is thrown out of the group
- The change of the page is not said by the library. When the new page has a heading, move the focus there or make the output a live region

## What it is made of

### Elements

- **pager**: any element; it is the component, named by `aria-label`. `data-at`, and `data-count` when there is a last place
- **step**: a button with `data-step="-1"` or "1", named by its words or `aria-label`
- **output**: optional: the place in words

#### Order

- **step**: left to right: back is left of next, on one line

### States

- **rest**: as it is
- **hover**: `step:hover`
- **focus**: `step:focus-visible`
- **pressed**: `step:active`
- **at an end**: `step[aria-disabled="true"]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {at}, before the change. `preventDefault()` leaves the state to the app

### Rules

#### The library never

- uses `disabled` for an end: the focus would be lost
- swipes
- shows the page

#### The library writes

- role group
- `data-at`
- `aria-disabled` on a step
- the text of the output, only when the component has `data-text="{at} of {count}"`

#### When your app draws the state (data-controlled)

the app writes `data-at`, `aria-disabled` and the words

#### A theme draws

- the step at an end; it keeps the focus
- the place
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (Done)
- **Since**: [`361cd11`](https://github.com/apcanario/toolkit/commit/361cd11), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
