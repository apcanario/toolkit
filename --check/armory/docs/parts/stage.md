[Reading and media](../components.md#reading-and-media)

# Stage

(In progress)

One piece of work lies in a place of the page, and a person moves it and comes nearer.

It works, but not each theme draws it yet.

## The component

### A page of a report

**Good.** It is made for paper, 794 px wide. "Width" brings it to the size at which one reads, at its top.

stage.page.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/stage.css">
<style>body { margin: 16px; font: 16px/1.35 system-ui, sans-serif; } [data-part="stage"] { gap: 8px 0; max-width: 720px; } [data-el="seen"] { border: 1px solid #161616; background: #fff; } [data-el="seen"]::before, [data-el="seen"]::after { background: #d9480f; } [data-el="view"] { background: #e4e4e4; } [data-el="view"]:focus-visible, button:focus-visible { outline: 2px solid #161616; outline-offset: 0; } button { min-width: 44px; min-height: 44px; padding: 0 10px; border: 1px solid #161616; background: #fff; color: #161616; font: inherit; } button[aria-disabled="true"] { border-color: #767676; color: #767676; } button[data-sign]::before { content: attr(data-char); } [data-el="foot"] { gap: 8px; } [data-el="foot"] > * { gap: 4px; } .sheet { width: 794px; min-height: 1123px; padding: 72px 80px; background: #fff; color: #161616; font: 15px/1.5 Georgia, serif; } .sheet h2 { margin: 0 0 24px; font-size: 32px; line-height: 1.15; } .sheet h3 { margin: 28px 0 6px; font-size: 18px; } .sheet p { margin: 0 0 12px; } .sheet small { font-size: 11px; }</style>

<main>
<div data-part="stage" data-el="stage">
<div data-el="seen" aria-hidden="true"></div><div data-el="view" role="group" tabindex="0" aria-label="The report on the roof, page 1 of 6"><div data-el="work"><article class="sheet"><h2>The house at the corner, a report on its roof</h2><p>The roof was looked at on four days in March, from the yard and from the floor under it. It is of 1904, and two of its nine beams are not. What follows says what is sound, what is not, and what it costs to wait.</p><h3>What is sound</h3><p>Seven beams, all of the ridge, and the tiles on the side of the street. They were laid again in 1961 and have moved by less than a finger since then.</p><h3>What is not</h3><p>The two beams over the yard stand in water when it rains from the west. One has lost a third of its strength. The tiles over them hold, so nobody has seen it from the street.</p><h3>What it costs to wait</h3><p>One winter more, and the floor of the two back rooms has to come out too. That is three weeks of work and not one.</p><p><small>Measured by hand, with a line and a water level. The numbers of the nine beams stand on the drawing on page 4.</small></p></article></div></div>
<div data-el="foot"><div><button type="button" data-part="button" data-el="less" data-sign="minus" data-char="−" aria-label="Smaller"></button><output data-el="size" data-text="{n} %">100 %</output><button type="button" data-part="button" data-el="more" data-sign="plus" data-char="+" aria-label="Larger"></button></div><div><button type="button" data-part="button" data-el="whole">Whole</button><button type="button" data-part="button" data-el="wide">Width</button></div><div data-el="moves" role="group" aria-label="Move the work"><button type="button" data-part="button" data-el="left" data-sign="left" data-char="←" aria-label="To the left"></button><button type="button" data-part="button" data-el="up" data-sign="up" data-char="↑" aria-label="Up"></button><button type="button" data-part="button" data-el="down" data-sign="down" data-char="↓" aria-label="Down"></button><button type="button" data-part="button" data-el="right" data-sign="right" data-char="→" aria-label="To the right"></button></div></div>
</div>
</main>

<script type="module">
import './lib/stage.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Stage from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py stage --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`stage.js`](../try/lib/stage.js)
- [`zoom.js`](../try/lib/zoom.js)
- [`lib.css`](../try/lib/lib.css)
- [`stage.css`](../try/lib/stage.css)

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

- A page, a slide or a poster is larger than the room for it, and one has to read the small print too (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-23/README.md), the line "Stage": it is for pages of a PDF, slides, pictures and a poster)
- The work is what the page is for, and the tools for it stand round it (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-23/README.md), the line "Stage": the place where the work lies)

### Not when

- A small picture in a text, that one opens to see it large
  
  **Then: [Large picture](../parts/large-picture.md)**. It takes the whole window and closes again. The stage stays in the page.
- Two states of one thing are to be held against each other
  
  **Then: [Compare](../parts/compare.md)**. Both have one size and one place there, and a line goes between them.
- It is text that a person reads
  
  **Then: Nothing here**. Write it in the page: there it breaks at the width of the phone, and can be marked, searched and read aloud. A page on the stage does none of that.
