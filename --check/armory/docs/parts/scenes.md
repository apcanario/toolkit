[Reading and media](../components.md#reading-and-media)

# Scenes

(Done)

One canvas that shows one of many slow pictures of the app, fades from one set of colours to the next, and goes on when one picture fails.

It works, each theme draws it, and no change is planned.

## The component

### A canvas behind the page

**Good.** A picture to look at, with nothing to read in it.

scenes.behind.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div style="height: 240px">
<canvas style="width: 100%; height: 100%" data-part="scenes" data-el="scenes" aria-hidden="true"></canvas>
</div>

<script type="module">
import { scenes } from './lib/instruments/scenes.js';
import { mount } from './lib/core.js';

// a stand-in with the interface of the engine `stage` of the toolkit (engines/stage/stage.js), which an app takes and gives to the component
const stage = (canvas, { draw }) => { const g = canvas.getContext('2d'); let on = false, asked = 0; const poke = () => { asked ||= requestAnimationFrame(t => { asked = 0; draw(g, t, !on); if (on) poke(); }); };
  return g && { start() { on = true; poke(); }, stop() { on = false; }, poke, size() { const w = canvas.clientWidth, h = canvas.clientHeight; if (canvas.width !== w) canvas.width = w; if (canvas.height !== h) canvas.height = h; return { w, h, k: 1 }; } }; };
const css = c => `rgb(${c.map(Math.round)})`;
const drawings = {
  rings(g, f) { for (let i = 0; i < 5; i++) { g.strokeStyle = css(f.c[i % f.c.length]); g.beginPath(); g.arc(f.w / 2, f.h / 2, 20 + 18 * i + 8 * Math.sin(f.t + i), 0, 7); g.stroke(); } },
  bars(g, f) { for (let i = 0; i < 8; i++) { g.fillStyle = css(f.c[i % f.c.length]); g.fillRect(i * f.w / 8, f.h / 2, f.w / 10, 40 * Math.sin(f.t + i)); } },
};
let name = 'rings', colours = [[42, 127, 208], [53, 196, 142]];
const show = scenes(document.querySelector('[data-part="scenes"]'), { stage, drawings, read: () => ({ name, colours, t: performance.now() / 1000 }) });
show?.run(true);
// each four seconds the other drawing, in other colours: the colours fade, the drawing changes at once
setInterval(() => { name = name === 'rings' ? 'bars' : 'rings'; colours = name === 'rings' ? [[42, 127, 208], [53, 196, 142]] : [[255, 154, 74], [232, 69, 122]]; }, 4000);
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Scenes from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py scenes --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`draw/ink.js`](../try/lib/draw/ink.js)
- [`draw/scenes-ink.js`](../try/lib/draw/scenes-ink.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/scenes.js`](../try/lib/instruments/scenes.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)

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

- A picture fills the screen behind or in place of the controls, and the app has more than one (Seen in [esc engine/visual.js](https://github.com/apcanario/esc/blob/070c8f4/engine/visual.js): Visual)
- The colours change with a setting, and the change must not jump (Seen in [esc engine/visual.js](https://github.com/apcanario/esc/blob/070c8f4/engine/visual.js): `colours()`)
- A fault in one picture must never stop what the app is for (Seen in [esc engine/visual.js](https://github.com/apcanario/esc/blob/070c8f4/engine/visual.js): `draw()`, the set `failed`)

### Not when

- The picture shows data that a person must read
  
  **Then: Nothing here**. A scene says nothing to a screen reader; a chart is a component with words and numbers in the page.
- It is the drawing of an instrument under its fields
  
  **Then: [Handpan](../parts/handpan.md)**. An instrument has its own loop of frames, which sleeps with its component.
- It is a level that moves with the sound
  
  **Then: [Meter](../parts/meter.md)**. A meter costs no canvas and has a value that a screen reader finds.
- One number of a breath is all that is shown
  
  **Then: [Breath ring](../parts/breath-ring.md)**. A ring is one element and one custom property.

**Other components send you here when**

- The drawing of the breath is a picture on a canvas (Rather than [Breath ring](breath-ring.md): a scene takes the same number from the app, and draws what it likes)

## How to use it

### Your app gives

- The engine `stage`
- The drawings, each a function of one frame that keeps no memory
- In each frame: which drawing, the colours as numbers, and what the drawings need
- When it is shown and when it is live
- A way to see it: the component hides nothing and shows nothing

**The markup alone, with no script**

scenes.html:

```html
<canvas data-part="scenes" data-el="scenes" aria-hidden="true"></canvas>
```

## Get the most out of it

### Words

- None: a scene has no word

### Limits

- One app has it: esc
- The fade is in sRGB numbers, each one on its own
- One canvas, one drawing at a time: no fade from one drawing to the next
- The object of `read()` is written into: the app must give a new one for each frame

### A chart as a scene

**Not so.** Its numbers are lost for a screen reader: `aria-hidden` and a name do not go together.

scenes.bad-chart.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div style="height: 240px">
<canvas data-part="scenes" data-el="scenes" aria-hidden="true" style="width: 100%; height: 100%"></canvas>
</div>

<script type="module">
import { scenes } from './lib/instruments/scenes.js';
import { mount } from './lib/core.js';

// a stand-in with the interface of the engine `stage` of the toolkit (engines/stage/stage.js), which an app takes and gives to the component
const stage = (canvas, { draw }) => { const g = canvas.getContext('2d'); let on = false, asked = 0; const poke = () => { asked ||= requestAnimationFrame(t => { asked = 0; draw(g, t, !on); if (on) poke(); }); };
  return g && { start() { on = true; poke(); }, stop() { on = false; }, poke, size() { const w = canvas.clientWidth, h = canvas.clientHeight; if (canvas.width !== w) canvas.width = w; if (canvas.height !== h) canvas.height = h; return { w, h, k: 1 }; } }; };
// the sales of four months as bars on a canvas: a screen reader gets no number of them
const sales = [12, 30, 22, 41];
const show = scenes(document.querySelector('[data-part="scenes"]'), { stage, drawings: { chart(g, f) { g.fillStyle = `rgb(${f.c[0]})`; sales.forEach((v, i) => g.fillRect(20 + i * 60, f.h - 20 - v * 4, 40, v * 4)); } }, read: () => ({ name: 'chart', colours: [[42, 127, 208]] }) });
show?.run(true, false);
mount(document);
</script>
```

### Beside it

[Breath ring](../parts/breath-ring.md), [Hidden controls](../parts/hidden-controls.md), [Meter](../parts/meter.md)

## Keys and access

- A screen reader passes it: nothing in it may be needed
- Less motion is a number that the app gives to its drawings; the component has none
- It never draws while it is not shown, so it costs nothing behind the controls

## What it is made of

### Elements

- **scenes**: a canvas with a size from CSS, or with a box that the app gives; it is the component

#### Layout

none of the library: the place and the size of the canvas are the app's. Mostly it fills the screen behind the page

### States

- **not shown**: it draws nothing; the last frame stays, and a theme can fade it
- **shown, live**: it draws as often as the stage allows
- **shown, not live**: one still frame, and one more at each new size of the window
- **a drawing was dropped**: its name is in `failed` of the result; what lies under the scenes is still drawn

### Events

None.

#### Calls

- **scenes(canvas, how)**: how: { stage, read, drawings, under, fade, failed, scale, fps, box }. stage: the engine `stage` of the toolkit, which the app gives. `read()`: a new object for each frame, { name, colours, and what the drawings need }; colours are lists of numbers. drawings: { name: (g, frame) => … }. under: drawings that lie under each scene. fade: seconds from the old colours to the new, 2.5. failed(name, error): told one time. It gives back { run, draw, cut, stats, failed }, or null where there is no canvas to draw on
- **run(shown, live)**: what the canvas does now
- **`draw(now)`**: one frame at once: for a tool that records
- **`cut()`**: the next colours come at once
- **stats**: { frames, ms, times }: the script time of the frames, for a measure

```js
import { scenes } from './lib/instruments/scenes.js';
```

### Rules

#### The library never

- has a drawing, a colour or a clock
- lets one drawing that throws stop the others, the page or the sound
- draws while it is not shown
- says anything to a screen reader

#### The library writes

- `aria-hidden="true"`, when the app wrote none
- w, h and c into the object of `read()`: the box in CSS pixels, and the colours of this frame

#### When your app draws the state (data-controlled)

`data-controlled` changes nothing

#### A theme draws

- the drawings themselves: they are of one theme, or of the app
- how the canvas comes and goes: a fade of its opacity

### Status

- **State**: (Done)
- **Since**: [`014954e`](https://github.com/apcanario/toolkit/commit/014954e), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/esc at 070c8f4, `engine/visual.js`: Visual (run, colours, draw). The six scenes and the bokeh there are drawings of esc, and stay in the app

## Themes

- **Drawn in**: minimal, esc, ram, wado, rdr, academy, rstr, rlx, grv, portfolio, rcl, fantasy, scifi, eightbit, tube

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
