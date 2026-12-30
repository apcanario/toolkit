[Inputs and selection](../components.md#inputs-and-selection)

# Date range

(In progress)

A first and a last day: two fields to type in, and one calendar where two presses pick both.

It works, but not each theme draws it yet.

## The component

### Days for a report

**Good.** The week begins as the app says, the days of last week are there already, and a wrong pair is not sent.

date-range.report.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/date-range.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-part="date-range"] { gap: 4px 12px; max-width: 420px; }
[data-part="date-range"] > [data-el="name"] { margin: 0; }
[data-el="opener"] { align-self: end; }
[data-el="top"] { display: flex; justify-content: space-between; align-items: center; }
[data-el="days"] { border-collapse: collapse; }
[data-el="day"] { width: 44px; height: 44px; border: 1px solid transparent; background: none; color: inherit; }
[data-el="day"]:is([data-is="from"], [data-is="to"], [data-is="both"]) { border-color: currentColor; }
[data-el="day"][data-is="in"] { text-decoration: underline; }
[data-el="day"][aria-current] { font-weight: bold; }
[data-el="day"][aria-disabled="true"] { opacity: .5; }
</style>

<form>
<div data-part="date-range" data-el="date-range">
<p data-el="name">Days of the report</p>
<div data-part="field" data-el="from">
<label data-el="label" for="days-from">From</label>
<input data-el="input" id="days-from" name="from" type="date" min="2026-01-01" max="2027-12-31" required>
<p data-el="error" hidden>Write a day in 2026 or 2027</p>
</div>
<div data-part="field" data-el="to">
<label data-el="label" for="days-to">To</label>
<input data-el="input" id="days-to" name="to" type="date" min="2026-01-01" max="2027-12-31" required>
<p data-el="error" hidden>Write the first day or a later one</p>
</div>
<button type="button" data-el="opener" aria-label="Show the calendar">▦</button>
<div data-el="box" popover aria-label="Days of the report" data-from="end">
<div data-el="top">
<button type="button" data-el="before" aria-label="Month before">‹</button>
<p data-el="month" aria-live="polite"></p>
<button type="button" data-el="after" aria-label="Next month">›</button>
</div>
<table data-el="days" aria-label="Days" data-months="January, February, March, April, May, June, July, August, September, October, November, December" data-title="{month} {year}" data-name="{weekday}, {day} {month} {year}" data-from="{date}, first day" data-to="{date}, last day" data-both="{date}, first and last day" data-today="{date}, today">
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
<div data-el="said" role="status"><p data-el="pick-from">Pick the first day</p><p data-el="pick-to" hidden>Pick the last day</p></div>
</div>
</div>
<button>Make the report</button>
</form>
<p role="status"></p>

<script type="module">
import './lib/field.js';
import './lib/date-range.js';
import { mount } from './lib/core.js';

