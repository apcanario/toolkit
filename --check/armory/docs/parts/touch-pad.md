[Music](../components.md#music)

# Touch pad

(Done)

A surface on which a finger sets two amounts at the same time, or slides over lanes, one for each note.

It works, each theme draws it, and no change is planned.

## The component

### Five notes to slide over

**Good.** One finger plays, two make a chord, and no note is wrong: it sounds when it is copied.

touch-pad.lanes.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/touch-pad.css">
<style>
/* a theme draws the lanes and the fingers. With no theme these lines do */
[data-el="surface"] { box-shadow: inset 0 0 0 1px; }
[data-focus] [data-el="surface"] { outline: 3px solid; }
[data-el="lane"][data-chosen] { text-decoration: underline; }
[data-el="lane"] { border-top: 1px solid; }
[data-el="lane"][data-hit] { background: #ccc; }
[data-el="finger"][data-down] { position: absolute; left: calc(var(--x) * 100% - 24px); bottom: calc(var(--y) * 100% - 24px); width: 48px; height: 48px; border: 2px solid; border-radius: 50%; }
</style>

<div style="height: 360px">
<div data-part="touch-pad" data-el="touch-pad" data-release="none" aria-label="Five notes">
<div data-el="surface">
<span data-el="lane" data-value="57" data-wide><span data-el="name">A</span></span>
<span data-el="lane" data-value="60"><span data-el="name">C</span></span>
<span data-el="lane" data-value="62"><span data-el="name">D</span></span>
<span data-el="lane" data-value="64" data-wide><span data-el="name">E</span></span>
<span data-el="lane" data-value="67"><span data-el="name">G</span></span>
<i data-el="finger"></i><i data-el="finger"></i>
<input data-el="x" type="range" min="0" max="100" value="50" aria-label="Brightness">
<input data-el="y" type="range" min="0" max="1" step="any" value="0.1" aria-label="Note">
</div>
</div>
</div>
<p>Up is the note, right is brighter. On a phone the first touch can be silent: it wakes the sound.</p>

<script type="module">
import './lib/instruments/touch-pad.js';
import { mount } from './lib/core.js';

// data-wide in the markup: the main notes, three times as high, so that a finger finds them. One <i data-el="finger"> for each finger: here two
const pad = document.querySelector('[data-part="touch-pad"]');
const voices = new Map(); // the number of a finger -> its tone
let sound;
function begin(finger) {
  const tone = new OscillatorNode(sound, { type: 'sawtooth' }), dark = new BiquadFilterNode(sound), fade = new GainNode(sound, { gain: 0 });
  tone.connect(dark).connect(fade).connect(sound.destination);
  tone.start();
  voices.set(finger, { tone, dark, fade });
}
pad.addEventListener('partchange', e => {
  const { phase, finger, lane, at } = e.detail;
  sound ??= new AudioContext();
  sound.resume();
  if (phase === 'down') begin(finger);
  const voice = voices.get(finger), now = sound.currentTime;
  if (!voice) return;
  // up is the note, right is brighter
  voice.tone.frequency.setTargetAtTime(440 * 2 ** ((lane - 69) / 12), now, phase === 'down' ? 0.001 : 0.03);
  voice.dark.frequency.setTargetAtTime(300 * 2 ** (4 * at.x), now, 0.03);
  voice.fade.gain.setTargetAtTime(phase === 'up' ? 0 : 0.15, now, phase === 'up' ? 0.1 : 0.01);
  if (phase === 'up') { voice.tone.stop(now + 0.6); voices.delete(finger); }
});
// a phone lets a page sound when a finger goes up, not when it comes down
addEventListener('pointerup', () => sound?.resume());
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Touch pad from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py touch-pad --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`draw/ink.js`](../try/lib/draw/ink.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/touch-pad.js`](../try/lib/instruments/touch-pad.js)
- [`strokes.js`](../try/lib/strokes.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/touch-pad.css`](../try/lib/instruments/touch-pad.css)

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

- Two amounts of one sound belong together, and the ear looks for the place where both are right (pad) (Seen in [groovebox src/ui/tabs/InstrumentTab.tsx](https://github.com/apcanario/groovebox/blob/762b969/src/ui/tabs/InstrumentTab.tsx): `FilterXY()`, cutoff and resonance under one finger)
- Some fingers play at the same time: the height is the note, the side is how bright it is (pad) (Seen in [rdr main.js](https://github.com/apcanario/rdr/blob/db0bd61/main.js): `aim()`, and up to four fingers in touches)
- A finger slides over notes that fit the song, and the main ones of the chord are easier to hit (harmony-pad) (Seen in [groovebox src/ui/harmony.tsx](https://github.com/apcanario/groovebox/blob/762b969/src/ui/harmony.tsx): `HarmonyPad()`, with wide lanes for the root, the third and the fifth of the chord and thin ones for the other notes)

### Not when

- It is one amount, or two that are set one after the other
  
  **Then: [Dial](../parts/dial.md)**. On a pad nobody can hold one amount still while the other one moves.
- Each place is one note with a name, and a hit is short
  
  **Then: [Handpan](../parts/handpan.md)**. There each note is a button that a screen reader finds by its name.
- The two amounts are exact numbers, such as a width and a height
  
  **Then: [Field](../parts/field.md)**. A finger is about 40 px wide.
- The lanes are commands or answers
  
  **Then: [Choice](../parts/choice.md)**. A lane hears a finger that slides through; a command wants one clear tap.
- A person draws a line, or moves a picture
  
  **Then: Nothing here**. The pad knows where a finger is, and keeps no line.

**Other components send you here when**

- One finger sets two amounts at the same time (Rather than [Dial](dial.md): two dials need two fingers)
- One finger sets two amounts that have nothing to do with each other (Rather than [Range slider](range-slider.md): here the one is always the end of the other)
- One finger sets two amounts at the same time (Rather than [Slider](slider.md): two lines need two drags)
- The height of the finger sets a value with no steps (Rather than [Bands](bands.md): a pad gives each place; the bands give nine notes)
- A person draws or drags the lines (Rather than [Bloom](bloom.md): a tap here only picks; it moves nothing)
- A person drags for two values at once (Rather than [Handpan](handpan.md): a field says where a hit landed; it holds no value that stays)

## How to use it

### Forms

- **pad**: A free field for two amounts, such as the tone and the edge of a sound.
- **harmony-pad**: The same field cut into lanes, one for each note: up is the note, right is how it sounds.

### Your app gives

- The sound: the library makes none. In the listener of `partchange`: down starts it, move changes it, up ends it, for each finger by its number. Stop all of them when the pad leaves the page
- Two native ranges, x and y, each with a name and its limits
- One element finger for each finger that the pad takes: one more finger is not heard
- `data-release`: stay (the value stays), home (it goes back), none (a sound that ends with the finger)
- A place with a height: the surface fills it
- For lanes: the notes from low to high with `data-value`, and new lanes when the chord changes. A finger that is held stays where it is

Each example runs as you copy it: alone in an empty page, with `lib/` beside it and no theme.

### A free pad beside the lanes

**Good.** The upper pad keeps its values when the finger goes; the lower one ends its note. That is the whole of `data-release`.

touch-pad.two.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/touch-pad.css">
<style>
/* a theme draws the lanes and the fingers. With no theme these lines do */
[data-el="surface"] { box-shadow: inset 0 0 0 1px; }
[data-focus] [data-el="surface"] { outline: 3px solid; }
[data-el="lane"][data-chosen] { text-decoration: underline; }
[data-el="lane"] { border-top: 1px solid; }
[data-el="lane"][data-hit] { background: #ccc; }
[data-el="finger"][data-down] { position: absolute; left: calc(var(--x) * 100% - 24px); bottom: calc(var(--y) * 100% - 24px); width: 48px; height: 48px; border: 2px solid; border-radius: 50%; }
.marker { position: absolute; left: calc(var(--x) * 100% - 6px); bottom: calc(var(--y) * 100% - 6px); width: 12px; height: 12px; background: currentColor; }
</style>

<div style="height: 220px">
<div data-part="touch-pad" data-el="touch-pad" data-release="stay" aria-label="Filter">
<div data-el="surface">
<i class="marker"></i>
<i data-el="finger"></i>
<span data-el="x-label">Tone</span><span data-el="y-label">Edge</span>
<span class="numbers"><output data-el="x-value">60</output> <output data-el="y-value">20</output></span>
<input data-el="x" type="range" min="0" max="100" value="60">
<input data-el="y" type="range" min="0" max="100" value="20">
</div>
</div>
</div>
<div style="height: 260px">
<div data-part="touch-pad" data-el="touch-pad" data-release="none" aria-label="Five notes">
<div data-el="surface">
<span data-el="lane" data-value="57" data-wide><span data-el="name">A</span></span>
<span data-el="lane" data-value="60"><span data-el="name">C</span></span>
<span data-el="lane" data-value="62"><span data-el="name">D</span></span>
<span data-el="lane" data-value="64" data-wide><span data-el="name">E</span></span>
<span data-el="lane" data-value="67"><span data-el="name">G</span></span>
<i data-el="finger"></i>
<input data-el="x" type="range" min="0" max="100" value="50" aria-label="Loudness">
<input data-el="y" type="range" min="0" max="1" step="any" value="0.1" aria-label="Note">
</div>
</div>
</div>

<script type="module">
import './lib/instruments/touch-pad.js';
import { mount } from './lib/core.js';

const [filter, notes] = document.querySelectorAll('[data-part="touch-pad"]');
let sound, tone, dark, fade, tune = { x: 0.6, y: 0.2 };
const shape = () => { dark.frequency.setTargetAtTime(200 * 2 ** (5 * tune.x), sound.currentTime, 0.02); dark.Q.setTargetAtTime(18 * tune.y, sound.currentTime, 0.02); };
function build() {
  sound = new AudioContext();
  tone = new OscillatorNode(sound, { type: 'sawtooth' });
  dark = new BiquadFilterNode(sound);
  fade = new GainNode(sound, { gain: 0 });
  tone.connect(dark).connect(fade).connect(sound.destination);
  tone.start();
  shape();
}
// this pad keeps its values: the next note has them too
filter.addEventListener('partchange', e => { tune = e.detail.at; if (sound) shape(); });
notes.addEventListener('partchange', e => {
  const { phase, lane, at } = e.detail;
  if (!sound) build();
  sound.resume();
  tone.frequency.setTargetAtTime(440 * 2 ** ((lane - 69) / 12), sound.currentTime, 0.01);
  fade.gain.setTargetAtTime(phase === 'up' ? 0 : 0.05 + 0.15 * at.x, sound.currentTime, phase === 'up' ? 0.15 : 0.01);
});
addEventListener('pointerup', () => sound?.resume());
mount(document);
</script>
```

**The markup alone, with no script**

touch-pad.html:

```html
<div data-part="touch-pad" data-el="touch-pad" aria-label="Filter" data-release="stay">
<div data-el="surface">
<i data-el="finger"></i>
<span data-el="x-label">Tone</span><output data-el="x-value">70</output>
<span data-el="y-label">Edge</span><output data-el="y-value">20</output>
<input data-el="x" type="range" min="0" max="100" value="70">
<input data-el="y" type="range" min="0" max="100" value="20">
</div>
</div>
```

## Get the most out of it

### Words

- Each axis has one word: "Tone", "Edge"
- A lane has the name of its note, and what it is in the chord when that helps: "A · 5th"

### Limits

- Little use yet: two public apps have it, each with code of its own
- A finger on the pad does not scroll the page: leave room beside it on a phone
- On a phone the first touch is silent in a page that has not sounded yet: a browser lets it sound when the finger goes up
- No pressure of a pen or a finger
- The themes are not tested from right to left
- No person has played it with a screen reader

### A menu made of lanes

**Not so.** A finger that slides goes through "Throw away": a lane is not a button.

touch-pad.bad-menu.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/touch-pad.css">
<style>
/* a theme draws the lanes and the fingers. With no theme these lines do */
[data-el="surface"] { box-shadow: inset 0 0 0 1px; }
[data-focus] [data-el="surface"] { outline: 3px solid; }
[data-el="lane"][data-chosen] { text-decoration: underline; }
[data-el="lane"] { border-top: 1px solid; }
[data-el="lane"][data-hit] { background: #ccc; }
[data-el="finger"][data-down] { position: absolute; left: calc(var(--x) * 100% - 24px); bottom: calc(var(--y) * 100% - 24px); width: 48px; height: 48px; border: 2px solid; border-radius: 50%; }
</style>

<div style="height: 240px">
<div data-part="touch-pad" data-el="touch-pad" aria-label="File">
<div data-el="surface">
<span data-el="lane" data-value="throw"><span data-el="name">Throw away</span></span>
<span data-el="lane" data-value="copy"><span data-el="name">Copy</span></span>
<span data-el="lane" data-value="open"><span data-el="name">Open</span></span>
<i data-el="finger"></i>
<input data-el="x" type="range" min="0" max="1" step="any" value="0.5" aria-label="Nothing">
<input data-el="y" type="range" min="0" max="1" step="any" value="0.9" aria-label="Command">
</div>
</div>
</div>
<p></p>

<script type="module">
import './lib/instruments/touch-pad.js';
import { mount } from './lib/core.js';

// each lane that the finger touches on its way counts. Three buttons in a sheet are a menu
document.querySelector('[data-part="touch-pad"]').addEventListener('partchange', e => { if (e.detail.crossed) document.querySelector('p').textContent += ` ${e.detail.lane}`; });
mount(document);
</script>
```

### Beside it

[Dial](../parts/dial.md), [Handpan](../parts/handpan.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | one stop: the axis that had the focus last |
| `ArrowLeft, ArrowRight` | x, one step |
| `ArrowUp, ArrowDown` | y, one step or one lane; the focus goes to the axis that moves |
| `PageUp, PageDown, Shift and an arrow` | ten times as far, or three lanes |
| `Home, End` | the ends of the axis |
| `Enter, Space` | a finger at the place, as long as it is held |

- Each axis is a native range: a screen reader says its name and its value, and can change it
- The keyboard stops one time at the pad, moves both axes, and can hold a finger down
- With lanes the name of the note is said, and not a number
- What two fingers do at the same time, one key at a time cannot do: say it in the help

## What it is made of

### Elements

- **touch-pad**: any element with an `aria-label`; it is the component
- **surface**: where the fingers play. Its box is 0 to 1 of both axes: from the left, and from the foot
- **x, y**: input type=range, one for each axis: its name, min, max, step and value. The attribute value is its home. `data-text`: its words, with {value} in them; the listener of the app can write it in the event
- **finger**: one for each finger that the pad takes; none is one
- **x-label, y-label**: optional: the names; a range with no `aria-label` takes its name from them
- **x-value, y-value**: optional: output, the words of the values
- **lane**: optional, low to high. `data-value`: what the app hears. `data-wide`: it fits the chord, and is as high as three others. `data-at`, on each lane: its place on y, in the units of the range; the theme has it as `--at`, 0 to 1, and the lane goes halfway to the next
- **name**: in a lane: what it is called. It stands over the marks of the fingers
- **chord, now, next**: optional: words of the app

#### It is also

harmony-pad: the same component with lanes. `harmony-pad.html` is its bare markup; a theme draws it in a file of its own

#### Layout

of the library, the same in each theme: the surface 12 px from the edges of the component; over it a line of 40 px for the chord; the lanes from the foot up, over the whole surface. Right and up are more. The name of y is at the top left, the name of x at the foot left, both numbers at the foot right. A target never moves and never changes its size, and nothing goes away from under a finger. A theme decides the material, the colour, the line, the letters, the light and how a finger shows

#### When a finger goes up

- **stay**: `data-release`: the value stays where the finger left it (when there is no attribute, too)
- **home**: the last finger is up: both values go home
- **none**: as stay, and a theme shows no value when no finger is down: a sound that ends with the finger
- **why stay**: rdr ends the note with the finger, groovebox keeps the value. A pad for two values keeps them, as a range does, and one sees where they are; a pad that ends with the finger is a setting of the app. The harmony pad is a note: its markup has none

### States

- **rest**: as it is
- **down**: `data-down` on the component and on each finger that is down, with its `--x` and `--y`, 0 to 1
- **hit**: `data-hit="hand"` on the component and on each lane with a finger in it, or "app" for a value that the app plays
- **value**: `--x` and `--y` on the component, 0 to 1
- **focus**: `data-focus="x"` or "y" on the component: the axis that has the keys. After a tap the range has the focus and there is no mark, until a key: a browser says `:focus-visible` there, for the script moved the focus. With lanes `data-chosen` on the lane that Enter would play
- **off**: `aria-disabled="true"` on the component, or one of the ranges is disabled

### Events

- **`partchange`**: { phase, finger, x, y, at: { x, y }, lane, crossed, by, item } for each move, in the task of the input, before it is shown; `preventDefault()` keeps it from the screen, and a finger that is refused when it comes down is not heard again. phase: down, move, up. finger: 0 and on, the first free number. x, y: in the units and the steps of the ranges; at: 0 to 1, with no steps. In up: the values that it has now, so with another finger down those of that finger. crossed: another lane than at the last event of this finger. by: hand, key, click (a screen reader) or app (the lanes are new, and the finger that is held is in another one)

#### Calls

- **place(part, x, y)**: a value of the app itself: drawn, and no event; while a hand is on the pad nothing happens. `place(part)`: the app is done
- **wear(part, look)**: the drawing of a theme: { move(part, finger, detail, still), frame(part, fingers, still, now) }, both optional; frame gives back true while something still moves; gives back `off()`
- **`fingersOf(part)`, `lanesOf(part)`, `isStill(part)`**: for a theme

```js
import { isStill, lanesOf, fingersOf, wear, place } from './lib/instruments/touch-pad.js';
```

### Rules

#### The library never

- makes a sound or knows a chord
- makes a node
- runs a frame when no finger is down and the drawing is at rest

#### The library writes

- `role="group"`, when the app has no other
- `data-focus` on the component
- tabindex, `aria-valuetext` and the value of the ranges, `aria-orientation` of y
- `aria-live="off"` on the values
- `--x` and `--y` on the component and on a finger

#### When your app draws the state (data-controlled)

`data-controlled`: the library shows nothing and writes no value; the app calls `place()` after it

#### A theme draws

- the ground of the surface and of each lane, with no box of its own for them
- each finger that is down, seen round a thumb and quiet: with all fingers down and fast drags no line, no name and no number is covered, and no trail fills the pad
- the value at rest, where it stays
- the lane that is hit
- a value of the app, where it is another thing than a hand
- a focus mark with 3:1, and which axis has it
- off
- all of it with less motion: nothing goes from place to place by itself

### Status

- **State**: (Done)
- **Since**: [`7b3d78c`](https://github.com/apcanario/toolkit/commit/7b3d78c), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/rdr at 95e9adf, `index.html`:261-288, `screen.js`:75 (up to four fingers, the nearest note); https://github.com/apcanario/groovebox at 807c215, src/ui/components.tsx:259 (XYPad: one finger, the value stays), src/ui/harmony.tsx:53 and src/ui/harmonyPad.ts (lanes, a finger that is held when the chord changes, the end of a pad that goes away)

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
