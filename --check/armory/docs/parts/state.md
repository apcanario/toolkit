[Feedback and status](../components.md#feedback-and-status)

# State

(In progress)

How a thing stands, in one or two words with a sign: open, late, done.

It works, but not each theme draws it yet.

## The component

### Three invoices, and one is paid

**Good.** The word and the sign change together, and the line under the table says which invoice it was.

state.invoices.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<table>
<caption>Invoices</caption>
<thead><tr><th scope="col">Customer</th><th scope="col">State</th></tr></thead>
<tbody>
<tr><th scope="row">Mill Bakery</th><td><span data-part="state" data-el="state" data-kind="fault">Late</span></td></tr>
<tr><th scope="row">Harbour School</th><td><span data-part="state" data-el="state" data-kind="work">On its way</span></td></tr>
<tr><th scope="row">Hill Library</th><td><span data-part="state" data-el="state">Draft</span></td></tr>
</tbody>
</table>
<button type="button" data-part="button" data-el="button">Mill Bakery has paid</button>
<p role="status"></p>

<script type="module">
import './lib/button.js';
import { mount } from './lib/core.js';

mount(document);
const late = document.querySelector('[data-part="state"]');
document.querySelector('[data-part="button"]').addEventListener('click', () => {
  late.dataset.kind = 'success';
  late.textContent = 'Paid';
  document.querySelector('[role="status"]').textContent = 'The invoice of Mill Bakery is paid';
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use State from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py button --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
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

- Each row of a table says how its record stands (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "State in one word": no word in a row of a table)
- The head of a record says how it stands (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "State in one word": shows the state of a thing with a word plus a colour and a shape)

### Not when

- The word sorts the thing, or a person can take it away
  
  **Then: [Tag](../parts/tag.md)**. "Porto" is not good or bad, and a sign would say that it is.
- A person must read what happened and what to do
  
  **Then: [Alert](../parts/alert.md)**. A sentence has no room in one word.
- It is known how far the work is
  
  **Then: [Progress](../parts/progress.md)**. "3 of 12" says more than "on its way".
- A person waits for it now
  
  **Then: [Waiting](../parts/waiting.md)**. It says the start and the end of a wait aloud, and a state says nothing by itself.
- A person turns it on and off
  
  **Then: [Switch](../parts/switch.md)**. Nobody can press a state.

**Other components send you here when**

- Only the state of today matters (Rather than [History](history.md): one word is read faster than the way to it)
- It says how a thing stands (Rather than [Person](person.md): that is a word with a sign, and nobody's face)
- The word says how the thing stands: "Late", "Paid" (Rather than [Tag](tag.md): a sign with a form of its own goes with the word there)
- It says how a thing stands: late, paid (Rather than [Count](count.md): a word says it, and a number does not)

## How to use it

### Your app gives

- The words, and the kind with them: info, work, success, warning, fault, or none
- One kind for one word in the whole app: "Late" is always a fault
- Both at the same time when it changes
- A line that a screen reader hears when one changes while a person looks
- In a column that sorts: the order of the states, for the letters give "Draft, Late, Paid"

**The markup alone, with no script**

state.html:

```html
<ul data-el="group" aria-label="What an invoice can be">
<li data-part="state" data-el="state">Draft</li>
<li data-part="state" data-el="state" data-kind="info">New</li>
<li data-part="state" data-el="state" data-kind="work">On its way</li>
<li data-part="state" data-el="state" data-kind="success">Paid</li>
<li data-part="state" data-el="state" data-kind="warning">Due soon</li>
<li data-part="state" data-el="state" data-kind="fault">Late</li>
</ul>
```

## Get the most out of it

### Words

- One or two words: "Late", "Due soon"
- The word alone says it: "Late", and not "Attention"
- How it is, and no order: "Not paid", and not "Pay"
- With no comma and no point

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- Six kinds and no more: two states of one kind differ in their word alone
- With no theme the word stands alone
- The red sign of a fault is for the ground of the page: on another ground look at it, it needs 3:1
- Printed with no grounds the signs are gone, and the words stay
- No person has tested it with a screen reader

### A sign with no word that says it

**Not so.** "Attention" and "OK" do not say what is the matter, so all of it hangs on the sign, and nobody hears that.

state.bad-word.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<ul data-el="group" aria-label="Invoices">
<li>Mill Bakery <span data-part="state" data-el="state" data-kind="fault">Attention</span></li>
<li>Harbour School <span data-part="state" data-el="state" data-kind="success">OK</span></li>
</ul>

<script type="module">
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Tag](../parts/tag.md), [Alert](../parts/alert.md), [Progress](../parts/progress.md), [Work table](../parts/work-table.md), [History](../parts/history.md), [Large number](../parts/large-number.md), [Count](../parts/count.md), [Person](../parts/person.md)

## Keys and access

- The words say it: the sign is drawn and is not heard
- Each kind has a sign with a form of its own, so it is told with no colour
- It is read in its place, and the keyboard does not stop there
- It says nothing aloud by itself: the line of the app does

## What it is made of

### Elements

- **state**: any element that holds words, as a span or an li; it is the component. Its words say the state, and `data-kind` says how a person should take it
- **group**: optional: what holds some of them, as a ul, with a name (`aria-label`)

#### Roles

none of its own, and it takes no focus: its words are read in their place. When one changes while a person looks, a line with `role="status"` that was in the page before says the thing and its new state: "Invoice 1042 is paid"

### States

- **neutral**: no `data-kind`: not begun, or it says nothing good or bad
- **information**: `[data-kind="info"]`: good to know
- **at work**: `[data-kind="work"]`: it goes on, and nobody must do a thing
- **success**: `[data-kind="success"]`: it is done, or right
- **warning**: `[data-kind="warning"]`: it needs a look soon
- **fault**: `[data-kind="fault"]`: it is wrong or late, and somebody must do something
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller words

### Events

None.

### Rules

#### The library never

- has code for it: the contract is this file
- writes a word, or picks the kind
- cuts the words

#### A theme draws

- a sign for each kind, with a form of its own, so that the six are told with no colour
- the sign at 3:1 against the ground, the words at 4.5:1
- long words in more than one line, never broken where the whole word has room, and the sign at the first one
- a paint that is not that of a button: nobody can press it

### Status

- **State**: (In progress)
- **Since**: [`e634a479`](https://github.com/apcanario/toolkit/commit/e634a479), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "State in one word" of docs/plans/ar-17/README.md. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
