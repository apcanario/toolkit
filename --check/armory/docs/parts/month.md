[Inputs and selection](../components.md#inputs-and-selection)

# Month

(In progress)

The days of one month in the page, to pick one from.

It works, but not each theme draws it yet.

## The component

### A day for a visit

**Good.** A line says which days are off and why, the days that are not free are struck out, and the page says the day in words.

month.visit.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/month.css">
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

<h2>When can we come?</h2>
<p>We are closed on Sundays, on 24 and on 25 December.</p>
<form>
<div data-part="month" data-el="month" aria-label="Day of the visit" data-off="7 2026-12-24 2026-12-25">
<input data-el="input" name="visit" type="date" min="2026-01-01" max="2027-12-31" value="2026-12-16" aria-label="Day of the visit" hidden>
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
<button>Ask for this day</button>
</form>
<p role="status"></p>

<script type="module">
import './lib/month.js';
import { mount } from './lib/core.js';

mount(document);
const form = document.querySelector('form'), says = document.querySelector('form + [role="status"]');
form.addEventListener('submit', e => { e.preventDefault(); says.textContent = `We come on ${new FormData(form).get('visit')}`; });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Month from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py month --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`calendar.js`](../try/lib/calendar.js)
- [`entry.js`](../try/lib/entry.js)
- [`month.js`](../try/lib/month.js)
- [`lib.css`](../try/lib/lib.css)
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

