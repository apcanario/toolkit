[Reading and media](../components.md#reading-and-media)

# Compare

(In progress)

Two states of one thing lie on each other, and a person slides the line between them.

It works, but not each theme draws it yet.

## The component

### The front of a house

**Good.** Both are drawn from one place, and the smaller file lies on the larger one without a gap.

compare.front.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/compare.css">
<style>body { margin: 16px; font: 16px/1.35 system-ui, sans-serif; } [data-part="compare"] { gap: 8px; max-width: 640px; } button { min-width: 44px; min-height: 44px; border: 1px solid #161616; background: #fff; color: #161616; font: inherit; } button[aria-pressed="true"] { background: #161616; color: #fff; } button[aria-disabled="true"] { border-color: #767676; color: #767676; } button:focus-visible { outline: 2px solid #161616; outline-offset: 2px; } [data-el="stage"] { background: #fff; } [data-el="stage"]::before { background: #161616; box-shadow: 0 0 0 1px #fff; } [data-el="stage"]::after { border: 1px solid #161616; background: linear-gradient(#161616 0 0) 50% 50% / 2px 40% no-repeat #fff; } [data-el="stage"]:has(> :focus-visible)::after { outline: 3px solid #161616; outline-offset: 2px; } [data-el="second"] { background: #fff; } [data-el="foot"] > * { gap: 4px; } button[data-sign]::before { content: attr(data-char); }</style>

<main>
<div data-part="compare" data-el="compare" aria-label="The house at the corner">
<div data-el="names"><button type="button" data-part="button" data-controlled data-el="first-name">Before</button><button type="button" data-part="button" data-controlled data-el="second-name">After</button></div>
<div data-el="stage"><div data-el="first"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 80 60'%3E%3Cpath fill='%23d5d3cd' d='M0 0h80v60h-80z'/%3E%3Cpath fill='%238f8b83' d='M0 54h80v6h-80z'/%3E%3Cpath fill='%23b9b3a6' d='M14 10h52v44h-52z'/%3E%3Cpath fill='%236f6a60' d='M12 7h56v3h-56z'/%3E%3Cpath fill='%238a8376' d='M20 15h6v9h-6zM37 15h6v9h-6zM20 29h6v9h-6zM37 29h6v9h-6z'/%3E%3Cpath fill='%23a49d8f' d='M54 15h6v9h-6zM54 29h6v9h-6z'/%3E%3Cpath fill='%237a7367' d='M20 43h10v11h-10zM37 43h23v7h-23z'/%3E%3C/svg%3E" alt="The front of the house in 2019: grey, with walls where windows were" width="800" height="600"></div><div data-el="second"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='240' viewBox='0 0 80 60'%3E%3Cpath fill='%23d5d3cd' d='M0 0h80v60h-80z'/%3E%3Cpath fill='%238f8b83' d='M0 54h80v6h-80z'/%3E%3Cpath fill='%23f1efe9' d='M14 10h52v44h-52z'/%3E%3Cpath fill='%231b1b1b' d='M12 7h56v3h-56z'/%3E%3Cpath fill='%232f4a5c' d='M20 15h6v9h-6zM37 15h6v9h-6zM54 15h6v9h-6zM20 29h6v9h-6zM37 29h6v9h-6zM54 29h6v9h-6z'/%3E%3Cpath fill='%23d9480f' d='M17 40h46v3h-46z'/%3E%3Cpath fill='%231b1b1b' d='M20 43h10v11h-10z'/%3E%3Cpath fill='%232f4a5c' d='M34 43h26v9h-26z'/%3E%3C/svg%3E" alt="The same front in 2026: white, with nine openings and an orange roof over the shop" width="320" height="240"></div><input type="range" data-el="line" min="0" max="100" value="50" aria-label="How much of each one sees"></div>
<div data-el="foot"><div><button type="button" data-part="button" data-el="less" data-sign="minus" data-char="−" aria-label="Smaller"></button><output data-el="size" data-text="{n} %">100 %</output><button type="button" data-part="button" data-el="more" data-sign="plus" data-char="+" aria-label="Larger"></button></div><div data-el="moves" role="group" aria-label="Move the picture" hidden><button type="button" data-part="button" data-el="left" data-sign="left" data-char="←" aria-label="To the left"></button><button type="button" data-part="button" data-el="up" data-sign="up" data-char="↑" aria-label="Up"></button><button type="button" data-part="button" data-el="down" data-sign="down" data-char="↓" aria-label="Down"></button><button type="button" data-part="button" data-el="right" data-sign="right" data-char="→" aria-label="To the right"></button></div></div>
</div>
</main>

<script type="module">
import './lib/compare.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Compare from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py compare --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`compare.js`](../try/lib/compare.js)
- [`entry.js`](../try/lib/entry.js)
- [`strokes.js`](../try/lib/strokes.js)
- [`zoom.js`](../try/lib/zoom.js)
- [`lib.css`](../try/lib/lib.css)
- [`compare.css`](../try/lib/compare.css)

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

- A thing before and after a change, seen from the same place: a house, a scan, a screen (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-23/README.md), the line "Compare": two states of one thing and a line to slide between them)
- The difference is small, and one looks for it nearer (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-23/README.md), the line "Compare": the names of both and zoom)

