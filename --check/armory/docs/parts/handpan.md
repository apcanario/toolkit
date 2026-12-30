[Music](../components.md#music)

# Handpan

(Done)

A round instrument, one field in the middle and a ring of fields round it, that a person hits to play the notes of one scale.

It works, each theme draws it, and no change is planned.

## The component

### Nine notes with a tone for each

**Good.** The bare markup and some lines that make a tone: it sounds when it is copied.

handpan.sound.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/instruments.css">
<link rel="stylesheet" href="./lib/instruments/handpan.css">

<div style="height: 360px">
<div data-part="handpan" data-el="handpan" aria-label="Handpan, D Kurd">
<p data-el="tuning">D Kurd</p>
<button data-el="field" data-centre type="button" value="50" aria-keyshortcuts="1"><span data-el="note">D</span><span data-el="octave">3</span></button>
<button data-el="field" type="button" value="57" aria-keyshortcuts="2"><span data-el="note">A</span><span data-el="octave">3</span></button>
<button data-el="field" type="button" value="58" aria-keyshortcuts="3"><span data-el="note">B♭</span><span data-el="octave">3</span></button>
<button data-el="field" type="button" value="60" aria-keyshortcuts="4"><span data-el="note">C</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="62" aria-keyshortcuts="5"><span data-el="note">D</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="64" aria-keyshortcuts="6"><span data-el="note">E</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="65" aria-keyshortcuts="7"><span data-el="note">F</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="67" aria-keyshortcuts="8"><span data-el="note">G</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="69" aria-keyshortcuts="9"><span data-el="note">A</span><span data-el="octave">4</span></button>
</div>
</div>

<script type="module">
import './lib/instruments/handpan.js';
import { mount } from './lib/core.js';

const pan = document.querySelector('[data-part="handpan"]'), sound = new AudioContext();
// a phone lets a page sound when a finger goes up, not when it comes down
addEventListener('pointerup', () => sound.resume());
pan.addEventListener('partchange', e => {
  sound.resume();
  const { value, strength } = e.detail, pitch = 440 * 2 ** ((value - 69) / 12), start = sound.currentTime;
  // three tones over each other, each softer and shorter than the one before: steel that is struck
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
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Handpan from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py handpan --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`draw/handpan-ink.js`](../try/lib/draw/handpan-ink.js)
- [`draw/ink.js`](../try/lib/draw/ink.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/handpan.js`](../try/lib/instruments/handpan.js)
- [`strokes.js`](../try/lib/strokes.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/handpan.css`](../try/lib/instruments/handpan.css)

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

- A person plays the notes of one scale by hand (Seen in [esc engine/main.js](https://github.com/apcanario/esc/blob/93614ef/engine/main.js): `buildPan()`, eight fields round the low note, and `touch()` for a hit)
- The app plays too, and shows its notes on the same fields (Seen in [esc engine/main.js](https://github.com/apcanario/esc/blob/93614ef/engine/main.js): `flash()`, which `hit()` calls for a note of the app and for a touch)

### Not when

- A person sets a value
  
  **Then: [Dial](../parts/dial.md)**. A hit has no value that stays.
- A person drags for two values at once
  
  **Then: [Touch pad](../parts/touch-pad.md)**. A field says where a hit landed; it holds no value that stays.
- The fields are choices of a form
  
  **Then: [Choice](../parts/choice.md)**. A hit is not a choice: nothing stays chosen.
- A person types a number
  
  **Then: [Field](../parts/field.md)**. A form wants a value that one can read and correct.
- There are more than twelve notes, at any size of the pan
  
  **Then: Nothing here**. One is in the middle, and with twelve round it the fields lie on each other. A keyboard is another component, and the library does not have it.
- A person plays runs of notes with one finger that slides, and need not aim
  
  **Then: [Bands](../parts/bands.md)**. The places of the round pan are for single hits; the strip has wide fields in the order of the notes.

**Other components send you here when**

- A hit makes a note, and nothing stays (Rather than [Dial](dial.md): a dial keeps its value)
- It is the drawing of an instrument under its fields (Rather than [Scenes](scenes.md): an instrument has its own loop of frames, which sleeps with its component)
- Each note is hit on its own, as on the instrument (Rather than [Bands](bands.md): the round pan has the places of the real one; the strip is for a slide)
- A person hits a thing and it sounds (Rather than [Radar](radar.md): a mark is on or off and makes no sound itself)
- It must sound when the hand comes, and nothing stays (Rather than [Step grid](step-grid.md): a step stays on, and it sounds when the clock comes there)
- Each place is one note with a name, and a hit is short (Rather than [Touch pad](touch-pad.md): there each note is a button that a screen reader finds by its name)

## How to use it

### Your app gives

- The sound: the library makes none. In the listener of `partchange`, play the note of `e.detail.value` (what you wrote on the field) at `e.detail.strength` (0 to 1)
- The notes, low to high, as buttons with a value and a name
- A name for the instrument with its scale (`aria-label`)
- A place with a height: the pan fills it, and with none it is not seen
- A way to wake the sound: a hit comes when the finger goes down, and a phone lets a page sound when it goes up. The first example does it; engines/sound-start is the same for an app
- For notes that the app plays itself: the call `play()` of the contract. It shows the note and sends no `partchange`, so nothing sounds two times

**The markup alone, with no script**

handpan.html:

```html
<div data-part="handpan" data-el="handpan" aria-label="Handpan, D Kurd">
<p data-el="tuning">D Kurd</p>
<button data-el="field" data-centre type="button" value="50" aria-keyshortcuts="1"><span data-el="note">D</span><span data-el="octave">3</span></button>
<button data-el="field" type="button" value="57" aria-keyshortcuts="2"><span data-el="note">A</span><span data-el="octave">3</span></button>
<button data-el="field" type="button" value="58" aria-keyshortcuts="3"><span data-el="note">B♭</span><span data-el="octave">3</span></button>
<button data-el="field" type="button" value="60" aria-keyshortcuts="4"><span data-el="note">C</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="62" aria-keyshortcuts="5"><span data-el="note">D</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="64" aria-keyshortcuts="6"><span data-el="note">E</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="65" aria-keyshortcuts="7"><span data-el="note">F</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="67" aria-keyshortcuts="8"><span data-el="note">G</span><span data-el="octave">4</span></button>
<button data-el="field" type="button" value="69" aria-keyshortcuts="9"><span data-el="note">A</span><span data-el="octave">4</span></button>
</div>
```

## Get the most out of it

### Words

- A field has the name of its note and its octave: they are what a screen reader says
- No word in a field other than its name

### Limits

- Under 288 by 340 px a field is smaller than 48 px, and a finger hits the wrong one
- A finger on the pan does not scroll the page: leave room beside it on a phone
- The delay of the sound on a phone is the app's and is not measured here
- No person has played it with a screen reader on a phone, where a tap is two taps

### A number pad made of a handpan

**Not so.** Round buttons with digits are not a handpan: a form wants a field.

handpan.bad-numbers.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/instruments.css">
<link rel="stylesheet" href="./lib/instruments/handpan.css">

<div style="height: 360px">
<div data-part="handpan" data-el="handpan" aria-label="Phone number">
<button data-el="field" data-centre type="button" value="0"><span data-el="note">0</span><span data-el="octave">+</span></button>
<button data-el="field" type="button" value="1"><span data-el="note">1</span><span data-el="octave"></span></button>
<button data-el="field" type="button" value="2"><span data-el="note">2</span><span data-el="octave">ABC</span></button>
<button data-el="field" type="button" value="3"><span data-el="note">3</span><span data-el="octave">DEF</span></button>
<button data-el="field" type="button" value="4"><span data-el="note">4</span><span data-el="octave">GHI</span></button>
<button data-el="field" type="button" value="5"><span data-el="note">5</span><span data-el="octave">JKL</span></button>
<button data-el="field" type="button" value="6"><span data-el="note">6</span><span data-el="octave">MNO</span></button>
<button data-el="field" type="button" value="7"><span data-el="note">7</span><span data-el="octave">PQRS</span></button>
<button data-el="field" type="button" value="8"><span data-el="note">8</span><span data-el="octave">TUV</span></button>
<button data-el="field" type="button" value="9"><span data-el="note">9</span><span data-el="octave">WXYZ</span></button>
</div>
</div>
<p>Number: <output></output></p>

<script type="module">
import './lib/instruments/handpan.js';
import { mount } from './lib/core.js';

// a slide types too, nothing takes a digit back, and no form sends the number
document.querySelector('[data-part="handpan"]').addEventListener('partchange', e => { document.querySelector('output').value += e.detail.value; });
mount(document);
</script>
```

### Beside it

[Touch pad](../parts/touch-pad.md), [Dial](../parts/dial.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | one stop |
| `ArrowRight, ArrowUp` | the next note up |
| `ArrowLeft, ArrowDown` | the next note down |
| `Home, End` | the lowest, the highest |
| `Enter, Space` | hits; held it does not repeat |

- Each field is a native button with its note as its name, so a switch or a screen reader can play it
- The keyboard stops one time at the instrument, and each field can be reached and hit from there. A field can have a key of its own: the app names it in `aria-keyshortcuts`, the library hears it
- In some themes a ring leaves the field that was hit; with less motion a hit is light only

## What it is made of

### Elements

- **handpan**: any element with an `aria-label`; it is the component
- **field**: button, one for each note, low to high. value: what the app hears. `data-centre`: the one in the middle. `data-turn`: its own way round from the foot, in turns, when the app does not want the order of the instrument. `aria-keyshortcuts`: a key that hits it while the focus is in the component
- **tuning**: optional: the name of the scale
- **note, octave**: the words of a field: they are its name

#### Layout

`handpan.css`, the same in each theme. `data-room="none"` on the component: no room round the pan, it is as large as its box and in the middle of it; without that there are 52 px over and under it, for the name of the scale, and 20 px at the sides. The places, the sizes and the order of the fields belong to the component. A field never moves, grows or shrinks. A theme draws beside the fields: `data-pan` on a child gives it the box of the pan, under them; `data-pan="over"` over them, with no touch

### States

- **rest**: as it is
- **hit**: `data-hit="hand"` on the field, or "app" for a note that the app plays, with `--strength`, 0 to 1. It goes after `data-ring` seconds of the component (1.4)
- **down**: `data-down` on the field: a finger or a key is on it
- **focus**: `field:focus-visible`
- **off**: `field:disabled`, or `aria-disabled="true"`

### Events

- **`partchange`**: { value, strength, at: { x, y }, by, item } in the task of the input, before the hit is shown; `preventDefault()` keeps it from the screen. by: hand, slide, key or click (a screen reader). at: -1 to 1 from the centre of the field. strength: .8, a slide .75, a pen as hard as it presses

#### Calls

- **play(part, value, strength)**: a note of the app itself: drawn, and no event
- **wear(part, look)**: the drawing of a theme: { hit(field, note, still), frame(part, fields, still, now) }, both optional; gives back `off()`. `frame()` that gives back false (no colours yet) is asked again in the next frame
- **`isStill(part)`**: less motion: the system, or `data-still` on the component

```js
import { isStill, wear, play } from './lib/instruments/handpan.js';
```

### Rules

#### The library never

- makes a sound or knows a note
- makes a node
- runs a frame when nothing sounds

#### The library writes

- `role="group"`, when the app has no other
- tabindex of the fields
- `--turn` and `--rank` on a field, `--fields` on the component

#### When your app draws the state (data-controlled)

`data-controlled`: the library shows no hit; the app calls `play()` in its listener

#### A theme draws

- the material of the fields and of the pan, with no place and no size of its own
- a hit, quiet: at its field, thin, gone soon; with eight notes in a second and with five fingers each name can be read
- a note of the app, where it is another thing than a hand
- a finger that is down
- a focus mark with 3:1
- off
- all of it with less motion: nothing goes from place to place

### Status

- **State**: (Done)
- **Since**: [`b9ce488`](https://github.com/apcanario/toolkit/commit/b9ce488), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/esc at 93614ef, `engine/main.js`: `buildPan()`, `flash()`, and the listeners that set `down`

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
