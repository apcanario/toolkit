[Feedback and status](../components.md#feedback-and-status)

# Error page

(In progress)

What stands in the place of a page that cannot be shown: what happened, and the way on.

It works, but not each theme draws it yet.

## The component

### The orders do not open

**Good.** The title says it, one hears that nothing is lost, and the button tries again on the spot. The first try is in vain and says so, the second one brings the page, with the focus on its title.

error-page.orders.html:

```html
<link rel="stylesheet" href="./lib/lib.css"><link rel="stylesheet" href="./lib/error-page.css">
<style>main { max-width: 560px; font: 16px/1.4 sans-serif; } [data-part="error-page"] { gap: 12px; } [data-el="ways"] { gap: 12px; align-items: center; } [data-el="ways"] > * { min-height: 44px; padding: 0 12px; } [data-el="ways"] a { line-height: 44px; }</style>
<main id="page">
<section data-part="error-page" data-el="error-page" data-kind="fault">
<span data-el="sign" aria-hidden="true"></span>
<h1 data-el="title" tabindex="-1">The orders do not open</h1>
<div data-el="said" role="status"><p data-el="text">The fault is ours. What you wrote is saved.</p><p data-el="again" hidden>It still does not open. We know about it. Try again in some minutes.</p></div>
<div data-el="ways"><button type="button" data-part="button" data-kind="main" data-el="action">Try again</button><a data-part="button" data-el="offer" href="#start">Go to the start</a></div>
<p data-el="trace">When you write to us, send this number: <span data-el="number">7F3-19</span></p>
</section>
</main>
<script type="module">
import './lib/button.js';
import './lib/error-page.js';
import { mount } from './lib/core.js';

const page = document.getElementById('page'), name = page.querySelector('[data-el="title"]').textContent;
document.title = `${name} - Bakery`;
let tries = 0;
// your own code: it gets the page, and gives false when that did not work. Here the first try is in vain
const load = () => new Promise(done => setTimeout(() => done(++tries > 1), 600));
page.addEventListener('partchange', e => {
  if (!e.detail.action) return;
  e.detail.until = load().then(good => {
    if (!good) return false;
    page.innerHTML = '<h1 tabindex="-1">Orders</h1><p>40 loaves for Mill Bakery</p>';
    document.title = 'Orders - Bakery';
    page.querySelector('h1').focus();
  });
});
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Error page from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py error-page button --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
- [`error-page.js`](../try/lib/error-page.js)
- [`message.js`](../try/lib/message.js)
- [`said.js`](../try/lib/said.js)
- [`lib.css`](../try/lib/lib.css)
- [`error-page.css`](../try/lib/error-page.css)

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

- Somebody comes to an address where nothing is: an old link, a deleted order, a letter that is wrong (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Not found, no right to see": not found (404))
- The page is there, and this person has no right to see it (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Not found, no right to see": no right to see (403))
- The whole page did not come, for the fault is on your side (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Not found, no right to see": server error (500))

### Not when

- One thing in the page did not work, and the rest is there
  
  **Then: [Message to close](../parts/message-to-close.md)**. A person keeps the page, and reads the words beside the thing.
- There is no network
  
  **Then: [App message](../parts/app-message.md)**. It is so for each page, and the one that is open can still be read.
- The page is there, and nothing is in it yet
  
  **Then: [Nothing here](../parts/nothing-here.md)**. Nothing went wrong.
- A field is filled in wrong
  
  **Then: [Form](../parts/form.md)**. It leads to the field, and what was written stays.
- Something went well
  
  **Then: [Toast](../parts/toast.md)**. A whole page for "saved" takes a person away from their work.

**Other components send you here when**

- The whole page does not open: not found, or no right to see it (Rather than [Nothing here](nothing-here.md): here the page is there, and one place in it is empty)

## How to use it

### Your app gives

- The right number from the server: 404, 403 or 500, so that a search engine and the browser know it too
- The title of the document, the same as the heading, with the name of the app after it
- The focus on the title, in an app that changes its pages itself: `title.focus()`
- The way on: the list that the thing was in, the one who can give the right, a second try
- The menu of the app round it: with it a person goes on by themselves
- A number of the fault that you find in your own notes
- That what somebody wrote is kept, and the words that say it

**The markup alone, with no script**

error-page.html:

```html
<section data-part="error-page" data-el="error-page" data-kind="fault">
<span data-el="sign" aria-hidden="true"></span>
<h2 data-el="title" tabindex="-1">The orders do not open</h2>
<div data-el="said" role="status"><p data-el="text">The fault is ours. What you wrote is saved.</p><p data-el="again" hidden>It still does not open. We know about it. Try again in some minutes.</p></div>
<div data-el="ways"><button type="button" data-part="button" data-kind="main" data-el="action">Try again</button><a data-part="button" data-el="offer" href="#start">Go to the start</a></div>
<p data-el="trace">When you write to us, send this number: <span data-el="number">7F3-19</span></p>
</section>
```

## Get the most out of it

### Words

- The title says what does not open, with its name: "We cannot find this order", and not "404"
- No right to see: who can open it, and as whom one is signed in. If nobody may know that it is there, use the words for not found
- A fault: say that it is yours, and what is safe: "What you wrote is saved"
- A button says what comes: "See all orders", and not "Back"
- No joke: somebody came for something and does not have it

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- When nothing of your app loads, no script runs either: let the server send a plain page with the same words
- Keep the same element while it tries: one that is drawn anew does not know that the try was in vain
- It does not try again by itself, and does not say when it works again
- No person has tested it with a screen reader

### Error 404

**Not so.** The number says nothing to a person, it sounds as if it was their fault, and there is no way on.

error-page.bad-number.html:

```html
<link rel="stylesheet" href="./lib/lib.css"><link rel="stylesheet" href="./lib/error-page.css">
<style>main { max-width: 560px; font: 16px/1.4 sans-serif; } [data-part="error-page"] { gap: 12px; }</style>
<main>
<section data-part="error-page" data-el="error-page" data-kind="missing">
<h1 data-el="title" tabindex="-1">Error 404</h1>
<div data-el="said" role="status"><p data-el="text">Bad request. The address that you entered is not valid.</p></div>
<div data-el="ways"></div>
</section>
</main>
<script type="module">
import './lib/error-page.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Nothing here](../parts/nothing-here.md), [Message to close](../parts/message-to-close.md), [App message](../parts/app-message.md), [Page head](../parts/page-head.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: to the ways on. The title is no stop |
| `Enter, Space` | native. On the button: tries again, one time, also when the key is held |

- The title is the heading of the page, and the app can bring the focus there
- After a try in vain the new words are heard, and the focus stays on the button
- The sign is hidden from a screen reader: the title says the same
- With no colour each of the three has a form of its own

## What it is made of

### Elements

- **error-page**: a section, or a div in main; it is the component, with `data-kind`
- **sign**: optional: an empty span with `aria-hidden="true"`. A theme draws in it
- **title**: a native heading, h1 when it stands in the place of the page: what happened, in the words of the person
- **said**: a div round text and again: a screen reader hears when the words in it change
- **text**: why, or what is still safe
- **again**: optional, hidden, in said: other words, that stand in the place of text after a try that did not work
- **ways**: a div with one or two ways on, the best one first
- **action**: optional, in ways: one native button that tries again, with `data-kind="main"`
- **offer**: optional, in ways: a native a that leads on, with `data-part="button"`, so that a theme draws both ways as buttons
- **trace**: optional: a line for the one who helps, with number in it
- **number**: optional, in trace: the number of the fault. One press marks all of it

#### Takes

- **`data-kind`**: on the component: "missing", nothing is at this address; "closed", it is there and this person has no right to it; "fault", it did not work

#### Layout

`error-page.css`: one under the other, and the ways beside each other where there is room

#### Order

- **title, said, ways, trace**: as one reads

#### The rule

it does not take the focus. An app that changes its pages itself writes the title of the document and calls `title.focus()`, as with each other page

### States

- **not found**: `[data-kind="missing"]`
- **no right**: `[data-kind="closed"]`
- **fault**: `[data-kind="fault"]`
- **hover**: `action:hover`, `offer:hover`
- **focus**: `:focus-visible`, the title too
- **pressed**: `:active`
- **busy**: `action[aria-busy="true"]`: it tries again
- **tried in vain**: `again:not([hidden])`, and `text[hidden]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {action: true, message: the component itself} when the button is pressed, before anything changes. `preventDefault()` leaves it to the app. With `e.detail.until`, a promise, the button is busy; when it fails or gives false, the words of again stand there. When it is good the app shows the page

### Rules

#### The library never

- writes a word, or the title of the document
- tries again by itself
- sends a person to another page
- makes a node

#### The library writes

- tabindex -1 on the title, so that the app can bring the focus there
- role status on said
- `aria-busy` on the button while the app tries
- hidden on text and on again

#### When your app draws the state (data-controlled)

the app writes all of these. The library sends `partchange`, and one held key is one press

#### A theme draws

- a sign for each kind with a form of its own, so that one knows it with no colour, at 3:1
- the title, larger than each other word
- the first way as the loud one
- a hit area of 44 by 44 px or more for each way, 24 or more when dense
- a focus mark with 3:1 against the ground, on the title too
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`2571ef23`](https://github.com/apcanario/toolkit/commit/2571ef23), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.5.0 (2026-12-28)

**Where it comes from**

The line "Not found, no right to see" of docs/plans/ar-17/README.md: the pages "Page not found" and "There is a problem with the service" of GOV.UK, and Result of Ant Design. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
