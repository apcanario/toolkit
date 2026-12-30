[Music](../components.md#music)

# Radar

(Done)

A round loop with dots that turn on rings, and marks on the rim that a person turns on and off to say where a dot sounds.

It works, each theme draws it, and no change is planned.

## The component

### Four rings and eight marks

**Good.** It turns, and after the first touch each dot that passes a mark that is on makes a tone.

radar.loop.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/instruments.css">
<link rel="stylesheet" href="./lib/instruments/radar.css">

<div style="height: 360px">
<div data-swipe="page" data-part="radar" data-el="radar" aria-label="Radar: four rings and eight marks">
<canvas aria-hidden="true" style="position: absolute; inset: 0; width: 100%; height: 100%"></canvas>
<div data-el="surface"></div>
<button data-el="mark" type="button" aria-pressed="true" aria-label="Mark 1" style="border: 0; background: none"></button>
<button data-el="mark" type="button" aria-pressed="false" aria-label="Mark 2" style="border: 0; background: none"></button>
<button data-el="mark" type="button" aria-pressed="false" aria-label="Mark 3" style="border: 0; background: none"></button>
<button data-el="mark" type="button" aria-pressed="false" aria-label="Mark 4" style="border: 0; background: none"></button>
<button data-el="mark" type="button" aria-pressed="true" aria-label="Mark 5" style="border: 0; background: none"></button>
<button data-el="mark" type="button" aria-pressed="false" aria-label="Mark 6" style="border: 0; background: none"></button>
<button data-el="mark" type="button" aria-pressed="false" aria-label="Mark 7" style="border: 0; background: none"></button>
<button data-el="mark" type="button" aria-pressed="false" aria-label="Mark 8" style="border: 0; background: none"></button>
</div>
</div>

<script type="module">
import { feed, wear, draw, marksOf } from './lib/instruments/radar.js';
import { mount } from './lib/core.js';

// the canvas has the size of its box
const canvas = document.querySelector('canvas'), g = canvas.getContext('2d');
const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight, k = devicePixelRatio; if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k)) { canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); } g.setTransform(k, 0, 0, k, 0, 0); return { w, h }; };
// a phone lets a page sound when a finger goes up
const sound = new AudioContext();
for (const input of ['pointerup', 'keydown']) addEventListener(input, () => sound.resume());
const part = document.querySelector('[data-part="radar"]'), LAP = 6, PITCH = [220, 277, 330, 440], REST = [[0.1], [0.35, 0.85], [0.6], [0.05, 0.45]];
let hits = [], last = 0;
const place = (rest, lap) => (rest + lap) % 1;
function tone(pitch) {
  const osc = new OscillatorNode(sound, { type: 'triangle', frequency: pitch }), fade = new GainNode(sound, { gain: 0.2 }), now = sound.currentTime;
  fade.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
  osc.connect(fade).connect(sound.destination);
  osc.start(now); osc.stop(now + 1.2);
}
// the clock of the app: a dot that passes a mark that is on sounds, and is a hit
function pass(time) {
  const marks = marksOf(part), on = marks.map(m => m.getAttribute('aria-pressed') === 'true');
  REST.forEach((dots, ring) => dots.forEach((rest, dot) => {
    const from = Math.floor((rest + last / LAP) * marks.length), to = Math.floor((rest + time / LAP) * marks.length);
    if (to > from && on[to % marks.length]) { hits.push({ ring, dot, at: time }); tone(PITCH[ring]); }
  }));
  hits = hits.filter(hit => time - hit.at < 1);
  last = time;
}
feed(part, () => ({ ...size(), rings: REST.map(dots => dots.map(rest => place(rest, sound.currentTime / LAP))), hits, time: sound.currentTime, life: 1 }));
wear(part, { frame(_, view) {
  const spot = (at, r) => [view.left + view.centre + r * Math.sin(at * 2 * Math.PI), view.top + view.centre - r * Math.cos(at * 2 * Math.PI)];
  g.clearRect(0, 0, view.w, view.h);
  g.strokeStyle = g.fillStyle = 'black';
  for (const ring of view.rings) {
    g.lineWidth = 1 + 2 * ring.level;
    g.beginPath(); g.arc(view.left + view.centre, view.top + view.centre, ring.radius, 0, 7); g.stroke();
    for (const dot of ring.dots) { g.beginPath(); g.arc(...spot(dot.at, ring.radius), 4 + 4 * dot.level, 0, 7); g.fill(); }
  }
  g.lineWidth = 1;
  for (const mark of view.marks) { const [x, y] = spot(mark.at, view.side * 0.465); if (mark.on) g.fillRect(x - 5, y - 5, 10, 10); else g.strokeRect(x - 5, y - 5, 10, 10); }
} });
const frame = () => { pass(sound.currentTime); draw(part); requestAnimationFrame(frame); };
frame();
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Radar from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py radar --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`draw/ink.js`](../try/lib/draw/ink.js)
- [`draw/radar-ink.js`](../try/lib/draw/radar-ink.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/radar.js`](../try/lib/instruments/radar.js)
- [`strokes.js`](../try/lib/strokes.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/radar.css`](../try/lib/instruments/radar.css)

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

