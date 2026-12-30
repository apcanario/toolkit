[Feedback and status](../components.md#feedback-and-status)

# Count

(In progress)

A small number on a button, a link or a tab: how many are new there, or a point when the number does not matter.

It works, but not each theme draws it yet.

## The component

### Messages that one opens

**Good.** It goes away when they are seen, and the name of the button says the number.

count.messages.html:

```html
<link rel="stylesheet" href="./lib/lib.css"><link rel="stylesheet" href="./lib/count.css">
<style>button { min-height: 44px; } [data-part="count"] { min-width: 20px; height: 20px; background: #101014; color: #fff; }</style>
<button type="button" data-el="thing" id="messages">Messages <span data-part="count" data-el="count" data-count="3" data-one="1 new" data-text="{count} new"><span data-el="number" aria-hidden="true">3</span><span data-el="words">3 new</span></span></button>
<button type="button" id="more">One more comes</button>
<script type="module">
  import "./lib/count.js";
  import { mount } from "./lib/core.js";
  mount(document);
  const count = document.querySelector('[data-part="count"]');
  document.getElementById('messages').addEventListener('click', () => { count.dataset.count = 0; });
  document.getElementById('more').addEventListener('click', () => { count.dataset.count = +count.dataset.count + 1; });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Count from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py count --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`count.js`](../try/lib/count.js)
- [`plural.js`](../try/lib/plural.js)
- [`said.js`](../try/lib/said.js)
- [`lib.css`](../try/lib/lib.css)
- [`count.css`](../try/lib/count.css)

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

- Something came that a person has not seen, and it waits behind a link (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Count on a thing": puts a small count or dot on a thing to show that something is new)
- A person sees from outside how much is in there: 12 customers (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Count": "3 new")

### Not when

- The number is what one came for
  
  **Then: [Large number](../parts/large-number.md)**. It is large, has a name, and says which way it goes.
- It says how a thing stands: late, paid
  
  **Then: [State](../parts/state.md)**. A word says it, and a number does not.
- It says how many rows are ticked
  
  **Then: [Act on many](../parts/act-on-many.md)**. There it is heard at each change, and beside it stands what one can do.
- The page must tell a person something now
  
  **Then: [Toast](../parts/toast.md)**. Nobody hears a count, and few see one that changes.
- It says how far something is: 3 of 12
  
  **Then: [Progress](../parts/progress.md)**. It has an end.

## How to use it

### Your app gives

- The number, in `data-count`, each time it changes
- The words that are heard, in the forms of its language
- The moment when it is 0 again: when a person has seen what is new
- A line with `role="status"` when a change must be heard

**The markup alone, with no script**

count.html:

```html
<ul data-el="group" role="list" aria-label="Office">
<li data-el="entry"><button type="button" data-el="thing">Messages <span data-part="count" data-el="count" data-count="3" data-one="1 new" data-text="{count} new"><span data-el="number" aria-hidden="true">3</span><span data-el="words">3 new</span></span></button></li>
<li data-el="entry"><button type="button" data-el="thing">Orders <span data-part="count" data-el="count" data-count="128" data-one="1 new" data-text="{count} new"><span data-el="number" aria-hidden="true">99+</span><span data-el="words">128 new</span></span></button></li>
<li data-el="entry"><button type="button" data-el="thing">Customers <span data-part="count" data-el="count" data-count="12" data-one="1 in all" data-text="{count} in all" data-quiet><span data-el="number" aria-hidden="true">12</span><span data-el="words">12 in all</span></span></button></li>
<li data-el="entry"><button type="button" data-el="thing"><span data-el="mark"><svg data-own viewBox="0 0 20 20" aria-hidden="true"><path d="M4 14.500h12M5.500 14.500V9a4.500 4.500 0 0 1 9 0v5.500M8.500 17h3"/></svg><span data-el="name">Notices</span> <span data-part="count" data-el="count" data-count="7" data-one="1 new" data-text="{count} new"><span data-el="number" aria-hidden="true">7</span><span data-el="words">7 new</span></span></span></button></li>
<li data-el="entry"><button type="button" data-el="thing"><span data-el="mark"><svg data-own viewBox="0 0 20 20" aria-hidden="true"><path d="M4 14.500h12M5.500 14.500V9a4.500 4.500 0 0 1 9 0v5.500M8.500 17h3"/></svg><span data-el="name">Changes</span> <span data-part="count" data-el="count" data-count="1" data-one="something new" data-text="something new"><span data-el="words">something new</span></span></span></button></li>
</ul>
```

## Get the most out of it

### Words

- What the number is, in one or two words: "3 new", "12 in all"
- The words of a point say it with no number: "something new"
- Not the name of the thing again: "Messages 3 new", and not "Messages 3 new messages"

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- Whole numbers from 0 on: no sum and no part of one
- Before the script runs one sees what the app wrote in the markup
- In a thing with an `aria-label` nobody hears it
- No person has tested it with a screen reader

### A button with a label over it

**Not so.** `aria-label` takes the place of all that is in the button: "Messages" is heard, and the 3 is not.

count.bad-label.html:

```html
<link rel="stylesheet" href="./lib/lib.css"><link rel="stylesheet" href="./lib/count.css">
<style>button { min-height: 44px; } [data-part="count"] { min-width: 20px; height: 20px; background: #101014; color: #fff; }</style>
<button type="button" data-el="thing" aria-label="Messages">Messages <span data-part="count" data-el="count" data-count="3" data-one="1 new" data-text="{count} new"><span data-el="number" aria-hidden="true">3</span><span data-el="words">3 new</span></span></button>
<script type="module">
  import "./lib/count.js";
  import { mount } from "./lib/core.js";
  mount(document);
</script>
```

### Beside it

[State](../parts/state.md), [Tag](../parts/tag.md), [Large number](../parts/large-number.md), [Side nav](../parts/side-nav.md), [Tabs](../parts/tabs.md)

## Keys and access

- The thing is heard with its count: "Messages 3 new"
- One hears the whole number also where 99+ stands
- At 0 nothing is seen and nothing is heard
- A change is not heard by itself: the app says it where it matters

## What it is made of

### Elements

- **count**: a span in its thing; it is the component. The app writes the number in `data-count`. With no `number` in it, it is a point
- **number**: optional: a span with `aria-hidden="true"`: the short number that one sees, up to 99, then 99+. `data-most` on the component is another limit
- **words**: a span: what is heard, with the whole number. Its words are of the app, on the component: `data-one`, `data-few` and so on for the forms of the language, `data-text` for the rest, with {count}
- **thing**: what it is about: a button, a link, a tab, a heading. The count stands in it, after its words
- **mark**: optional: round a picture and its count: the count stands at the upper corner
- **name**: optional: in the mark: the name of a thing that shows a picture alone. It is heard and not seen
- **entry**: optional: what holds one thing in a group, as an li
- **group**: optional: what holds some things, as a ul, with a name (`aria-label`)

#### Layout

`count.css`

#### Roles

none of its own, and it takes no focus: it is a piece of the name of its thing, which is heard as "Messages 3 new". So the name of the thing is text in it and no `aria-label`, for that would hide the count. When a change must be heard, a line of the app with `role="status"` says it: "3 new messages"

### States

- **new**: so many that a person has not seen
- **quiet**: `[data-quiet]`: only how many there are, and nothing to do
- **cut**: more than 99, or than `data-most`: 99+
- **point**: with no number: something is new, and how much does not matter
- **none**: `data-count="0"`: it is hidden, and nothing is heard
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller

### Events

None.

### Rules

#### The library never

- counts: the app has the number
- says a change aloud
- takes a press or the focus
- makes a node, or picks a word

#### The library writes

- hidden on the component when the number is 0
- the text of number and words

#### When your app draws the state (data-controlled)

the app writes the number, the words and hidden

#### A theme draws

- a number at 4.5:1 on its ground, and a point at 3:1 against the ground of the page
- one that is new and one that is quiet, told with no colour
- digits of one width, and a place that is as high for one digit as for three
- the count at a corner next to the picture and not over what one must see of it
- a paint that is not that of a button: one presses the thing and not its count

### Status

- **State**: (In progress)
- **Since**: [`87e78f85`](https://github.com/apcanario/toolkit/commit/87e78f85), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Count on a thing" of docs/plans/ar-17/README.md: the cut at 99 is of Ant Design, the words for a point of Material 3. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
