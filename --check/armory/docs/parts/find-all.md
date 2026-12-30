[Inputs and selection](../components.md#inputs-and-selection)

# Find all

(Needs an update)

One field that looks through different kinds of things, and shows what fits in groups by kind while a person types.

It works, and it has a known fault or a planned change: the first of its [limits](#limits) says it.

## The component

### Plants, letters and dates of a club

**Good.** Three kinds in one list of the page, and a find that has five lines; it works when it is copied.

find-all.club.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/find-all.css">
<style>body { margin: 0; font: 16px/1.5 system-ui, sans-serif; } button { border: 1px solid; border-radius: 6px; background: none; color: inherit; font: inherit; } :focus-visible { outline: 3px solid; outline-offset: 2px; } [data-el="input"] { border: 2px solid; border-radius: 6px; padding: 0 12px; font: inherit; background: none; color: inherit; } [data-turn]::before { content: "+"; } details[open] > summary > [data-turn]::before { content: "\2212"; } [data-el="row"] { border: 0; border-top: 1px solid; border-radius: 0; } [data-el="row"][aria-current] { box-shadow: inset 5px 0 0; } [aria-pressed="true"], [aria-checked="true"] { outline: 3px solid; outline-offset: -3px; font-weight: 700; } [data-el="name"] { font-size: 18px; } [data-put] { padding: 0 12px; }</style>

<div style="height: 460px">
<div data-part="find-all" data-el="find-all" aria-label="Look through the club">
<input data-el="input" type="search" placeholder="What am I looking for?" autocomplete="off" enterkeyhint="search">
<p data-el="count" role="status"></p>
<div data-el="list">
<div data-el="filters"></div>
<div data-el="say"></div>
<div data-el="groups"></div>
<button data-el="more" type="button" hidden>30 more</button>
<p data-el="trouble"></p>
</div>
</div>
</div>
<p id="said">Nothing is open.</p>

<script type="module">
import { fill, fits } from './lib/instruments/find-all.js';
import { mount } from './lib/core.js';

mount(document);
const part = document.querySelector('[data-part="find-all"]');
const CLUB = [
  { id: 'plants', name: 'Plants', said: { one: '{n} plant', other: '{n} plants' }, all: [
    { id: 'p7', title: 'Blue iris', place: 'bed 4', date: 'planted 2024-03-02' }, { id: 'p9', title: 'Yellow iris', place: 'pond', date: 'planted 2025-09-14' }, { id: 'p2', title: 'Black elder', place: 'gate', date: 'planted 2019-10-20' }] },
  { id: 'letters', name: 'Letters', said: { one: '{n} letter', other: '{n} letters' }, all: [{ id: 'l3', title: 'From Ines, about the iris', date: '2026-05-08' }, { id: 'l4', title: 'From the town, about the fence', date: '2026-02-17' }] },
  { id: 'dates', name: 'Dates', said: { one: '{n} date', other: '{n} dates' }, all: [{ id: 'd1', title: 'Dividing the iris', place: 'pond', date: '2026-08-22' }] },
];
fill(part, {
  examples: ['iris', '"blue iris"'],
  find(words, filters, limit) {
    const fit = fits(words);
    return { groups: CLUB.map(({ all, ...group }) => { const own = all.filter(row => fit(`${row.title} ${row.place}`)), rows = own.slice(0, limit); return { ...group, total: own.length, rows }; }) };
  },
});
part.addEventListener('partchange', e => { if (e.detail.phase === 'open') document.querySelector('#said').textContent = `Open: ${e.detail.group}, ${e.detail.id}`; });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Find all from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py find-all --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`choice.js`](../try/lib/choice.js)
- [`disclosure.js`](../try/lib/disclosure.js)
- [`instruments/find-all.js`](../try/lib/instruments/find-all.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/make.js`](../try/lib/instruments/make.js)
- [`instruments/place.js`](../try/lib/instruments/place.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/find-all.css`](../try/lib/instruments/find-all.css)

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

- A person does not know in which place a thing is (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i11/cases.md), find all 1: a word, and no place)
- How many of each kind there are must be seen before one opens something (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i11/cases.md), find all 2: half of a word, and the counts)
- A person opens some of them one after the other, and comes back to the list (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i11/cases.md), find all 3: the wrong one, and on from the same row)

### Not when

- The things are of one kind, and differ in several ways
  
  **Then: [Facets](../parts/facets.md)**. A person who has no word can still choose; and each choice says how many are left.
- It is one short list, under about 30 lines
  
  **Then: [Field](../parts/field.md)**. All of it is in view: a field over the list makes it shorter.
- A person writes a value, and nothing is looked for
  
  **Then: [Field](../parts/field.md)**. Nothing has to stand under it.
