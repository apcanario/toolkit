[Inputs and selection](../components.md#inputs-and-selection)

# Switch field

(In progress)

A setting in a form that is on or off, and is saved when the form is sent.

It works, but not each theme draws it yet.

## The component

### Two settings of a parcel, and Save

**Good.** Each name says what one gets, and the line under the form says what was sent.

switch-field.parcel.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<form>
<fieldset>
<legend>On the day</legend>
<div data-part="switch-field" data-el="switch-field">
<label data-el="item"><span data-el="words">Send me a message</span><input data-el="input" type="checkbox" role="switch" name="message" value="yes" checked></label>
<p data-el="hint">One hour before the driver comes</p>
</div>
<div data-part="switch-field" data-el="switch-field">
<label data-el="item"><span data-el="words">Leave it with a neighbour</span><input data-el="input" type="checkbox" role="switch" name="neighbour" value="yes"></label>
</div>
</fieldset>
<button>Save</button>
</form>
<p role="status"></p>

<script type="module">
import './lib/switch-field.js';
import { mount } from './lib/core.js';

mount(document);
document.querySelector('form').addEventListener('submit', e => {
  e.preventDefault();
  // off sends nothing, so ask if the name is there
  const sent = new FormData(e.target), on = [['message', 'a message'], ['neighbour', 'a neighbour']].filter(([name]) => sent.has(name)).map(([, words]) => words);
  document.querySelector('[role="status"]').textContent = `Saved: ${on.join(' and ') || 'nothing is on'}`;
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Switch field from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py switch-field --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`entry.js`](../try/lib/entry.js)
- [`switch-field.js`](../try/lib/switch-field.js)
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

- A form has a setting that stays on or off after it is saved, among fields that are saved with it (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Switch": its value does not go out with a form)
- "on" and "off" are the words that a person would say for it (A pattern of [WAI-ARIA: switch](https://www.w3.org/WAI/ARIA/apg/patterns/switch/))

### Not when

- It works at once, with nothing to save
  
  **Then: [Switch](../parts/switch.md)**. A person who turns it on looks for what changed; that one tells the app at each turn.
- A person agrees to something, or ticks what is true
  
  **Then: [Checkbox](../parts/checkbox.md)**. "I have read it" is ticked, and not turned on.
- A person picks some of a list
  
  **Then: [Checkbox](../parts/checkbox.md)**. A list of ticks is read faster, and one box can lead the others.
- The two values have names of their own
  
  **Then: [Radio](../parts/radio.md)**. "By post" and "by hand": nobody can say which of them is "on", and both go out with the form.

**Other components send you here when**

- It is a setting of which one says that it is on or off, and the form saves it (Rather than [Checkbox](checkbox.md): "Messages, on" is how a person says it; a tick says that something is true or agreed)
- It is yes or no (Rather than [Stars](stars.md): five steps ask for an answer that nobody has)
- It is a setting that counts only after a tap on Save, or a form sends it (Rather than [Switch](switch.md): a switch acts at once and sends nothing with a form; that one is saved with the rest)

## How to use it

### Your app gives

- A name for the input, and checked when it is on at the start
- A button that saves the form, in view near it
- On the server: no entry with that name means off
- A fieldset with a legend round two or more that belong together
- To get the most out of it: put the likely state in, and say in the hint what one gets when it is on
- To get the most out of it: take only this one or only `switch` on one page, so that nobody has to ask what is saved already

**The markup alone, with no script**

switch-field.html:

```html
<div data-part="switch-field" data-el="switch-field">
<label data-el="item"><span data-el="words">Someone is at home</span><input data-el="input" type="checkbox" role="switch" name="home" required checked></label>
<p data-el="hint">The driver rings one time</p>
<p data-el="error" hidden>Someone must be there to sign</p>
</div>
<div data-part="switch-field" data-el="switch-field">
<label data-el="item"><span data-el="words">Send me a message on the way</span><input data-el="input" type="checkbox" role="switch" name="message"></label>
</div>
<div data-part="switch-field" data-el="switch-field">
<label data-el="item"><span data-el="words">Insure it</span><input data-el="input" type="checkbox" role="switch" name="insure" checked disabled></label>
</div>
```

## Get the most out of it

### Words

- The name says what is there when it is on: "Send me a message"
- The name is the same in both states: no "on" or "off" in it
- No "not" in the name: "No messages", off, is a riddle

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- Off sends nothing with the form, as a checkbox does
- A drag of the thumb does nothing: it is a press
- It cannot be read only, for a checkbox cannot: write its state as words
- In a browser that does not know the role it is heard as a checkbox
- No person has tested it with a screen reader

### A setting that one would see at once

**Not so.** The page could turn dark at the press; a person who sees nothing change thinks that it is broken. Take switch.

switch-field.bad-at-once.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div data-part="switch-field" data-el="switch-field">
<label data-el="item"><span data-el="words">Dark page</span><input data-el="input" type="checkbox" role="switch" name="dark"></label>
<p data-el="hint">Works after you save</p>
</div>
<button type="button">Save</button>

<script type="module">
import './lib/switch-field.js';
import { mount } from './lib/core.js';

mount(document);
document.querySelector('button').addEventListener('click', () => { document.documentElement.style.colorScheme = document.querySelector('input').checked ? 'dark' : 'light'; });
</script>
```

### Beside it

[Switch](../parts/switch.md), [Checkbox](../parts/checkbox.md), [Form](../parts/form.md), [Field](../parts/field.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | to it (native) |
| `Space` | turns it (native) |
| `Enter` | sends the form, as in a checkbox (native) |

- It is heard as a switch with its name, on or off
- All of the line can be pressed, so it is easy to hit
- The hint and the error are heard with it
- The theme shows on and off with no colour: the front check asks for it

## What it is made of

### Elements

- **switch-field**: any element; it is the component
- **item**: a label: it holds the words and the input, and all of it can be tapped
- **words**: the name of the setting. It is the same when it is on and when it is off
- **input**: a native input with `type="checkbox"`, `role="switch"`, a name, and checked when it is on at the start. value is what is sent; with none it is "on"
- **hint**: optional: words that are always there
- **error**: optional, for one with required: the app's words, hidden while it is right

#### Order

- **words, input**: as one reads: the switch is after its name or under it

#### The rule

the value is that of the native input: on sends its name and its value, off sends nothing, a reset brings the first state back. It changes nothing before the form is sent

### States

- **off**: as it is
- **on**: `input:checked`
- **hover**: `item:hover`
- **focus**: `input:focus-visible`
- **pressed**: `item:active`
- **not valid**: `input[aria-invalid="true"]`
- **disabled**: `input:disabled`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **input, change**: native, after it is turned
- **`partchange`**: {valid}, before the error shows or goes. `preventDefault()` leaves it to the app

### Rules

#### The library never

- acts at once on what it means: the form sends it. For what acts at once: `switch`
- handles a drag of the thumb
- sends a word for off

#### The library writes

- `role="switch"` on the input, when it is missing
- `aria-describedby` from the hint and the error that show
- `aria-invalid`, only with an error element
- role alert on the error
- hidden on the error

#### When your app draws the state (data-controlled)

the app writes all of these

#### A theme draws

- on and off, so that one sees which is which with no colour
- a focus mark with 3:1 against the ground
- a height of 44 px or more for the item
- not valid in more than its colour
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`d352d31a`](https://github.com/apcanario/toolkit/commit/d352d31a), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Switch" of docs/plans/ar-17/README.md, and the switch from a native checkbox of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
