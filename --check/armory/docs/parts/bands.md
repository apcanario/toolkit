[Music](../components.md#music)

# Bands

(Done)

The notes of one scale as a strip of wide fields, low at the foot, that a person plays with a finger that slides.

It works, each theme draws it, and no change is planned.

## The component

### Nine notes, low at the foot

**Good.** One scale, wide fields, the lowest note largest, and some lines that make a tone: it sounds when it is copied.

bands.sound.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/bands.css">

<style>[data-part="bands"] [data-el="field"] { border: 1px solid; background: none; } [data-part="bands"] [data-el="field"][data-hit] { background: Highlight; }</style>
<div style="height: 480px; display: grid">
<div data-part="bands" data-el="bands" aria-label="Handpan, D Kurd, as a strip">
<button data-el="field" type="button" value="69" aria-keyshortcuts="9"><span data-el="note">A</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="67" aria-keyshortcuts="8"><span data-el="note">G</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="65" aria-keyshortcuts="7"><span data-el="note">F</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="64" aria-keyshortcuts="6"><span data-el="note">E</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="62" aria-keyshortcuts="5"><span data-el="note">D</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="60" aria-keyshortcuts="4"><span data-el="note">C</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="58" aria-keyshortcuts="3"><span data-el="note">B♭</span><span data-el="octave">3</span></button>
<button data-el="field" type="button" value="57" aria-keyshortcuts="2"><span data-el="note">A</span><span data-el="octave">3</span></button>
<button data-el="field" type="button" value="50" aria-keyshortcuts="1"><span data-el="note">D</span><span data-el="octave">3</span></button>
</div>
</div>

<script type="module">
import './lib/instruments/bands.js';
import { mount } from './lib/core.js';

const strip = document.querySelector('[data-part="bands"]'), sound = new AudioContext();
// a phone lets a page sound when a finger goes up, not when it comes down
addEventListener('pointerup', () => sound.resume());
strip.addEventListener('partchange', e => {
  sound.resume();
  const { value, strength } = e.detail, pitch = 440 * 2 ** ((value - 69) / 12), start = sound.currentTime;
  for (const [times, level, seconds] of [[1, 0.3, 3], [2, 0.12, 2], [3, 0.08, 1.2]]) {
    const tone = new OscillatorNode(sound, { frequency: pitch * times }), fade = new GainNode(sound, { gain: 0 });
    fade.gain.setValueAtTime(0, start);
    fade.gain.linearRampToValueAtTime(level * strength, start + 0.005);
    fade.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    tone.connect(fade).connect(sound.destination);
    tone.start(start);
    tone.stop(start + seconds);
  }
});
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Bands from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py bands --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`instruments/bands.js`](../try/lib/instruments/bands.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`strokes.js`](../try/lib/strokes.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/bands.css`](../try/lib/instruments/bands.css)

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

- A person plays runs of notes with one finger, and need not aim (Seen in [esc engine/main.js](https://github.com/apcanario/esc/blob/070c8f4/engine/main.js): `buildPan()`, the slide view)
- The app plays too, and shows its notes on the same fields (Seen in [esc engine/main.js](https://github.com/apcanario/esc/blob/070c8f4/engine/main.js): `flash()`)

### Not when

- Each note is hit on its own, as on the instrument
  
  **Then: [Handpan](../parts/handpan.md)**. The round pan has the places of the real one; the strip is for a slide.
- The height of the finger sets a value with no steps
  
  **Then: [Touch pad](../parts/touch-pad.md)**. A pad gives each place; the bands give nine notes.
- The fields are choices that stay
  
  **Then: [Choice](../parts/choice.md)**. A hit is not a choice: nothing stays chosen.
- One value is set by a drag up and down
  
  **Then: [Dial](../parts/dial.md)**. A fader keeps its value; a band sounds and is gone.

**Other components send you here when**

- A person plays runs of notes with one finger that slides, and need not aim (Rather than [Handpan](handpan.md): the places of the round pan are for single hits; the strip has wide fields in the order of the notes)

## How to use it

### Your app gives

- The sound: the library makes none. In the listener of `partchange`, play the note of `e.detail.value` at `e.detail.strength`
- The notes, high to low, as buttons with a value and a name
- A name for the instrument with its scale
- A way to start the sound on the first touch (engines/sound-start)

**The markup alone, with no script**

bands.html:

```html
<div data-part="bands" data-el="bands" aria-label="Handpan, D Kurd, as a strip">
<button data-el="field" type="button" value="69" aria-keyshortcuts="9"><span data-el="note">A</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="67" aria-keyshortcuts="8"><span data-el="note">G</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="65" aria-keyshortcuts="7"><span data-el="note">F</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="64" aria-keyshortcuts="6"><span data-el="note">E</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="62" aria-keyshortcuts="5"><span data-el="note">D</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="60" aria-keyshortcuts="4"><span data-el="note">C</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="58" aria-keyshortcuts="3"><span data-el="note">B♭</span><span data-el="octave">3</span></button>
<button data-el="field" type="button" value="57" aria-keyshortcuts="2"><span data-el="note">A</span><span data-el="octave">3</span></button>
<button data-el="field" type="button" value="50" aria-keyshortcuts="1"><span data-el="note">D</span><span data-el="octave">3</span></button>
</div>
```

## Get the most out of it

### Words

- A field has the name of its note and its octave: they are what a screen reader says
- No word in a field other than its name

### Limits

- One app has it: esc. In that app, and not in this component, the fields are no buttons yet: no key and no screen reader reaches them (they wait with the round pan for one decision)
- A finger that comes down between two fields plays nothing until it comes down again: as in esc; the handpan of the library holds such a finger
- Each button of a mouse plays
- A theme that gives a field a border or a padding up and down makes the last field a little less than one and a half times as high: the shares are of the room that is left
- The strength is .75 always: a pen does not say how hard
- The same notes are also a form of the handpan: one component with two layouts can be right, when the gestures of the two are made one

### A menu made of bands

**Not so.** A finger that slides over a menu starts each entry on the way.

bands.bad-menu.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/bands.css">

<style>[data-part="bands"] [data-el="field"] { border: 1px solid; background: none; } [data-part="bands"] [data-el="field"][data-hit] { background: Highlight; }</style>
<div style="height: 240px; display: grid">
<div data-part="bands" data-el="bands" aria-label="Menu">
<button data-el="field" type="button" value="new">New</button>
<button data-el="field" type="button" value="open">Open</button>
<button data-el="field" type="button" value="save">Save</button>
</div>
</div>
<p>Started: <output></output></p>

<script type="module">
import './lib/instruments/bands.js';
import { mount } from './lib/core.js';

// a finger that slides over the menu starts each entry on its way
document.querySelector('[data-part="bands"]').addEventListener('partchange', e => { document.querySelector('output').value += ` ${e.detail.value}`; });
mount(document);
</script>
```

### Beside it

[Handpan](../parts/handpan.md), [Touch pad](../parts/touch-pad.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | one stop |
| `ArrowUp, ArrowRight` | the next note up |
| `ArrowDown, ArrowLeft` | the next note down |
| `Home, End` | the lowest, the highest |
| `Enter, Space` | hits; held it does not repeat |

- Each field is a native button with its note as its name, so a switch or a screen reader can play it
- The keyboard stops one time at the strip, and plays all of it
- With less motion nothing goes from place to place; a hit is light only

## What it is made of

### Elements

- **bands**: any element with an `aria-label`; it is the component. `data-still`: less motion. `data-ring`: how long a hit is seen, in seconds
- **field**: button, one for each note, high to low: the last one is the lowest and stands at the foot. value: what the app hears (`data-value` on an element that is no button). `aria-keyshortcuts`: a key that hits it while the focus is in the component
- **note, octave**: optional: the words of a field: they are its name

#### Layout

`bands.css`, the same in each theme: the fields one over the other, as wide as the component, all of one height but the last, which is one and a half times as high. `--bands-pad` and `--bands-gap`: the edge and the gap, 10 px and 6 px. A field never moves, grows or shrinks

### States

- **rest**: as it is
- **hit**: `data-hit="hand"` on the field, or "app" for a note that the app plays, with `--strength`, 0 to 1. It goes after `data-ring` seconds of the component (1.4)
- **down**: `data-down` on the field: a finger or a key is on it
- **focus**: `field:focus-visible`
- **off**: `field:disabled`, or `aria-disabled="true"`

### Events

- **`partchange`**: { value, strength, by, item } in the task of the input, before the hit is shown; `preventDefault()` keeps it from the screen. by: hand (a finger comes down), slide (it comes into the next field), key or click (a screen reader). strength: .75 for all of them

#### Calls

- **play(part, value, strength)**: a note of the app itself: drawn, and no event
- **wear(part, look)**: the drawing of a theme: { hit(field, note, still) }; gives back `off()`
- **`fieldsOf(part)`, `isStill(part)`**: for a theme

```js
import { fieldsOf, isStill, wear, play } from './lib/instruments/bands.js';
```

### Rules

#### The library never

- makes a sound or knows a note
- makes a node
- runs a frame
- hits one field two times in a row for one finger

#### The library writes

- `role="group"`, when the app has no other
- tabindex of the fields
- `--fields` on the component
- `data-hit` and `--strength`, `data-down`

#### When your app draws the state (data-controlled)

`data-controlled`: the library shows no hit and writes no role and no tabindex; the app calls `play()` in its listener, or later, at the time of its sound

#### A theme draws

- the material of the fields and of the strip, with no place and no size of its own
- a hit, quiet: at its field, thin, gone soon
- a note of the app, where it is another thing than a hand
- a finger that is down
- a focus mark with 3:1
- off
- all of it with less motion: nothing goes from place to place

### Status

- **State**: (Done)
- **Since**: [`014954e`](https://github.com/apcanario/toolkit/commit/014954e), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/esc at 070c8f4, `engine/main.js`: `buildPan()` (the nine bands of the slide view and their listeners), `flash()`; `style.css`:55-57, :70

## Themes

- **Drawn in**: minimal, esc, ram, wado, rdr, academy, rstr, rlx, grv, portfolio, rcl, fantasy, scifi, eightbit, tube

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
