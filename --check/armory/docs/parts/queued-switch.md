[Inputs and selection](../components.md#inputs-and-selection)

# Queued switch

(Done)

On or off, but not yet: a tap chooses, one sees that it waits, and it turns at the next bar (measure) of the music.

It works, each theme draws it, and no change is planned.

## The component

### Two voices that come in on the bar

**Good.** A click counts to the bar, and one hears that the voice comes on beat 1.

queued-switch.voices.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/queued-switch.css">
<style>
/* a theme draws the lamp. With no theme these lines do: off is empty, on is full. Waiting has stripes: thin ones when it is off and comes, thick ones when it is on and goes */
[data-el="switch"] { border: 1px solid; background: none; }
[data-lamp] { border: 2px solid; }
[aria-checked="true"] [data-lamp] { background: currentColor; }
[data-waiting="on"] [data-lamp] { background: repeating-linear-gradient(45deg, currentColor 0 2px, transparent 2px 10px); }
[data-waiting="off"] [data-lamp] { background: repeating-linear-gradient(45deg, currentColor 0 8px, transparent 8px 10px); }
</style>

<div style="height: 160px">
<div data-part="queued-switch" data-el="queued-switch" data-words="Off|On|Next bar" aria-label="Voices">
<div data-el="channel" data-value="110"><button data-el="switch" type="button" aria-checked="false"><i data-lamp></i></button><p data-el="words"><span data-el="label">Low</span><span data-el="state">Off</span></p></div>
<div data-el="channel" data-value="277"><button data-el="switch" type="button" aria-checked="false"><i data-lamp></i></button><p data-el="words"><span data-el="label">High</span><span data-el="state">Off</span></p></div>
</div>
</div>
<p>Tap one: it turns on beat 1. A second tap before that takes it back.</p>
<p id="count"></p>

<script type="module">
import { bar } from './lib/instruments/queued-switch.js';
import { mount } from './lib/core.js';

const voices = document.querySelector('[data-part="queued-switch"]'), count = document.querySelector('#count'), playing = new Map();
let sound, clock, beat;
function tone(pitch, loud) {
  const wave = new OscillatorNode(sound, { type: 'triangle', frequency: pitch }), level = new GainNode(sound, { gain: loud });
  wave.connect(level).connect(sound.destination);
  wave.start();
  return { wave, level };
}
function tick() {
  if (beat % 4 === 0) bar(voices); // the bar line: all that wait turn now
  if (!playing.size && !voices.querySelector('[data-waiting]')) { // nobody plays: the clock stands still
    clearInterval(clock);
    clock = 0;
    count.textContent = '';
    return;
  }
  count.textContent = `Beat ${beat % 4 + 1}`;
  const { wave, level } = tone(beat % 4 ? 880 : 1320, 0.15);
  level.gain.exponentialRampToValueAtTime(0.0001, sound.currentTime + 0.06);
  wave.stop(sound.currentTime + 0.06);
  beat += 1;
}
voices.addEventListener('partchange', e => {
  const { phase, on, value } = e.detail;
  sound ??= new AudioContext();
  sound.resume();
  // the first tap starts the clock, and a click counts: 3, 4, and the bar
  if (!clock) { beat = 2; clock = setInterval(tick, 500); }
  if (phase !== 'turn') return;
  if (on) return playing.set(value, tone(+value, 0.15));
  const { wave, level } = playing.get(value);
  level.gain.setTargetAtTime(0, sound.currentTime, 0.02);
  wave.stop(sound.currentTime + 0.2);
  playing.delete(value);
});
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Queued switch from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py queued-switch button --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/queued-switch.js`](../try/lib/instruments/queued-switch.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/queued-switch.css`](../try/lib/instruments/queued-switch.css)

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

