[Lists and data](../components.md#lists-and-data)

# Tag

(In progress)

A short word about a thing, or a set of them; some can be taken away.

It works, but not each theme draws it yet.

## The component

### The filters over a list of invoices

**Good.** Each cross takes one filter off, and the line under them says what is left.

tag.filters.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<ul data-el="tags" aria-label="Filters that are on">
<li data-part="tag" data-el="tag" data-value="late"><span data-el="words">Late</span> <button type="button" data-el="remove" aria-label="Remove">×</button></li>
<li data-part="tag" data-el="tag" data-value="year"><span data-el="words">This year</span> <button type="button" data-el="remove" aria-label="Remove">×</button></li>
<li data-part="tag" data-el="tag" data-value="big"><span data-el="words">Over 1,000</span> <button type="button" data-el="remove" aria-label="Remove">×</button></li>
</ul>
<p role="status">3 filters are on</p>

<script type="module">
import './lib/tag.js';
import { mount } from './lib/core.js';

mount(document);
const tags = document.querySelector('[data-el="tags"]');
// it comes before the tag goes, so one less is left. The app takes the filter of this value off here
tags.addEventListener('partchange', e => {
  document.querySelector('[role="status"]').textContent = `${e.detail.value} is off, ${tags.children.length - 1} left`;
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Tag from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py tag --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`tag.js`](../try/lib/tag.js)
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

- The filters that are on stand over a list, and a person takes one off (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Tag and chip": shows a short word about a thing; some can be removed, picked or opened)
- A record has some words that sort it, as "Wholesale" or "Porto" (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Tag and chip": read-only tags)

### Not when

- A person turns filters on and off in one row
  
  **Then: [Choice](../parts/choice.md)**. All of them stay in view there; a tag that is taken away is gone.
- A tap on it opens a page
  
  **Then: [Link](../parts/link.md)**. A tag goes nowhere.
- It does something else than go
  
  **Then: [Button](../parts/button.md)**. A tag with a cross has one act, and its words have none.
- A whole sentence says that something worked or failed
  
  **Then: [Alert](../parts/alert.md)**. A tag has one to three words and is not said aloud by itself.
- The word says how the thing stands: "Late", "Paid"
  
  **Then: [State](../parts/state.md)**. A sign with a form of its own goes with the word there.
- A person writes names, changes them and moves them
  
  **Then: [Edit list](../parts/edit-list.md)**. There the words can be changed, and each row has its place.
- One picks many things in a field and sees them in it
  
  **Then: [Tag field](../parts/tag-field.md)**. There the tags stand in the field, and a list under it has the next ones.

**Other components send you here when**

- The words stand over a list or at a record, and nobody types there (Rather than [Tag field](tag-field.md): it is the tag alone, with no field and no list)
- One can take it away or filter by it (Rather than [Person](person.md): a tag has a button for that)
- The word sorts the thing, or a person can take it away (Rather than [State](state.md): "Porto" is not good or bad, and a sign would say that it is)

## How to use it

### Your app gives

- A value for each tag that can go, and a name for the set: "Filters that are on"
- A cross with the name "Remove": the library adds the words of the tag to it
- What the tag stood for: take the filter off when it goes
- A way back when it was hard to find: the app keeps the value

**The markup alone, with no script**

tag.html:

```html
<ul data-el="tags" aria-label="Filters that are on">
<li data-part="tag" data-el="tag"><span data-el="words">12 invoices</span></li>
<li data-part="tag" data-el="tag" data-value="late"><span data-el="words">Late</span><button type="button" data-el="remove" aria-label="Remove"></button></li>
<li data-part="tag" data-el="tag" data-value="porto"><span data-el="words">Porto</span><button type="button" data-el="remove" aria-label="Remove"></button></li>
</ul>
```

## Get the most out of it

### Words

- One to three words: "Late", "Over 1,000"
- The same words as the thing that put it there
- A word that says it with no colour: "Late" and not a red box

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- It cannot be picked: for that take the component choice with many
- Long words go on in the next line: nothing is cut, and there is no "+3" for the rest
- No way back of its own
- No person has tested it with a screen reader

### Crosses with one name, and a set with none

**Not so.** Each cross is the letter x, so nobody hears what goes, and the last one leaves the focus on a set with no name.

tag.bad-names.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<ul data-el="tags">
<li data-part="tag" data-el="tag" data-value="late"><span data-el="words">Late</span> <button type="button" data-el="remove" aria-labelledby="none" aria-label="x">×</button></li>
<li data-part="tag" data-el="tag" data-value="big"><span data-el="words">Over 1,000</span> <button type="button" data-el="remove" aria-labelledby="none" aria-label="x">×</button></li>
</ul>

<script type="module">
import './lib/tag.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Tag field](../parts/tag-field.md), [Choice](../parts/choice.md), [Edit list](../parts/edit-list.md), [Combobox](../parts/combobox.md), [Table bar](../parts/table-bar.md), [State](../parts/state.md), [Count](../parts/count.md), [Person](../parts/person.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | native: on the button of a tag, takes it away |
| `Delete, Backspace` | the same; on a Mac the key with the word Delete is the second one |
| `Tab` | native: each tag that can go is a stop, one with words only is none |

- A tag with words only is read as text, and the keyboard does not stop there
- Each cross is a button with the name of its tag: "Remove Late"
- After one is gone the focus is on the next cross, so three can go one after the other
- With none left the name of the set is heard

## What it is made of

### Elements

- **tag**: any element; it is the component. It can stand alone, or in a set. `data-value`: what it is for the app; with none it is its words
- **words**: its words
- **remove**: optional: a native button in it that takes it away, with `aria-label`: "Remove". With none the tag only says something, and takes no focus
- **tags**: optional: what holds a set of them, as a ul, with a name (`aria-label`)

#### Order

- **tag**: left to right. What does not fit goes on in the next line

#### The rule

after a tag is gone the focus is on the button of the next one, or of the one before; with none left on the set, which has a name. A tag that a mouse takes away in a browser that gives a button no focus moves no focus

### States

- **rest**: as it is
- **only words**: with no button
- **can go**: with the button
- **hover**: `remove:hover`
- **focus**: `remove:focus-visible`
- **pressed**: `remove:active`
- **disabled**: `remove:disabled`, `remove[aria-disabled="true"]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {value, on: false, item}, before the tag goes. `preventDefault()` keeps it

### Rules

#### The library never

- makes a tag
- writes a word
- cuts the words
- keeps what was taken away: the app has its value

#### The library writes

- `aria-labelledby` on the button: its own name and the words of its tag, so it is heard as "Remove Late"
- tabindex -1 on the set, when no tag is left

#### When your app draws the state (data-controlled)

the app takes the tag out in its answer to `partchange`; when it does so at once, the library still moves the focus. The name of the button is the app's

#### A theme draws

- the tag, so that it is told from a button: only its cross is one
- the cross, and each state above in each mode
- the room between two tags, and long words in more than one line
- a hit area of 44 by 44 px or more for the cross, 24 or more when dense
- a focus mark with 3:1 against the ground
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`10cf5060`](https://github.com/apcanario/toolkit/commit/10cf5060), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Tag and chip" of docs/plans/ar-17/README.md: the key Delete is of Material 3, the focus after it of Atlassian. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
