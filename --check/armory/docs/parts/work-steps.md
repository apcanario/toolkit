[Feedback and status](../components.md#feedback-and-status)

# Work steps

(Done)

One line that says what a machine does now for an answer, and after it a fold with the steps that it took.

It works, each theme draws it, and no change is planned.

## The component

### A map of the river

**Good.** A clock gives the steps, one fails and the answer comes all the same; it can be stopped.

work-steps.maps.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/work-steps.css">
<style>body { margin: 0; font: 16px/1.5 system-ui, sans-serif; } button { border: 1px solid; border-radius: 6px; background: none; color: inherit; font: inherit; } :focus-visible { outline: 3px solid; outline-offset: 2px; } [data-turn]::before { content: "+"; } details[open] > summary > [data-turn]::before { content: "\2212"; } [data-run] { border: 3px dotted; border-radius: 50%; animation: turn 2s linear infinite; } @keyframes turn { to { rotate: 1turn; } } @media (prefers-reduced-motion: reduce) { [data-run] { animation: none; } } #ask { min-height: 44px; margin: 12px 18px; padding: 0 16px; }</style>

<button type="button" id="ask">Ask for a map of the river</button>
<div data-part="work-steps" data-el="work-steps" role="group" aria-label="Answer of the helper">
<details data-part="disclosure" data-el="fold" hidden><summary data-el="head"></summary><ol data-el="steps"></ol></details>
<p data-el="now" hidden></p>
<button data-el="stop" type="button" hidden>Stop</button>
<p data-el="told" role="status"></p>
<div data-el="answer"></div>
</div>

<script type="module">
import { done, failed, start, step } from './lib/instruments/work-steps.js';
import { mount } from './lib/core.js';

mount(document);
const part = document.querySelector('[data-part="work-steps"]'), answer = document.querySelector('[data-el="answer"]');
let late = 0;
// in your app the steps come from the machine that works; here a clock gives them
const WORK = [() => step(part, 'looks for: river maps, 1780 to 1820'), () => step(part, 'reads: map 9'), () => failed(part, 'it is being repaired'), () => step(part, 'reads: map 14'), () => { answer.textContent = 'Map 14 is the one: it has the old bridge.'; done(part); }];
document.querySelector('#ask').addEventListener('click', () => {
  clearTimeout(late);
  answer.textContent = '';
  start(part);
  const next = i => { WORK[i]?.(); if (i < WORK.length) late = setTimeout(next, 900, i + 1); };
  next(0);
});
part.addEventListener('partchange', e => { if (e.detail.phase === 'stop') { clearTimeout(late); answer.textContent = 'You stopped it.'; } });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Work steps from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py work-steps --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`disclosure.js`](../try/lib/disclosure.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/make.js`](../try/lib/instruments/make.js)
- [`instruments/work-steps.js`](../try/lib/instruments/work-steps.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/work-steps.css`](../try/lib/instruments/work-steps.css)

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

- An answer takes more than two seconds, and is made of steps that a person understands (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i11/cases.md), work steps 1: what is done now)
- A person may want to see how an answer was made, and what did not work (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i11/cases.md), work steps 2: how it was made)
- A screen reader must not hear each step (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i11/cases.md), work steps 3: the whole talk again at each step)

### Not when

- It is known how long it takes, or how many there are
  
  **Then: [Progress](../parts/progress.md)**. A bar says how far it is; a line of words does not.
- It is a text that a person opens, and nothing works
  
  **Then: [Disclosure](../parts/disclosure.md)**. The line of now and the count would never be used.
- Something is done, and there is no answer
  
  **Then: [Toast](../parts/toast.md)**. It says so one time and goes away.
- It is a list of errors for the people who repair the machine
  
  **Then: Nothing here**. A step is one short line for the person who asked.

**Other components send you here when**

- A machine works in steps and one waits for it (Rather than [Form steps](form-steps.md): it says what is being done now, and nobody goes back in it)
- It is what a machine did for an answer, and it says what it does now (Rather than [Disclosure](disclosure.md): the line of now stands where the fold comes after it, and nothing moves)
- An answer is made in steps that have words (Rather than [Progress](progress.md): it tells which step it is, and not how many are left)
- An answer is made in steps that have words (Rather than [Waiting](waiting.md): it tells the step of now, and keeps the list for later)
- A person watches a machine at its work, step by step (Rather than [Machine mark](machine-mark.md): it shows what goes on now; this mark says who made what is done)

## How to use it

### Your app gives

- The words of each step, when it begins: no more than the person may see on this screen
- A word when a step failed, and the end of the work
- The answer, under the line
- What stops the work, when a person can stop it

**The markup alone, with no script**

work-steps.html:

```html
<div data-part="work-steps" data-el="work-steps" role="group" aria-label="Answer of the helper">
<details data-part="disclosure" data-el="fold" hidden><summary data-el="head"></summary><ol data-el="steps"></ol></details>
<p data-el="now" hidden></p>
<button data-el="stop" type="button" hidden>Stop</button>
<p data-el="told" role="status"></p>
<div data-el="answer"></div>
</div>
```

## Get the most out of it

### Words

