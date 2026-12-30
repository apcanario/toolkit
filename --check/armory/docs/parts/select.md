[Inputs and selection](../components.md#inputs-and-selection)

# Select

(Done)

One of many known answers, from a list that the browser opens.

It works, each theme draws it, and no change is planned.

## The component

### One sound of six

**Good.** Nothing is chosen at the start, the first line asks for it, and the error comes only when a person leaves it empty.

select.sound.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div data-part="select" data-el="select">
<label data-el="label" for="sound">Sound</label>
<select data-el="input" id="sound" required>
<option value="">Choose a sound</option>
<option>Bell</option>
<option>Drum</option>
<option>Handpan</option>
<option>Rain</option>
<option>Sea</option>
<option>Wind</option>
</select>
<p data-el="hint">It plays when the time is over.</p>
<p data-el="error" hidden>Choose one of the sounds.</p>
</div>

<script type="module">
import './lib/select.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Select from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py select --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`entry.js`](../try/lib/entry.js)
- [`select.js`](../try/lib/select.js)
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

- A person picks one of many things that have names, in a form (Seen in [2026-12-23-components.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/2026-12-23-components.md), native select: ram picks from the list of the phone, rdr too)

### Not when

- There are two to about seven answers, and they fit on the page
  
  **Then: [Choice](../parts/choice.md)**. All of them are in sight, and one tap is enough.
- Each answer needs some words before one can pick it
  
  **Then: [Radio](../parts/radio.md)**. An option has one short line, and it is out of sight until one opens the list.
- A person knows the value and writes it faster than they find it
  
  **Then: [Field](../parts/field.md)**. A year of birth is four keys, and a list of a hundred lines.
- A person picks some of them, not one
  
  **Then: [Checkbox](../parts/checkbox.md)**. A list where one picks many needs a key that is held, and nobody finds it.
- A person looks for one of hundreds by its letters
  
  **Then: [Combobox](../parts/combobox.md)**. This list goes to the first letters and does not get shorter; that one does.
- A tap does something, and no value stays
  
  **Then: [Menu](../parts/menu.md)**. A select keeps what one chose and sends it with the form.

**Other components send you here when**

- A person picks a value that goes out with a form (Rather than [Menu](menu.md): a menu does something; a select has a value, a label and an error)
- A person sets a value, and it stays (Rather than [Split button](split-button.md): an item here does its work at once)
- The colour stands for a thing, such as a kind of work (Rather than [Any colour](any-colour.md): one looks for the name of the thing, and the app has the colour)
- There are more than about seven, or the list grows (Rather than [Choice](choice.md): the component shows all of them and has no way to fold or scroll)
- There are up to about thirty, and a person knows their order (Rather than [Combobox](combobox.md): the browser has the list, and on a phone its own wheel)
- Only the month or the year counts (Rather than [Date](date.md): a day that nobody knows would have to be made up)
- It is one of a few named values (Rather than [Edit in place](edit-in-place.md): one press shows the values and the next one picks: words in between would only cost a press)
- All good answers are known, there are many, and one list with all of them is enough (Rather than [Field](field.md): the browser shows the list, and goes to the letters that one types)
- A person picks the unit (Rather than [Field extras](field-extras.md): a unit here is fixed: write a select beside the field, with a label of its own)
- All of it is one short list (Rather than [Pick in levels](pick-in-levels.md): with one level there is no way to go)
- There are more than about seven, or the list grows (Rather than [Radio](radio.md): a long column of circles pushes the rest of the form away)
- A person picks one of many known answers (Rather than [Search](search.md): a search can find nothing, and a list cannot)
- It sets one of many values (Rather than [Many tabs](many-tabs.md): it shows no panel, so a list that opens is enough)
- There is one thing to filter by (Rather than [Filter rules](filter-rules.md): a list with "all" on top needs no rule)

## How to use it

### Your app gives

- A native select with its options, and a label that is always in sight
- A first option with an empty value and a word that asks, when there is no good answer to begin with; then required does its work
- The words of the hint and of the error, with hidden on the error
- For a date the component date, and not three lists

**The markup alone, with no script**

select.html:

```html
<div data-part="select" data-el="select">
<label data-el="label" for="sound">Sound</label>
<select data-el="input" id="sound" required>
<option value="">Choose a sound</option>
<option selected>Rain</option>
<option>Wind</option>
<option>Sea</option>
</select>
<p data-el="hint">It plays when you write.</p>
<p data-el="error" hidden>Choose one of the sounds.</p>
</div>
```

## Get the most out of it

### Words

- The label is a noun: "Sound"
- The first option asks: "Choose a sound". It is no answer
- The options have an order that a person knows: by letters, by size, or the most used one first
- The error says what to do: "Choose one of the sounds."

### Limits

- No public app runs on this component yet
- The open list is the browser's: on a phone it is the wheel or the sheet of the phone, and no theme reaches it
- One line for an option: no picture and no second line
- The themes are not tested from right to left
- No person has tested it with a screen reader

### Yes or no in a list

**Not so.** Two taps for what one tap does, and the two answers are out of sight: that is a checkbox.

select.bad-two.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div data-part="select" data-el="select">
<label data-el="label" for="news">Send me news</label>
<select data-el="input" id="news">
<option>Yes</option>
<option>No</option>
</select>
</div>

<script type="module">
import './lib/select.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Choice](../parts/choice.md), [Radio](../parts/radio.md), [Field](../parts/field.md), [Combobox](../parts/combobox.md)

## Keys and access

| Key | What it does |
|---|---|
| `all of them` | native: the browser opens the list, and goes to the letters that one types |

- The label is its name, the hint and the error are read with it
- The browser says how many options there are and which one is chosen
- An error is said when it comes, and the list is heard as not valid

## What it is made of

### Elements

- **select**: any element; it is the component
- **input**: a native select, with its options in it
- **label**: a label
- **hint**: optional: words that are always there
- **error**: optional: the app's words, hidden while the value is valid

#### Order

- **label, input**: as one reads: the name is over the input or at its left

#### The rule

required, with a first option that has an empty value: then the browser knows that nothing is chosen. Or the app's own with `setCustomValidity()`

### States

- **rest**: as it is
- **hover**: `input:hover`
- **focus**: `input:focus-visible`
- **nothing chosen**: `input:has(option[value=""]:checked)`
- **not valid**: `input[aria-invalid="true"]`
- **disabled**: `input:disabled`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **change**: native
- **`partchange`**: {valid}, before the error shows or goes. `preventDefault()` leaves it to the app

### Rules

#### The library never

- draws a list of its own
- changes the value

#### The library writes

- for on the label, id where one is missing
- `aria-describedby` from the hint and the error that show
- `aria-invalid`, only with an error element
- role alert on the error
- hidden on the error

#### When your app draws the state (data-controlled)

the app writes all of these

#### A theme draws

- label, value, hint and error, and a sign that a list opens
- the closed control only: the open list is the browser's
- not valid in more than its colour
- place for the error, so that nothing moves
- a focus mark with 3:1 against the ground
- a height of 44 px or more
- text at 4.5:1; 16 px or more in the input (`lib.css` holds it)

### Status

- **State**: (Done)
- **Since**: [`ffec0da`](https://github.com/apcanario/toolkit/commit/ffec0da), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.1.0 (2026-12-25)

## Themes

- **Drawn in**: minimal, esc, ram, wado, rdr, academy, rstr, rlx, grv, portfolio, rcl, fantasy, scifi, eightbit, tube

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