- Many files, to find one
  
  **Then: [File preview](../parts/file-preview.md)**. A tile for each says which it is. The one that is chosen goes on the stage.
- Pictures that one looks through
  
  **Then: [Gallery](../parts/gallery.md)**. It goes from one to the next. The stage has one work and no next.
- Something on the work is to be placed, sized or turned
  
  **Then: [Handles](../parts/handles.md)**. It is this stage with a box on it, and with the numbers of its place.

**Other components send you here when**

- One page is to be read (Rather than [Page strip](page-strip.md): a small page says which one it is, and not what is in it)
- Nothing on the work is moved, one only looks at it (Rather than [Handles](handles.md): it comes nearer and moves the work, and has no box to press by mistake)

## How to use it

### Your app gives

- The work, with a width and a height of its own in px
- A name for the place that says what lies there, and which one of how many: "The report, page 3 of 12"
- For a page that is drawn on a canvas: a sharper drawing when the size has come to rest. The event says how large it is, and a canvas with twice the points in the same box needs nothing else
- `place()` with no second argument when the next page comes, or the old place when a person comes back to one
- What is to be pressed or read aloud beside the stage, and not on the work
- Some of the page beside the place, when it gets another height: that is where a thumb scrolls

**The markup alone, with no script**

stage.html:

```html
<div data-part="stage" data-el="stage">
<div data-el="seen" aria-hidden="true"></div><div data-el="view" role="group" tabindex="0" aria-label="The poster of the open house"><div data-el="work"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='840' viewBox='0 0 600 840'%3E%3Cpath fill='%23f4f1ea' d='M0 0h600v840H0z'/%3E%3Cpath fill='%23d9480f' d='M40 40h520v300H40z'/%3E%3Cpath fill='%231b1b1b' d='M160 120h280v220H160zM140 100h320v20H140z'/%3E%3Cpath fill='%23f4f1ea' d='M190 150h40v50h-40zM280 150h40v50h-40zM370 150h40v50h-40zM190 230h40v50h-40zM370 230h40v50h-40zM275 250h50v90h-50z'/%3E%3Cg fill='%231b1b1b' font-family='sans-serif'%3E%3Ctext x='40' y='430' font-size='72' font-weight='700'%3EOpen house%3C/text%3E%3Ctext x='40' y='480' font-size='30'%3ESaturday 16 May, ten to six%3C/text%3E%3Cpath d='M40 520h520v2H40z'/%3E%3Cg font-size='16'%3E%3Ctext x='40' y='556'%3E10:00  The shop opens, with bread from the first oven%3C/text%3E%3Ctext x='40' y='584'%3E11:30  Up the stairs: four rooms, and who lived in them%3C/text%3E%3Ctext x='40' y='612'%3E13:00  Soup in the yard%3C/text%3E%3Ctext x='40' y='640'%3E15:00  How the roof was mended, with the beams to touch%3C/text%3E%3Ctext x='40' y='668'%3E17:00  Music on the first floor%3C/text%3E%3C/g%3E%3Cpath d='M40 700h520v2H40z'/%3E%3Ctext x='40' y='730' font-size='11'%3EThe house at the corner of Mill Street. The door to the yard has no step. No ticket is needed.%3C/text%3E%3Ctext x='40' y='750' font-size='8'%3EDrawn from the plans of 1904 and the photographs of 2019. Printed on paper that was a newspaper before.%3C/text%3E%3C/g%3E%3Cpath fill='%23d9480f' d='M40 780h520v20H40z'/%3E%3C/svg%3E" alt="Poster: Open house, Saturday 16 May, ten to six, with five things to see from ten to five" width="600" height="840"></div></div>
<div data-el="foot"><div><button type="button" data-part="button" data-el="less" data-sign="minus" aria-label="Smaller"></button><output data-el="size" data-text="{n} %">100 %</output><button type="button" data-part="button" data-el="more" data-sign="plus" aria-label="Larger"></button></div><div><button type="button" data-part="button" data-el="whole">Whole</button><button type="button" data-part="button" data-el="wide">Width</button></div><div data-el="moves" role="group" aria-label="Move the work"><button type="button" data-part="button" data-el="left" data-sign="left" aria-label="To the left"></button><button type="button" data-part="button" data-el="up" data-sign="up" aria-label="Up"></button><button type="button" data-part="button" data-el="down" data-sign="down" aria-label="Down"></button><button type="button" data-part="button" data-el="right" data-sign="right" aria-label="To the right"></button></div></div>
</div>
```

## Get the most out of it

### Words

- The name of the place is that of the work, and not "viewer"
- "Whole" and "Width" say what one will see, in one word
- No sentence on how to use two fingers: the buttons say what can be done

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- The work itself cannot be pressed or marked: no link and no field. A box over it can: see the component for that
- All of the work is as large as the place, so a file of 40 px is blown up
- It goes from the whole work to eight times that, and no further
- It does not turn the work, and opens no file: a PDF is drawn by the app
- No person has tested it with a screen reader, and no hand on a real phone

