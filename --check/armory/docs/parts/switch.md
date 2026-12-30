[Inputs and selection](../components.md#inputs-and-selection)

# Switch

(Done)

One setting with a name that is on or off, and that acts at once.

It works, each theme draws it, and no change is planned.

## The component

### Three settings

**Good.** Each has a name, each acts at once, and the line under them says what one gets.

switch.settings.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<style>
/* a theme draws the state. With no theme this line does */
[aria-checked="true"] { font-weight: bold; box-shadow: inset 0 0 0 2px; }
</style>

<button type="button" data-part="switch" data-el="switch" value="remind" aria-checked="true">Reminders</button>
<button type="button" data-part="switch" data-el="switch" value="buzz">Vibration</button>
<button type="button" data-part="switch" data-el="switch" value="weekend">Weekends too</button>
<p></p>

<script type="module">
import './lib/switch.js';
import { mount } from './lib/core.js';

const on = { remind: true, buzz: false, weekend: false };
const say = () => { document.querySelector('p').textContent = on.remind ? `A reminder at nine${on.weekend ? '' : ', Monday to Friday'}${on.buzz ? ', and the phone shakes' : ''}.` : 'No reminder.'; };
// it comes before the change: `on` is what the switch will be
for (const one of document.querySelectorAll('[data-part="switch"]')) one.addEventListener('partchange', e => { on[one.value] = e.detail.on; say(); });
say();
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Switch from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py switch --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`switch.js`](../try/lib/switch.js)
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

