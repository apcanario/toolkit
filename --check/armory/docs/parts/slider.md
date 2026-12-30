[Inputs and selection](../components.md#inputs-and-selection)

# Slider

(Done)

One amount between a least and a most, which a person sets on a line, in a list of settings.

It works, each theme draws it, and no change is planned.

## The component

### The size of a text

**Good.** One sees what it does while the finger is still down, and the number is only a help.

slider.size.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div data-part="slider" data-el="slider" data-text="{value} px">
<label data-el="label" for="size">Size of the text</label>
<output data-el="output" for="size">20 px</output>
<input data-el="input" id="size" type="range" min="14" max="32" value="20" autocomplete="off">
</div>
<p style="font-size: 20px">Rain comes in from the west.</p>

<script type="module">
import './lib/slider.js';
import { mount } from './lib/core.js';

// `input` is the native event: it comes while the finger moves
document.querySelector('[data-el="input"]').addEventListener('input', e => { document.querySelector('p').style.fontSize = `${e.target.value}px`; });
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Slider from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py slider --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`slider.js`](../try/lib/slider.js)
- [`lib.css`](../try/lib/lib.css)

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

- More or less of one thing, and the exact number does not matter (Seen in [esc index.html](https://github.com/apcanario/esc/blob/070c8f4/index.html): #bgSlider, "Background level", with `data-part="slider"`, which says a word and no number)
- A long list of amounts, one to a line, each with its name and its value (Seen in [rdr main.js](https://github.com/apcanario/rdr/blob/db0bd61/main.js): DEF, 43 ranges on five tabs (Harmony and Bloom share one), each with a label and an output)
- One sees or hears the change while the finger moves (Seen in [rstr src/app/App.tsx](https://github.com/apcanario/rstr/blob/652497f/src/app/App.tsx): the range in `ctlRow()`, which draws the poster again at each step)
- A person drags over a long range and should feel how far the value went, without a look at it (ticks) (Seen in [esc engine/main.js](https://github.com/apcanario/esc/blob/070c8f4/engine/main.js): `bind()`)
- The theme shows that a finger is on the slider (ticks) (Seen in [esc front/parts.css](https://github.com/apcanario/esc/blob/070c8f4/front/parts.css): .slider.held)

### Not when

- Some of them stand side by side and are turned while it sounds
  
  **Then: [Dial](../parts/dial.md)**. A dial takes a drag from any place on it, and a touch alone changes nothing; a tap on a slider jumps.
- It stands up, with the level of a sound beside it
  
  **Then: [Dial: fader](../parts/dial.md#forms)**. The fader has a place for the meter, and its track is as long as the drag.
- A person knows the number
  
  **Then: [Field](../parts/field.md)**. To hit 1987 on a line of 300 px takes luck.
- There are two to five steps, and each has a name
  
  **Then: [Choice](../parts/choice.md)**. Then all names are in sight, and one tap is enough.
- One finger sets two amounts at the same time
  
  **Then: [Touch pad](../parts/touch-pad.md)**. Two lines need two drags.
- It shows how loud something is, and nobody sets it
  
  **Then: [Meter](../parts/meter.md)**. A line with a thumb asks for a finger.
- A person goes one on or one back, and looks at each
  
  **Then: [Pager](../parts/pager.md)**. A drag passes over ten of them before one sees the first.
- A person picks a least and a most on one line
  
  **Then: [Range slider](../parts/range-slider.md)**. There is one thumb here, and two sliders with a name each can cross.

**Other components send you here when**

- A person sets how strong one thing is (Rather than [Any colour](any-colour.md): it is one number and no colour)
- The values are steps of one amount, from less to more, and there are more than five (Rather than [Choice](choice.md): a person drags to a place and does not read ten words)
- It stands in a list of settings, one to a line (Rather than [Dial](dial.md): a line shows both its ends, a tap goes there, and each person knows it)
- More or less of something, with no exact number (Rather than [Field](field.md): nobody knows that a sound is at 43)
- About the right amount is enough, and one sees or hears it change (Rather than [Number field](number-field.md): a finger finds the place faster than some presses)
- There is one amount (Rather than [Range slider](range-slider.md): a second thumb asks a question that nobody has)
- A person sets how hard it is (Rather than [Role rows](role-rows.md): the rows are read: no step can be chosen)
- A person sets the value (Rather than [Meter](meter.md): a meter takes no finger and no key)
- A person sets the amount (Rather than [Used space](used-space.md): nobody can pull this bar)
- A person sets an amount (Rather than [Compare](compare.md): the line here changes nothing but what one sees)

## How to use it

### Forms

- **plain**: A line with a thumb, a name and the value in words.
- **ticks**: The same, and it tells the app each time the value comes into another of some equal steps, so that a thumb can feel how far it went.

### Your app gives

- A native range with min, max, step and value
- Its name: a label, or `aria-label`
- The words of the value: `data-text="{value} %"`, or the app writes the output
- After a value that the app sets itself: `sync(part)` of `core.js`, for the browser says nothing then. On the way back the browser puts old values in, and the library brings the words and the thumb in line with them. An app that keeps the value too reads it from the input in pageshow, or writes `autocomplete="off"`
- Ticks: how many steps, in `data-ticks`, and what a tick is: a vibration, a click, a mark. The library makes none

Each example runs as you copy it: alone in an empty page, with `lib/` beside it and no theme.

### A level with ten ticks

**Good.** A long range, ten marks that a thumb can feel.

slider-ticks.ten.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div data-part="slider" data-el="slider" data-ticks="10" data-text="{value} %">
<label data-el="label" for="level">Background</label>
<output data-el="output" for="level">70 %</output>
<input data-el="input" id="level" type="range" min="0" max="100" value="70">
</div>
<p id="ticks" aria-hidden="true"></p>

<script type="module">
import './lib/slider.js';
import { mount } from './lib/core.js';

// the app says what a tick is: here a short vibration where the phone can, and a mark that one sees
document.querySelector('[data-part="slider"]').addEventListener('partchange', e => { if (!('tick' in e.detail)) return; navigator.vibrate?.(5); document.querySelector('#ticks').textContent = `tick ${e.detail.tick}`; });
mount(document);
</script>
```

**The markup alone, with no script**

slider.html:

```html
<div data-part="slider" data-el="slider" data-text="{value} %">
<label data-el="label" for="level">Background</label>
<output data-el="output" for="level">70 %</output>
<input data-el="input" id="level" type="range" min="0" max="100" value="70">
</div>
```

## Get the most out of it

### Words

- The name is a noun: "Background", and not "Set the background"
- The value has its unit, "40 min", or it is one word, "soft"
- A word and a number are not mixed on one line: "off" at the lowest place is the one that may be

### Limits

- One thumb: for a range from this to that take range-slider
- It lies flat. For one that stands up take dial:fader
- A finger that comes down on the track sets a value at once, also when it wanted to scroll the page
- `data-text` knows no plural and no number format: in such a language the app writes the output
- The keys and the fill turn from right to left with the native range; the drawing of the themes is not tested so
- Ticks: esc alone has them. With two of them under two fingers both lose the mark of the finger when one finger leaves
- No person has tested it with a screen reader

### A tick for each of a hundred values

**Not so.** A hundred vibrations in one drag is a buzz and no mark: listen to the native input, or take fewer steps.

slider-ticks.bad-hundred.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div data-part="slider" data-el="slider" data-ticks="100" data-text="{value} %">
<label data-el="label" for="fine">Background</label>
<output data-el="output" for="fine">70 %</output>
<input data-el="input" id="fine" type="range" min="0" max="100" value="70">
</div>
<p id="ticks" aria-hidden="true"></p>

<script type="module">
import './lib/slider.js';
import { mount } from './lib/core.js';

// a hundred steps: one drag is a hundred vibrations, a buzz and no mark
document.querySelector('[data-part="slider"]').addEventListener('partchange', e => { if (!('tick' in e.detail)) return; navigator.vibrate?.(5); document.querySelector('#ticks').textContent = `tick ${e.detail.tick}`; });
mount(document);
</script>
```

### A year on a line

**Not so.** A hundred years on 300 px are three pixels for a year: a person who knows the year writes it in a field.

slider.bad-year.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div data-part="slider" data-el="slider" data-text="{value}">
<label data-el="label" for="year">Year of birth</label>
<output data-el="output" for="year">1980</output>
<input data-el="input" id="year" type="range" min="1920" max="2020" value="1980">
</div>

<script type="module">
import './lib/slider.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Range slider](../parts/range-slider.md), [Dial](../parts/dial.md), [Choice](../parts/choice.md), [Meter](../parts/meter.md), [Pager](../parts/pager.md), [Any colour](../parts/any-colour.md), [Compare](../parts/compare.md)

## Keys and access

- It is a native range: a screen reader says its name and the words of its value, and can change it
- The words of the output are not said a second time
- A value that is a word ("soft") is heard as that word, and not as 45
- A value that a key gives ticks as one that a finger gives. A tick is never the only sign: the words say the value

## What it is made of

### Elements

- **slider**: any element; it is the component. `data-ticks`: into how many equal steps its values are cut, as "10"; with none it sends no tick and is never held
- **input**: input type=range, named by a label or by `aria-label`
- **label**: optional when the input has `aria-label`
- **output**: optional: the value in words. In the component, or anywhere in the page as `<output for="the id of the input">`, with no other id in `for`. The one in the component comes first

#### It is also

ticks: the same component with `data-ticks`. `slider-ticks.html` is its bare markup

#### Order

- **input**: low at the left, high at the right

### States

- **rest**: as it is
- **focus**: `input:focus-visible`
- **dragging**: `input:active`
- **disabled**: `input:disabled`
- **minimum**: `--at`: 0
- **maximum**: `--at`: 1
- **held**: `data-held` on the component, only with `data-ticks`: a finger or a mouse is down on the range. It goes when any finger leaves the page, or the system takes the touch
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **input**: native
- **change**: native
- **`partchange`**: only with `data-ticks`: { tick, from, value } after the value came into another step, in the task of the native input event and after the listeners on the range itself. tick and from: 0 to `data-ticks`; value: of the range. No tick for a value that the app writes. `preventDefault()` changes nothing: the value is native

### Rules

#### The library never

- replaces the native range
- moves the value
- vibrates or makes a sound
- sends a tick for a move inside one step, however many events the drag has
- makes a node

#### The library writes

- `--at` on the component, 0 to 1: the one custom property of the library
- `aria-valuetext` from the words of the output, also when the app writes them later. With no output the app writes `aria-valuetext` itself, and it stays
- the text of the output, only when the component has `data-text="{value} %"`
- `aria-live="off"` on the output
- `data-held`, only with `data-ticks`

#### When your app draws the state (data-controlled)

the app writes `--at`, the words and `aria-valuetext`. The library still writes `data-held`

#### A theme draws

- track, fill and thumb, with a hit area of 44 px
- label and value
- a focus mark with 3:1 against the ground
- disabled
- with `data-ticks`: a mark for each step, and held

### Status

- **State**: (Done)
- **Since**: [`034ebda`](https://github.com/apcanario/toolkit/commit/034ebda), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.1.0 (2026-12-25)

**Where it comes from**

ticks and held: https://github.com/apcanario/esc at 070c8f4, `engine/main.js`: `bind()` (a vibration for each tenth that is crossed; the class `held` from the touch to the end of any touch)

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
