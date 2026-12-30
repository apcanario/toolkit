[Reading and media](../components.md#reading-and-media)

# Reader

(Done)

A long text that a person reads one step at a time, or whole, with a bar that says where they are.

It works, each theme draws it, and no change is planned.

## The component

### Three short steps

**Good.** Next, the list, the whole text and the way back to the place after a reload.

reader.three-steps.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/reader.css">
<style>
[data-el="bar"] { background: Canvas; border-bottom: 1px solid; }
summary, [data-el="contents"] a, [data-el="step"] a { display: inline-block; padding: 12px 12px 12px 0; }
[data-el="link"][aria-current] { font-weight: 700; }
[data-el="track"] { height: 4px; } [data-el="progress"] { background: currentColor; }
</style>

<article id="text" data-part="reader" data-el="reader">
<div data-el="bar">
<details data-el="menu"><summary data-el="summary"><span data-el="unit">Step </span><b data-el="number">1</b><span data-el="count"> of 3 </span><span data-el="title">The land</span></summary>
<nav data-part="contents" data-el="contents" data-current="step" aria-label="Steps"><a data-el="link" href="#text-land">The land</a><a data-el="link" href="#text-river">The river</a><a data-el="link" href="#text-city">The city</a></nav>
<button type="button" data-part="button" data-el="whole" aria-pressed="false">Whole text</button>
</details>
<div data-el="track" aria-hidden="true"><i data-el="progress"></i></div>
</div>
<section data-el="step"><h3 data-el="head" id="text-land" tabindex="-1">The land</h3><p data-el="text">Two hills and a plain between them.</p><a data-el="link" href="#text-river">Next: the river</a></section>
<section data-el="step"><h3 data-el="head" id="text-river" tabindex="-1">The river</h3><p data-el="text">It floods in the third month of each year.</p><a data-el="link" href="#text-land">Back: the land</a><a data-el="link" href="#text-city">Next: the city</a></section>
<section data-el="step"><h3 data-el="head" id="text-city" tabindex="-1">The city</h3><p data-el="text">Its walls are older than its name.</p><a data-el="link" href="#text-river">Back: the river</a></section>
<footer data-el="end">Sources: none. This land is not real.</footer>
</article>

<script type="module">
import './lib/reader.js';
import { mount } from './lib/core.js';

const text = document.getElementById('text');
try { text.dataset.at = localStorage.getItem('text') ?? 1; } catch { /* a browser that keeps nothing: it begins at the first */ }
text.addEventListener('partchange', e => { if (e.target === text && e.detail.at) try { localStorage.setItem('text', e.detail.at); } catch { /* the same */ } });
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Reader from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py reader --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
- [`contents.js`](../try/lib/contents.js)
- [`reader.js`](../try/lib/reader.js)
- [`lib.css`](../try/lib/lib.css)
- [`reader.css`](../try/lib/reader.css)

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

- A text takes fifteen minutes or more, and a person comes back to it (Seen in [learning kit/shell.js](https://github.com/apcanario/learning/blob/9daef92/kit/shell.js): `initSteps()` and `setStep()`, one section of a unit at a time, and the place that is kept)
- A person wants to search or print all of it too (Seen in [learning kit/shell.js](https://github.com/apcanario/learning/blob/9daef92/kit/shell.js): `setWhole()`, the button "Whole unit")

### Not when

- The page is read in one go
  
  **Then: [Contents](../parts/contents.md)**. A list of the places is enough; steps would cut it for nothing.
- The sections have no order
  
  **Then: [Tabs](../parts/tabs.md)**. A reader says next and previous.
- A person fills in a form in steps
  
  **Then: [Form steps](../parts/form-steps.md)**. A form must hold a person back at a mistake.
- It turns through pictures or records
  
  **Then: [Pager](../parts/pager.md)**. A pager counts and draws nothing.

**Other components send you here when**

- A person only reads, step by step (Rather than [Form steps](form-steps.md): there is no answer that could be wrong)
- It remembers the place inside one page (Rather than [Continue](continue.md): the reader has the step; this has the page)
- Each step is a part of one long text (Rather than [Pager](pager.md): a pager counts; a reader has the list of the steps, the whole text and the place of a link)

## How to use it

### Your app gives

- The text cut into steps, with links to the next and the previous one
- The list of the steps (the component contents)
- Where the place is kept: listen to `partchange`, and write `data-at` before `mount()`
- For an address with a place in it: `reveal()` after the page is there
- The words round the number: "Section 3 of 9"
- `tabindex="-1"` on the headings of the steps, or the focus is lost with each step

**The markup alone, with no script**

reader.html:

```html
<article data-part="reader" data-el="reader" data-at="1">
<div data-el="bar">
<details data-el="menu"><summary data-el="summary"><span data-el="unit">Step </span><b data-el="number">1</b><span data-el="count"> of 3 </span><span data-el="title">The land</span></summary>
<nav data-part="contents" data-el="contents" data-current="step" aria-label="Steps"><a data-el="link" href="#r-land">The land</a><a data-el="link" href="#r-river">The river</a><a data-el="link" href="#r-city">The city</a></nav>
<button type="button" data-part="button" data-el="whole" aria-pressed="false">Whole text</button>
</details>
<div data-el="track" aria-hidden="true"><i data-el="progress"></i></div>
</div>
<section data-el="step"><h3 data-el="head" id="r-land" tabindex="-1">The land</h3><p data-el="text">Two hills and a plain between them.</p><a data-el="link" href="#r-river">Next: the river</a></section>
<section data-el="step"><h3 data-el="head" id="r-river" tabindex="-1">The river</h3><p data-el="text">It floods in the third month of each year.</p><a data-el="link" href="#r-land">Back: the land</a><a data-el="link" href="#r-city">Next: the city</a></section>
<section data-el="step"><h3 data-el="head" id="r-city" tabindex="-1">The city</h3><p data-el="text">Its walls are older than its name.</p><a data-el="link" href="#r-river">Back: the river</a></section>
<footer data-el="end">Sources: none. This land is not real.</footer>
</article>
```

## Get the most out of it

### Words

- A link to the next step has the words of its heading, not only "Next"
- The bar says the number and the title of the step

### Limits

- One app has it
- With no tabindex on the headings the focus is lost with the link that went away
- One reader on a page scrolls the page; two are not tested
- Before the script runs all steps are shown

### Steps with no list

**Not so.** A person sees that there is more and cannot see what: give the list of the steps.

reader.bad-blind.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/reader.css">

<article data-part="reader" data-el="reader">
<section data-el="step"><h2 id="b-one">One</h2><a data-el="link" href="#b-two">Next</a></section>
<section data-el="step"><h2 id="b-two">Two</h2><a data-el="link" href="#b-one">Back</a></section>
</article>

<script type="module">
import './lib/reader.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Contents](../parts/contents.md), [Pager](../parts/pager.md), [Tabs](../parts/tabs.md), [Continue](../parts/continue.md)

## Keys and access

| Key | What it does |
|---|---|
| `none of its own` | the links, the button and the details are native |

- The list says which step is shown
- After a link of a step the focus is on the heading of the new step, when the app wrote `tabindex="-1"` on it: a screen reader reads on there
- The text is all there for a search only when the whole is shown
- On paper all of it is there

## What it is made of

### Elements

- **reader**: any element round the text and its bar; it is the component
- **step**: a part of the text, 2 or more, in the order of the text. In no other component: a pager in the text has steps of its own
- **head**: optional: the heading of a step, to which a move scrolls. With `tabindex="-1"` it gets the focus when the link that was used goes away with its step
- **text**: optional: words of the step
- **link**: an a with `href="#<id in a step>"` that goes to this step: in the contents, or at the end of a step
- **bar**: optional: what stays at the head of the page
- **menu**: optional: a details with the contents in it. It closes after a choice and on a tap beside it
- **summary**: optional: its summary, which says where one is
- **unit, count**: optional: the words round the number, "Step" and "of 9"
- **number**: optional: holds the number of the step
- **title**: optional: holds the words of the link of the step
- **words**: optional: in a link of the contents, the words for the title
- **contents**: optional: the component contents, the list of the steps
- **track, progress**: optional: `--at` on progress is how far one is, 0 to 1
- **whole**: optional: a component button with `aria-pressed`, that shows all steps
- **end**: optional: what comes after the last step

#### With

- contents: a component in the reader, the list of the steps
- button: for the element whole

#### Order

- **link**: as one reads: back comes before next

#### Takes

- **`data-at`**: the step that is shown, from 1: write it before `mount()` to begin there. A server can write it too, and `data-count` and `data-on` with it
- **`data-whole`**: all steps are shown. After `mount()`: then call `sync(part)`
- **`data-top`**: optional: the first step begins at the top of the page, also when its heading is under the fold: for a text whose own title stands over the steps

#### Layout

`reader.css`, one for all themes: as soon as the reader has `data-count`, only the step with `data-on` is shown, and the end at the end. Before the script runs it has none, and all of the text is there; on paper all is there and the bar is not; the bar stays at the head of the page (another place: `top` of a class); progress is as wide as `--at`; what a link goes to stops under the bar: `--reader-bar`, 72 px without it

### States

- **one step**: `:not([data-whole])`: the step that has `data-on`
- **whole**: `[data-whole]`
- **at the end**: `[data-end]`: the last step, the whole, or a link that went to the element end
- **list open**: `menu[open]`
- **on**: `whole[aria-pressed="true"]`
- **hover**: `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {at, count, by} for a move, by "link" or "scroll"; {whole, at} for all steps. Before the change. The button and the contents in it send their own, so look at e.target

#### Calls

- **`reveal(element)`**: shows the step that an element is in, opens each details round it and scrolls to it: for an address with a place in it. It works outside a reader too

```js
import { reveal } from './lib/reader.js';
```

### Rules

#### The library never

- cuts the text: the app writes the steps, so all of it is there with no script
- stores the place
- changes the address or the way back

#### The library writes

- `data-at`
- `data-count`, how many steps there are
- `data-on` on the steps
- `data-end`
- `--at` on progress
- `aria-pressed` on whole
- the text of number and title
- `data-at` and `data-follow` on the contents

#### When your app draws the state (data-controlled)

the app writes `data-at`, `data-count`, `data-on` and `data-end`; the library sends `partchange`

#### A theme draws

- a bar that stays, with a ground that no text shines through
- the list of the steps, open and closed
- the progress in more than its colour: it gets longer
- next and back, so that next is the first one that one sees
- a focus mark with 3:1 against the ground, also on a heading
- a hit area of 44 by 44 px or more
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (Done)
- **Since**: [`12b62dc`](https://github.com/apcanario/toolkit/commit/12b62dc), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/learning at 9daef92: `kit/shell.js`:107 to :169 (initSteps, setStep, barState, setWhole, inView). Of the library: the focus goes to the heading of the new step

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
