[Inputs and selection](../components.md#inputs-and-selection)

# Time field

(In progress)

A time of the day: typed as in any field, or taken with one press from the times that are free.

It works, but not each theme draws it yet.

## The component

### A pick-up on two days

**Good.** The day changes which times are free, the taken ones are still seen, and a taken one that is typed is refused with words.

time-field.pick-up.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/time-field.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-part="field"] { max-width: 320px; }
[data-el="input"], [data-el="opener"], [data-el="option"] { min-height: 44px; }
[data-el="opener"] { width: 44px; }
[data-el="option"] { padding: 0 10px; border: 1px solid transparent; background: none; color: inherit; }
[data-el="option"][aria-selected="true"] { border-color: currentColor; }
[data-el="option"][aria-disabled="true"] { text-decoration: line-through; opacity: .6; }
</style>

<form>
<p><label>Day <select id="day"><option value="mon">Monday</option><option value="tue">Tuesday</option></select></label></p>
<div data-part="field" data-el="field">
<label data-el="label" for="time">Pick-up</label>
<div data-part="time-field" data-el="time-field">
<input data-el="input" id="time" name="time" type="time" min="08:00" max="12:00" required>
<button type="button" data-el="opener" aria-label="Show the free times">&#9662;</button>
<div data-el="box" popover data-from="end"><div data-el="list"></div></div>
</div>
<p data-el="hint">The bakery is open from 8:00 to 12:00</p>
<p data-el="error" hidden>Choose a free time from 8:00 to 12:00</p>
</div>
<button>Book it</button>
</form>
<p role="status"></p>

<script type="module">
import './lib/field.js';
import './lib/time-field.js';
import { mount } from './lib/core.js';

