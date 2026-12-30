[Music](../components.md#music)

# Strip

(Done)

A low ruler that shows which notes, or other values on one scale, are held now.

It works, each theme draws it, and no change is planned.

## The component

### Three voices that move

**Good.** One sees and hears the same three notes, and a list has their names.

strip.voices.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/instruments.css">
<link rel="stylesheet" href="./lib/instruments/strip.css">

<div data-part="strip" data-el="strip" aria-label="The notes that sound">
<canvas aria-hidden="true" style="position: absolute; inset: 0; width: 100%; height: 100%"></canvas>
<ul data-el="notes" role="list">
<li>Voice 1 <span data-el="note"></span></li>
<li>Voice 2 <span data-el="note"></span></li>
<li>Voice 3 <span data-el="note"></span></li>
</ul>
</div>
<button type="button">Play</button>

<script type="module">
import { feed, wear, draw } from './lib/instruments/strip.js';
import { mount } from './lib/core.js';

// the canvas has the size of its box
const canvas = document.querySelector('canvas'), g = canvas.getContext('2d');
const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight, k = devicePixelRatio; if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k)) { canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); } g.setTransform(k, 0, 0, k, 0, 0); return { w, h }; };
const sound = new AudioContext(), part = document.querySelector('[data-part="strip"]'), CHORD = [0, 4, 7];
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], name = step => NAMES[step % 12] + (Math.floor(step / 12) - 1);
// three voices that go slowly round the notes of C major
const notes = () => [48, 60, 67].map((note, voice) => note + 2 * Math.sin(sound.currentTime / 3 + voice)), hz = note => 440 * 2 ** ((note - 69) / 12);
const loud = new GainNode(sound, { gain: 0.08 }), voices = notes().map(note => new OscillatorNode(sound, { type: 'triangle', frequency: hz(note) }));
loud.connect(sound.destination);
for (const voice of voices) voice.connect(loud);
let begun = false;
document.querySelector('button').addEventListener('click', () => { sound.resume(); if (!begun) voices.forEach(voice => voice.start()); begun = true; });
feed(part, () => ({ ...size(), low: 45, high: 72, notes: notes(), on: step => CHORD.includes(step % 12), name }));
wear(part, { frame(_, view) {
  g.clearRect(0, 0, view.w, view.h);
  g.fillStyle = '#888'; for (const tick of view.ticks) g.fillRect(tick.x, tick.on ? 4 : 10, 1, tick.on ? 20 : 8);
  g.fillStyle = '#000'; for (const note of view.notes) g.fillRect(note.x - 4, 10, 8, 8);
} });
const frame = () => { notes().forEach((note, i) => { voices[i].frequency.value = hz(note); }); draw(part); requestAnimationFrame(frame); };
frame();
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Strip from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py strip --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`draw/ink.js`](../try/lib/draw/ink.js)
- [`draw/strip-ink.js`](../try/lib/draw/strip-ink.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/strip.js`](../try/lib/instruments/strip.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/strip.css`](../try/lib/instruments/strip.css)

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

