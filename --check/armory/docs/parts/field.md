[Inputs and selection](../components.md#inputs-and-selection)

# Field

(Done)

Words or a number that a person types, with its name, a hint, and an error that says how to repair it.

It works, each theme draws it, and no change is planned.

## The component

### Three digits

**Good.** The hint comes before the mistake, and the error says how to repair it. It comes when a person leaves the field, and goes while they type.

field.locker.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div data-part="field" data-el="field">
<label data-el="label" for="locker">Locker</label>
<input data-el="input" id="locker" type="text" inputmode="numeric" pattern="[0-9]{3}" required autocomplete="off">
<p data-el="hint">Three digits, on the door</p>
<p data-el="error" hidden>Write three digits, as 042.</p>
</div>

<script type="module">
import './lib/field.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Field from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py field --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`entry.js`](../try/lib/entry.js)
- [`field.js`](../try/lib/field.js)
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

- A person gives a thing its name, or changes it (Seen in [groovebox src/ui/sheets.tsx](https://github.com/apcanario/groovebox/blob/762b969/src/ui/sheets.tsx): #section-name, with a button "Rename")
- The words of the person are the content (Seen in [rstr src/app/App.tsx](https://github.com/apcanario/rstr/blob/652497f/src/app/App.tsx): `Field()`, a line of the poster, drawn while it is typed)
- A few words are repaired in a small sheet (Seen in [ram www/index.html](https://github.com/apcanario/ram/blob/95a79eb/www/index.html): #act-input, with the label "The words")
- A list gets shorter while a person types (Seen in [wado-ryu site/index.html](https://github.com/apcanario/wado-ryu/blob/5b5b03a/site/index.html): `GlossaryView()`, the search in the glossary)

### Not when

- All good answers are known, and there are up to about seven
  
  **Then: [Choice](../parts/choice.md)**. To pick is faster than to type, and nobody can write it wrong.
- All good answers are known, there are many, and one list with all of them is enough
  
  **Then: [Select](../parts/select.md)**. The browser shows the list, and goes to the letters that one types.
- A person picks one of many from a list that gets shorter under the input
  
  **Then: [Combobox](../parts/combobox.md)**. It has the list, its keys, and the value that goes out. A field alone can make a list on the page shorter.
- There are many of them that go out together, and a wrong one can be out of view
  
  **Then: [Form](../parts/form.md)**. It puts the fields in groups, and has a list of what is wrong with a way to each field.
- It is about the whole form and about no single value
  
  **Then: [Alert](../parts/alert.md)**. An error at one input says that this one is wrong.
- The words look for something and are not kept
  
  **Then: [Search](../parts/search.md)**. It has a button that empties it, and says how much was found.
- It is a short code that came in a message or stands in an app for codes
  
  **Then: [One time code](../parts/one-time-code.md)**. It stands in this component, shows a cell for each character, and takes a paste of all of it.
- A unit or a button that shows the password stands beside the input
  
  **Then: [Field extras](../parts/field-extras.md)**. It stands in this component, round the input, and the rest is the same.
- The value is read most of the time, and changed now and then
  
  **Then: [Edit in place](../parts/edit-in-place.md)**. It stands there as words, and a press makes this part of it.
- It is a file, and more than one can come
  
  **Then: [Upload](../parts/upload.md)**. It has a row for each, and says how far it is.
- It is how many of a thing, and one more or one less is a likely answer
  
  **Then: [Number field](../parts/number-field.md)**. It has a minus and a plus, and stays between the least and the most.
- It is a date
  
  **Then: [Date](../parts/date.md)**. One types the day, or picks it from a month beside the field.
- It is a first and a last day
  
  **Then: [Date range](../parts/date-range.md)**. One calendar picks both, and the last day is not before the first.
- A number is found by ear or by eye, and not known before
  
  **Then: [Dial: number](../parts/dial.md#forms)**. A drag tries many values in one move.
- More or less of something, with no exact number
  
  **Then: [Slider](../parts/slider.md)**. Nobody knows that a sound is at 43.
- There are some names in a list, and each can be written, moved and taken out
  
  **Then: [Edit list](../parts/edit-list.md)**. One field knows no row, no order and no way back for a row that went.
- The words look through things of more than one kind
  
  **Then: [Find all](../parts/find-all.md)**. What fits stands under it in groups, each with its count.

**Other components send you here when**

- A person changes the text first (Rather than [Copy](copy.md): then it is a field; the copy component can stand round it)
- Any words are right, and a list would only help (Rather than [Combobox](combobox.md): words that are no answer are an error here)
- A person knows the number and writes it, in a form (Rather than [Dial](dial.md): a field has a hint and an error, and nobody has to find out that one can drag)
- The values go out together (Rather than [Edit in place](edit-in-place.md): a field is open at once, and its value waits for the button of the form)
- A person knows the name of the thing (Rather than [Facets](facets.md): one word is quicker than groups; a field can also be one of the groups here)
- Nothing fixed stands beside the input (Rather than [Field extras](field-extras.md): it is the same with one element less)
- The words beside it explain something (Rather than [Field extras](field-extras.md): a sentence is a hint and stands under the input)
- A person looks for one thing by its name (Rather than [Filter rail](filter-rail.md): a search is faster than a filter)
- It is one short list, under about 30 lines (Rather than [Find all](find-all.md): all of it is in view: a field over the list makes it shorter)
- A person writes a value, and nothing is looked for (Rather than [Find all](find-all.md): nothing has to stand under it)
- There is one value (Rather than [Form](form.md): its error stands beside it, and a list of one line says the same again)
- It is written with digits and is no number: a phone, a card, a post code, a year of birth (Rather than [Number field](number-field.md): one more is no answer there, and a number loses the zero at its start)
- A person chooses the word and keeps it, as a password (Rather than [One time code](one-time-code.md): it must be hidden, and a password manager fills it; a code is seen and used one time)
- A number that one reads off a card, a bill or a parcel (Rather than [One time code](one-time-code.md): it is long and has spaces that people type, and the phone would offer a code of a message for it)
- The words are the answer, and they are kept (Rather than [Search](search.md): a sign that empties it stands too near to what a person wrote)
- A person knows the value and writes it faster than they find it (Rather than [Select](select.md): a year of birth is four keys, and a list of a hundred lines)
- Only the name is needed, as text (Rather than [Signature](signature.md): a picture of a name cannot be searched or read aloud)
- A person knows the number (Rather than [Slider](slider.md): to hit 1987 on a line of 300 px takes luck)
- One must know what went wrong (Rather than [Stars](stars.md): two stars say that it was bad, and not why. Ask for a word beside them)
- A few sentences are enough (Rather than [Text editor](text-editor.md): a text area asks nothing of the server, and nobody thinks about the form of a short note)
- Each minute is as likely as the next one: when a train left, when a pain began (Rather than [Time field](time-field.md): the native time input alone is enough, and a list of 1,440 times helps nobody)
- Each person needs the words to fill in the field: a format, a limit (Rather than [Help button](help-button.md): its hint is always there, and nobody has to look for it)
- It says what is wrong with a value (Rather than [Tooltip](tooltip.md): an error stays until it is repaired)
- A person looks for one thing by its name (Rather than [Sphere](sphere.md): a search is faster; the ball shows ten names at a time)
- A person looks for one thing by its name (Rather than [Thread](thread.md): a closed year does not show what is in it)
- One value is wrong (Rather than [Alert](alert.md): the words belong to the input: there they are read with it)
- One value in a field is wrong (Rather than [Message to close](message-to-close.md): the words belong to the input, and they are read with it)
- A value is not right (Rather than [Toast](toast.md): the error must stay, beside the value, until it is repaired)
- The answer is written (Rather than [Questions](questions.md): a text needs a field)
- A person types a number (Rather than [Handpan](handpan.md): a form wants a value that one can read and correct)
- The two amounts are exact numbers, such as a width and a height (Rather than [Touch pad](touch-pad.md): a finger is about 40 px wide)

## How to use it

### Your app gives

- A label: always, and always in sight
- The rule: required, pattern, type, or `setCustomValidity()` for a rule of your own
- The words of the hint and of the error, with hidden on the error
- Type, inputmode and autocomplete: they decide which keyboard a phone shows and what it fills in
- Place under the input for the error, so that nothing moves: the theme has it, a page of your own must

Each example runs as you copy it: alone in an empty page, with `lib/` beside it and no theme.

### A rule of your own

**Good.** The browser cannot know which names are taken: the app says it with `setCustomValidity()`, and the rest is the same.

field.own-rule.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div data-part="field" data-el="field">
<label data-el="label" for="team">Name of the team</label>
<input data-el="input" id="team" type="text" required autocomplete="off">
<p data-el="hint">Red Kites and Night Owls are taken</p>
<p data-el="error" hidden>Write a name that no team has.</p>
</div>

<script type="module">
import './lib/field.js';
import { mount } from './lib/core.js';

const input = document.querySelector('[data-el="input"]'), taken = ['red kites', 'night owls'];
// on the input itself, so that the rule is there before the library looks at it. An empty string: it is valid
input.addEventListener('input', () => input.setCustomValidity(taken.includes(input.value.trim().toLowerCase()) ? 'taken' : ''));
mount(document);
</script>
```

**The markup alone, with no script**

field.html:

```html
<div data-part="field" data-el="field">
<label data-el="label" for="day">Day</label>
<input data-el="input" id="day" type="text" inputmode="numeric" pattern="[1-9]|[12][0-9]|3[01]" required value="24" autocomplete="off">
<p data-el="hint">1 to 31</p>
<p data-el="error" hidden>Write 1 to 31.</p>
</div>
```

## Get the most out of it

### Words

- The label is a noun: "Locker"
- The hint says what a good answer looks like, and it stays: "Three digits, on the door"
- The error says what to write: "Write three digits, as 042.", and not "Invalid value"
- The words in an empty input (placeholder) are no label and no hint: they go away at the first letter

### Limits

- None of the nine public apps has a rule in a field yet (required, pattern, setCustomValidity): the error is tried in tests only
- One input with one label: groups of fields and the errors of a whole form are the component form
- No list under it: that is the combobox; no mask. A unit, or a button that shows a password: `field-extras`
- Text of 16 px or more, or iOS zooms into the page: `lib.css` holds it
- Before the script runs the hint is not tied to the input
- The themes are not tested from right to left
- No person has tested it with a screen reader

### An error that does not help

**Not so.** Nothing says what a good code looks like, not before the mistake and not after it.

field.bad-error.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div data-part="field" data-el="field">
<label data-el="label" for="code">Code</label>
<input data-el="input" id="code" type="text" pattern="[A-Z]{2}-[0-9]{4}" required autocomplete="off">
<p data-el="error" hidden>Invalid value.</p>
</div>

<script type="module">
import './lib/field.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Choice](../parts/choice.md), [Slider](../parts/slider.md), [Sheet](../parts/sheet.md), [Form](../parts/form.md), [Help button](../parts/help-button.md), [Field extras](../parts/field-extras.md), [Number field](../parts/number-field.md), [One time code](../parts/one-time-code.md), [Time field](../parts/time-field.md), [Any colour](../parts/any-colour.md), [At name](../parts/at-name.md), [Text editor](../parts/text-editor.md)

## Keys and access

- The label is the name of the input, and a tap on it goes there
- The hint and the error are read with the input
- The error is said when it comes, and the input is heard as not valid
- The theme shows an error in more than its colour: the front check asks for it

## What it is made of

### Elements

- **field**: any element; it is the component
- **input**: input or textarea
- **label**: a label
- **hint**: optional: words that are always there
- **error**: optional: the app's words, hidden while the value is valid

#### Order

- **label, input**: as one reads: the name is over the input or at its left

#### The rule

a native one (required, pattern, type), or the app's own with `setCustomValidity()`. The error shows when the person leaves the field or sends the form, and goes while they type

### States

- **rest**: as it is
- **hover**: `input:hover`
- **focus**: `input:focus-visible`
- **empty**: `input:placeholder-shown`
- **not valid**: `input[aria-invalid="true"]`
- **disabled**: `input:disabled`
- **read only**: `input:read-only`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **input**: native
- **change**: native
- **`partchange`**: {valid}, before the error shows or goes. `preventDefault()` leaves it to the app

### Rules

#### The library never

- has words of its own
- changes what a person typed
- tells of an error while the person still types

#### The library writes

- for on the label, id where one is missing
- `aria-describedby` from the hint and the error that show
- `aria-invalid`, only with an error element
- role alert on the error
- hidden on the error

#### When your app draws the state (data-controlled)

the app writes all of these

#### A theme draws

- label, text, hint and error
- not valid in more than its colour
- place for the error, so that nothing moves
- a focus mark with 3:1 against the ground
- a height of 44 px or more
- text at 4.5:1; 16 px or more in the input (`lib.css` holds it)

### Status

- **State**: (Done)
- **Since**: [`361cd11`](https://github.com/apcanario/toolkit/commit/361cd11), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.1.0 (2026-12-25)

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
