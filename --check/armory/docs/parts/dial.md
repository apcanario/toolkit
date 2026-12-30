[Inputs and selection](../components.md#inputs-and-selection)

# Dial

(Done)

One amount that a finger drags up and down while something sounds or moves: a knob, a number that one can type too, or a fader.

It works, each theme draws it, and no change is planned.

## The component

### A knob that one hears

**Good.** It sounds as long as one turns it, so the ear finds the place.

dial.tone.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/dial.css">
<style>
/* a theme draws the knob. With no theme these lines do: a frame, and a pointer that turns with the value */
[data-el="surface"] { border: 2px solid; }
[data-turn] { background: linear-gradient(currentColor, currentColor) 50% 8px / 4px 28px no-repeat; }
[data-focus] [data-el="surface"] { outline: 3px solid; }
</style>

<div style="height: 240px">
<div data-part="dial" data-el="dial" data-text="{value} %">
<span data-el="label">Tone</span>
<output data-el="value">40 %</output>
<div data-el="surface"><i data-turn></i><input data-el="input" type="range" min="0" max="100" value="40" autocomplete="off"></div>
</div>
</div>
<p>Drag it up and down. On a phone the first drag can be silent: it wakes the sound.</p>

<script type="module">
import './lib/instruments/dial.js';
import { mount } from './lib/core.js';

const dial = document.querySelector('[data-part="dial"]');
let sound, filter, loud;
function build() {
  sound = new AudioContext();
  const note = new OscillatorNode(sound, { type: 'sawtooth', frequency: 110 });
  filter = new BiquadFilterNode(sound, { Q: 6 });
  loud = new GainNode(sound, { gain: 0 });
  note.connect(filter).connect(loud).connect(sound.destination);
  note.start();
}
// a low note sounds while the knob turns, and the knob opens it from dark to bright
dial.addEventListener('partchange', e => {
  if (!sound) build();
  sound.resume();
  const now = sound.currentTime;
  filter.frequency.setTargetAtTime(100 * 2 ** (6 * e.detail.at), now, 0.02);
  loud.gain.cancelScheduledValues(now);
  loud.gain.setTargetAtTime(0.25, now, 0.02);
});
// `change` is the end: the finger is up, or a key is done
dial.addEventListener('change', () => loud?.gain.setTargetAtTime(0, sound.currentTime + 0.3, 0.15));
// a phone lets a page sound when a finger goes up, not when it comes down
addEventListener('pointerup', () => sound?.resume());
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Dial from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button and Meter come too: the examples have them. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py dial button meter --into lib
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

- Some amounts of one sound stand side by side, and a person turns them while it plays (Seen in [groovebox src/ui/tabs/MixTab.tsx](https://github.com/apcanario/groovebox/blob/762b969/src/ui/tabs/MixTab.tsx): `MasterDials()`, Filter, Pump and Saturate in one row)
- A number is found by ear and not known before, and it is always in sight (number) (Seen in [groovebox src/ui/App.tsx](https://github.com/apcanario/groovebox/blob/762b969/src/ui/App.tsx): #bpm, the tempo, with useVerticalDrag over 400 px)
- The levels of some voices stand side by side, each with what sounds now (fader) (Seen in [groovebox src/ui/tabs/MixTab.tsx](https://github.com/apcanario/groovebox/blob/762b969/src/ui/tabs/MixTab.tsx): `WholeMix()`, a Fader for each instrument)

### Not when

- It stands in a list of settings, one to a line
  
  **Then: [Slider](../parts/slider.md)**. A line shows both its ends, a tap goes there, and each person knows it.
- A person knows the number and writes it, in a form
  
  **Then: [Field](../parts/field.md)**. A field has a hint and an error, and nobody has to find out that one can drag.
- There are two to five steps, and each has a name
  
  **Then: [Choice](../parts/choice.md)**. A knob hides the names of the places that it is not on.
- One finger sets two amounts at the same time
  
  **Then: [Touch pad](../parts/touch-pad.md)**. Two dials need two fingers.
- It shows how loud something is, and nobody sets it
  
  **Then: [Meter](../parts/meter.md)**. A dial asks for a finger.
- A hit makes a note, and nothing stays
  
  **Then: [Handpan](../parts/handpan.md)**. A dial keeps its value.

**Other components send you here when**

- A number is found by ear or by eye, and not known before (Rather than [Field](field.md): a drag tries many values in one move)
- A number in an instrument, that one drags (Rather than [Number field](number-field.md): it is changed while something sounds or moves, and sends nothing with a form)
- Some of them stand side by side and are turned while it sounds (Rather than [Slider](slider.md): a dial takes a drag from any place on it, and a touch alone changes nothing; a tap on a slider jumps)
- It stands up, with the level of a sound beside it (Rather than [Slider](slider.md): the fader has a place for the meter, and its track is as long as the drag)
- It sets a number: how many, how fast (Rather than [Pager](pager.md): a drag goes far, and after a tap one can type the number; a pager says at which one a person is)
- A person sets a value by turning (Rather than [Breath ring](breath-ring.md): nothing here is set: the ring is read)
- A person sets it and sees it sound (Rather than [Meter](meter.md): the fader has a place for this meter beside its track)
- One value is set by a drag up and down (Rather than [Bands](bands.md): a fader keeps its value; a band sounds and is gone)
- A person sets a value (Rather than [Handpan](handpan.md): a hit has no value that stays)
- A person sets one value on a round scale (Rather than [Radar](radar.md): a radar holds a set of marks and no value)
- A person sets the values (Rather than [Strip](strip.md): nobody can touch a strip)
- It is one amount, or two that are set one after the other (Rather than [Touch pad](touch-pad.md): on a pad nobody can hold one amount still while the other one moves)

## How to use it

### Forms

- **dial**: A round knob with a pointer: some of them stand side by side.
- **number**: A large number that one drags up and down, or taps and types.
- **fader**: A level that stands up, with a thumb, and with the meter of its sound beside it.

Fader, with its code: [a voice, its fader and its meter](../parts/meter.md#a-voice-its-fader-and-its-meter), on the page of Meter.

### Your app gives

- A native input in the surface: a range, or a number for `data-form="number"`, with min, max, step and value. The value in the markup is the standard value, and two taps go back to it
- A name (label), and a unit for a number
- A place with a height: the component fills it. 124 by 174 px is enough for a dial, and with 172 by 222 px it is larger
- A drawing: with no theme the surface is an empty box. The boxes `data-turn`, `data-thumb` and `data-mark` move with the value
- What it does, in the listener of `partchange`, at each step of the drag. The native change comes one time, when the finger is up: save the value there
- The way back: a browser puts old values in after your script, and the library brings the drawing and the words in line with them. An app that keeps the value too reads it from the input in pageshow, or writes `autocomplete="off"` on the input
- For a fader with a meter: the call `level()` of the meter, as often as the sound changes

Each example runs as you copy it: alone in an empty page, with `lib/` beside it and no theme.

### A tempo to drag or to type

**Good.** The number is large, the drag is long, and a tap types it.

dial.tempo.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/dial.css">
<style>
/* a theme draws the scale. With no theme these lines do */
[data-el="surface"] { border: 2px solid; }
[data-el="input"] { font-size: 48px; }
[data-mark] { border-top: 4px solid; }
[data-typing] [data-el="surface"] { outline: 3px solid; }
</style>

<div style="height: 160px">
<div data-part="dial" data-el="dial" data-form="number">
<span data-el="label">Tempo</span>
<span data-el="unit">bpm</span>
<div data-el="surface"><i data-scale><i data-mark></i></i><input data-el="input" type="number" inputmode="decimal" min="60" max="180" value="96" autocomplete="off"></div>
</div>
</div>
<p>One beat takes 0.63 s.</p>

<script type="module">
import './lib/instruments/dial.js';
import { mount } from './lib/core.js';

document.querySelector('[data-part="dial"]').addEventListener('partchange', e => { document.querySelector('p').textContent = `One beat takes ${(60 / e.detail.value).toFixed(2)} s.`; });
mount(document);
</script>
```

**The markup alone, with no script**

dial.html:

```html
<div data-part="dial" data-el="dial" data-text="{value} %">
<span data-el="label">Tone</span>
<output data-el="value">40 %</output>
<div data-el="surface"><input data-el="input" type="range" min="0" max="100" value="40"></div>
</div>
```

## Get the most out of it

### Words

- The name is one short word, for it stands on one line over a knob: "Tone"
- The value is short too, "40 %" or "Open": there is place for about eight letters
- The unit of a number is what a person says: "bpm"

### Limits

- Little use yet: one public app has it, with code of its own
- It does not turn with a circle: up is more, and a person who draws a circle gets nothing useful. Say it in the first help
- A finger on it does not scroll the page: leave room beside it on a phone
- One finger for each dial; a second one on the same dial is not heard
- On a phone the first drag is silent in a page that has not sounded yet: a browser lets it sound when the finger goes up
- The themes are not tested from right to left
- No person has tested it with a screen reader

### A knob for three names

**Not so.** Nobody sees that "Medium" is there before the knob is on it: three buttons show all of them.

dial.bad-steps.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/dial.css">
<style>
[data-el="surface"] { border: 2px solid; }
[data-turn] { background: linear-gradient(currentColor, currentColor) 50% 8px / 4px 28px no-repeat; }
</style>

<div style="height: 240px">
<div data-part="dial" data-el="dial">
<span data-el="label">Heat</span>
<output data-el="value">Low</output>
<div data-el="surface"><i data-turn></i><input data-el="input" type="range" min="0" max="2" value="0"></div>
</div>
</div>

<script type="module">
import './lib/instruments/dial.js';
import { mount } from './lib/core.js';

// a choice shows Low, Medium and High at the same time, and one tap is enough
document.querySelector('[data-part="dial"]').addEventListener('partchange', e => { document.querySelector('[data-el="value"]').textContent = ['Low', 'Medium', 'High'][e.detail.value]; });
mount(document);
</script>
```

### Beside it

[Slider](../parts/slider.md), [Touch pad](../parts/touch-pad.md), [Meter](../parts/meter.md)

## Keys and access

| Key | What it does |
|---|---|
| `ArrowUp, ArrowRight` | a step more |
| `ArrowDown, ArrowLeft` | a step less |
| `Shift with an arrow, PageUp, PageDown` | a tenth |
| `Home, End` | the ends |
| `Delete, Backspace` | the standard value |
| `a number` | ArrowUp, ArrowDown, PageUp and PageDown as above. The other keys type. Enter takes what is typed, Escape puts the value back, and so does what is no number |

| Gesture | What it does |
|---|---|
| drag | up is more, down is less, from where it is. It goes on outside the control. A way too far is a way back, as in groovebox |
| fine | 72 px to the side, or Shift: a fifth. It goes on from the value that it has |
| two taps | the standard value (not with `data-plain`) |
| one tap | a number can be typed; on the others it only gives the keys |
| wheel | a fiftieth, with Shift one step; only on the one that has the focus, so that a page that scrolls past changes nothing |

- In it is a native range or a number input: a screen reader says its name and its words, and can change it
- A dial and a fader are heard as a slider that stands up
- The drag is not the only way: the keys go by a step or by a tenth, and they have the standard value too
- A finger that covers the value sees it beside the finger

## What it is made of

### Elements

- **dial**: any element; it is the component. `data-form`: none is the dial, "number", "fader". `data-text`: "{value} %", the words. `data-way`: px from one end to the other, when 220 (a number 400, a fader its track) is not right; "surface": the height of the surface, for a fader with no thumb. `data-plain`: the bare drag of groovebox: the first px counts, no fine drag, and a tap never changes a value, for a control that is played on a stage. `data-last`: a second finger on the same one takes it. `data-hue`: 1 to 6, for a theme that has a colour for each voice
- **surface**: what a finger holds
- **input**: in the surface: type=range, or type=number for the form "number"; min, max, step. The attribute value is the standard value
- **label**: the name, when the input has no `aria-label`
- **value**: optional: an output with the value in words. The app writes it, or `data-text` does
- **unit**: optional, for a number: it is said with the name
- **meter**: optional, for a fader: the component meter beside the track (`meter.json`)

#### Layout

`dial.css`, the same in each theme: the places, the sizes and the axes belong to the component. The dial is a square of 96, 144, 192 or 240 px (240 in a tile of 320 x 340 px or more); the track is 56 px wide, its meter 16 px, its thumb 28 px; the number is 48 to 96 px high, 144 px in such a tile. The name and the value are over what a finger holds. A theme draws in the surface: `data-turn` on an element turns it with the value (270 degrees, from the left of the foot over the top), `data-thumb` is the thumb of a fader, `data-scale` and `data-mark` are the scale of a number and the place of the value on it, `data-point` is a pointer that the theme moves itself. `--at`, `--angle`, `--to` (how high a track is full), `--mid` (the middle of the thumb)

### States

- **rest**: as it is
- **down**: `data-down`: a finger is on it
- **fine**: `data-fine`: its way counts a fifth
- **covered**: `data-said`: a finger is on the value, and `dial.css` shows its words beside it until the finger is up, at the left, or at the right with `data-right`; over a number in the middle
- **focus**: `data-focus`, for a range: the focus came from a key. A tap gives the keys and no mark
- **typing**: `data-typing`, for a number: it has the focus
- **off**: `input:disabled`, or `aria-disabled="true"` on the component
- **minimum**: `--at`: 0
- **maximum**: `--at`: 1
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller letters, less room and lower targets, in each theme that the base draws

### Events

- **`partchange`**: { value, at, by, fine, item } before each change, in the task of the input; `preventDefault()` keeps the value. by: hand, home (the double tap), key, wheel, type, click (a screen reader). at: 0 to 1
- **change**: native, on the input, when the change is done: a finger is up, a key, a notch of the wheel, a number that is typed

#### Calls

- **`sync(part)`**: of `core.js`: after the app wrote input.value

```js
import { sync } from './lib/core.js';
```

### Rules

#### The library never

- replaces the native input
- makes a node
- runs a frame
- knows what the value is for

#### The library writes

- `--at` on the component
- `aria-labelledby` from label and unit
- `aria-valuetext` from the words of value
- `aria-orientation="vertical"` on a range
- `aria-live="off"` on value

#### When your app draws the state (data-controlled)

`data-controlled`: the library writes nothing; the app writes input.value, `--at`, the words and `data-down`

#### A theme draws

- the material, with no place and no size of its own
- the pointer, and how far the value is
- a finger that is down, quiet: at the pointer
- a focus mark with 3:1, for `data-focus` and `data-typing`
- off
- all of it with less motion

### Status

- **State**: (Done)
- **Since**: [`f35c960`](https://github.com/apcanario/toolkit/commit/f35c960), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/groovebox at 617f681: src/ui/components.tsx:13 (the drag), :193 (Dial), :360 (Fader); src/ui/App.tsx:483 and :617 (the tempo). A drag from anywhere, up is more, a touch alone changes nothing: from there. Of the library: the slop of 3 px, the fine drag, the standard value, the wheel, the keys, the typing. groovebox has no turn, and there is none here

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
