[Feedback and status](../components.md#feedback-and-status)

# Breath ring

(Done)

A ring that grows and shrinks with a breath, with the word of the phase in its middle.

It works, each theme draws it, and no change is planned.

## The component

### A ring with a word and the time left

**Good.** One command at a time, and an end that a person can see.

breath-ring.card.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/breath-ring.css">

<style>[data-part="breath-ring"] [data-el="ring"] { border: 2px solid; background: none; } [data-part="breath-ring"] { font: 1.5rem/1.2 system-ui; }</style>
<div style="height: 360px; container-type: size">
<div data-part="breath-ring" data-el="breath-ring">
<button type="button" data-el="ring" aria-label="Stop"></button>
<b data-el="word" aria-live="polite">in</b>
<span data-el="text">Unwind · 4:32 left</span>
</div>
</div>

<script type="module">
import { follow } from './lib/instruments/breath-ring.js';
import { mount } from './lib/core.js';

// the clock of the app: four seconds in, six out, for five minutes
const part = document.querySelector('[data-part="breath-ring"]'), began = performance.now();
follow(part, () => {
  const t = (performance.now() - began) / 1000, at = t % 10, left = Math.max(0, 300 - t);
  if (!left) return { text: 'Unwind' };
  return { at: at < 4 ? at / 4 : 1 - (at - 4) / 6, key: `${Math.floor(t / 10)}:${at < 4 ? 0 : 1}`, word: at < 4 ? 'in' : 'out', text: `Unwind · ${Math.floor(left / 60)}:${String(Math.ceil(left % 60) % 60).padStart(2, '0')} left`, run: 1 };
});
part.addEventListener('partchange', () => navigator.vibrate?.(15));
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Breath ring from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py breath-ring --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`instruments/breath-ring.js`](../try/lib/instruments/breath-ring.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/breath-ring.css`](../try/lib/instruments/breath-ring.css)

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

- A person follows a pace with the eyes: in, hold, out (Seen in [esc engine/main.js](https://github.com/apcanario/esc/blob/070c8f4/engine/main.js): `guide()`)
- The pace has an end, and the time left is said under the ring (Seen in [esc engine/main.js](https://github.com/apcanario/esc/blob/070c8f4/engine/main.js): `guide()` and `endSession()`)
- The breath is a quiet sign beside the main thing, and nobody must follow it (Seen in [esc engine/main.js](https://github.com/apcanario/esc/blob/070c8f4/engine/main.js): `breathe()`)

### Not when

- It shows how much of a task is done
  
  **Then: Nothing here**. A ring that goes back and forth says a rhythm, not an amount; the native progress element says an amount.
- It shows a level of sound
  
  **Then: [Meter](../parts/meter.md)**. A meter holds a peak and is never said aloud.
- A person sets a value by turning
  
  **Then: [Dial](../parts/dial.md)**. Nothing here is set: the ring is read.
- The drawing of the breath is a picture on a canvas
  
  **Then: [Scenes](../parts/scenes.md)**. A scene takes the same number from the app, and draws what it likes.

**Other components send you here when**

- A person follows a pace: in, hold, out (Rather than [Meter](meter.md): a meter shows how loud it is and is never said aloud; a ring shows where a breath is, with its word)
- One number of a breath is all that is shown (Rather than [Scenes](scenes.md): a ring is one element and one custom property)

## How to use it

### Forms

- **halo**: A thin ring round another thing that is larger while a person breathes in and smaller while they breathe out, with no word.

### Your app gives

- The clock: where the breath is, from 0 to 1, and which phase
- The words of the phases, in the form of a command: "in", "hold", "out"
- The line under the ring
- What a tap on the ring does, and its name
- A vibration at a new phase, if it wants one

Each example runs as you copy it: alone in an empty page, with `lib/` beside it and no theme.

### A quiet ring round another thing

**Good.** No word and no touch: it is beside the main thing.

breath-ring.quiet.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/breath-ring.css">

<style>[data-form="halo"] { width: 200px; height: 200px; border: 1px solid; opacity: .2; transform: scale(.96); } [data-form="halo"][data-phase="in"] { opacity: .6; transform: scale(1.07); transition: transform 4s ease-in-out, opacity 4s; } [data-form="halo"][data-phase="out"] { opacity: .2; transform: scale(.96); transition: transform 6s ease-in-out, opacity 6s; }</style>
<div style="height: 260px; display: grid; place-items: center">
<div data-part="breath-ring" data-el="breath-ring" data-form="halo" aria-hidden="true"></div>
</div>

<script type="module">
import { phase } from './lib/instruments/breath-ring.js';
import { mount } from './lib/core.js';

// the app says each phase at its time: four seconds in, six out
const part = document.querySelector('[data-part="breath-ring"]');
const breathe = () => { phase(part, 'in'); setTimeout(() => phase(part, 'out'), 4000); };
breathe(); setInterval(breathe, 10000);
mount(document);
</script>
```

**The markup alone, with no script**

breath-ring.html:

```html
<div data-part="breath-ring" data-el="breath-ring">
<button type="button" data-el="ring" aria-label="Stop"></button>
<b data-el="word" aria-live="polite">in</b>
<span data-el="text">Unwind · 4:32 left</span>
</div>
```

## Get the most out of it

### Words

- One or two words for a phase
- The line under the ring says what runs and how long it still runs
- No health claim in a word

### Limits

- One app has it: esc
- Not tested: a screen reader over ten minutes of words
- The halo of esc moves in 4 s and 6 s whatever the pattern is: the times are in its theme, and the component gives no length of a phase yet
- The box must be a size container: the layout reads its width and height

### A ring as a loading sign

**Not so.** It says that something comes and goes: a person cannot read 62 % from it.

breath-ring.bad-progress.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/breath-ring.css">

<style>[data-part="breath-ring"] [data-el="ring"] { border: 2px solid; background: none; } [data-part="breath-ring"] { font: 1.5rem/1.2 system-ui; }</style>
<div style="height: 360px; container-type: size">
<div data-part="breath-ring" data-el="breath-ring">
<button type="button" data-el="ring" aria-label="Cancel"></button>
<b data-el="word" aria-live="polite">Loading</b>
<span data-el="text">62 %</span>
</div>
</div>

<script type="module">
import { follow } from './lib/instruments/breath-ring.js';
import { mount } from './lib/core.js';

// a task that is 62 % done, shown as a ring that goes back and forth: nobody reads an amount from it
const began = performance.now();
follow(document.querySelector('[data-part="breath-ring"]'), () => ({ at: 0.5 + 0.5 * Math.sin((performance.now() - began) / 600), key: 'load', word: 'Loading', text: '62 %', run: 1 }));
mount(document);
</script>
```

### Beside it

[Meter](../parts/meter.md), [Scenes](../parts/scenes.md), [Dial](../parts/dial.md)

## Keys and access

- The word is a live region: a screen reader says each new phase, and waits for what it says now
- The ring moves also for a person who wants less motion: the move is the message, it is slow, and it is one thing in one place
- The halo says nothing to a screen reader

## What it is made of

### Elements

- **breath-ring**: any element in a box that is a size container; it is the component. `data-form="halo"`: the small form, the component is the ring and has no element in it
- **ring**: optional, for the small form has none: there the component itself is the ring. Else each breath ring has it. A button with a name, when a tap on it does something: the click is native and the app's
- **word**: optional: the word of the phase. It is a live region
- **text**: optional: a line of the app, as its name and the time left

#### It is also

halo: the same component with `data-form="halo"`. `halo.html` is its bare markup

#### Layout

`breath-ring.css`, the same in each theme: the ring in the middle, as wide as the smaller side of the box at `--at`: 1 and half of that at `--at`: 0, moved with a transform; the word in the middle, the line under it. The halo has its place and its size from the app

### States

- **rest**: `--at`: 0 on the ring, no word
- **runs**: `--at` on the ring, 0 to 1, in steps of 0.0002; the word of the phase
- **halo: phase**: `data-phase="in"`, "out" or "hold" on the component; none at rest
- **focus**: `ring:focus-visible`
- **pressed**: of the theme, as a button

### Events

- **`partchange`**: { phase, word } at each new phase of a run, in the frame that shows it, before the word is written. Not for the first phase of a run. phase: the key that the app gave
- **click**: native, on the ring

#### Calls

- **follow(part, read)**: the clock of the app, and a look at it now. `read()` gives { at, key, word, text, run } while the breath runs: at 0 to 1, key a name of the phase that differs from the last one, run a value that changes when a new run begins. At rest it gives { text }. The app calls `follow()` again at each change of its own state: a ring at rest reads then, a ring that runs goes on
- **phase(part, kind)**: the halo: the phase that begins now; null: rest

```js
import { follow, phase } from './lib/instruments/breath-ring.js';
```

### Rules

#### The library never

- has a clock, a pattern or a length of a breath
- writes a word that the app did not give
- vibrates
- runs a frame at rest
- costs a layout in a frame: it writes one custom property

#### The library writes

- `--at` on the ring
- the text of word and of text, only when it is new; a word of a new phase is written also when it is the same word
- `aria-live="polite"` on word
- `data-phase` on a halo

#### When your app draws the state (data-controlled)

`data-controlled` changes nothing: the app gives each value already

#### A theme draws

- the ring: a line, a material, a light, with no place and no size of its own
- the type of the word and of the line
- the ring under a finger, when it is a button, and its focus mark with 3:1
- the halo: how it looks in each phase, and how long the way there is (a transition)
- all of it with less motion: the ring still grows and shrinks, for that is what it says; nothing else moves

### Status

- **State**: (Done)
- **Since**: [`014954e`](https://github.com/apcanario/toolkit/commit/014954e), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/esc at 070c8f4, `engine/main.js`: `guide()` (the ring, the word, the time left, the vibration of a phase) and `breathe()` (the halo); `style.css`:93-109 and :46-48. The maths of the breath are `engine/breath.js` there, and stay in the app

## Themes

- **Drawn in**: minimal, esc, ram, wado, rdr, academy, rstr, rlx, grv, portfolio, rcl, fantasy, scifi, eightbit, tube

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
