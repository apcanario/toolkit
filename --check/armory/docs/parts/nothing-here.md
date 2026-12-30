[Feedback and status](../components.md#feedback-and-status)

# Nothing here

(In progress)

Words in the place where a thing would be: what is not here, why, and the one step that a person can do now.

It works, but not each theme draws it yet.

## The component

### The first invoice

**Good.** It says what is not here and what comes, and one button begins it.

nothing-here.first.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<section data-part="nothing-here" data-el="nothing-here" aria-labelledby="none">
<h2 data-el="title" id="none">No invoices yet</h2>
<p data-el="text">Each invoice that you write stands here.</p>
<button type="button" data-part="button" data-el="offer">Write the first one</button>
</section>
<ul id="invoices" aria-label="Invoices" tabindex="-1" hidden></ul>
<p role="status"></p>

<script type="module">
import './lib/button.js';
import { mount } from './lib/core.js';

mount(document);
const none = document.querySelector('[data-part="nothing-here"]'), list = document.getElementById('invoices');
none.querySelector('[data-el="offer"]').addEventListener('click', () => {
  list.append(Object.assign(document.createElement('li'), { textContent: 'Invoice 1001' }));
  list.hidden = false;
  none.hidden = true;
  list.focus();
  document.querySelector('[role="status"]').textContent = 'Invoice 1001 is there';
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Nothing here from armory to build: [what you want]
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

- A list is new and nothing was put into it yet (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Nothing here, and what to do": first use)
- A search or a filter leaves nothing (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Nothing here, and what to do": no result)
- All is done, or a person has no right to see it (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Nothing here, and what to do": all done, no right to see)

### Not when

- It is not known yet if there is something
  
  **Then: [Waiting](../parts/waiting.md)**. "nothing here" for a second and then a list is a wrong word.
- It could not be loaded
  
  **Then: [Alert](../parts/alert.md)**. There may be a lot, and a person would believe that it is lost.
- The whole page does not open: not found, or no right to see it
  
  **Then: [Error page](../parts/error-page.md)**. Here the page is there, and one place in it is empty.
- One field finds no answer
  
  **Then: [Combobox](../parts/combobox.md)**. Its list has a line for it.

**Other components send you here when**

- Nothing is there yet, and a person must begin (Rather than [Tour](tour.md): the empty place itself says what to do first)
- The page is there, and nothing is in it yet (Rather than [Error page](error-page.md): nothing went wrong)

## How to use it

### Your app gives

- A title of a few words, as a heading of the right level
- One step at the most, as a button or a link
- That it goes when the first thing comes
- For one that comes after a search: a line that a screen reader hears, in the page before

**The markup alone, with no script**

nothing-here.html:

```html
<section data-part="nothing-here" data-el="nothing-here">
<h3 data-el="title">No invoices yet</h3>
<p data-el="text">Each invoice that you write stands here.</p>
<button type="button" data-part="button" data-el="offer">Write the first one</button>
</section>
```

## Get the most out of it

### Words

- The title says what is not here: "No invoices yet", and not "No data"
- After a search it says for what: "No invoice for Mill"
- The button says the step: "Write the first one", "Show all years"
- No joke and no regret: a person wants to go on

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- No place for a picture
- In a very small place write the title alone
- No person has tested it with a screen reader

### No data

**Not so.** Nobody knows if it is broken, if it is still on its way, or what to do.

nothing-here.bad-no-data.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div data-part="nothing-here" data-el="nothing-here">
<h2 data-el="title">No data</h2>
<p data-el="text">There is nothing to display.</p>
<button type="button" data-part="button" data-el="offer">OK</button>
</div>

<script type="module">
import './lib/button.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Error page](../parts/error-page.md), [Grey forms](../parts/grey-forms.md), [Waiting](../parts/waiting.md), [Alert](../parts/alert.md), [Work table](../parts/work-table.md)

## Keys and access

- The title is a heading, so a person finds it
- It stands in the place of the empty thing, so nobody goes through an empty table
- It says nothing aloud by itself

## What it is made of

### Elements

- **nothing-here**: any element; it is the component. A native section with `aria-labelledby`, or a div
- **title**: a native heading of the level that the place has: what is not here
- **text**: optional: why, or what comes here
- **offer**: optional: one native button or link, for the step that a person can do now

#### Order

- **title, text, offer**: as one reads

#### Roles

none of its own. One that comes in answer to a person is heard from a line with `role="status"` that was in the page before: `waiting` has one, and work-table ties the two

### States

- **rest**: as it is
- **with no next step**: no offer in it: a person can do nothing here
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller

### Events

None.

### Rules

#### The library never

- has code for it: the contract is this file
- writes a word, or knows why there is nothing

#### A theme draws

- the words in the place of the thing, as wide as it
- text at 4.5:1
- a focus mark with 3:1, for the time that it takes the focus of a thing that went

### Status

- **State**: (In progress)
- **Since**: [`ea78adb2`](https://github.com/apcanario/toolkit/commit/ea78adb2), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Nothing here, and what to do" of docs/plans/ar-17/README.md. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