- A loop repeats, and a person decides at which places of it something happens (Seen in [rdr main.js](https://github.com/apcanario/rdr/blob/db0bd61/main.js): a tap on the rim turns one of eight trigger bars on or off, line 153)
- More things turn at the same time, each at its own speed, and one wants to see how they meet (Seen in [rdr screen.js](https://github.com/apcanario/rdr/blob/db0bd61/screen.js): `draw()`, rings with dots that turn at their own speeds)

### Not when

- Each row has its own steps
  
  **Then: [Step grid](../parts/step-grid.md)**. A mark is for all rings; a grid has a step for each row.
- A person hits a thing and it sounds
  
  **Then: [Handpan](../parts/handpan.md)**. A mark is on or off and makes no sound itself.
- A person sets one value on a round scale
  
  **Then: [Dial](../parts/dial.md)**. A radar holds a set of marks and no value.
- The places are answers of a form
  
  **Then: [Choice](../parts/choice.md)**. A ring round a list of answers says that they repeat, and they do not.

**Other components send you here when**

- Things turn at their own speeds, and one set of places counts for all of them (Rather than [Step grid](step-grid.md): in a grid all rows go at one speed)

## How to use it

### Your app gives

- The clock and the frame: call `draw(part)` in it, for the component never draws by itself
- Where each dot is now, and which dot was struck when
- A name for the radar and one for each mark
- What a mark does, in the listener of `partchange`
- `data-swipe="page"` where the page scrolls under it: a swipe then scrolls, and a tap counts when the finger goes up. An app that is one screen, and where the moment of the tap counts, leaves it out

**The markup alone, with no script**

radar.html:

```html
<div data-part="radar" data-el="radar" aria-label="Radar: five rings and eight marks">
<div data-el="surface"></div>
<button data-el="mark" type="button" aria-pressed="true" aria-label="Mark 1"></button>
<button data-el="mark" type="button" aria-pressed="false" aria-label="Mark 2"></button>
<button data-el="mark" type="button" aria-pressed="false" aria-label="Mark 3"></button>
<button data-el="mark" type="button" aria-pressed="false" aria-label="Mark 4"></button>
<button data-el="mark" type="button" aria-pressed="false" aria-label="Mark 5"></button>
<button data-el="mark" type="button" aria-pressed="false" aria-label="Mark 6"></button>
<button data-el="mark" type="button" aria-pressed="false" aria-label="Mark 7"></button>
<button data-el="mark" type="button" aria-pressed="false" aria-label="Mark 8"></button>
</div>
```

## Get the most out of it

### Words

- A mark has a number or a time in its name: it is all that a screen reader has to tell one from the other
- No word on the rings: the drawing is the reading

### Limits

- No sound and no clock of its own
- Without `data-swipe="page"` a finger on it does not scroll the page; with it a tap is heard only when the finger goes up, and two fingers at once turn nothing
- The marks are at equal distances
- Where the browser has no container units (Chromium under 105) or no `sin()` in CSS (under 111) the focus mark is not at its place; a tap still is

### Marks with no name

**Not so.** A screen reader says "button" for each mark, and nobody knows which one is on.

radar.nameless.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/instruments.css">
<link rel="stylesheet" href="./lib/instruments/radar.css">

<div style="height: 360px">
<div data-swipe="page" data-part="radar" data-el="radar" aria-label="Radar">
<div data-el="surface"></div>
<button data-el="mark" type="button" aria-pressed="true" style="border: 0; background: none"></button>
<button data-el="mark" type="button" aria-pressed="false" style="border: 0; background: none"></button>
<button data-el="mark" type="button" aria-pressed="false" style="border: 0; background: none"></button>
<button data-el="mark" type="button" aria-pressed="false" style="border: 0; background: none"></button>
</div>
</div>

<script type="module">
import { marksOf } from './lib/instruments/radar.js';
import { mount } from './lib/core.js';

// "mark on", but which one? A person who hears the page cannot tell one button from the other
document.querySelector('[data-part="radar"]').addEventListener('partchange', e => console.log(e.detail.index, marksOf(e.currentTarget).length));
mount(document);
</script>
```

### Beside it

[Bloom](../parts/bloom.md), [Strip](../parts/strip.md), [Step grid](../parts/step-grid.md), [Handpan](../parts/handpan.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | one stop: the mark that had the focus last |
| `ArrowRight, ArrowDown` | the next mark, to the right |
| `ArrowLeft, ArrowUp` | the mark before |
| `Home, End` | the first, the last |
| `Enter, Space` | turns it; held it does not repeat |

| Gesture | What it does |
|---|---|
| tap | the nearest mark round the rim turns, wherever the finger is outside the middle (.3 of the smaller side). In the middle nothing does. Each finger is a tap of its own; a drag is nothing |
| tap, with `data-swipe="page"` | the same mark turns, when the finger goes up, and only when the browser calls it a tap (a click). A swipe that begins on it scrolls the page, two fingers are of the page too, and the finger that stops a page that still runs does nothing. A mouse that moves more than 15 px does nothing. The keys are the same |

- Each mark is a native button, so the keyboard, a switch and a screen reader can turn it
- A finger needs no aim: the nearest mark counts, so the marks can be drawn small
- The dots and the hits are for the eye alone. An app that needs them for all must say them in words
- Not tested: a person with a screen reader on a phone, who searches the rim with a finger. The marks take no touch, so they can be found by a swipe and perhaps not by the place

## What it is made of

### Elements

- **radar**: any element with an `aria-label`; it is the component. `data-swipe="page"`: it stands in a page that scrolls, so a swipe is of the page (gestures)
- **surface**: where a finger taps. It is the whole component and lies over what a theme draws. A finger on it does not scroll the page; with `data-swipe="page"` it does
- **mark**: a native button for each place on the rim, from the top round to the right, as many as the app wants. `aria-pressed` is its state, and its name is of the app. value: what the app hears; its number when there is none

#### Layout

`radar.css`, the same in each theme: a square in the middle of the component, with the smaller side of it. The outer ring is at .4 of the side, ring i of n at (i + 1) / n of that, the marks at .465. A target never moves. A theme draws beside the marks, for example on a canvas with `aria-hidden="true"` under the surface, or on the marks themselves

#### Data

- **w, h**: the size of the drawing
- **rings**: from the middle out: a list of dots for each ring. A dot is its place now, in turns from the top, to the right
- **marks**: optional: on or off for each mark. None: what the buttons say
- **hits**: optional: { ring, dot, at } for each note that was struck; one that is to come or is over does nothing
- **time**: now, in the unit of `at`
- **life**: how long a hit is seen, in the same unit

#### View

- **w, h, side, left, top, centre, radius**: the size; the side of the square and where it begins; its middle, from its own edge; the outer ring
- **marks**: { at, on }: at in turns from the top, to the right
- **rings**: { radius, level, dots: [{ at, level }] }: level is 1 at a hit and 0 when its life is over

### States

- **off**: `aria-pressed="false"` on the mark
- **on**: `aria-pressed="true"`
- **focus**: `mark:focus-visible`. A tap never gives the focus
- **disabled**: `button:disabled`, or `aria-disabled="true"` on the component

### Events

- **`partchange`**: { on, index, value, by, item } in the task of the input, before the change; `preventDefault()` keeps the state. index counts from 0. by: hand (when the finger comes down; with `data-swipe="page"` when it goes up), click (a key, a screen reader or a script)

#### Calls

- **feed(part, ask)**: `ask()` gives the data. It is asked at each `draw()`
- **wear(part, look)**: the drawing of a theme: { frame(part, view, still, now) }; gives back `off()`
- **draw(part, now)**: draws now, one time. The app calls it in its own frame, so more components can be drawn in one. Nothing runs by itself
- **`marksOf(part)`, `isStill(part)`**: for a theme and for the app

```js
import { isStill, marksOf, wear, feed, draw } from './lib/instruments/radar.js';
```

### Rules

#### The library never

- makes a sound or knows a note
- makes a node
- has a clock
- runs a frame

#### The library writes

- `role="group"`, when the app has no other
- `aria-pressed`, when it is not there
- tabindex of the marks
- `--turn` on a mark

#### When your app draws the state (data-controlled)

`data-controlled`: the library writes nothing; the app writes `aria-pressed`, tabindex and `--turn`

#### A theme draws

- the ground, the rings, the dots, and the marks on and off with no colour alone
- a hit, quiet: at its ring and its dot, gone with its note
- a focus mark with 3:1 on a mark
- disabled
- all of it with less motion: `still` is told to the theme

### Status

- **State**: (Done)
- **Since**: [`76e91f4`](https://github.com/apcanario/toolkit/commit/76e91f4), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/rdr at db0bd61: `main.js`:153 (a tap takes the nearest mark, the middle does nothing), `screen.js`:91-140 (the places; a hit that dies with its note). Of the library: the keys, the names, one tab stop, and the data

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
