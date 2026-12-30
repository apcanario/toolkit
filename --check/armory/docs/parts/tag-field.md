[Inputs and selection](../components.md#inputs-and-selection)

# Tag field

(In progress)

Some of many known answers in one field, each as a tag with a cross in the field itself.

It works, but not each theme draws it yet.

## The component

### What a workshop needs

**Good.** What is picked stands in the field, each with its cross, and what is sent is seen under it.

tag-field.workshop.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/multiselect.css">
<link rel="stylesheet" href="./lib/tag-field.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-part="tag-field"] { gap: 4px; padding: 4px 48px 4px 4px; border: 1px solid; }
[data-part="tag"] { display: inline-flex; align-items: center; gap: 4px; padding-inline-start: 8px; border: 1px solid; }
</style>

<form>
<div data-part="multiselect" data-el="multiselect" data-text="{count} picked">
<label data-el="label" for="skills">What the workshop needs</label>
<div data-part="tag-field" data-el="tag-field" data-says="{words} is gone">
<ul data-el="tags" aria-label="What is picked">
<li data-part="tag" data-el="tag" data-value="bikes"><span data-el="words">Bikes</span><button type="button" data-el="remove" aria-label="Remove">×</button></li>
<li data-part="tag" data-el="tag" data-value="clocks" hidden><span data-el="words">Clocks</span><button type="button" data-el="remove" aria-label="Remove">×</button></li>
<li data-part="tag" data-el="tag" data-value="lamps" hidden><span data-el="words">Lamps</span><button type="button" data-el="remove" aria-label="Remove">×</button></li>
<li data-part="tag" data-el="tag" data-value="radios" hidden><span data-el="words">Radios</span><button type="button" data-el="remove" aria-label="Remove">×</button></li>
<li data-part="tag" data-el="tag" data-value="toys" hidden><span data-el="words">Toys</span><button type="button" data-el="remove" aria-label="Remove">×</button></li>
</ul>
<input data-el="input" id="skills" type="text" autocomplete="off" required>
<button type="button" data-el="open" aria-label="Show the list">▾</button>
<span data-el="count">1 picked</span>
<p data-el="told"></p>
</div>
<textarea data-el="value" name="skills" autocomplete="off" hidden>bikes</textarea>
<p data-el="hint">An arrow key goes to the tags</p>
<p data-el="error" hidden>Pick one or more from the list</p>
<div data-el="box" popover="manual">
<ul data-el="list">
<li data-el="option" data-value="bikes">Bikes</li>
<li data-el="option" data-value="clocks">Clocks</li>
<li data-el="option" data-value="lamps">Lamps</li>
<li data-el="option" data-value="radios">Radios</li>
<li data-el="option" data-value="toys">Toys</li>
</ul>
<div data-el="said"><p data-el="none" hidden>Nothing has these letters</p></div>
</div>
</div>
<button data-part="button">Ask for people</button>
</form>
<p role="status"></p>

<script type="module">
import './lib/button.js';
import './lib/tag.js';
import './lib/multiselect.js';
import './lib/tag-field.js';
import { mount } from './lib/core.js';

mount(document);
document.querySelector('form').addEventListener('submit', e => {
  e.preventDefault();
  // one entry for each value
  document.querySelector('body > [role="status"], form + [role="status"]').textContent = `Sent: ${new FormData(e.target).getAll('skills').join(' and ')}`;
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Tag field from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button and Tag and Multiselect come too: the examples have them. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py tag-field button tag multiselect --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
- [`entry.js`](../try/lib/entry.js)
- [`hang.js`](../try/lib/hang.js)
- [`multiselect.js`](../try/lib/multiselect.js)
- [`pick-list.js`](../try/lib/pick-list.js)
- [`tag-field.js`](../try/lib/tag-field.js)
- [`tag.js`](../try/lib/tag.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)
- [`multiselect.css`](../try/lib/multiselect.css)
- [`tag-field.css`](../try/lib/tag-field.css)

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

- A person picks some of a long list, and must see each one while they go on, and take one back with one press (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Chosen things as tags in the field": a field where picked things show as tags, with typing to find the next one)
- The order is to type, pick, type, pick, and the last one was wrong (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Chosen things as tags in the field": Backspace removes the last tag)

### Not when

- A person picks ten or more, and how many is what counts
  
  **Then: [Multiselect](../parts/multiselect.md)**. The field stays one line there, with the number in it; here it would grow over half the page.
- There are up to about seven answers
  
  **Then: [Choice](../parts/choice.md)**. With `data-many` all of them are in sight, one tap each, and a form sends them too.
- One answer is right
  
  **Then: [Combobox](../parts/combobox.md)**. Its words stand in the field, and there is nothing to take away.
- The words stand over a list or at a record, and nobody types there
  
  **Then: [Tag](../parts/tag.md)**. It is the tag alone, with no field and no list.
- A person writes words that nobody knows yet
  
  **Then: [Edit list](../parts/edit-list.md)**. Words that are no answer are an error here.

**Other components send you here when**

- Several names are the answer (Rather than [At name](at-name.md): each stands as a tag that one can take away)
- What is picked must stand in the field as tags with a cross (Rather than [Multiselect](multiselect.md): it is this field with a tag for each; here the number and the names stand at the field, and it stays one line)
- One picks many things in a field and sees them in it (Rather than [Tag](tag.md): there the tags stand in the field, and a list under it has the next ones)

## How to use it

### Your app gives

- The component `multiselect` round it, with its label, its list, its values and its error, and the scripts of `multiselect`, `tag` and `tag-field`
- A tag in the markup for each answer, with the same value, the same words and in the same order as in the list, and with hidden when it is not picked
- With a server: the tag of an answer, before it is picked. A picked answer with no tag is sent, and nobody sees it
- A name for the set of tags, and the name "Remove" for each cross
- A hint that says how one gets to the tags by key, and the words for one that is gone: "{words} is gone"
- A greatest number, when there is one: refuse the pick in the listener, and say why in the page

**The markup alone, with no script**

tag-field.html:

```html
<div data-part="multiselect" data-el="multiselect" data-text="{count} picked">
<label data-el="label" for="stops">Stops</label>
<div data-part="tag-field" data-el="tag-field" data-says="{words} is gone">
<ul data-el="tags" aria-label="Stops that are picked">
<li data-part="tag" data-el="tag" data-value="bga" hidden><span data-el="words">Braga</span><button type="button" data-el="remove" aria-label="Remove"></button></li>
<li data-part="tag" data-el="tag" data-value="evr" hidden><span data-el="words">Évora</span><button type="button" data-el="remove" aria-label="Remove"></button></li>
<li data-part="tag" data-el="tag" data-value="fao"><span data-el="words">Faro</span><button type="button" data-el="remove" aria-label="Remove"></button></li>
<li data-part="tag" data-el="tag" data-value="opo"><span data-el="words">Porto</span><button type="button" data-el="remove" aria-label="Remove"></button></li>
</ul>
<input data-el="input" id="stops" type="text" autocomplete="off">
<button type="button" data-el="open" aria-label="Show the stops"></button>
<span data-el="count">2 picked</span>
<p data-el="told"></p>
</div>
<textarea data-el="value" name="stops" autocomplete="off" hidden>fao
opo</textarea>
<p data-el="hint">An arrow key goes to the tags</p>
<p data-el="error" hidden>Choose stops from the list.</p>
<div data-el="box" popover="manual">
<ul data-el="list">
<li data-el="option" data-value="bga">Braga</li>
<li data-el="option" data-value="evr">Évora</li>
<li data-el="option" data-value="fao">Faro</li>
<li data-el="option" data-value="opo">Porto</li>
</ul>
<div data-el="said"><p data-el="none" hidden>No stop has these letters</p></div>
</div>
</div>
```

## Get the most out of it

### Words

- One to three words for a tag, the same as in the list
- The label is a noun, and more than one: "Stops"
- The hint is one line and says how one gets to the tags without a mouse

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- The tags stand in the order of the list, not in that of the picking: by key the last one that one sees goes first
- A field with many tags gets higher, and what is under it goes down, the open list too. There is no "+3" for the rest
- Up to about 100 answers have their tags in the markup; for more the app adds them
- No new words: only answers of the list
- Before the script runs one sees the tags of the start, and their crosses do nothing
- On a phone the keyboard can cover the lower end of the list; no real phone was tried
- No person has tested it with a screen reader

### Three sizes behind a field

**Not so.** Three buttons beside each other would say it with one tap; here a person opens a list, and nothing says how to get to the tags by key.

tag-field.bad-few.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/multiselect.css">
<link rel="stylesheet" href="./lib/tag-field.css">

<form>
<div data-part="multiselect" data-el="multiselect">
<label data-el="label" for="size">Size</label>
<div data-part="tag-field" data-el="tag-field">
<ul data-el="tags" aria-label="Sizes">
<li data-part="tag" data-el="tag" data-value="s" hidden><span data-el="words">Small</span><button type="button" data-el="remove" aria-label="Remove">×</button></li>
<li data-part="tag" data-el="tag" data-value="m"><span data-el="words">Middle</span><button type="button" data-el="remove" aria-label="Remove">×</button></li>
<li data-part="tag" data-el="tag" data-value="l"><span data-el="words">Large</span><button type="button" data-el="remove" aria-label="Remove">×</button></li>
</ul>
<input data-el="input" id="size" type="text" autocomplete="off">
</div>
<textarea data-el="value" name="size" autocomplete="off" hidden>m
l</textarea>
<div data-el="box" popover="manual">
<ul data-el="list">
<li data-el="option" data-value="s">Small</li>
<li data-el="option" data-value="m">Middle</li>
<li data-el="option" data-value="l">Large</li>
</ul>
<div data-el="said"><p data-el="none" hidden>None</p></div>
</div>
</div>
</form>

<script type="module">
import './lib/tag.js';
import './lib/multiselect.js';
import './lib/tag-field.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Multiselect](../parts/multiselect.md), [Tag](../parts/tag.md), [Combobox](../parts/combobox.md), [Choice](../parts/choice.md), [Form](../parts/form.md), [At name](../parts/at-name.md)

## Keys and access

| Key | What it does |
|---|---|
| `Backspace` | in the empty input: the last tag that can go is gone. With words in the input: native. A key that is held empties the words and stops there |
| `ArrowLeft` | with the caret at the start of the input: to the last tag. In the tags: to the one before |
| `ArrowRight` | in the tags: to the next one, and after the last one into the input |
| `Home, End` | in the tags: to the first one, and into the input |
| `Delete` | in the empty input: nothing. In a multiselect with no tags it takes all away |
| `Enter, Space` | native: on the button of a tag, takes it away |
| `Delete, Backspace` | on the button of a tag: the same |
| `Tab` | native: all tags are one stop, at the last one or where one was; then the input |
| `letters, ArrowDown, ArrowUp, Escape` | those of the multiselect |

- The label is the name of the input; one hears how many are picked, and the hint
- All tags are one stop of the keyboard, with the name of the set; the arrows walk over them
- Each cross is a button with the name of its tag: "Remove Porto"
- A screen reader hears what is gone, also when the focus stays in the input
- A tag that cannot go says that its button is off

## What it is made of

### Elements

- **multiselect**: the component `multiselect` round it: its label, its list, its values, its hint and its error, with all of its contract. names is not needed: the tags say it
- **tag-field**: any element in it, round the tags, the input and the button of the list; it is the component
- **tags**: in it: a ul with a name (`aria-label`). It is hidden while nothing is picked
- **tag**: the component `tag`: one for each answer that can be picked, with the `data-value` of that answer, and with hidden when it is not picked at the start. For answers that the app finds later (`data-asks`) the app adds the tag in its listener of `partchange`, before the answer is taken
- **words**: the words of the tag, as in the list
- **remove**: a native button in the tag, with `aria-label`: "Remove". One reads it with the words of its tag
- **input**: the input of the multiselect, after the tags
- **open**: optional: the button of the multiselect that shows the list
- **count**: optional: the count of the multiselect: here it is for the ear alone
- **told**: optional: an empty p. The library writes in it what is gone, and a screen reader says it; nobody sees it

#### Takes

- **`data-says`**: optional, needed with told: the words for a tag that is gone, as "{words} is gone"

#### Layout

`tag-field.css`: the tags and the input flow in lines, and the input goes to a new one when less than `--type-wide` (7em) is left. The button of the list is at the end of the first line: the theme leaves its place free with a padding. The list is as wide as the whole field

#### Order

- **tag**: left to right, in the order of the markup and not in that of the picking. What does not fit goes on in the next line

#### The rule

from right to left the two arrows change places. After a tag is gone by key the focus is on the button of the next one, or of the one before; with none left in the input. A press with a mouse or a finger on the cross moves no focus, and an open list stays open. A press on the ground of the field is one on its input. A tag whose answer is off stays, and its button says that it is off

### States

- **rest**: as it is
- **hover**: `input:hover`, `remove:hover`
- **focus**: `:focus-visible`, of the input and of the buttons
- **pressed**: `remove:active`, `open:active`
- **empty**: no tag shows: `tags[hidden]`
- **with tags**: `tags:not([hidden])`
- **not valid**: `input[aria-invalid="true"]`
- **disabled**: `input:disabled`; when a person comes to the field, the button of each tag has `aria-disabled`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: that of the multiselect: {value, on, values, words, option}, before one is picked or goes, however it goes. `preventDefault()` keeps it. The tag sends its own before it, {value, on: false, item}: `preventDefault()` there keeps it too
- **change**: native, at the input, when the values and the tags are there

### Rules

#### The library never

- makes a tag or takes one out of the page: it shows and hides them
- cuts the tags, or writes "+3"
- takes a word that is no answer

#### The library writes

- hidden on the tags and on their list
- `aria-disabled` and tabindex on the buttons of the tags
- role status on told, and its text
- what tag sets on a tag

#### When your app draws the state (data-controlled)

with `data-controlled` on the multiselect the app writes the values, hidden on the tags, `aria-disabled` and tabindex; the library sends `partchange` and moves the focus over the tags

#### A theme draws

- one line or one frame round all of it, so that the tags read as in the field
- the tags as in `tag`, and the input beside them with room for some letters
- a place for the button of the list, clear of the tags
- a hit area of 44 by 44 px or more for each cross, 24 or more when dense
- a focus mark with 3:1 against the ground
- text at 4.5:1; 16 px or more in the input (`lib.css` holds it)

### Status

- **State**: (In progress)
- **Since**: [`c52dec53`](https://github.com/apcanario/toolkit/commit/c52dec53), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Chosen things as tags in the field" of docs/plans/ar-17/README.md: Backspace is of Fluent 2, the arrows over the tags are named there of Atlassian. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
