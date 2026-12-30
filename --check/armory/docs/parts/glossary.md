[Reading and media](../components.md#reading-and-media)

# Glossary

(Needs an update)

Words with their reading and their meaning, in groups or from A to Z, with a search that marks what it finds.

It works, and it has a known fault or a planned change: the first of its [limits](#limits) says it.

## The component

### The words of bread

**Good.** A trade with words of another language, in three groups, and each meaning in one line. It works when it is copied.

glossary.bread.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/finder.css">
<link rel="stylesheet" href="./lib/instruments/glossary.css">
<style>
/* a theme draws all of it. With no theme these lines do: an edge for what one taps, black for what is on, dashes for what is off */
body { margin: 0; font: 16px/1.45 system-ui, sans-serif; --finder-ground: white; }
[data-finder] [data-el="search"], [data-finder] :is([data-to], [data-by], [data-all]) { border: 1px solid; font: inherit; }
[data-finder] :is([aria-current="true"], [aria-checked="true"]) { background: black; color: white; }
[data-finder] [data-to][aria-disabled="true"] { border-style: dashed; color: #595959; }
[data-finder] mark { background: #ffe28a; }
dt { font-weight: 600; } [data-reading] { font-style: italic; } [data-term] { border-top: 1px solid #aaa; }
</style>

<div data-part="glossary" data-finder data-el="glossary" aria-label="The words of bread">
<div data-el="box">
<div data-el="head">
<div data-el="find"><i data-lens></i><input data-el="search" type="search"><button data-el="empty" type="button" hidden><i data-cross></i></button></div>
<p data-el="left" role="status"></p>
<div data-el="order"></div>
<div data-el="strip"></div>
</div>
<div data-el="list"></div>
</div>
</div>

<script type="module">
import { fill } from './lib/instruments/glossary.js';
import { mount } from './lib/core.js';

const part = document.querySelector('[data-part="glossary"]');
fill(part, {
  lang: 'en', termLang: 'fr',
  groups: [{ id: 'dough', name: 'Dough' }, { id: 'hand', name: 'By hand' }, { id: 'oven', name: 'Oven' }],
  terms: [
    { term: 'Autolyse', reading: 'oh-toh-leez', meaning: 'Flour and water rest before the salt comes', group: 'dough' },
    { term: 'Levain', reading: 'luh-van', meaning: 'Flour and water that ferment and raise the bread', group: 'dough', also: ['sourdough', 'starter'] },
    { term: 'Poolish', reading: 'poo-leesh', meaning: 'A wet dough with little yeast, made the evening before', group: 'dough' },
    { term: 'Pâte', reading: 'paht', meaning: 'Dough', group: 'dough' },
    { term: 'Pétrir', reading: 'pay-treer', meaning: 'Work the dough until it is smooth', group: 'hand' },
    { term: 'Boule', reading: 'bool', meaning: 'A round loaf', group: 'hand' },
    { term: 'Bâtard', reading: 'bah-tar', meaning: 'A loaf between a round one and a long one', group: 'hand' },
    { term: 'Couche', reading: 'koosh', meaning: 'A cloth with folds that holds the loaves apart', group: 'hand' },
    { term: 'Grigne', reading: 'green-yuh', meaning: 'The cut that opens in the oven', group: 'oven' },
    { term: 'Croûte', reading: 'kroot', meaning: 'Crust', group: 'oven' },
    { term: 'Mie', reading: 'mee', meaning: 'What is inside the crust', group: 'oven' },
    { term: 'Buée', reading: 'boo-ay', meaning: 'Steam in the first minutes', group: 'oven' },
  ],
});
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Glossary from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py glossary --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`instruments/finder.js`](../try/lib/instruments/finder.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/glossary.js`](../try/lib/instruments/glossary.js)
- [`instruments/place.js`](../try/lib/instruments/place.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/finder.css`](../try/lib/instruments/finder.css)
- [`instruments/glossary.css`](../try/lib/instruments/glossary.css)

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

- A text uses words of another language or of a trade, and a person meets them again and again (Seen in [wado-ryu site/index.html](https://github.com/apcanario/wado-ryu/blob/5b5b03a/site/index.html): GlossaryView, 202 Japanese terms with what they mean)
- A person knows the group of a word and not the word: a kick, a stance (Seen in [wado-ryu site/index.html](https://github.com/apcanario/wado-ryu/blob/5b5b03a/site/index.html): GLOSSARY, the terms in groups such as stances and punches)
- A person heard a word and does not know how it is written (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i10/cases.md), Glossary: "mae-geri" and "maegeri" find nothing, and "Mae geri" is there)

### Not when

- One knows the thing by how it looks
  
  **Then: [Picture dictionary](../parts/picture-dictionary.md)**. A list of words asks for the word that the person does not have.
- There are ten words or less
  
  **Then: The native `<ul>`**. A search and a strip are more than the list itself. A plain list of terms is enough.
- One word in a text needs a line of help, there and now
  
  **Then: [Disclosure](../parts/disclosure.md)**. A person who has to leave the sentence does not come back to it.
- Each thing has more than a line, and opens
  
  **Then: [Row](../parts/row.md)**. Here nothing opens: all that one reads is in the list.

**Other components send you here when**

- The names are words that need an explanation (Rather than [Record facts](record-facts.md): there a word is looked up in the middle of a text)
- A person has the word and wants its meaning (Rather than [Picture dictionary](picture-dictionary.md): a word is found by letters, and a list of words is quicker to read than pictures)

## How to use it

### Your app gives

- The terms, each with its meaning in one line or two
- The groups in the order in which a person learns them
- The language of the page and of the terms
- A name for the glossary (`aria-label`)
- A place with a height, or a page that scrolls; with a bar of the site that stays, its height in `--finder-top`
- The words in the language of the page

**The markup alone, with no script**

glossary.html:

```html
<div data-part="glossary" data-finder data-el="glossary" aria-label="Glossary">
<div data-el="box">
<div data-el="head">
<div data-el="find"><i data-lens></i><input data-el="search" type="search"><button data-el="empty" type="button" hidden><i data-cross></i></button></div>
<p data-el="left" role="status"></p>
<div data-el="order"></div>
<div data-el="strip"></div>
</div>
<div data-el="list"></div>
</div>
</div>
```

## Get the most out of it

### Words

- A meaning says what the thing is, in one line, and does not use the term again
- A group is one noun: Kicks
- The empty field says what one can type there: Term or meaning

### Limits

- In Safari before 17.4 it stops with an error
- Little use yet: one public app has the case, with code of its own
- Up to 500 terms: then a search takes a tenth of a second on a slow phone, and with 1,000 a third
- No word that sounds alike: Otsuka is found, Ohtsuka is not
- The letters are those of the reading, or of the term when it has none; Chinese and Japanese signs with no reading are each a letter of their own
- The themes are not tested from right to left

### Questions and long answers

**Not so.** An answer of ten lines is no meaning: one scrolls past what one looks for. Such questions open one by one.

glossary.bad-answers.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/finder.css">
<link rel="stylesheet" href="./lib/instruments/glossary.css">
<style>
/* a theme draws all of it. With no theme these lines do: an edge for what one taps, black for what is on, dashes for what is off */
body { margin: 0; font: 16px/1.45 system-ui, sans-serif; --finder-ground: white; }
[data-finder] [data-el="search"], [data-finder] :is([data-to], [data-by], [data-all]) { border: 1px solid; font: inherit; }
[data-finder] :is([aria-current="true"], [aria-checked="true"]) { background: black; color: white; }
[data-finder] [data-to][aria-disabled="true"] { border-style: dashed; color: #595959; }
[data-finder] mark { background: #ffe28a; }
</style>

<div data-part="glossary" data-finder data-el="glossary" aria-label="Questions">
<div data-el="box">
<div data-el="head">
<div data-el="find"><i data-lens></i><input data-el="search" type="search"><button data-el="empty" type="button" hidden><i data-cross></i></button></div>
<p data-el="left" role="status"></p>
<div data-el="order"></div>
<div data-el="strip"></div>
</div>
<div data-el="list"></div>
</div>
</div>

<script type="module">
import { fill } from './lib/instruments/glossary.js';
import { mount } from './lib/core.js';

fill(document.querySelector('[data-part="glossary"]'), { lang: 'en', terms: [
  { term: 'How do I send something back?', meaning: 'You have thirty days from the day on which it came. Put it in the box in which it came, or in another one. Write the number of the order on a paper and lay it on top. Take the box to a post office, and keep the paper that you get there until the money is back. That takes ten days, and in December it takes longer. When a part is broken, write to us first: then we send a new one, and you keep the old one.' },
  { term: 'Where is my order?', meaning: 'Look at the mail that we sent when the box went out. There is a number in it, and a link. When there is no mail, look in the folder for spam. When it is not there, the box is still with us: that is so for two days after the order, and over a weekend for four.' },
] });
mount(document);
</script>
```

### Beside it

[Picture dictionary](../parts/picture-dictionary.md), [Row](../parts/row.md), [Field](../parts/field.md), [Language](../parts/language.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | the field, its button, the order, the strip (one stop), then what is after it |
| `ArrowRight, ArrowLeft, ArrowDown, ArrowUp, Home, End` | in the strip from name to name, over those that are off |
| `Enter` | in the field: finds at once. In the strip: goes there, and the focus is on the name of the section |
| `Escape` | in the field: makes it empty, and goes no further. In an empty field it is for what is round the component |

| Gesture | What it does |
|---|---|
| tap | on a name in the strip: goes there. On the order: the same terms in the other one, and the term that one reads stays |

- How many are found, and that nothing is found, is said while the focus stays in the field
- A term, its reading and its meaning are a list of definitions, and each has its own language, so the voice changes with it
- The names of the sections are headings, and a jump puts the focus on one
- A section with nothing in it stays in the strip and says so
- Not tested: a person who uses it with a screen reader

## What it is made of

### Elements

- **glossary**: any element with `data-finder` and an `aria-label`; it is the component
- **box**: what holds head and list
- **head**: what stays when the list scrolls. In a page that scrolls it stays at `--finder-top`, for a bar of the site
- **find**: the field with its sign and its button
- **search**: an input: the search
- **empty**: the button in the field that makes it empty
- **left**: role=status: how many there are, how many a search found, or that it found nothing
- **order**: empty: groups or letters. Away when there are no groups
- **strip**: empty: the name of each section, to go there
- **list**: empty: the sections with their terms
- **data**: optional: script type=application/json with what `fill()` takes

#### Drawn in

book

#### Data

- **terms**: [{ id, term, reading, meaning, group, also: ["other word"], lang }]. term and meaning are needed; without id the term is it
- **groups**: [{ id, name }] in the order of the page; without them the letters are the sections
- **lang**: of the page: the order of the letters, the plural and the numbers
- **termLang, readingLang**: of all terms and all readings, for the voice of a screen reader: ja, ja-Latn
- **by, text**: the order (group, letter) and the search at the start; in a later call what the person chose counts
- **level**: of the heading of a section, 3
- **words**: search, left, found, none, hint, all, empty, order, group, letter, strip, to; left, found and all have the plural of the language. WORDS has the English ones

#### Layout

`finder.css` and `glossary.css`, the same in each theme. Narrow: the field, how many and the order, the strip, the list. From 440 px the meaning stands beside the term, from 680 px the head stands beside the list. In a place with a height the list scrolls, else the page

### States

- **where one reads**: `aria-current="true"` on a name in the strip
- **a section with nothing in it**: `aria-disabled="true"` on its name; it stays in its place
- **the order that is on**: `aria-checked="true"`
- **a word that fits**: mark
- **something is typed**: `data-typed` on the component
- **nothing found**: `data-none` on the component
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller letters, less room and lower targets, in each theme that the base draws

### Events

- **`partchange`**: before the change; `preventDefault()` keeps all as it is. { phase: "find", text, left, ids }, { phase: "go", to }, { phase: "by", by }

#### Calls

- **fill(part, data)**: the terms; the same call again, also in another language, keeps the search, the order, the place and the focus
- **show(part, id)**: brings a term into view, with the focus on it; a search that hides it ends. false: it is not there
- **choose(part, { text, by })**: a search and an order, with no event

```js
import { fill, show, choose } from './lib/instruments/glossary.js';
```

### Rules

#### The library never

- writes the address
- asks a server
- puts a term in another order than the group has it, or the letters of the language

#### The library writes

- `role="group"` on the component
- all that is in order, strip and list
- the words of left, and the names of search and empty
- `data-none`, `data-typed` and lang on the component

#### When your app draws the state (data-controlled)

no: the library draws the state

#### A theme draws

- the field, the words in it when it is empty, its button
- a name in the strip: free, where one reads, nothing in it: each another form
- the order
- the name of a section
- a term, its reading, its meaning, and what stands between two terms
- a mark that one sees with no colour
- the hint and its button
- a focus mark with 3:1
- `--finder-ground`, when its ground is one colour

### Status

- **State**: (Needs an update)
- **Since**: [`0e99c2b`](https://github.com/apcanario/toolkit/commit/0e99c2b), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

wado-ryu `site/index.html`, GlossaryView at 5b5b03a: the groups, the search in a term and its meaning, how many there are, the words when nothing is found. New here: the search in view, a jump that hides nothing, A to Z, the reading, marks, a word with a hyphen or with a space too few, the place that stays, keys

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
