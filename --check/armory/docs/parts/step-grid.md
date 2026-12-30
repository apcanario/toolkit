[Music](../components.md#music)

# Step grid

(Done)

Rows of the same steps in the order of time: a person taps or draws what comes when. A clock of the app can play them.

It works, each theme draws it, and no change is planned.

## The component

### A beat of three voices

**Good.** Each tap sounds, a stroke draws a row, and with Play one sees and hears the clock go over it.

step-grid.beat.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/step-grid.css">
<style>
/* a theme draws the steps. With no theme these lines do: on is full, and a line stands under the step that plays */
[data-el="step"] { box-shadow: inset 0 0 0 1px #999; background: none; color: inherit; }
[data-el="step"][aria-pressed="true"] { background: #555; color: #fff; }
[data-el="step"][data-now] { box-shadow: inset 0 -8px #e07000; }
[data-el="step"]:focus-visible { outline: 4px solid #e07000; outline-offset: -4px; }
[data-el="button"][aria-pressed="true"] { font-weight: bold; box-shadow: inset 0 0 0 2px; }
</style>

<div style="height: 360px">
<div data-part="step-grid" data-el="step-grid" data-beat="2" data-text="{row}, step {step}" aria-label="Beat">
<div data-el="row"><span data-el="name">Kick</span><button data-el="step" type="button" aria-pressed="true">1</button><button data-el="step" type="button"></button><button data-el="step" type="button">2</button><button data-el="step" type="button"></button><button data-el="step" type="button" aria-pressed="true">3</button><button data-el="step" type="button"></button><button data-el="step" type="button">4</button><button data-el="step" type="button" aria-pressed="true"></button></div>
<div data-el="row"><span data-el="name">Snare</span><button data-el="step" type="button">1</button><button data-el="step" type="button"></button><button data-el="step" type="button" aria-pressed="true">2</button><button data-el="step" type="button"></button><button data-el="step" type="button">3</button><button data-el="step" type="button"></button><button data-el="step" type="button" aria-pressed="true">4</button><button data-el="step" type="button"></button></div>
<div data-el="row"><span data-el="name">Bell</span><button data-el="step" type="button">1</button><button data-el="step" type="button" aria-pressed="true"></button><button data-el="step" type="button">2</button><button data-el="step" type="button" aria-pressed="true"></button><button data-el="step" type="button">3</button><button data-el="step" type="button" aria-pressed="true"></button><button data-el="step" type="button">4</button><button data-el="step" type="button" aria-pressed="true"></button></div>
</div>
</div>
<button type="button" data-part="button" data-el="button" id="play" aria-pressed="false">Play</button>
<p>Tap a step, or draw over some of them.</p>

<script type="module">
import './lib/button.js';
import { now } from './lib/instruments/step-grid.js';
import { mount } from './lib/core.js';

const grid = document.querySelector('[data-part="step-grid"]'), rows = [...grid.querySelectorAll('[data-el="row"]')];
// one voice for each row: from this pitch down to that one, in so many seconds
const VOICES = [[150, 45, 0.3], [330, 160, 0.12], [1800, 1700, 0.25]];
let sound, clock, at = 0;
function strike(row) {
  sound ??= new AudioContext();
  sound.resume();
  const [from, to, seconds] = VOICES[row], start = sound.currentTime;
  const tone = new OscillatorNode(sound, { type: 'triangle', frequency: from }), fade = new GainNode(sound, { gain: 0.4 });
  tone.frequency.exponentialRampToValueAtTime(to, start + seconds);
  fade.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  tone.connect(fade).connect(sound.destination);
  tone.start(start);
  tone.stop(start + seconds);
}
// a step that is turned on sounds at once
grid.addEventListener('partchange', e => { if (e.detail.on && !clock) strike(e.detail.row); });
function step() {
  now(grid, at);
  rows.forEach((row, r) => { if (row.querySelectorAll('[data-el="step"]')[at].getAttribute('aria-pressed') === 'true') strike(r); });
  at = (at + 1) % 8;
}
document.querySelector('#play').addEventListener('partchange', e => {
  clearInterval(clock);
  clock = e.detail.on ? setInterval(step, 280) : 0;
  at = 0;
  if (e.detail.on) step(); else now(grid, null);
});
// a phone lets a page sound when a finger goes up, not when it comes down
addEventListener('pointerup', () => sound?.resume());
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Step grid from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py step-grid button --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/step-grid.js`](../try/lib/instruments/step-grid.js)
- [`strokes.js`](../try/lib/strokes.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/step-grid.css`](../try/lib/instruments/step-grid.css)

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

- A person makes a beat: on which steps of the bar a voice sounds (Seen in [groovebox src/ui/tabs/InstrumentTab.tsx](https://github.com/apcanario/groovebox/blob/762b969/src/ui/tabs/InstrumentTab.tsx): `DrumBeat()`, eight cells for one voice, with a mark on the one that plays)
- Some voices over the parts of a song: who plays when (Seen in [groovebox src/ui/tabs/DeskPads.tsx](https://github.com/apcanario/groovebox/blob/762b969/src/ui/tabs/DeskPads.tsx): `DeskGrid()`, a row for each instrument and a column for each section)

### Not when

- It is one group of things with no order in time
  
  **Then: [Choice](../parts/choice.md)**. A grid of one row says that the third one comes after the second.
- It must sound when the hand comes, and nothing stays
  
  **Then: [Handpan](../parts/handpan.md)**. A step stays on, and it sounds when the clock comes there.
- One wrong step does harm, as in a plan of medicines
  
  **Then: [Checkbox](../parts/checkbox.md)**. One stroke turns many steps, and nothing asks.
- A step has more than on and off: soft, loud, long
  
  **Then: Nothing here**. A step knows two states.
- An instrument is on or off as a whole, from the next bar on
  
  **Then: [Queued switch](../parts/queued-switch.md)**. One switch for it, and not eight steps.
- A cell holds words or a number
  
  **Then: [Table](../parts/table.md)**. A step has place for one short sign.
- Things turn at their own speeds, and one set of places counts for all of them
  
  **Then: [Radar](../parts/radar.md)**. In a grid all rows go at one speed.

**Other components send you here when**

- The things come in the order of time, in rows of the same steps (Rather than [Choice](choice.md): there one stroke draws over many, and a mark shows what plays now)
- An instrument sounds on some steps of the bar only (Rather than [Queued switch](queued-switch.md): a switch is for the whole instrument)
- Things are on or off at a time, with nothing between (Rather than [Bloom](bloom.md): a line says that there is a way from one value to the next)
- Each row has its own steps (Rather than [Radar](radar.md): a mark is for all rings; a grid has a step for each row)

## How to use it

### Your app gives

- The sound and the clock: the library has none. The clock calls now(part, step) at each step, and now(part, null) when it stands still
- The rows, each with a name and the same number of buttons, and `aria-pressed="true"` on those that are on
- `data-beat`: how many steps are one beat
- `data-text`, the name of a step for a screen reader: "{row}, step {step}"
- A place with a height: 44 px and more for each line, and on a phone eight steps take two lines for a row
- An end: stop the clock when the component leaves the page
- A sound at the tap itself, when the clock stands still: a person wants to hear what they turned on

**The markup alone, with no script**

step-grid.html:

```html
<div data-part="step-grid" data-el="step-grid" data-beat="2" data-text="{row}, step {step}" aria-label="Beat">
<div data-el="row"><span data-el="name">Kick</span><button data-el="step" type="button" aria-pressed="true">1</button><button data-el="step" type="button" aria-pressed="false"></button><button data-el="step" type="button" aria-pressed="false">2</button><button data-el="step" type="button" aria-pressed="false"></button><button data-el="step" data-now type="button" aria-pressed="true">3</button><button data-el="step" type="button" aria-pressed="false"></button><button data-el="step" type="button" aria-pressed="false">4</button><button data-el="step" type="button" aria-pressed="true"></button></div>
<div data-el="row"><span data-el="name">Snare</span><button data-el="step" type="button" aria-pressed="false">1</button><button data-el="step" type="button" aria-pressed="false"></button><button data-el="step" type="button" aria-pressed="true">2</button><button data-el="step" type="button" aria-pressed="false"></button><button data-el="step" data-now type="button" aria-pressed="false">3</button><button data-el="step" type="button" aria-pressed="false"></button><button data-el="step" type="button" aria-pressed="true">4</button><button data-el="step" type="button" aria-pressed="false"></button></div>
<div data-el="row"><span data-el="name">Hats</span><button data-el="step" type="button" aria-pressed="true">1</button><button data-el="step" type="button" aria-pressed="true"></button><button data-el="step" type="button" aria-pressed="false">2</button><button data-el="step" type="button" aria-pressed="true"></button><button data-el="step" data-now type="button" aria-pressed="true">3</button><button data-el="step" type="button" aria-pressed="true"></button><button data-el="step" type="button" aria-pressed="false">4</button><button data-el="step" type="button" aria-pressed="true"></button></div>
</div>
```

## Get the most out of it

### Words

- The name of a row is one short word: there are 56 px for it
- A step shows the number of its beat, one letter of its day, or nothing

### Limits

- Little use yet: one public app has it, with code of its own. A plan of a week is drawn in this repo only
- A step turns when the finger comes down, so a finger on the grid does not scroll the page: leave room beside it on a phone
- A stroke goes over into the next row when the finger shakes, and the way back repairs nothing in the same stroke
- Sixteen steps and more take two or four lines on a phone
- The setInterval of the example is not a clock for music: it waits when the page is busy. engines/clock looks ahead
- The themes are not tested from right to left
- No person has tested it with a screen reader

### What goes on a pizza

**Not so.** Nothing comes after another here, and a finger that slips turns three on: a choice with `data-many`.

step-grid.bad-list.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/step-grid.css">
<style>
[data-el="step"] { box-shadow: inset 0 0 0 1px #999; background: none; color: inherit; }
[data-el="step"][aria-pressed="true"] { background: #555; color: #fff; }
</style>

<div style="height: 120px">
<div data-part="step-grid" data-el="step-grid" data-names="over" data-text="{step}" aria-label="On the pizza">
<div data-el="row"><span data-el="name">On the pizza</span><button data-el="step" type="button" data-name="Olives" aria-pressed="true">Ol</button><button data-el="step" type="button" data-name="Onions">On</button><button data-el="step" type="button" data-name="Basil">Ba</button><button data-el="step" type="button" data-name="Capers">Ca</button></div>
</div>
</div>

<script type="module">
import './lib/instruments/step-grid.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Choice](../parts/choice.md), [Queued switch](../parts/queued-switch.md), [Handpan](../parts/handpan.md)

## Keys and access

| Key | What it does |
|---|---|
| `ArrowLeft, ArrowRight` | the step before, the next one, also in the next line of the row; to the end and no further |
| `ArrowUp, ArrowDown` | the same step of the row over it, under it |
| `Home, End` | the first, the last of the row |
| `Space, Enter` | turns it |
| `Shift with an arrow` | draws: the next one gets the state of this one |

| Gesture | What it does |
|---|---|
| tap | turns the step, when the finger comes down |
| stroke | the first step says it: what was off gets on, and each step that the finger comes to gets the same, in any row. A step is written one time in a stroke. Each finger has its own stroke |

- Each step is a native button with the name of its row and its place, pressed or not
- The keyboard stops one time at the grid and goes over it in both directions; it can draw too
- A screen reader is not told which step plays now: it would never stop. For a mark that stays, such as today, write `aria-current="date"` too

## What it is made of

### Elements

- **step-grid**: any element; it is the component. `aria-label`: its name. `data-beat`: how many steps are one beat, 4 when it is not there; a week is 5, so the weekend stands apart. `data-text`: the name of a step for a screen reader, "{row}, step {step}". `data-names="over"`: the name of a row stands over it and not at its left
- **row**: one row; `data-value`, for the app
- **name**: in the row: its name
- **step**: in the row: a native button. `aria-pressed` is its state. Its words are of the app: the number of the beat, a day, or none. `data-name`: its name for {step}, when it is not its number ("Monday")

#### Layout

`step-grid.css`, the same in each theme: a step is 44 px or more each way, and no hole is between two of them. When not all fit in one line, a row has two lines of one length, or four, each of whole beats. A theme draws in a step: `--step-wide` and `--step-high` are its size

### States

- **off**: `aria-pressed="false"`
- **on**: `aria-pressed="true"`
- **now**: `data-now`: it plays now. The app says it with `now()`
- **first**: `data-first`: the first of a beat, for the eye
- **down**: `data-down`: a finger is on it
- **focus**: `:focus-visible`
- **disabled**: `button:disabled`, or `aria-disabled="true"` on the component
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller letters, less room and lower targets, in each theme that the base draws

### Events

- **`partchange`**: { on, row, step, value, by, item } before each change, one for each step, in the task of the input; `preventDefault()` keeps the state. row and step count from 0. value: `data-value` of the row, or its name. by: hand (the touch), draw (the rest of the stroke), key, click (a screen reader)

#### Calls

- **now(part, step)**: the step that plays now, from 0; null: none. A screen reader is not told of it: it would never stop. For a mark that stays, such as today, write `aria-current="date"` too

```js
import { now } from './lib/instruments/step-grid.js';
```

### Rules

#### The library never

- makes a node
- has a clock
- runs a frame
- knows what a row is for

#### The library writes

- `role="group"`
- `aria-label` of each step, when the app wrote none
- `aria-pressed`, when it is not there
- one tab stop
- `data-first`
- `--steps` and `--rows` on the component
- `aria-hidden` on name: it is in the name of each step

#### When your app draws the state (data-controlled)

`data-controlled`: the library writes nothing; the app writes `aria-pressed`, the names, tabindex, `data-first`, `data-down`, `--steps` and `--rows`

#### A theme draws

- off, on, now, and now on one that is on
- the beat: `data-first`
- a finger that is down, quiet
- a focus mark with 3:1
- disabled
- all of it with less motion

### Status

- **State**: (Done)
- **Since**: [`0390c7e`](https://github.com/apcanario/toolkit/commit/0390c7e), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/groovebox at 762b969: src/ui/tabs/InstrumentTab.tsx:193 (DrumBeat: a tap turns a step, the mark of the step that plays), src/ui/tabs/DeskPads.tsx:70 (DeskGrid: rows with their names). Of the library: the stroke that draws over many, the arrows, one tab stop, the names

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