### Not when

- The two show different things, or one thing from two sides
  
  **Then: Nothing here**. Nothing lies on its match, so the line cuts through both. Two pictures side by side are a figure each.
- There are three states or more
  
  **Then: [Gallery](../parts/gallery.md)**. A line has two sides. There one picture comes after the other in the same place.
- One picture is to be seen large
  
  **Then: [Large picture](../parts/large-picture.md)**. It takes the whole page, and turns too.
- A person sets an amount
  
  **Then: [Slider](../parts/slider.md)**. The line here changes nothing but what one sees.
- The states are numbers or words
  
  **Then: [Table](../parts/table.md)**. Two columns say the difference, and can be read aloud.

**Other components send you here when**

- Two states of one thing are to be held against each other (Rather than [Stage](stage.md): both have one size and one place there, and a line goes between them)

## How to use it

### Your app gives

- Two pictures from the same place and with the same cut. They can have different sizes, but one form: what is wider or higher in one has nothing under it in the other
- Width and height on both, or the page jumps when they come
- The words of each picture, and in the text beside it what has changed: that is what a person who does not see it needs
- Files that are large enough for coming nearer
- Where the line stands at the start: at the place of the largest change, and not always in the middle

**The markup alone, with no script**

compare.html:

```html
<div data-part="compare" data-el="compare" aria-label="The house at the corner">
<div data-el="names"><button type="button" data-part="button" data-kind="quiet" data-controlled data-el="first-name">Before</button><button type="button" data-part="button" data-kind="quiet" data-controlled data-el="second-name">After</button></div>
<div data-el="stage"><div data-el="first"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 80 60'%3E%3Cpath fill='%23d5d3cd' d='M0 0h80v60h-80z'/%3E%3Cpath fill='%238f8b83' d='M0 54h80v6h-80z'/%3E%3Cpath fill='%23b9b3a6' d='M14 10h52v44h-52z'/%3E%3Cpath fill='%236f6a60' d='M12 7h56v3h-56z'/%3E%3Cpath fill='%238a8376' d='M20 15h6v9h-6zM37 15h6v9h-6zM20 29h6v9h-6zM37 29h6v9h-6z'/%3E%3Cpath fill='%23a49d8f' d='M54 15h6v9h-6zM54 29h6v9h-6z'/%3E%3Cpath fill='%237a7367' d='M20 43h10v11h-10zM37 43h23v7h-23z'/%3E%3C/svg%3E" alt="The front of the house in 2019: grey, with walls where windows were" width="800" height="600"></div><div data-el="second"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='240' viewBox='0 0 80 60'%3E%3Cpath fill='%23d5d3cd' d='M0 0h80v60h-80z'/%3E%3Cpath fill='%238f8b83' d='M0 54h80v6h-80z'/%3E%3Cpath fill='%23f1efe9' d='M14 10h52v44h-52z'/%3E%3Cpath fill='%231b1b1b' d='M12 7h56v3h-56z'/%3E%3Cpath fill='%232f4a5c' d='M20 15h6v9h-6zM37 15h6v9h-6zM54 15h6v9h-6zM20 29h6v9h-6zM37 29h6v9h-6zM54 29h6v9h-6z'/%3E%3Cpath fill='%23d9480f' d='M17 40h46v3h-46z'/%3E%3Cpath fill='%231b1b1b' d='M20 43h10v11h-10z'/%3E%3Cpath fill='%232f4a5c' d='M34 43h26v9h-26z'/%3E%3C/svg%3E" alt="The same front in 2026: white, with nine openings and an orange roof over the shop" width="320" height="240"></div><input type="range" data-el="line" min="0" max="100" value="50" aria-label="How much of each one sees"></div>
<div data-el="foot"><div><button type="button" data-part="button" data-el="less" data-sign="minus" aria-label="Smaller"></button><output data-el="size" data-text="{n} %">100 %</output><button type="button" data-part="button" data-el="more" data-sign="plus" aria-label="Larger"></button></div><div data-el="moves" role="group" aria-label="Move the picture" hidden><button type="button" data-part="button" data-el="left" data-sign="left" aria-label="To the left"></button><button type="button" data-part="button" data-el="up" data-sign="up" aria-label="Up"></button><button type="button" data-part="button" data-el="down" data-sign="down" aria-label="Down"></button><button type="button" data-part="button" data-el="right" data-sign="right" aria-label="To the right"></button></div></div>
</div>
```

