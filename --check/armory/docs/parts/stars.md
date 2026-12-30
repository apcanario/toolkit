[Inputs and selection](../components.md#inputs-and-selection)

# Stars

(In progress)

One to five stars: a person gives them, or reads what others gave.

It works, but not each theme draws it yet.

## The component

### Stars for a bread, and those of others

**Good.** One press gives them, the words say what was given, and one can take them back.

stars.bread.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/stars.css">
<style>button, a { min-height: 44px; font: inherit; } a { display: inline-flex; align-items: center; } [data-el="item"] { width: 44px; height: 44px; } [data-el="item"]::before { content: "☆"; font-size: 28px; } [data-el="item"]:has(:checked)::before, [data-el="item"]:has(~ [data-el="item"] :checked)::before { content: "★"; } [data-el="item"]:has(:focus-visible) { outline: 2px solid; } [data-el="line"] { max-width: 280px; min-height: 44px; } [data-kind="shown"] { gap: 12px; }</style>

<h2>Rye bread</h2>
<div data-part="stars" data-el="stars" data-kind="shown" data-at="4.3"><span data-el="score">4.3 of 5</span><a data-el="votes" href="#opinions">128 opinions</a></div>
<fieldset data-part="stars" data-el="stars">
<legend data-el="label">How was the rye bread?</legend>
<div data-el="row"><label data-el="item"><input data-el="box" type="radio" name="rye" value="1"><span data-el="words">1 star: poor</span></label><label data-el="item"><input data-el="box" type="radio" name="rye" value="2"><span data-el="words">2 stars: weak</span></label><label data-el="item"><input data-el="box" type="radio" name="rye" value="3"><span data-el="words">3 stars: fair</span></label><label data-el="item"><input data-el="box" type="radio" name="rye" value="4" checked><span data-el="words">4 stars: good</span></label><label data-el="item"><input data-el="box" type="radio" name="rye" value="5"><span data-el="words">5 stars: very good</span></label></div>
<div data-el="line"><output data-el="says" data-none="No stars yet">4 stars: good</output><button type="button" data-part="button" data-kind="quiet" data-el="clear">Take back</button></div>
</fieldset>

<script type="module">
import './lib/stars.js';
import { mount } from './lib/core.js';

mount(document);
document.querySelector('fieldset').addEventListener('change', () => console.log('to keep:', document.querySelector('[name="rye"]:checked')?.value ?? 'none'));
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Stars from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py stars --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`entry.js`](../try/lib/entry.js)
- [`said.js`](../try/lib/said.js)
- [`stars.js`](../try/lib/stars.js)
- [`lib.css`](../try/lib/lib.css)
- [`stars.css`](../try/lib/stars.css)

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

