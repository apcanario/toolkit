[Feedback and status](../components.md#feedback-and-status)

# Progress

(In progress)

How far a longer job is, and what became of it.

It works, but not each theme draws it yet.

## The component

### 12 files that are sent

**Good.** The start and the end are said, and the count beside the bar is there for a person who asks.

progress.files.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div data-part="progress" data-el="progress">
<label data-el="label" for="bar">Files for July</label> <span data-el="value">0 of 12</span>
<progress data-el="bar" id="bar" max="12" value="0"></progress>
<p data-el="said" role="status"><span data-el="start" hidden>Sending 12 files</span><span data-el="done" hidden>12 files are sent</span><span data-el="failed" hidden>Stopped. The other files are still here</span></p>
</div>
<button type="button" id="send">Send 12 files</button>

<script type="module">
import './lib/progress.js';
import { mount } from './lib/core.js';

mount(document);
const part = document.querySelector('[data-part="progress"]'), bar = document.getElementById('bar'), words = part.querySelector('[data-el="value"]');
const at = n => { bar.value = n; words.textContent = `${n} of 12`; };
document.getElementById('send').addEventListener('click', () => {
  if (part.dataset.is === 'work') return;
  at(0);
  part.dataset.is = 'work';
  // an app writes how far it is each time a file is sent, and "failed" when one is not
  const time = setInterval(() => { at(bar.value + 1); if (bar.value === 12) { clearInterval(time); part.dataset.is = 'done'; } }, 400);
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Progress from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py progress --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`progress.js`](../try/lib/progress.js)
- [`said.js`](../try/lib/said.js)
- [`lib.css`](../try/lib/lib.css)
- [`progress.css`](../try/lib/progress.css)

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

- Files go to a server one after the other, and a person wants to know how many are left (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Progress bar": shows how much of a longer job is done)
- A report is made while the person goes on with other work, and at first nobody knows how long it takes (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Progress bar": known or unknown amount)

### Not when

- A list or a page loads, and nobody ever knows how much of it is there
  
  **Then: [Waiting](../parts/waiting.md)**. A bar that never fills promises an amount that nobody has.
- A button does its work in a moment
  
  **Then: [Button](../parts/button.md)**. The button itself can say that it is busy.
- It shows how loud a thing is
  
  **Then: [Meter](../parts/meter.md)**. A job goes one way, to its end; a level goes up and falls.
- It shows how full a place is
  
  **Then: [Used space](../parts/used-space.md)**. A full bar here says that all is done; there it says that nothing more goes in.
- A person sees where they stand on a way of stages
  
  **Then: [Ladder](../parts/ladder.md)**. There the person does the work, and each stage has its words.
- An answer is made in steps that have words
  
  **Then: [Work steps](../parts/work-steps.md)**. It tells which step it is, and not how many are left.

**Other components send you here when**

- The app makes the file, or brings it from another place (Rather than [Upload](upload.md): nobody picks a file there: how far it is is all there is to say)
- It says how much of a job is done (Rather than [Large number](large-number.md): a job has an end, and a bar shows how far it is)
- It says how far something is: 3 of 12 (Rather than [Count](count.md): it has an end)
- It is known how much is done (Rather than [Grey forms](grey-forms.md): a bar says how long it still takes)
- It shows how far the work is (Rather than [Meter](meter.md): work goes one way, to its end; a meter goes up and falls many times in a second)
- It is known how far the work is (Rather than [State](state.md): "3 of 12" says more than "on its way")
- It shows how far the work is (Rather than [Toast](toast.md): a note cannot be changed step by step: each new word is said again)
- A job goes on to its end, as files that are sent (Rather than [Used space](used-space.md): its bar gets full and that is good. Here full is a problem)
- It is known how much there is, or will be soon (Rather than [Waiting](waiting.md): a bar says how much is left)
- It is known how long it takes, or how many there are (Rather than [Work steps](work-steps.md): a bar says how far it is; a line of words does not)

## How to use it

### Your app gives

- A name for the job: what is sent, what is made
- The words for its start, its good end and its bad end; the component is in the page before the job begins
- How far it is, each time that something is done, in the bar and in words
- That it is done or failed: a full bar alone says nothing
- What a person can do after a bad end, as a button beside it
- One bar for all steps of one job, so that it does not go back
- To get the most out of it: a drawing of your own from the share, a number from 0 to 1 that stands on the component. A ring, or a line at the edge of a card, needs no code

Each example runs as you copy it: alone in an empty page, with `lib/` beside it and no theme.

### A ring that is drawn from the share

**Good.** The bar is still there for a screen reader, and the drawing takes one number from the component.

progress.ring.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<style>
/* --at is 0 to 1. The component writes it each time that the bar has a new value */
.ring { display: grid; place-items: center; width: 120px; height: 120px; border-radius: 50%; background: radial-gradient(closest-side, #fff 76%, transparent 78%), conic-gradient(#101014 calc(var(--at, 0) * 360deg), #ccc 0); color: #101014; }
/* the bar is heard and not seen: the ring is drawn from it */
[data-el="bar"] { position: absolute; width: 1px; height: 1px; clip-path: inset(50%); }
</style>

<div data-part="progress" data-el="progress">
<label data-el="label" for="bar">Files for July</label>
<div class="ring"><span data-el="value">0 of 12</span></div>
<progress data-el="bar" id="bar" max="12" value="0"></progress>
<p data-el="said" role="status"><span data-el="start" hidden>Sending 12 files</span><span data-el="done" hidden>12 files are sent</span><span data-el="failed" hidden>Stopped. The other files are still here</span></p>
</div>
<button type="button" id="send">Send 12 files</button>

<script type="module">
import './lib/progress.js';
import { mount } from './lib/core.js';

mount(document);
const part = document.querySelector('[data-part="progress"]'), bar = document.getElementById('bar'), words = part.querySelector('[data-el="value"]');
const at = n => { bar.value = n; words.textContent = `${n} of 12`; };
document.getElementById('send').addEventListener('click', () => {
  if (part.dataset.is === 'work') return;
  at(0);
  part.dataset.is = 'work';
  const time = setInterval(() => { at(bar.value + 1); if (bar.value === 12) { clearInterval(time); part.dataset.is = 'done'; } }, 400);
});
</script>
```

**The markup alone, with no script**

progress.html:

```html
<div data-part="progress" data-el="progress" data-is="work">
<label data-el="label" for="files-bar">Files for July</label><span data-el="value">3 of 12</span>
<progress data-el="bar" id="files-bar" max="12" value="3"></progress>
<p data-el="said" role="status"><span data-el="start">Sending 12 files</span><span data-el="done" hidden>12 files are sent</span><span data-el="failed" hidden>Stopped after 3 files. The others are still here</span></p>
</div>
<div data-part="progress" data-el="progress" data-is="work">
<label data-el="label" for="year-bar">Report for the year</label><span data-el="value"></span>
<progress data-el="bar" id="year-bar"></progress>
<p data-el="said" role="status"><span data-el="start">Making the report</span><span data-el="done" hidden>The report is there</span><span data-el="failed" hidden>The report was not made. Try it again</span></p>
</div>
```

## Get the most out of it

### Words

- The start says what happens and how much: "Sending 12 files"
- The end says what there is now: "12 files are sent", and not "Done"
- A bad end says what is so now: "Stopped after 3 files. The others are still here"
- The count is short, and is not in the words for the start: "3 of 12"

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- Some screen readers make a sound of their own for a bar that fills: that is the person's setting, and the component does not stop it
- It says a good and a bad end with the same calm: for one that stops the person take the component alert
- A framework that makes the element anew at each step says the start each time: it must keep it, and change the value in it
- It does not know how long the rest takes
- No person has tested it with a screen reader

### The count in the line that is said

**Not so.** Each file is said aloud, so a person hears twelve numbers and cannot work, and the end is "Done" with no word of what.

progress.bad-steps.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div data-part="progress" data-el="progress" data-is="work">
<label data-el="label" for="bar">Files for July</label>
<progress data-el="bar" id="bar" max="12" value="0"></progress>
<p data-el="said" role="status"><span data-el="start">0 of 12 files are sent</span><span data-el="done" hidden>Done</span><span data-el="failed" hidden>Error</span></p>
</div>

<script type="module">
import './lib/progress.js';
import { mount } from './lib/core.js';

mount(document);
const part = document.querySelector('[data-part="progress"]'), bar = document.getElementById('bar');
const time = setInterval(() => {
  bar.value += 1;
  part.querySelector('[data-el="start"]').textContent = `${bar.value} of 12 files are sent`;
  if (bar.value === 12) { clearInterval(time); part.dataset.is = 'done'; }
}, 400);
</script>
```

### Beside it

[Upload](../parts/upload.md), [Waiting](../parts/waiting.md), [Work steps](../parts/work-steps.md), [Alert](../parts/alert.md), [State](../parts/state.md), [Used space](../parts/used-space.md)

## Keys and access

- A screen reader says the start and the end, and no step between
- A person who goes to the bar hears its name and "3 of 12"
- A job that is under way when the page opens is not said by itself: its words are there to read
- With less motion a bar with no known end stands still, and looks like none of the others

## What it is made of

### Elements

- **progress**: any element; it is the component, with `data-is`
- **label**: what it is about: a label, or any other element
- **value**: optional: how far it is, in the app's words: "3 of 12". It stands outside `said`
- **bar**: a native progress with max and value. With no value nobody knows yet how much there is
- **said**: what holds the three lines below: a screen reader hears when one of them comes. In the page before the job begins
- **start**: words for the start: "Sending 12 files". They stay the same until the end
- **done**: words for a good end, with hidden in the markup
- **failed**: words for a bad end and what is so now, with hidden in the markup

#### Takes

- **`data-is`**: the app writes it: "work", then "done" or "failed". With none nothing has begun, and no line shows. To begin again: the bar back to its first value, then "work"; one with no known end goes back by itself. The element stays the same for the whole job: one that is drawn anew at each step says the start each time

#### Order

- **label, value**: left to right

#### The rule

a screen reader hears the start and the end, and no step between. A person who goes to the bar reads how far it is. A line that is in the page from the start is not said

### States

- **not begun**: with no `data-is`
- **at work**: `[data-is="work"]`
- **no known end**: `[data-is="work"]` with bar:indeterminate
- **done**: `[data-is="done"]`
- **failed**: `[data-is="failed"]`: the bar stays where it stopped
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller

### Events

None.

### Rules

#### The library never

- says a step
- writes a word
- knows that a job is done because the bar is full: the app says it
- takes the component away at the end

#### The library writes

- `--at` on the component: how much is done, 0 to 1, as `slider` writes it. With no known end it is `initial`, so var(`--at`, 0) gives its second value
- role status on said
- hidden on start, done and failed
- for on the label, or `aria-labelledby` on the bar
- `aria-valuetext` on the bar: the words of value
- value on the bar when it is done: full, also when nobody knew how much there is

#### When your app draws the state (data-controlled)

the app shows the line of what is so now, fills the bar at the end, writes `--at`, and writes the roles and the names

#### A theme draws

- the bar, from the side where one begins to read, and its track
- no known end told from each known value, also when it stands still
- done and failed told from work with no colour
- text at 4.5:1, the bar at 3:1
- no motion with prefers-reduced-motion

### Status

- **State**: (In progress)
- **Since**: [`d51db8a0`](https://github.com/apcanario/toolkit/commit/d51db8a0), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Progress bar" of docs/plans/ar-17/README.md, the roles progressbar and status of WAI-ARIA 1.2, and WCAG 2.2, 4.1.3. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