## Get the most out of it

### Words

- A name is one word or a year: "Before", "2026"
- Both names are of one kind: "Before" and "After", or two years
- The alt says what this state shows: "The front in 2019: grey, with walls where windows were"

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- A screen reader hears the words of both pictures, and not what changed between them: write that beside it
- What is on the picture cannot be pressed
- The line goes from side to side, and not up and down
- With a finger a piece is moved with two fingers or with the buttons, for one finger is the line's and the page's
- With no script the two stand under each other
- No person has tested it with a screen reader, and no hand on a real phone

### Two different houses

**Not so.** No window lies on a window. Stand the two beside each other.

compare.bad-other.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/compare.css">
<style>body { margin: 16px; font: 16px/1.35 system-ui, sans-serif; } [data-part="compare"] { gap: 8px; max-width: 640px; } button { min-width: 44px; min-height: 44px; border: 1px solid #161616; background: #fff; color: #161616; font: inherit; } button[aria-pressed="true"] { background: #161616; color: #fff; } button[aria-disabled="true"] { border-color: #767676; color: #767676; } button:focus-visible { outline: 2px solid #161616; outline-offset: 2px; } [data-el="stage"] { background: #fff; } [data-el="stage"]::before { background: #161616; box-shadow: 0 0 0 1px #fff; } [data-el="stage"]::after { border: 1px solid #161616; background: linear-gradient(#161616 0 0) 50% 50% / 2px 40% no-repeat #fff; } [data-el="stage"]:has(> :focus-visible)::after { outline: 3px solid #161616; outline-offset: 2px; } [data-el="second"] { background: #fff; } [data-el="foot"] > * { gap: 4px; } button[data-sign]::before { content: attr(data-char); }</style>

<main>
<div data-part="compare" data-el="compare" aria-label="Two houses">
<div data-el="names"><button type="button" data-part="button" data-controlled data-el="first-name">Mill Street</button><button type="button" data-part="button" data-controlled data-el="second-name">Harbour Street</button></div>
<div data-el="stage"><div data-el="first"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 80 60'%3E%3Cpath fill='%23d5d3cd' d='M0 0h80v60h-80z'/%3E%3Cpath fill='%238f8b83' d='M0 54h80v6h-80z'/%3E%3Cpath fill='%23b9b3a6' d='M14 10h52v44h-52z'/%3E%3Cpath fill='%236f6a60' d='M12 7h56v3h-56z'/%3E%3Cpath fill='%238a8376' d='M20 15h6v9h-6zM37 15h6v9h-6zM20 29h6v9h-6zM37 29h6v9h-6z'/%3E%3Cpath fill='%23a49d8f' d='M54 15h6v9h-6zM54 29h6v9h-6z'/%3E%3Cpath fill='%237a7367' d='M20 43h10v11h-10zM37 43h23v7h-23z'/%3E%3C/svg%3E" alt="The front of the house in 2019: grey, with walls where windows were" width="800" height="600"></div><div data-el="second"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 80 60'%3E%3Cpath fill='%23dbe4e8' d='M0 0h80v60h-80z'/%3E%3Cpath fill='%2341525b' d='M30 14h44v46h-44zM8 30h22v30h-22z'/%3E%3Cpath fill='%23f1efe9' d='M36 20h12v8h-12zM56 20h12v8h-12zM12 38h8v8h-8z'/%3E%3C/svg%3E" alt="Another house, in another street" width="320" height="240"></div><input type="range" data-el="line" min="0" max="100" value="50" aria-label="How much of each one sees"></div>
<div data-el="foot"><div><button type="button" data-part="button" data-el="less" data-sign="minus" data-char="−" aria-label="Smaller"></button><output data-el="size" data-text="{n} %">100 %</output><button type="button" data-part="button" data-el="more" data-sign="plus" data-char="+" aria-label="Larger"></button></div><div data-el="moves" role="group" aria-label="Move the picture" hidden><button type="button" data-part="button" data-el="left" data-sign="left" data-char="←" aria-label="To the left"></button><button type="button" data-part="button" data-el="up" data-sign="up" data-char="↑" aria-label="Up"></button><button type="button" data-part="button" data-el="down" data-sign="down" data-char="↓" aria-label="Down"></button><button type="button" data-part="button" data-el="right" data-sign="right" data-char="→" aria-label="To the right"></button></div></div>
</div>
</main>

<script type="module">
import './lib/compare.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Large picture](../parts/large-picture.md), [Gallery](../parts/gallery.md), [Slider](../parts/slider.md), [Doors](../parts/doors.md), [Stage](../parts/stage.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: one stop at the line, one at each button |
| `ArrowRight, ArrowUp` | native: more of the first one. From right to left ArrowRight is less |
| `ArrowLeft, ArrowDown` | native: less of it |
| `PageUp, PageDown` | native: a larger step |
| `Home, End` | native: all of the second one, all of the first one |
| `Enter, Space` | native, on a name: all of that state, and the next time the line is back. On a button: what it says |
| `+, -` | larger, smaller; = is + too |
| `0` | all of the picture |

| Gesture | What it does |
|---|---|
| press | on the picture: the line goes there |
| drag to the side | the line goes with the finger, from any place of the picture |
| drag up or down | with a finger: it is the page's, which scrolls |
| two fingers | nearer, further and over the picture |
| drag of the mouse | the line; when only a piece is seen, beside the line it is the picture that moves |
| wheel | with Ctrl or Cmd, and two fingers on a touch pad: nearer and further. Alone it is the page's |

- The line is a native range: a screen reader says how much of each state one sees, and can change it
- Nobody must drag: a press on the picture puts the line there, and a press on a name shows all of that state
- Nobody must use two fingers: buttons come nearer, and four more go over the picture
- Both pictures have their words, whatever the line covers
- The line is seen on light and on dark pictures
- With less motion the picture is at its new size at once

## What it is made of

### Elements

- **compare**: any element with a name (`aria-label` or `aria-labelledby`); it is the component
- **names**: round the two names, over the picture. No word stands on the picture, or the line would run through it
- **first-name**: the name of the first state: a native button, which shows all of it, with `data-controlled` when it has `data-part="button"`, for its state is that of the line. Or a span: then it only names
- **second-name**: the same for the second state
- **stage**: round first, second and line, and only them
- **first**: round one img, picture or svg with its words: the state that is seen before the line. It gives the stage its shape, so write width and height on the img
- **second**: the same for the state after the line. A picture of another size lies in the middle of the same place, as large as it can be there, and is not stretched
- **line**: a native input `type="range"` with a name: where the line stands, min all of the second, max all of the first
- **foot**: optional: round the buttons
- **less**: optional: a native button with a name: smaller
- **size**: optional: a native output, how large it is: `data-text`, "{n} %". 100 is all of the picture
- **more**: optional: a native button with a name: larger
- **moves**: needed with more: a group with a name and hidden, round left, up, down and right. The library shows it when only a piece is seen
- **left**: see moves: a native button with a name
- **up**: see moves: a native button with a name
- **down**: see moves: a native button with a name
- **right**: see moves: a native button with a name

#### Takes

- **`data-text` on the component**: what a screen reader hears of the line, with {first}, {second}, {n} and {m}: "{first} {n} %, {second} {m} %" with none
- **`--compare-high`**: how high the stage can be. With none 80 % of the window
- **`--compare-glide`**: how a step of the zoom or of the four ways goes there, as a transition of scale and translate: of the theme. With none the time and the curve that the theme has for all
- **`--compare-line`, `--compare-grip`**: how wide the line and the grip on it are: of the theme

#### Layout

`compare.css`: the names over the picture, each at its side, and the buttons under it. From right to left the first state is at the right. With no script the two stand under each other

#### Order

- **first-name, second-name**: left to right: the first state before the second one

#### The rule

both states have one size, one place and one zoom, so what lies on each other stays so. One finger never takes the scroll of the page. A touch that becomes a scroll changes nothing. All that is dragged has a key and a single press too: the line a press on the picture and the two names, the picture the four buttons

### States

- **rest**: as it is
- **hover**: `stage:hover`, a button: `:hover`
- **focus**: `line:focus-visible`, a button: `:focus-visible`
- **pressed**: `stage:active`, a button: `:active`
- **held**: `data-held` on the component: a finger or the mouse has the line
- **all of one**: `aria-pressed="true"` on its name
- **near**: `data-moves` on the stage: a piece is seen, and moves is there
- **at an end**: `aria-disabled="true"` on less, more, left, up, down or right
- **disabled**: `line:disabled`, and `aria-disabled="true"` on the names: the line stays, and one can still come nearer
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **input**: native, on the line, for each step of a key, of a finger or of the mouse
- **change**: native, on the line, when the finger leaves or a second one comes, and after a press
- **`partchange`**: {on}, at a name with `data-part="button"`: the component button says that it was pressed. It stops nothing: to hold the line, disable the range

#### Calls

- **place(el, value)**: puts the line there in code, and sends nothing
- **`sync(el)`**: of `core.js`, after the app wrote the value of the range itself

```js
import { place } from './lib/compare.js';
import { sync } from './lib/core.js';
```

### Rules

#### The library never

- stretches a picture
- brings two pictures into line that were taken from two places
- writes a word on the picture
- moves the line by itself

#### The library writes

- value on the line, when a finger, the mouse or a press moves it
- `--compare-at` on the component, 0 to 1, and `data-held`
- `aria-valuetext` on the line, `aria-pressed` and `aria-disabled` on the names
- `data-moves` on the stage, and the `--picture-`... of `zoom.js` on the two pictures
- the text of size, hidden on moves, `aria-disabled` on the buttons
- `role="group"` on the component

#### When your app draws the state (data-controlled)

the app writes `--compare-at`, `aria-valuetext`, and `aria-pressed` and `aria-disabled` on the names. The library still moves the value of the range, sends its native events, and does the zoom

#### A theme draws

- a line that one sees on each picture, light or dark
- a grip on it that says it goes to the side
- that it is held, and that it is off
- which name is shown whole, in more than colour
- a focus mark with 3:1 on each picture
- a hit area of 44 by 44 px or more; 24 or more when dense
- text at 4.5:1
- no motion with prefers-reduced-motion

### Status

- **State**: (In progress)
- **Since**: [`0d19a11a`](https://github.com/apcanario/toolkit/commit/0d19a11a), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

docs/plans/ar-23/README.md, the line "Compare", and of WAI-ARIA the pattern slider, here a native range. No app has it yet. It comes nearer with `zoom.js`, as large-picture does

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
