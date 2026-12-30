[Music](../components.md#music)

# Bloom

(Done)

Lines that move through stages of time, past a playhead in the middle; a tap picks a stage, and a line when one is near.

It works, each theme draws it, and no change is planned.

## The component

### Three chords and three voices

**Good.** The lines move and sound after the first touch, and both ranges have a name and words.

bloom.glide.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/instruments.css">
<link rel="stylesheet" href="./lib/instruments/bloom.css">

<style>[data-part="bloom"]:focus-within { outline: 2px solid; }</style>
<div style="height: 300px">
<div data-swipe="page" data-part="bloom" data-el="bloom" aria-label="Three chords, one line for each voice">
<canvas aria-hidden="true" style="position: absolute; inset: 0; width: 100%; height: 100%"></canvas>
<div data-el="surface"></div>
<input data-el="stage" type="range" min="0" max="3" value="0" aria-label="Chord" data-text="{value} of {max}" data-none="none">
<input data-el="line" type="range" min="0" max="3" value="0" aria-label="Voice" data-text="{value} of {max}" data-none="all">
</div>
</div>
<p>Picked: <output>nothing</output></p>

<script type="module">
import { feed, wear, draw } from './lib/instruments/bloom.js';
import { mount } from './lib/core.js';

// the canvas has the size of its box
const canvas = document.querySelector('canvas'), g = canvas.getContext('2d');
const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight, k = devicePixelRatio; if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k)) { canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); } g.setTransform(k, 0, 0, k, 0, 0); return { w, h }; };
const sound = new AudioContext();
const part = document.querySelector('[data-part="bloom"]'), CHORDS = [[57, 60, 64], [53, 60, 65], [55, 59, 67]], LONG = 3;
// each voice holds its note, and glides to the next one in the first second of a chord
function at(turn) {
  const n = Math.floor(turn / LONG), chord = i => CHORDS[((i % 3) + 3) % 3], share = Math.min(1, turn - n * LONG);
  return chord(n).map((to, voice) => chord(n - 1)[voice] + (to - chord(n - 1)[voice]) * share);
}
const hz = note => 440 * 2 ** ((note - 69) / 12), loud = new GainNode(sound, { gain: 0.08 }), voices = at(0).map(note => new OscillatorNode(sound, { type: 'triangle', frequency: hz(note) }));
loud.connect(sound.destination);
for (const voice of voices) voice.connect(loud);
// a phone lets a page sound when a finger goes up
let begun = false;
for (const input of ['pointerup', 'keydown']) addEventListener(input, () => { sound.resume(); if (!begun) voices.forEach(voice => voice.start()); begun = true; });
feed(part, () => ({ ...size(), turn: sound.currentTime, length: LONG, stages: 3, lines: 3, low: 51, high: 69, at }));
part.addEventListener('partchange', e => { const { stage, line } = e.detail; document.querySelector('output').value = stage < 0 ? 'nothing' : `chord ${stage + 1}, ${line < 0 ? 'all voices' : `voice ${line + 1}`}`; });
wear(part, { frame(_, view) {
  g.clearRect(0, 0, view.w, view.h);
  for (const { stage, from, to } of view.stages) { g.fillStyle = view.chosen?.stage === stage ? '#ddd' : '#fff'; g.fillRect(from, 0, to - from, view.h); g.fillStyle = '#999'; g.fillRect(from, 0, 1, view.h); }
  for (let voice = 0; voice < view.lines; voice++) for (const [points, colour] of [[view.past, '#000'], [view.next, '#888']]) {
    g.strokeStyle = colour; g.lineWidth = view.chosen?.line === voice ? 4 : 1.5;
    g.beginPath(); for (const [x, values] of points) g.lineTo(x, view.y(values[voice])); g.stroke();
  }
  g.fillStyle = '#000'; g.fillRect(view.head, 0, 1, view.h);
} });
const frame = () => { at(sound.currentTime).forEach((note, i) => { voices[i].frequency.value = hz(note); }); draw(part); requestAnimationFrame(frame); };
frame();
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Bloom from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py bloom --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`draw/bloom-ink.js`](../try/lib/draw/bloom-ink.js)
- [`draw/ink.js`](../try/lib/draw/ink.js)
- [`instruments/bloom.js`](../try/lib/instruments/bloom.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`strokes.js`](../try/lib/strokes.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/bloom.css`](../try/lib/instruments/bloom.css)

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

- More values go together from one state to the next, and a person wants to see where each one goes (Seen in [rdr screen.js](https://github.com/apcanario/rdr/blob/db0bd61/screen.js): `drawBloom()`, eight voices that glide from chord to chord)
- A person picks one state, or one line in it, to change it with controls beside the drawing (Seen in [rdr main.js](https://github.com/apcanario/rdr/blob/db0bd61/main.js): `edit()` and `editUI()`, the editor of the stage that was tapped)

### Not when

- A person draws or drags the lines
  
  **Then: [Touch pad](../parts/touch-pad.md)**. A tap here only picks; it moves nothing.
- Things are on or off at a time, with nothing between
  
  **Then: [Step grid](../parts/step-grid.md)**. A line says that there is a way from one value to the next.
- Only the values of this moment count
  
  **Then: [Strip](../parts/strip.md)**. A strip has no time.
- The lines are numbers of the past that a person reads
  
  **Then: [Chart](../parts/chart.md)**. A chart has axes with words, and the numbers in a table.

**Other components send you here when**

- The lines follow what happens now, many times a second (Rather than [Chart](chart.md): a chart reads its table again each time)
- One must see where the values go next (Rather than [Strip](strip.md): a strip has no time)

## How to use it

### Your app gives

- The clock and the frame: call `draw(part)` in it, for the component never draws by itself
- The value of each line at any time, as a function
- A name for the component, for a stage and for a line, and the word for none
- What can be done with the stage that is picked: the component changes nothing
- `data-swipe="page"` where the page scrolls under it: a swipe then scrolls, and a tap counts when the finger goes up. An app that is one screen, and where the moment of the tap counts, leaves it out

**The markup alone, with no script**

bloom.html:

```html
<div data-part="bloom" data-el="bloom" aria-label="Six chords, one line for each voice">
<div data-el="surface"></div>
<input data-el="stage" type="range" min="0" max="6" value="0" aria-label="Stage" data-text="{value} of {max}" data-none="none">
<input data-el="line" type="range" min="0" max="8" value="0" aria-label="Voice" data-text="{value} of {max}" data-none="all">
</div>
```

## Get the most out of it

### Words

- The name of the first range is what a stage is ("Stage", "Chord", "Day"), one word
- The word for no line says what is picked then: "all" of the stage, not "0"

### Limits

- Six stages are in view, no more and no fewer
- Without `data-swipe="page"` a finger on it does not scroll the page
- All stages have one length
- Lines nearer than 14 px to each other: the nearest one is picked, and a thumb cannot always say which; the keyboard can

### Ranges with no words

**Not so.** A screen reader says "0" when nothing is picked, and never how many there are.

bloom.wordless.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/instruments.css">
<link rel="stylesheet" href="./lib/instruments/bloom.css">

<div style="height: 300px">
<div data-swipe="page" data-part="bloom" data-el="bloom" aria-label="Three chords, one line for each voice">
<div data-el="surface"></div>
<input data-el="stage" type="range" min="0" max="3" value="0" aria-label="Chord">
<input data-el="line" type="range" min="0" max="3" value="0" aria-label="Voice">
</div>
</div>

<script type="module">
import { feed } from './lib/instruments/bloom.js';
import { mount } from './lib/core.js';

feed(document.querySelector('[data-part="bloom"]'), () => ({ w: 300, h: 300, turn: 0, length: 1, stages: 3, lines: 3, low: 0, high: 3, at: () => [1, 2, 3] }));
mount(document);
</script>
```

### Beside it

[Chart](../parts/chart.md), [Radar](../parts/radar.md), [Strip](../parts/strip.md), [Touch pad](../parts/touch-pad.md), [Step grid](../parts/step-grid.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | one stop: the range that had the focus last |
| `ArrowLeft, ArrowRight` | the stage before, the next one |
| `ArrowUp, ArrowDown` | the next line, the line before, and then none; the focus goes to the range that moves |
| `Home, End` | none, the last one |

| Gesture | What it does |
|---|---|
| tap | picks the stage under the finger, and the line that is nearest to it within 14 px, or no line. A tap always picks a stage; a drag is nothing |
| tap, with `data-swipe="page"` | the same is picked, with the line where it is at that moment, when the finger goes up, and only when the browser calls it a tap (a click). A swipe that begins on it scrolls the page, two fingers are of the page too, and the finger that stops a page that still runs does nothing. A mouse that moves more than 15 px does nothing. The keys are the same |

- What a tap picks is in two native ranges, so the keyboard and a screen reader pick the same things
- The ranges are not to be seen: the theme must draw what is picked, and the focus on the component
- The way of a line is for the eye alone. An app that needs it for all must say the values in words beside it
- Not tested: a person with a screen reader on a phone

## What it is made of

### Elements

- **bloom**: any element with an `aria-label`; it is the component. `data-swipe="page"`: it stands in a page that scrolls, so a swipe is of the page (gestures)
- **surface**: where a finger taps. It is the whole component and lies over what a theme draws. A finger on it does not scroll the page; with `data-swipe="page"` it does
- **stage, line**: input type=range with an `aria-label`: the stage and the line that are picked. They count from 1, and 0 is none. The library writes min, max and value. `data-text`: the words, with {value} and {max} in them; `data-none`: the word for 0

#### Layout

`bloom.css`, the same in each theme: time goes from left to right and height from the foot up. The playhead is in the middle, six stages are across, and .08 of the height stays free over and under the lines. What moves is the drawing: the target is the surface, and it never moves

#### Data

- **w, h**: the size of the drawing
- **turn**: the time now
- **length**: how long a stage is, in the unit of `turn`
- **stages**: how many there are; after the last one the first comes again
- **lines**: how many lines
- **low, high**: the lowest and the highest value in view
- **`at(turn)`**: a function: the value of each line at a time. It is asked for the time under a finger too
- **chosen**: optional: { stage, line } from 0, or null. None: what the component has

#### View

- **w, h, head**: the size, and x of the playhead
- **`y(value)`**: the height of a value
- **heights**: the value of each line now
- **lines**: how many
- **stages**: { n, stage, from, to } for each stage in view: its number in time, its number in the row, where it begins and ends
- **past, next**: [x, [the value of each line]] for every 3 px, up to the playhead and from it on
- **chosen**: { stage, line }, or null

### States

- **rest**: nothing is picked: both ranges are at 0, and line is disabled
- **picked**: the values of the two ranges, and view.chosen
- **focus**: `part:focus`-within. A tap never gives the focus
- **disabled**: `aria-disabled="true"` on the component

### Events

- **`partchange`**: { stage, line, by, item } in the task of the input, before the change; `preventDefault()` keeps it as it was. From 0; -1 is none. by: hand (when the finger comes down; with `data-swipe="page"` when it goes up), key, click (a screen reader). It comes for each tap, also when the same is picked again

#### Calls

- **feed(part, ask)**: `ask()` gives the data. It is asked at each `draw()` and at each touch, so a touch takes the line where it is at that moment
- **wear(part, look)**: the drawing of a theme: { frame(part, view, still, now) }; gives back `off()`
- **draw(part, now)**: draws now, one time. The app calls it in its own frame. Nothing runs by itself
- **choose(part, stage, line)**: the app picks, or nothing with -1; no event. The app calls it too when the number of stages is another one
- **hit(part, x, y)**: what a tap at this place of the drawing would pick
- **`chosenOf(part)`, `isStill(part)`**: for a theme and for the app

```js
import { isStill, chosenOf, hit, wear, feed, draw, choose } from './lib/instruments/bloom.js';
```

### Rules

#### The library never

- makes a sound or knows a chord
- makes a node
- has a clock
- runs a frame
- changes a stage: it only picks one

#### The library writes

- `role="group"`, when the app has no other
- min, max, value, tabindex and `aria-valuetext` of the ranges
- disabled on line, while no stage is picked

#### When your app draws the state (data-controlled)

`data-controlled`: the library shows nothing; the app writes the ranges

#### A theme draws

- the ground and where each stage begins
- the lines, played and to come, with no colour alone
- the playhead, and where each line is now
- the stage and the line that are picked
- a focus mark with 3:1 on the component
- disabled
- all of it with less motion: `still` is told to the theme

### Status

- **State**: (Done)
- **Since**: [`76e91f4`](https://github.com/apcanario/toolkit/commit/76e91f4), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/rdr at db0bd61: `main.js`:156 (the tap), `screen.js`:37-78 (six stages across, the playhead in the middle, a line within 14 px, played and to come). Of the library: the two ranges, the keys, the words, and the data

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
