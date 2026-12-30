[Feedback and status](../components.md#feedback-and-status)

# Waiting

(In progress)

The app works on something, and nobody knows how long: a sign, a line of words, and a word at the end.

It works, but not each theme draws it yet.

## The component

### A list that comes from a server

**Good.** The button keeps the focus, the wait is said after a second, and at the end one hears how many there are.

waiting.invoices.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/waiting.css">

<button type="button" id="load">Load the invoices</button>
<div data-part="waiting" data-el="waiting" data-region="invoices">
<span data-el="sign" aria-hidden="true" hidden>…</span>
<p data-el="said" role="status"><span data-el="start" hidden>The invoices are on their way</span><span data-el="done" hidden>3 invoices are there</span><span data-el="failed" hidden>The invoices did not come. Load them again</span></p>
</div>
<ul id="invoices" aria-label="Invoices"></ul>

<script type="module">
import './lib/waiting.js';
import { mount } from './lib/core.js';

mount(document);
const part = document.querySelector('[data-part="waiting"]'), list = document.getElementById('invoices');
// an app asks its server here
const ask = () => new Promise(done => setTimeout(done, 2500, ['Mill bakery, 240', 'North garage, 1,180', 'Harbour school, 75']));
document.getElementById('load').addEventListener('click', async () => {
  if (part.dataset.is === 'work') return;
  part.dataset.is = 'work';
  try {
    list.replaceChildren(...(await ask()).map(words => Object.assign(document.createElement('li'), { textContent: words })));
    part.dataset.is = 'done';
  } catch { part.dataset.is = 'failed'; }
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Waiting from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py waiting --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`said.js`](../try/lib/said.js)
- [`waiting.js`](../try/lib/waiting.js)
- [`lib.css`](../try/lib/lib.css)
- [`waiting.css`](../try/lib/waiting.css)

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

- A list comes from a server, and the rest of the page can be used meanwhile (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Wait with no known end": whole page, one area, in a row or in a button)
- The app looks something up beside a field or in a row (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Wait with no known end": the rest of the page still works when only one area loads)

### Not when

- It is known how much there is, or will be soon
  
  **Then: [Progress](../parts/progress.md)**. A bar says how much is left.
- The wait belongs to one button, and is short
  
  **Then: [Button](../parts/button.md)**. The button can say that it is busy, and then nothing new comes into the page.
- An answer is made in steps that have words
  
  **Then: [Work steps](../parts/work-steps.md)**. It tells the step of now, and keeps the list for later.
- A list or a page opens for the first time, and one knows how a row of it looks
  
  **Then: [Grey forms](../parts/grey-forms.md)**. The place is taken before the data comes, so nothing jumps.
- Something is done, and the person did not wait for it
  
  **Then: [Toast](../parts/toast.md)**. A note comes over the page and goes; here the words stand where the thing comes.

**Other components send you here when**

- Nobody knows what comes or how much (Rather than [Grey forms](grey-forms.md): a wrong shape is a wrong promise, and the page jumps all the same)
- The rows are there, and only new ones come in their place (Rather than [Grey forms](grey-forms.md): one goes on reading the old rows until the new ones are there)
- It is not known yet if there is something (Rather than [Nothing here](nothing-here.md): "nothing here" for a second and then a list is a wrong word)
- A list or a page loads, and nobody ever knows how much of it is there (Rather than [Progress](progress.md): a bar that never fills promises an amount that nobody has)
- A person waits for it now (Rather than [State](state.md): it says the start and the end of a wait aloud, and a state says nothing by itself)

## How to use it

### Your app gives

- The words for the wait, for its good end and for its bad end
- A place for it in the page before the wait begins, beside what loads and not in it
- That the wait begins, and that it is over: also after a fault, or the sign stays for ever
- The thing itself in the page first, and then the word that it is there
- A button to try again: it stands beside the component, and is there all the time

**The markup alone, with no script**

waiting.html:

```html
<div data-part="waiting" data-el="waiting" data-is="work">
<span data-el="sign" aria-hidden="true"></span>
<p data-el="said" role="status"><span data-el="start">Looking for the address</span><span data-el="done" hidden>The address is there</span><span data-el="failed" hidden>No answer. Try it again</span></p>
</div>
<div data-part="waiting" data-el="waiting" data-is="work" data-area>
<span data-el="sign" aria-hidden="true"></span>
<p data-el="said" role="status"><span data-el="start">The invoices are on their way</span><span data-el="done" hidden>12 invoices are there</span><span data-el="failed" hidden>The invoices did not come. Load them again</span></p>
</div>
```

## Get the most out of it

### Words

- The wait says what comes: "The invoices are on their way", and not "Loading"
- The good end says what there is: "12 invoices are there"
- The bad end says what one can do: "The invoices did not come. Load them again"

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- It never gives up by itself: the app ends each wait
- A framework that makes the element anew during a wait begins it anew: it must keep it, and change its state
- A wait that begins and ends in one task of the script is not seen by the component, so it is not said
- Nothing says after a long time that it still waits
- No person has tested it with a screen reader

### The words in the box that loads

**Not so.** A screen reader keeps still about a box that is busy, and the list then takes the place of the words: nobody hears the start or the end.

waiting.bad-inside.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/waiting.css">

<div id="invoices">
<div data-part="waiting" data-el="waiting" data-is="work" data-region="invoices">
<span data-el="sign" aria-hidden="true" hidden>…</span>
<p data-el="said" role="status"><span data-el="start" hidden>Loading</span><span data-el="done" hidden>Done</span><span data-el="failed" hidden>Error</span></p>
</div>
</div>

<script type="module">
import './lib/waiting.js';
import { mount } from './lib/core.js';

mount(document);
setTimeout(() => { document.getElementById('invoices').innerHTML = '<ul><li>Mill bakery, 240</li></ul>'; }, 2500);
</script>
```

### Beside it

[Grey forms](../parts/grey-forms.md), [Progress](../parts/progress.md), [Work steps](../parts/work-steps.md), [Button](../parts/button.md), [Toast](../parts/toast.md), [Nothing here](../parts/nothing-here.md), [Work table](../parts/work-table.md)

## Keys and access

- A wait of less than a second is not said at its start, and its end always is
- The good end is heard and not seen: the thing itself is there to see. A bad end is both
- What loads says that it is busy, so a screen reader does not read half of it
- The focus stays where it is, and nothing is locked
- With less motion the sign stands still, and the words say the rest

## What it is made of

### Elements

- **waiting**: any element; it is the component, with `data-is`. In the page before the wait begins, and beside what loads, not in it
- **sign**: an empty element with `aria-hidden="true"` and hidden in the markup: what a theme draws
- **said**: what holds the three lines below: a screen reader hears when one of them comes
- **start**: words for the wait, with hidden in the markup: "The invoices are on their way"
- **done**: words for a good end, with hidden in the markup: "12 invoices are there". They are heard and not seen
- **failed**: words for a bad end and what one can do, with hidden in the markup. They are seen too

#### Takes

- **`data-is`**: the app writes it: "work", then "done" or "failed". With none nothing has begun: a page that comes with all of it there writes none. The element stays the same for the whole wait: one that is drawn anew begins its second anew, and says its words again
- **`data-region`**: optional: the id of what loads. It has `aria-busy="true"` for the time of the wait
- **`data-after`**: optional: ms until the sign and the words of the start come. 1000; 0: at once, for a wait that is always long
- **`data-area`**: optional: it stands in the place of what comes, for a part of the page or for the whole page. With none it is one line, beside a button or in a row

#### Layout

`waiting.css`: the line for a good end has a place of 1 px, so it is heard and not seen

#### Order

- **sign, start**: left to right

#### The rule

a wait of less than a second shows nothing, and its end is said all the same. A longer one is said at its start and at its end. The rest of the page can be used all the time, and the focus stays where it is

### States

- **not begun**: with no `data-is`
- **just begun**: `[data-is="work"]`, and sign and start are hidden
- **at work**: `[data-is="work"]`, and sign and start show
- **done**: `[data-is="done"]`: nothing is seen
- **failed**: `[data-is="failed"]`: words with no sign
- **in an area**: `[data-area]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller

### Events

None.

### Rules

#### The library never

- covers the page or takes the focus
- writes a word
- says that it still waits
- ends a wait after a time: the app says that it failed

#### The library writes

- role status on said
- hidden on sign, start, done and failed
- `aria-busy` on what `data-region` names

#### When your app draws the state (data-controlled)

the app shows and hides the sign and the lines, has the time, and writes `aria-busy` on what loads

#### A theme draws

- the sign at 3:1, in one line with the words, and larger in an area
- a sign that is a sign too when it stands still
- a bad end told from the wait with no colour
- text at 4.5:1
- no motion with prefers-reduced-motion

### Status

- **State**: (In progress)
- **Since**: [`d51db8a0`](https://github.com/apcanario/toolkit/commit/d51db8a0), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Wait with no known end" of docs/plans/ar-17/README.md: the second before it shows is of Atlassian, the word at the end of Carbon. The role status and `aria-busy` of WAI-ARIA 1.2, and WCAG 2.2, 4.1.3. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
