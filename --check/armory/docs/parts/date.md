[Inputs and selection](../components.md#inputs-and-selection)

# Date

(In progress)

One day: typed as in any field, or picked from a month that opens beside it.

It works, but not each theme draws it yet.

## The component

### The first day of work

**Good.** One who knows the day types it, the month shows which days are free, and a Sunday that is typed is held back with words.

date.first-day.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/month.css">
<link rel="stylesheet" href="./lib/date.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-el="top"] { display: flex; justify-content: space-between; align-items: center; }
[data-el="top"] button, [data-el="opener"] { min-width: 44px; min-height: 44px; }
[data-el="days"] { border-collapse: collapse; }
[data-el="day"] { border: 1px solid transparent; background: none; color: inherit; font: inherit; }
[data-el="day"][data-is="picked"] { border-color: currentColor; font-weight: bold; }
[data-el="day"][aria-current] { text-decoration: underline; }
[data-el="day"][aria-disabled="true"] { opacity: .5; }
[data-el="day"][data-is="taken"] { text-decoration: line-through; }
</style>

<form>
<div data-part="field" data-el="field">
<label data-el="label" for="begins">First day of work</label>
<div data-part="date" data-el="date">
<input data-el="input" id="begins" name="begins" type="date" min="2026-01-01" max="2027-12-31" required>
<button type="button" data-el="opener" aria-label="Show the calendar">▦</button>
<div data-el="box" popover aria-label="First day of work" data-from="end">
<div data-part="month" data-el="month" aria-label="Calendar" data-off="6 7">
<div data-el="top">
<button type="button" data-el="before" aria-label="Month before">‹</button>
<p data-el="title" aria-live="polite"></p>
<button type="button" data-el="after" aria-label="Next month">›</button>
</div>
<table data-el="days" aria-label="Days" data-months="January, February, March, April, May, June, July, August, September, October, November, December" data-title="{month} {year}" data-name="{weekday}, {day} {month} {year}" data-picked="{date}, picked" data-today="{date}, today">
<thead><tr><th scope="col" data-el="weekday" data-day="1" abbr="Monday">Mo</th><th scope="col" data-el="weekday" data-day="2" abbr="Tuesday">Tu</th><th scope="col" data-el="weekday" data-day="3" abbr="Wednesday">We</th><th scope="col" data-el="weekday" data-day="4" abbr="Thursday">Th</th><th scope="col" data-el="weekday" data-day="5" abbr="Friday">Fr</th><th scope="col" data-el="weekday" data-day="6" abbr="Saturday">Sa</th><th scope="col" data-el="weekday" data-day="7" abbr="Sunday">Su</th></tr></thead>
<tbody>
<tr><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td></tr>
<tr><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td></tr>
<tr><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td></tr>
<tr><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td></tr>
<tr><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td></tr>
<tr><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td></tr>
</tbody>
</table>
</div>
</div>
</div>
<p data-el="hint">A day from Monday to Friday</p>
<p data-el="error" hidden>Choose a day from Monday to Friday, in 2026 or 2027</p>
</div>
<button>Save</button>
</form>
<p role="status"></p>

<script type="module">
import './lib/field.js';
import './lib/date.js';
import { mount } from './lib/core.js';

mount(document);
document.querySelector('form').addEventListener('submit', e => {
  e.preventDefault();
  document.querySelector('form + [role="status"]').textContent = `Saved: ${new FormData(e.target).get('begins')}`;
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Date from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Field comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py date field --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`calendar.js`](../try/lib/calendar.js)
- [`date.js`](../try/lib/date.js)
- [`entry.js`](../try/lib/entry.js)
- [`field.js`](../try/lib/field.js)
- [`hang.js`](../try/lib/hang.js)
- [`month.js`](../try/lib/month.js)
- [`lib.css`](../try/lib/lib.css)
- [`date.css`](../try/lib/date.css)
- [`hang.css`](../try/lib/hang.css)
- [`month.css`](../try/lib/month.css)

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

- A form asks for a day, and some people know it and others want to see the week (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Date": takes one date, typed or picked from a small calendar)
- Some days are not free, and one who types such a day must be told (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Date": min and max dates, days not free)

### Not when

- The day is the main thing on the page
  
  **Then: [Month](../parts/month.md)**. It is open from the start, and one press is enough.
- There is a first and a last day
  
  **Then: [Date range](../parts/date-range.md)**. One calendar picks both, and the last day is not before the first.
- A time is asked for, and no day
  
  **Then: [Time field](../parts/time-field.md)**. A day has no hours.
- Only the month or the year counts
  
  **Then: [Select](../parts/select.md)**. A day that nobody knows would have to be made up.

**Other components send you here when**

- There is one day (Rather than [Date range](date-range.md): it has one field, and one press picks the day)
- It is a date (Rather than [Field](field.md): one types the day, or picks it from a month beside the field)
- A person knows the day already, such as a date of birth (Rather than [Month](month.md): typing is the shortest way, and the month waits behind a button)
- It is one field of many in a form (Rather than [Month](month.md): a month takes the room of eight fields)
- A day must be chosen, and not a time (Rather than [Time field](time-field.md): a time has no day)

## How to use it

### Your app gives

- The least and the most day, when there are some
- Which days are not free: a day of the week, or a date
- The words of the month in the language of the page, and the first day of the week
- Six rows of seven buttons, empty or with the numbers of the first month; a loop writes them
- The same check on the server: what comes is a text

**The markup alone, with no script**

date.html:

```html
<div data-part="field" data-el="field">
<label data-el="label" for="begins">First day of work</label>
<div data-part="date" data-el="date">
<input data-el="input" id="begins" name="begins" type="date" min="2026-01-01" max="2027-12-31" value="2026-12-14">
<button type="button" data-el="opener" aria-label="Show the calendar"></button>
<div data-el="box" popover aria-label="First day of work" data-from="end">
<div data-part="month" data-el="month" aria-label="Calendar" data-off="6 7">
<div data-el="top">
<button type="button" data-el="before" aria-label="Month before"></button>
<p data-el="title" aria-live="polite">December 2026</p>
<button type="button" data-el="after" aria-label="Next month"></button>
</div>
<table data-el="days" aria-label="Days" data-months="January, February, March, April, May, June, July, August, September, October, November, December" data-title="{month} {year}" data-name="{weekday}, {day} {month} {year}" data-picked="{date}, picked" data-today="{date}, today">
<thead><tr><th scope="col" data-el="weekday" data-day="1" abbr="Monday">Mo</th><th scope="col" data-el="weekday" data-day="2" abbr="Tuesday">Tu</th><th scope="col" data-el="weekday" data-day="3" abbr="Wednesday">We</th><th scope="col" data-el="weekday" data-day="4" abbr="Thursday">Th</th><th scope="col" data-el="weekday" data-day="5" abbr="Friday">Fr</th><th scope="col" data-el="weekday" data-day="6" abbr="Saturday">Sa</th><th scope="col" data-el="weekday" data-day="7" abbr="Sunday">Su</th></tr></thead>
<tbody>
<tr><td><button type="button" data-el="day" hidden></button></td><td><button type="button" data-el="day">1</button></td><td><button type="button" data-el="day">2</button></td><td><button type="button" data-el="day">3</button></td><td><button type="button" data-el="day">4</button></td><td><button type="button" data-el="day">5</button></td><td><button type="button" data-el="day">6</button></td></tr>
<tr><td><button type="button" data-el="day">7</button></td><td><button type="button" data-el="day">8</button></td><td><button type="button" data-el="day">9</button></td><td><button type="button" data-el="day">10</button></td><td><button type="button" data-el="day">11</button></td><td><button type="button" data-el="day">12</button></td><td><button type="button" data-el="day">13</button></td></tr>
<tr><td><button type="button" data-el="day">14</button></td><td><button type="button" data-el="day">15</button></td><td><button type="button" data-el="day">16</button></td><td><button type="button" data-el="day">17</button></td><td><button type="button" data-el="day">18</button></td><td><button type="button" data-el="day">19</button></td><td><button type="button" data-el="day">20</button></td></tr>
<tr><td><button type="button" data-el="day">21</button></td><td><button type="button" data-el="day">22</button></td><td><button type="button" data-el="day">23</button></td><td><button type="button" data-el="day">24</button></td><td><button type="button" data-el="day">25</button></td><td><button type="button" data-el="day">26</button></td><td><button type="button" data-el="day">27</button></td></tr>
<tr><td><button type="button" data-el="day">28</button></td><td><button type="button" data-el="day">29</button></td><td><button type="button" data-el="day">30</button></td><td><button type="button" data-el="day">31</button></td><td><button type="button" data-el="day" hidden></button></td><td><button type="button" data-el="day" hidden></button></td><td><button type="button" data-el="day" hidden></button></td></tr>
<tr><td><button type="button" data-el="day" hidden></button></td><td><button type="button" data-el="day" hidden></button></td><td><button type="button" data-el="day" hidden></button></td><td><button type="button" data-el="day" hidden></button></td><td><button type="button" data-el="day" hidden></button></td><td><button type="button" data-el="day" hidden></button></td><td><button type="button" data-el="day" hidden></button></td></tr>
</tbody>
</table>
</div>
</div>
</div>
<p data-el="hint">A day from Monday to Friday</p>
<p data-el="error" hidden>Choose a day from Monday to Friday, in 2026 or 2027</p>
</div>
```

## Get the most out of it

### Words

- The label says what happens on that day: "First day of work", and not "Date"
- The hint says which days are right: "A day from Monday to Friday"
- The error says the same and all of it, for it stands for each wrong day
- No hint for the order of day and month: the browser shows it in the field

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- The order of day, month and year in the field is that of the browser of the person, and not that of the page
- On a phone a tap on the field opens the calendar of the phone, which does not know the days that are not free: they are held back after it. The button opens this one. In Firefox a click on the field may do the same: not tried
- One month is in view. A year that is far is typed, or reached by key
- With no script the input works alone, and the button opens nothing
- No person has tested it with a screen reader

### An error that says nothing

**Not so.** "Not valid" does not say that the office is closed at the weekend, so a person tries the next wrong day.

date.bad-error.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/month.css">
<link rel="stylesheet" href="./lib/date.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-el="top"] { display: flex; justify-content: space-between; align-items: center; }
[data-el="top"] button, [data-el="opener"] { min-width: 44px; min-height: 44px; }
[data-el="days"] { border-collapse: collapse; }
[data-el="day"] { border: 1px solid transparent; background: none; color: inherit; font: inherit; }
[data-el="day"][data-is="picked"] { border-color: currentColor; font-weight: bold; }
[data-el="day"][aria-current] { text-decoration: underline; }
[data-el="day"][aria-disabled="true"] { opacity: .5; }
[data-el="day"][data-is="taken"] { text-decoration: line-through; }
</style>

<div data-part="field" data-el="field">
<label data-el="label" for="begins">Date</label>
<div data-part="date" data-el="date">
<input data-el="input" id="begins" name="begins" type="date" min="2026-01-01" max="2027-12-31" value="2026-12-14">
<button type="button" data-el="opener" aria-label="Show the calendar">▦</button>
<div data-el="box" popover aria-label="Date" data-from="end">
<div data-part="month" data-el="month" aria-label="Calendar" data-off="6 7">
<div data-el="top">
<button type="button" data-el="before" aria-label="Month before">‹</button>
<p data-el="title" aria-live="polite">December 2026</p>
<button type="button" data-el="after" aria-label="Next month">›</button>
</div>
<table data-el="days" aria-label="Days" data-months="January, February, March, April, May, June, July, August, September, October, November, December" data-title="{month} {year}" data-name="{weekday}, {day} {month} {year}" data-picked="{date}, picked" data-today="{date}, today">
<thead><tr><th scope="col" data-el="weekday" data-day="1" abbr="Monday">Mo</th><th scope="col" data-el="weekday" data-day="2" abbr="Tuesday">Tu</th><th scope="col" data-el="weekday" data-day="3" abbr="Wednesday">We</th><th scope="col" data-el="weekday" data-day="4" abbr="Thursday">Th</th><th scope="col" data-el="weekday" data-day="5" abbr="Friday">Fr</th><th scope="col" data-el="weekday" data-day="6" abbr="Saturday">Sa</th><th scope="col" data-el="weekday" data-day="7" abbr="Sunday">Su</th></tr></thead>
<tbody>
<tr><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td></tr>
<tr><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td></tr>
<tr><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td></tr>
<tr><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td></tr>
<tr><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td></tr>
<tr><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td><td><button type="button" data-el="day"></button></td></tr>
</tbody>
</table>
</div>
</div>
</div>
<p data-el="hint">Choose a date</p>
<p data-el="error" hidden>Not valid</p>
</div>

<script type="module">
import './lib/field.js';
import './lib/date.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Month](../parts/month.md), [Date range](../parts/date-range.md), [Field](../parts/field.md), [Time field](../parts/time-field.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: through the day, the month and the year of the input, and to the button. In the box the two buttons of the month and one stop in the days; when the focus leaves the box, it closes |
| `Enter, Space` | on the button: opens the box, with the focus on the day of the input, or on today. On a day: picks it, and the box closes |
| `Space, F4, Alt+ArrowDown` | in the input: opens the box, where the browser would open its own |
| `ArrowLeft, ArrowRight` | in the box: a day back or on |
| `ArrowUp, ArrowDown` | in the box: a week back or on |
| `Home, End` | in the box: the first or the last day of the week |
| `PageUp, PageDown` | in the box: a month back or on. The same number, or the last day of a shorter month |
| `Shift+PageUp, Shift+PageDown` | in the box: a year back or on |
| `Escape` | closes the box, and the date stays as it was. The focus goes back to the button, or to the input when a key in it opened the box |

- The input is native: a screen reader says the day, the month and the year apart, and a person who types needs no calendar
- The box is heard with the name of the field, and the focus is on the day that was there
- After a day is picked the focus is where it was before the box opened
- A wrong day is told by the field, when one leaves it

## What it is made of

### Elements

- **field**: the component `field` round it: its label, its hint and its error, with all of its contract. The words of the error stand for a day that is not free too
- **date**: any element in the field, round the input, the button and the box; it is the component
- **input**: in it: a native input with `type="date"`. min, max and required as in any such input
- **opener**: optional: a native button with `type="button"` and a name. The library ties it to the box. With none the date is typed, and a day that is not free is still held back
- **box**: a native popover (the attribute popover) in the component, with `aria-label`
- **month**: in the box: the component `month` with no input of its own, with all of its contract

#### Takes

- **`data-off`**: on the month: the days that are not free, as in `month`. They hold for what is typed too
- **`data-from="end"`**: on the box, with `data-side`: as in `popover`

#### Layout

`date.css`: the input takes the room that the button at its end leaves. `hang.css`: the place of the box. `month.css`: the days

#### Order

- **input, opener**: as one reads: the button is after the date

#### The rule

the value is that of the native input: it goes with the form under its name, and a reset brings the first one back. What a person types is judged and never changed: a day out of min and max, or one that is not free, is not valid, and no form goes out with it. The box begins at the date of the input, or at today

### States

- **rest**: as it is
- **hover**: `:hover`, of each control
- **focus**: `:focus-visible`, of each control
- **pressed**: `:active`, of a button
- **closed**: `box:not(:popover-open)`
- **open**: `box:popover-open`; at the opener `aria-expanded="true"`
- **opening**: @starting-style
- **closing**: transition-behavior: allow-discrete
- **empty**: an input with no value
- **not valid**: `input[aria-invalid="true"]`
- **disabled**: `input:disabled`; the opener has `aria-disabled`
- **read only**: `input:read-only`; the opener has `aria-disabled`
- **picked**: in the month: `day[data-is="picked"]`
- **today**: in the month: `day[aria-current="date"]`
- **not free**: in the month: `day[data-is="taken"]`
- **off**: in the month: a day out of min and max, and before and after when there is no such month
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: from the month in it: {value}, the day as "2026-12-28", before it is written, and `preventDefault()` leaves the field as it is; {month}, as in `month`. From the box: {open}, and `preventDefault()` keeps it closed. {valid} comes from the field
- **input, change**: native, and the same two after a day was picked in the box
- **`sync(part)`**: the app calls it after it writes value, min, max, readOnly or `data-off` in code

### Rules

#### The library never

- makes a node, or a word
- changes a day that a person typed
- writes a day in words: the browser shows the date in the way of the person

#### The library writes

- value on the input, after a day was picked
- `setCustomValidity()` on the input, when a day that is not free was typed; an error that the app wrote there stays
- autofocus on one day, while the box opens
- popovertarget, `aria-haspopup`, `aria-expanded` and `aria-disabled` on the opener
- role dialog on the box, and what `hang.js` sets there: left, top, `data-hangs`
- all that `month` sets

#### When your app draws the state (data-controlled)

with `data-controlled` on the component the app writes the value, the role of the box and `aria-expanded`, and ties the opener to the box. The library sends `partchange`, and draws the days

#### A theme draws

- what `field` and `month` ask for
- a sign on the opener
- the edge of the field round the input and the opener
- a mark on the opener while the box is open

### Status

- **State**: (In progress)
- **Since**: [`c9fd47be`](https://github.com/apcanario/toolkit/commit/c9fd47be), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

The line "Date" of docs/plans/ar-17/README.md, and the date picker dialog of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