- A step begins with what is done: looks for, reads, compares
- One line of up to 40 letters on a phone; a longer one is whole only in the list
- Why a step failed is a fact: it is being repaired

### Limits

- One work at a time in one component
- 2 to 20 steps are best; the list has no end
- The steps are gone when the page is loaded again, until the app gives them again
- The answer is read whole at the end: a long one takes long
- A step that comes after the end of the work begins new work

### A copy of forty photos

**Not so.** The number is known: a bar says it, and forty steps say nothing to read.

work-steps.bad-copy.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/work-steps.css">
<style>body { margin: 0; font: 16px/1.5 system-ui, sans-serif; } button { border: 1px solid; border-radius: 6px; background: none; color: inherit; font: inherit; } :focus-visible { outline: 3px solid; outline-offset: 2px; } [data-turn]::before { content: "+"; } details[open] > summary > [data-turn]::before { content: "\2212"; } [data-run] { border: 3px dotted; border-radius: 50%; animation: turn 2s linear infinite; } @keyframes turn { to { rotate: 1turn; } } @media (prefers-reduced-motion: reduce) { [data-run] { animation: none; } }</style>

<div data-part="work-steps" data-el="work-steps" role="group" aria-label="Copy of the photos">
<details data-part="disclosure" data-el="fold" hidden><summary data-el="head"></summary><ol data-el="steps"></ol></details>
<p data-el="now" hidden></p>
<button data-el="stop" type="button" hidden>Stop</button>
<p data-el="told" role="status"></p>
<div data-el="answer"></div>
</div>

<script type="module">
import { done, step } from './lib/instruments/work-steps.js';
import { mount } from './lib/core.js';

mount(document);
const part = document.querySelector('[data-part="work-steps"]');
for (let i = 1; i <= 40; i++) step(part, `copies photo ${i} of 40`);
done(part);
</script>
```

### Beside it

[Disclosure](../parts/disclosure.md), [Toast](../parts/toast.md), [Cited answer](../parts/cited-answer.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | open and close (native) |
| `Tab` | to stop while it works, then to the fold |

| Gesture | What it does |
|---|---|
| tap | on the line: the steps, and away again |

- The first step is said, then no more than one in five seconds, and at the end the answer and not the steps
- The answer says that it is not ready until the work is done
- A step that failed has a word and not only a colour
- With less motion the mark stands still
- Not tested: a person who uses it with a screen reader

## What it is made of

### Elements

- **work-steps**: any element with an `aria-label`; it is the component
- **fold**: a details, the component disclosure, hidden at the start
- **head**: its summary; the library writes the count in it
- **steps**: empty: the library writes the steps in it
- **now**: the step of now, for the eye; hidden at the start
- **stop**: optional: the button that stops the work, hidden at the start
- **told**: role=status: what a screen reader hears of the steps
- **answer**: optional: the answer of the app, under the line
- **data**: optional: script type=application/json with what `fill()` takes

#### Drawn in

reading

#### Data

- **steps**: ["looks for: river maps", { text, failed: true or "why" }]: of a talk that is loaded again
- **stopped**: true: a person stopped it
- **words**: steps, failed, begins, stopped, bad, lang. WORDS has the English ones

#### Layout

`work-steps.css`, the same in each theme: a line of 44 px, and the answer under it. The step of now and the fold stand in the same place

### States

- **at work**: `data-is="work"`; `aria-busy="true"` on answer
- **done**: `data-is="done"`
- **a step failed**: `data-is="failed"`, `data-failed` on the step
- **stopped by a person**: `data-is="stopped"`
- **open**: `details[open]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller letters, less room and lower targets, in each theme that the base draws

### Events

- **`partchange`**: { phase: "stop", by }: before a tap on stop does it; `preventDefault()` lets the work go on. The fold sends the event of the disclosure, { open }: look at e.target

#### Calls

- **step(part, words)**: the step of now; the first one begins the work, and one after `done()` begins new work: so none may come late
- **failed(part, why)**: the step of now failed; the work goes on
- **`done(part)`**: the answer is there; the steps fold away
- **`stopped(part)`**: the app stopped the work for a person
- **`start(part)`**: new work; needed only after a stop, for a late step does not begin it again
- **fill(part, data)**: steps that were done before, and the words

```js
import { fill, start, step, failed, done, stopped } from './lib/instruments/work-steps.js';
```

### Rules

#### The library never

- knows how long it takes: that is a bar
- says each step aloud
- opens the steps itself

#### The library writes

- `data-is` on the component
- hidden on fold, now and stop
- all that is in head, steps, now and told
- `aria-busy` on answer, and `aria-live="polite"` while it works and three seconds more

#### When your app draws the state (data-controlled)

no: the calls are the state

#### A theme draws

- a mark that moves while it works, and stands with less motion
- the line of now
- the count with the mark that turns
- the steps with their numbers
- the word of a step that failed
- the button that stops
- a focus mark with 3:1
- words with 4.5:1

### Status

- **State**: (Done)
- **Since**: [`68a2c9f`](https://github.com/apcanario/toolkit/commit/68a2c9f), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

An app of the same person that is not public; docs/plans/i11/cases.md. New here: a screen reader hears a step in five seconds at most and then the answer, a step that failed has a word, a line of 44 px in which nothing moves

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