- A setting of the page is on or off, and one sees at once what it does (Seen in [rstr src/app/App.tsx](https://github.com/apcanario/rstr/blob/652497f/src/app/App.tsx): anyRow, the switch "Any style", which changes the palettes that the control over it offers)
- A thing in a list stays there and counts or does not count (Seen in [rstr src/app/App.tsx](https://github.com/apcanario/rstr/blob/652497f/src/app/App.tsx): `textRow()`, the switch of a line of text, which leaves the poster and keeps its words)
- An effect is in the sound or not, and it stands beside the dials of the other effects (Seen in [groovebox src/ui/tabs/MixTab.tsx](https://github.com/apcanario/groovebox/blob/762b969/src/ui/tabs/MixTab.tsx): `SpaceDials()`, the switch "Lo-fi" beside two dials)

### Not when

- The two values have names of their own
  
  **Then: [Choice](../parts/choice.md)**. "Light" and "Dark": nobody can say which of them is "on".
- It changes at the next bar of the music and not now
  
  **Then: [Queued switch](../parts/queued-switch.md)**. A switch that is on and does not sound yet is a lie; that component shows "it waits".
- It is a tool in a row of tools, and a person puts it away after the work
  
  **Then: [Button](../parts/button.md)**. A button with `aria-pressed` is a tool in the hand; a switch is a setting that is still there tomorrow.
- It is a setting that counts only after a tap on Save, or a form sends it
  
  **Then: [Switch field](../parts/switch-field.md)**. A switch acts at once and sends nothing with a form; that one is saved with the rest.
- A person agrees to something in a form, or ticks what is true
  
  **Then: [Checkbox](../parts/checkbox.md)**. "I have read it" is ticked, and not turned on.
- It only opens more settings under it
  
  **Then: [Disclosure](../parts/disclosure.md)**. To open a place is not to turn a thing on. When it does both, take a switch and a disclosure.
- It is a thing to do, and then it is over
  
  **Then: [Tick row](../parts/tick-row.md)**. "on" says that something works from now; a tick says that it is done.
- It is one button in a top bar that turns the page from dark to light
  
  **Then: [Theme](../parts/theme.md)**. There is no room for a name and a state there, and it begins at what the system asks for.

**Other components send you here when**

- It is a setting that has a name and is on or off (Rather than [Button](button.md): a switch shows both states and says "on" or "off"; a pressed button looks like a tool in the hand)
- It acts at once, with no form to send (Rather than [Checkbox](checkbox.md): a person who ticks a box looks for the button that saves it)
- It is only on or off (Rather than [Choice](choice.md): "On" and "Off" as two buttons take two places to say one thing)
- The value is on or off (Rather than [Edit in place](edit-in-place.md): one press does it, and there is nothing to type)
- It is one setting that is on or off (Rather than [Filter rail](filter-rail.md): a rail of one mark says nothing)
- Each setting acts at once (Rather than [Form](form.md): there is nothing to send, so nothing can be wrong when it is sent)
- It can turn at once (Rather than [Queued switch](queued-switch.md): a wait with no reason looks like a fault)
- It works at once, with nothing to save (Rather than [Switch field](switch-field.md): a person who turns it on looks for what changed; that one tells the app at each turn)
- It stands in a list of settings (Rather than [Theme](theme.md): a switch says on and off beside its name)
- It turns a thing on (Rather than [Disclosure](disclosure.md): to open a place is not to turn a thing on)
- It turns something on that works from then on (Rather than [Tick row](tick-row.md): a switch says on and off; a line through the words says that it is over)
- A person turns it on and off (Rather than [State](state.md): nobody can press a state)

## How to use it

### Your app gives

- A button with the name of the setting in it, or in `aria-label`
- `aria-checked="true"` when it is on at the start
- What it does, in the listener of `partchange`, and that it is still so at the next visit

**The markup alone, with no script**

switch.html:

```html
<button type="button" data-part="switch" data-el="switch" aria-checked="true">Haptics</button>
<button type="button" data-part="switch" data-el="switch" aria-checked="false">Motion</button>
<button type="button" data-part="switch" data-el="switch" aria-checked="false" disabled>Timer</button>
```

## Get the most out of it

### Words

- The name of the thing, one to three words: "Weekends too"
- The name is the same in both states: no "on" or "off" in it
- Say what is there when it is on: "Sound", and not "Mute"

### Limits

- Little use yet: two public apps have the case, and none of them runs on this component
- It sends nothing with a form: `switch-field` does
- A drag of the thumb does nothing: it is a tap
- Before the script runs it is a plain button, and nobody hears that it is a switch
- The themes are not tested from right to left
- No person has tested it with a screen reader

### A name that says the state too

**Not so.** A screen reader says "Reminders off, switch, off", and after a tap a person hears two changes.

switch.bad-name.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<style>
/* a theme draws the state. With no theme this line does */
[aria-checked="true"] { font-weight: bold; box-shadow: inset 0 0 0 2px; }
</style>

<button type="button" data-part="switch" data-el="switch" aria-checked="false">Reminders off</button>

<script type="module">
import './lib/switch.js';
import { mount } from './lib/core.js';

// the state is in aria-checked already: leave the name alone
const one = document.querySelector('[data-part="switch"]');
one.addEventListener('partchange', e => { one.textContent = `Reminders ${e.detail.on ? 'on' : 'off'}`; });
mount(document);
</script>
```

### Beside it

[Switch field](../parts/switch-field.md), [Choice](../parts/choice.md), [Button](../parts/button.md), [Queued switch](../parts/queued-switch.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | turn it (native) |

- It is heard as a switch with its name, on or off
- Each one is a stop of the keyboard
- The theme shows on and off with no colour: the front check asks for it

## What it is made of

### Elements

- **switch**: a button; it is the component, named by its words or `aria-label`

#### Takes

- **`--switch-slide`**: how the knob goes and the way gets its colour, as a transition of translate and background-color: of the theme

### States

- **off**: `[aria-checked="false"]`
- **on**: `[aria-checked="true"]`
- **hover**: `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **disabled**: `:disabled`, `[aria-disabled="true"]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **click**: native
- **`partchange`**: {on}, before the change. `preventDefault()` leaves the state to the app

### Rules

#### The library never

- handles a drag of the thumb
- waits for a Save button: a switch acts at once; for a value that a form sends, use `switch-field` or a checkbox

#### The library writes

- role switch
- `aria-checked`

#### When your app draws the state (data-controlled)

the app writes the role and `aria-checked`

#### A theme draws

- on and off, so that one sees which is which without colour
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (Done)
- **Since**: [`361cd11`](https://github.com/apcanario/toolkit/commit/361cd11), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.4.0 (2026-12-28)
- Version 0.1.0 (2026-12-25)

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