- A person looks for a command, as in a menu
  
  **Then: [Commands](../parts/commands.md)**. A row says where a thing is, and a command does something.
- One of the found things becomes the value of a form
  
  **Then: [Combobox](../parts/combobox.md)**. A tap opens a row here and does not choose it.

**Other components send you here when**

- It finds pages or rows, and no value stays (Rather than [Combobox](combobox.md): a hit there opens its place)
- A person has a word and does not know of which kind the thing is (Rather than [Facets](facets.md): it looks through all kinds at the same time, and shows each in a group)
- The words look through things of more than one kind (Rather than [Field](field.md): what fits stands under it in groups, each with its count)
- A person looks for one record and knows its name (Rather than [Huge table](huge-table.md): some letters are faster than a scroll through thousands)

## How to use it

### Your app gives

- What fits for the words: the first rows of each kind, and how many there are in all
- What opens when a person taps a row, and a call when they come back
- Where a thing is in the row, and not what is in it when that is private
- Two examples that find something
- The names of the kinds, with one and many: 1 plant, 2 plants

**The markup alone, with no script**

find-all.html:

```html
<div data-part="find-all" data-el="find-all" aria-label="Look through the club">
<input data-el="input" type="search" placeholder="What am I looking for?" autocomplete="off" enterkeyhint="search">
<p data-el="count" role="status"></p>
<div data-el="list">
<div data-el="filters"></div>
<div data-el="say"></div>
<div data-el="groups"></div>
<button data-el="more" type="button" hidden>30 more</button>
<p data-el="trouble"></p>
</div>
</div>
```

## Get the most out of it

### Words

- The line in the field is a question or a thing: What am I looking for?
- A row has the name of the thing first, then the place and the date
- The line for nothing says what to do, not only that there is nothing

### Limits

- In Safari before 17.4 it stops with an error
- 100 rows in the page at most, 30 at a time
- When nothing has all of the words, it asks the app again for each of them alone, up to six
- It asks for each word that a person rests on: an app with a server says when an answer is late, and an old one is left away
- The words are not in the address until the app writes them

### Four colours

**Not so.** There is one kind and all of it is seen at a glance: nobody has to type.

find-all.bad-colours.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/find-all.css">
<style>body { margin: 0; font: 16px/1.5 system-ui, sans-serif; } button { border: 1px solid; border-radius: 6px; background: none; color: inherit; font: inherit; } :focus-visible { outline: 3px solid; outline-offset: 2px; } [data-el="input"] { border: 2px solid; border-radius: 6px; padding: 0 12px; font: inherit; background: none; color: inherit; } [data-turn]::before { content: "+"; } details[open] > summary > [data-turn]::before { content: "\2212"; } [data-el="row"] { border: 0; border-top: 1px solid; border-radius: 0; } [data-el="row"][aria-current] { box-shadow: inset 5px 0 0; } [aria-pressed="true"], [aria-checked="true"] { outline: 3px solid; outline-offset: -3px; font-weight: 700; } [data-el="name"] { font-size: 18px; } [data-put] { padding: 0 12px; }</style>

<div style="height: 380px">
<div data-part="find-all" data-el="find-all" aria-label="Look for a colour">
<input data-el="input" type="search" placeholder="A colour" autocomplete="off" enterkeyhint="search">
<p data-el="count" role="status"></p>
<div data-el="list">
<div data-el="filters"></div>
<div data-el="say"></div>
<div data-el="groups"></div>
<button data-el="more" type="button" hidden>30 more</button>
<p data-el="trouble"></p>
</div>
</div>
</div>

<script type="module">
import { fill, fits } from './lib/instruments/find-all.js';
import { mount } from './lib/core.js';

