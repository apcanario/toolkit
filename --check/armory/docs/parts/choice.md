[Inputs and selection](../components.md#inputs-and-selection)

# Choice

(Done)

A few named values, all in sight: a person picks one of them, or some of them, and it counts at once or goes with a form.

It works, each theme draws it, and no change is planned.

## The component

### One of three, and some of three

**Good.** Both kinds on one page: with the first a tap takes the place of the one before, with the second each tap stands for itself.

choice.walk.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<style>
/* a theme draws the state. With no theme this line does */
:is([aria-checked="true"], [aria-pressed="true"]) { font-weight: bold; box-shadow: inset 0 0 0 2px; }
</style>

<div data-part="choice" data-el="choice" aria-label="Length">
<button type="button" data-el="item" value="short">Short</button>
<button type="button" data-el="item" value="middle" aria-checked="true">Middle</button>
<button type="button" data-el="item" value="long">Long</button>
</div>
<div data-part="choice" data-el="choice" data-many aria-label="On the way">
<button type="button" data-el="item" value="hills">Hills</button>
<button type="button" data-el="item" value="water" aria-pressed="true">Water</button>
<button type="button" data-el="item" value="shade">Shade</button>
</div>
<p>A middle walk with water.</p>

<script type="module">
import './lib/choice.js';
import { mount } from './lib/core.js';

const [length, way] = document.querySelectorAll('[data-part="choice"]');
let long = 'middle';
const has = new Set(['water']), say = () => { document.querySelector('p').textContent = `A ${long} walk${has.size ? ` with ${[...has].join(' and ')}` : ''}.`; };
length.addEventListener('partchange', e => { long = e.detail.value; say(); });
// with data-many each item says on or off
way.addEventListener('partchange', e => { if (e.detail.on) has.add(e.detail.value); else has.delete(e.detail.value); say(); });
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Choice from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py choice --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`choice.js`](../try/lib/choice.js)
- [`lib.css`](../try/lib/lib.css)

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