const day = document.getElementById('day'), time = document.getElementById('time');
// your server says which ones are taken
const TIMES = ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30'], TAKEN = { mon: ['08:30', '10:00'], tue: ['08:00', '09:00', '11:30'] };
const rule = () => time.setCustomValidity(TAKEN[day.value].includes(time.value) ? 'Somebody has this time' : '');
function offer() {
  document.querySelector('[data-el="list"]').innerHTML = TIMES.map(value => `<button type="button" data-el="option" value="${value}"${TAKEN[day.value].includes(value) ? ' aria-disabled="true"' : ''}></button>`).join('');
  rule();
}
// and the field looks again: the same time can be free on the other day
day.addEventListener('change', () => { offer(); time.dispatchEvent(new Event('input', { bubbles: true })); });
// on the way down: the rule is there before the field looks at it
time.addEventListener('input', rule, true);
offer();
mount(document);
document.querySelector('form').addEventListener('submit', e => {
  e.preventDefault();
  document.querySelector('form + [role="status"]').textContent = `Booked: ${day.selectedOptions[0].text}, ${time.value}`;
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Time field from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Field comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py time-field field --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`entry.js`](../try/lib/entry.js)
- [`field.js`](../try/lib/field.js)
- [`hang.js`](../try/lib/hang.js)
- [`letters.js`](../try/lib/letters.js)
- [`time-field.js`](../try/lib/time-field.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)
- [`time-field.css`](../try/lib/time-field.css)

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

- A person books a time, and only some times are offered: a pick-up, a visit, a call (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Time": in our own theme)
- The times come in steps, such as each half hour, and typing them is slower than a press (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Time": takes a time of day, typed or picked, with a step such as 30 minutes)

### Not when

- Each minute is as likely as the next one: when a train left, when a pain began
  
  **Then: [Field](../parts/field.md)**. The native time input alone is enough, and a list of 1,440 times helps nobody.
- It is how long something takes
  
  **Then: [Number field](../parts/number-field.md)**. 45 minutes is a number and not a time of the day.
- A day must be chosen, and not a time
  
  **Then: [Date](../parts/date.md)**. A time has no day.
- There are two or three times to choose from
  
  **Then: [Choice](../parts/choice.md)**. All of them are seen, and one press is enough.
- A first and a last day belong together
  
  **Then: [Date range](../parts/date-range.md)**. It holds the last one behind the first one.

**Other components send you here when**

- A time is asked for, and no day (Rather than [Date](date.md): a day has no hours)

## How to use it

### Your app gives

- The times, as buttons with a value. Leave out what is never offered, and mark with `aria-disabled="true"` what is taken: a person then sees that it exists, and tries another day
- Min, max and step on the input: they hold for what is typed. The box follows them by itself
- New times when the day changes: write the buttons again, also while the box is open
- A `setCustomValidity()` for a taken time that somebody types. The library does not know that it is taken
- A check on the server: two people can take the same time in the same minute

**The markup alone, with no script**

time-field.html:

```html
<div data-part="field" data-el="field">
<label data-el="label" for="pick-up">Pick-up</label>
<div data-part="time-field" data-el="time-field">
<input data-el="input" id="pick-up" name="pick-up" type="time" min="08:00" max="17:00" value="09:30" required>
<button type="button" data-el="opener" aria-label="Show the times"></button>
<div data-el="box" popover data-from="end">
<div data-el="list"><button type="button" data-el="option" value="08:00">08:00</button><button type="button" data-el="option" value="08:30">08:30</button><button type="button" data-el="option" value="09:00">09:00</button><button type="button" data-el="option" value="09:30">09:30</button><button type="button" data-el="option" value="10:00">10:00</button><button type="button" data-el="option" value="10:30" aria-disabled="true">10:30</button><button type="button" data-el="option" value="11:00">11:00</button><button type="button" data-el="option" value="11:30">11:30</button><button type="button" data-el="option" value="12:00">12:00</button><button type="button" data-el="option" value="12:30">12:30</button><button type="button" data-el="option" value="13:00">13:00</button><button type="button" data-el="option" value="13:30">13:30</button><button type="button" data-el="option" value="14:00">14:00</button><button type="button" data-el="option" value="14:30">14:30</button><button type="button" data-el="option" value="15:00">15:00</button><button type="button" data-el="option" value="15:30">15:30</button><button type="button" data-el="option" value="16:00">16:00</button><button type="button" data-el="option" value="16:30">16:30</button><button type="button" data-el="option" value="17:00">17:00</button><button type="button" data-el="option" value="17:30">17:30</button></div>
</div>
</div>
<p data-el="hint">We are open from 8:00 to 17:00</p>
<p data-el="error" hidden>Choose a time from 8:00 to 17:00</p>
</div>
```

## Get the most out of it

### Words

- The label says what happens then: "Pick-up", and not "Time"
- The hint says from when to when, and the time zone when people are in more than one: "We are open from 8:00 to 17:00, in Lisbon"
- The error says which times are right, and not "Not valid"
- Leave the buttons empty, and they are written in the language of the browser, as the field mostly is. Your own words stay as you write them

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- The browser draws its field in 12 or 24 hours by its own settings, and a page cannot read them or change them. The times in the box go by the language of the browser. On a computer where the two are not the same, the box can say 14:30 and the field 2:30 PM
- No time zone, and no change of summer time: the value is what one sees on a clock
- The arrows go in lines and in steps, which a screen reader does not say
- With no script the input works alone, and the button opens nothing
- No person has tested it with a screen reader

### Each minute of an hour

**Not so.** Sixty times in the box: typing is quicker, and one has to look for a minute among all the others.

time-field.bad-minutes.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/time-field.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-part="field"] { max-width: 320px; }
[data-el="input"], [data-el="opener"], [data-el="option"] { min-height: 44px; }
[data-el="opener"] { width: 44px; }
[data-el="option"] { padding: 0 10px; border: 1px solid transparent; background: none; color: inherit; }
[data-el="option"][aria-selected="true"] { border-color: currentColor; }
[data-el="option"][aria-disabled="true"] { text-decoration: line-through; opacity: .6; }
</style>

<div data-part="field" data-el="field">
<label data-el="label" for="left">The train left</label>
<div data-part="time-field" data-el="time-field">
<input data-el="input" id="left" type="time">
<button type="button" data-el="opener" aria-label="Show the times">&#9662;</button>
<div data-el="box" popover><div data-el="list"><button type="button" data-el="option" value="09:00"></button><button type="button" data-el="option" value="09:01"></button><button type="button" data-el="option" value="09:02"></button><button type="button" data-el="option" value="09:03"></button><button type="button" data-el="option" value="09:04"></button><button type="button" data-el="option" value="09:05"></button><button type="button" data-el="option" value="09:06"></button><button type="button" data-el="option" value="09:07"></button><button type="button" data-el="option" value="09:08"></button><button type="button" data-el="option" value="09:09"></button><button type="button" data-el="option" value="09:10"></button><button type="button" data-el="option" value="09:11"></button><button type="button" data-el="option" value="09:12"></button><button type="button" data-el="option" value="09:13"></button><button type="button" data-el="option" value="09:14"></button><button type="button" data-el="option" value="09:15"></button><button type="button" data-el="option" value="09:16"></button><button type="button" data-el="option" value="09:17"></button><button type="button" data-el="option" value="09:18"></button><button type="button" data-el="option" value="09:19"></button><button type="button" data-el="option" value="09:20"></button><button type="button" data-el="option" value="09:21"></button><button type="button" data-el="option" value="09:22"></button><button type="button" data-el="option" value="09:23"></button><button type="button" data-el="option" value="09:24"></button><button type="button" data-el="option" value="09:25"></button><button type="button" data-el="option" value="09:26"></button><button type="button" data-el="option" value="09:27"></button><button type="button" data-el="option" value="09:28"></button><button type="button" data-el="option" value="09:29"></button><button type="button" data-el="option" value="09:30"></button><button type="button" data-el="option" value="09:31"></button><button type="button" data-el="option" value="09:32"></button><button type="button" data-el="option" value="09:33"></button><button type="button" data-el="option" value="09:34"></button><button type="button" data-el="option" value="09:35"></button><button type="button" data-el="option" value="09:36"></button><button type="button" data-el="option" value="09:37"></button><button type="button" data-el="option" value="09:38"></button><button type="button" data-el="option" value="09:39"></button><button type="button" data-el="option" value="09:40"></button><button type="button" data-el="option" value="09:41"></button><button type="button" data-el="option" value="09:42"></button><button type="button" data-el="option" value="09:43"></button><button type="button" data-el="option" value="09:44"></button><button type="button" data-el="option" value="09:45"></button><button type="button" data-el="option" value="09:46"></button><button type="button" data-el="option" value="09:47"></button><button type="button" data-el="option" value="09:48"></button><button type="button" data-el="option" value="09:49"></button><button type="button" data-el="option" value="09:50"></button><button type="button" data-el="option" value="09:51"></button><button type="button" data-el="option" value="09:52"></button><button type="button" data-el="option" value="09:53"></button><button type="button" data-el="option" value="09:54"></button><button type="button" data-el="option" value="09:55"></button><button type="button" data-el="option" value="09:56"></button><button type="button" data-el="option" value="09:57"></button><button type="button" data-el="option" value="09:58"></button><button type="button" data-el="option" value="09:59"></button></div></div>
</div>
</div>
<script type="module">
import './lib/field.js';
import './lib/time-field.js';
import { mount } from './lib/core.js';
mount(document);
</script>
```

### Beside it

[Field](../parts/field.md), [Date range](../parts/date-range.md), [Number field](../parts/number-field.md), [Choice](../parts/choice.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: through the hour and the minutes of the input, and to the button. In the box one stop; when the focus leaves the box, it closes |
| `Enter, Space` | on the button: opens the box, with the focus on the time of the input, on the last one before it, or on the first that is free. On a time: takes it, and the box closes |
| `Space, F4, Alt+ArrowDown` | in the input: opens the box, where the browser would open its own |
| `ArrowRight, ArrowLeft` | in the box: the next time, or the one before; from right to left they change places |
| `ArrowDown, ArrowUp` | in the box: a line down or up; at the ends it stops |
| `Home, End` | in the box: the first and the last time |
| `a digit` | in the box: the next time that begins with it; digits that come soon after each other are one word. "9" finds 09:00 too |
| `Escape` | closes the box, and the time stays as it was. The focus goes back to the button, or to the input when a key in it opened the box |

- The input is native: a phone shows its own wheel, and a screen reader says the hour and the minutes apart
- The box is heard as a list with the name of the field, and each time says if it is chosen or off
- A taken time can be reached by key, and does nothing when it is pressed
- After a time is taken the focus is where it was before the box opened

## What it is made of

### Elements

- **field**: the component `field` round it: its label, its hint and its error, with all of its contract
- **time-field**: any element in the field, round the input, the button and the box; it is the component
- **input**: in it: a native input with `type="time"`. min, max, step and required as in any such input; a step under 60 asks for seconds too. The browser counts the steps from min, or with no min from the first value
- **opener**: a native button with `type="button"` and a name. The library ties it to the box
- **box**: a native popover (the attribute popover) in the component
- **list**: in the box: what holds the times. It takes the name of the label, or its own `aria-label`
- **option**: in the list: a native button with `type="button"`, one for each time that the app offers, from early to late. Its value is the time as "14:30". With no words the library writes them in the language of the browser: "14:30" or "2:30 PM". `aria-disabled="true"` on one that is taken

#### Takes

- **`--times`**: a CSS property on the list: how many times stand in a line. 4 when it is missing; 2 or 4 keep the full hours under each other
- **`data-from="end"`**: on the box, with `data-side`: as in `popover`

#### Layout

`time-field.css`: the input takes the room that the button leaves, and the times stand in lines of four. `hang.css`: the place of the box; with more times than room it scrolls

#### Order

- **input, opener**: as one reads: the button is after the time

#### The rule

the value is that of the native input: it goes with the form under its name, a reset brings the first one back, and what a person types is judged and never changed. So a time that is not in the box can be typed, when min, max and step allow it. The box offers nothing that the input would refuse. min later than max is a night: from 22:00 to 06:00. With no time in the box it does not open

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
- **chosen**: `option[aria-selected="true"]`: the time of the input
- **off**: `option[aria-disabled="true"]`: taken, or not allowed by min, max and step
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {value}, the time as "14:30", before the box writes it. `preventDefault()` leaves the field as it is. From the box: {open}, and `preventDefault()` keeps it closed. {valid} comes from the field
- **input, change**: native, and the same two after a time was taken from the box
- **`sync(part)`**: the app calls it after it writes value, min, max, step or readOnly in code

### Rules

#### The library never

- makes a node
- changes or rounds a time that a person typed
- chooses between 12 and 24 hours: the browser of the person does
- knows which times are free
- knows a time zone: write it in the hint

#### The library writes

- value on the input, after a time was taken
- the words of an option that has none
- role listbox and `aria-labelledby` on the list; role option, `aria-selected`, `aria-disabled`, `data-out` and tabindex on the options
- autofocus on one option, while the box opens
- popovertarget, `aria-haspopup`, `aria-expanded` and `aria-disabled` on the opener
- what `hang.js` sets on the box: left, top, `data-hangs`

#### When your app draws the state (data-controlled)

with `data-controlled` on the component the app writes the value, the words, the roles, `aria-selected`, `aria-disabled` and `aria-expanded`, and ties the button to the box. The library sends `partchange`, moves the focus and writes tabindex

#### A theme draws

- what `field` asks for
- a sign on the button
- the chosen time in more than its colour
- a time that is off, told from the others with no colour too
- a focus mark with 3:1 against the ground, also on the chosen time
- times of 44 px or more in height, 24 or more when dense
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`f38344f6`](https://github.com/apcanario/toolkit/commit/f38344f6), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.5.0 (2026-12-28)

**Where it comes from**

The line "Time" of docs/plans/ar-17/README.md, and the pattern listbox of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