- A voice comes in or goes out on the beat, and the tap can come early (Seen in [groovebox src/ui/tabs/InstrumentTab.tsx](https://github.com/apcanario/groovebox/blob/762b969/src/ui/tabs/InstrumentTab.tsx): `InstToggle()`, a Toggle that says "Next bar" while it waits)
- Some voices wait for the same bar, and each says so (Seen in [groovebox src/ui/desk.ts](https://github.com/apcanario/groovebox/blob/762b969/src/ui/desk.ts): `padLabel()`, "switching on the next bar", for each instrument of a section)

### Not when

- It can turn at once
  
  **Then: [Switch](../parts/switch.md)**. A wait with no reason looks like a fault.
- It is one of some named values, and it can count at once
  
  **Then: [Choice](../parts/choice.md)**. This component knows on and off only.
- It is one of some named values, and it waits for the bar
  
  **Then: Nothing here**. No component has it. The app shows what waits beside a choice, refuses its change, and makes it at the bar.
- It waits for a person who taps Save
  
  **Then: [Checkbox](../parts/checkbox.md)**. Nobody knows when that is: a bar comes by itself, and soon.
- It waits for a server
  
  **Then: [Button](../parts/button.md)**. A button has `aria-busy` for work that takes a time that nobody knows.
- An instrument sounds on some steps of the bar only
  
  **Then: [Step grid](../parts/step-grid.md)**. A switch is for the whole instrument.

**Other components send you here when**

- It turns a thing on or off, and that waits for the next bar of the music (Rather than [Button](button.md): a button has no picture for "it waits")
- It is on or off, and it waits for the next bar of the music (Rather than [Choice](choice.md): a choice counts at once)
- It changes at the next bar of the music and not now (Rather than [Switch](switch.md): a switch that is on and does not sound yet is a lie; that component shows "it waits")
- An instrument is on or off as a whole, from the next bar on (Rather than [Step grid](step-grid.md): one switch for it, and not eight steps)

## How to use it

### Your app gives

- The clock: call `bar(part)` at each bar line. All that wait turn together
- What is heard: in the listener of `partchange`, only when phase is "turn"
- The clock stands still: then call `bar(part)` after the event, in a microtask, or the switch waits for ever
- The three words, `data-words="Off|On|Next bar"`, and a name for each switch
- A place with a height: 56 px and more for each switch
- An end: stop the clock and the sound when the component leaves the page
- A sign of the clock near it, a light or a count, so that a person sees how long it takes

**The markup alone, with no script**

queued-switch.html:

```html
<div data-part="queued-switch" data-el="queued-switch" data-words="Off|On|Next bar" aria-label="Instruments">
<div data-el="channel"><button data-el="switch" type="button" aria-checked="true"><i data-lamp></i></button><p data-el="words"><span data-el="label">Drums</span><span data-el="state">On</span></p></div>
<div data-el="channel"><button data-el="switch" type="button" aria-checked="false"><i data-lamp></i></button><p data-el="words"><span data-el="label">Bass</span><span data-el="state">Off</span></p></div>
<div data-el="channel" data-waiting="on"><button data-el="switch" type="button" aria-checked="false"><i data-lamp></i></button><p data-el="words"><span data-el="label">Keys</span><span data-el="state">Next bar</span></p></div>
<div data-el="channel" data-waiting="off"><button data-el="switch" type="button" aria-checked="true"><i data-lamp></i></button><p data-el="words"><span data-el="label">Voice</span><span data-el="state">Next bar</span></p></div>
</div>
```

## Get the most out of it

### Words

- The word for the wait says for what: "Next bar", and not "Pending"
- The name is the voice: "Bass"

### Limits

- Little use yet: one public app has it, with code of its own
- On and off only: no named values
- It does not say how long it waits
- With many that turn at the same bar a screen reader says each of them
- The setInterval of the example is not a clock for music: engines/clock looks ahead
- The themes are not tested from right to left
- No person has tested it with a screen reader

### Settings that wait for Save

**Not so.** The wait has no end that a person can see: these are boxes to tick in a form.

queued-switch.bad-save.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/queued-switch.css">
<style>
[data-el="switch"] { border: 1px solid; background: none; }
[data-lamp] { border: 2px solid; }
[aria-checked="true"] [data-lamp] { background: #555; }
</style>

<div style="height: 90px">
<div data-part="queued-switch" data-el="queued-switch" data-words="Off|On|After Save" aria-label="Mail">
<div data-el="channel"><button data-el="switch" type="button" aria-checked="false"><i data-lamp></i></button><p data-el="words"><span data-el="label">Weekly letter</span><span data-el="state">Off</span></p></div>
</div>
</div>
<button type="button" data-part="button" data-el="button">Save</button>

<script type="module">
import './lib/button.js';
import { bar } from './lib/instruments/queued-switch.js';
import { mount } from './lib/core.js';

// no clock: a person who forgets Save leaves with a switch that waits for ever
document.querySelector('[data-part="button"]').addEventListener('click', () => bar(document.querySelector('[data-part="queued-switch"]')));
mount(document);
</script>
```

### Beside it

[Switch](../parts/switch.md), [Step grid](../parts/step-grid.md), [Choice](../parts/choice.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | each switch is a stop |
| `Space, Enter` | as a tap: native |

- Each is a switch: a screen reader says what is on now, and that it waits
- A second tap before the bar takes the wait back
- When it turns, the name and the new word are said, also when the focus is somewhere else
- Waiting looks different from on and from off with no colour

## What it is made of

### Elements

- **queued-switch**: any element; it is the component. `aria-label`: its name. `data-words`: "Off|On|Next bar", the three words
- **channel**: one switch with its words; `data-value`, for the app. `data-waiting="on"` or "off" in the markup: it waits from the start
- **switch**: a native button. `aria-checked` is what is on now
- **words**: holds label and state, beside the button: a button cannot hold a live region
- **label**: the name
- **state**: the word of the state

#### Layout

`queued-switch.css`, the same in each theme: the whole row is the target, 56 px high or more. A theme draws in the switch and in its box `data-lamp`, 56 by 32 px

### States

- **off**: `aria-checked="false"`
- **on**: `aria-checked="true"`
- **waiting for on**: `data-waiting="on"` on the channel; `aria-checked` is still false
- **waiting for off**: `data-waiting="off"` on the channel; `aria-checked` is still true
- **focus**: `:focus-visible`
- **disabled**: `button:disabled`, or `aria-disabled="true"` on the component
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller letters, less room and lower targets, in each theme that the base draws

### Events

- **`partchange`**: { phase, on, value, item (the channel) } before each change; `preventDefault()` keeps it as it is. phase: wait (a tap chose), back (a second tap took it back), turn (the bar is here). on: what it will be, or what it stays. Only turn changes what is on

#### Calls

- **`sync(part)`**: of `core.js`: after the app wrote `data-waiting`
- **`bar(within)`**: of the app, at each bar line: all that wait in this component, or in this element, turn in one task. When the clock of the app stands still, the app calls it after the event, in a microtask

```js
import { bar } from './lib/instruments/queued-switch.js';
import { sync } from './lib/core.js';
```

### Rules

#### The library never

- makes a node
- has a clock
- turns before the bar
- knows what the switch is for

#### The library writes

- `role="group"`
- `role="switch"` and `aria-checked`
- `aria-labelledby` from label, `aria-describedby` from state while it waits
- `role="status"` and `aria-atomic` on words: a screen reader hears "Bass, Next bar" and then "Bass, On"
- `--items` on the component

#### When your app draws the state (data-controlled)

`data-controlled`: the library writes nothing; the app writes `aria-checked`, `data-waiting`, the words and `--items`

#### A theme draws

- on, off, waiting for on, waiting for off: four pictures that differ with no colour
- a finger that is down (`:active`), quiet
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

https://github.com/apcanario/groovebox at 762b969: src/ui/components.tsx:398 (Toggle: on, off, and "Next bar" while it waits), src/ui/desk.ts:58 (padLabel: a screen reader hears the state and that it waits). Of the library: some switches that share one bar, the live words

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
