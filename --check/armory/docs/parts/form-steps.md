[Inputs and selection](../components.md#inputs-and-selection)

# Form steps

(In progress)

A long form in three steps or more, one after the other, with a line that says which are done.

It works, but not each theme draws it yet.

## The component

### An order in four steps

**Good.** Each step asks for one thing, one goes back without losing an answer, and the last one shows all of it before it is sent.

form-steps.order.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/form.css">
<link rel="stylesheet" href="./lib/form-steps.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-el="fold"]:not([popover]) { gap: 4px; }
[data-el="step"] > button { width: 100%; }
[data-el="step"][data-is="now"] > button { font-weight: 700; }
[data-el="foot"] { gap: 8px; margin-top: 16px; }
button, input { min-height: 44px; box-sizing: border-box; }
label { display: block; }
</style>

<div data-part="form-steps" data-el="form-steps">
<nav data-el="steps" aria-label="Steps of the order">
<button type="button" data-el="open" popovertarget="o-steps" aria-expanded="false" data-away data-text="Step {at} of {of}: {name}">Step 1 of 4: Customer</button>
<ol data-el="fold" id="o-steps">
<li data-el="step" data-is="now"><button type="button" data-el="go" value="customer" aria-current="step"><span data-el="name">Customer</span> <span data-el="done" hidden>Done</span><span data-el="wrong" hidden>To repair</span></button></li>
<li data-el="step" data-is="later"><button type="button" data-el="go" value="delivery" disabled><span data-el="name">Delivery</span> <span data-el="done" hidden>Done</span><span data-el="wrong" hidden>To repair</span></button></li>
<li data-el="step" data-is="later"><button type="button" data-el="go" value="bill" disabled><span data-el="name">Bill</span> <span data-el="done" hidden>Done</span><span data-el="wrong" hidden>To repair</span></button></li>
<li data-el="step" data-is="later"><button type="button" data-el="go" value="read" disabled><span data-el="name">Read it over</span> <span data-el="done" hidden>Done</span><span data-el="wrong" hidden>To repair</span></button></li>
</ol>
</nav>
<form data-part="form" data-el="form" aria-label="New order">
<div data-el="errors" hidden>
<h2 data-el="heading">Not yet: some answers are missing or wrong</h2>
<ul data-el="list">
<li data-el="line" hidden><a data-el="to" href="#o-name">Name: write who orders</a></li>
<li data-el="line" hidden><a data-el="to" href="#o-street">Street: write the street and the number</a></li>
<li data-el="line" hidden><a data-el="to" href="#o-mail">Email: write the whole address, with its @</a></li>
</ul>
</div>
<section data-el="page"><h2 data-el="title" tabindex="-1">Customer</h2><div data-part="field" data-el="field"><label data-el="label" for="o-name">Name</label><input data-el="input" id="o-name" name="o-name" type="text" required autocomplete="off"><p data-el="error" hidden>Write who orders</p></div></section>
<section data-el="page"><h2 data-el="title" tabindex="-1">Delivery</h2><div data-part="field" data-el="field"><label data-el="label" for="o-street">Street</label><input data-el="input" id="o-street" name="o-street" type="text" required autocomplete="off"><p data-el="error" hidden>Write the street and the number</p></div></section>
<section data-el="page"><h2 data-el="title" tabindex="-1">Bill</h2><div data-part="field" data-el="field"><label data-el="label" for="o-mail">Email</label><input data-el="input" id="o-mail" name="o-mail" type="email" required autocomplete="off"><p data-el="error" hidden>Write the whole address, with its @</p></div></section>
<section data-el="page"><h2 data-el="title" tabindex="-1">Read it over</h2><p id="o-all">With no script, read the fields over this line.</p></section>
<div data-el="foot"><button type="button" data-part="button" data-el="back" hidden>Back</button><button data-part="button" data-el="ahead"><span data-el="onward" hidden>Next</span><span data-el="last">Send the order</span></button></div>
</form>
</div>
<p role="status"></p>

<script type="module">
import './lib/button.js';
import './lib/field.js';
import './lib/form.js';
import './lib/form-steps.js';
import { mount } from './lib/core.js';

mount(document);
const form = document.querySelector('form'), answers = () => Object.fromEntries(new FormData(form));
// the last step shows what goes out. The answers of all steps are in the form, also of those that one does not see
document.addEventListener('partchange', e => {
  if (e.detail.to === 'read') { const all = answers(); document.querySelector('#o-all').textContent = `${all['o-name']}, to ${all['o-street']}. The bill goes to ${all['o-mail']}.`; }
});
// one time, after the last step
form.addEventListener('submit', e => { e.preventDefault(); document.querySelector('[role="status"]').textContent = `Sent: the order of ${answers()['o-name']}`; });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Form steps from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button and Field and Form come too: the examples have them. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py form-steps button field form --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
- [`entry.js`](../try/lib/entry.js)
- [`field.js`](../try/lib/field.js)
- [`form-steps.js`](../try/lib/form-steps.js)
- [`form.js`](../try/lib/form.js)
- [`hang.js`](../try/lib/hang.js)
- [`room.js`](../try/lib/room.js)
- [`lib.css`](../try/lib/lib.css)
- [`form-steps.css`](../try/lib/form-steps.css)
- [`form.css`](../try/lib/form.css)
- [`hang.css`](../try/lib/hang.css)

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

- A long task has sections that come in an order, and each one asks for the answers of the one before (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Form in steps (wizard)": shows the steps of a longer task, which are done, and where the person is now)
- A person who is new to it would be put off by all fields at once (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Form in steps (wizard)": a longer task, with optional steps and a small size)

### Not when

- There are one or two steps, or all fields fit on a screen or two
  
  **Then: [Form](../parts/form.md)**. Groups under each other need no press, and one sees all that is asked.
- Any order is right
  
  **Then: [Tabs](../parts/tabs.md)**. Steps say that one comes after the other, and hold a person back until the answers are right.
- It is a way of weeks or months, as grades
  
  **Then: [Ladder](../parts/ladder.md)**. Nobody types in it, and what it asks is done outside the page.
- A person only reads, step by step
  
  **Then: [Reader](../parts/reader.md)**. There is no answer that could be wrong.
- A machine works in steps and one waits for it
  
  **Then: [Work steps](../parts/work-steps.md)**. It says what is being done now, and nobody goes back in it.

**Other components send you here when**

- It is long because it has steps that come in an order (Rather than [Form](form.md): it stands round this component, shows one step at a time and asks for its answers before the next one)
- The steps must be done in an order (Rather than [Doors](doors.md): each strip here can be opened at any time)
- A person fills in one step after another (Rather than [Tour](tour.md): a tour takes nothing in, and is gone when it is closed)
- It is a form with some sections, done in five minutes (Rather than [Ladder](ladder.md): a form with steps holds what one types and says what is wrong)
- A person fills in a form in steps (Rather than [Reader](reader.md): a form must hold a person back at a mistake)

## How to use it

### Your app gives

- One native form round all steps, with a rule at each field
- A value for each step: it is what you hear when one goes on, and what you give to go there
- A line in the list of errors for each field of each step
- A listener for submit: it comes one time, after the last step
- A listener for the change of step, when your server must look at the answers first, or when you keep a draft
- An id on the component, when it is drawn again in your listener: else the focus is lost
- A last step in which one reads what one is about to send, when the step cannot be taken back

**The markup alone, with no script**

form-steps.html:

```html
<div data-part="form-steps" data-el="form-steps">
<nav data-el="steps" aria-label="Steps of the order">
<button type="button" data-el="open" popovertarget="order-steps" aria-expanded="false" data-away data-text="Step {at} of {of}: {name}">Step 2 of 3: Delivery</button>
<ol data-el="fold" id="order-steps">
<li data-el="step" data-is="done"><button type="button" data-el="go" value="customer"><span data-el="name">Customer</span> <span data-el="done">Done</span><span data-el="wrong" hidden>To repair</span></button></li>
<li data-el="step" data-is="now"><button type="button" data-el="go" value="delivery" aria-current="step"><span data-el="name">Delivery</span> <span data-el="done" hidden>Done</span><span data-el="wrong" hidden>To repair</span></button></li>
<li data-el="step" data-is="later"><button type="button" data-el="go" value="payment" disabled><span data-el="name">Payment</span> <span data-el="done" hidden>Done</span><span data-el="wrong" hidden>To repair</span></button></li>
</ol>
</nav>
<form data-part="form" data-el="form" aria-label="New order">
<div data-el="errors" hidden>
<h3 data-el="heading">Not yet: this is missing or wrong</h3>
<ul data-el="list">
<li data-el="line" hidden><a data-el="to" href="#buyer">Who orders: write the name</a></li>
<li data-el="line" hidden><a data-el="to" href="#street">Street: write where it goes</a></li>
<li data-el="line" hidden><a data-el="to" href="#bill-to">Bill goes to: write the whole address, with its @</a></li>
</ul>
</div>
<section data-el="page" hidden>
<h2 data-el="title" tabindex="-1">Customer</h2>
<div data-part="field" data-el="field"><label data-el="label" for="buyer">Who orders</label><input data-el="input" id="buyer" name="buyer" type="text" value="Mill Bakery" required autocomplete="off"><p data-el="error" hidden>Write the name</p></div>
</section>
<section data-el="page">
<h2 data-el="title" tabindex="-1">Delivery</h2>
<div data-part="field" data-el="field"><label data-el="label" for="street">Street</label><input data-el="input" id="street" name="street" type="text" required autocomplete="off"><p data-el="error" hidden>Write where it goes</p></div>
</section>
<section data-el="page" data-later hidden>
<h2 data-el="title" tabindex="-1">Payment</h2>
<div data-part="field" data-el="field"><label data-el="label" for="bill-to">Bill goes to</label><input data-el="input" id="bill-to" name="bill-to" type="email" required autocomplete="off"><p data-el="error" hidden>Write the whole address, with its @</p></div>
</section>
<div data-el="foot">
<button type="button" data-part="button" data-el="back">Back</button>
<button data-part="button" data-el="ahead" data-kind="main"><span data-el="onward">Next</span><span data-el="last" hidden>Send the order</span></button>
</div>
</form>
</div>
```

## Get the most out of it

### Words

- A step has one or two words, and says what it asks: "Delivery", and not "Step 2"
- The last button says what is done: "Send the order", and not "Finish"
- Say at the first step how many come, when there is no room for the line
- A step that one can pass with nothing in it says so in its heading: "Notes (optional)"

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- The back button of the browser leaves the page: an app that wants it to go one step back writes the address itself
- It keeps no draft: with the page the answers are gone
- The title of the window stays: write the step into it in the listener, as the W3C asks
- The steps are known before: none comes or goes with an answer
- Across the page alone, not down at its side
- No person has tested it with a screen reader

### Three numbers and no names

**Not so.** Nobody knows what comes, or where to go back to for the address; and one field for each step is two presses too many.

form-steps.bad-numbers.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/form.css">
<link rel="stylesheet" href="./lib/form-steps.css">

<div data-part="form-steps" data-el="form-steps">
<nav data-el="steps" aria-label="Steps">
<ol data-el="fold" id="n-steps">
<li data-el="step" data-is="now"><button type="button" data-el="go" value="1" aria-current="step"><span data-el="name">Step 1</span> <span data-el="done" hidden>Done</span><span data-el="wrong" hidden>To repair</span></button></li>
<li data-el="step" data-is="later"><button type="button" data-el="go" value="2" disabled><span data-el="name">Step 2</span> <span data-el="done" hidden>Done</span><span data-el="wrong" hidden>To repair</span></button></li>
<li data-el="step" data-is="later"><button type="button" data-el="go" value="3" disabled><span data-el="name">Step 3</span> <span data-el="done" hidden>Done</span><span data-el="wrong" hidden>To repair</span></button></li>
</ol>
</nav>
<form data-part="form" data-el="form" aria-label="Order">
<section data-el="page"><h2 data-el="title" tabindex="-1">Step 1</h2><div data-part="field" data-el="field"><label data-el="label" for="n-name">Name</label><input data-el="input" id="n-name" name="n-name" type="text" required autocomplete="off"><p data-el="error" hidden>Wrong</p></div></section>
<section data-el="page"><h2 data-el="title" tabindex="-1">Step 2</h2><div data-part="field" data-el="field"><label data-el="label" for="n-street">Street</label><input data-el="input" id="n-street" name="n-street" type="text" required autocomplete="off"><p data-el="error" hidden>Wrong</p></div></section>
<section data-el="page"><h2 data-el="title" tabindex="-1">Step 3</h2><div data-part="field" data-el="field"><label data-el="label" for="n-mail">Email</label><input data-el="input" id="n-mail" name="n-mail" type="email" required autocomplete="off"><p data-el="error" hidden>Wrong</p></div></section>
<div data-el="foot"><button type="button" data-part="button" data-el="back" hidden>Back</button><button data-part="button" data-el="ahead"><span data-el="onward" hidden>OK</span><span data-el="last">Finish</span></button></div>
</form>
</div>

<script type="module">
import './lib/button.js';
import './lib/field.js';
import './lib/form.js';
import './lib/form-steps.js';
import { mount } from './lib/core.js';

mount(document);
document.querySelector('form').addEventListener('submit', e => e.preventDefault());
</script>
```

### Beside it

[Form](../parts/form.md), [Ladder](../parts/ladder.md), [Reader](../parts/reader.md), [Tabs](../parts/tabs.md), [Progress](../parts/progress.md), [Work steps](../parts/work-steps.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: each step that one can go to, then the form |
| `Enter, Space` | native, on a step: goes there; on the button: opens and closes the box |
| `Enter` | native, in a field: as the button to go on |
| `ArrowRight, ArrowLeft` | on a step: the focus to the next one that can be opened, and to the one before; from right to left the other way round |
| `ArrowDown, ArrowUp` | the same, in the open box |
| `Home, End` | on a step: the first one, the farthest one |
| `Escape` | closes the box, and the focus goes back to its button |

- After a step the focus is on the name of the new one, and a screen reader hears it
- The present step is told as the current one, a step that is done or wrong has the word for it in its button, and one that is to come is off
- When an answer is wrong the focus is on the list of errors, also when the answer stands in an earlier step
- Back asks nothing and loses nothing
- Before the script runs one sees the first step; with no script all fields and the button that sends

## What it is made of

### Elements

- **form-steps**: a div round the steps and the form. It is the component. With an id when the app draws it again in its listener: by that the library finds the new one and brings the focus to its step
- **steps**: a native nav with a name (`aria-label`), a child of the component, before the form
- **open**: optional: a native button with `popovertarget="<id>"` of the fold, and `data-away` in the markup. It says where one is when the steps have no room: "Step 2 of 4: Delivery", from its `data-text`
- **fold**: an ol with an id: the steps in their order
- **step**: an li, one for each page, 3 or more
- **go**: a native button in it, with a value. `aria-current="step"` at the one of now; disabled at each that is still to come
- **name**: its name, one or two words
- **done**: the word that says it is done, with hidden where it is not
- **wrong**: the word that says something in it must be repaired, with hidden where nothing must
- **form**: the component form, with its list of errors before the pages. One native form for all steps, a child of the component
- **page**: a section, a child of the form, one for each step and in the same order: the fields of the step, and any other component. hidden on each that is not there now
- **title**: its heading; it takes the focus when the step comes
- **foot**: what holds the two buttons, a child of the form, after the pages
- **back**: a button with `type="button"`: to the step before
- **ahead**: the button that sends the form, and the first one of its kind in it, so that Enter in a field does the same. It holds two words
- **onward**: its word on each step but the last one
- **last**: its word on the last step: what is done then

#### Takes

- **`data-text`**: on open: its words, with {at} for the number of the step, {of} for how many there are and {name} for its name: "Step {at} of {of}: {name}"

#### Layout

`form-steps.css`: the steps in one line over the form, all of one width, or more where a name is longer; with no room for all of them the one button. Before the script runs one sees the first step; with no script all fields, and the button that sends

#### The rule

to go on, the answers of the step must be right, and those of each step before it. To go back asks nothing, and no answer is lost. A step that was open once can be opened again; to go ahead over some steps asks all of them. When something is wrong in an earlier step, that step comes, with the list of errors. A new step puts the focus on its name. With a reset it begins at the first step

### States

- **rest**: as it is
- **hover**: `go:hover`, `open:hover`
- **focus**: `:focus-visible`, the title too
- **pressed**: `:active`
- **off**: `go:disabled`: a step that is still to come
- **now**: `step[data-is="now"]`
- **done**: `step[data-is="done"]`: one went on from it, and its answers are right
- **begun**: `step[data-is="begun"]`: the farthest one that was open, while one is at an earlier one
- **later**: `step[data-is="later"]`
- **wrong**: `step[data-is="wrong"]`: one went on from it, and an answer in it is not right any more
- **sent wrong**: of the component form, for the steps up to the one of now
- **at the last step**: `last:not([hidden])`
- **all fits**: no `fold[popover]`; open has `data-away`
- **folded**: `fold[popover]`; open has no `data-away`
- **open**: `fold:popover-open`; `aria-expanded="true"` at its button
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: at the component: {from, to, by}, the values of the two steps, before the step changes. by: next, back, step. `preventDefault()` stays where one is: call `open()` when your server has said yes. At the fold: {open}
- **submit**: native, one time: on the last step, when all answers are right. A button with formnovalidate sends the form from each step, as it is

#### Calls

- **open(part, value, {focus})**: go to a step in code. It asks nothing and sends no event. focus: false leaves the focus where it is. False: there is no such step

```js
import { open } from './lib/form-steps.js';
```

### Rules

#### The library never

- makes a node
- writes a word: it puts two numbers and the name of a step into the words of the app
- keeps an answer after the page is gone
- changes the address of the page, or its title
- sends the form before the last step

#### The library writes

- hidden and `data-later` on the pages
- `data-is` on the steps, `aria-current` and disabled on their buttons
- hidden on the words done and wrong, on back, onward and last
- the words of open
- tabindex -1 on the title of a page
- `data-row` on the component, popover on the fold, `data-away` and `aria-expanded` on its button
- left, top, `--hang-wide`, `--hang-high`, `--hang-at` and `data-hangs` on the open box

#### When your app draws the state (data-controlled)

the app writes all of these. The library sends `partchange`, stops the submit of each step but the last one, and moves the focus on the arrows

#### A theme draws

- a sign for each of now, done, begun, later and wrong, with a form of its own
- the way that is done and the way to come, in more than their colour
- that a step can be pressed, and one that is off cannot
- the one button with a sign that it opens, and the box of the fold: a ground, an edge, a padding, and no place
- the name of a step, larger than the names of its fields
- a hit area of 44 by 44 px or more, 24 or more when dense
- a focus mark with 3:1 against the ground, on the name too
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`a1f91368`](https://github.com/apcanario/toolkit/commit/a1f91368), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Form in steps (wizard)" of docs/plans/ar-17/README.md, and the page on multi-page forms of the W3C. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
