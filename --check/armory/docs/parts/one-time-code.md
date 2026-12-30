[Inputs and selection](../components.md#inputs-and-selection)

# One time code

(In progress)

A field for the short code that comes in a message or from an app.

It works, but not each theme draws it yet.

## The component

### A sign-in with a code from a message

**Good.** The code goes to the server as soon as it is whole, a wrong one says why and is typed over at once, and there is a way to get a new one.

one-time-code.sign-in.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/one-time-code.css">
<style>[data-el="cells"] { gap: 6px; max-width: 340px } [data-el="cell"] { display: grid; place-items: center; min-height: 52px; border: 1px solid; font-size: 24px } [data-el="cell"][data-now] { outline: 2px solid }</style>

<form>
<div data-part="field" data-el="field">
<label data-el="label" for="code">Code from the message</label>
<div data-part="one-time-code" data-el="one-time-code">
<input data-el="input" id="code" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" required>
<span data-el="cells" aria-hidden="true"><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span></span>
</div>
<p data-el="hint">6 digits, sent to the number that ends in 21. Here 482913 is the right one</p>
<p data-el="error" hidden>Write all 6 digits</p>
</div>
<button>Sign in</button>
<button type="button" id="again">Send a new code</button>
</form>
<p role="status"></p>

<script type="module">
import './lib/field.js';
import { refuse } from './lib/one-time-code.js';
import { mount } from './lib/core.js';

mount(document);
const form = document.querySelector('form'), code = document.querySelector('[data-part="one-time-code"]'), told = document.querySelector('[role="status"]');
// your server answers this
const isRight = async value => value === '482913';

// the code is whole: nobody has to press the button
code.addEventListener('partchange', e => { if (e.detail.value) form.requestSubmit(); });
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (await isRight(new FormData(form).get('code'))) told.textContent = 'You are signed in';
  else refuse(code, 'This is not the code of the last message. Look at it again');
});
document.getElementById('again').addEventListener('click', () => { told.textContent = 'A new code is on its way'; });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use One time code from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Field comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py one-time-code field --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`entry.js`](../try/lib/entry.js)
- [`field.js`](../try/lib/field.js)
- [`one-time-code.js`](../try/lib/one-time-code.js)
- [`lib.css`](../try/lib/lib.css)
- [`one-time-code.css`](../try/lib/one-time-code.css)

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

- A person signs in, and a code comes to the phone or stands in an app for codes (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-28/README.md), One-time code: a code from a message or an app, which other kits have a field for)
- A person proves that an address or a number is theirs, before the first order (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-28/README.md), One-time code: the second case)

### Not when

- A person chooses the word and keeps it, as a password
  
  **Then: [Field](../parts/field.md)**. It must be hidden, and a password manager fills it; a code is seen and used one time.
- A number that one reads off a card, a bill or a parcel
  
  **Then: [Field](../parts/field.md)**. It is long and has spaces that people type, and the phone would offer a code of a message for it.
- How many of a thing
  
  **Then: [Number field](../parts/number-field.md)**. A code is no number: it can begin with a zero, and one more is no answer.
- A phone shows the code to another device
  
  **Then: [Qr code](../parts/qr-code.md)**. A camera reads it, and nobody types.

**Other components send you here when**

- It is a short code that came in a message or stands in an app for codes (Rather than [Field](field.md): it stands in this component, shows a cell for each character, and takes a paste of all of it)

## How to use it

### Your app gives

- The component `field` round it, with a label, a hint and an error
- As many cells as the code has characters
- A listener for `partchange` on the component: with detail.value the code is whole. Send it to the server then, and nobody has to press a button
- A button that sends too, for a person who wants to look first
- refuse(part, words) when the server says no, with words that say what to do
- A way to get another code, beside the field, and one that needs no code
- To get the most out of it: end the message with a line "@example.org #482913", with the name of your site. Then the phone knows whose code it is, and offers it on that site alone
- To get the most out of it: write only digits when you can. A phone shows large keys for them

Each example runs as you copy it: alone in an empty page, with `lib/` beside it and no theme.

### A code of letters and digits

**Good.** Small letters become capitals, so nobody has to think of it.

one-time-code.letters.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/one-time-code.css">
<style>[data-el="cells"] { gap: 6px; max-width: 460px } [data-el="cell"] { display: grid; place-items: center; min-height: 52px; border: 1px solid; font-size: 24px } [data-el="cell"][data-now] { outline: 2px solid }</style>

<div data-part="field" data-el="field">
<label data-el="label" for="reserve">One of your spare codes</label>
<div data-part="one-time-code" data-el="one-time-code" data-takes="letters">
<input data-el="input" id="reserve" name="reserve" type="text" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" maxlength="8" pattern="[0-9A-Za-z]{8}" required>
<span data-el="cells" aria-hidden="true"><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span></span>
</div>
<p data-el="hint">8 letters and digits, from the list that you kept</p>
<p data-el="error" hidden>Write all 8 letters and digits</p>
</div>
<p role="status"></p>

<script type="module">
import './lib/field.js';
import './lib/one-time-code.js';
import { mount } from './lib/core.js';

