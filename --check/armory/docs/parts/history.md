[Lists and data](../components.md#lists-and-data)

# History

(In progress)

What happened to one thing, in the order of time: who did what, and when.

It works, but not each theme draws it yet.

## The component

### The history of one invoice

**Good.** Each line says who did what, the one that went wrong says why, and the button brings the first days.

history.invoice.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/history.css">
<style>[data-el="event"] { padding-bottom: 12px; }</style>

<section data-part="history" data-el="history" aria-labelledby="past">
<h2 data-el="title" id="past">History of invoice 1042</h2>
<h3 data-el="day">Monday, 28 December</h3>
<ol data-el="events">
<li data-el="event"><time data-el="when" datetime="2026-12-28T09:12">09:12</time><div data-el="what"><p data-el="line"><b data-el="who">Mill Bakery</b> paid 240.00</p></div></li>
</ol>
<h3 data-el="day">Monday, 21 December</h3>
<ol data-el="events">
<li data-el="event" data-kind="fault"><time data-el="when" datetime="2026-12-21T08:30">08:30</time><div data-el="what"><p data-el="line">The reminder did not reach <b data-el="who">Mill Bakery</b></p><p data-el="note">The address of the office is wrong</p></div></li>
</ol>
<button type="button" data-part="button" data-el="more">Show earlier</button>
<p data-el="said"><span data-el="start" hidden>The earlier ones are on their way</span><span data-el="failed" hidden>The earlier ones did not come. Try it again.</span></p>
</section>
<template id="earlier"><h3 data-el="day">Friday, 4 December</h3>
<ol data-el="events">
<li data-el="event"><time data-el="when" datetime="2026-12-04T10:00">10:00</time><div data-el="what"><p data-el="line"><b data-el="who">The office</b> sent the invoice</p></div></li>
</ol></template>

<script type="module">
import './lib/button.js';
import './lib/history.js';
import { mount } from './lib/core.js';

mount(document);
// your server: here it takes a second
const load = () => new Promise(done => setTimeout(() => done(document.getElementById('earlier').content), 1000));
document.querySelector('[data-part="history"]').addEventListener('partchange', e => {
  const more = e.currentTarget.querySelector('[data-el="more"]');
  e.detail.until = load().then(days => { more.before(days); more.hidden = true; });
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use History from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py history button --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
- [`history.js`](../try/lib/history.js)
- [`said.js`](../try/lib/said.js)
- [`lib.css`](../try/lib/lib.css)
- [`history.css`](../try/lib/history.css)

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

- A person asks who changed a record, and when (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "History": who did what, when)
- The last step still goes on, or one went wrong (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "What happened, in order": icon or colour by event, the last one still pending)
- The first ones are enough, and a press brings the others (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "What happened, in order": load more)

### Not when

- The things go over many years, and the empty years matter
  
  **Then: [Thread](../parts/thread.md)**. There a year is a place on a line; here only the order counts.
- The steps are known before, and a person sees how far they are
  
  **Then: [Ladder](../parts/ladder.md)**. That shows what is still to come; a history has only what was.
- A person sorts the events, or looks for one kind of them
  
  **Then: [Work table](../parts/work-table.md)**. A column can be sorted and searched, a line of time cannot.
- Only the state of today matters
  
  **Then: [State](../parts/state.md)**. One word is read faster than the way to it.

**Other components send you here when**

- One wants to read who changed what last week (Rather than [Undo](undo.md): the steps here are gone when the page is closed)
- It is what happened, and nobody answers (Rather than [Comments](comments.md): a line for each thing that happened, with no field)
- All is in one month or one day, and the hour matters (Rather than [Thread](thread.md): one year is one disc: there is nothing to compare. A history has the time of each event)
- It is about one record: who changed it, and when (Rather than [Old notes](old-notes.md): that stands at the record, and all people see the same)
- One wants to read next week what was done (Rather than [Several notes](several-notes.md): a note that is closed is gone)

## How to use it

### Your app gives

- The events in the order of time, the newest first
- The times in the zone and the words of the person who reads
- The kind of one that went wrong or still goes on, and words that say it
- The next events when the button is pressed, and the promise of them
- The end of the button when there are no more

**The markup alone, with no script**

history.html:

```html
<section data-part="history" data-el="history" aria-labelledby="history-title">
<h3 data-el="title" id="history-title">History of invoice 1042</h3>
<h4 data-el="day">Today, 28 December</h4>
<ol data-el="events">
<li data-el="event" data-kind="work"><time data-el="when" datetime="2026-12-28T14:05">14:05</time><div data-el="what"><p data-el="line">The bank checks the payment</p></div></li>
<li data-el="event"><time data-el="when" datetime="2026-12-28T09:12">09:12</time><div data-el="what"><p data-el="line"><b data-el="who">Mill Bakery</b> paid 240.00</p><p data-el="note">By bank, with the number of the invoice</p></div></li>
</ol>
<h4 data-el="day">Monday, 21 December</h4>
<ol data-el="events">
<li data-el="event" data-kind="fault"><time data-el="when" datetime="2026-12-21T08:30">08:30</time><div data-el="what"><p data-el="line">The reminder did not reach <b data-el="who">Mill Bakery</b></p><p data-el="note">The address of the office is wrong</p></div></li>
<li data-el="event"><time data-el="when" datetime="2026-12-21T08:29">08:29</time><div data-el="what"><p data-el="line"><b data-el="who">The office</b> sent a reminder</p></div></li>
</ol>
<button type="button" data-part="button" data-el="more">Show earlier</button>
<p data-el="said"><span data-el="start" hidden>The earlier ones are on their way</span><span data-el="failed" hidden>The earlier ones did not come. Try it again.</span></p>
</section>
```

## Get the most out of it

### Words

- A sentence with who and what: "The office sent a reminder", and not "Reminder"
- What it was and what it is: "The day changed from 4 to 11 March"
- The time itself: "14:05", and not "2 hours ago", which is wrong an hour later. With no headings for the days: "21 December"
- A button that says what comes: "Show earlier"

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- The button stands under the events, so the newest first: with the oldest first the new ones of today would come under it
- A press with the mouse in Safari gives a button no focus, and then no event takes it
- All of it stays in the page: after some hundred events take a table with pages
- All events stand at one side of the line
- Printed with no grounds the signs are gone, and the words stay
- No person has tested it with a screen reader

### Words that say nothing

**Not so.** "Updated" three times: nobody knows what changed or who did it, and "2 hours ago" gets old while one reads.

history.bad-words.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/history.css">

<section data-part="history" data-el="history" aria-label="History">
<ol data-el="events">
<li data-el="event"><time data-el="when" datetime="2026-12-28T14:05">2 hours ago</time><div data-el="what"><p data-el="line">Updated</p></div></li>
<li data-el="event"><time data-el="when" datetime="2026-12-28T09:12">7 hours ago</time><div data-el="what"><p data-el="line">Updated</p></div></li>
<li data-el="event"><time data-el="when" datetime="2026-12-21T08:30">A week ago</time><div data-el="what"><p data-el="line">Updated</p></div></li>
</ol>
</section>

<script type="module">
import './lib/history.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Comments](../parts/comments.md), [Thread](../parts/thread.md), [Record facts](../parts/record-facts.md), [State](../parts/state.md), [Work table](../parts/work-table.md), [Grouped list](../parts/grouped-list.md), [Person](../parts/person.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | on more, native: the next events come, and the focus is on the first of them |

- A screen reader hears a list for each day, with how many events are in it
- The marks are drawn and are not heard: the words say what went wrong
- A person who goes by key stops at the button and at links in the words, and at nothing else
- After a press on the button the first event that came has the focus, and it is read

## What it is made of

### Elements

- **history**: any element, with a name (`aria-labelledby` or `aria-label`); it is the component
- **title**: optional: a native heading of the level that the place has
- **day**: optional: a native heading, one level below, over the events of that day
- **events**: a native ol, one for each day, or one for all. In the order of the app
- **event**: a li in it. `data-kind`: how a person should take it
- **when**: a native time with datetime: the hour under a day, or the day where there are no days
- **what**: what holds the words
- **line**: one sentence: who did what
- **who**: optional, in line: who did it
- **note**: optional: one or two sentences more, or what it was before and what it is now
- **more**: optional: a native button with `data-part="button"`, under all events, for the ones that are not in the page yet
- **said**: optional: what holds the two lines below: a screen reader hears when one of them comes
- **start**: optional: in said, words for a wait, with hidden: "The earlier ones are on their way"
- **failed**: optional: in said, words for a bad end and what one can do, with hidden

#### Takes

- **`data-kind`**: on event, optional: "work", it still goes on; "fault", it went wrong. Its words say it too

#### Layout

`history.css`: the time, a small column for the line and its marks, and the words. The times of one day are as wide as the widest

#### Order

- **when, what**: as one reads

#### The rule

the events that are there stay where they are: what comes stands under them. A person who went on to another place while they were on their way stays there. When nothing came and more is gone, the focus is on the last event

### States

- **rest**: as it is
- **focus**: `:focus-visible`, on more, and on an event that came
- **hover**: `:hover`, on more
- **pressed**: `:active`, on more
- **disabled**: `more:disabled`
- **still going on**: `event[data-kind="work"]`
- **went wrong**: `event[data-kind="fault"]`
- **busy**: `more[aria-busy="true"]`, and `[data-is="work"]` on the component: more are on their way
- **done**: `[data-is="done"]` on the component: they came
- **failed**: `[data-is="failed"]` on the component: they did not come, and more can be pressed again
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller

### Events

- **`partchange`**: {more: true}, when more is pressed; `preventDefault()` stops it. The app puts the next events in and sets `e.detail.until` to the promise of that. Until then more is busy. When it fails, or gives false, the words of failed show. With no more to come the app hides more before the promise ends

### Rules

#### The library never

- sorts the events, or writes a time or a word
- loads more by itself when a person scrolls
- makes a node, or takes an event away

#### The library writes

- role list on events
- `aria-busy` on more
- `data-is` on the component
- `tabindex="-1"` on the event that takes the focus
- role status on said, hidden on its two lines

#### When your app draws the state (data-controlled)

the library sends `partchange` and does nothing more: the app writes `aria-busy`, `data-is`, hidden and the roles, and moves the focus

#### A theme draws

- the time told from the words
- a mark for each event, and one with a form of its own for the two kinds, so that they are told with no colour
- the marks at 3:1 against the ground, the words at 4.5:1
- a line from mark to mark, or a space that says that they belong together
- a focus mark with 3:1 on more and on an event
- a hit area of 44 by 44 px or more for more

### Status

- **State**: (In progress)
- **Since**: [`ec672f65`](https://github.com/apcanario/toolkit/commit/ec672f65), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "What happened, in order" of docs/plans/ar-17/README.md, and "History" of docs/plans/ar-17/short-list.md. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
