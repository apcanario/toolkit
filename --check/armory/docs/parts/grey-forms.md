[Feedback and status](../components.md#feedback-and-status)

# Grey forms

(In progress)

The shape of what comes, in grey and in its own place, until the data is there. Then nothing on the page jumps.

It works, but not each theme draws it yet.

## The component

### Three orders

**Good.** A grey row has the class of a real one. The line about the mill stands in its place before and after.

grey-forms.orders.html:

```html
<link rel="stylesheet" href="./lib/lib.css"><link rel="stylesheet" href="./lib/grey-forms.css">
<style>
main { max-width: 340px; font: 16px/1.4 sans-serif; }
/* a row of the list and a grey one have the same class, so they have the same size */
.row { display: flex; align-items: center; gap: 12px; padding: 12px 0; } .row b, .row small { display: block; } .day { width: 44px; height: 44px; display: grid; place-items: center; background: #101014; color: #fff; } ul { margin: 0; padding: 0; list-style: none; }
/* a theme draws the grey. With no theme this line does */
span.day { background: #ccc; } [data-el="line"] { background: linear-gradient(#ccc, #ccc) 0 50% / 100% 0.6em no-repeat; } [data-el="line"] + [data-el="line"] { font-size: smaller; }
</style>
<main>
<h1 tabindex="-1">Orders</h1>
<div data-part="grey-forms" data-el="grey-forms" data-is="work">
<p data-el="said" role="status"><span data-el="start" hidden>The orders are on their way</span><span data-el="done" hidden>3 orders are there</span><span data-el="failed" hidden>The orders did not come. Load them again</span></p>
<div data-el="forms" aria-hidden="true">
<div data-el="shape" class="row"><span data-el="block" class="day"></span><span data-el="lines"><span data-el="line"></span><span data-el="line"></span></span></div>
<div data-el="shape" class="row"><span data-el="block" class="day"></span><span data-el="lines"><span data-el="line"></span><span data-el="line"></span></span></div>
<div data-el="shape" class="row"><span data-el="block" class="day"></span><span data-el="lines"><span data-el="line"></span><span data-el="line"></span></span></div>
</div>
<ul data-el="content" role="list" aria-label="Orders"></ul>
</div>
<button type="button" id="again" hidden>Load them again</button>
<p>The mill closes at 18:00.</p>
</main>

<script type="module">
import './lib/grey-forms.js';
import { mount } from './lib/core.js';

mount(document);
const part = document.querySelector('[data-part="grey-forms"]'), list = part.querySelector('[data-el="content"]'), again = document.getElementById('again');
// an app asks its server here. With ?fail in the address the first answer does not come
let fails = location.search === '?fail';
const ask = () => new Promise((done, no) => setTimeout(() => { if (fails) { fails = false; no(); } else done([['Mo', 'Mill bakery', '12 loaves'], ['Tu', 'North garage', '4 cakes'], ['We', 'Harbour school', '60 rolls']]); }, 2500));
async function load() {
  part.dataset.is = 'work';
  try {
    list.innerHTML = (await ask()).map(([day, who, what]) => `<li class="row"><i class="day">${day}</i><span><b>${who}</b><small>${what}</small></span></li>`).join('');
    part.dataset.is = 'done';
    // the button goes, so its focus goes to the title of what is there now
    if (document.activeElement === again) document.querySelector('h1').focus();
    again.hidden = true;
  } catch { part.dataset.is = 'failed'; again.hidden = false; }
}
again.addEventListener('click', load);
load();
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Grey forms from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py grey-forms --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`grey-forms.js`](../try/lib/grey-forms.js)
- [`said.js`](../try/lib/said.js)
- [`lib.css`](../try/lib/lib.css)
- [`grey-forms.css`](../try/lib/grey-forms.css)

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

- A page or a list opens for the first time, its data comes from a server, and one knows how a row of it looks (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Grey forms while data comes": grey shapes in the place of the content while the first data loads)
- Something stands under the list, and it would move down under the finger when the rows come (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Grey forms while data comes": same size as the real content, so the page does not jump)

### Not when

- Nobody knows what comes or how much
  
  **Then: [Waiting](../parts/waiting.md)**. A wrong shape is a wrong promise, and the page jumps all the same.
- The rows are there, and only new ones come in their place
  
  **Then: [Waiting](../parts/waiting.md)**. One goes on reading the old rows until the new ones are there.
- It is a table for work
  
  **Then: [Work table](../parts/work-table.md)**. It has its own words for a wait, and its head can be read meanwhile.
- It is known how much is done
  
  **Then: [Progress](../parts/progress.md)**. A bar says how long it still takes.
- A button does something
  
  **Then: [Button](../parts/button.md)**. It says itself that it is busy.

**Other components send you here when**

- A list or a page opens for the first time, and one knows how a row of it looks (Rather than [Waiting](waiting.md): the place is taken before the data comes, so nothing jumps)

## How to use it

### Your app gives

- A grey form for each thing that it awaits, with the class of the real thing. That is what gives both one size
- An empty place after them for what comes
- The data into that place first, and then the word that it is there
- The word that it failed, or the grey stands for ever
- One line for the ear in a page with some of them: the others have none

**The markup alone, with no script**

grey-forms.html:

```html
<div data-part="grey-forms" data-el="grey-forms" data-is="work">
<p data-el="said" role="status"><span data-el="start" hidden>The orders are on their way</span><span data-el="done" hidden>3 orders are there</span><span data-el="failed" hidden>The orders did not come. Load them again</span></p>
<div data-el="forms" aria-hidden="true">
<div data-el="shape"><span data-el="block"></span><span data-el="lines"><span data-el="line"></span><span data-el="line"></span></span></div>
<div data-el="shape"><span data-el="block"></span><span data-el="lines"><span data-el="line"></span><span data-el="line"></span></span></div>
<div data-el="shape"><span data-el="block"></span><span data-el="lines"><span data-el="line"></span><span data-el="line"></span></span></div>
</div>
<ul data-el="content" role="list" aria-label="Orders"></ul>
</div>
```

## Get the most out of it

### Words

- None in the grey: it is a picture
- For the ear at the end what is there: "3 orders are there"
- When it fails, what one can do: "The orders did not come. Load them again"

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- When more or fewer things come than there are grey forms, what is below them moves: ask for as many as there are forms
- A text that breaks into more lines than its grey form is higher than it
- The content is hidden until the app says that it is there, so a focus that the app sets in it before that is lost
- It never gives up by itself: the app ends each wait
- No person has tested it with a screen reader

### Grey lines of another size

**Not so.** The real rows are higher, so the line under them jumps away when they come.

grey-forms.bad-size.html:

```html
<link rel="stylesheet" href="./lib/lib.css"><link rel="stylesheet" href="./lib/grey-forms.css">
<style>
main { max-width: 340px; font: 16px/1.4 sans-serif; }
/* a row of the list and a grey one have the same class, so they have the same size */
.row { display: flex; align-items: center; gap: 12px; padding: 12px 0; } .row b, .row small { display: block; } .day { width: 44px; height: 44px; display: grid; place-items: center; background: #101014; color: #fff; } ul { margin: 0; padding: 0; list-style: none; }
/* a theme draws the grey. With no theme this line does */
span.day { background: #ccc; } [data-el="line"] { background: linear-gradient(#ccc, #ccc) 0 50% / 100% 0.6em no-repeat; } [data-el="line"] + [data-el="line"] { font-size: smaller; }
</style>
<main>
<h1>Orders</h1>
<div data-part="grey-forms" data-el="grey-forms" data-is="work">
<p data-el="said" role="status"><span data-el="start" hidden>The orders are on their way</span><span data-el="done" hidden>3 orders are there</span><span data-el="failed" hidden>The orders did not come. Load them again</span></p>
<div data-el="forms" aria-hidden="true">
<div data-el="shape"><span data-el="lines"><span data-el="line"></span></span></div>
</div>
<ul data-el="content" role="list" aria-label="Orders"></ul>
</div>
<p>The mill closes at 18:00.</p>
</main>

<script type="module">
import './lib/grey-forms.js';
import { mount } from './lib/core.js';

mount(document);
const part = document.querySelector('[data-part="grey-forms"]');
setTimeout(() => {
  part.querySelector('[data-el="content"]').innerHTML = ['Mill bakery', 'North garage', 'Harbour school'].map(who => `<li class="row"><i class="day">Mo</i><span><b>${who}</b><small>12 loaves</small></span></li>`).join('');
  part.dataset.is = 'done';
}, 2500);
</script>
```

### Beside it

[Waiting](../parts/waiting.md), [Progress](../parts/progress.md), [Nothing here](../parts/nothing-here.md), [Work table](../parts/work-table.md)

## Keys and access

- A screen reader hears nothing of the grey. After a second it hears that something is on its way, and at the end what is there
- The place of the data says that it is busy, so nobody hears half a list
- The grey comes only into an empty place: a person who reads or types there loses nothing
- With less motion all of it stands still

## What it is made of

### Elements

- **grey-forms**: a block round all of it; it is the component, with `data-is`
- **said**: optional, directly in it and first: what holds the three lines below. In a page with some of these components one alone has it, or one hears each of them
- **start**: words for the wait, with hidden in the markup: "The orders are on their way". They are heard and not seen
- **done**: words for a good end, with hidden in the markup: "3 orders are there". They are heard and not seen
- **failed**: words for a bad end and what one can do, with hidden in the markup. They are seen too
- **forms**: directly in it: a block with `aria-hidden="true"`: what is drawn in grey. Nothing in it can be pressed
- **shape**: in it, one for each thing that comes: give it the class of that thing, and it has its size
- **block**: optional, in a shape: an empty span in the place of a picture or a face
- **lines**: in a shape: a span round some lines
- **line**: an empty span, as high as one line of words in the same face. `--wide` says how long it is; the last of some is shorter
- **content**: directly in it, after the forms: where the app puts what came. Empty until then

#### Takes

- **`data-is`**: the app writes it: "work", then "done" or "failed". With none nothing has begun
- **`data-after`**: optional: ms until the grey is seen; its room is there from the start. 300; 0: at once. In a page that comes from its server with `data-is="work"` it is there at once, when this is not written

#### Layout

`grey-forms.css`

#### Order

- **block, lines**: as one reads

#### The rule

the grey stands only where nothing stood before: what a person reads is not taken away for it. It goes in the same moment in which the content comes, so put the content in first and write `data-is` after it. A wait of less than a second is not said at its start, and its end always is

### States

- **not begun**: with no `data-is`
- **just begun**: `[data-is="work"]``[data-early]`: the room alone
- **at work**: `[data-is="work"]`: the forms stand, and content is hidden
- **new data**: `[data-is="work"]` and content was not empty: it stays, and it is busy
- **done**: `[data-is="done"]`: content alone
- **failed**: `[data-is="failed"]`: the words for it
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller

### Events

None.

### Rules

#### The library never

- guesses how much comes: the app draws as many shapes as it awaits
- takes words away that stand there
- takes the focus
- makes a node
- ends a wait after a time: the app says that it failed

#### The library writes

- hidden on forms, content, start, done and failed
- `aria-busy` on content
- `data-early` on the component
- role status on said

#### When your app draws the state (data-controlled)

the app shows and hides the forms, the content and the lines, and writes `aria-busy`

#### A theme draws

- the grey apart from the ground, and weaker than words
- one sign that it is still at work, and that is a sign too when it stands still
- a bad end that is told with no colour
- text at 4.5:1
- no motion with prefers-reduced-motion

### Status

- **State**: (In progress)
- **Since**: [`814d5be0`](https://github.com/apcanario/toolkit/commit/814d5be0), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Grey forms while data comes" of docs/plans/ar-17/README.md: the same size is of Atlassian, `aria-busy` and one live region of Fluent 2, the first load alone of Carbon. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