- A person looks for a day that suits, and sees which ones are free: a visit, a delivery (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Month to pick from": shows the days of a month in a grid, to pick a day)
- The day is the main thing on the page, and there is room for it (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Month": to pick a day from)

### Not when

- A person knows the day already, such as a date of birth
  
  **Then: [Date](../parts/date.md)**. Typing is the shortest way, and the month waits behind a button.
- It is one field of many in a form
  
  **Then: [Date](../parts/date.md)**. A month takes the room of eight fields.
- There is a first and a last day
  
  **Then: [Date range](../parts/date-range.md)**. Two presses pick both, and the days between them are marked.
- One of the next three days is right
  
  **Then: [Choice](../parts/choice.md)**. All of them are in sight, with their names.

**Other components send you here when**

- The day is the main thing on the page (Rather than [Date](date.md): it is open from the start, and one press is enough)

## How to use it

### Your app gives

- The words in the language of the page: twelve months, seven days, how a day is read aloud
- The first day of the week: it is the first head of the table
- Six rows of seven buttons, empty or with the numbers of the first month; a loop writes them
- Which days are not free. It can write those of the next month when that one is asked for
- `sync(part)` after it writes a value or the days that are not free in code
- A check on the server: two people can pick the same day in the same minute

**The markup alone, with no script**

month.html:

```html
<div data-part="month" data-el="month" aria-label="Day of the visit" data-off="7 2026-12-24 2026-12-25">
<input data-el="input" name="visit" type="date" min="2026-01-01" max="2027-12-31" value="2026-12-16" aria-label="Day of the visit" hidden>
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
```

## Get the most out of it

### Words

- The name says what the day is for: "Day of the visit", and not "Calendar"
- A line over it says why some days are off: "We are closed on Sundays"
- The short names of the days have two or three letters, and all have the same number
- The word for the picked day is one that is said after the date: "Friday, 18 December 2026, picked"

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- One month is in view. A year that is far takes many presses, or a key
- In a place of less than 308 px a day is narrower than 44 px: 41 px on a phone of 320 px with a margin of 16
- The numbers of the days are 1 to 31 in Latin digits, and the calendar is the Gregorian one
- A language that writes the name of a month in another form in a date has one form for both here
- No numbers of the weeks, and nothing in a day but its number
- Before the script runs a press on a day does nothing, and the days are empty when the app wrote no numbers
- No person has tested it with a screen reader

### Days that are off with no reason

**Not so.** Half of the days cannot be picked, and nobody reads why: a person tries one after the other.

month.bad-why.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/month.css">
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

<div data-part="month" data-el="month" aria-label="Calendar" data-off="1 3 6 7">
<input data-el="input" name="visit" type="date" min="2026-01-01" max="2027-12-31" value="2026-12-16" aria-label="Calendar" hidden>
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

<script type="module">
import './lib/month.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Date](../parts/date.md), [Date range](../parts/date-range.md), [Time field](../parts/time-field.md), [Choice](../parts/choice.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: the two buttons of the month, and one stop in the days: the picked day, or today |
| `Enter, Space` | on a day: picks it |
| `ArrowLeft, ArrowRight` | in the days: a day back or on |
| `ArrowUp, ArrowDown` | in the days: a week back or on |
| `Home, End` | in the days: the first or the last day of the week |
| `PageUp, PageDown` | in the days: a month back or on. The same number, or the last day of a shorter month |
| `Shift+PageUp, Shift+PageDown` | in the days: a year back or on |

- It is heard as a group with its name, and the days as a table
- Each day is read in full, with its weekday, its month and its year, and says if it is picked or today
- A day that is not free can be reached by key, and is heard as off
- Another month is said when it comes
- The days are one stop of the keyboard, for the arrows go through them

## What it is made of

### Elements

- **month**: any element round all of it; it is the component, and it is heard as a group. `aria-label` says what the day is for; with none it has the name of the month
- **input**: in it: a native input `type="date"` with a name, hidden and an `aria-label`. It has the value, min and max, and goes with the form. An id on it, or on the component, gives the focus back when the app draws the component again as it hears a day. No required on it: the browser cannot show a field that nobody sees. In a `date` there is none here, for the one of the date has the value
- **top**: round the next three
- **before**: a native button with `type="button"` and a name, for the month before
- **title**: the library writes the month and the year in it. `aria-live="polite"` makes a change heard
- **after**: a native button with `type="button"` and a name, for the next month
- **days**: a table with a name. Its attributes have the words, see `takes`
- **weekday**: 7 th in the head of the table, in the order of the week of the app: the first one is the first day of the week. `data-day`: 1 is Monday, 7 is Sunday. The short word stands in it, the whole one in abbr
- **day**: 6 rows of 7 cells, each a td with a native button in it. The button can be empty; with its number, or hidden, the first month is seen before the script runs

#### Takes

- **`data-off`**: on the component: the days that are not free, with a space between them. A day as "2026-12-25", or a number of the week, and 7 is each Sunday: "6 7 2026-12-25"
- **`data-months`**: on days: the 12 names, from January on, with a comma between them
- **`data-title`**: on days: the words over a month. "{month} {year}" when it is missing
- **`data-name`**: on days: how a day is read aloud. "{weekday} {day} {month} {year}" when it is missing
- **`data-picked`, `data-today`**: on days: what is read for the picked day and for today, as "{date}, picked"
- **`--day`**: a CSS property on the component: how wide and high a day is. 44px when no theme says it

#### Layout

`month.css`: seven days in a row, as wide as there is room and never wider than seven of `--day`. A month always has the height of six weeks, so the buttons stay in their place

#### Order

- **before, after**: as one reads

#### The rule

one day is picked, or none, and a press on it does not take it back. The arrows reach a day that is not free, so that a person hears it, and nothing picks it. No key and no press goes out of min and max. From right to left the two side arrows change places. Today is that of the clock of the person

### States

- **rest**: as it is
- **hover**: `:hover`, of each control
- **focus**: `:focus-visible`, of each control
- **pressed**: `:active`, of a button
- **picked**: `day[data-is="picked"]`: the value
- **today**: `day[aria-current="date"]`
- **not free**: `day[data-is="taken"]`, with `aria-disabled`: one of `data-off`
- **off**: `[aria-disabled="true"]`: a day out of min and max; each day when the input is off or read only; before and after when there is no such month, or the input is off
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {value}, the day as "2026-12-28", before it is written. `preventDefault()` leaves the value as it is. {month}, as "2027-01", before another month comes into view: the app can write `data-off` for it. `preventDefault()` keeps the month that is there
- **input, change**: the same two on the input, after a day was picked
- **`sync(part)`**: the app calls it after it writes the value, min, max, readOnly or `data-off` in code. A new value brings its month into view

### Rules

#### The library never

- makes a node, or a word: the names of months and days are those of the app
- knows which days are free, but for those in `data-off`
- picks more than one day: `date-range` does two

#### The library writes

- value on the input, after a day was picked
- the number, value, `aria-label`, `aria-disabled`, `aria-current`, tabindex, hidden and `data-is` on each day; `aria-selected` on its cell
- the text of title
- role group and `aria-labelledby` on the component, role grid on days
- `aria-disabled` on before and after

#### When your app draws the state (data-controlled)

with `data-controlled` on the component the app writes the value and calls `sync(part)`. The library sends `partchange`, goes from month to month and draws the days

#### A theme draws

- a sign on before and on after
- the picked day in more than its colour
- today in another way than the picked day
- a day that is not free, and one out of min and max, quieter than the others; the two are told apart
- a focus mark with 3:1 against the ground, also on the picked day
- days of 44 by 44 px, 24 px or more when dense; in a place of less than 308 px each has a seventh of it
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`c9fd47be`](https://github.com/apcanario/toolkit/commit/c9fd47be), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

The line "Month to pick from" of docs/plans/ar-17/README.md, and the date picker dialog and the grid of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