mount(document);
const COLOURS = ['Red', 'Blue', 'Green', 'White'];
fill(document.querySelector('[data-part="find-all"]'), { find(words) { const rows = COLOURS.filter(fits(words)).map(title => ({ id: title, title })); return { groups: [{ id: 'colours', name: 'Colours', total: rows.length, rows }] }; } });
</script>
```

### Beside it

[Facets](../parts/facets.md), [Field](../parts/field.md), [Row](../parts/row.md), [Trail reader](../parts/trail-reader.md), [Line in place](../parts/line-in-place.md)

## Keys and access

| Key | What it does |
|---|---|
| `ArrowDown` | from the field to the first row (when an answer is on its way, after it), from row to row, and to the button for more |
| `ArrowUp` | back, and from the first row to the field |
| `Home, End` | the first row; the button for more, or the last row when there is none |
| `Enter` | in the field: looks at once; on a row: opens it (native) |
| `Escape` | empties the field; in an empty field it closes |

| Gesture | What it does |
|---|---|
| tap | on a row: it opens. On an example, or on a word that alone finds something: it goes into the field |

- The counts are said one time, when a person rests, and not for each letter; after 30 more only that
- The arrows go from the field to the rows and back, and each row is a stop too
- What was opened last says so when a person comes back
- Not tested: a person who uses it with a screen reader

## What it is made of

### Elements

- **find-all**: any element with an `aria-label`; it is the component
- **input**: the field, input type=search
- **count**: role=status, always there: the counts, for a screen reader alone
- **list**: what scrolls under the field
- **filters**: optional, empty: the fold with the filters
- **say**: empty: what can be typed, how far the data is, what did not load, nothing
- **groups**: empty: the library writes the groups in it
- **more**: the button for more rows
- **trouble**: empty: more rows did not come
- **group**: optional: a group, a details that the library writes
- **name**: optional: its head, with the count
- **row**: optional: a row, a button that the library writes; its value is the id
- **item**: optional: one choice of a filter, written by the library

#### Drawn in

reading

#### Data

- **find**: find(words, filters, limit): gives { groups: [{ id, name, total, rows: [{ id, title, kind, place, date }], said, folded }], lost } or a promise of it. rows: the first ones of each group, up to limit; the component shows some of each group, and more of the first ones. total: how many there are. said: { one: "{n} plant", other: "{n} plants" }, the words of the count. folded: closed at the start. lost: the names of what did not load. With limit 0 only the totals are asked for
- **examples**: two things that can be typed; a tap types them
- **filters**: [{ id, name, choices: [{ id, name }], one }]. `find()` gets { kind: ["plants"] }
- **ready**: 0 to 1: how much of the data is there at the start
- **words**: hint, none, alone, one, lost, rest, failed, ready, more, most, filters, on, any, lang. WORDS has the English ones

#### Layout

`find-all.css`, the same in each theme: the field of 48 px stands, and under it the filters, the line, the groups and the button scroll. A row is 54 px high or more. 30 rows at the start: 5 of each group at once, the rest to the groups in their order; a folded group takes none

### States

- **nothing typed**: say has the hint and the examples
- **the data is not there yet**: say has a progress
- **it is looked for**: `aria-busy="true"` on list; the old rows stay
- **more did not come**: the rows stay, and trouble says it
- **nothing found**: say has the line, and what each word alone finds
- **a part did not load**: say names it, over the groups
- **folded**: a group without open
- **opened last**: `aria-current="true"` on the row
- **filters are on**: `data-on` in the fold says how many
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller letters, less room and lower targets, in each theme that the base draws

### Events

- **`partchange`**: before the change; `preventDefault()` keeps it. { phase: "look", words, filters, by }: a person looks for other words, or with another filter. { phase: "open", id, group, by }: a tap on a row; the app opens the thing. { phase: "close", by }: Escape in an empty field. by: hand, key

#### Calls

- **fill(part, data)**: the same call again keeps the words, the filters and what is folded
- **ready(part, at)**: how much of the data is there; with 1 the words are looked for
- **seek(part, words)**: other words, by the app; no event
- **`back(part)`**: after the thing is closed: the same row has the focus, at the same height
- **`state(part)`**: { words, filters }
- **`terms(words)`**: what is looked for, as a list; words in quotes are one
- **`fits(words)`**: a test for a text: all of it is in it, without accents and capitals

```js
import { terms, fits, fill, ready, seek, state, back } from './lib/instruments/find-all.js';
```

### Rules

#### The library never

- themes by itself, or sends anything
- marks a word in a text that the app did not give
- shows what is in a thing: a row says where it is
- has more than 100 rows in the page

#### The library writes

- `role="search"` on the component
- a name, autocomplete and enterkeyhint on the field
- all that is in filters, say, groups and count
- `aria-current` on a row
- `--place-room` on the component

#### When your app draws the state (data-controlled)

no. `preventDefault()` on "look" keeps the list, and `seek()` shows other words

#### A theme draws

- the field
- the head of a group with its count, and the mark that turns
- a row: free, under a finger, opened last
- the fold of the filters, a choice that is on as another form
- the line for nothing, the examples, the progress
- the button for more
- that it is looked for, on list, and that something did not load
- a focus mark with 3:1
- words with 4.5:1

### Status

- **State**: (Needs an update)
- **Since**: [`68a2c9f`](https://github.com/apcanario/toolkit/commit/68a2c9f), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

An app of the same person that is not public; docs/plans/i11/cases.md. New here: arrows from row to row, what one word alone finds, the counts for a screen reader after a rest, the same row after the way back, quotes of a phone

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