mount(document);
document.querySelector('form').addEventListener('submit', e => {
  e.preventDefault();
  const sent = new FormData(e.target);
  document.querySelector('form + [role="status"]').textContent = `A report from ${sent.get('from')} to ${sent.get('to')}`;
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Date range from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Field comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py date-range field --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`calendar.js`](../try/lib/calendar.js)
- [`date-range.js`](../try/lib/date-range.js)
- [`entry.js`](../try/lib/entry.js)
- [`field.js`](../try/lib/field.js)
- [`hang.js`](../try/lib/hang.js)
- [`lib.css`](../try/lib/lib.css)
- [`date-range.css`](../try/lib/date-range.css)
- [`hang.css`](../try/lib/hang.css)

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

- A person asks for what happened in some days: a report, a list of bookings (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "From date to date": takes a start date and an end date)
- A thing has a first and a last day, as a holiday or a stay (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "From, to": a report for some days)

### Not when

- Some pieces of work each have a first and a last day, and one sees them together
  
  **Then: [Plan](../parts/plan.md)**. It has a bar for each, on one line of time.
- There is one day
  
  **Then: [Date](../parts/date.md)**. It has one field, and one press picks the day.
- Nearly all take the same few spans: today, this week, this month
  
  **Then: [Choice](../parts/choice.md)**. One press is enough. Put this component behind the last answer, "Other days".
- It is a range of amounts, as a price
  
  **Then: [Range slider](../parts/range-slider.md)**. About right is enough there, and a day is exact.
- Hours count too
  
  **Then: The native `<input type=datetime-local>`**. The calendar here knows whole days alone.

**Other components send you here when**

- There is a first and a last day (Rather than [Date](date.md): one calendar picks both, and the last day is not before the first)
- It is a first and a last day (Rather than [Field](field.md): one calendar picks both, and the last day is not before the first)
- There is a first and a last day (Rather than [Month](month.md): two presses pick both, and the days between them are marked)
- The two are days (Rather than [Range slider](range-slider.md): a day has a name and a place in a week, and a line shows neither)
- A first and a last day belong together (Rather than [Time field](time-field.md): it holds the last one behind the first one)
- One date is picked, or a first and a last one (Rather than [Plan](plan.md): a calendar shows the days of the week and which ones are not free)

## How to use it

### Your app gives

- The two fields with their labels, their errors and the same least and most day
- The words of the calendar in the language of the page: twelve months, seven days, how a day is read aloud
- The first day of the week: it is the first head of the table
- Six rows of seven empty buttons; a loop writes them
- `sync(part)` after it writes a value or the words in code
- To get the most out of it: begin with the days that most people want, so that most press nothing

**The markup alone, with no script**

date-range.html:

```html
<div data-part="date-range" data-el="date-range">
<p data-el="name">Report</p>
<div data-part="field" data-el="from">
<label data-el="label" for="report-from">From</label>
<input data-el="input" id="report-from" name="from" type="date" min="2026-01-01" max="2027-12-31" value="2026-12-07">
<p data-el="error" hidden>Write a day in 2026 or 2027</p>
</div>
<div data-part="field" data-el="to">
<label data-el="label" for="report-to">To</label>
<input data-el="input" id="report-to" name="to" type="date" min="2026-01-01" max="2027-12-31" value="2026-12-18">
<p data-el="error" hidden>Write the first day or a later one</p>
</div>
<button type="button" data-el="opener" aria-label="Show the calendar"></button>
<div data-el="box" popover aria-label="Days of the report" data-from="end">
<div data-el="top">
<button type="button" data-el="before" aria-label="Month before"></button>
<p data-el="month" aria-live="polite">December 2026</p>
<button type="button" data-el="after" aria-label="Next month"></button>
</div>
<table data-el="days" aria-label="Days" data-months="January, February, March, April, May, June, July, August, September, October, November, December" data-title="{month} {year}" data-name="{weekday}, {day} {month} {year}" data-from="{date}, first day" data-to="{date}, last day" data-both="{date}, first and last day" data-today="{date}, today">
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
<div data-el="said" role="status"><p data-el="pick-from">Pick the first day</p><p data-el="pick-to" hidden>Pick the last day</p></div>
</div>
</div>
```

## Get the most out of it

### Words

- The two labels are short: "From" and "To", or "Arrival" and "Departure"
- The error of the last day says both things: "Write the first day or a later one"
- The lines in the calendar say what to do now: "Pick the first day"
- The short names of the days have two or three letters, and all have the same number

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- The order of day, month and year in the fields is that of the browser of the person, and not that of the page
- On a phone a tap on a field opens the calendar of the phone, and the button opens this one. In Firefox a click on a field may do the same: not tried
- One month is in view. A year that is far is typed, or reached by key
- It does not know days that are taken: the app says so with an error of its own
- The numbers of the days are 1 to 31 in Latin digits, and the calendar is the Gregorian one
- A language that writes the name of a month in another form in a date has one form for both here
- Before the script runs the button opens an empty box, and one types
- No person has tested it with a screen reader

### Arrival with no word for a wrong pair

**Not so.** The last field has no error: a last day before the first one stops the form, and nobody reads why.

date-range.bad-silent.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/date-range.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-part="date-range"] { gap: 4px 12px; max-width: 420px; }
[data-part="date-range"] > [data-el="name"] { margin: 0; }
[data-el="opener"] { align-self: end; }
[data-el="top"] { display: flex; justify-content: space-between; align-items: center; }
[data-el="days"] { border-collapse: collapse; }
[data-el="day"] { width: 44px; height: 44px; border: 1px solid transparent; background: none; color: inherit; }
[data-el="day"]:is([data-is="from"], [data-is="to"], [data-is="both"]) { border-color: currentColor; }
[data-el="day"][data-is="in"] { text-decoration: underline; }
[data-el="day"][aria-current] { font-weight: bold; }
[data-el="day"][aria-disabled="true"] { opacity: .5; }
</style>

