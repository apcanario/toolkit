[Inputs and selection](../components.md#inputs-and-selection)

# Combobox

(In progress)

One of many known answers, found by typing some letters of it.

It works, but not each theme draws it yet.

## The component

### A town for a delivery

**Good.** The answers are in the page, the error says what to do, and the value that is sent is seen under it.

combobox.town.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/combobox.css">

<form>
<div data-part="combobox" data-el="combobox">
<label data-el="label" for="town">Town</label>
<input data-el="input" id="town" type="text" autocomplete="off" required>
<button type="button" data-el="open" aria-label="Show the list">▾</button>
<input data-el="value" name="town" autocomplete="off" hidden>
<p data-el="error" hidden>Choose a town from the list</p>
<div data-el="box" popover="manual">
<ul data-el="list">
<li data-el="option" data-value="ave">Aveiro</li>
<li data-el="option" data-value="bga">Braga</li>
<li data-el="option" data-value="cbr">Coimbra</li>
<li data-el="option" data-value="evr">Évora</li>
<li data-el="option" data-value="fao">Faro</li>
<li data-el="option" data-value="lei">Leiria</li>
<li data-el="option" data-value="lis">Lisbon</li>
<li data-el="option" data-value="opo">Porto</li>
<li data-el="option" data-value="set">Setúbal</li>
<li data-el="option" data-value="vis">Viseu</li>
</ul>
<div data-el="said"><p data-el="none" hidden>No town has these letters</p></div>
</div>
</div>
<button data-part="button">Save</button>
</form>
<p role="status"></p>

<script type="module">
import './lib/button.js';
import './lib/combobox.js';
import { mount } from './lib/core.js';

mount(document);
document.querySelector('form').addEventListener('submit', e => {
  e.preventDefault();
  document.querySelector('[role="status"]').textContent = `Sent: ${new FormData(e.target).get('town')}`;
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Combobox from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py combobox button --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
- [`combobox.js`](../try/lib/combobox.js)
- [`entry.js`](../try/lib/entry.js)
- [`hang.js`](../try/lib/hang.js)
- [`markup.js`](../try/lib/markup.js)
- [`pick-list.js`](../try/lib/pick-list.js)
- [`lib.css`](../try/lib/lib.css)
- [`combobox.css`](../try/lib/combobox.css)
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

- A form asks for one of hundreds: a customer, a product, a town (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Combobox: type and pick one": lets a person type to filter a list and pick one thing from it)
- The answers are on a server and come late (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Combobox: type and pick one": loading, no match)

### Not when

- There are up to about seven answers
  
  **Then: [Choice](../parts/choice.md)**. All of them are in sight, and one tap is enough.
- There are up to about thirty, and a person knows their order
  
  **Then: [Select](../parts/select.md)**. The browser has the list, and on a phone its own wheel.
- Any words are right, and a list would only help
  
  **Then: [Field](../parts/field.md)**. Words that are no answer are an error here.
- It finds pages or rows, and no value stays
  
  **Then: [Find all](../parts/find-all.md)**. A hit there opens its place.
- Letters make a list on the page shorter
  
  **Then: [Search](../parts/search.md)**. The list stays there, and nothing is picked.
- A person picks some of them
  
  **Then: [Multiselect](../parts/multiselect.md)**. One value goes out here; there the list stays open and each has its tick.

**Other components send you here when**

- The answer is one name and no text (Rather than [At name](at-name.md): nobody has to know a sign, and what is none of the names is held back)
- A person picks one of many from a list that gets shorter under the input (Rather than [Field](field.md): it has the list, its keys, and the value that goes out. A field alone can make a list on the page shorter)
- The sign opens a list or a calendar (Rather than [Field extras](field-extras.md): a list has its own keys and is heard as a list. For a day there is the component date)
- One of the found things becomes the value of a form (Rather than [Find all](find-all.md): a tap opens a row here and does not choose it)
- One answer is right (Rather than [Multiselect](multiselect.md): its words stand in the field, and the list closes when it is picked)
- A person knows the name and can type it (Rather than [Pick in levels](pick-in-levels.md): three letters are quicker than three levels)
- A person looks for one of hundreds by its letters (Rather than [Select](select.md): this list goes to the first letters and does not get shorter; that one does)
- One answer is right (Rather than [Tag field](tag-field.md): its words stand in the field, and there is nothing to take away)
- A value goes into a form (Rather than [Commands](commands.md): it stands in the form, says when it is wrong, and its value goes out)
- A person looks for one of hundreds and knows its name (Rather than [Tree](tree.md): some letters find it wherever it lies; here one has to know the way)
- One field finds no answer (Rather than [Nothing here](nothing-here.md): its list has a line for it)

## How to use it

### Your app gives

- The answers in the markup, up to about 500, each with a value; or a listener that finds them
- With a server: write the answers and take `aria-busy` away, also when it failed; say then in the line for none found that it failed, and give the signal to `fetch()`
- A name for the hidden input: that value goes out, and never the words
- A value at the start with its words in the field, or with its answer in the list: else it is taken away, for nobody would see it
- Words for four things: nothing found, still looking, choose one from the list, and the name of the button that opens it
- An answer that a person can tell from all others: "Mill Bakery, Porto" when there are two

Each example runs as you copy it: alone in an empty page, with `lib/` beside it and no theme.

### A customer from a slow server

**Good.** The list says that it looks, and an old answer writes nothing.

combobox.server.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/combobox.css">

<form>
<div data-part="combobox" data-el="combobox" data-asks>
<label data-el="label" for="customer">Customer</label>
<input data-el="input" id="customer" type="text" autocomplete="off" required>
<button type="button" data-el="open" aria-label="Show the list">▾</button>
<input data-el="value" name="customer" autocomplete="off" hidden>
<p data-el="error" hidden>Choose a customer from the list</p>
<div data-el="box" popover="manual">
<ul data-el="list">
</ul>
<div data-el="said"><p data-el="wait" hidden>Looking for customers…</p><p data-el="none" hidden>No customer has these letters</p></div>
</div>
</div>
<button data-part="button">Save</button>
</form>
<p role="status"></p>

<script type="module">
import './lib/button.js';
import './lib/combobox.js';
import { mount } from './lib/core.js';

mount(document);
// a server that needs a second. In an app: await fetch(`/customers?q=${encodeURIComponent(text)}`, { signal })
const NAMES = ['Harbour School', 'Mill Bakery', 'Mill Press', 'North Clinic'];
const find = (text, signal) => new Promise((done, stop) => {
  setTimeout(() => done(NAMES.filter(name => name.toLowerCase().includes(text.toLowerCase()))), 1000);
  signal.addEventListener('abort', () => stop(signal.reason));
});
document.querySelector('[data-part="combobox"]').addEventListener('partchange', async ({ target, detail: { text, signal } }) => {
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
  document.querySelector('[role="status"]').textContent = `Sent: ${new FormData(e.target).get('customer')}`;
});
</script>
```

**The markup alone, with no script**

combobox.html:

```html
<div data-part="combobox" data-el="combobox">
<label data-el="label" for="town">Town</label>
<input data-el="input" id="town" type="text" value="Porto" required>
<button type="button" data-el="open" aria-label="Show the towns"></button>
<input data-el="value" name="town" value="opo" autocomplete="off" hidden>
<p data-el="hint">Type a few letters.</p>
<p data-el="error" hidden>Choose a town from the list.</p>
<div data-el="box" id="towns" popover="manual">
<ul data-el="list">
<li data-el="option" data-value="bga">Braga</li>
<li data-el="option" data-value="evr" aria-disabled="true">Évora</li>
<li data-el="option" data-value="fao">Faro</li>
<li data-el="option" data-value="lis">Lisbon</li>
<li data-el="option" data-value="opo">Porto</li>
</ul>
<div data-el="said"><p data-el="wait" hidden>Looking for towns…</p><p data-el="none" hidden>No town has these letters</p></div>
</div>
</div>
```

## Get the most out of it

### Words

- The label is a noun: "Customer"
- The error says what to do: "Choose a customer from the list"
- Nothing found says of what: "No customer has these letters"
- An answer begins with what differs, and not with the same word each time

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- Up to about 500 answers in the page were tried; for more let the app find them
- One line of words for an answer: no picture, no groups, no words of its own that become a new answer
- The number of answers that are left is not said by the library
- Before the script runs, or with none, it is a field that sends no value
- On a phone the keyboard can cover the lower end of the list; no real phone was tried
- No person has tested it with a screen reader, and this component needs it most

### Two answers with the same words

**Not so.** Nobody knows which of the two is which, and typed in full they are no answer.

combobox.bad-same.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/combobox.css">

<form>
<div data-part="combobox" data-el="combobox">
<label data-el="label" for="customer">Customer</label>
<input data-el="input" id="customer" type="text" autocomplete="off" required>
<button type="button" data-el="open" aria-label="Show the list">▾</button>
<input data-el="value" name="customer" autocomplete="off" hidden>
<p data-el="error" hidden>Invalid value</p>
<div data-el="box" popover="manual">
<ul data-el="list">
<li data-el="option" data-value="c1">Mill Bakery</li>
<li data-el="option" data-value="c2">Mill Bakery</li>
<li data-el="option" data-value="c3">Mill Press</li>
</ul>
<div data-el="said"><p data-el="none" hidden>None</p></div>
</div>
</div>
<button data-part="button">Save</button>
</form>
<p role="status"></p>

<script type="module">
import './lib/button.js';
import './lib/combobox.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Pick in levels](../parts/pick-in-levels.md), [Multiselect](../parts/multiselect.md), [Select](../parts/select.md), [Field](../parts/field.md), [Search](../parts/search.md), [Form](../parts/form.md), [Commands](../parts/commands.md), [At name](../parts/at-name.md)

## Keys and access

| Key | What it does |
|---|---|
| `letters` | the list opens and gets shorter: each word that is typed must be in the answer, with no regard to capitals and accents |
| `ArrowDown, ArrowUp` | open the list; the next answer, the one before, and round. First the one that is picked, else the first or the last |
| `Alt+ArrowDown, Alt+ArrowUp` | open the list and mark none; close it |
| `Enter` | picks the marked one and closes the list, and the form is not sent. With none marked: picks the one whose whole words are typed, and closes; while answers are on their way the list stays. With a closed list: native, it sends the form |
| `Escape` | closes the list; the words stay |
| `Tab` | picks the marked one, and goes on |
| `ArrowLeft, ArrowRight, Home, End` | native, in the words; no answer is marked then |

- The label is its name; one hears that a list belongs to it, and if it is open
- The focus stays in the field, and the answer that the keys are on is read with its place in the list
- A screen reader hears when it looks and when nothing is found
- The hint and the error are read with the field
- The button that opens the list is no stop of the keyboard: the keys of the field do the same

## What it is made of

### Elements

- **combobox**: any element; it is the component, with an input, its list, and the value that goes out
- **input**: a native text input with an id, and with no name: its words are for the eye. required: something must be picked
- **label**: a label
- **open**: optional: a native button with a name (`aria-label`) that shows the list, for a mouse and a finger
- **value**: an input with a name and with hidden: the value of what is picked, and this goes out with the form. A text input and not `type="hidden"`, for a reset brings back its first value. With `autocomplete="off"`, or the browser fills it in on the way back. A value at the start comes with its words, or with its answer in the list: with neither it is taken away
- **hint**: optional: words that are always there
- **error**: optional: the app's words, hidden while the value is valid: that one must be picked from the list
- **box**: a native popover, with `popover="manual"`: the list and the words under it
- **list**: a ul in it
- **option**: optional: one answer, 0 to about 500, with `data-value`, which is not empty; with none its value is its words. `aria-disabled="true"`: it is there and cannot be picked
- **said**: what holds the two lines below: a screen reader hears when one of them comes
- **wait**: optional, needed with `data-asks`: words for the time until the answers are there, with hidden in the markup
- **none**: words for a list with no answer, with hidden in the markup

#### Takes

- **`data-asks`**: optional: the app finds the answers, as on a server. With none all of them are in the markup and the library makes the list shorter
- **`data-side`**: optional, on the box: "over". With none it is under its field, and over it when there is more room

#### Layout

`combobox.css` and `hang.css`: the box is as wide as the field, and the list in it scrolls. `--pick-high`: the greatest height of the list

#### Order

- **label, input**: as one reads: the name is over the input or at its left

#### The rule

nothing is picked by itself but one answer whose whole words were typed, when the person leaves the field. Words that are no answer stay, and are not valid. An answer of an app that comes late counts for the person who has left the field already; until it comes no error is told, but for a form that is sent meanwhile: it is stopped

#### What the browser does

sends the value with the form, and stops a form where it is missing or wrong

#### Answers

with `data-asks` the library writes `aria-busy="true"` on the list and sends {text, signal}. The app writes the options for text, and takes `aria-busy` away, also when it found none and when it failed; then it writes into none that it failed. A newer question aborts the signal of the older one: give it to `fetch()`, and an old answer writes nothing

### States

- **closed**: `input[aria-expanded="false"]`
- **open**: `input[aria-expanded="true"]`
- **rest**: as it is
- **hover**: `input:hover`, `option:hover`
- **focus**: `input:focus-visible`
- **empty**: `input:placeholder-shown`
- **not valid**: `input[aria-invalid="true"]`
- **disabled**: `input:disabled`
- **marked**: `option[data-now]`: the arrows are on it
- **chosen**: `option[aria-selected="true"]`
- **off**: `option[aria-disabled="true"]`
- **pressed**: `option:active`, `open:active`
- **waits**: `list[aria-busy="true"]`, and wait shows
- **none found**: `none:not([hidden])`, and the list is hidden
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {value, words, option}, before one is picked, and with an empty value and option null when a person writes other words. {text, signal}, with `data-asks`: the app is asked, when the list opens and 200 ms after the last letter. {valid}, before the error shows or goes. `preventDefault()` leaves it to the app
- **change**: native, at the input: after a pick too, when the value is there. For whole words that were typed and not picked it comes two times, the second time with the value
- **input**: native, for each letter

#### Calls

- `make(words)`: the field with its list from words and answers, with this markup, for you to put into the page: label, name (of the value in a form), options and none. An option is its words, or {words, value, off}; with no value, or a blank one, the words are the value. Optional: open, the name of the button; value, that of an answer in options; hint; error; required; id, of the input. Each word goes in as text, never as HTML. For answers that a server finds write the markup by hand
- `open(el)`: open the list in code. False: the field is off
- `sync(el)` of `core.js`, after the app wrote the value in code: the words of the field follow, when that answer is in the list. When it is not, write its words too: a value with no words is taken away

```js
import { open, make } from './lib/combobox.js';
import { sync } from './lib/core.js';
```

### Rules

#### The library never

- makes a node by itself: `make()` does, when your app calls it
- writes a word of its own
- asks a server
- picks what a person did not name
- takes away what a person typed

#### The library writes

- role combobox, `aria-autocomplete`, `aria-controls`, `aria-expanded` and `aria-activedescendant` on the input; `autocomplete="off"` on both inputs
- role listbox and its name, role option, `aria-selected`
- `data-now` on the marked answer
- hidden on the options, on the list, on wait and on none
- `aria-busy="true"` on the list
- the words of the input and the value, after a pick
- `setCustomValidity()` for words that are no answer: with the words of the error. A rule of the app stays
- tabindex -1 on the list, which can scroll
- tabindex -1, `aria-controls` and `aria-expanded` on the button
- role status on said
- disabled on the value, from the input
- all that the component field sets on its label, hint and error
- left, top, `--hang-wide`, `--hang-high`, `--hang-at` and `data-hangs` on the box

#### When your app draws the state (data-controlled)

the app writes the roles, the options and their hidden, `aria-selected`, `aria-busy`, both values, the rule and the error. The library opens and closes the list, says so in `aria-expanded`, moves the mark, and sends `partchange`

#### A theme draws

- the field in each of its states, and a sign that a list opens
- the box: a ground, an edge that tells it from the page, a padding; no place, no width and no display
- an answer that is marked, one that is chosen and one that is both, each in more than its colour; and one that is off
- the two lines under the list
- place for the error, so that nothing moves
- a hit area of 44 px for an answer and for the button, 24 px or more when dense
- a focus mark with 3:1 against the ground
- text at 4.5:1; 16 px or more in the input (`lib.css` holds it)
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`10cf5060`](https://github.com/apcanario/toolkit/commit/10cf5060), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Combobox: type and pick one" of docs/plans/ar-17/README.md, and the patterns combobox and listbox of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