- One of two to seven short values is on, and the others stay in sight (Seen in [esc index.html](https://github.com/apcanario/esc/blob/070c8f4/index.html): #mode, Listen, Play or Breathe, with `data-part="choice"`)
- Some of them can be on at the same time (Seen in [esc index.html](https://github.com/apcanario/esc/blob/070c8f4/index.html): #amb, "Ambient sounds", with `data-part="choice"` and `data-many`)
- A list is made shorter by group, level or form (Seen in [wado-ryu site/index.html](https://github.com/apcanario/wado-ryu/blob/5b5b03a/site/index.html): the FilterPill rows of `KumiteDrillsLibrary()`, where the first pill of a row is "All")
- A setting has two values, and each has a name of its own (Seen in [rstr src/app/App.tsx](https://github.com/apcanario/rstr/blob/652497f/src/app/App.tsx): modeRow, Light or Dark)
- A form asks for one of a few short values, or for some of them, and sends them (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Choice in a row (segmented control)": its value does not go out with a form)

### Not when

- They stand in a column beside what they are about, and each has a second line
  
  **Then: [List to select](../parts/list-to-select.md)**. A button of a choice has room for one or two words, and an arrow chooses at once.
- It is only on or off
  
  **Then: [Switch](../parts/switch.md)**. "On" and "Off" as two buttons take two places to say one thing.
- A panel under it changes with it
  
  **Then: [Tabs](../parts/tabs.md)**. With tabs a screen reader hears that there is a panel, and its name.
- The values are steps of one amount, from less to more, and there are more than five
  
  **Then: [Slider](../parts/slider.md)**. A person drags to a place and does not read ten words.
- The things come in the order of time, in rows of the same steps
  
  **Then: [Step grid](../parts/step-grid.md)**. There one stroke draws over many, and a mark shows what plays now.
- It is on or off, and it waits for the next bar of the music
  
  **Then: [Queued switch](../parts/queued-switch.md)**. A choice counts at once.
- The items are small pictures, and the chosen one shows large
  
  **Then: [Gallery](../parts/gallery.md)**. It is this choice with the large place, its words and its link.
- A tap opens the thing or starts it
  
  **Then: [Card](../parts/card.md)**. Nothing stays chosen then: it is a link or a button on a card.
- A person picks a place on a plan or in a picture: a seat, a point of a map
  
  **Then: Nothing here**. The items stand in a row and have no place of their own.
- One of some named values waits for the next bar of the music
  
  **Then: Nothing here**. The queued switch knows on and off only. The app shows what waits, and refuses the change of the choice until the bar is there.
- There are more than about seven, or the list grows
  
  **Then: [Select](../parts/select.md)**. The component shows all of them and has no way to fold or scroll.
- Some of them can be on, and each needs a line of words
  
  **Then: [Checkbox](../parts/checkbox.md)**. A button in a row has room for one or two words.
- A form must have an answer, and none is chosen at the start
  
  **Then: [Radio](../parts/radio.md)**. Radios have required, and the browser stops the form; a choice has no error of its own.
- A long list gets short with some groups of choices at the same time
  
  **Then: [Facets](../parts/facets.md)**. It says at each choice how many are left, before the tap.
- Five or more groups are on or off over one picture, and the row must stay one line of a phone
  
  **Then: [Filter rail](../parts/filter-rail.md)**. It shows a small mark for each, and the names and counts in a list that opens.

**Other components send you here when**

- One of some buttons stays chosen (Rather than [Button](button.md): a person must hear how many there are and which one it is)
- One of them stays chosen (Rather than [Button group](button-group.md): a person must hear which one it is, and its value can go out with a form)
- One of some values stays chosen (Rather than [Toolbar](toolbar.md): a person must hear how many there are and which one it is, and there an arrow chooses)
- There are a few colours, and no other one is right (Rather than [Any colour](any-colour.md): all of them are in sight, and one press is enough)
- A few short values stand beside each other, and each acts at once (Rather than [Checkbox](checkbox.md): a box and its words need a line of their own)
- There are up to about seven answers (Rather than [Combobox](combobox.md): all of them are in sight, and one tap is enough)
- Nearly all take the same few spans: today, this week, this month (Rather than [Date range](date-range.md): one press is enough. Put this component behind the last answer, "Other days")
- There are two to five steps, and each has a name (Rather than [Dial](dial.md): a knob hides the names of the places that it is not on)
- There is one group with two to five choices (Rather than [Facets](facets.md): a sheet, chips and a line with a number are too much for one tap)
- All good answers are known, and there are up to about seven (Rather than [Field](field.md): to pick is faster than to type, and nobody can write it wrong)
- There are three or four groups and nothing else to filter (Rather than [Filter rail](filter-rail.md): all of them have room as buttons, and one tap less)
- It is about units, a currency or a country (Rather than [Language](language.md): the words stay in the same language, and nothing has to hold the place)
- One of the next three days is right (Rather than [Month](month.md): all of them are in sight, with their names)
- A few words are turned on and off over a list (Rather than [Multiselect](multiselect.md): one tap each, and one sees at once which are on)
- There are five answers or less (Rather than [Number field](number-field.md): all of them are in view, with one press for each)
- It is one of some named values, and it can count at once (Rather than [Queued switch](queued-switch.md): this component knows on and off only)
- The values are short, stand beside each other and act at once (Rather than [Radio](radio.md): it is the same group with less place, and a tap acts now; radios have room for words, and `required`)
- There are five spans or less, and each has a name (Rather than [Range slider](range-slider.md): "under 20 €" is one press)
- There are two to about seven answers, and they fit on the page (Rather than [Select](select.md): all of them are in sight, and one tap is enough)
- There are two to five steps, and each has a name (Rather than [Slider](slider.md): then all names are in sight, and one tap is enough)
- The two values have names of their own (Rather than [Switch](switch.md): "Light" and "Dark": nobody can say which of them is "on")
- There are up to about seven answers (Rather than [Tag field](tag-field.md): with `data-many` all of them are in sight, one tap each, and a form sends them too)
- A person can also choose "as the system" (Rather than [Theme](theme.md): three answers do not fit in a button that turns)
- There are two or three times to choose from (Rather than [Time field](time-field.md): all of them are seen, and one press is enough)
- It sets a value and shows no panel (Rather than [Tabs](tabs.md): one of many with no panel is a radio group)
- One of them stays chosen (Rather than [Card](card.md): a card has no state that says which of them it is. The items of a choice can hold a picture)
- It sets a value (Rather than [Tiles](tiles.md): an open panel is no value, and a value that a second tap takes away surprises)
- There are two to seven short values, side by side (Rather than [List to select](list-to-select.md): they need no column of their own)
- One of the lines is chosen, as a setting (Rather than [Row](row.md): `aria-current` says where a person is, and not what they picked)
- A person turns filters on and off in one row (Rather than [Tag](tag.md): all of them stay in view there; a tag that is taken away is gone)
- It picks some things for a next step (Rather than [Tick row](tick-row.md): many of a set that a button then uses are choices)
- The choice sets a colour or a size of the thing (Rather than [Gallery](gallery.md): that is a value; let the listener change the picture)
- The thing has a few good places, as the four corners (Rather than [Handles](handles.md): one press on a name is quicker than a drag, and each result is a good one)
- One picks one of the pictures, and it stays chosen (Rather than [Picture dictionary](picture-dictionary.md): here a tap shows a sign and chooses nothing)
- The page says right or wrong (Rather than [Questions](questions.md): a person must choose an answer then, and the app must know the right one)
- The fields are choices that stay (Rather than [Bands](bands.md): a hit is not a choice: nothing stays chosen)
- The fields are choices of a form (Rather than [Handpan](handpan.md): a hit is not a choice: nothing stays chosen)
- The places are answers of a form (Rather than [Radar](radar.md): a ring round a list of answers says that they repeat, and they do not)
- It is one group of things with no order in time (Rather than [Step grid](step-grid.md): a grid of one row says that the third one comes after the second)
- The lanes are commands or answers (Rather than [Touch pad](touch-pad.md): a lane hears a finger that slides through; a command wants one clear tap)

## How to use it

### Your app gives

- A name for the group (`aria-label`, or `aria-labelledby` with the heading over it)
- Two or more buttons with a value and a word
- Which one is chosen at the start: `aria-checked="true"`, or with `data-many` `aria-pressed="true"` on each
- `data-many` on the component, when more than one can be on
- What the value does, in the listener of `partchange`. A tap on the one that is chosen already sends nothing
- In a form: a textarea in the component with a name, with hidden, and with the value of the start. On the server read some of many with `getAll()`

Each example runs as you copy it: alone in an empty page, with `lib/` beside it and no theme.

### A parcel, in a form

**Good.** What is on goes out with the form under its name, and the reset brings the first ones back.

choice.parcel.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<style>
/* a theme draws the state. With no theme this line does */
:is([aria-checked="true"], [aria-pressed="true"]) { font-weight: bold; box-shadow: inset 0 0 0 2px; }
</style>

<form>
<p id="when">Bring it</p>
<div data-part="choice" data-el="choice" aria-labelledby="when">
<button type="button" data-el="item" value="morning">Morning</button>
<button type="button" data-el="item" value="noon" aria-checked="true">Noon</button>
<button type="button" data-el="item" value="evening">Evening</button>
<textarea data-el="value" name="when" autocomplete="off" hidden>noon</textarea>
</div>
<p id="with">With it</p>
<div data-part="choice" data-el="choice" data-many aria-labelledby="with">
<button type="button" data-el="item" value="card">A card</button>
<button type="button" data-el="item" value="ribbon">A ribbon</button>
<textarea data-el="value" name="with" autocomplete="off" hidden></textarea>
</div>
<button>Send</button> <button type="reset">As it was</button>
</form>
<p role="status"></p>

<script type="module">
import './lib/choice.js';
import { mount } from './lib/core.js';

mount(document);
document.querySelector('form').addEventListener('submit', e => {
  e.preventDefault();
  // one entry for each value that is on; get() for one of many
  const sent = new FormData(e.target);
  document.querySelector('[role="status"]').textContent = `Sent: ${[sent.get('when'), ...sent.getAll('with')].join(', ')}`;
});
</script>
```

**The markup alone, with no script**

choice.html:

```html
<div data-part="choice" data-el="choice" aria-label="Level">
<button type="button" data-el="item" value="low">Low</button>
<button type="button" data-el="item" value="mid" aria-checked="true">Mid</button>
<button type="button" data-el="item" value="high">High</button>
</div>
<div data-part="choice" data-el="choice" data-many aria-label="Sounds">
<button type="button" data-el="item" value="rain" aria-pressed="true">Rain</button>
<button type="button" data-el="item" value="wind">Wind</button>
<button type="button" data-el="item" value="sea" aria-pressed="true">Sea</button>
</div>
```

## Get the most out of it

### Words

- One or two words for a value, of the same kind: "Low, Mid, High", and not "Low, Loud, On"
- The name of the group is a noun, and it is not said again in each item
- The item that takes a filter away is the first one, and its word is "All"

### Limits

- It sends nothing with a form when it has no textarea with a name
- It knows no `required` and shows no error: begin with one that is chosen, or take `radio`
- Before the script runs, or with none, a form sends the values of the start, and those of many in one entry
- With one of many a person cannot take the choice back to none: write an item for it, such as "All" or "None". A row of filters where a second tap lets go needs `data-many`
- The items stand in one row or break into rows as the theme says: nothing scrolls
- Before the script runs the items are plain buttons with no state that one hears
- The themes are not tested from right to left
- No person has tested it with a screen reader

### On and off as two values

**Not so.** One thing that is on or off is a switch: here a person reads three words to learn one.

choice.bad-on-off.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<style>
/* a theme draws the state. With no theme this line does */
[aria-checked="true"] { font-weight: bold; box-shadow: inset 0 0 0 2px; }
</style>

<p id="wind">Sound of the wind</p>
<div data-part="choice" data-el="choice" aria-labelledby="wind">
<button type="button" data-el="item" value="on">On</button>
<button type="button" data-el="item" value="off" aria-checked="true">Off</button>
</div>

<script type="module">
import './lib/choice.js';
import { mount } from './lib/core.js';

// one switch with the name "Sound of the wind" says the same
mount(document);
</script>
```

### Beside it

[List to select](../parts/list-to-select.md), [Radio](../parts/radio.md), [Tag](../parts/tag.md), [Switch](../parts/switch.md), [Tabs](../parts/tabs.md), [Slider](../parts/slider.md), [Step grid](../parts/step-grid.md), [Any colour](../parts/any-colour.md)

## Keys and access

| Key | What it does |
|---|---|
| `arrows` | the next item, round the end; they pass over an item that is off. One of many: the item is chosen too |
| `Home, End` | the first and the last item |
| `Tab` | one stop for one of many; each item for many |

- One of many is heard as radio buttons with the name of the group and "2 of 3"
- For one of many the keyboard stops one time at the group, and a move to an item chooses it too: do not start slow or loud work with it
- With `data-many` each item is a stop and is heard as pressed or not
- A nav cannot be the component: its own role stays, and nobody hears a group of radio buttons. Take a div

## What it is made of

### Elements

- **choice**: any element; it is the component, named by `aria-label` or `aria-labelledby`. `data-many`: many of the items
- **item**: a button, 2 or more; its value is `value`, `data-value`, id or its words

#### Takes

- **`--choice-move`**: how the colours of an item change, as a transition of background-color, color and border-color: of the theme
- **`data-el="value"`**: optional: a textarea in the component, with a name and with hidden: what is chosen then goes out with the form. One value on each line, the same as the state at the start; when it is empty the library writes the state into it. A value has no line break. With no name, or with none of it, the component sends nothing

#### Order

- **item**: left to right: low before high. What does not fit goes on in the next line

#### The rule

the value and the state say the same. After a reset, or when the app wrote the value and called `sync(el)`, the items follow the value; when the app wrote the state, the value follows the items. A value that no item has is taken away; while there are no items at all it waits for them, and is sent. An item that is off and chosen is sent, for one sees it chosen; a component that sends nothing has `disabled` on the textarea, or on the fieldset round it

### States

- **rest**: as it is
- **hover**: `item:hover`
- **focus**: `item:focus-visible`
- **pressed**: `item:active`
- **chosen**: `item[aria-checked="true"]`, with `data-many` `item[aria-pressed="true"]`
- **disabled**: `item:disabled`, `item[aria-disabled="true"]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {value, on, item}, before the change. `preventDefault()` leaves the state to the app
- **change**: native, at the textarea, when the value is there: after a tap or a key
- **formdata**: native, at the form: the library puts one entry for each value in the place of the lines, so `get(name)` gives the one of many, and `getAll(name)` all of them. With nothing chosen there is no entry, as with native radios and checkboxes

### Rules

#### The library never

- moves or makes a thumb: a front end draws it from `aria-checked`
- tells a segmented drawing from chips: that is the front end's class

#### The library writes

- role radiogroup or group
- role radio on the items
- `aria-checked` or `aria-pressed`
- tabindex on the items, one of many only
- the value, and `autocomplete="off"` on the textarea

#### When your app draws the state (data-controlled)

the app writes the roles, `aria-checked` or `aria-pressed`, tabindex and the value; the library sends `partchange`, moves the focus, and puts one entry for each value into the form

#### A theme draws

- each state above in each mode; chosen differs in more than its colour
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (Done)
- **Since**: [`361cd11`](https://github.com/apcanario/toolkit/commit/361cd11), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.4.0 (2026-12-28)
- Version 0.1.0 (2026-12-25)

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
