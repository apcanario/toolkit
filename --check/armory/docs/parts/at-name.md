[Inputs and selection](../components.md#inputs-and-selection)

# At name

(In progress)

A field where a person names somebody or something while they write: a sign opens a list, and the name stands in the text.

It works, but not each theme draws it yet.

## The component

### A note for a team

**Good.** The hint says both signs, each name has a second word, and under the note stands who will be told.

at-name.team.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/at-name.css">
<style>textarea { font: inherit; padding: 8px; } [data-el="box"] { padding: 4px; border: 1px solid; background: Canvas; } [data-el="option"] { min-height: 44px; padding: 0 12px; align-items: center; } [data-el="option"][data-now] { background: #161616; color: #fff; }</style>

<div data-part="field" data-el="field">
<label data-el="label" for="note">Note for the team</label>
<div data-part="at-name" data-el="at-name">
<textarea data-el="input" id="note" name="note" rows="3">The oven is ready at six. @Night Shift </textarea>
<textarea data-el="value" name="named" hidden></textarea>
<div data-el="box" id="named" popover="manual">
<ul data-el="list" data-sign="@" aria-label="People"><li data-el="option" data-value="front"><span data-el="name">Front Desk</span> <span data-el="more">Team</span></li><li data-el="option" data-value="mill"><span data-el="name">Mill Bakery</span> <span data-el="more">Customer</span></li><li data-el="option" data-value="night"><span data-el="name">Night Shift</span> <span data-el="more">Team</span></li><li data-el="option" data-value="pedro"><span data-el="name">Pedro</span> <span data-el="more">Owner</span></li></ul>
<ul data-el="list" data-sign="#" aria-label="Orders" hidden><li data-el="option" data-value="order-1042"><span data-el="name">1042</span> <span data-el="more">Rye bread, 40</span></li><li data-el="option" data-value="order-1043"><span data-el="name">1043</span> <span data-el="more">Spelt rolls, 120</span></li></ul>
<div data-el="said"><p data-el="wait" hidden>Looking for names…</p><p data-el="none" hidden>Nobody has these letters</p></div>
</div>
<span data-el="told" data-one="1 name. Enter takes it" data-text="{count} names. Arrows go through them, Enter takes one"></span>
</div>
<p data-el="hint">Write @ for a person, # for an order</p>
<p data-el="error" hidden>Write a few words</p>
</div>
<p id="who"></p>

<script type="module">
import './lib/field.js';
import { namesIn } from './lib/at-name.js';
import { mount } from './lib/core.js';

mount(document);
const part = document.querySelector('[data-part="at-name"]'), who = document.getElementById('who');
// told to people after it was sent, and shown while one writes
const show = () => { const words = namesIn(part).filter(one => one.sign === '@').map(one => one.words); who.textContent = words.length ? `Will be told: ${words.join(', ')}` : 'Nobody will be told'; };
part.addEventListener('input', show); show();
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use At name from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Field comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py at-name field --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`at-name.js`](../try/lib/at-name.js)
- [`entry.js`](../try/lib/entry.js)
- [`field.js`](../try/lib/field.js)
- [`hang.js`](../try/lib/hang.js)
- [`pick-list.js`](../try/lib/pick-list.js)
- [`plural.js`](../try/lib/plural.js)
- [`lib.css`](../try/lib/lib.css)
- [`at-name.css`](../try/lib/at-name.css)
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

- A message is for somebody, and the app has to tell them (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "@name": for chats)
- A note is about a thing that the app knows, such as an order (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "@ and a name in a text": more than one sign)

### Not when

- The answer is one name and no text
  
  **Then: [Combobox](../parts/combobox.md)**. Nobody has to know a sign, and what is none of the names is held back.
- Several names are the answer
  
  **Then: [Tag field](../parts/tag-field.md)**. Each stands as a tag that one can take away.
- One looks for a thing to go there
  
  **Then: [Commands](../parts/commands.md)**. The list opens with a key from everywhere, and nothing is written.

**Other components send you here when**

- Somebody has to be named in the text and told (Rather than [Text editor](text-editor.md): it knows the people; here a name is only a word)

## How to use it

### Your app gives

- The names with their values, or the answers for the letters
- The words of the hint, or nobody finds the sign
- Who is told, and when: after it was sent, and not while one types
- The same check on the server: may this person name that one?

**The markup alone, with no script**

at-name.html:

```html
<div data-part="field" data-el="field">
<label data-el="label" for="note">Note for the team</label>
<div data-part="at-name" data-el="at-name">
<textarea data-el="input" id="note" name="note" rows="3">The oven is ready at six. @Night Shift </textarea>
<textarea data-el="value" name="named" hidden></textarea>
<div data-el="box" id="named" popover="manual">
<ul data-el="list" data-sign="@" aria-label="People"><li data-el="option" data-value="front"><span data-el="name">Front Desk</span> <span data-el="more">Team</span></li><li data-el="option" data-value="mill"><span data-el="name">Mill Bakery</span> <span data-el="more">Customer</span></li><li data-el="option" data-value="night"><span data-el="name">Night Shift</span> <span data-el="more">Team</span></li><li data-el="option" data-value="pedro"><span data-el="name">Pedro</span> <span data-el="more">Owner</span></li></ul>
<ul data-el="list" data-sign="#" aria-label="Orders" hidden><li data-el="option" data-value="order-1042"><span data-el="name">1042</span> <span data-el="more">Rye bread, 40</span></li><li data-el="option" data-value="order-1043"><span data-el="name">1043</span> <span data-el="more">Spelt rolls, 120</span></li></ul>
<div data-el="said"><p data-el="wait" hidden>Looking for names…</p><p data-el="none" hidden>Nobody has these letters</p></div>
</div>
<span data-el="told" data-one="1 name. Enter takes it" data-text="{count} names. Arrows go through them, Enter takes one"></span>
</div>
<p data-el="hint">Write @ for a person, # for an order</p>
<p data-el="error" hidden>Write a few words</p>
</div>
```

## Get the most out of it

### Words

- The hint says the signs: "Write @ for a person, # for an order"
- After the name stands what one knows them by: "Mill Bakery, Customer"
- With no answer the line says it for people: "Nobody has these letters"

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- In the field a name looks as the words round it: a native text area has one drawing for all
- The list hangs on the field, and not on the letter: in a high field it is far from the line that one writes
- Two people with the same name: the one that was picked last counts, for all places in the text
- A sign right after a letter opens nothing: in a script with no spaces, as Chinese, one writes a space before it
- No button that writes the sign for one who does not find it on a phone
- With no script it is a text area
- No person has tested it with a screen reader, and no hand on a real phone

### A sign that nobody finds

**Not so.** No hint says that a sign does something, two lines are the same, and "No data" helps nobody.

at-name.bad-hint.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/at-name.css">
<style>textarea { font: inherit; padding: 8px; } [data-el="box"] { padding: 4px; border: 1px solid; background: Canvas; } [data-el="option"] { min-height: 44px; padding: 0 12px; align-items: center; } [data-el="option"][data-now] { background: #161616; color: #fff; }</style>

<div data-part="field" data-el="field">
<label data-el="label" for="note">Message</label>
<div data-part="at-name" data-el="at-name">
<textarea data-el="input" id="note" name="note" rows="3"></textarea>
<div data-el="box" id="named" popover="manual">
<ul data-el="list" aria-label="List"><li data-el="option" data-value="1">Front Desk</li><li data-el="option" data-value="2">Front Desk</li></ul>
<div data-el="said"><p data-el="none" hidden>No data</p></div>
</div>
<span data-el="told" data-text="{count}"></span>
</div>
</div>

<script type="module">
import './lib/field.js';
import './lib/at-name.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Field](../parts/field.md), [Combobox](../parts/combobox.md), [Tag field](../parts/tag-field.md), [Comments](../parts/comments.md), [Text editor](../parts/text-editor.md)

## Keys and access

| Key | What it does |
|---|---|
| `@, #` | at the beginning, or after a space, a line or a bracket: the list of that sign opens, with the first name marked. In "pedro@mill" it does not |
| `letters` | the list gets shorter: each word that is typed must be in the answer, with no regard to capitals and accents. After a space the name must go on as it is typed |
| `ArrowDown, ArrowUp` | with the list open: the next name, the one before, and round. Else native |
| `Enter, Tab` | with a name marked: it stands in the text with a space after it, and the list closes. The app does not hear this key. With no list, and with no answer: native |
| `Escape` | closes the list and keeps the text; for this sign it stays closed |
| `ArrowLeft, ArrowRight, Home, End` | native, in the text. The list follows, and closes when one leaves the name |
| `Shift+Enter, Shift+Tab` | native, also with the list open |

- All of it goes by key, and the focus stays in the text
- A line that is heard says how many names there are and which key takes one: HTML allows no other role on a text area
- The marked name is told by `aria-activedescendant`
- The list can be closed with the text as it is, and then the keyboard leaves the field again

## What it is made of

### Elements

- **field**: the component `field` round it: its label, its hint and its error, with all of its contract
- **at-name**: any element in the field, round the input, the box and the line that is heard; it is the component
- **input**: a native textarea, or an input with `type="text"`, with an id and a name: the text goes out as one wrote it
- **value**: optional: a second textarea after it, with a name and hidden. It takes the values of those who are named, one on each line, and goes with the form. What the app wrote there for a name that it has not offered stays for as long as the text stands as it was, from its first sign on. Of two with one name it says which one
- **box**: a native popover with `popover="manual"`, for the lists and the words under them
- **list**: in the box: a ul with an `aria-label`, one for each sign
- **option**: in a list: one answer, 0 to about 500, with `data-value`; with none its value is its words. `aria-disabled="true"`: it is there and cannot be picked
- **name**: optional, in an option: the words that go into the text. With none it is all of the option
- **more**: optional, in an option, after the name and a space: what one knows it by. It is searched too
- **said**: in the box: what holds the lines wait, none and full. A screen reader hears when one comes
- **wait**: optional, needed with `data-asks`: words for the time until the answers are there, with hidden in the markup
- **none**: words for a list with no answer, with hidden in the markup
- **full**: optional, for an input with maxlength: words for a name that has no room, with hidden in the markup
- **told**: an empty element after the box, heard and not seen: how many answers there are, and which key takes one

#### Takes

- **`data-sign`**: on a list: the sign that opens it, one character such as "#". With none it is "@"
- **`data-asks`**: optional, on the component: the app finds the answers, as on a server. With none all of them are in the markup. For a text that names somebody already, put their options into the list at the start: then they count as each other name
- **`data-side`**: optional, on the box: "over", for a field at the foot of a chat. With none it is under the field, and over it when there is more room
- **`data-one`, `data-text`**: on told: the words for one answer, and for {count} of them; `data-few` and so on as in `count`

#### Layout

`at-name.css` and `hang.css`: the input takes the line, and the box is as wide as the input. The list in it scrolls. `--pick-high`: the greatest height of a list

#### Answers

with `data-asks` the library writes `aria-busy="true"` on the list and sends {text, sign, signal}. The app writes the options, and takes `aria-busy` away, also when it found none and when it failed; then it writes into none that it failed. A newer question aborts the signal of the older one: give it to `fetch()`. After "pez" has no answer "peze" is not asked

#### The rule

a name is words in the text and nothing else, so a person can change it, copy it and take it away. It counts for as long as it stands there whole after its sign, with no regard to capitals: value and `namesIn()` are read from the text at each letter. A whole name that was typed and not picked counts too, but not when two have the same one: then the one that was picked counts, until the text is empty or a reset comes. Words with a space that nobody has close the list, for they are a sentence. With maxlength a name that has no room is not put in

### States

- **rest**: as it is
- **hover**: `input:hover`, `option:hover`
- **focus**: `input:focus-visible`
- **pressed**: `option:active`
- **empty**: `input:placeholder-shown`
- **closed**: `box:not(:popover-open)`
- **open**: `box:popover-open`
- **marked**: `option[data-now]`: Enter takes this one
- **off**: `option[aria-disabled="true"]`
- **waits**: `list[aria-busy="true"]`, and wait shows
- **none found**: `none:not([hidden])`, and the list is hidden
- **not valid**: `input[aria-invalid="true"]`
- **disabled**: `input:disabled`
- **read only**: `input:read-only`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **input, change**: native, at the input. A name that was picked comes as if it was typed, so one Ctrl Z takes it back
- **`partchange`**: {value, words, sign, option}, before a name is put in; `preventDefault()` leaves the text as it is. {text, sign, signal}, with `data-asks`: the app is asked, at the sign and 200 ms after the last letter. {valid} comes from the field
- **`sync(part)`**: the app calls it after it writes the text in code

#### Calls

- **`namesIn(part)`**: those who are named, in the order of the text: [{value, words, sign, from, to}]. For a link round each name where the text is read

```js
import { namesIn } from './lib/at-name.js';
```

### Rules

#### The library never

- makes a node
- draws a name in the field in another way than the words round it
- asks a server
- tells anybody that they were named

#### The library writes

- the text of the input, after a pick, and the value
- `aria-autocomplete`, `aria-haspopup`, `aria-controls` and `aria-activedescendant` on the input; `autocomplete="off"` on both
- role listbox and tabindex -1 on the lists, role option and `aria-selected` on the options, `data-now` on the marked one
- hidden on the options, the lists, wait, none and full; `aria-busy="true"` on the list
- role status on said and on told, and the words of told
- disabled on the value, from the input
- what `hang.js` sets on the box: left, top, `data-hangs`; `data-side` while it is over the field

#### When your app draws the state (data-controlled)

with `data-controlled` on the component the app writes the text, the value, the options and their hidden, `aria-busy`, and all roles. The library opens and closes the box, moves the mark and sends `partchange`

#### A theme draws

- what `field` asks for, and the input with room for a few lines
- the box: a ground, an edge that tells it from the page, a padding; no place and no width
- the marked name in more than its colour, and one that is off
- the lines under the list
- a hit area of 44 px for a name, 24 px or more when dense
- a focus mark with 3:1 against the ground
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`def5ec2a`](https://github.com/apcanario/toolkit/commit/def5ec2a), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

The line "@ and a name in a text" of docs/plans/ar-17/README.md, and the pattern combobox of WAI-ARIA with a first answer that is marked at once. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
