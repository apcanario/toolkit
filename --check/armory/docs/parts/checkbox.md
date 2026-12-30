[Inputs and selection](../components.md#inputs-and-selection)

# Checkbox

(Done)

A thing in a form that is on or off, or some of a few things. It counts when the form is sent.

It works, each theme draws it, and no change is planned.

## The component

### Some of four days

**Good.** All are in sight, a tap on the words counts, and the first box shows when only some are on.

checkbox.days.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<fieldset data-part="checkbox" data-el="set">
<legend data-el="label">Water the plants on</legend>
<label data-el="item"><input data-el="box" type="checkbox" data-all><span data-el="words">All four days</span></label>
<label data-el="item"><input data-el="box" type="checkbox" name="day" value="mon" checked><span data-el="words">Monday</span></label>
<label data-el="item"><input data-el="box" type="checkbox" name="day" value="wed"><span data-el="words">Wednesday</span></label>
<label data-el="item"><input data-el="box" type="checkbox" name="day" value="fri" checked><span data-el="words">Friday</span></label>
<label data-el="item"><input data-el="box" type="checkbox" name="day" value="sun"><span data-el="words">Sunday</span></label>
</fieldset>

<script type="module">
import './lib/checkbox.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Checkbox from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py checkbox --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`checkbox.js`](../try/lib/checkbox.js)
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

- A person picks some of a few things, and a form sends them (A pattern of [WAI-ARIA: checkbox](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/))
- A person ticks what is done in a list (Seen in [2026-12-23-components.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/2026-12-23-components.md), tick row: ram ticks a task and a line goes through it)

### Not when

- It acts at once, with no form to send
  
  **Then: [Switch](../parts/switch.md)**. A person who ticks a box looks for the button that saves it.
- It is a setting of which one says that it is on or off, and the form saves it
  
  **Then: [Switch field](../parts/switch-field.md)**. "Messages, on" is how a person says it; a tick says that something is true or agreed.
- Only one of them can be on
  
  **Then: [Radio](../parts/radio.md)**. Two boxes that turn each other off do what nobody expects of a box.
- A few short values stand beside each other, and each acts at once
  
  **Then: [Choice](../parts/choice.md)**. A box and its words need a line of their own.
- There are more than about ten
  
  **Then: [Multiselect](../parts/multiselect.md)**. There some letters find each one, and the number stands at the field.

**Other components send you here when**

- Some of them can be on, and each needs a line of words (Rather than [Choice](choice.md): a button in a row has room for one or two words)
- There are up to about ten answers (Rather than [Multiselect](multiselect.md): all of them are in sight, and nothing opens)
- It waits for a person who taps Save (Rather than [Queued switch](queued-switch.md): nobody knows when that is: a bar comes by itself, and soon)
- More than one can be on (Rather than [Radio](radio.md): a radio that is on goes off only when another one goes on)
- It is one thing that is on or off (Rather than [Radio](radio.md): two radios with yes and no are one box)
- A person picks some of them, not one (Rather than [Select](select.md): a list where one picks many needs a key that is held, and nobody finds it)
- A yes is enough: "I have read this" (Rather than [Signature](signature.md): one press, and nobody has to draw)
- A person agrees to something in a form, or ticks what is true (Rather than [Switch](switch.md): "I have read it" is ticked, and not turned on)
- A person agrees to something, or ticks what is true (Rather than [Switch field](switch-field.md): "I have read it" is ticked, and not turned on)
- A person picks some of a list (Rather than [Switch field](switch-field.md): a list of ticks is read faster, and one box can lead the others)
- There are seven things or fewer (Rather than [Two lists](two-lists.md): all of them are in view, and a tick is the whole work)
- There are five things to say yes or no to (Rather than [Pick rows](pick-rows.md): a set of boxes with one that leads: no line for many)
- One wrong step does harm, as in a plan of medicines (Rather than [Step grid](step-grid.md): one stroke turns many steps, and nothing asks)

## How to use it

### Your app gives

- A native input in a label, with its words: a tap on the words counts too
- A fieldset with a legend, for two boxes or more
- Name and value on each box: a form sends no box that is off
- `data-all` on a box that leads the others, when there are four or more of them

**The markup alone, with no script**

checkbox.html:

```html
<fieldset data-part="checkbox" data-el="set">
<legend data-el="label">Remind me of</legend>
<label data-el="item"><input data-el="box" type="checkbox" data-all><span data-el="words">All three</span></label>
<label data-el="item"><input data-el="box" type="checkbox" name="remind" value="stretch" checked><span data-el="words">Stretch</span></label>
<label data-el="item"><input data-el="box" type="checkbox" name="remind" value="write"><span data-el="words">Write</span></label>
<label data-el="item"><input data-el="box" type="checkbox" name="remind" value="run" checked><span data-el="words">Long run</span></label>
</fieldset>
```

## Get the most out of it

### Words

- Say what is so when it is on: "Send me news", and not "Do not send me news"
- One line for each, and all of one set in the same form
- The legend asks or names them: "Remind me of"
- The leader says what it takes: "All four"

### Limits

- No public app runs on this component yet
- The leader is off until the script runs: the page cannot say "some of them" in its markup
- No error of its own: with required the browser shows one, in its own words
- One level: a leader does not lead another one
- The themes are not tested from right to left
- No person has tested it with a screen reader

### A box that says no

**Not so.** To be off means yes here: nobody knows what they agree to.

checkbox.bad-not.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div data-part="checkbox" data-el="set">
<label data-el="item"><input data-el="box" type="checkbox" name="no-news"><span data-el="words">Do not send me no news</span></label>
</div>

<script type="module">
import './lib/checkbox.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Radio](../parts/radio.md), [Switch](../parts/switch.md), [Switch field](../parts/switch-field.md), [Choice](../parts/choice.md), [Multiselect](../parts/multiselect.md), [Pick rows](../parts/pick-rows.md), [Signature](../parts/signature.md)

## Keys and access

| Key | What it does |
|---|---|
| `Space` | turns it (native) |

- It is heard as a checkbox with its words, on, off, or partly
- The legend is read with the first box that a person comes to
- Each box is a stop of the keyboard

## What it is made of

### Elements

- **set**: a fieldset; it is the component. For one box alone any element
- **label**: optional: the legend, for two boxes or more
- **item**: a label: it holds the box and its words, and all of it can be tapped
- **box**: an input of the type checkbox. One with `data-all` leads the others
- **words**: the name of the box

### States

- **rest**: as it is
- **on**: `input:checked`
- **some of them**: input:indeterminate
- **hover**: `item:hover`
- **focus**: `input:focus-visible`
- **pressed**: `item:active`
- **disabled**: `input:disabled`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **change**: native
- **`partchange`**: {on}, after a tap on the leader and before the others turn. `preventDefault()` leaves them as they are

### Rules

#### The library never

- acts at once on what the box means: a form sends it. For what acts at once: switch
- has code for a set with no leader

#### The library writes

- checked on the others, after a tap on the leader
- checked and indeterminate on the leader. A box that is off does not count

#### When your app draws the state (data-controlled)

the app writes checked and indeterminate

#### A theme draws

- on, off and some of them, so that one sees which is which without colour
- a mark of 24 to 28 px, and an edge with 3:1
- a focus mark with 3:1 against the ground
- a height of 44 px or more for each item
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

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
