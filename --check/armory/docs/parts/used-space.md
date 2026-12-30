[Feedback and status](../components.md#feedback-and-status)

# Used space

(In progress)

How much of a place is full, and how much there is: 8 of 10 GB. It says when it gets tight.

It works, but not each theme draws it yet.

## The component

### The files of a shop

**Good.** Add a file and see it get tight: the line comes when it is nearly full, it says what happens next, and the link leads to what makes room.

used-space.files.html:

```html
<link rel="stylesheet" href="./lib/lib.css"><link rel="stylesheet" href="./lib/used-space.css">
<style>main { max-width: 420px; font: 16px/1.4 sans-serif; } [data-part="used-space"] { gap: 6px 16px; } meter { height: 20px; } button { min-height: 44px; padding: 0 12px; }</style>
<main>
<h1>Files of the shop</h1>
<div data-part="used-space" data-el="used-space" id="space">
<label data-el="label" for="files-bar">Files</label><span data-el="value">8 of 10 GB</span>
<meter data-el="bar" id="files-bar" min="0" max="10" high="9" value="8"></meter>
<p data-el="said" role="status"><span data-el="near" hidden>Nearly full. Soon no film goes in</span><span data-el="full" hidden>Full. New files do not come in</span><span data-el="over" hidden>Over the limit. New files do not come in</span></p>
<a data-el="offer" href="#largest">Show the largest files</a>
</div>
<p><button type="button" id="more">Add a film</button> <button type="button" id="less">Take one away</button></p>
</main>
<script type="module">
import './lib/used-space.js';
import { mount } from './lib/core.js';

const space = document.getElementById('space'), bar = document.getElementById('files-bar'), value = space.querySelector('[data-el="value"]'), digits = new Intl.NumberFormat(document.documentElement.lang || undefined, { maximumFractionDigits: 1 });
// the number for the bar and the words, both in one go. By half a gigabyte
const put = by => {
  const now = Math.max(0, Math.min(10, Number(bar.getAttribute('value')) + by));
  bar.setAttribute('value', now);
  value.textContent = `${digits.format(now)} of 10 GB`;
};
document.getElementById('more').addEventListener('click', () => put(.5));
document.getElementById('less').addEventListener('click', () => put(-.5));
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Used space from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py used-space --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`said.js`](../try/lib/said.js)
- [`used-space.js`](../try/lib/used-space.js)
- [`lib.css`](../try/lib/lib.css)
- [`used-space.css`](../try/lib/used-space.css)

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

- Files, mails or photos have only so much room, and a person must see it before it is full (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "How much is used": shows how full a thing is)
- A plan has a limit: 9 of 10 people, 480 of 500 invoices in this month (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "How much is used": near the limit, over the limit)
- A table shows it for many of them, one in each row (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "How much is used": small size in a table cell)

### Not when

- A job goes on to its end, as files that are sent
  
  **Then: [Progress](../parts/progress.md)**. Its bar gets full and that is good. Here full is a problem.
- It shows how loud it is now
  
  **Then: [Meter](../parts/meter.md)**. That one moves many times in a second and keeps the peak.
- There is no limit
  
  **Then: [Large number](../parts/large-number.md)**. A bar needs an end.
- A person sets the amount
  
  **Then: [Slider](../parts/slider.md)**. Nobody can pull this bar.

**Other components send you here when**

- It is a fact that seldom changes: how full a disk is (Rather than [Meter](meter.md): it has the number in words and says when it gets tight; a meter is never said aloud)
- It shows how full a place is (Rather than [Progress](progress.md): a full bar here says that all is done; there it says that nothing more goes in)

## How to use it

### Your app gives

- The number and the limit in words, always: the bar alone says no number
- From where on it is nearly full: early enough to make room. With a place that fills fast that is sooner than 90 %
- What does not work when it is full, in the words for it
- A link to what makes room: the largest files first, or a larger plan
- Words that fit the bar: 9.96 of 10 is "9.9 of 10 GB", and not "10 of 10", as long as something still goes in

**The markup alone, with no script**

used-space.html:

```html
<div data-part="used-space" data-el="used-space">
<label data-el="label" for="files-space">Files</label><span data-el="value">6.2 of 10 GB</span>
<meter data-el="bar" id="files-space" min="0" max="10" high="9" value="6.2"></meter>
<p data-el="said" role="status"><span data-el="near" hidden>Nearly full</span><span data-el="full" hidden>Full. New files do not come in</span><span data-el="over" hidden>Over the limit. New files do not come in</span></p>
</div>
<div data-part="used-space" data-el="used-space">
<label data-el="label" for="mail-space">Mail</label><span data-el="value">9.4 of 10 GB</span>
<meter data-el="bar" id="mail-space" min="0" max="10" high="9" value="9.4"></meter>
<p data-el="said" role="status"><span data-el="near">Nearly full. Soon no mail comes in</span><span data-el="full" hidden>Full. No mail comes in</span><span data-el="over" hidden>Over the limit. No mail comes in</span></p>
<a data-el="offer" href="#large-mails">Show the largest mails</a>
</div>
<div data-part="used-space" data-el="used-space">
<label data-el="label" for="photo-space">Photos</label><span data-el="value">5 of 5 GB</span>
<meter data-el="bar" id="photo-space" min="0" max="5" high="4.5" value="5"></meter>
<p data-el="said" role="status"><span data-el="near" hidden>Nearly full</span><span data-el="full">Full. New photos do not come in</span><span data-el="over" hidden>Over the limit. New photos do not come in</span></p>
</div>
<div data-part="used-space" data-el="used-space">
<label data-el="label" for="old-space">Old orders</label><span data-el="value">Not counted yet</span>
<meter data-el="bar" id="old-space" min="0" max="10"></meter>
</div>
<div data-part="used-space" data-el="used-space" data-small>
<label data-el="label" for="till-space">Till</label><span data-el="value">1.9 of 2 GB</span>
<meter data-el="bar" id="till-space" min="0" max="2" high="1.8" value="1.9"></meter>
<p data-el="said"><span data-el="near">Nearly full</span><span data-el="full" hidden>Full</span><span data-el="over" hidden>Over the limit</span></p>
</div>
```

## Get the most out of it

### Words

- One unit for both numbers: "0.8 of 10 GB", and not "800 MB of 10 GB"
- One digit after the point is enough. Intl.NumberFormat writes it as a person of that country reads it
- Say what happens, and not only how full it is: "Full. No mail comes in"
- When nobody counted it yet: "Not counted yet", and no 0

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- It does not show what takes the room: make a table for that, with a small one in each row
- No middle point: it goes from empty to full
- A value that goes up and down at the limit makes the line come and go: count again only when a file is there
- No person has tested it with a screen reader

### A percent alone

**Not so.** 94 % of what? Nobody knows if one more photo goes in, what happens at 100, or what to do.

used-space.bad-percent.html:

```html
<link rel="stylesheet" href="./lib/lib.css"><link rel="stylesheet" href="./lib/used-space.css">
<style>main { max-width: 420px; font: 16px/1.4 sans-serif; } [data-part="used-space"] { gap: 6px 16px; } meter { height: 20px; }</style>
<main>
<div data-part="used-space" data-el="used-space">
<label data-el="label" for="disk-bar">Storage</label><span data-el="value">94 %</span>
<meter data-el="bar" id="disk-bar" min="0" max="100" high="90" value="94"></meter>
<p data-el="said" role="status"><span data-el="near" hidden>Warning</span><span data-el="full" hidden>Error</span><span data-el="over" hidden>Error</span></p>
</div>
</main>
<script type="module">
import './lib/used-space.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Progress](../parts/progress.md), [Meter](../parts/meter.md), [Large number](../parts/large-number.md), [Upload](../parts/upload.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter` | native, on offer. The bar takes no focus |

- A person who goes to the bar hears its name and "8 of 10 GB"
- When it gets nearly full, full or over, the line is heard one time
- In a table nothing speaks by itself: the words come with the bar
- With no colour a sign and the form of the bar say how it stands

## What it is made of

### Elements

- **used-space**: any element; it is the component
- **label**: what is full or empty: a label, or any other element
- **value**: always: how much, in the app's words: "8 of 10 GB". With no number: "Not counted yet"
- **bar**: a native meter with `min="0"`, max and value, and with high: from there on it is nearly full. With no value nobody knows yet how much it is
- **said**: optional: a p that holds the three lines below. A screen reader hears when one of them comes
- **near**: in said: words for nearly full, with hidden in the markup
- **full**: in said: words for full, and what does not work now, with hidden
- **over**: in said: words for more than there is room for, with hidden
- **offer**: optional: a native a or button that leads to what makes room

#### Takes

- **`data-small`**: on the component: one line for a cell of a table, the number and the bar. The label and the line are heard and not seen, and nothing speaks by itself

#### Layout

`used-space.css`: the label and the number at the ends of one line, the bar under them, then the line and what makes room

#### Order

- **label, value**: left to right
- **bar, said, offer**: as one reads

#### The rule

the app writes the number on the bar and the words of value in one go. Each new number is seen, also when its words are the same. A screen reader hears when it gets nearly full, full or over, and no step between. A line that is in the page from the start is not said

### States

- **good**: `[data-is="good"]`: no line shows
- **nearly full**: `[data-is="near"]`: value is at high or more
- **full**: `[data-is="full"]`: value is max
- **over the limit**: `[data-is="over"]`: value is more than max
- **not known**: `[data-is="none"]`: the bar has no value
- **small**: `[data-small]`
- **hover**: `offer:hover`
- **focus**: `offer:focus-visible`
- **pressed**: `offer:active`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller

### Events

None.

### Rules

#### The library never

- writes a word, or counts
- says when it is nearly full with no high: the app knows how fast it fills
- stops what comes in: the app does

#### The library writes

- `data-is` on the component
- hidden on near, full and over
- role status on said, but not on a small one
- for on the label, or `aria-labelledby` on the bar
- `aria-valuetext` on the bar: the words of value, and on a small one those of its line too

#### When your app draws the state (data-controlled)

the app writes all of these

#### A theme draws

- the bar, from the side where one begins to read, at 3:1, and the room that is left
- nearly full, full and over told from each other and from good with no colour, on a small one too
- that nobody knows yet, told from empty
- a focus mark with 3:1 on offer, and a hit area of 44 by 44 px or more, 24 or more when dense
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`2571ef23`](https://github.com/apcanario/toolkit/commit/2571ef23), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.5.0 (2026-12-28)

**Where it comes from**

The line "How much is used" of docs/plans/ar-17/README.md, the pattern meter of WAI-ARIA, and Meter of React Spectrum. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
