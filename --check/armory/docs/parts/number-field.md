[Inputs and selection](../components.md#inputs-and-selection)

# Number field

(In progress)

A field for a number that a person types, or changes a little with minus and plus.

It works, but not each theme draws it yet.

## The component

### Chairs, and what one may cost

**Good.** It begins at a likely number, the hint says the limits, and the price goes in steps of 5 and still takes cents.

number-field.order.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/number-field.css">

<form>
<div data-part="field" data-el="field">
<label data-el="label" for="chairs">Chairs</label>
<div data-part="number-field" data-el="number-field">
<input data-el="input" id="chairs" name="chairs" type="number" min="1" max="40" required value="4" autocomplete="off">
<button type="button" data-el="less" tabindex="-1" aria-label="One chair less">−</button>
<button type="button" data-el="more" tabindex="-1" aria-label="One chair more">+</button>
</div>
<p data-el="hint">1 to 40</p>
<p data-el="error" hidden>Write a whole number, 1 to 40</p>
</div>
<div data-part="field" data-el="field">
<label data-el="label" for="price">Most for one, in euros</label>
<div data-part="number-field" data-el="number-field">
<input data-el="input" id="price" name="price" type="number" inputmode="decimal" min="0" step="0.01" data-by="5" value="60" autocomplete="off">
<button type="button" data-el="less" tabindex="-1" aria-label="5 euros less">−</button>
<button type="button" data-el="more" tabindex="-1" aria-label="5 euros more">+</button>
</div>
<p data-el="error" hidden>Write a price, 0 or more</p>
</div>
<button>Ask for a price</button>
</form>
<p role="status"></p>

<script type="module">
import './lib/field.js';
import './lib/number-field.js';
import { mount } from './lib/core.js';

mount(document);
document.querySelector('form').addEventListener('submit', e => {
  e.preventDefault();
  const sent = new FormData(e.target);
  document.querySelector('[role="status"]').textContent = `Asked for ${sent.get('chairs')} chairs, up to ${sent.get('price') || 'any number of'} euros each`;
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Number field from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Field comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py number-field field --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`entry.js`](../try/lib/entry.js)
- [`field.js`](../try/lib/field.js)
- [`number-field.js`](../try/lib/number-field.js)
- [`lib.css`](../try/lib/lib.css)
- [`number-field.css`](../try/lib/number-field.css)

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

- A person says how many of a thing: boxes, guests, days (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Number with minus and plus": a number that a person types or changes in steps)
- A number has a least and a most, and a person goes a little up or down from where it is (A pattern of [WAI-ARIA: spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/))

### Not when

- It is written with digits and is no number: a phone, a card, a post code, a year of birth
  
  **Then: [Field](../parts/field.md)**. One more is no answer there, and a number loses the zero at its start.
- A price or a weight has its unit in the line, or is typed with a comma
  
  **Then: [Field extras](../parts/field-extras.md)**. That is an input of text: it takes 12,50 and 12.50 in each browser, and shows the unit.
- About the right amount is enough, and one sees or hears it change
  
  **Then: [Slider](../parts/slider.md)**. A finger finds the place faster than some presses.
- A least and a most, and about right is enough
  
  **Then: [Range slider](../parts/range-slider.md)**. One sees the whole span, and two drags set it.
- A number in an instrument, that one drags
  
  **Then: [Dial: number](../parts/dial.md#forms)**. It is changed while something sounds or moves, and sends nothing with a form.
- There are five answers or less
  
  **Then: [Choice](../parts/choice.md)**. All of them are in view, with one press for each.

**Other components send you here when**

- It is how many of a thing, and one more or one less is a likely answer (Rather than [Field](field.md): it has a minus and a plus, and stays between the least and the most)
- It is a number that one changes a little with minus and plus (Rather than [Field extras](field-extras.md): it counts in steps between a least and a most; a unit is then in the label)
- How many of a thing (Rather than [One time code](one-time-code.md): a code is no number: it can begin with a zero, and one more is no answer)
- A person knows the two numbers (Rather than [Range slider](range-slider.md): to hit 1250 on a line of 300 px takes luck. Two fields, "From" and "To")
- It is how long something takes (Rather than [Time field](time-field.md): 45 minutes is a number and not a time of the day)

## How to use it

### Your app gives

- The component `field` round it, with its label, its hint and its error
- A name for the input, and min, max and step as the server wants them
- A name for each button that says what changes: "One guest more"
- `sync(part)` after it writes a new value in code
- To get the most out of it: begin with the number that most people want, so that most press nothing
- To get the most out of it: `data-by` when the smallest step is too small to press, as 5 for a price in cents

**The markup alone, with no script**

number-field.html:

```html
<div data-part="field" data-el="field">
<label data-el="label" for="boxes">Boxes</label>
<div data-part="number-field" data-el="number-field">
<input data-el="input" id="boxes" name="boxes" type="number" min="1" max="12" required value="3" autocomplete="off">
<button type="button" data-el="less" tabindex="-1" aria-label="One box less"></button>
<button type="button" data-el="more" tabindex="-1" aria-label="One box more"></button>
</div>
<p data-el="hint">1 to 12</p>
<p data-el="error" hidden>Write a whole number, 1 to 12</p>
</div>
<div data-part="field" data-el="field">
<label data-el="label" for="load">Weight of one in kilograms</label>
<div data-part="number-field" data-el="number-field">
<input data-el="input" id="load" name="load" type="number" inputmode="decimal" min="0" step="0.1" data-by="0.5" value="2.5" autocomplete="off">
<button type="button" data-el="less" tabindex="-1" aria-label="Half a kilogram less"></button>
<button type="button" data-el="more" tabindex="-1" aria-label="Half a kilogram more"></button>
</div>
</div>
```

## Get the most out of it

### Words

- The label is the thing, in the plural: "Guests"; with a unit it says the unit: "Weight in kilograms"
- The hint says the least and the most: "1 to 12"
- The error says what to write: "Write a whole number, 1 to 12"
- The signs are − and +, and the names of the buttons are words

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- A point or a comma for the parts of one: the browser decides it by its own language, and not by that of the page
- A unit does not stand in the line; the label says it
- A button that is held goes one step, and not on and on
- With a screen reader on a phone a press on plus does not say the new number: one hears it in the input
- Before the script runs the two buttons do nothing, and one types
- No person has tested it with a screen reader

### A year of birth

**Not so.** Nobody goes from 2000 to 1961 by a button: it is typed, so minus and plus only take room.

number-field.bad-year.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/number-field.css">

<div data-part="field" data-el="field">
<label data-el="label" for="born">Year of birth</label>
<div data-part="number-field" data-el="number-field">
<input data-el="input" id="born" name="born" type="number" min="1900" max="2026" value="2000" autocomplete="off">
<button type="button" data-el="less" tabindex="-1" aria-label="One year less">−</button>
<button type="button" data-el="more" tabindex="-1" aria-label="One year more">+</button>
</div>
</div>

<script type="module">
import './lib/field.js';
import './lib/number-field.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Field](../parts/field.md), [Field extras](../parts/field-extras.md), [Slider](../parts/slider.md), [Form](../parts/form.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | to the input (native). The two buttons are no stop |
| `ArrowUp, ArrowDown` | one press more or less |
| `PageUp, PageDown` | ten presses more or less |
| `Home, End` | the caret goes to the start or the end of what is typed (native) |
| `Enter` | sends the form (native) |

- It is heard as a number field with its name, its number, and its least and most
- It is one stop of the keyboard, for the arrows do what the two buttons do
- The buttons have names, so a voice can press them
- A button that has nowhere to go says that it is off, and keeps its place

## What it is made of

### Elements

- **field**: the component `field` round it: its label, its hint and its error, with all of its contract
- **number-field**: any element in the field, round the input and its two buttons; it is the component
- **input**: in it: a native input with `type="number"`. min, max and step as in any such input. Optional: `data-by`, how far one press goes, when that is more than one step: some whole steps, or any number with `step="any"`
- **less**: a native button with `type="button"`, `tabindex="-1"` and a name that says what gets less
- **more**: the same for more

#### Layout

`number-field.css`: one row, and the input takes the room that is left. The small arrows of the browser are away

#### Order

- **input, less**: as one reads: the buttons are after the number
- **less, more**: as one reads: less is before more

#### The rule

the value is that of the native input: it goes with the form under its name, a reset brings the first one back, and what is empty goes as empty. A press or a key stays between min and max and on a step. What a person types is never changed: it is judged, as in `field`. A wheel over the input scrolls the page

### States

- **rest**: as it is
- **hover**: `input:hover`, and the buttons `:hover`
- **focus**: `input:focus-visible`
- **pressed**: the buttons: `:active`
- **at an end**: the button that has nowhere to go: `[aria-disabled="true"]`
- **empty**: `input:placeholder-shown`, or no value
- **not valid**: `input[aria-invalid="true"]`
- **disabled**: `input:disabled`; both buttons have `aria-disabled`
- **read only**: `input:read-only`; both buttons have `aria-disabled`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {value}, the text that comes, before a press or a key changes it. `preventDefault()` leaves the number as it is. {valid} comes from the field
- **input, change**: native, and the same two after a press or a key. When a person typed before the press, the browser says one more change as the focus goes, with the same value
- **`sync(part)`**: the app calls it after it writes value, readOnly or `data-by` in code. With no such call the two buttons look as before, and a press counts right

### Rules

#### The library never

- changes or rounds a number that a person typed
- goes on while a button is held
- writes a unit or a sign between thousands

#### The library writes

- value on the input, after a press or a key
- `aria-disabled` on less and more
- `tabindex="-1"` on less and more, when it is missing
- readonly on the input for one turn of a wheel over it

#### When your app draws the state (data-controlled)

the app writes value and `aria-disabled`

#### A theme draws

- one line or one frame round all of it, so that the buttons read as part of the field
- a minus and a plus that one can tell apart with no colour, at 3:1
- a button that is at its end, quieter than the other one
- buttons of 44 by 44 px, 24 px or more when dense
- what `field` asks for

### Status

- **State**: (In progress)
- **Since**: [`d352d31a`](https://github.com/apcanario/toolkit/commit/d352d31a), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Number with minus and plus" of docs/plans/ar-17/README.md, and the pattern spinbutton of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