<form>
<div data-part="date-range" data-el="date-range">
<p data-el="name">Your stay</p>
<div data-part="field" data-el="from">
<label data-el="label" for="stay-from">Arrival</label>
<input data-el="input" id="stay-from" name="from" type="date" min="2026-01-01" max="2027-12-31" required>
</div>
<div data-part="field" data-el="to">
<label data-el="label" for="stay-to">Departure</label>
<input data-el="input" id="stay-to" name="to" type="date" min="2026-01-01" max="2027-12-31" required>
</div>
<button type="button" data-el="opener" aria-label="Show the calendar">▦</button>
<div data-el="box" popover aria-label="Days of the stay" data-from="end">
<div data-el="top">
<button type="button" data-el="before" aria-label="Month before">‹</button>
<p data-el="month" aria-live="polite"></p>
<button type="button" data-el="after" aria-label="Next month">›</button>
</div>
<table data-el="days" aria-label="Days" data-months="January, February, March, April, May, June, July, August, September, October, November, December" data-title="{month} {year}" data-name="{weekday}, {day} {month} {year}" data-from="{date}, first day" data-to="{date}, last day" data-both="{date}, first and last day" data-today="{date}, today">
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
<div data-el="said" role="status"><p data-el="pick-from">Pick the first day</p><p data-el="pick-to" hidden>Pick the last day</p></div>
</div>
</div>
<button>Book</button>
</form>
<p role="status"></p>

<script type="module">
import './lib/field.js';
import './lib/date-range.js';
import { mount } from './lib/core.js';

