[Inputs and selection](../components.md#inputs-and-selection)

# Search

(Done)

Words that a person looks for in a list or a site, with a button that takes them away again.

It works, each theme draws it, and no change is planned.

## The component

### A list that gets shorter

**Good.** The number changes with the list and is heard, and one tap gives all of it back.

search.list.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<form data-part="search" data-el="search" role="search">
<label data-el="label" for="find">Find a recording</label>
<input data-el="input" id="find" type="search" autocomplete="off">
<button type="button" data-el="clear" aria-label="Clear the search">&times;</button>
<p data-el="found">5 of 5 recordings</p>
</form>
<ul id="list">
<li>Rain on a roof</li>
<li>Rain and wind</li>
<li>Sea at six</li>
<li>Slow water</li>
<li>Wind in a wood</li>
</ul>

<script type="module">
import './lib/search.js';
import { mount } from './lib/core.js';

const list = [...document.querySelectorAll('#list li')], found = document.querySelector('[data-el="found"]');
document.addEventListener('submit', e => e.preventDefault());
document.addEventListener('input', e => {
  for (const li of list) li.hidden = !li.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase());
  const left = list.filter(li => !li.hidden).length;
  found.textContent = left ? `${left} of ${list.length} recordings` : 'No recording has this word';
});
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Search from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py search --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`search.js`](../try/lib/search.js)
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

- A list gets shorter while a person types (Seen in [wado-ryu site/index.html](https://github.com/apcanario/wado-ryu/blob/5b5b03a/site/index.html): `GlossaryView()`, the search in the glossary)

### Not when

- The words are the answer, and they are kept
  
  **Then: [Field](../parts/field.md)**. A sign that empties it stands too near to what a person wrote.
- There are fewer than about ten things
  
  **Then: Nothing here**. A person sees all of them at a glance: show the list.
- A person picks one of many known answers
  
  **Then: [Select](../parts/select.md)**. A search can find nothing, and a list cannot.

**Other components send you here when**

- A person types in it, as in a search over a list (Rather than [Toolbar](toolbar.md): the arrows go from tool to tool, and in a field they go from letter to letter: let the field stand beside the row)
- Letters make a list on the page shorter (Rather than [Combobox](combobox.md): the list stays there, and nothing is picked)
- The words look for something and are not kept (Rather than [Field](field.md): it has a button that empties it, and says how much was found)
- The button empties what one looks for (Rather than [Field extras](field-extras.md): it has that button, and says how much was found)
- A person looks for one thing whose name they know (Rather than [Pagination](pagination.md): nobody knows on which page it is)
- A person looks for one record by its name (Rather than [Filter rules](filter-rules.md): a word is quicker than a rule)
- There is a search and nothing else (Rather than [Table bar](table-bar.md): it says by itself how many there are)

## How to use it

### Your app gives

- The list, and what is found: listen to input
- A label that says where it looks
- The name of the button that empties it, in `aria-label`
- How many there are, in the element found; and what to do when there are none

**The markup alone, with no script**

search.html:

```html
<form data-part="search" data-el="search" role="search">
<label data-el="label" for="find">Find a recording</label>
<input data-el="input" id="find" type="search" name="q" value="rain" autocomplete="off" enterkeyhint="search">
<button type="button" data-el="clear" aria-label="Clear the search"></button>
<p data-el="found">2 of 14 recordings</p>
</form>
```

## Get the most out of it

### Words

- The label says what is looked for: "Find a recording"
- The number says both: "2 of 14 recordings"
- With none: "No recording has this word", and not an empty page

### Limits

- No public app runs on this component yet
- No list under it to pick from: that is the combobox
- Each letter changes the number: an app with a slow search waits a moment before it writes it
- The themes are not tested from right to left
- No person has tested it with a screen reader

### A sign with no name

**Not so.** The button has no name and the input has no label: both are heard as nothing.

search.bad-label.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<form data-part="search" data-el="search" role="search">
<span data-el="label"></span>
<input data-el="input" type="search" placeholder="Search" autocomplete="off">
<button type="button" data-el="clear">&times;</button>
</form>

<script type="module">
import './lib/search.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Field](../parts/field.md), [Select](../parts/select.md), [Row](../parts/row.md), [Table bar](../parts/table-bar.md), [Commands](../parts/commands.md)

## Keys and access

| Key | What it does |
|---|---|
| `Escape` | empties it when there are words. With no words the key is not taken |
| `Enter` | sends the form (native) |

- It is heard as a search with its label
- The number is said when it changes
- The button is out of the way when there is nothing to take away, and the focus goes back to the words after it

## What it is made of

### Elements

- **search**: a form with the role search, or a search element; it is the component
- **input**: an input of the type search
- **label**: a label
- **clear**: a button with a name of its own: it empties the input
- **found**: optional: how many there are, in words

#### Order

- **label, input**: as one reads: the name is over the input or at its left

### States

- **rest**: as it is
- **hover**: `input:hover`
- **focus**: `input:focus-visible`
- **empty**: `input:placeholder-shown`
- **disabled**: `input:disabled`
- **with nothing to clear**: `clear[hidden]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **input**: native, also when the button empties it
- **submit**: native
- **`partchange`**: {value: ''}, before it is emptied. `preventDefault()` leaves the words

### Rules

#### The library never

- searches
- shows a list under the input
- writes how many there are

#### The library writes

- hidden on the button
- role status on found

#### When your app draws the state (data-controlled)

the app writes hidden on the button, and empties the input

#### A theme draws

- label, words, the button and its sign
- the words end before the button begins
- a sign for the button with 3:1
- a focus mark with 3:1 against the ground
- 44 by 44 px or more for the input and for the button
- text at 4.5:1; 16 px or more in the input (`lib.css` holds it)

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