### Two sentences on a stage

**Not so.** They need no place to be moved in. In the page they would be large at once, on each window.

stage.bad-words.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/stage.css">
<style>body { margin: 16px; font: 16px/1.35 system-ui, sans-serif; } [data-part="stage"] { gap: 8px 0; max-width: 720px; } [data-el="seen"] { border: 1px solid #161616; background: #fff; } [data-el="seen"]::before, [data-el="seen"]::after { background: #d9480f; } [data-el="view"] { background: #e4e4e4; } [data-el="view"]:focus-visible, button:focus-visible { outline: 2px solid #161616; outline-offset: 0; } button { min-width: 44px; min-height: 44px; padding: 0 10px; border: 1px solid #161616; background: #fff; color: #161616; font: inherit; } button[aria-disabled="true"] { border-color: #767676; color: #767676; } button[data-sign]::before { content: attr(data-char); } [data-el="foot"] { gap: 8px; } [data-el="foot"] > * { gap: 4px; } .sheet { width: 900px; height: 500px; padding: 40px; background: #fff; color: #161616; font: 16px/1.4 system-ui, sans-serif; }</style>

<main>
<div data-part="stage" data-el="stage">
<div data-el="seen" aria-hidden="true"></div><div data-el="view" role="group" tabindex="0" aria-label="Opening hours"><div data-el="work"><article class="sheet"><p>The shop is open from seven until noon, and on Saturday until two. On Sunday it is closed.</p><p>Bread that is ordered by six in the evening is ready at seven.</p></article></div></div>
<div data-el="foot"><div><button type="button" data-part="button" data-el="less" data-sign="minus" data-char="−" aria-label="Smaller"></button><output data-el="size" data-text="{n} %">100 %</output><button type="button" data-part="button" data-el="more" data-sign="plus" data-char="+" aria-label="Larger"></button></div><div><button type="button" data-part="button" data-el="whole">Whole</button><button type="button" data-part="button" data-el="wide">Width</button></div><div data-el="moves" role="group" aria-label="Move the work"><button type="button" data-part="button" data-el="left" data-sign="left" data-char="←" aria-label="To the left"></button><button type="button" data-part="button" data-el="up" data-sign="up" data-char="↑" aria-label="Up"></button><button type="button" data-part="button" data-el="down" data-sign="down" data-char="↓" aria-label="Down"></button><button type="button" data-part="button" data-el="right" data-sign="right" data-char="→" aria-label="To the right"></button></div></div>
</div>
</main>

<script type="module">
import './lib/stage.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Handles](../parts/handles.md), [Large picture](../parts/large-picture.md), [Compare](../parts/compare.md), [File preview](../parts/file-preview.md), [Gallery](../parts/gallery.md), [Page strip](../parts/page-strip.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: one stop at the place, one at each button |
| `ArrowLeft, ArrowRight, ArrowUp, ArrowDown` | a quarter of the place this way. Where there is no more of the work the key is the page's |
| `PageUp, PageDown` | nearly one height of the place; at the end the page's |
| `Home, End` | the top and the foot of the work; there already, the page's |
| `+, -` | larger, smaller; = is + too |
| `0` | all of the work |
| `W` | as wide as the place |
| `Enter, Space` | native, on a button |

| Gesture | What it does |
|---|---|
| one finger | moves the work as long as there is more of it on that side. Where there is none, and when all of it is in view, it is the page's, which scrolls |
| two fingers | nearer, further and over the work |
| two taps, or two clicks | nearer at that point, and all of it again |
| drag of the mouse | moves the work |
| wheel | with Ctrl or Cmd, and two fingers on a touch pad: nearer and further. Alone as one finger; a turn that began on the page stays the page's |

- Nobody must drag or use two fingers: a button does each thing, and a key too
- One finger scrolls the page again as soon as the work ends on that side, or all of it is in view
- The keys work only while the focus is in the stage, and at the end of the work an arrow scrolls the page
- The size is said aloud when it changes
- A screen reader hears the name of the place, and the words of the work as they stand in the markup: an img and a canvas need theirs
- With less motion it is at its new place at once

## What it is made of

### Elements

- **stage**: any element; it is the component
- **seen**: optional: an empty element with `aria-hidden="true"`, before view: the edge round the place, and the two lines that say which piece one sees
- **view**: any element with a name (`aria-label` or `aria-labelledby`) that says what lies there: "The report, page 3 of 12". It is the place, takes the focus and is one stop of the Tab key
- **work**: round the one thing that lies there, and only it: an img, a canvas, an svg or an element with a page in it. That one has a width and a height of its own in px; an img says them, so nothing jumps when it comes
- **foot**: needed: round the buttons. With no buttons nobody comes nearer who cannot use two fingers
- **less**: a native button with a name: smaller
- **size**: optional: a native output, how large it is: `data-text`, "{n} %". 100 is all of the work
- **more**: a native button with a name: larger
- **whole**: optional: a native button: all of the work
- **wide**: optional: a native button: as wide as the place, for a page that one reads
- **moves**: a group with a name, round left, up, down and right. It is always there, so nothing under the place moves
- **left**: see moves: a native button with a name
- **up**: see moves: a native button with a name
- **down**: see moves: a native button with a name
- **right**: see moves: a native button with a name

#### Takes

- **`--stage-glide`**: how a step of a button or a key goes there, as a transition of translate and scale: of the theme. With none the time and the curve that the theme has for all, and nothing that fades or bounces
- **`--stage-high`**: how high the place is. With none 70 % of the window, so that some of the page can always be seen and touched beside it
- **`--stage-room`, `--stage-line`**: the room between the edge and the place, and how thick the two lines in it are: of the theme

#### Layout

`stage.css`: the place, with the same room on its four sides, and the buttons under it. All of the work is laid into the middle, larger or smaller than it is. Until the library has measured it, and with no script, it lies in a box that scrolls

#### The rule

one finger never takes the scroll of the page without a way out: at the edge of the work the next stroke is the page's, the button for all of it gives the page every stroke, and the place leaves some of the window free. All that a hand does has a key and a single press too: nearer and further, the four ways, all of it, and its width. A step of a finger changes two elements, however many words the work has

### States

- **rest**: as it is
- **hover**: a button: `:hover`
- **focus**: `view:focus-visible`, a button: `:focus-visible`
- **pressed**: a button: `:active`
- **held**: `data-held` on the view: a finger or the mouse has the work
- **near**: `data-moves` on the view: a piece is seen. On seen `data-across` when there is more to the side, `data-down` when there is more above or below
- **at an end**: `aria-disabled="true"` on a button that can do nothing now
- **nearing**: `data-nears` on the one thing in the work: a hand comes nearer just now, and the work is painted sharp when it rests
- **glides**: `data-glides` on the work and on the one thing in it: this step is of a button, a key or two taps, and not of a hand that is still there
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {zoom, x, y, scale}, at the component, when it has come to rest at another size or place, also after the room for it has changed. Not on the way, and not after `place()`. It stops nothing

#### Calls

- **`placeOf(el)`**: where one is: zoom, 1 is all of it; x and y, 0 to 1, the point of the work in the middle of the place; scale, how large the work is against its own size
- **place(el, {zoom, x, y})**: puts it there, and sends nothing. With no second argument all of the work is in view: for the next page
- **over(el, one, {edge, lays, takes})**: for a component that lies over the work, as `handles`: one, its element in the view; `edge()`, px that stay free round the work; lays(work, view), it has another size or place; `takes(e)`, is this press for it: { `to(e)`, `end(e)`, `back()` } or null
- **`sync(el)`**: of `core.js`, after the app has changed the work and not its size. A new size is seen by itself

```js
import { placeOf, place, over } from './lib/stage.js';
import { sync } from './lib/core.js';
```

### Rules

#### The library never

- draws the work, or turns the page
- moves by itself
- lets the work go further than its own edge
- takes the scroll of the page while all of the work is in view

#### The library writes

- translate on the work and scale on the one thing in it, in their style
- `data-glides` on the work and on the one thing in it, and `data-nears` on that one
- `data-laid`, `data-moves` and `data-held` on the view; `role="group"` and `tabindex="0"` there, when they are not in the markup
- `data-across`, `data-down` and the four `--seen-`... on seen
- the text of size, and `aria-disabled` on the buttons

#### When your app draws the state (data-controlled)

nothing changes: where one looks is no state of the app. `place()` and `placeOf()` are for an app that keeps it

#### A theme draws

- a ground on which the edge of a white page is seen, and of a black one
- which piece one sees, with 3:1
- a focus mark round the place with 3:1, whatever lies in it
- a button that can do nothing now, in more than colour
- a hit area of 44 by 44 px or more; 24 or more when dense
- text at 4.5:1
- no motion with prefers-reduced-motion

### Status

- **State**: (In progress)
- **Since**: [`0d19a11a`](https://github.com/apcanario/toolkit/commit/0d19a11a), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.1.0 (2026-12-25)

**Where it comes from**

docs/plans/ar-23/README.md, the line "Stage", and WCAG 2.2, 2.5.1 and 2.5.7: a way with one press for each thing that is dragged. No app has it yet. It comes nearer with `zoom.js`, as large-picture and compare do

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