- More values on one scale move slowly, and one wants to see them side by side (Seen in [rdr screen.js](https://github.com/apcanario/rdr/blob/db0bd61/screen.js): the pad strip at the end of `draw()`, eight voices and a bass on one ruler)
- Some steps of the scale are the right ones at this moment (Seen in [rdr screen.js](https://github.com/apcanario/rdr/blob/db0bd61/screen.js): the pad strip at the end of `draw()`, where the notes of the chord are taller)

### Not when

- It is one level
  
  **Then: [Meter](../parts/meter.md)**. A meter has a peak and a word for the level.
- A person sets the values
  
  **Then: [Dial](../parts/dial.md)**. Nobody can touch a strip.
- One must see where the values go next
  
  **Then: [Bloom](../parts/bloom.md)**. A strip has no time.

**Other components send you here when**

- It is some notes on one scale (Rather than [Meter](meter.md): a meter has one level, and a strip has a place for each note)
- Only the values of this moment count (Rather than [Bloom](bloom.md): a strip has no time)

## How to use it

### Your app gives

- The frame: call `draw(part)` in it, for the component never draws by itself
- The height of each value now, and which steps are marked
- A name for the strip and for each item, and the name of a step

**The markup alone, with no script**

strip.html:

```html
<div data-part="strip" data-el="strip" aria-label="The notes that sound">
<ul data-el="notes" role="list">
<li data-el="entry">Voice 1 <span data-el="note">C3</span></li>
<li data-el="entry">Voice 2 <span data-el="note">E3</span></li>
<li data-el="entry">Voice 3 <span data-el="note">A3</span></li>
<li data-el="entry">Voice 4 <span data-el="note">D4</span></li>
<li data-el="entry" data-other>Bass <span data-el="note">A1</span></li>
</ul>
</div>
```

## Get the most out of it

### Words

- An item says which one it is ("Voice 1", "Bass"), and the library writes the note after it
- A note is short: a letter and its octave

### Limits

- Values that lie on one place cover each other
- The ruler gets longer when a value goes outside, so the ticks can move

### A strip that tells each change

**Not so.** A live region talks over the music without an end.

strip.live.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/instruments.css">
<link rel="stylesheet" href="./lib/instruments/strip.css">

<div data-part="strip" data-el="strip" aria-label="The notes that sound">
<ul data-el="notes" role="list" aria-live="polite">
<li>Voice 1 <span data-el="note"></span></li>
<li>Voice 2 <span data-el="note"></span></li>
</ul>
</div>

<script type="module">
import { feed, draw } from './lib/instruments/strip.js';
import { mount } from './lib/core.js';

// each new note is read out, over the one before, and it never stops
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], name = step => NAMES[step % 12] + (Math.floor(step / 12) - 1);
const part = document.querySelector('[data-part="strip"]');
feed(part, () => ({ w: 300, h: 28, low: 45, high: 72, notes: [48, 60].map(note => note + performance.now() / 1000 % 12), name }));
setInterval(() => draw(part), 100);
mount(document);
</script>
```

### Beside it

[Radar](../parts/radar.md), [Bloom](../parts/bloom.md), [Meter](../parts/meter.md)

## Keys and access

- A screen reader finds the notes in a list when it looks, and is never told of a change
- The words are at most a second old
- Nothing on it can be touched or has the focus

## What it is made of

### Elements

- **strip**: any element with an `aria-label`; it is the component
- **notes**: a list, one item for each note, with a name of the app in it ("Voice 1")
- **note**: in an item: the library writes the name of the note that it has now
- **entry**: optional: the li of a note, for a page that dresses the component. `data-other` on it: a note of another kind, as the bass; a theme draws it in another form

#### Layout

`strip.css`, the same in each theme: 28 px high, low is left, high is right, 10 px stay free at both ends, and the ruler goes 3 steps past the lowest and the highest. Nobody can touch it: a finger on it scrolls the page

#### Data

- **w, h**: the size of the drawing
- **low, high**: the ends of the ruler; it gets longer when a note is outside
- **notes**: the height of each note now, in half steps; a part of a step is allowed
- **`on(step)`**: a function: is this step marked, as the notes of a chord are
- **`name(step)`**: a function: the words of a step ("A2"). None: the list is not written

#### View

- **w, h**: the size
- **ticks**: { step, x, on } for each whole step
- **notes**: { value, i, x } for each note, in the order of the data

### States

- **one state**: a strip only shows

### Events

None.

#### Calls

- **feed(part, ask)**: `ask()` gives the data. It is asked at each `draw()`
- **wear(part, look)**: the drawing of a theme: { frame(part, view, still, now) }; gives back `off()`
- **draw(part, now)**: draws now, one time, and writes the words that are new. The app calls it in its own frame. Nothing runs by itself
- **`isStill(part)`**: for a theme

```js
import { isStill, wear, feed, draw } from './lib/instruments/strip.js';
```

### Rules

#### The library never

- listens to a sound
- knows the name of a note
- makes a node
- runs a frame

#### The library writes

- `role="group"`, when the app has no other
- the words of the notes: at once, then one time in a second at the most. It is no live region: nobody is told

#### When your app draws the state (data-controlled)

`data-controlled`: the library writes no words

#### A theme draws

- the ruler, and the steps that are marked, with no colour alone
- each note, and one that is another kind than the others
- all of it with less motion: `still` is told to the theme

### Status

- **State**: (Done)
- **Since**: [`76e91f4`](https://github.com/apcanario/toolkit/commit/76e91f4), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)
- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/rdr at db0bd61: `screen.js`:141-147 (the ruler, the taller marks of the chord, a mark for each voice). Of the library: the words, and the data

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
