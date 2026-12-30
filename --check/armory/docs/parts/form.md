[Inputs and selection](../components.md#inputs-and-selection)

# Form

(In progress)

Many fields that go out together, in groups, with a list at the top of what is missing or wrong.

It works, but not each theme draws it yet.

## The component

### A new customer

**Good.** One sees before the first field what must be filled in, and each line of the list says what to write and leads there.

form.customer.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/form.css">

<form data-part="form" data-el="form" aria-label="New customer">
<div data-el="errors" hidden>
<h2 data-el="heading">Not saved: some answers are missing or wrong</h2>
<ul data-el="list">
<li data-el="line" hidden><a data-el="to" href="#c-firm">Name: write the name of the firm</a></li>
<li data-el="line" hidden><a data-el="to" href="#c-mail">Email: write the whole address, with its @</a></li>
<li data-el="line" hidden><a data-el="to" href="#c-days">Days to pay: choose a number</a></li>
</ul>
</div>
<p data-el="note">Fill in each field that does not say “optional”.</p>
<fieldset data-el="group">
<legend data-el="name">The firm</legend>
<div data-el="fields" data-columns="2">
<div data-part="field" data-el="field"><label data-el="label" for="c-firm">Name</label><input data-el="input" id="c-firm" name="firm" type="text" required autocomplete="organization"><p data-el="error" hidden>Write the name of the firm</p></div>
<div data-part="field" data-el="field"><label data-el="label" for="c-tax">Tax number <span data-el="mark">(optional)</span></label><input data-el="input" id="c-tax" name="tax" type="text" autocomplete="off"></div>
</div>
</fieldset>
<fieldset data-el="group">
<legend data-el="name">Its invoices</legend>
<div data-el="fields" data-columns="2">
<div data-part="field" data-el="field"><label data-el="label" for="c-mail">Email</label><input data-el="input" id="c-mail" name="mail" type="email" required autocomplete="email"><p data-el="hint">Each invoice goes there</p><p data-el="error" hidden>Write the whole address, with its @</p></div>
<div data-part="select" data-el="select"><label data-el="label" for="c-days">Days to pay</label><select data-el="input" id="c-days" name="days" required><option value="">Choose</option><option>14</option><option>30</option><option>60</option></select><p data-el="error" hidden>Choose a number of days</p></div>
</div>
</fieldset>
<button data-part="button" data-el="send">Save the customer</button>
</form>
<p role="status"></p>

<script type="module">
import './lib/field.js';
import './lib/select.js';
import './lib/form.js';
import { mount } from './lib/core.js';

mount(document);
// it comes only when each answer is right. An app sends the answers to its server here; when that says no:
// input.setCustomValidity('…'), and then look(form) from ./lib/form.js
document.querySelector('form').addEventListener('submit', e => {
  e.preventDefault();
  document.querySelector('[role="status"]').textContent = `Saved: ${new FormData(e.target).get('firm')}`;
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Form from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Field and Select come too: the examples have them. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py form field select --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`entry.js`](../try/lib/entry.js)
- [`field.js`](../try/lib/field.js)
- [`form.js`](../try/lib/form.js)
- [`select.js`](../try/lib/select.js)
- [`lib.css`](../try/lib/lib.css)
- [`form.css`](../try/lib/form.css)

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

- A record has more fields than one sees at once, and a wrong one can stand out of view (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Form: groups, columns, list of errors": arranges fields, groups, help and errors so that a form is quick to fill in)
- Some fields must be filled in and some need not (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Form: groups, columns, list of errors": required or optional marks)

### Not when

- There is one value
  
  **Then: [Field](../parts/field.md)**. Its error stands beside it, and a list of one line says the same again.
- Each setting acts at once
  
  **Then: [Switch](../parts/switch.md)**. There is nothing to send, so nothing can be wrong when it is sent.
- A few names in a list are written, moved and taken out
  
  **Then: [Edit list](../parts/edit-list.md)**. It knows rows and their order; a form has fields that are known before.
- Two or three fields that a person fills in without leaving the page
  
  **Then: [Sheet](../parts/sheet.md)**. The box holds them, and all are in view: their own errors are enough.
- It is long because it has steps that come in an order
  
  **Then: [Form steps](../parts/form-steps.md)**. It stands round this component, shows one step at a time and asks for its answers before the next one.

**Other components send you here when**

- A person fills in all of it, one after the other (Rather than [Edit in place](edit-in-place.md): each value would need one press more, and each would be saved alone)
- There are many of them that go out together, and a wrong one can be out of view (Rather than [Field](field.md): it puts the fields in groups, and has a list of what is wrong with a way to each field)
- There are one or two steps, or all fields fit on a screen or two (Rather than [Form steps](form-steps.md): groups under each other need no press, and one sees all that is asked)
- It has some groups of fields, or more than about seven (Rather than [Dialog](dialog.md): a page of its own has an address and room, and no key closes it by accident)
- A person changes the facts (Rather than [Record facts](record-facts.md): a field looks like one that can be written in; this is only read)
- A field is filled in wrong (Rather than [Error page](error-page.md): it leads to the field, and what was written stays)

## How to use it

### Your app gives

- The rule at each field: required, pattern, type, or `setCustomValidity()` for one of your own
- A line in the list for each field that has a rule, with a link to its id, and hidden on it: a wrong field with no line is only told beside the field
- A listener for submit: it comes only when each answer is right
- What a server says: write it with `setCustomValidity()`, take it away when the person types, and call `look()`
- A name for the form, and a legend for each group

**The markup alone, with no script**

form.html:

```html
<form data-part="form" data-el="form" aria-label="New customer">
<div data-el="errors" hidden>
<h3 data-el="heading">Not sent: this is missing or wrong</h3>
<ul data-el="list">
<li data-el="line" hidden><a data-el="to" href="#firm">Name: write the name of the firm</a></li>
<li data-el="line" hidden><a data-el="to" href="#mail">Email: write the whole address, with its @</a></li>
</ul>
</div>
<p data-el="note">Fill in each field that does not say “optional”.</p>
<fieldset data-el="group">
<legend data-el="name">Customer</legend>
<div data-el="fields" data-columns="2">
<div data-part="field" data-el="field"><label data-el="label" for="firm">Name</label><input data-el="input" id="firm" name="firm" type="text" required autocomplete="off"><p data-el="error" hidden>Write the name</p></div>
<div data-part="field" data-el="field"><label data-el="label" for="ref">Number <span data-el="mark">(optional)</span></label><input data-el="input" id="ref" name="ref" type="text" autocomplete="off"></div>
</div>
</fieldset>
<fieldset data-el="group">
<legend data-el="name">Invoices</legend>
<div data-el="fields">
<div data-part="field" data-el="field"><label data-el="label" for="mail">Email</label><input data-el="input" id="mail" name="mail" type="email" required autocomplete="off"><p data-el="error" hidden>Write the whole address, with its @</p></div>
</div>
</fieldset>
<button data-part="button" data-el="send" data-kind="main">Save</button>
</form>
```

## Get the most out of it

### Words

- The heading of the list says that nothing was sent: "Not saved: some answers are missing or wrong"
- A line begins with the name of its field and says what to write: "Email: write the whole address, with its @"
- Mark the smaller group: with most fields to be filled in write "(optional)" at the others, and say it once at the top
- A sign alone, as a star, needs a line before the first field that explains it
- The button says what is done: "Save the customer"

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- The words of a line do not follow the rule that is broken: an app with two errors for one field writes the line itself
- A set of radios or boxes has no error beside it: the list has the only words
- A line that is repaired is struck out for the eye alone; a screen reader hears it as before until the form is sent again
- It keeps no draft and asks nothing when a person leaves the page
- No field that comes when another one is filled in
- With no script the browser stops a wrong form and shows its own bubble at the first field
- No person has tested it with a screen reader

### A star and no word

**Not so.** Nobody says what the star means, and a list with two equal lines helps nobody to find the field.

form.bad-star.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/form.css">

<form data-part="form" data-el="form" aria-label="New customer">
<div data-el="errors" hidden>
<h2 data-el="heading">Error</h2>
<ul data-el="list"><li data-el="line" hidden><a data-el="to" href="#s-firm">Invalid value</a></li><li data-el="line" hidden><a data-el="to" href="#s-mail">Invalid value</a></li></ul>
</div>
<fieldset data-el="group">
<legend data-el="name">Customer</legend>
<div data-el="fields" data-columns="2">
<div data-part="field" data-el="field"><label data-el="label" for="s-firm">Name *</label><input data-el="input" id="s-firm" name="firm" type="text" required autocomplete="off"><p data-el="error" hidden>Invalid value</p></div>
<div data-part="field" data-el="field"><label data-el="label" for="s-mail">Email *</label><input data-el="input" id="s-mail" name="mail" type="email" required autocomplete="off"><p data-el="error" hidden>Invalid value</p></div>
</div>
</fieldset>
<button data-part="button" data-el="send">OK</button>
</form>

<script type="module">
import './lib/field.js';
import './lib/form.js';
import { mount } from './lib/core.js';

mount(document);
document.querySelector('form').addEventListener('submit', e => e.preventDefault());
</script>
```

### Beside it

[Form steps](../parts/form-steps.md), [Field](../parts/field.md), [Number field](../parts/number-field.md), [Select](../parts/select.md), [Checkbox](../parts/checkbox.md), [Switch field](../parts/switch-field.md), [Radio](../parts/radio.md), [Alert](../parts/alert.md), [Record facts](../parts/record-facts.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter` | native: in a field it sends the form. On a line of the list: the focus goes to its field |
| `Tab` | native: from field to field as one reads; from the box of the errors to its first line |

- After a wrong form is sent the focus is on the list, and a screen reader hears its heading; the next stop is the first line
- Each line is a link with the name of its field, and leads into it
- The field is heard as not valid, with its own error
- The groups are heard with their names, and the way of the keyboard is the way of the eye, also in two columns
- A field that must be filled in is heard so: that is of the browser

## What it is made of

### Elements

- **form**: a native form; it is the component
- **errors**: optional: the box for what is missing or wrong, at the top, with hidden in the markup
- **heading**: its name: the app's words
- **list**: optional: a ul in it
- **line**: one for each field with a rule, with hidden in the markup
- **to**: a link in the line, `href="#<id>"`: to the field, or to what holds a set of boxes. Its words are the app's: the name of the field, and what to write
- **note**: optional: the words that say how a field that must be filled in, or one that need not, is marked
- **group**: optional: a native fieldset
- **name**: its legend
- **fields**: optional: what holds the fields of a group. `data-columns="2"`: two columns where there is room
- **mark**: optional: words in the label of a field, for the smaller group: "(optional)", or "(required)"
- **send**: the button that sends it. With formnovalidate it sends the form as it is

#### Takes

- **`data-columns`**: optional, on fields: "2". One column until there is room for two, each 17 times as wide as the letters are high
- **`data-wide`**: optional, on a field: over both columns

#### Layout

`form.css`: one column or two, and the order of the page is the order of the eye

#### The rule

the browser's own (required, pattern, type), or the app's with `setCustomValidity()`. After a wrong form is sent the focus is on the box of the errors; with no line for what is wrong it is on the first wrong field. The list does not get shorter while a person types

### States

- **rest**: `errors[hidden]`
- **sent wrong**: `errors:not([hidden])`
- **repaired**: `line[data-mended]`: its field is right now, and the line stays until the form is sent again
- **hover**: `to:hover`
- **focus**: `to:focus-visible`, `errors:focus-visible`
- **pressed**: `to:active`
- **one column**: as it is
- **two columns**: `fields[data-columns="2"]`, with room
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **submit**: native, and only when each answer is right: a wrong form sends none, as in a browser with no script
- **`partchange`**: {valid, wrong}, each time a person sends the form, before the list shows or goes. wrong: the fields, in the order of the page. `preventDefault()` leaves the list to the app; a wrong form stays here all the same

#### Calls

- `look(form)`: look at all answers now, show the list and bring the focus to it, in code: after a server said no, and the app wrote `setCustomValidity()` at the field. True: each one is right

```js
import { look } from './lib/form.js';
```

### Rules

#### The library never

- makes a node
- writes a word
- sends the form, or stores what a person wrote
- tells of an error while the person still types

#### The library writes

- novalidate on the form: the list says it, and not the bubble of the browser
- role group, tabindex -1 and `aria-labelledby` on the box of the errors
- hidden on the box and on its lines
- `data-mended` on a line

#### When your app draws the state (data-controlled)

the app writes all of these. The library stops a wrong form, sends `partchange`, and brings the focus to the box or to a field

#### A theme draws

- the room between the fields, the groups and the columns
- the name of a group, so that one sees where it begins
- the box of the errors, in more than its colour
- a line that is repaired, in more than its colour
- a hit area of 44 px for a line, 24 px or more when dense
- a focus mark with 3:1 against the ground, on the box and on a line
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`5c58c9dd`](https://github.com/apcanario/toolkit/commit/5c58c9dd), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Form: groups, columns, list of errors" of docs/plans/ar-17/README.md, the forms tutorial of the W3C and the techniques G139 and H90 of WCAG 2.2. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
