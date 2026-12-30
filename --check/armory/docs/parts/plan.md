[Lists and data](../components.md#lists-and-data)

# Plan

(In progress)

Pieces of work as bars on a line of time: a person sees what comes when, and moves a bar to other days.

It works, but not each theme draws it yet.

## The component

### The work of a pottery

**Good.** The kiln is late and says so in a word, today has its line, and the line under the plan says what the app has heard.

plan.pottery.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/plan.css">
<style>body { margin: 16px; font: 16px/1.4 system-ui, sans-serif; } h3 { font-size: 21px; } [data-el="stage"] { margin-top: 16px; } button { min-width: 44px; min-height: 44px; font: inherit; cursor: pointer; } [data-el="scale"] { color: #595959; font-size: 14px; } [data-el="plot"] { padding-block: 28px 24px; --day: #ccc; --now: #c4321f; } [data-el="tick"] { padding-inline: 5px; } [data-el="tick"]::before { height: 28px; border-inline-start: 1px solid #ccc; } [data-el="today"] { padding-inline: 7px; color: #161616; } [data-el="today"]::before { height: 24px; border-inline-start: 2px solid #c4321f; } [data-el="bar"] { min-height: 60px; border: 0; border-top: 1px solid #ccc; background: none; color: inherit; } [data-el="label"] { justify-self: start; padding: 5px 8px 3px; } [data-el="bar"] [data-el="word"] { font-size: 14px; } [data-el="way"] { min-height: 28px; } [data-el="way"]::after { background: var(--lines); } [data-el="way"]::before { height: 16px; border: 1px solid; background: #fff; } [data-is="done"] [data-el="way"]::before { background: currentColor; } [data-is="late"] [data-el="way"]::before { border: 2px solid #c4321f; background: repeating-linear-gradient(135deg, #c4321f 0 2px, #fff 2px 6px); } [data-point] [data-el="way"]::before { width: 14px; height: 14px; margin-inline-start: -7px; rotate: 45deg; } [data-shown] { background: #eee; } [data-held] { background: #161616; color: #fff; } [data-held] [data-el="way"]::after { background: none; } [data-held] [data-el="way"]::before { background: #fff; } @container (min-width: 560px) { [data-el="bar"] { min-height: 48px; } [data-el="way"]::before { top: 16px; } } [data-el="now"] > * { display: inline-block; margin-inline-end: 8px; } [data-el="desk"] { gap: 4px 16px; padding-block: 6px; min-height: 44px; border-top: 1px solid; background: #fff; } [data-el="tools"] { gap: 4px 16px; } [data-el="ends"] { gap: 8px; } [data-el="earlier"]::before { content: "\2190"; } [data-el="later"]::before { content: "\2192"; } [data-el="shorter"]::before { content: "\2212"; } [data-el="longer"]::before { content: "+"; } [aria-disabled="true"] { opacity: .4; } summary { padding: 12px 0; cursor: pointer; } li { padding: 8px 0; border-bottom: 1px solid #ccc; } b { font-weight: 500; } :focus-visible { outline: 2px solid; outline-offset: -4px; }</style>

<main>
<figure data-part="plan" data-el="plan" aria-labelledby="week-name" data-today="2026-01-08">
<figcaption data-el="head"><h3 data-el="heading" id="week-name">Pottery, work in January</h3><p data-el="text">The kiln is late, so the bowls wait.</p></figcaption>
<div data-el="stage" hidden><div data-el="plot" role="group" aria-label="The work, each with its days" data-now="Today"></div>
<div data-el="desk"><p data-el="now"><b data-el="what"></b> <span data-el="when"></span> <span data-el="long" data-one="{count} day" data-text="{count} days"></span> <span data-el="more"></span></p>
<div data-el="tools" role="group" aria-label="Move it" hidden><span data-el="pair"><span data-el="word">Move</span><button type="button" data-el="earlier" aria-label="A day earlier"></button><button type="button" data-el="later" aria-label="A day later"></button></span><span data-el="pair"><span data-el="word">Length</span><button type="button" data-el="shorter" aria-label="A day shorter"></button><button type="button" data-el="longer" aria-label="A day longer"></button></span><span data-el="ends"><button type="button" data-part="button" data-kind="main" data-el="put">Done</button><button type="button" data-part="button" data-kind="quiet" data-el="back">Cancel</button></span></div></div></div>
<p data-el="none" hidden>No work yet. The first piece brings the plan.</p>
<p data-el="told" data-taken="{name} is in your hand. {when}, {long}" data-text="{when}, {long}" data-put="{name} is {when} now, {long}. It was {was}" data-back="{name} stays {when}" data-no="{name} cannot be moved"></p>
<details data-el="facts" open><summary data-el="summary">The plan as a list</summary>
<ul data-el="list" role="list">
<li data-el="item" data-value="clay" data-from="2026-01-05" data-to="2026-01-06" data-is="done"><b data-el="name">Order the clay</b> <span data-el="days">January 5 – 6</span> <span data-el="who">Potter</span> <span data-el="state">Done</span></li>
<li data-el="item" data-value="kiln" data-from="2026-01-05" data-to="2026-01-07" data-is="late"><b data-el="name">Repair the kiln</b> <span data-el="days">January 5 – 7</span> <span data-el="who">Kiln team</span> <span data-el="state">Late</span></li>
<li data-el="item" data-value="bowls" data-from="2026-01-08" data-to="2026-01-13"><b data-el="name">Make 40 bowls</b> <span data-el="days">January 8 – 13</span> <span data-el="who">Potter</span></li>
<li data-el="item" data-value="fire" data-from="2026-01-14" data-to="2026-01-15"><b data-el="name">Fire the bowls</b> <span data-el="days">January 14 – 15</span> <span data-el="who">Kiln team</span></li>
<li data-el="item" data-value="market" data-from="2026-01-17" data-fixed><b data-el="name">Market day</b> <span data-el="days">January 17</span> <span data-el="state">Fixed</span></li>
</ul></details>
</figure>
<p id="heard" aria-hidden="true">Nothing moved yet</p>
</main>

<script type="module">
  import './lib/plan.js';
  import { mount } from './lib/core.js';

  // here you would write it to your server, and give the promise to e.detail.until: when it fails the bar goes back
  document.addEventListener('partchange', e => { document.getElementById('heard').textContent = `The app has heard: ${e.detail.value}, from ${e.detail.from} to ${e.detail.to}`; });
  mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Plan from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py plan --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`plan.js`](../try/lib/plan.js)
- [`plural.js`](../try/lib/plural.js)
- [`said.js`](../try/lib/said.js)
- [`scale.js`](../try/lib/scale.js)
- [`strokes.js`](../try/lib/strokes.js)
- [`lib.css`](../try/lib/lib.css)
- [`plan.css`](../try/lib/plan.css)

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

- A person asks what is done when, what lies side by side and what comes after what (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Plan with bars over time": shows tasks as bars over time, with their start and end)
- Some people share the work of some weeks, and the days are still moved about (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Plan with bars": who works when)

### Not when

- Only the order counts, and no day is known
  
  **Then: [Move by hand](../parts/move-by-hand.md)**. It moves a row up or down, and asks for no date.
- One date is picked, or a first and a last one
  
  **Then: [Date range](../parts/date-range.md)**. A calendar shows the days of the week and which ones are not free.
- Numbers went up and down over the time
  
  **Then: [Chart](../parts/chart.md)**. A bar here says from when to when, and not how much.
- It is work of hours in one day
  
  **Then: Nothing here**. A bar moves by whole days. Nothing here has hours yet.
- There are hundreds of pieces of work, to sort and to search
  
  **Then: [Work table](../parts/work-table.md)**. A plan has no search, and each piece of work takes a row.

**Other components send you here when**

- Some pieces of work each have a first and a last day, and one sees them together (Rather than [Date range](date-range.md): it has a bar for each, on one line of time)
- The rows have days, and what counts is when each one is done (Rather than [Move by hand](move-by-hand.md): it shows the days, and there a bar is moved to others)
- A period of time gets longer or goes to other days (Rather than [Handles](handles.md): it has one way to go, along the days)

## How to use it

### Your app gives

- A list with a name, a first and a last day for each piece of work
- How each one stands, late or done or fixed, as a word too
- The day of today, when the server knows it better than the clock of the person
- The five sentences that are heard, in the language of the page
- The write, as a promise in `e.detail.until`, when it can fail

**The markup alone, with no script**

plan.html:

```html
<figure data-part="plan" data-el="plan" aria-labelledby="week-name" data-today="2026-01-08">
<figcaption data-el="head"><h3 data-el="heading" id="week-name">Pottery, work in January</h3><p data-el="text">The kiln is late, so the bowls wait.</p></figcaption>
<div data-el="stage" hidden><div data-el="plot" role="group" aria-label="The work, each with its days" data-now="Today"></div>
<div data-el="desk"><p data-el="now"><b data-el="what"></b> <span data-el="when"></span> <span data-el="long" data-one="{count} day" data-text="{count} days"></span> <span data-el="more"></span></p>
<div data-el="tools" role="group" aria-label="Move it" hidden><span data-el="pair"><span data-el="word">Move</span><button type="button" data-el="earlier" aria-label="A day earlier"></button><button type="button" data-el="later" aria-label="A day later"></button></span><span data-el="pair"><span data-el="word">Length</span><button type="button" data-el="shorter" aria-label="A day shorter"></button><button type="button" data-el="longer" aria-label="A day longer"></button></span><span data-el="ends"><button type="button" data-part="button" data-kind="main" data-el="put">Done</button><button type="button" data-part="button" data-kind="quiet" data-el="back">Cancel</button></span></div></div></div>
<p data-el="none" hidden>No work yet. The first piece brings the plan.</p>
<p data-el="told" data-taken="{name} is in your hand. {when}, {long}" data-text="{when}, {long}" data-put="{name} is {when} now, {long}. It was {was}" data-back="{name} stays {when}" data-no="{name} cannot be moved"></p>
<details data-el="facts" open><summary data-el="summary">The plan as a list</summary>
<ul data-el="list" role="list">
<li data-el="item" data-value="clay" data-from="2026-01-05" data-to="2026-01-06" data-is="done"><b data-el="name">Order the clay</b> <span data-el="days">January 5 – 6</span> <span data-el="who">Potter</span> <span data-el="state">Done</span></li>
<li data-el="item" data-value="kiln" data-from="2026-01-05" data-to="2026-01-07" data-is="late"><b data-el="name">Repair the kiln</b> <span data-el="days">January 5 – 7</span> <span data-el="who">Kiln team</span> <span data-el="state">Late</span></li>
<li data-el="item" data-value="bowls" data-from="2026-01-08" data-to="2026-01-13"><b data-el="name">Make 40 bowls</b> <span data-el="days">January 8 – 13</span> <span data-el="who">Potter</span></li>
<li data-el="item" data-value="fire" data-from="2026-01-14" data-to="2026-01-15"><b data-el="name">Fire the bowls</b> <span data-el="days">January 14 – 15</span> <span data-el="who">Kiln team</span></li>
<li data-el="item" data-value="market" data-from="2026-01-17" data-fixed><b data-el="name">Market day</b> <span data-el="days">January 17</span> <span data-el="state">Fixed</span></li>
</ul></details>
</figure>
```

## Get the most out of it

### Words

- The name of a piece of work begins with what one does, in one to four words: "Fire the bowls"
- How it stands is one word: "Late"
- One sentence says that a bar can be moved, for nobody sees it: "Press a piece of work, or drag its bar, to move it"
- The sentence of a step is short, for it comes with each key: the days and how many

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- Whole days alone: no hours
- No lines from one piece of work to the next, and nothing moves by itself when the one before it does
- A person cannot make the days wider: the whole plan always fits its box. On a phone a day of a year is about 1 px, so there the buttons are better than a drag
- The start alone cannot be dragged: make the bar shorter and move it
- A week begins with Monday
- It was made for up to some fifty rows: a longer plan is long to scroll
- No person has tested it with a screen reader, and no hand on a real phone

### Late in red alone

**Not so.** A red bar is the only sign that the kiln is late: who sees no red, and who hears the page, does not learn it. Write the word.

plan.bad-colour.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/plan.css">
<style>body { margin: 16px; font: 16px/1.4 system-ui, sans-serif; } h3 { font-size: 21px; } [data-el="stage"] { margin-top: 16px; } button { min-width: 44px; min-height: 44px; font: inherit; cursor: pointer; } [data-el="scale"] { color: #595959; font-size: 14px; } [data-el="plot"] { padding-block: 28px 24px; --day: #ccc; --now: #c4321f; } [data-el="tick"] { padding-inline: 5px; } [data-el="tick"]::before { height: 28px; border-inline-start: 1px solid #ccc; } [data-el="today"] { padding-inline: 7px; color: #161616; } [data-el="today"]::before { height: 24px; border-inline-start: 2px solid #c4321f; } [data-el="bar"] { min-height: 60px; border: 0; border-top: 1px solid #ccc; background: none; color: inherit; } [data-el="label"] { justify-self: start; padding: 5px 8px 3px; } [data-el="bar"] [data-el="word"] { font-size: 14px; } [data-el="way"] { min-height: 28px; } [data-el="way"]::after { background: var(--lines); } [data-el="way"]::before { height: 16px; border: 1px solid; background: #fff; } [data-is="done"] [data-el="way"]::before { background: currentColor; } [data-is="late"] [data-el="way"]::before { border: 2px solid #c4321f; background: repeating-linear-gradient(135deg, #c4321f 0 2px, #fff 2px 6px); } [data-point] [data-el="way"]::before { width: 14px; height: 14px; margin-inline-start: -7px; rotate: 45deg; } [data-shown] { background: #eee; } [data-held] { background: #161616; color: #fff; } [data-held] [data-el="way"]::after { background: none; } [data-held] [data-el="way"]::before { background: #fff; } @container (min-width: 560px) { [data-el="bar"] { min-height: 48px; } [data-el="way"]::before { top: 16px; } } [data-el="now"] > * { display: inline-block; margin-inline-end: 8px; } [data-el="desk"] { gap: 4px 16px; padding-block: 6px; min-height: 44px; border-top: 1px solid; background: #fff; } [data-el="tools"] { gap: 4px 16px; } [data-el="ends"] { gap: 8px; } [data-el="earlier"]::before { content: "\2190"; } [data-el="later"]::before { content: "\2192"; } [data-el="shorter"]::before { content: "\2212"; } [data-el="longer"]::before { content: "+"; } [aria-disabled="true"] { opacity: .4; } summary { padding: 12px 0; cursor: pointer; } li { padding: 8px 0; border-bottom: 1px solid #ccc; } b { font-weight: 500; } :focus-visible { outline: 2px solid; outline-offset: -4px; }</style>

<main>
<figure data-part="plan" data-el="plan" aria-labelledby="week-name" data-today="2026-01-08">
<figcaption data-el="head"><h3 data-el="heading" id="week-name">Pottery, work in January</h3><p data-el="text">The kiln is late, so the bowls wait.</p></figcaption>
<div data-el="stage" hidden><div data-el="plot" role="group" aria-label="The work, each with its days" data-now="Today"></div>
<div data-el="desk"><p data-el="now"><b data-el="what"></b> <span data-el="when"></span> <span data-el="long" data-one="{count} day" data-text="{count} days"></span> <span data-el="more"></span></p>
<div data-el="tools" role="group" aria-label="Move it" hidden><span data-el="pair"><span data-el="word">Move</span><button type="button" data-el="earlier" aria-label="A day earlier"></button><button type="button" data-el="later" aria-label="A day later"></button></span><span data-el="pair"><span data-el="word">Length</span><button type="button" data-el="shorter" aria-label="A day shorter"></button><button type="button" data-el="longer" aria-label="A day longer"></button></span><span data-el="ends"><button type="button" data-part="button" data-kind="main" data-el="put">Done</button><button type="button" data-part="button" data-kind="quiet" data-el="back">Cancel</button></span></div></div></div>
<p data-el="none" hidden>No work yet. The first piece brings the plan.</p>
<p data-el="told" data-taken="{name} is in your hand. {when}, {long}" data-text="{when}, {long}" data-put="{name} is {when} now, {long}. It was {was}" data-back="{name} stays {when}" data-no="{name} cannot be moved"></p>
<details data-el="facts" open><summary data-el="summary">The plan as a list</summary>
<ul data-el="list" role="list">
<li data-el="item" data-value="clay" data-from="2026-01-05" data-to="2026-01-06" data-is="done"><b data-el="name">Order the clay</b> <span data-el="days">January 5 – 6</span> <span data-el="who">Potter</span> <span data-el="state">Done</span></li>
<li data-el="item" data-value="kiln" data-from="2026-01-05" data-to="2026-01-07" data-is="late"><b data-el="name">Repair the kiln</b> <span data-el="days">January 5 – 7</span> <span data-el="who">Kiln team</span></li>
<li data-el="item" data-value="bowls" data-from="2026-01-08" data-to="2026-01-13"><b data-el="name">Make 40 bowls</b> <span data-el="days">January 8 – 13</span> <span data-el="who">Potter</span></li>
<li data-el="item" data-value="fire" data-from="2026-01-14" data-to="2026-01-15"><b data-el="name">Fire the bowls</b> <span data-el="days">January 14 – 15</span> <span data-el="who">Kiln team</span></li>
<li data-el="item" data-value="market" data-from="2026-01-17" data-fixed><b data-el="name">Market day</b> <span data-el="days">January 17</span> <span data-el="state">Fixed</span></li>
</ul></details>
</figure>
</main>

<script type="module">
  import './lib/plan.js';
  import { mount } from './lib/core.js';

  mount(document);
</script>
```

### Beside it

[Move by hand](../parts/move-by-hand.md), [Chart](../parts/chart.md), [Date range](../parts/date-range.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: one stop at the plot, one at the words over the list, and while a bar is in the hand one at each button |
| `ArrowDown, ArrowUp` | to the next bar and to the one before |
| `Home, End` | to the first and to the last bar |
| `Enter, Space` | native: takes the bar into the hand, and puts it down |
| `ArrowRight, ArrowLeft` | with a bar in the hand: a day later, a day earlier. From right to left the other way round |
| `Shift+ArrowRight, Shift+ArrowLeft` | with a bar in the hand: a day longer, a day shorter |
| `PageDown, PageUp` | with a bar in the hand: a week later, a week earlier |
| `Escape` | with a bar in the hand: it goes back. With none Escape is left for what is round the plan, as a dialog |

- The list says all of it with no picture: name, days, person and how it stands
- All that a drag does goes with the arrows, and with a press on six buttons too
- Each bar is a button, and a screen reader hears its name, its days, how many they are, how it stands and who does it
- Each step is said, and at the end the new days and the old ones
- A bar that waits is empty, one that is done is full, one that is late has strokes: so nobody needs the colours

## What it is made of

### Elements

- **plan**: a figure, named by `aria-labelledby` or `aria-label`; it is the component
- **head**: a figcaption round the name and what it says
- **heading**: a native heading, the name: whose work, and of when
- **text**: optional: one or two sentences that say what one sees, or what one can do
- **stage**: with `hidden` in the markup: round all that needs the script
- **plot**: empty, with `role="group"` and `aria-label`: the library writes a button for each piece of work in it, the days over them, and the line of today
- **desk**: under the plot: what is read now, and the tools
- **now**: round what, when, long and more
- **what**: empty: the name of the work that is read now
- **when**: empty: its days
- **long**: empty: how many days, with the words for it
- **more**: empty: who does it, and how it stands
- **tools**: with `role="group"`, `aria-label` and `hidden`: the buttons for the bar in the hand. With no tools nobody can move a bar
- **pair**: in tools: two buttons that go together, with their word
- **word**: in pair: the word for the two
- **earlier**: a button with `aria-label`: a day earlier
- **later**: a button with `aria-label`: a day later
- **shorter**: a button with `aria-label`: a day shorter, at its end
- **longer**: a button with `aria-label`: a day longer, at its end
- **ends**: in tools: round put and back
- **put**: a button of the component button: the bar stays where it is
- **back**: a button of the component button: the bar goes back to where it was
- **none**: with `hidden`: what stands here when there is no work
- **told**: empty: what a screen reader hears of a move
- **facts**: a native details with `open`, round the list. The library closes it when the bars are there
- **summary**: its native summary
- **list**: a native list, and the only place of the days
- **item**: an li, one piece of work, with `data-value` and `data-from`
- **name**: in item: what is done, in one to four words
- **days**: in item: its days in words. The library writes them again in the language of the page
- **who**: optional, in item: who does it
- **state**: optional, in item: how it stands, in one word

#### Takes

- **`data-from` on item**: the first day, as 2026-01-05
- **`data-to` on item**: the last day, and the work goes on to its evening. With none it is a point in time, as a market day
- **`data-is` on item**: done or late: how the bar is drawn. The word for it stands in state
- **`data-fixed` on item**: nobody can move this one
- **`data-value` on item**: the name that your code has for it
- **`data-today`**: on the component: the day of the line. With none it is the day of the person's clock
- **`data-now`**: on plot: the word at that line. With none there is no line
- **`data-least`, `data-most`**: on the component, optional: the first and the last day that a bar can have
- **`data-one`, `data-text`**: on long: the words for one day and for more, with {count}. A language with more forms has `data-few` and so on
- **`data-taken`, `data-text`, `data-put`, `data-back`, `data-no`**: on told: the sentences for a bar that is taken, moved, put down, back in its place, and for one that is fixed, with {name}, {when}, {long} and {was}
- **`data-open`**: on facts: the list stays open

#### Layout

`plan.css`: the name and what it says, the days, a row for each piece of work with its name over its bar, the desk, the list. From 560 px of its own width on the names stand at the side. The plan is as wide as its box and never scrolls to the side: the days, the weeks, the months or the years stand over it, as many as have room. While a bar is in the hand the desk stays in view at the foot of the window. From right to left all of it is turned round

#### Order

- **what, when, long, more**: as one reads
- **name, days, who, state**: as one reads

#### The rule

the list is the only place of the days, and the bars are drawn from it. So the two never say different things. A bar moves by whole days, and all that a drag does a button and a key do too

### States

- **rest**: as it is
- **hover**: `[data-shown]`: this row is read under the plot
- **focus**: `bar:focus-visible`, the four buttons, `summary:focus-visible`
- **pressed**: `bar:active`, the four buttons, `summary:active`
- **off**: `aria-disabled="true"` on a button of tools: there is no day to go to
- **open**: `facts[open]`
- **held**: `aria-pressed="true"` and `[data-held]` on the bar, tools is shown
- **done**: `data-is="done"`
- **late**: `data-is="late"`
- **fixed**: `data-fixed`
- **a point in time**: `[data-point]`
- **no work**: `stage[hidden]`, none is shown
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: { value, from, to, was, item, by } on the component, one time, when a bar is put down on other days: its `data-value`, the new first and last day, was: { from, to }, its li, and what moved it: key, button, mouse or finger. It comes before the list is written; `preventDefault()` takes the bar back. `e.detail.until` = a promise of your write: when it is false or fails, the bar goes back and it is said

#### Calls

- **show(el, item)**: goes to a piece of work, as an li or by its `data-value`, and draws the list as it is now. It sends nothing
- **`sync(el)`**: of `core.js`: after `data-from`, `data-to`, `data-today`, or `dir` or `lang` of the page changed and no word did. Another width, theme or face it sees by itself

```js
import { show } from './lib/plan.js';
import { sync } from './lib/core.js';
```

### Rules

#### The library never

- moves another piece of work because one was moved
- says that something is late or done: the app does
- moves a bar by less than a day
- puts two pieces of work in one row
- draws a day that is not in the list

#### The library writes

- hidden on stage, none, facts and tools
- the buttons, the days and the line in plot
- `--lines` on plot: the lines of the days and of today, as a background for the row of a bar. A theme gives their inks, `--day` and `--now`
- `aria-label`, `aria-pressed` and tabindex on each bar, and the focus on it
- the text of what, when, long, more, told and of days
- `data-from` and `data-to` on the item that was moved
- `role="status"` on told
- `aria-disabled` on the four buttons
- open on facts, one time, at the beginning

#### When your app draws the state (data-controlled)

with `data-controlled` on the component the library sends `partchange`, puts the bar back and writes nothing in the list; the app writes its list and calls show(el, item), which draws it

#### A theme draws

- a bar for each piece of work with 3:1 against the ground
- what waits, what is done, what is late and what is a point in time, told apart with no colour
- the bar in the hand as pressed
- the row that is read
- a weak line for each day, week or month, and a stronger one for today
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more, 24 or more when dense
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`b08a21ea`](https://github.com/apcanario/toolkit/commit/b08a21ea), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

The line "Plan with bars over time" of docs/plans/ar-17/README.md. No system there has one with a way by key, so the way by key is that of move-by-hand, and WCAG 2.2, 2.5.7, asks for a way with no drag. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
