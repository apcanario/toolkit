[Reading and media](../components.md#reading-and-media)

# Handles

(In progress)

A box on a stage that a person places, sizes and turns, by hand or by number: a picture, a text, or the frame of a crop.

It works, but not each theme draws it yet.

## The component

### A note on a poster

**Good.** It has a name, five numbers with words, and a sentence for a screen reader.

handles.place.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/stage.css">
<link rel="stylesheet" href="./lib/number-field.css">
<link rel="stylesheet" href="./lib/handles.css">
<style>body { margin: 16px; font: 16px/1.35 system-ui, sans-serif; } [data-part="handles"] { gap: 16px 24px; max-width: 960px; } [data-part="stage"] { gap: 8px 0; } [data-el="seen"] { border: 1px solid #161616; background: #fff; } [data-el="seen"]::before, [data-el="seen"]::after { background: #d9480f; } [data-el="view"] { background: #e4e4e4; } [data-el="view"]:focus-visible, button:focus-visible { outline: 2px solid #161616; outline-offset: 0; } button { min-width: 44px; min-height: 44px; padding: 0 10px; border: 1px solid #161616; background: #fff; color: #161616; font: inherit; } button[aria-disabled="true"] { border-color: #767676; color: #767676; } button[data-sign]::before { content: attr(data-char); } [data-el="foot"] { gap: 8px; } [data-el="foot"] > * { gap: 4px; } [data-el="numbers"] { gap: 12px; } [data-part="field"] { display: grid; gap: 4px; } [data-part="number-field"] { border: 1px solid #161616; } [data-part="number-field"] input { box-sizing: border-box; min-height: 44px; padding: 0 10px; border: 0; background: #fff; color: #161616; font: inherit; } [data-part="number-field"] input:focus-visible { outline: 2px solid #161616; outline-offset: 2px; } [data-part="number-field"] button { padding: 0; border: 0; border-left: 1px solid #a0a0a0; } [data-part="number-field"] button::before { content: attr(data-char); }
[data-el="box"]::after { content: ""; position: absolute; inset: -2px; border: 2px solid #161616; outline: 1px solid #fff; pointer-events: none; } [data-el="box"]:focus-visible { outline: none; } [data-el="box"]:focus-visible::after { outline: 4px solid #d9480f; } [data-el="grips"] > *::before { content: ""; box-sizing: border-box; width: 12px; height: 12px; border: 2px solid #161616; outline: 1px solid #fff; background: #fff; } [data-el="turn"]::before { border-radius: 50%; background: #161616 !important; }</style>

<main>
<div data-part="handles" data-el="handles">
<div data-part="stage" data-el="stage">
<div data-el="seen" aria-hidden="true"></div><div data-el="view" role="group" tabindex="0" aria-label="The poster of the open house"><div data-el="work"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='840' viewBox='0 0 600 840'%3E%3Cpath fill='%23f4f1ea' d='M0 0h600v840H0z'/%3E%3Cpath fill='%23d9480f' d='M40 40h520v300H40z'/%3E%3Cpath fill='%231b1b1b' d='M160 120h280v220H160zM140 100h320v20H140z'/%3E%3Cpath fill='%23f4f1ea' d='M190 150h40v50h-40zM280 150h40v50h-40zM370 150h40v50h-40zM190 230h40v50h-40zM370 230h40v50h-40zM275 250h50v90h-50z'/%3E%3Cg fill='%231b1b1b' font-family='sans-serif'%3E%3Ctext x='40' y='430' font-size='72' font-weight='700'%3EOpen house%3C/text%3E%3Ctext x='40' y='480' font-size='30'%3ESaturday 16 May, ten to six%3C/text%3E%3Cpath d='M40 520h520v2H40z'/%3E%3Cg font-size='16'%3E%3Ctext x='40' y='556'%3E10:00  The shop opens, with bread from the first oven%3C/text%3E%3Ctext x='40' y='584'%3E11:30  Up the stairs: four rooms, and who lived in them%3C/text%3E%3Ctext x='40' y='612'%3E13:00  Soup in the yard%3C/text%3E%3Ctext x='40' y='640'%3E15:00  How the roof was mended, with the beams to touch%3C/text%3E%3Ctext x='40' y='668'%3E17:00  Music on the first floor%3C/text%3E%3C/g%3E%3Cpath d='M40 700h520v2H40z'/%3E%3Ctext x='40' y='730' font-size='11'%3EThe house at the corner of Mill Street. The door to the yard has no step. No ticket is needed.%3C/text%3E%3Ctext x='40' y='750' font-size='8'%3EDrawn from the plans of 1904 and the photographs of 2019. Printed on paper that was a newspaper before.%3C/text%3E%3C/g%3E%3Cpath fill='%23d9480f' d='M40 780h520v20H40z'/%3E%3C/svg%3E" alt="Poster: Open house, Saturday 16 May, ten to six, with five things to see from ten to five" width="600" height="840"></div><div data-el="box" role="group" tabindex="0" aria-label="The note on the ticket" data-x="340" data-y="190" data-wide="220" data-high="110" data-turn="350"><img data-el="thing" alt="" width="220" height="110" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='110' viewBox='0 0 220 110' preserveAspectRatio='none'%3E%3Cpath fill='%231b1b1b' d='M0 0h220v110H0z'/%3E%3Cpath fill='none' stroke='%23f4f1ea' stroke-width='3' d='M8 8h204v94H8z'/%3E%3Cg fill='%23f4f1ea' font-family='sans-serif' text-anchor='middle'%3E%3Ctext x='110' y='58' font-size='38' font-weight='700'%3EFree%3C/text%3E%3Ctext x='110' y='84' font-size='18'%3Eno ticket%3C/text%3E%3C/g%3E%3C/svg%3E"><div data-el="grips" aria-hidden="true"><span data-el="grip" data-way="top left"></span><span data-el="grip" data-way="top"></span><span data-el="grip" data-way="top right"></span><span data-el="grip" data-way="right"></span><span data-el="grip" data-way="bottom right"></span><span data-el="grip" data-way="bottom"></span><span data-el="grip" data-way="bottom left"></span><span data-el="grip" data-way="left"></span><span data-el="turn"></span></div></div></div>
<div data-el="foot"><div><button type="button" data-part="button" data-el="less" data-sign="minus" data-char="−" aria-label="Smaller"></button><output data-el="size" data-text="{n} %">100 %</output><button type="button" data-part="button" data-el="more" data-sign="plus" data-char="+" aria-label="Larger"></button></div><div><button type="button" data-part="button" data-el="whole">Whole</button><button type="button" data-part="button" data-el="wide">Width</button></div><div data-el="moves" role="group" aria-label="Move the work"><button type="button" data-part="button" data-el="left" data-sign="left" data-char="←" aria-label="To the left"></button><button type="button" data-part="button" data-el="up" data-sign="up" data-char="↑" aria-label="Up"></button><button type="button" data-part="button" data-el="down" data-sign="down" data-char="↓" aria-label="Down"></button><button type="button" data-part="button" data-el="right" data-sign="right" data-char="→" aria-label="To the right"></button></div></div>
</div>
<div data-el="numbers" role="group" aria-label="Place and size in px">
<div data-part="field" data-el="field"><label data-el="label" for="box-x">From the left</label><div data-part="number-field" data-el="number-field"><input data-el="input" data-number="x" id="box-x" type="number" inputmode="decimal" step="any" data-by="10" value="340" autocomplete="off"><button type="button" data-el="less" tabindex="-1" aria-label="From the left: less" data-char="−"></button><button type="button" data-el="more" tabindex="-1" aria-label="From the left: more" data-char="+"></button></div></div>
<div data-part="field" data-el="field"><label data-el="label" for="box-y">From the top</label><div data-part="number-field" data-el="number-field"><input data-el="input" data-number="y" id="box-y" type="number" inputmode="decimal" step="any" data-by="10" value="190" autocomplete="off"><button type="button" data-el="less" tabindex="-1" aria-label="From the top: less" data-char="−"></button><button type="button" data-el="more" tabindex="-1" aria-label="From the top: more" data-char="+"></button></div></div>
<div data-part="field" data-el="field"><label data-el="label" for="box-wide">Width</label><div data-part="number-field" data-el="number-field"><input data-el="input" data-number="wide" id="box-wide" type="number" inputmode="decimal" step="any" data-by="10" value="220" autocomplete="off"><button type="button" data-el="less" tabindex="-1" aria-label="Width: less" data-char="−"></button><button type="button" data-el="more" tabindex="-1" aria-label="Width: more" data-char="+"></button></div></div>
<div data-part="field" data-el="field"><label data-el="label" for="box-high">Height</label><div data-part="number-field" data-el="number-field"><input data-el="input" data-number="high" id="box-high" type="number" inputmode="decimal" step="any" data-by="10" value="110" autocomplete="off"><button type="button" data-el="less" tabindex="-1" aria-label="Height: less" data-char="−"></button><button type="button" data-el="more" tabindex="-1" aria-label="Height: more" data-char="+"></button></div></div>
<div data-part="field" data-el="field"><label data-el="label" for="box-turn">Turn in degrees</label><div data-part="number-field" data-el="number-field"><input data-el="input" data-number="turn" id="box-turn" type="number" inputmode="decimal" step="any" data-by="5" value="350" autocomplete="off"><button type="button" data-el="less" tabindex="-1" aria-label="Turn in degrees: less" data-char="−"></button><button type="button" data-el="more" tabindex="-1" aria-label="Turn in degrees: more" data-char="+"></button></div></div>
</div>
<p data-el="told" data-text="{name}: {x} from the left, {y} from the top, {wide} by {high}, turned {turn} degrees"></p>
</div>
</main>

<script type="module">
import './lib/stage.js';
import './lib/number-field.js';
import './lib/handles.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Handles from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Stage and Number field come too: the examples have them. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py handles stage number-field --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`entry.js`](../try/lib/entry.js)
- [`handles.js`](../try/lib/handles.js)
- [`number-field.js`](../try/lib/number-field.js)
- [`stage.js`](../try/lib/stage.js)
- [`zoom.js`](../try/lib/zoom.js)
- [`lib.css`](../try/lib/lib.css)
- [`handles.css`](../try/lib/handles.css)
- [`number-field.css`](../try/lib/number-field.css)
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

- A person puts something on a page or a picture: a logo, a stamp, a line of text (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-23/README.md), the line "Box with handles": a thing on the stage that one places, moves, sizes and turns)
- A person chooses what stays of a picture (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-23/README.md), the line "Box with handles": a crop frame is the same component in another use)

### Not when

- Nothing on the work is moved, one only looks at it
  
  **Then: [Stage](../parts/stage.md)**. It comes nearer and moves the work, and has no box to press by mistake.
- The thing has a few good places, as the four corners
  
  **Then: [Choice](../parts/choice.md)**. One press on a name is quicker than a drag, and each result is a good one.
- Rows go into another order
  
  **Then: [Move by hand](../parts/move-by-hand.md)**. A row has a number in the list, and no place in px.
- A period of time gets longer or goes to other days
  
  **Then: [Plan](../parts/plan.md)**. It has one way to go, along the days.

**Other components send you here when**

- Something on the work is to be placed, sized or turned (Rather than [Stage](stage.md): it is this stage with a box on it, and with the numbers of its place)

## How to use it

### Your app gives

- The work, with a width and a height of its own in px. The numbers of the box are in these
- A name for each box, that says what it is: "The logo", and not "Box 1"
- The names of the numbers in words, with the px or the degrees said one time
- The sum from px of the work to what it saves: points of a page, or px of the file
- With more than one box: a name for the group of numbers, or a line over it, that says whose they are when another one is on
- An undo, if one is needed: each change says where the box was before
- For a crop: the cut itself, on a canvas or on the server

Each example runs as you copy it: alone in an empty page, with `lib/` beside it and no theme.

### A crop frame

**Good.** The same markup with `data-kind="crop"`: no thing in the box and no turn. What goes away lies under a veil.

handles.crop.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/stage.css">
<link rel="stylesheet" href="./lib/number-field.css">
<link rel="stylesheet" href="./lib/handles.css">
<style>body { margin: 16px; font: 16px/1.35 system-ui, sans-serif; } [data-part="handles"] { gap: 16px 24px; max-width: 960px; } [data-part="stage"] { gap: 8px 0; } [data-el="seen"] { border: 1px solid #161616; background: #fff; } [data-el="seen"]::before, [data-el="seen"]::after { background: #d9480f; } [data-el="view"] { background: #e4e4e4; } [data-el="view"]:focus-visible, button:focus-visible { outline: 2px solid #161616; outline-offset: 0; } button { min-width: 44px; min-height: 44px; padding: 0 10px; border: 1px solid #161616; background: #fff; color: #161616; font: inherit; } button[aria-disabled="true"] { border-color: #767676; color: #767676; } button[data-sign]::before { content: attr(data-char); } [data-el="foot"] { gap: 8px; } [data-el="foot"] > * { gap: 4px; } [data-el="numbers"] { gap: 12px; } [data-part="field"] { display: grid; gap: 4px; } [data-part="number-field"] { border: 1px solid #161616; } [data-part="number-field"] input { box-sizing: border-box; min-height: 44px; padding: 0 10px; border: 0; background: #fff; color: #161616; font: inherit; } [data-part="number-field"] input:focus-visible { outline: 2px solid #161616; outline-offset: 2px; } [data-part="number-field"] button { padding: 0; border: 0; border-left: 1px solid #a0a0a0; } [data-part="number-field"] button::before { content: attr(data-char); }
[data-el="box"]::after { content: ""; position: absolute; inset: -2px; border: 2px solid #161616; outline: 1px solid #fff; pointer-events: none; } [data-el="box"]:focus-visible { outline: none; } [data-el="box"]:focus-visible::after { outline: 4px solid #d9480f; } [data-el="grips"] > *::before { content: ""; box-sizing: border-box; width: 12px; height: 12px; border: 2px solid #161616; outline: 1px solid #fff; background: #fff; } [data-el="turn"]::before { border-radius: 50%; background: #161616 !important; } [data-kind="crop"]::before { content: ""; position: absolute; inset: 0; outline: 4000px solid rgb(255 255 255 / .65); pointer-events: none; }</style>

<main>
<div data-part="handles" data-el="handles">
<div data-part="stage" data-el="stage">
<div data-el="seen" aria-hidden="true"></div><div data-el="view" role="group" tabindex="0" aria-label="The front of the house in 2026"><div data-el="work"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='240' viewBox='0 0 80 60'%3E%3Cpath fill='%23d5d3cd' d='M0 0h80v60h-80z'/%3E%3Cpath fill='%238f8b83' d='M0 54h80v6h-80z'/%3E%3Cpath fill='%23f1efe9' d='M14 10h52v44h-52z'/%3E%3Cpath fill='%231b1b1b' d='M12 7h56v3h-56z'/%3E%3Cpath fill='%232f4a5c' d='M20 15h6v9h-6zM37 15h6v9h-6zM54 15h6v9h-6zM20 29h6v9h-6zM37 29h6v9h-6zM54 29h6v9h-6z'/%3E%3Cpath fill='%23d9480f' d='M17 40h46v3h-46z'/%3E%3Cpath fill='%231b1b1b' d='M20 43h10v11h-10z'/%3E%3Cpath fill='%232f4a5c' d='M34 43h26v9h-26z'/%3E%3C/svg%3E" alt="The same front in 2026: white, with nine openings and an orange roof over the shop" width="800" height="600"></div><div data-el="box" role="group" tabindex="0" aria-label="What stays of the picture" data-kind="crop" data-x="140" data-y="90" data-wide="480" data-high="360"><div data-el="grips" aria-hidden="true"><span data-el="grip" data-way="top left"></span><span data-el="grip" data-way="top"></span><span data-el="grip" data-way="top right"></span><span data-el="grip" data-way="right"></span><span data-el="grip" data-way="bottom right"></span><span data-el="grip" data-way="bottom"></span><span data-el="grip" data-way="bottom left"></span><span data-el="grip" data-way="left"></span></div></div></div>
<div data-el="foot"><div><button type="button" data-part="button" data-el="less" data-sign="minus" data-char="−" aria-label="Smaller"></button><output data-el="size" data-text="{n} %">100 %</output><button type="button" data-part="button" data-el="more" data-sign="plus" data-char="+" aria-label="Larger"></button></div><div><button type="button" data-part="button" data-el="whole">Whole</button><button type="button" data-part="button" data-el="wide">Width</button></div><div data-el="moves" role="group" aria-label="Move the work"><button type="button" data-part="button" data-el="left" data-sign="left" data-char="←" aria-label="To the left"></button><button type="button" data-part="button" data-el="up" data-sign="up" data-char="↑" aria-label="Up"></button><button type="button" data-part="button" data-el="down" data-sign="down" data-char="↓" aria-label="Down"></button><button type="button" data-part="button" data-el="right" data-sign="right" data-char="→" aria-label="To the right"></button></div></div>
</div>
<div data-el="numbers" role="group" aria-label="Place and size in px">
<div data-part="field" data-el="field"><label data-el="label" for="box-x">From the left</label><div data-part="number-field" data-el="number-field"><input data-el="input" data-number="x" id="box-x" type="number" inputmode="decimal" step="any" data-by="10" value="140" autocomplete="off"><button type="button" data-el="less" tabindex="-1" aria-label="From the left: less" data-char="−"></button><button type="button" data-el="more" tabindex="-1" aria-label="From the left: more" data-char="+"></button></div></div>
<div data-part="field" data-el="field"><label data-el="label" for="box-y">From the top</label><div data-part="number-field" data-el="number-field"><input data-el="input" data-number="y" id="box-y" type="number" inputmode="decimal" step="any" data-by="10" value="90" autocomplete="off"><button type="button" data-el="less" tabindex="-1" aria-label="From the top: less" data-char="−"></button><button type="button" data-el="more" tabindex="-1" aria-label="From the top: more" data-char="+"></button></div></div>
<div data-part="field" data-el="field"><label data-el="label" for="box-wide">Width</label><div data-part="number-field" data-el="number-field"><input data-el="input" data-number="wide" id="box-wide" type="number" inputmode="decimal" step="any" data-by="10" value="480" autocomplete="off"><button type="button" data-el="less" tabindex="-1" aria-label="Width: less" data-char="−"></button><button type="button" data-el="more" tabindex="-1" aria-label="Width: more" data-char="+"></button></div></div>
<div data-part="field" data-el="field"><label data-el="label" for="box-high">Height</label><div data-part="number-field" data-el="number-field"><input data-el="input" data-number="high" id="box-high" type="number" inputmode="decimal" step="any" data-by="10" value="360" autocomplete="off"><button type="button" data-el="less" tabindex="-1" aria-label="Height: less" data-char="−"></button><button type="button" data-el="more" tabindex="-1" aria-label="Height: more" data-char="+"></button></div></div>
</div>
<p data-el="told" data-text="{name}: {x} from the left, {y} from the top, {wide} by {high}"></p>
</div>
</main>

<script type="module">
import './lib/stage.js';
import './lib/number-field.js';
import './lib/handles.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

**The markup alone, with no script**

handles.html:

```html
<div data-part="handles" data-el="handles">
<div data-part="stage" data-el="stage">
<div data-el="seen" aria-hidden="true"></div><div data-el="view" role="group" tabindex="0" aria-label="The poster of the open house"><div data-el="work"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='840' viewBox='0 0 600 840'%3E%3Cpath fill='%23f4f1ea' d='M0 0h600v840H0z'/%3E%3Cpath fill='%23d9480f' d='M40 40h520v300H40z'/%3E%3Cpath fill='%231b1b1b' d='M160 120h280v220H160zM140 100h320v20H140z'/%3E%3Cpath fill='%23f4f1ea' d='M190 150h40v50h-40zM280 150h40v50h-40zM370 150h40v50h-40zM190 230h40v50h-40zM370 230h40v50h-40zM275 250h50v90h-50z'/%3E%3Cg fill='%231b1b1b' font-family='sans-serif'%3E%3Ctext x='40' y='430' font-size='72' font-weight='700'%3EOpen house%3C/text%3E%3Ctext x='40' y='480' font-size='30'%3ESaturday 16 May, ten to six%3C/text%3E%3Cpath d='M40 520h520v2H40z'/%3E%3Cg font-size='16'%3E%3Ctext x='40' y='556'%3E10:00  The shop opens, with bread from the first oven%3C/text%3E%3Ctext x='40' y='584'%3E11:30  Up the stairs: four rooms, and who lived in them%3C/text%3E%3Ctext x='40' y='612'%3E13:00  Soup in the yard%3C/text%3E%3Ctext x='40' y='640'%3E15:00  How the roof was mended, with the beams to touch%3C/text%3E%3Ctext x='40' y='668'%3E17:00  Music on the first floor%3C/text%3E%3C/g%3E%3Cpath d='M40 700h520v2H40z'/%3E%3Ctext x='40' y='730' font-size='11'%3EThe house at the corner of Mill Street. The door to the yard has no step. No ticket is needed.%3C/text%3E%3Ctext x='40' y='750' font-size='8'%3EDrawn from the plans of 1904 and the photographs of 2019. Printed on paper that was a newspaper before.%3C/text%3E%3C/g%3E%3Cpath fill='%23d9480f' d='M40 780h520v20H40z'/%3E%3C/svg%3E" alt="Poster: Open house, Saturday 16 May, ten to six, with five things to see from ten to five" width="600" height="840"></div><div data-el="box" role="group" tabindex="0" aria-label="The note on the ticket" data-x="340" data-y="190" data-wide="220" data-high="110" data-turn="350"><img data-el="thing" alt="" width="220" height="110" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='110' viewBox='0 0 220 110' preserveAspectRatio='none'%3E%3Cpath fill='%231b1b1b' d='M0 0h220v110H0z'/%3E%3Cpath fill='none' stroke='%23f4f1ea' stroke-width='3' d='M8 8h204v94H8z'/%3E%3Cg fill='%23f4f1ea' font-family='sans-serif' text-anchor='middle'%3E%3Ctext x='110' y='58' font-size='38' font-weight='700'%3EFree%3C/text%3E%3Ctext x='110' y='84' font-size='18'%3Eno ticket%3C/text%3E%3C/g%3E%3C/svg%3E"><div data-el="grips" aria-hidden="true"><span data-el="grip" data-way="top left"></span><span data-el="grip" data-way="top"></span><span data-el="grip" data-way="top right"></span><span data-el="grip" data-way="right"></span><span data-el="grip" data-way="bottom right"></span><span data-el="grip" data-way="bottom"></span><span data-el="grip" data-way="bottom left"></span><span data-el="grip" data-way="left"></span><span data-el="turn"></span></div></div></div>
<div data-el="foot"><div><button type="button" data-part="button" data-el="less" data-sign="minus" aria-label="Smaller"></button><output data-el="size" data-text="{n} %">100 %</output><button type="button" data-part="button" data-el="more" data-sign="plus" aria-label="Larger"></button></div><div><button type="button" data-part="button" data-el="whole">Whole</button><button type="button" data-part="button" data-el="wide">Width</button></div><div data-el="moves" role="group" aria-label="Move the work"><button type="button" data-part="button" data-el="left" data-sign="left" aria-label="To the left"></button><button type="button" data-part="button" data-el="up" data-sign="up" aria-label="Up"></button><button type="button" data-part="button" data-el="down" data-sign="down" aria-label="Down"></button><button type="button" data-part="button" data-el="right" data-sign="right" aria-label="To the right"></button></div></div>
</div>
<div data-el="numbers" role="group" aria-label="Place and size in px">
<div data-part="field" data-el="field"><label data-el="label" for="box-x">From the left</label><div data-part="number-field" data-el="number-field"><input data-el="input" data-number="x" id="box-x" type="number" inputmode="decimal" step="any" data-by="10" value="340" autocomplete="off"><button type="button" data-el="less" tabindex="-1" aria-label="From the left: less"></button><button type="button" data-el="more" tabindex="-1" aria-label="From the left: more"></button></div></div>
<div data-part="field" data-el="field"><label data-el="label" for="box-y">From the top</label><div data-part="number-field" data-el="number-field"><input data-el="input" data-number="y" id="box-y" type="number" inputmode="decimal" step="any" data-by="10" value="190" autocomplete="off"><button type="button" data-el="less" tabindex="-1" aria-label="From the top: less"></button><button type="button" data-el="more" tabindex="-1" aria-label="From the top: more"></button></div></div>
<div data-part="field" data-el="field"><label data-el="label" for="box-wide">Width</label><div data-part="number-field" data-el="number-field"><input data-el="input" data-number="wide" id="box-wide" type="number" inputmode="decimal" step="any" data-by="10" value="220" autocomplete="off"><button type="button" data-el="less" tabindex="-1" aria-label="Width: less"></button><button type="button" data-el="more" tabindex="-1" aria-label="Width: more"></button></div></div>
<div data-part="field" data-el="field"><label data-el="label" for="box-high">Height</label><div data-part="number-field" data-el="number-field"><input data-el="input" data-number="high" id="box-high" type="number" inputmode="decimal" step="any" data-by="10" value="110" autocomplete="off"><button type="button" data-el="less" tabindex="-1" aria-label="Height: less"></button><button type="button" data-el="more" tabindex="-1" aria-label="Height: more"></button></div></div>
<div data-part="field" data-el="field"><label data-el="label" for="box-turn">Turn in degrees</label><div data-part="number-field" data-el="number-field"><input data-el="input" data-number="turn" id="box-turn" type="number" inputmode="decimal" step="any" data-by="5" value="350" autocomplete="off"><button type="button" data-el="less" tabindex="-1" aria-label="Turn in degrees: less"></button><button type="button" data-el="more" tabindex="-1" aria-label="Turn in degrees: more"></button></div></div>
</div>
<p data-el="told" data-text="{name}: {x} from the left, {y} from the top, {wide} by {high}, turned {turn} degrees"></p>
</div>
```

## Get the most out of it

### Words

- "From the left" and "From the top", and not "X" and "Y"
- "Turn in degrees": the unit stands in the name, once
- No sentence on how to drag: the handles say it, and the numbers are there for all others

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- Where two boxes lie on each other a hand gets the upper one; the lower one is reached by key
- A box that may go over the edge of the work can have handles that no hand reaches: there one takes the numbers
- One box at a time: no group, no lines to which a box jumps
- A text in a box is shown and not written there
- A turned box shows its handles turned too, and near an edge of the place one side can be out of view until the work is moved
- No person has tested it with a screen reader, and no hand on a real phone

### Numbers with letters for names

**Not so.** Who does not draw all day does not know what W and A are, and a screen reader says a letter.

handles.bad-letters.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/stage.css">
<link rel="stylesheet" href="./lib/number-field.css">
<link rel="stylesheet" href="./lib/handles.css">
<style>body { margin: 16px; font: 16px/1.35 system-ui, sans-serif; } [data-part="handles"] { gap: 16px 24px; max-width: 960px; } [data-part="stage"] { gap: 8px 0; } [data-el="seen"] { border: 1px solid #161616; background: #fff; } [data-el="seen"]::before, [data-el="seen"]::after { background: #d9480f; } [data-el="view"] { background: #e4e4e4; } [data-el="view"]:focus-visible, button:focus-visible { outline: 2px solid #161616; outline-offset: 0; } button { min-width: 44px; min-height: 44px; padding: 0 10px; border: 1px solid #161616; background: #fff; color: #161616; font: inherit; } button[aria-disabled="true"] { border-color: #767676; color: #767676; } button[data-sign]::before { content: attr(data-char); } [data-el="foot"] { gap: 8px; } [data-el="foot"] > * { gap: 4px; } [data-el="numbers"] { gap: 12px; } [data-part="field"] { display: grid; gap: 4px; } [data-part="number-field"] { border: 1px solid #161616; } [data-part="number-field"] input { box-sizing: border-box; min-height: 44px; padding: 0 10px; border: 0; background: #fff; color: #161616; font: inherit; } [data-part="number-field"] input:focus-visible { outline: 2px solid #161616; outline-offset: 2px; } [data-part="number-field"] button { padding: 0; border: 0; border-left: 1px solid #a0a0a0; } [data-part="number-field"] button::before { content: attr(data-char); }
[data-el="box"]::after { content: ""; position: absolute; inset: -2px; border: 2px solid #161616; outline: 1px solid #fff; pointer-events: none; } [data-el="box"]:focus-visible { outline: none; } [data-el="box"]:focus-visible::after { outline: 4px solid #d9480f; } [data-el="grips"] > *::before { content: ""; box-sizing: border-box; width: 12px; height: 12px; border: 2px solid #161616; outline: 1px solid #fff; background: #fff; } [data-el="turn"]::before { border-radius: 50%; background: #161616 !important; }</style>

<main>
<div data-part="handles" data-el="handles">
<div data-part="stage" data-el="stage">
<div data-el="seen" aria-hidden="true"></div><div data-el="view" role="group" tabindex="0" aria-label="The poster of the open house"><div data-el="work"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='840' viewBox='0 0 600 840'%3E%3Cpath fill='%23f4f1ea' d='M0 0h600v840H0z'/%3E%3Cpath fill='%23d9480f' d='M40 40h520v300H40z'/%3E%3Cpath fill='%231b1b1b' d='M160 120h280v220H160zM140 100h320v20H140z'/%3E%3Cpath fill='%23f4f1ea' d='M190 150h40v50h-40zM280 150h40v50h-40zM370 150h40v50h-40zM190 230h40v50h-40zM370 230h40v50h-40zM275 250h50v90h-50z'/%3E%3Cg fill='%231b1b1b' font-family='sans-serif'%3E%3Ctext x='40' y='430' font-size='72' font-weight='700'%3EOpen house%3C/text%3E%3Ctext x='40' y='480' font-size='30'%3ESaturday 16 May, ten to six%3C/text%3E%3Cpath d='M40 520h520v2H40z'/%3E%3Cg font-size='16'%3E%3Ctext x='40' y='556'%3E10:00  The shop opens, with bread from the first oven%3C/text%3E%3Ctext x='40' y='584'%3E11:30  Up the stairs: four rooms, and who lived in them%3C/text%3E%3Ctext x='40' y='612'%3E13:00  Soup in the yard%3C/text%3E%3Ctext x='40' y='640'%3E15:00  How the roof was mended, with the beams to touch%3C/text%3E%3Ctext x='40' y='668'%3E17:00  Music on the first floor%3C/text%3E%3C/g%3E%3Cpath d='M40 700h520v2H40z'/%3E%3Ctext x='40' y='730' font-size='11'%3EThe house at the corner of Mill Street. The door to the yard has no step. No ticket is needed.%3C/text%3E%3Ctext x='40' y='750' font-size='8'%3EDrawn from the plans of 1904 and the photographs of 2019. Printed on paper that was a newspaper before.%3C/text%3E%3C/g%3E%3Cpath fill='%23d9480f' d='M40 780h520v20H40z'/%3E%3C/svg%3E" alt="Poster: Open house, Saturday 16 May, ten to six, with five things to see from ten to five" width="600" height="840"></div><div data-el="box" role="group" tabindex="0" aria-label="Box 1" data-x="340" data-y="190" data-wide="220" data-high="110" data-turn="350"><img data-el="thing" alt="" width="220" height="110" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='110' viewBox='0 0 220 110' preserveAspectRatio='none'%3E%3Cpath fill='%231b1b1b' d='M0 0h220v110H0z'/%3E%3Cpath fill='none' stroke='%23f4f1ea' stroke-width='3' d='M8 8h204v94H8z'/%3E%3Cg fill='%23f4f1ea' font-family='sans-serif' text-anchor='middle'%3E%3Ctext x='110' y='58' font-size='38' font-weight='700'%3EFree%3C/text%3E%3Ctext x='110' y='84' font-size='18'%3Eno ticket%3C/text%3E%3C/g%3E%3C/svg%3E"><div data-el="grips" aria-hidden="true"><span data-el="grip" data-way="top left"></span><span data-el="grip" data-way="top"></span><span data-el="grip" data-way="top right"></span><span data-el="grip" data-way="right"></span><span data-el="grip" data-way="bottom right"></span><span data-el="grip" data-way="bottom"></span><span data-el="grip" data-way="bottom left"></span><span data-el="grip" data-way="left"></span><span data-el="turn"></span></div></div></div>
<div data-el="foot"><div><button type="button" data-part="button" data-el="less" data-sign="minus" data-char="−" aria-label="Smaller"></button><output data-el="size" data-text="{n} %">100 %</output><button type="button" data-part="button" data-el="more" data-sign="plus" data-char="+" aria-label="Larger"></button></div><div><button type="button" data-part="button" data-el="whole">Whole</button><button type="button" data-part="button" data-el="wide">Width</button></div><div data-el="moves" role="group" aria-label="Move the work"><button type="button" data-part="button" data-el="left" data-sign="left" data-char="←" aria-label="To the left"></button><button type="button" data-part="button" data-el="up" data-sign="up" data-char="↑" aria-label="Up"></button><button type="button" data-part="button" data-el="down" data-sign="down" data-char="↓" aria-label="Down"></button><button type="button" data-part="button" data-el="right" data-sign="right" data-char="→" aria-label="To the right"></button></div></div>
</div>
<div data-el="numbers" role="group" aria-label="Place and size in px">
<div data-part="field" data-el="field"><label data-el="label" for="box-x">X</label><div data-part="number-field" data-el="number-field"><input data-el="input" data-number="x" id="box-x" type="number" inputmode="decimal" step="any" data-by="10" value="340" autocomplete="off"><button type="button" data-el="less" tabindex="-1" aria-label="X: less" data-char="−"></button><button type="button" data-el="more" tabindex="-1" aria-label="X: more" data-char="+"></button></div></div>
<div data-part="field" data-el="field"><label data-el="label" for="box-y">Y</label><div data-part="number-field" data-el="number-field"><input data-el="input" data-number="y" id="box-y" type="number" inputmode="decimal" step="any" data-by="10" value="190" autocomplete="off"><button type="button" data-el="less" tabindex="-1" aria-label="Y: less" data-char="−"></button><button type="button" data-el="more" tabindex="-1" aria-label="Y: more" data-char="+"></button></div></div>
<div data-part="field" data-el="field"><label data-el="label" for="box-wide">W</label><div data-part="number-field" data-el="number-field"><input data-el="input" data-number="wide" id="box-wide" type="number" inputmode="decimal" step="any" data-by="10" value="220" autocomplete="off"><button type="button" data-el="less" tabindex="-1" aria-label="W: less" data-char="−"></button><button type="button" data-el="more" tabindex="-1" aria-label="W: more" data-char="+"></button></div></div>
<div data-part="field" data-el="field"><label data-el="label" for="box-high">H</label><div data-part="number-field" data-el="number-field"><input data-el="input" data-number="high" id="box-high" type="number" inputmode="decimal" step="any" data-by="10" value="110" autocomplete="off"><button type="button" data-el="less" tabindex="-1" aria-label="H: less" data-char="−"></button><button type="button" data-el="more" tabindex="-1" aria-label="H: more" data-char="+"></button></div></div>
<div data-part="field" data-el="field"><label data-el="label" for="box-turn">A</label><div data-part="number-field" data-el="number-field"><input data-el="input" data-number="turn" id="box-turn" type="number" inputmode="decimal" step="any" data-by="5" value="350" autocomplete="off"><button type="button" data-el="less" tabindex="-1" aria-label="A: less" data-char="−"></button><button type="button" data-el="more" tabindex="-1" aria-label="A: more" data-char="+"></button></div></div>
</div>
<p data-el="told" data-text="{name}: {x} from the left, {y} from the top, {wide} by {high}, turned {turn} degrees"></p>
</div>
</main>

<script type="module">
import './lib/stage.js';
import './lib/number-field.js';
import './lib/handles.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Stage](../parts/stage.md), [Number field](../parts/number-field.md), [Move by hand](../parts/move-by-hand.md), [Large picture](../parts/large-picture.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: one stop at the place, one at each box, one at each number |
| `ArrowLeft, ArrowRight, ArrowUp, ArrowDown` | on a box: 10 px of the work this way. The work goes along, so that the box stays in view, and also when the focus comes to it |
| `Shift+ArrowRight, Shift+ArrowLeft` | on a box: 10 px wider, narrower, at its right side |
| `Shift+ArrowDown, Shift+ArrowUp` | on a box: 10 px higher, lower, at its foot |
| `R, Shift+R` | on a box: turned by 5 degrees, and back |
| `+, -, 0, W` | on a box: the size of the work, as in `stage` |
| `Escape` | while a hand has it: back to where it was |
| `Enter` | native, in a number: it counts now |

| Gesture | What it does |
|---|---|
| drag of the box | moves it. When there is no way to go, as for a frame round all of the work, the hand is the stage's |
| drag of a side or a corner | sizes it. What is on the other side stays where it is, also when the box is turned. With Shift the form stays, and with `data-keep` it is let go |
| drag of the turn | turns it round its middle, by one degree, and with Shift by 15 |
| two taps, or two clicks | nothing on a box; beside it, and on a frame that has no way to go, nearer, as in `stage` |
| two fingers | the stage's, also when the first one is on the box: what that one did is taken back |

- Nobody must drag: each of the five numbers has a field, with a minus and a plus, and a box with the focus goes by key
- A handle is as large to a finger when the work is far away as when it is near
- A screen reader hears the name and the numbers when a change has come to rest
- Who goes by key passes a box in one step: the handles are no stops of their own
- One finger beside the box moves the work or the page, and two fingers always come nearer

## What it is made of

### Elements

- **handles**: any element, round the stage and the numbers; it is the component
- **stage**: the component `stage` in it, with all of its contract. A box stands in its view, after the work
- **box**: in the view, one for each thing: any element with a name (`aria-label`) that says what it is: "The logo". It takes the focus and is one stop of the Tab key
- **thing**: optional, first in the box: what lies there, an img, a text or a canvas. The library makes it as wide and as high as the box says, in px of the work, and as large as the work is. A crop frame has none
- **grips**: in the box, with `aria-hidden="true"`: round the handles. They are for a hand alone: by key and by number one does the same
- **grip**: in grips, empty, with `data-way`: one of the eight. An app leaves out what a box must not do: with the four corners alone, and `data-keep`, a picture is never stretched
- **turn**: optional, in grips, empty: the handle that turns it
- **numbers**: a group with a name, round a `field` with a `number-field` for each number. With no numbers nobody can place it who cannot drag
- **told**: optional: an empty element, what a screen reader hears of a change: `data-text`, with {name}, {x}, {y}, {wide}, {high} and {turn}

#### Takes

- **`data-x`, `data-y`**: on the box: its left upper corner, in px of the work itself, as wide as the work says it is: offsetWidth, and not as wide as one sees it. With none 0
- **`data-wide`, `data-high`**: on the box: its size in the same px. With none it goes to the edge of the work, so a frame with no numbers is all of it
- **`data-turn`**: on the box: degrees, 0 to 359, as a clock goes, round its middle. The four numbers above are those of the box as it lies with no turn. With none 0
- **`data-way` on grip**: top, right, bottom, left, or a corner: "top left"
- **`data-number` on an input**: x, y, wide, high or turn: this field has that number. `step="any"`, and `data-by` for one press
- **`data-kind="crop"`**: on the box: it says what stays of a picture, and the rest lies under a veil
- **`data-keep`**: on the box: its form stays, wide against high
- **`data-free`**: on the box: it may go over the edge of the work, with its middle in it. With none all of it stays in
- **`data-least`**: on the box: the least width and height, in px of the work. With none 8
- **`--handles-hit`**: how large a handle is to the hand: of the theme, 44 px or more, and 24 or more when dense

#### Layout

`handles.css`: the numbers beside the stage, and under it when there is less than 600 px. A handle has one size on the screen, however near the work is. A side can be taken at each of its points. Round a box of less than two handles they stand further out, and near the edge of the place they come in; the one that turns goes to a side that has room. The stage leaves half a handle free round the work

#### The rule

the numbers are the truth, and they are of the work: at each zoom the same place has the same numbers. A drag gives whole px and whole degrees. All that a hand does has a key, and a single press on a minus or a plus. Nothing goes out of the work without a word of the app

### States

- **rest**: as it is
- **hover**: a handle: `:hover`
- **focus**: `box:focus-visible`, an input: `:focus-visible`
- **pressed**: a handle or a button: `:active`
- **held**: `data-held` on the box: a hand moves, sizes or turns it
- **on**: `data-on` on the box: its handles are shown, and the numbers are its own. The last one that had a hand or the focus, and one is always on. Its line and its handles lie over all boxes; what is in it keeps its place in the order
- **crop**: `data-kind="crop"` on the box
- **at an end**: `aria-disabled="true"` on a minus or a plus, of number-field
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {box, x, y, wide, high, turn, from}, at the component, when a hand has gone up, after a key and after a number. from has the five numbers of before. `preventDefault()` puts it back there. Not on the way, and not after `put()`. The stage and the number fields in it send their own: ask for detail.box

#### Calls

- **`boxOf(box)`**: the five numbers of a box: {x, y, wide, high, turn}
- **put(box, {x, y, wide, high, turn})**: the app puts it there, with one number or with more. It is made to fit the work, and nothing is sent. While nobody sees the box the numbers wait, and fit when it is seen
- **`sync(el)`**: of `core.js`, after the app has written an attribute of a box itself

```js
import { boxOf, put } from './lib/handles.js';
import { sync } from './lib/core.js';
```

### Rules

#### The library never

- cuts a picture, or writes into the work: the app takes the numbers
- moves the box by itself, but to keep it in a work that has changed its size: it sends nothing then, and in a work that is large enough again the box has its first numbers again
- makes a handle smaller or larger with the zoom
- changes the order of the boxes: it is that of the markup, and a press gets the upper one, that one sees

#### The library writes

- `data-x`, `data-y`, `data-wide`, `data-high`, `data-turn`, `data-on`, `data-held` and `data-laid` on a box; `role="group"` and `tabindex="0"` there, when they are not in the markup
- width, height, left and top on the box, in its style, with `--handles-turn` and `--handles-far`, how far a veil must reach; width, height, translate, rotate and scale on the thing
- translate on grips, `data-side` on the turn, and the cursor of a handle
- value, min and max of the numbers
- the text of told, and its `role="status"`

#### When your app draws the state (data-controlled)

a hand still moves the box; at the end the app hears `partchange`, and the box goes back until the app says `put()`. After it has added a box the app says `sync(part)`

#### A theme draws

- the line and the handles so that they are seen on a dark work and on a light one, with 3:1
- which box is on, in more than colour
- a focus mark round the box, whatever lies under it
- a handle that is under a hand, or in it
- a crop frame: what goes away, told from what stays
- a hit area of 44 by 44 px or more; 24 or more when dense
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`cbce6fec`](https://github.com/apcanario/toolkit/commit/cbce6fec), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

docs/plans/ar-23/README.md, the line "Box with handles", and WCAG 2.2, 2.5.7: a way with one press for each thing that is dragged. No app has it yet. The box lies over the work of a `stage`, which has the zoom

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
