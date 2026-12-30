[Inputs and selection](../components.md#inputs-and-selection)

# Multiselect

(In progress)

Some of many known answers in one field, each with a tick, found by typing some letters.

It works, but not each theme draws it yet.

## The component

### The customers of a report

**Good.** The number and the names stand at the field when the list is closed, and what is sent is seen under it.

multiselect.report.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/multiselect.css">

<form>
<div data-part="multiselect" data-el="multiselect" data-text="{count} picked">
<label data-el="label" for="customers">Customers</label>
<input data-el="input" id="customers" type="text" autocomplete="off" required>
<span data-el="count" hidden>0 picked</span>
<button type="button" data-el="open" aria-label="Show the list">▾</button>
<textarea data-el="value" name="customers" autocomplete="off" hidden>c2</textarea>
<p data-el="names" hidden></p>
<p data-el="error" hidden>Pick one or more customers from the list</p>
<div data-el="box" popover="manual">
<ul data-el="list">
<li data-el="option" data-value="c1">Harbour School</li>
<li data-el="option" data-value="c2">Mill Bakery</li>
<li data-el="option" data-value="c3">Mill Press</li>
<li data-el="option" data-value="c4">North Clinic</li>
<li data-el="option" data-value="c5">North Library</li>
<li data-el="option" data-value="c6">River Workshop</li>
<li data-el="option" data-value="c7">Station Theatre</li>
<li data-el="option" data-value="c8">Garden Museum</li>
</ul>
<div data-el="said"><p data-el="none" hidden>No customer has these letters</p></div>
<div data-el="acts"><button type="button" data-el="all">Pick all of these</button> <button type="button" data-el="clear">Pick none</button></div>
</div>
</div>
<button data-part="button">Make the report</button>
</form>
<p role="status"></p>

<script type="module">
import './lib/button.js';
import './lib/multiselect.js';
import { mount } from './lib/core.js';

mount(document);
document.querySelector('form').addEventListener('submit', e => {
  e.preventDefault();
  // one entry for each value
  document.querySelector('[role="status"]').textContent = `Sent: ${new FormData(e.target).getAll('customers').join(' and ')}`;
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Multiselect from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py multiselect button --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
- [`entry.js`](../try/lib/entry.js)
- [`hang.js`](../try/lib/hang.js)
- [`multiselect.js`](../try/lib/multiselect.js)
- [`pick-list.js`](../try/lib/pick-list.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)
- [`multiselect.css`](../try/lib/multiselect.css)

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

- A form asks for some of hundreds: the customers of a report, the towns of a tour (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Pick many from a list": lets a person pick more than one thing from a list in one field)
- A list is made shorter by some of its owners, and there is room for one field (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Pick many from a list": count in the field, clear all, select all, filter)

### Not when

- There are up to about ten answers
  
  **Then: [Checkbox](../parts/checkbox.md)**. All of them are in sight, and nothing opens.
- One answer is right
  
  **Then: [Combobox](../parts/combobox.md)**. Its words stand in the field, and the list closes when it is picked.
- A few words are turned on and off over a list
  
  **Then: [Choice](../parts/choice.md)**. One tap each, and one sees at once which are on.
- Several conditions at the same time make a list shorter, with the number of hits beside each
  
  **Then: [Facets](../parts/facets.md)**. Here nobody sees how many there are of each.
- A person writes names that nobody knows yet
  
  **Then: [Edit list](../parts/edit-list.md)**. Words that are no answer are an error here.
- What is picked must stand in the field as tags with a cross
  
  **Then: [Tag field](../parts/tag-field.md)**. It is this field with a tag for each; here the number and the names stand at the field, and it stays one line.

**Other components send you here when**

- There are more than about ten (Rather than [Checkbox](checkbox.md): there some letters find each one, and the number stands at the field)
- A person picks some of them (Rather than [Combobox](combobox.md): one value goes out here; there the list stays open and each has its tick)
- Many things are chosen (Rather than [Pick in levels](pick-in-levels.md): here the box closes with the first one)
- A person picks ten or more, and how many is what counts (Rather than [Tag field](tag-field.md): the field stays one line there, with the number in it; here it would grow over half the page)
- The order does not count, and a few are chosen (Rather than [Two lists](two-lists.md): a field with a list is a tenth as high, and says the same)
- A person picks some of a list of words, for a form (Rather than [Pick rows](pick-rows.md): it is one field, and it needs no table)

## How to use it

### Your app gives

- The answers in the markup, up to about 500, each with a value; or a listener that finds them
- With a server: write the answers and take `aria-busy` away, also when it failed; say then in the line for none found that it failed, and give the signal to `fetch()`
- A name for the hidden textarea. The form has one entry for each value: read them with `getAll()`
- At the start: the values, one on each line, and their answers in the list, also when the app finds the rest later
- The words for the number: "{count} picked". In a language with more than one plural the app writes them
- A greatest number, when there is one: refuse the pick in the listener, and say why in the page

Each example runs as you copy it: alone in an empty page, with `lib/` beside it and no theme.

### Customers from a slow server

**Good.** The list says that it looks, and what is picked stays when other answers come.

multiselect.server.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/multiselect.css">

<form>
<div data-part="multiselect" data-el="multiselect" data-text="{count} picked" data-asks>
<label data-el="label" for="customers">Customers</label>
<input data-el="input" id="customers" type="text" autocomplete="off" required>
<span data-el="count" hidden>0 picked</span>
<button type="button" data-el="open" aria-label="Show the list">▾</button>
<textarea data-el="value" name="customers" autocomplete="off" hidden></textarea>
<p data-el="names" hidden></p>
<p data-el="error" hidden>Pick one or more customers from the list</p>
<div data-el="box" popover="manual">
<ul data-el="list">
</ul>
<div data-el="said"><p data-el="wait" hidden>Looking for customers…</p><p data-el="none" hidden>No customer has these letters</p></div>
<div data-el="acts"><button type="button" data-el="all">Pick all of these</button> <button type="button" data-el="clear">Pick none</button></div>
</div>
</div>
<button data-part="button">Make the report</button>
</form>
<p role="status"></p>

<script type="module">
import './lib/button.js';
import './lib/multiselect.js';
import { mount } from './lib/core.js';

mount(document);
// a server that needs a second. In an app: await fetch(`/customers?q=${encodeURIComponent(text)}`, { signal })
const NAMES = ['Harbour School', 'Mill Bakery', 'Mill Press', 'North Clinic', 'North Library'];
const find = (text, signal) => new Promise((done, stop) => {
  setTimeout(() => done(NAMES.filter(name => name.toLowerCase().includes(text.toLowerCase()))), 1000);
  signal.addEventListener('abort', () => stop(signal.reason));
});
document.querySelector('[data-part="multiselect"]').addEventListener('partchange', async ({ target, detail: { text, signal } }) => {
  if (text === undefined) return;
  const list = target.querySelector('[data-el="list"]');
  let names = [], none = 'No customer has these letters';
  try { names = await find(text, signal); } catch { none = 'The list did not come. Type again'; }
  // a newer question came: this answer is old
  if (signal.aborted) return;
  list.replaceChildren(...names.map(name => Object.assign(document.createElement('li'), { textContent: name })));
  for (const one of list.children) one.dataset.el = 'option';
  target.querySelector('[data-el="none"]').textContent = none;
  list.removeAttribute('aria-busy');
});
document.querySelector('form').addEventListener('submit', e => {
  e.preventDefault();
  // one entry for each value
  document.querySelector('[role="status"]').textContent = `Sent: ${new FormData(e.target).getAll('customers').join(' and ')}`;
});
</script>
```

**The markup alone, with no script**

multiselect.html:

```html
<div data-part="multiselect" data-el="multiselect" data-text="{count} picked">
<label data-el="label" for="towns">Towns</label>
<input data-el="input" id="towns" type="text" autocomplete="off">
<span data-el="count">2 picked</span>
<button type="button" data-el="open" aria-label="Show the towns"></button>
<textarea data-el="value" name="towns" autocomplete="off" hidden>fao
opo</textarea>
<p data-el="names">Faro · Porto</p>
<p data-el="error" hidden>Choose towns from the list.</p>
<div data-el="box" popover="manual">
<ul data-el="list">
<li data-el="option" data-value="bga">Braga</li>
<li data-el="option" data-value="evr" aria-disabled="true">Évora</li>
<li data-el="option" data-value="fao">Faro</li>
<li data-el="option" data-value="lis">Lisbon</li>
<li data-el="option" data-value="opo">Porto</li>
</ul>
<div data-el="said"><p data-el="wait" hidden>Looking for towns…</p><p data-el="none" hidden>No town has these letters</p></div>
<div data-el="acts"><button type="button" data-el="all">Pick all of these</button><button type="button" data-el="clear">Pick none</button></div>
</div>
</div>
```

## Get the most out of it

### Words

- The label is a noun, and more than one: "Customers"
- The error says what to do: "Pick one or more from the list"
- The button for all says that it means what is in the list now: "Pick all of these"
- Nothing found says of what: "No customer has these letters"

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- Up to about 500 answers in the page were tried; for more let the app find them
- The picked answers stay where they are in the list: to take one away a person looks for it, or takes all away
- The names are cut after one line; the number says how many there are
- A point stands between the names, in each language
- Before the script runs, or with none, it is a field that sends the values of the start, in one entry
- On a phone the keyboard can cover the lower end of the list; no real phone was tried
- No person has tested it with a screen reader, and this component needs it as much as the one that picks one

### Four answers behind a field

**Not so.** Four boxes with ticks would be in sight; here a person opens a list to see that there are four, and no number says afterwards what was picked.

multiselect.bad-few.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/multiselect.css">

<form>
<div data-part="multiselect" data-el="multiselect">
<label data-el="label" for="days">Days</label>
<input data-el="input" id="days" type="text" autocomplete="off" required>
<button type="button" data-el="open" aria-label="Show the list">▾</button>
<textarea data-el="value" name="days" autocomplete="off" hidden></textarea>
<p data-el="error" hidden>Invalid value</p>
<div data-el="box" popover="manual">
<ul data-el="list">
<li data-el="option" data-value="mo">Monday</li>
<li data-el="option" data-value="tu">Tuesday</li>
<li data-el="option" data-value="we">Wednesday</li>
<li data-el="option" data-value="th">Thursday</li>
</ul>
<div data-el="said"><p data-el="none" hidden>None</p></div>
</div>
</div>
<button data-part="button">Save</button>
</form>
<p role="status"></p>

<script type="module">
import './lib/button.js';
import './lib/multiselect.js';
import { mount } from './lib/core.js';

mount(document);
document.querySelector('form').addEventListener('submit', e => {
  e.preventDefault();
  // one entry for each value
  document.querySelector('[role="status"]').textContent = `Sent: ${new FormData(e.target).getAll('days').join(' and ')}`;
});
</script>
```

### Beside it

[Two lists](../parts/two-lists.md), [Tag field](../parts/tag-field.md), [Combobox](../parts/combobox.md), [Checkbox](../parts/checkbox.md), [Tag](../parts/tag.md), [Form](../parts/form.md)

## Keys and access

| Key | What it does |
|---|---|
| `letters` | the list opens and gets shorter: each word that is typed must be in the answer, with no regard to capitals and accents |
| `ArrowDown, ArrowUp` | open the list; the next answer, the one before, and round. First the first one that is picked, else the first or the last |
| `Alt+ArrowDown, Alt+ArrowUp` | open the list and mark none; close it |
| `Enter` | picks the marked one or takes it away, and the list stays open. The next letter then begins new words. With none marked: picks the one whose whole words are typed, else closes the list. With a closed list: native, it sends the form |
| `Space` | native: a letter, for names have spaces |
| `Escape` | closes the list; the focus is in the field |
| `Tab` | native: with an open list to the buttons under it, then on. It picks nothing |
| `Delete` | with a closed list and no words in the field: picks none, but for those that are off. With tags in the field: nothing |
| `ArrowLeft, ArrowRight, Home, End` | native, in the words; no answer is marked then |

- The label is its name; one hears how many are picked, and that a list belongs to it
- The focus stays in the field, and the answer that the keys are on is read with its place in the list, picked or not
- The two buttons under the list are reached with the keyboard while the list is open
- A screen reader hears when it looks and when nothing is found
- The hint and the error are read with the field; no error comes while a person picks

## What it is made of

### Elements

- **multiselect**: any element; it is the component, with an input, its list, and the values that go out
- **input**: a native text input with an id, and with no name: what is typed looks for answers and is no value. required: one or more must be picked
- **label**: a label
- **tag-field**: optional: the component `tag-field` round the input: a tag in the field for each answer that is picked
- **count**: optional: how many are picked, in or beside the field, with hidden in the markup when nothing is picked at the start. The library writes the number when the component has `data-text`; else the app writes the words
- **open**: optional: a native button with a name (`aria-label`) that shows the list, for a mouse and a finger
- **value**: a textarea with a name and with hidden: one value on each line, in the order in which they were picked. A reset brings its first text back. With `autocomplete="off"`, or the browser fills it in on the way back. A value at the start needs its answer in the list, or it is taken away: nobody would see what goes out
- **names**: optional: empty and with hidden, or what is picked at the start. The library writes the words of what is picked, with a point between them, for names can have a comma: "Ink, black · Ink, blue"
- **hint**: optional: words that are always there
- **error**: optional: the app's words, hidden while the field is valid: pick from the list
- **box**: a native popover, with `popover="manual"`: the list and what stands under it
- **list**: a ul in it
- **option**: optional: one answer, 0 to about 500, with `data-value`, which is not empty and has no line break; with none its value is its words. `aria-disabled="true"`: it is there and cannot be picked or taken away
- **said**: what holds the two lines below: a screen reader hears when one of them comes
- **wait**: optional, needed with `data-asks`: words for the time until the answers are there, with hidden in the markup
- **none**: words for a list with no answer, with hidden in the markup
- **acts**: optional: what holds the two buttons below
- **all**: optional: a native button in the box: picks each answer that is in view in the list now, beside what is picked already
- **clear**: optional: a native button in the box: picks none, but for those that are off

#### Takes

- **`data-text`**: optional: the words of the count, as "{count} picked"
- **`data-asks`**: optional: the app finds the answers, as on a server. With none all of them are in the markup and the library makes the list shorter
- **`data-side`**: optional, on the box: "over". With none it is under its field, and over it when there is more room

#### Layout

`multiselect.css` and `hang.css`: the box is as wide as the field, and the list in it scrolls. `--pick-high`: the greatest height of the list. names stands on one line and is cut

#### Order

- **label, input**: as one reads: the name is over the input or at its left

#### The rule

the list stays open until the person leaves the field, closes it, or clicks beside it. Words with which something was picked go when the person leaves the field. Words with which nothing was picked stay, and are not valid; the whole words of one answer pick it, and never take it away. While the list is open no error comes. An answer of an app that comes late counts for the person who has left the field already

#### What the browser does

sends the values with the form, and stops a form where something is missing or wrong

#### Answers

with `data-asks` the library writes `aria-busy="true"` on the list and sends {text, signal}. The app writes the options for text, and takes `aria-busy` away, also when it found none and when it failed; then it writes into none that it failed. A newer question aborts the signal of the older one: give it to `fetch()`, and an old answer writes nothing. What is picked stays picked, and keeps its words, when its answer is no longer in the list

### States

- **closed**: `input[aria-expanded="false"]`
- **open**: `input[aria-expanded="true"]`
- **rest**: as it is
- **hover**: `input:hover`, `option:hover`
- **focus**: `:focus-visible`, of the input and of the two buttons
- **none picked**: `count[hidden]`
- **some picked**: `count:not([hidden])`
- **not valid**: `input[aria-invalid="true"]`
- **disabled**: `input:disabled`
- **marked**: `option[data-now]`: the arrows are on it
- **chosen**: `option[aria-selected="true"]`
- **off**: `[aria-disabled="true"]` on an option, and on a button that has nothing to do
- **pressed**: `option:active`, `open:active`, `all:active`, `clear:active`
- **waits**: `list[aria-busy="true"]`, and wait shows
- **none found**: `none:not([hidden])`, and the list is hidden
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {value, on, values, words, option}, before one is picked or taken away: values is what there will be. {values, on, option: null}, before all or none. {text, signal}, with `data-asks`: the app is asked, when the list opens and 200 ms after the last letter. {valid}, before the error shows or goes. `preventDefault()` leaves it to the app: with it the app can hold a greatest number
- **change**: native, at the input: after each pick too, when the values are there
- **input**: native, for each letter
- **formdata**: native, at the form: the library puts one entry for each value in the place of the lines, so `formData.getAll(name)` gives them all, as with a native select

#### Calls

- `open(el)`: open the list in code. False: the field is off
- `sync(el)` of `core.js`, after the app wrote the values in code. A value whose answer is not in the list, and never was, is taken away

```js
import { open } from './lib/multiselect.js';
import { sync } from './lib/core.js';
```

### Rules

#### The library never

- makes a node
- writes a word of its own
- asks a server
- takes away an answer that a person did not name
- moves the answers, so the picked ones stay where they are

#### The library writes

- role combobox, `aria-autocomplete`, `aria-controls`, `aria-expanded` and `aria-activedescendant` on the input; `autocomplete="off"` on the input and on the value
- `aria-required` on the input in the place of required, which looks at the words and not at what is picked
- `aria-describedby` on the input: the count first, when something is picked
- role listbox, `aria-multiselectable` and its name, role option, `aria-selected`
- `data-now` on the marked answer
- hidden on the options, on the list, on wait, none, count and names
- `aria-busy="true"` on the list
- the text of count, with `data-text`, and of names
- `aria-disabled` on all and clear
- the values, and the words of the input when they have done their work
- `setCustomValidity()` for a field with nothing picked that needs it, and for words that picked nothing: with the words of the error. A rule of the app stays
- tabindex -1 on the list, which can scroll
- tabindex -1, `aria-controls` and `aria-expanded` on the button
- role status on said
- disabled on the value, from the input
- all that the component field sets on its label, hint and error
- left, top, `--hang-wide`, `--hang-high`, `--hang-at` and `data-hangs` on the box

#### When your app draws the state (data-controlled)

the app writes the roles, the options and their hidden, `aria-selected`, `aria-busy`, the values, the count, the names, the rule and the error. The library opens and closes the list, says so in `aria-expanded`, moves the mark, sends `partchange`, and puts one entry for each value into the form

#### A theme draws

- the field in each of its states, the number in it, and a sign that a list opens
- the box: a ground, an edge that tells it from the page, a padding; no place, no width and no display
- a sign in front of each answer that says that one can pick more than one, and an answer that is marked, one that is chosen and one that is both, each in more than its colour; and one that is off
- the two lines and the two buttons under the list
- place for the error, so that nothing moves
- a hit area of 44 px for an answer and for each button, 24 px or more when dense
- a focus mark with 3:1 against the ground
- text at 4.5:1; 16 px or more in the input (`lib.css` holds it)
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`be17e397`](https://github.com/apcanario/toolkit/commit/be17e397), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Pick many from a list" of docs/plans/ar-17/README.md, and the patterns combobox and listbox (more than one is selected) of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