mount(document);
document.querySelector('form').addEventListener('submit', e => {
  e.preventDefault();
  const sent = new FormData(e.target);
  document.querySelector('form + [role="status"]').textContent = `Booked from ${sent.get('from')} to ${sent.get('to')}`;
});
</script>
```

### Beside it

[Time field](../parts/time-field.md), [Field](../parts/field.md), [Form](../parts/form.md), [Range slider](../parts/range-slider.md), [Popover](../parts/popover.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: the two fields, the opener; in the box the two buttons of the month and one stop in the days. When the focus leaves the box, it closes |
| `Enter, Space` | on the opener: opens the calendar, with the focus on the first day, or on today. On a day: the first time it is the first day, the second time the last one, and the box closes |
| `Space, F4, Alt+ArrowDown` | in a field: opens the calendar, where the browser would open its own |
| `ArrowLeft, ArrowRight` | in the days: a day back or on |
| `ArrowUp, ArrowDown` | in the days: a week back or on |
| `Home, End` | in the days: the first or the last day of the week |
| `PageUp, PageDown` | in the days: a month back or on. The same number, or the last day of a shorter month |
| `Shift+PageUp, Shift+PageDown` | in the days: a year back or on |
| `Escape` | closes the box, and the fields stay as they were, also after the first of two days. The focus goes back to the opener, or to the field when a key in it opened the box |

- The two fields are native: a person who types needs no calendar at all
- It is heard as a group with its name, and each field with its own
- Each day is read in full, with its weekday, its month and its year, and says if it is the first or the last one
- The days are one stop of the keyboard, for the arrows go through them
- What to do next is said when the first day is picked

## What it is made of

### Elements

- **date-range**: any element round all of it; it is the component, and it is heard as a group
- **name**: optional when the component has `aria-label`: what the days are for
- **from**: the component `field` with a native input `type="date"`: its label, its hint and its error, with all of its contract
- **to**: the same for the last day. Its error stands for a last day that is before the first one too, so its words say both
- **input**: in each of the two. min, max and required as in any date input: the calendar takes min of the first one and max of the last one
- **opener**: optional: a native button with `type="button"` and a name. The library ties it to the box. With no opener the two fields are typed, and the last day is still looked at
- **box**: a native popover (the attribute popover) in the component, with `aria-label`
- **before**: in the box: a native button with a name, for the month before
- **month**: in the box: the library writes the month and the year in it. `aria-live="polite"` makes a change heard
- **after**: in the box: a native button with a name, for the next month
- **days**: in the box: a table with a name. Its attributes have the words, see `takes`
- **weekday**: 7 th in the head of the table, in the order of the week of the app: the first one is the first day of the week. `data-day`: 1 is Monday, 7 is Sunday. The short word stands in it, the whole one in abbr
- **day**: 6 rows of 7 cells, each a td with an empty native button in it
- **said**: optional: round the two lines below; it is heard as they change
- **pick-from**: in it: what to do first, "Pick the first day"
- **pick-to**: in it: what to do next, "Pick the last day", with hidden

#### Takes

- **`data-months`**: on days: the 12 names, from January on, with a comma between them
- **`data-title`**: on days: the words over a month. "{month} {year}" when it is missing
- **`data-name`**: on days: how a day is read aloud. "{weekday} {day} {month} {year}" when it is missing
- **`data-from`, `data-to`, `data-both`, `data-today`**: on days: what is read for the first day, the last one, one day that is both, and today, as "{date}, first day"
- **`data-from="end"`**: on the box, with `data-side`: as in `popover`

#### Layout

`date-range.css`: the two fields share a line, and the button stands at its end. `hang.css`: the place of the box. A month always has the height of six weeks

#### Order

- **from, to**: as one reads
- **before, after**: as one reads

#### The rule

a last day before the first one is not valid, and no form goes out with it. In the calendar the two days may be picked in any order: the earlier one is the first. From right to left the two side arrows change places. No key and no press goes out of min and max. Today is that of the clock of the person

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
- **disabled**: `input:disabled`, or read only; the opener has `aria-disabled`
- **first day**: `day[data-is="from"]`
- **last day**: `day[data-is="to"]`
- **one day**: `day[data-is="both"]`
- **in between**: `day[data-is="in"]`: also while the last day is still looked for
- **today**: `day[aria-current="date"]`
- **off**: `day[aria-disabled="true"]`, out of min and max; before and after when there is no such month
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {from, to}, two days as "2026-12-28", before the calendar writes them. `preventDefault()` leaves the fields as they are. From the box: {open}, and `preventDefault()` keeps it closed. {valid} comes from the fields
- **input, change**: native, and the same two at each field that the calendar changed, when both have their value
- **`sync(part)`**: the app calls it after it writes a value, readOnly or the words in code

### Rules

#### The library never

- makes a node, or a word: the names of months and days are those of the app
- changes a day that a person typed
- writes a first day with no last one
- knows which days are free

#### The library writes

- value on the two inputs, after the second day was picked
- `setCustomValidity()` on the last day, when it is before the first; an error that the app wrote there stays
- the number, value, `aria-label`, `aria-disabled`, `aria-current`, tabindex, hidden and `data-is` on each day; `aria-selected` on its cell
- autofocus on one day, while the box opens
- the text of month
- hidden on pick-from and pick-to
- role group and `aria-labelledby` on the component, role grid and `aria-multiselectable` on days, role dialog and `aria-describedby` on the box, role status on said
- popovertarget, `aria-haspopup`, `aria-expanded` and `aria-disabled` on the opener
- `aria-disabled` on before and after
- what `hang.js` sets on the box: left, top, `data-hangs`

#### When your app draws the state (data-controlled)

with `data-controlled` on the component the app writes the values, the roles, the names and `aria-expanded`, and ties the opener to the box. The library sends `partchange`, and draws the calendar

#### A theme draws

- what `field` asks for, two times
- a sign on the opener, on before and on after
- the first and the last day in a way that differs from those between them, with no colour too
- today in another way than a day that is picked
- a day that is off, quieter than the others
- a focus mark with 3:1 against the ground, also on a day that is picked
- days of 44 by 44 px, 24 px or more when dense; on a window of 320 px they are as wide as there is room

### Status

- **State**: (In progress)
- **Since**: [`68c541a9`](https://github.com/apcanario/toolkit/commit/68c541a9), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.5.0 (2026-12-28)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "From date to date" of docs/plans/ar-17/README.md, and the date picker dialog of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
