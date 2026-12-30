[Feedback and status](../components.md#feedback-and-status)

# Meter

(Needs an update)

How loud it is now, and how loud it was a moment ago: a column that only the app moves.

It works, and it has a known fault or a planned change: the first of its [limits](#limits) says it.

## The component

### A voice, its fader and its meter

**Good.** The fader changes what sounds, and the meter shows what is left of it: one sees both ends of the same thing.

meter.channel.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/dial.css">
<link rel="stylesheet" href="./lib/instruments/meter.css">
<style>
/* a theme draws both. With no theme these lines do */
[data-el="surface"], [data-part="meter"] { border: 1px solid; }
[data-thumb], [data-el="level"] { background: #555; }
[data-el="peak"] { background: #e07000; }
[data-focus] [data-el="surface"] { outline: 3px solid; }
[aria-pressed="true"] { font-weight: bold; box-shadow: inset 0 0 0 2px; }
</style>

<div style="height: 300px">
<div data-part="dial" data-el="dial" data-form="fader" data-text="{value} %">
<span data-el="label">Pulse</span>
<output data-el="value">60 %</output>
<div data-el="surface"><i data-thumb></i><input data-el="input" type="range" min="0" max="100" value="60" autocomplete="off"></div>
<div data-part="meter" data-el="meter" aria-label="Level of the pulse"><i data-el="level"></i><i data-el="peak"></i></div>
</div>
</div>
<button type="button" data-part="button" data-el="button" id="play" aria-pressed="false">Play</button>

<script type="module">
import './lib/button.js';
import './lib/instruments/dial.js';
import { level } from './lib/instruments/meter.js';
import { mount } from './lib/core.js';

const fader = document.querySelector('[data-part="dial"]'), meter = document.querySelector('[data-part="meter"]');
let sound, out, ear, clock, frame, at = 0.6, held = -48;
function build() {
  sound = new AudioContext();
  out = new GainNode(sound, { gain: at ** 2 });
  ear = new AnalyserNode(sound, { fftSize: 1024 });
  out.connect(ear).connect(sound.destination);
}
function pulse() {
  const start = sound.currentTime, tone = new OscillatorNode(sound, { type: 'triangle', frequency: 110 }), fade = new GainNode(sound, { gain: 0.9 });
  fade.gain.exponentialRampToValueAtTime(0.001, start + 0.5);
  tone.connect(fade).connect(out);
  tone.start(start);
  tone.stop(start + 0.5);
}
// the loudest sample of the last 20 ms, in decibels: -48 dB is the foot of the column, 0 dB is its top
function look() {
  const wave = new Float32Array(ear.fftSize);
  ear.getFloatTimeDomainData(wave);
  const loud = 20 * Math.log10(Math.max(1e-5, ...wave.map(Math.abs)));
  // the words fall slowly: between two pulses a screen reader must not hear "quiet"
  held = clock ? Math.max(loud, held - 0.2) : loud;
  level(meter, 1 + loud / 48, held > -48 ? `${Math.round(held)} dB` : 'quiet');
  if (clock || loud > -48) frame = requestAnimationFrame(look); // it goes on until the last pulse is gone
}
// the square of the place: half way up sounds half as loud, about
fader.addEventListener('partchange', e => { at = e.detail.at; if (sound) out.gain.setTargetAtTime(at ** 2, sound.currentTime, 0.02); });
document.querySelector('#play').addEventListener('partchange', e => {
  if (!sound) build();
  sound.resume();
  clearInterval(clock);
  cancelAnimationFrame(frame);
  clock = e.detail.on ? setInterval(pulse, 600) : 0;
  if (clock) pulse();
  look();
});
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Meter from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button and Dial come too: the examples have them. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py meter button dial --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
- [`instruments/dial.js`](../try/lib/instruments/dial.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/meter.js`](../try/lib/instruments/meter.js)
- [`strokes.js`](../try/lib/strokes.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/dial.css`](../try/lib/instruments/dial.css)
- [`instruments/meter.css`](../try/lib/instruments/meter.css)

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

- A person sets a level and must see what comes through (Seen in [groovebox src/ui/components.tsx](https://github.com/apcanario/groovebox/blob/762b969/src/ui/components.tsx): `Fader()`, with .fmeter beside the fill of the track)
- All voices together must stay under the most (Seen in [groovebox src/ui/components.tsx](https://github.com/apcanario/groovebox/blob/762b969/src/ui/components.tsx): `Meter()`, "Master level", with a line at the peak)

### Not when

- A person sets it and sees it sound
  
  **Then: [Dial: fader](../parts/dial.md#forms)**. The fader has a place for this meter beside its track.
- A person sets the value
  
  **Then: [Slider](../parts/slider.md)**. A meter takes no finger and no key.
- It shows how far the work is
  
  **Then: [Progress](../parts/progress.md)**. Work goes one way, to its end; a meter goes up and falls many times in a second.
- It is a fact that seldom changes: how full a disk is
  
  **Then: [Used space](../parts/used-space.md)**. It has the number in words and says when it gets tight; a meter is never said aloud.
- A person reads the exact number
  
  **Then: Nothing here**. Write the number in words: nobody reads a number from a column that moves.
- It is some notes on one scale
  
  **Then: [Strip](../parts/strip.md)**. A meter has one level, and a strip has a place for each note.
- A person follows a pace: in, hold, out
  
  **Then: [Breath ring](../parts/breath-ring.md)**. A meter shows how loud it is and is never said aloud; a ring shows where a breath is, with its word.

**Other components send you here when**

- It shows how loud something is, and nobody sets it (Rather than [Dial](dial.md): a dial asks for a finger)
- It shows how loud something is, and nobody sets it (Rather than [Slider](slider.md): a line with a thumb asks for a finger)
- It shows a level of sound (Rather than [Breath ring](breath-ring.md): a meter holds a peak and is never said aloud)
- It shows how loud a thing is (Rather than [Progress](progress.md): a job goes one way, to its end; a level goes up and falls)
- It shows how loud it is now (Rather than [Used space](used-space.md): that one moves many times in a second and keeps the peak)
- It is a level that moves with the sound (Rather than [Scenes](scenes.md): a meter costs no canvas and has a value that a screen reader finds)
- It is one level (Rather than [Strip](strip.md): a meter has a peak and a word for the level)

## How to use it

### Your app gives

- The number: level(part, value, words), 0 to 1, as often as the sound is measured. The component listens to no sound
- A value that the ear agrees with: decibels put on 0 to 1, and not the sample itself. From -48 dB to 0 dB is a good start
- The words of each number, as it is then: a screen reader gets those of the loudest number of the last second, so a beat is not told as silence
- A last level(part, 0) when the sound stops, or the column stays up
- A name (`aria-label`), and the words of the value: "-6 dB"
- A size: alone it has none. Beside a fader the layout gives it one

**The markup alone, with no script**

meter.html:

```html
<div data-part="meter" data-el="meter" aria-label="Level"><i data-el="level"></i><i data-el="peak"></i></div>
```

## Get the most out of it

### Words

- The name says what sounds: "Level of the bass"
- The words of the value have the unit

### Limits

- It stands up: there is no layout for one that lies flat
- Little use yet: one public app has it, with code of its own
- No scale with numbers, and no mark for "too loud"
- One column: for left and right take two
- The themes draw it beside a fader. Alone it has the drawing, and the app gives the size
- No person has tested it with a screen reader

### A file that loads

**Not so.** The peak falls behind the column and nobody hears that the file is there: progress is made for it.

meter.bad-load.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/meter.css">
<style>
[data-part="meter"] { width: 24px; height: 160px; border: 1px solid; }
[data-el="level"] { background: #555; }
[data-el="peak"] { background: #e07000; }
</style>

<div data-part="meter" data-el="meter" aria-label="Loading"><i data-el="level"></i><i data-el="peak"></i></div>

<script type="module">
import { level } from './lib/instruments/meter.js';
import { mount } from './lib/core.js';

mount(document);
// <progress max="100" value="40"> says how far it is, and that it goes to an end
let done = 0;
const load = setInterval(() => { level(document.querySelector('[data-part="meter"]'), done += 0.05); if (done >= 1) clearInterval(load); }, 200);
</script>
```

### Beside it

[Dial](../parts/dial.md), [Slider](../parts/slider.md), [Used space](../parts/used-space.md)

## Keys and access

- A screen reader finds the level and its words when a person goes there. It is never told of a change: it would never stop
- With less motion the column moves five times in a second, and the peak does not fall slowly
- Too loud must be said in words too: the component has no state for it

## What it is made of

### Elements

- **meter**: any element with an `aria-label`; it is the component. `data-still`: less motion
- **level**: the whole column: one sees what is under the level
- **peak**: a line at the highest level of the last second

#### Layout

`meter.css`: both are cut or moved, never sized. The size of the component is of the app, or of `dial.css` beside a fader

### States

- **rest**: `--level`: 0, `--peak`: 0
- **level**: `--level`, 0 to 1
- **peak**: `--peak`, 0 to 1: it stays for 1 s, then it falls nine tenths of the whole in a second

### Events

None.

#### Calls

- **level(part, value, words)**: what sounds now, 0 to 1, as often as the app likes. It is drawn in the next frame; of more numbers in one frame the highest counts. words: what a screen reader finds, as "-6 dB"

```js
import { level } from './lib/instruments/meter.js';
```

### Rules

#### The library never

- listens to a sound
- costs a layout
- runs a frame when all is quiet

#### The library writes

- `role="meter"` with its limits
- `--level` and `--peak`
- `aria-valuenow` and `aria-valuetext`, one time in a second at the most, and at rest. It is no live region: nobody is told

#### When your app draws the state (data-controlled)

`data-controlled`: the app draws it

#### A theme draws

- the ground of the column, the level and the peak, with nothing that needs a new size

### Status

- **State**: (Needs an update)
- **Since**: [`f35c960`](https://github.com/apcanario/toolkit/commit/f35c960), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/groovebox at 617f681: src/ui/components.tsx:360 and :578, src/ui/motion.ts. The held peak that falls is of the library

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
