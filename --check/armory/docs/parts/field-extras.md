[Inputs and selection](../components.md#inputs-and-selection)

# Field extras

(In progress)

A field with something fixed beside what one types: a unit as € or kg, or a button that shows the password.

It works, but not each theme draws it yet.

## The component

### A parcel, and the way in

**Good.** The label says the unit in words, the value goes out as a number, and the password can be read before it is sent.

field-extras.parcel.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/field-extras.css">

<form>
<div data-part="field" data-el="field">
<label data-el="label" for="weight">Weight in kilograms</label>
<div data-part="field-extras" data-el="field-extras">
<input data-el="input" id="weight" name="weight" type="text" inputmode="decimal" pattern="[0-9]+([.,][0-9]+)?" required autocomplete="off">
<span data-el="after" aria-hidden="true">kg</span>
</div>
<p data-el="error" hidden>Write a weight, as 2.5</p>
</div>
<div data-part="field" data-el="field">
<label data-el="label" for="worth">Worth in euros</label>
<div data-part="field-extras" data-el="field-extras">
<span data-el="before" aria-hidden="true">€</span>
<input data-el="input" id="worth" name="worth" type="text" inputmode="decimal" pattern="[0-9]+([.,][0-9]{1,2})?" required autocomplete="off">
</div>
<p data-el="error" hidden>Write a price, as 12.50</p>
</div>
<div data-part="field" data-el="field">
<label data-el="label" for="word">Password</label>
<div data-part="field-extras" data-el="field-extras">
<input data-el="input" id="word" type="password" required autocomplete="current-password">
<button type="button" data-el="show" aria-pressed="false" aria-label="Show the password">Show</button>
</div>
<p data-el="error" hidden>Write your password</p>
</div>
<button>Send the parcel</button>
</form>
<p role="status"></p>

<script type="module">
import './lib/field.js';
import './lib/field-extras.js';
import { mount } from './lib/core.js';

mount(document);
document.querySelector('form').addEventListener('submit', e => {
  e.preventDefault();
  const sent = new FormData(e.target);
  document.querySelector('[role="status"]').textContent = `On its way: ${sent.get('weight')} kilograms, ${sent.get('worth')} euros`;
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Field extras from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Field comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py field-extras field --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`entry.js`](../try/lib/entry.js)
- [`field-extras.js`](../try/lib/field-extras.js)
- [`field.js`](../try/lib/field.js)
- [`lib.css`](../try/lib/lib.css)
- [`field-extras.css`](../try/lib/field-extras.css)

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

- A number has a unit, and a person must not wonder which one or type it (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Field with unit, icon, eye or counter": a unit)
- A person types a password and wants to see if it is right (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Field with unit, icon, eye or counter": a show-password button)

### Not when

- Nothing fixed stands beside the input
  
  **Then: [Field](../parts/field.md)**. It is the same with one element less.
- The button empties what one looks for
  
  **Then: [Search](../parts/search.md)**. It has that button, and says how much was found.
- It is a number that one changes a little with minus and plus
  
  **Then: [Number field](../parts/number-field.md)**. It counts in steps between a least and a most; a unit is then in the label.
- A person picks the unit
  
  **Then: [Select](../parts/select.md)**. A unit here is fixed: write a select beside the field, with a label of its own.
- The sign opens a list or a calendar
  
  **Then: [Combobox](../parts/combobox.md)**. A list has its own keys and is heard as a list. For a day there is the component date.
- The words beside it explain something
  
  **Then: [Field](../parts/field.md)**. A sentence is a hint and stands under the input.

**Other components send you here when**

- A unit or a button that shows the password stands beside the input (Rather than [Field](field.md): it stands in this component, round the input, and the rest is the same)
- A price or a weight has its unit in the line, or is typed with a comma (Rather than [Number field](number-field.md): that is an input of text: it takes 12,50 and 12.50 in each browser, and shows the unit)

## How to use it

### Your app gives

- The component `field` round it, with its label, its hint and its error
- The unit in the label or in the hint too, in words: "Weight in kilograms"
- `aria-hidden` on the unit, so that it is not heard with no place
- For a number with a unit: `type="text"` with `inputmode="decimal"`, a pattern and the words of the error. The value goes out with no unit
- For a password: autocomplete with current-password or new-password, so the browser can fill it in and offer a good one
- To get the most out of it: show the password on a page where a person makes a new one, and take the second field "again" away

**The markup alone, with no script**

field-extras.html:

```html
<div data-part="field" data-el="field">
<label data-el="label" for="cost">Price in euros</label>
<div data-part="field-extras" data-el="field-extras">
<span data-el="before" aria-hidden="true">€</span>
<input data-el="input" id="cost" type="text" inputmode="decimal" pattern="[0-9]+([.,][0-9]{1,2})?" required value="240.00" autocomplete="off">
</div>
<p data-el="hint">With or without cents</p>
<p data-el="error" hidden>Write a price, as 12.50</p>
</div>
<div data-part="field" data-el="field">
<label data-el="label" for="mass">Weight in kilograms</label>
<div data-part="field-extras" data-el="field-extras">
<input data-el="input" id="mass" type="text" inputmode="decimal" value="18" autocomplete="off">
<span data-el="after" aria-hidden="true">kg</span>
</div>
</div>
<div data-part="field" data-el="field">
<label data-el="label" for="secret">Password</label>
<div data-part="field-extras" data-el="field-extras">
<input data-el="input" id="secret" type="password" value="quiet-river" autocomplete="current-password">
<button type="button" data-el="show" aria-pressed="false" aria-label="Show the password"></button>
</div>
</div>
```

## Get the most out of it

### Words

- A unit is a sign or up to three letters: €, kg, m²
- The unit stands where the person writes it: 12 kg, € 12 or 12 €
- The button says what it does, and keeps its name: "Show the password". On or off says the rest
- The error shows how to write it: "Write a price, as 12.50"

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- No counter of letters and no button that empties the field: a counter has a fault and words of its own, and `search` has the button
- It puts no commas between thousands and rounds nothing
- Before the script runs the button does nothing
- A browser can lay its own sign for saved passwords over the end of the input
- No person has tested it with a screen reader

### A unit that only the eye gets

**Not so.** The label says "Weight" alone, so a screen reader never says that it is in pounds.

field-extras.bad-unit.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/field-extras.css">

<div data-part="field" data-el="field">
<label data-el="label" for="weight">Weight</label>
<div data-part="field-extras" data-el="field-extras">
<input data-el="input" id="weight" type="text" inputmode="decimal" autocomplete="off">
<span data-el="after" aria-hidden="true">lb</span>
</div>
</div>

<script type="module">
import './lib/field.js';
import './lib/field-extras.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Field](../parts/field.md), [Number field](../parts/number-field.md), [Form](../parts/form.md), [Search](../parts/search.md), [Select](../parts/select.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | to the input, then to the button (native). A unit is no stop |
| `Enter, Space` | on the button: the password is seen, or hidden (native) |

- The label is the name of the input, and the unit is in it as words
- The unit takes no focus; a press on it goes to the input
- The button is heard as on or off, with a name that stays
- A password that can be seen and pasted helps a person who types with difficulty

## What it is made of

### Elements

- **field**: the component `field` round it: its label, its hint and its error, with all of its contract
- **field-extras**: any element in the field, round the input and what stands beside it; it is the component
- **input**: in it: the native input of the field
- **before**: optional: a unit or a picture that is always there, before the input: €
- **after**: optional: the same after it: kg
- **show**: optional, for `type="password"`: a native button with a name and `aria-pressed="false"`

#### Layout

`field-extras.css`: one row, and the input takes the room that is left

#### Order

- **before, input**: as one reads: the unit is over the input or before it
- **input, after**: as one reads: the unit is after the input or under it
- **input, show**: as one reads: the button is after the input or under it

#### The rule

the unit is no part of the value. The label or the hint says it in words, for a screen reader gets it from there. The name of the button stays the same: on or off says the rest. When the form is sent or reset the password is hidden first

### States

- **rest**: as it is
- **hover**: `input:hover`, and the button `:hover`
- **focus**: `input:focus-visible`, and the button `:focus-visible`
- **pressed**: the button: `:active`
- **empty**: `input:placeholder-shown`
- **not valid**: `input[aria-invalid="true"]`
- **disabled**: `input:disabled`
- **shown**: the button: `[aria-pressed="true"]`; the input has the type text
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {shown}, before the password is seen or hidden. `preventDefault()` leaves it as it is. Not when it is hidden because its form is sent. {valid} comes from the field

### Rules

#### The library never

- writes a unit, a point or a comma into the value
- changes a number from one unit to another
- keeps or sends a password

#### The library writes

- type on the input: text or password, with the caret in its place
- `aria-pressed` on show
- `aria-hidden` on before and after, when it is missing
- `spellcheck="false"` and `autocapitalize="none"` on a password that can be shown, when they are missing

#### When your app draws the state (data-controlled)

the app writes type and `aria-pressed`

#### A theme draws

- one line or one frame round all of it, so the unit reads as part of the field
- the unit quieter than the value, at 4.5:1
- a mark for the button that is on, in more than its colour
- a button of 44 px, 24 px or more when dense
- what `field` asks for

### Status

- **State**: (In progress)
- **Since**: [`f454e9a1`](https://github.com/apcanario/toolkit/commit/f454e9a1), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Field with unit, icon, eye or counter" of docs/plans/ar-17/README.md, and the pattern button of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