- People say in one press how good a thing was, and others read it before they buy (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Stars": for shops)
- A list shows how well each thing did, with a number that one can compare (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Stars": gives or shows a score with a row of stars)

### Not when

- The answers are no steps from bad to good
  
  **Then: [Radio](../parts/radio.md)**. A star says more or less of one thing, and nothing else.
- It is yes or no
  
  **Then: [Switch field](../parts/switch-field.md)**. Five steps ask for an answer that nobody has.
- One must know what went wrong
  
  **Then: [Field](../parts/field.md)**. Two stars say that it was bad, and not why. Ask for a word beside them.
- It is how hard a task is, or how sure a value
  
  **Then: [Role rows](../parts/role-rows.md)**. Stars are heard as praise.

## How to use it

### Your app gives

- The question, and five names from bad to good
- The score and how many gave one: the library counts nothing
- What becomes of the stars, where they go out
- One vote for each person, checked on the server

**The markup alone, with no script**

stars.html:

```html
<fieldset data-part="stars" data-el="stars">
<legend data-el="label">How was the rye bread?</legend>
<div data-el="row"><label data-el="item"><input data-el="box" type="radio" name="rye" value="1"><span data-el="words">1 star: poor</span></label><label data-el="item"><input data-el="box" type="radio" name="rye" value="2"><span data-el="words">2 stars: weak</span></label><label data-el="item"><input data-el="box" type="radio" name="rye" value="3"><span data-el="words">3 stars: fair</span></label><label data-el="item"><input data-el="box" type="radio" name="rye" value="4" checked><span data-el="words">4 stars: good</span></label><label data-el="item"><input data-el="box" type="radio" name="rye" value="5"><span data-el="words">5 stars: very good</span></label></div>
<div data-el="line"><output data-el="says" data-none="No stars yet">4 stars: good</output><button type="button" data-part="button" data-kind="quiet" data-el="clear">Take back</button></div>
</fieldset>
<div data-part="stars" data-el="stars" data-kind="shown" data-at="4.3"><span data-el="score">4.3 of 5</span><a data-el="votes" href="#opinions">128 opinions</a></div>
<div data-part="stars" data-el="stars" data-kind="shown" data-small data-at="4.3"><span data-el="score">4.3<span data-el="words"> of 5 stars</span></span></div>
```

## Get the most out of it

### Words

- The question names the thing: "How was the rye bread?"
- Each star has a number and a word: "4 stars: good"
- A score says of how many: "4.3 of 5", and who gave it: "128 opinions"

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- Always five stars. A scale of ten is a slider, or a field
- Nobody gives half a star; half of one is only shown
- No error of its own: with required the browser shows one, in its own words
- With no script the stars can be given, and the words under them stay as they are in the markup
- No person has tested it with a screen reader

### Numbers with no word

**Not so.** "Rating" does not say of what, and who hears "1" does not know if it is the best or the worst.

stars.bad-names.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/stars.css">
<style>button, a { min-height: 44px; font: inherit; } a { display: inline-flex; align-items: center; } [data-el="item"] { width: 44px; height: 44px; } [data-el="item"]::before { content: "☆"; font-size: 28px; } [data-el="item"]:has(:checked)::before, [data-el="item"]:has(~ [data-el="item"] :checked)::before { content: "★"; } [data-el="item"]:has(:focus-visible) { outline: 2px solid; } [data-el="line"] { max-width: 280px; min-height: 44px; } [data-kind="shown"] { gap: 12px; }</style>

<fieldset data-part="stars" data-el="stars">
<legend data-el="label">Rating</legend>
<div data-el="row"><label data-el="item"><input data-el="box" type="radio" name="rye" value="1"><span data-el="words">1</span></label><label data-el="item"><input data-el="box" type="radio" name="rye" value="2"><span data-el="words">2</span></label><label data-el="item"><input data-el="box" type="radio" name="rye" value="3"><span data-el="words">3</span></label><label data-el="item"><input data-el="box" type="radio" name="rye" value="4" checked><span data-el="words">4</span></label><label data-el="item"><input data-el="box" type="radio" name="rye" value="5"><span data-el="words">5</span></label></div>
<div data-el="line"><output data-el="says" data-none="0">4</output><button type="button" data-part="button" data-kind="quiet" data-el="clear">Take back</button></div>
</fieldset>
<div data-part="stars" data-el="stars" data-kind="shown" data-at="4.3"><span data-el="score">4.3</span></div>

<script type="module">
import './lib/stars.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Radio](../parts/radio.md), [Choice](../parts/choice.md), [Slider](../parts/slider.md), [Large number](../parts/large-number.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: one stop, at the chosen star or at the first; then the button that takes them back |
| `ArrowRight, ArrowDown` | native: one star more; after the fifth the first. From right to left ArrowRight gives one less |
| `ArrowLeft, ArrowUp` | native: one star less; before the first the fifth. From right to left ArrowLeft gives one more |
| `Space` | native: takes the star that has the focus, when none is chosen |
| `Enter, Space` | on the button: takes the stars back, and the focus goes to the first star |

- The stars to give are radio buttons with names, and one stop of the keyboard
- A score is heard as its number in words; the drawing is not heard
- The way back is a button with words, for a second press on a star is a thing that nobody finds
- A full star has another form than an empty one

## What it is made of

### Elements

- **stars**: to give: a fieldset. To show: any element with `data-kind="shown"`. It is the component
- **label**: to give: the legend, a question
- **row**: to give: round the five
- **item**: in row: a label, one for each star, from one to five
- **box**: in item: a native input of the type radio, first in it. All five have one name, and the values 1 to 5
- **words**: in item: its name, "4 stars: good". In a small score: what one hears after the number. Heard and not seen
- **line**: to give: under the row, round says and clear
- **says**: to give: a native output. It shows the words of the one that is chosen
- **clear**: optional, to give: a native button with `type="button"` that takes the stars back
- **score**: to show: the number in words, "4.3 of 5"
- **votes**: optional, to show: who gave them, "128 opinions", as a native link or as words

#### Takes

- **`data-kind="shown"`**: on the component: a score to read, which takes no key and no press
- **`data-at`**: with `data-kind="shown"`: the score as a number, "4.3". With none no star is full
- **`data-small`**: with `data-kind="shown"`: one star beside the number, for a row of a list
- **`data-none`**: on says: the words when nothing is chosen, "No stars yet"

#### Layout

`stars.css`: the five in a row with no gap, the radio over all of its star, and under them the words and the way back

#### Order

- **row, line**: as one reads: the words of the choice are under the stars

#### The rule

the value is that of native radios: it goes with the form, required asks for it, a reset brings the first one back. Whole stars alone are given, and a part of a star is only shown: a score of 4.3 fills three tenths of the fifth star. The number always stands beside a score in words

### States

- **rest**: as it is
- **hover**: `item:hover`, and those before it; `votes:hover`
- **focus**: `box:focus-visible`, `clear:focus-visible`, `votes:focus-visible`
- **pressed**: `item:active`, and those before it; `votes:active`
- **empty**: no box is checked
- **chosen**: `box:checked`, and those before it
- **disabled**: the fieldset is disabled
- **shown**: `[data-kind="shown"]`
- **small**: `[data-kind="shown"]``[data-small]`
- **no score**: `[data-kind="shown"]` with no `data-at`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **input, change**: native, and the same two after the stars were taken back
- **`partchange`**: {value: ""}, before the stars are taken back. `preventDefault()` keeps them
- **`sync(part)`**: the app calls it after it writes checked in code

### Rules

#### The library never

- makes a node
- counts votes, or works out the middle of them
- rounds a score
- takes a star back when one presses it a second time

#### The library writes

- the words of says
- hidden on clear
- checked on a box, when the stars are taken back
- `--whole` and `--piece` on a score: the full stars, and how much of the next one

#### When your app draws the state (data-controlled)

with `data-controlled` on the component the app writes checked, the words and hidden, and the two numbers of a score. The library sends `partchange` when a person takes the stars back

#### A theme draws

- a star that is chosen, told from one that is not with no colour
- the stars up to the hand
- a place of 44 by 44 px or more for each star, 24 or more when dense, with nothing between two
- a score as five stars, or as one when it is small, with 3:1 against the ground
- a focus mark with 3:1 against the ground
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`def5ec2a`](https://github.com/apcanario/toolkit/commit/def5ec2a), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

The line "Stars" of docs/plans/ar-17/README.md, and the radio group for a rating of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
