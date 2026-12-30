[Feedback and status](../components.md#feedback-and-status)

# Old notes

(In progress)

What the app has told, to read again: a box at a button, the newest on top, with those that are new marked.

It works, but not each theme draws it yet.

## The component

### What the shop has told

**Good.** What the note over the page said is kept, and goes when one takes it back. "Copied" is not kept.

old-notes.shop.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/count.css">
<link rel="stylesheet" href="./lib/old-notes.css">
<style>button, a { min-width: 44px; min-height: 44px; box-sizing: border-box; font: inherit; } a { display: inline-flex; align-items: center; } #kept { width: 320px; padding: 12px; } [data-el="note"] { padding: 8px 0; border-top: 1px solid; } [data-el="fresh"] { margin-inline-end: 8px; font-weight: 700; } #said:popover-open { position: fixed; inset: auto auto 16px 16px; margin: 0; padding: 12px; }</style>

<button type="button" data-toasts="told" data-text="Milk is off the list" id="milk">Take milk off</button>
<button type="button" data-toasts="told" data-text="Copied">Copy the list</button>
<div data-part="old-notes" data-el="old-notes" id="past" data-takes="told">
<button type="button" data-el="opener" popovertarget="kept">Notes <span data-part="count" data-el="count" data-count="1" data-one="1 new" data-text="{count} new"><span data-el="number" aria-hidden="true">1</span><span data-el="words">1 new</span></span></button>
<div data-el="box" id="kept" popover>
<h2 data-el="heading">Notes</h2>
<p data-el="none" hidden>No notes yet</p>
<ol data-el="list" role="list" tabindex="0">
<li data-el="note" data-value="1042" data-kind="fault" data-new><p data-el="text">The reminder for invoice 1042 did not go out</p><p data-el="about"><span data-el="fresh">New</span><time data-el="when" datetime="2026-12-28T14:05">28 Dec, 14:05</time></p><a data-el="go" href="#1042">Open the invoice</a></li>
</ol>
<template data-el="new"><li data-el="note"><p data-el="text"></p><p data-el="about"><span data-el="fresh">New</span><time data-el="when"></time></p></li></template>
</div>
</div>
<div data-part="toast" data-el="toast" id="told" role="status"><div data-el="note" id="said" popover="manual"><span data-el="text">Done</span> <button type="button" data-el="action">Undo</button> <button type="button" data-el="close" aria-label="Close">×</button></div></div>

<script type="module">
import './lib/count.js';
import './lib/old-notes.js';
import './lib/toast.js';
import { mount } from './lib/core.js';

mount(document);
const past = document.getElementById('past');
past.addEventListener('partchange', e => {
  if (e.detail.came && e.detail.text === 'Copied') e.preventDefault(); // nobody reads that again
  if (e.detail.seen?.length) console.log('seen, to keep:', e.detail.seen);
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Old notes from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Count and Toast come too: the examples have them. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py old-notes count toast --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`count.js`](../try/lib/count.js)
- [`hang.js`](../try/lib/hang.js)
- [`old-notes.js`](../try/lib/old-notes.js)
- [`plural.js`](../try/lib/plural.js)
- [`said.js`](../try/lib/said.js)
- [`toast.js`](../try/lib/toast.js)
- [`lib.css`](../try/lib/lib.css)
- [`count.css`](../try/lib/count.css)
- [`hang.css`](../try/lib/hang.css)
- [`old-notes.css`](../try/lib/old-notes.css)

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

- A note over the page goes away after some seconds, and a person looked at another place (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Old notes": read them again)
- Things happen while nobody is there, such as a backup in the night (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "List of past notes": a panel with the past messages of the system, to read or act on later)

### Not when

- It is about one record: who changed it, and when
  
  **Then: [History](../parts/history.md)**. That stands at the record, and all people see the same.
- It was done just now, and can be taken back
  
  **Then: [Several notes](../parts/several-notes.md)**. Each note there has its Undo; here it can be read, and no more.
- A person must do something before the work goes on
  
  **Then: [Alert](../parts/alert.md)**. Behind a button nobody sees it.
- People write to each other
  
  **Then: Nothing here**. A letter wants an answer and stays unread until one says so.

**Other components send you here when**

- A person looked away, and wants to read it again (Rather than [Several notes](several-notes.md): it keeps what the notes said, in a box at a button)

## How to use it

### Your app gives

- The notes of before, when the page loads: the library stores none
- The ones that were seen, kept from `partchange`, so that they are not new the next day
- `data-takes` with the id of the notes over the page, or `add()` for what came in the night
- A no for what nobody wants to read again, such as "Copied"
- `drop()` when what a note says is not true any more

**The markup alone, with no script**

old-notes.html:

```html
<div data-part="old-notes" data-el="old-notes">
<button type="button" data-part="button" data-el="opener" popovertarget="notes-kept">Notes <span data-part="count" data-el="count" data-count="2" data-one="1 new" data-text="{count} new"><span data-el="number" aria-hidden="true">2</span><span data-el="words">2 new</span></span></button>
<div data-el="box" id="notes-kept" popover>
<h3 data-el="heading">Notes</h3>
<p data-el="none" hidden>No notes yet. What the app tells you stands here.</p>
<ol data-el="list" role="list" tabindex="0">
<li data-el="note" data-kind="fault" data-value="1042" data-new><p data-el="text">The reminder for invoice 1042 did not go out</p><p data-el="about"><span data-el="fresh">New</span><time data-el="when" datetime="2026-12-28T14:05">28 Dec, 14:05</time></p><a data-el="go" href="#1042">Open the invoice</a></li>
<li data-el="note" data-kind="success" data-value="backup" data-new><p data-el="text">All customers are saved in a file</p><p data-el="about"><span data-el="fresh">New</span><time data-el="when" datetime="2026-12-28T09:12">28 Dec, 09:12</time></p></li>
<li data-el="note" data-value="milk"><p data-el="text">Milk is off the list</p><p data-el="about"><span data-el="fresh" hidden>New</span><time data-el="when" datetime="2026-12-23T17:40">23 Dec, 17:40</time></p></li>
<li data-el="note" data-kind="warning" data-value="space"><p data-el="text">Nearly full: 9 of 10 GB are used</p><p data-el="about"><span data-el="fresh" hidden>New</span><time data-el="when" datetime="2026-12-21T08:30">21 Dec, 08:30</time></p></li>
</ol>
<a data-el="settings" href="#settings">Choose what you hear of</a>
<template data-el="new"><li data-el="note"><p data-el="text"></p><p data-el="about"><span data-el="fresh">New</span><time data-el="when"></time></p></li></template>
</div>
</div>
```

## Get the most out of it

### Words

- What it is about stands in the sentence: "The reminder for invoice 1042 did not go out", and not "Sending failed"
- The day and the hour: "28 Dec, 14:05", and not "2 hours ago", which is wrong an hour later
- The link says what it opens: "Open the invoice"

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- With a new load of the page all is gone that the app does not write again
- In view is not read: a person who opens the box and looks away has seen the first ones
- When the app keeps a note over the page after an Undo and takes it away later with `away()`, nothing is heard of it: call `drop()`
- One list: no groups, and no search in it
- With no script the box opens still, and all marks stay as they are in the markup
- No person has tested it with a screen reader

### Notes with no name in them

**Not so.** "Done" and "Failed": a day later nobody knows what.

old-notes.bad-words.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/count.css">
<link rel="stylesheet" href="./lib/old-notes.css">
<style>button { min-width: 44px; min-height: 44px; font: inherit; } #kept { width: 280px; padding: 12px; } [data-el="fresh"] { margin-inline-end: 8px; font-weight: 700; }</style>

<div data-part="old-notes" data-el="old-notes">
<button type="button" data-el="opener" popovertarget="kept">Notes <span data-part="count" data-el="count" data-count="2" data-text="{count} new"><span data-el="number" aria-hidden="true">2</span><span data-el="words">2 new</span></span></button>
<div data-el="box" id="kept" popover>
<h2 data-el="heading">Notes</h2>
<p data-el="none" hidden>No notes yet</p>
<ol data-el="list" role="list" tabindex="0">
<li data-el="note" data-new><p data-el="text">Failed</p><p data-el="about"><span data-el="fresh">New</span><time data-el="when" datetime="2026-12-28T14:05">2 hours ago</time></p></li>
<li data-el="note" data-new><p data-el="text">Done</p><p data-el="about"><span data-el="fresh">New</span><time data-el="when" datetime="2026-12-28T14:05">2 hours ago</time></p></li>
</ol>
<template data-el="new"><li data-el="note"><p data-el="text"></p><p data-el="about"><span data-el="fresh">New</span><time data-el="when"></time></p></li></template>
</div>
</div>

<script type="module">
import './lib/count.js';
import './lib/old-notes.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Several notes](../parts/several-notes.md), [Toast](../parts/toast.md), [History](../parts/history.md), [Count](../parts/count.md), [App message](../parts/app-message.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | native, on the button: opens and closes the box. The focus stays at the button |
| `Tab` | native: from the button to the list, through its links, and on. When the focus leaves the box, it closes |
| `ArrowDown, ArrowUp` | native, in the list: it scrolls |
| `Escape` | closes the box, and nothing that is under it; the focus goes back to the button |

- The button is heard with the number: "Notes 2 new"
- Each new note has the word "New" in it, and not a colour alone
- The list scrolls by key, and the links in it are stops
- Nothing is said aloud when a note comes in: the note over the page said it
- When the box closes the focus is back at the button

## What it is made of

### Elements

- **old-notes**: any element that can hold a div; it is the component
- **opener**: a native button with `data-part="button"`, its words, and a count in it
- **count**: optional: a count (`parts/count.json`) in the button. The library writes its `data-count`: how many are new
- **box**: a native popover right after the button: the attribute popover, with no value
- **heading**: a native heading in the box: it names the box and the list
- **none**: words for a list with nothing in it
- **list**: a native ol with `role="list"` and `tabindex="0"`, the newest on top. It scrolls by key too
- **note**: an li. `data-new`: nobody has seen it. `data-value`: what the app knows it by. `data-kind`: how a person should take it
- **text**: what it said, whole: a sentence that is right a week later too
- **about**: round the word for a new one and the time
- **fresh**: a span with the word "New". The library shows it on a note with `data-new`
- **when**: a native time with datetime, and the day with the hour in words
- **go**: optional, in a note: a native link to the thing
- **settings**: optional: a native link, last in the box: where a person says what they want to hear of
- **new**: a template with one empty note, for `add()` and `data-takes`. More can stand in it, and is the app's

#### Takes

- **`data-takes`**: optional: the ids of a toast or several-notes, with a space between: what they say is kept here. Taken back there, it goes from here
- **`data-most`**: optional: how many stay, 50 with none. The oldest go
- **`data-kind`**: on a note, optional: "info", "work", "success", "warning", "fault". Its words say it too
- **`data-side`**: optional, on the box: "over" or "beside"
- **`data-from`**: optional, on the box: "end". It ends where the button ends, as at the end of a bar

#### Layout

`old-notes.css`: the heading and the link stay, and the list scrolls between them. `hang.css`: the box is fixed, as wide and as high as its room at the most

#### The rule

a note is new until its middle was in view and the box closed. So the marks stand while a person reads, and one that is further down stays new. A link in a note closes the box and leads there. The list says nothing aloud: the note over the page did it. After `data-new` was changed in code: `sync(el)`

### States

- **rest**: as it is
- **hover**: opener, go and settings `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **closed**: `box:not(:popover-open)`
- **open**: `box:popover-open`; at the button `aria-expanded="true"`
- **opening**: @starting-style
- **closing**: transition-behavior: allow-discrete
- **new**: `note[data-new]`
- **seen**: a note with no `data-new`
- **nothing yet**: none is there, and the list has hidden
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: at the box: {open: true}, and {open: false, seen} before it closes: the values of the new ones that were in view, and nothing for one with no value. Keep them, or they are new again the next day. `preventDefault()` stops the opening; a close cannot be stopped. At the component: {came: true, text, value}, before a note of `data-takes` is kept. `e.detail.value` can get a value there, for a toast gives none. `preventDefault()` leaves it out

#### Calls

- **add(el, text, {value, kind, when})**: one more, new, on top. when is a Date, now with none. Gives back its li, for a link of the app in it; null with `data-controlled`
- **drop(el, value)**: takes the notes with this value out: what they say is not true any more

```js
import { add, drop } from './lib/old-notes.js';
```

### Rules

#### The library never

- stores the notes: after a new load of the page the app writes them again
- opens the box by itself, or says a note aloud
- sorts the notes, or puts two that say the same into one

#### The library writes

- `aria-expanded`, `aria-haspopup` and popovertarget on the button
- role dialog and the name on the box, an id on the box and the heading
- role list, a name and tabindex on the list
- hidden on none, list and fresh; `data-count` on the count; `data-new` goes when it was seen
- a copy of the template for a note that comes, with its words, its value, its kind and its time in the language of the page
- left, top, `--hang-wide`, `--hang-high`, `--hang-at` and `data-hangs` on the box

#### When your app draws the state (data-controlled)

`data-controlled` on the component and on the box: the app draws the notes and writes all of these. The library finds the place of the box, hears Escape, gives the focus back, and sends `partchange`

#### A theme draws

- the box: a ground, an edge that tells it from the page; no place, no greatest height and no overflow
- a new note told from one that was seen with no colour
- a sign for each kind, with a form of its own and 3:1
- the end of one note and the begin of the next
- a hit area of 44 by 44 px or more, 24 or more when dense
- a focus mark with 3:1 against the ground
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`0c2eb12b`](https://github.com/apcanario/toolkit/commit/0c2eb12b), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

The line "List of past notes" of docs/plans/ar-17/README.md: in the order of time, and beside the notes that come over the page, is of Carbon. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