mount(document);
document.querySelector('[data-part="one-time-code"]').addEventListener('partchange', e => { if (e.detail.value) document.querySelector('[role="status"]').textContent = `Sent: ${e.detail.value}`; });
</script>
```

**The markup alone, with no script**

one-time-code.html:

```html
<div data-part="field" data-el="field">
<label data-el="label" for="code">Code from the message</label>
<div data-part="one-time-code" data-el="one-time-code">
<input data-el="input" id="code" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" required>
<span data-el="cells" aria-hidden="true"><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span></span>
</div>
<p data-el="hint">6 digits, sent to your phone</p>
<p data-el="error" hidden>Write all 6 digits</p>
</div>
```

## Get the most out of it

### Words

- The label says where the code is: "Code from the message", "Code from your app"
- The hint says how long it is, and where it went: "6 digits, sent to the number that ends in 21"
- The error for a code that is too short says the whole: "Write all 6 digits"
- The words of the server say what is wrong and what to do: "This code is too old. Ask for a new one", and not "Error"

### Limits

- No app has it yet, and four themes draw it: rcl, esc, portfolio and grv
- A code in which small and capital letters differ does not work: all letters become capitals
- More than about eight characters have no room on a phone: ask for a shorter code
- The offer of a phone was read and not tried: a test puts the code in as a browser does
- A magnifier that goes with the caret can stand a little beside the cell, for the caret is that of the unseen input
- A stroke of the mouse over the cells marks none of them: a press goes to one cell, and the keys mark some
- Only tried in Chromium
- No person has tested it with a screen reader

### The number of a card

**Not so.** Sixteen cells are too narrow on a phone, the spaces of the card are gone, and the phone offers a code of a message for it: take a field.

one-time-code.bad-card.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/one-time-code.css">
<style>[data-el="cells"] { gap: 2px } [data-el="cell"] { display: grid; place-items: center; min-height: 40px; border: 1px solid } [data-el="cell"][data-now] { outline: 2px solid }</style>

<div data-part="field" data-el="field">
<label data-el="label" for="card">Number of your card</label>
<div data-part="one-time-code" data-el="one-time-code">
<input data-el="input" id="card" name="card" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="16" pattern="[0-9]{16}" required>
<span data-el="cells" aria-hidden="true"><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span><span data-el="cell"></span></span>
</div>
<p data-el="error" hidden>Write all 16 digits</p>
</div>

<script type="module">
import './lib/field.js';
import './lib/one-time-code.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Field](../parts/field.md), [Form](../parts/form.md), [Qr code](../parts/qr-code.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | to the input, and past all of it: it is one stop (native) |
| `a digit, a letter` | into the cell of now, and on to the next one. In a cell that is full it takes the place of what is there |
| `ArrowLeft, ArrowRight, Home, End` | to another cell (native) |
| `Backspace, Delete` | take one character away (native) |
| `Enter` | sends the form (native) |

- It is heard as one field with its label, its hint and its error, and never as six
- Nobody has to learn or copy the code: the phone puts it in, and a paste takes all of it
- It is one stop of the keyboard
- A wrong digit is typed over in its place
- With text of twice the size the cells grow, and the code stays in one row
- With forced colours each cell has its edge, and the cell of now its frame

## What it is made of

### Elements

- **field**: the component `field` round it: its label, its hint and its error, with all of its contract
- **one-time-code**: any element in the field, round the input and its cells; it is the component. Optional: `data-takes="letters"` for a code of letters and digits
- **input**: in it, first: one native input with `type="text"` and a name. It lies unseen over the cells, and a screen reader hears it alone
- **cells**: after the input: a span with `aria-hidden="true"`
- **cell**: in it: an empty span for each character of the code. How many there are is how long the code is. An app that changes that number later writes maxlength and pattern too

#### Takes

- **`data-takes`**: optional: "letters", for letters and digits. With none: digits alone

#### Layout

`one-time-code.css`: the cells in one row, from left to right in each language; the input over all of them. Before the script runs the cells are away, and it is a plain input

#### Order

- **cell**: left to right

#### The rule

the value is that of the one native input: it goes with the form under its name. What does not belong into a code is not taken: a space, a line, a letter among digits; letters become capitals. A paste puts in the whole code, also out of a sentence ("482 913 is your code"), wherever the caret stands. The error shows when a person leaves a code that is not whole, as in `field`

### States

- **rest**: as it is
- **hover**: `input:hover`
- **focus**: `input:focus`; the cell of now has `data-now`
- **marked**: `data-now` on more than one cell
- **empty**: cell:empty
- **not valid**: `input[aria-invalid="true"]`
- **disabled**: `input:disabled`
- **read only**: `input:read-only`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {value}, one time when the last character is there: typed, pasted or put in by the phone. The app can send the form now. {valid} comes from the field
- **input, change**: native, with each character
- **`sync(part)`**: the app calls it after it writes value in code

#### Calls

- refuse(el, words): the server said no. The words stand in the error, all of the code is marked and has the focus; with the first change they go. They need the error of the field; with none the browser shows them

```js
import { refuse } from './lib/one-time-code.js';
```

### Rules

#### The library never

- makes a cell
- sends the form
- reads a message: the browser offers the code
- says that a code is right

#### The library writes

- autocomplete, inputmode, maxlength and pattern on the input, when they are missing; for letters autocapitalize and spellcheck too
- value on the input: what belongs into the code, letters as capitals
- the text of each cell, and `data-now`
- `data-drawn` and `--code-cells` on the component
- after `refuse()`: the words and hidden on the error, and the validity of the input

#### When your app draws the state (data-controlled)

the app writes value, the text of the cells, `data-now` and `data-drawn`; `refuse()` marks the code and gives it the focus, and the app shows the words

#### A theme draws

- one box for each character, wide enough for a W
- the cell of now, with 3:1 against the ground, and a caret in it while it is empty
- not valid in more than its colour
- 44 px or more high, 24 or more when dense
- the input itself as a plain field, for a page with no script
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`f57221d6`](https://github.com/apcanario/toolkit/commit/f57221d6)
- **Tested by a person with a screen reader**: Not yet

**Where it comes from**

The comparison with other kits of 28 December 2026 (AR-24.9): Web Awesome and shadcn/ui have it. The value one-time-code of autocomplete in the HTML standard

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
