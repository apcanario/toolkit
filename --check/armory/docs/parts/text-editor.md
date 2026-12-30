[Inputs and selection](../components.md#inputs-and-selection)

# Text editor

(In progress)

A field for a longer text with headings, lists, bold words and links, with its tools in a bar over it.

It works, but not each theme draws it yet.

## The component

### The report of a shift

**Good.** The text has a heading and a list, and a line under it says when the draft is saved.

text-editor.shift.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/toolbar.css">
<link rel="stylesheet" href="./lib/text-editor.css">
<style>[data-el="toolbar"] { gap: 4px; padding: 4px 0; } button { min-height: 44px; font: inherit; } button[aria-pressed="true"] { background: #161616; color: #fff; } [data-el="area"] { padding: 12px; border: 1px solid; } [data-el="box"] { padding: 12px; border: 1px solid; background: Canvas; }</style>

<div data-part="field" data-el="field">
<label data-el="label" for="report">Report of the day</label>
<div data-part="text-editor" data-el="text-editor">
<textarea data-el="input" id="report" name="report" required><h3>Morning shift</h3><p>The new oven is <strong>two degrees too hot</strong>. Bake ten minutes less.</p><ul><li>Rye bread: sold out at ten</li><li>Oat rolls: <a href="https://mill.example/oats">order more flour</a></li></ul></textarea>
<div data-part="toolbar" data-el="toolbar" aria-label="Form of the text">
<button type="button" data-part="button" data-el="tool" value="bold" aria-pressed="false">Bold</button>
<button type="button" data-part="button" data-el="tool" value="italic" aria-pressed="false">Italic</button>
<hr data-el="line">
<button type="button" data-part="button" data-el="tool" value="heading" aria-pressed="false">Heading</button>
<button type="button" data-part="button" data-el="tool" value="bullets" aria-pressed="false">List</button>
<button type="button" data-part="button" data-el="tool" value="numbers" aria-pressed="false">Numbers</button>
<button type="button" data-part="button" data-el="tool" value="link" aria-pressed="false">Link</button>
<hr data-el="line">
<button type="button" data-part="button" data-el="tool" value="undo" aria-disabled="true">Undo</button>
<button type="button" data-part="button" data-el="tool" value="redo" aria-disabled="true">Redo</button>
<button type="button" data-part="button" data-el="more" popovertarget="report-more" data-away>More</button>
<div data-part="menu" data-el="menu" id="report-more" popover>
<button type="button" data-el="item" value="italic" aria-checked="false">Italic</button>
<hr data-el="line">
<button type="button" data-el="item" value="heading" aria-checked="false">Heading</button>
<button type="button" data-el="item" value="bullets" aria-checked="false">List</button>
<button type="button" data-el="item" value="numbers" aria-checked="false">Numbers</button>
<button type="button" data-el="item" value="link" aria-checked="false">Link</button>
<hr data-el="line">
<button type="button" data-el="item" value="undo" aria-disabled="true">Undo</button>
<button type="button" data-el="item" value="redo" aria-disabled="true">Redo</button>
</div>
</div>
<div data-el="area"></div>
<p data-el="lost" hidden>Pictures were left out. Only the words came in.</p>
<div data-el="box" id="report-link" popover aria-label="Link">
<label data-el="asks" for="report-address">Address of the link</label>
<input data-el="address" id="report-address" type="text" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false">
<p data-el="refused" hidden>Write a web address or an email address</p>
<div data-el="answers"><button type="button" data-part="button" data-el="put" data-kind="main">Set link</button><button type="button" data-part="button" data-el="remove" hidden>Remove link</button></div>
</div>
</div>
<p data-el="hint">For the next shift</p>
<p data-el="error" hidden>Write what the next shift must know</p>
</div>
<p id="state" role="status"></p>

<script type="module">
import './lib/field.js';
import { htmlOf } from './lib/text-editor.js';
import { mount } from './lib/core.js';

mount(document);
const part = document.querySelector('[data-part="text-editor"]'), state = document.getElementById('state');
let late;
// an invented app: it keeps the text a second after the last letter, and says so
part.querySelector('[data-el="area"]').addEventListener('input', () => { state.textContent = 'Not saved yet'; clearTimeout(late); late = setTimeout(() => { sessionStorage.setItem('report', htmlOf(part)); state.textContent = 'Draft saved'; }, 1000); });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Text editor from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Field comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py text-editor field --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
- [`entry.js`](../try/lib/entry.js)
- [`field.js`](../try/lib/field.js)
- [`hang.js`](../try/lib/hang.js)
- [`menu.js`](../try/lib/menu.js)
- [`rich-text.js`](../try/lib/rich-text.js)
- [`text-editor.js`](../try/lib/text-editor.js)
- [`toolbar.js`](../try/lib/toolbar.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)
- [`text-editor.css`](../try/lib/text-editor.css)
- [`toolbar.css`](../try/lib/toolbar.css)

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

- People write a text that others read, and it needs headings or lists to be found through (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Text editor with a toolbar": text with styles, lists and links)
- People paste from a mail or a text program, and the form of the text has to stay (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Text editor with a toolbar": text with styles, lists and links)

### Not when

- A few sentences are enough
  
  **Then: [Field](../parts/field.md)**. A text area asks nothing of the server, and nobody thinks about the form of a short note.
- People talk about a thing, one after the other
  
  **Then: [Comments](../parts/comments.md)**. It has who said it, when, and the answers.
- Somebody has to be named in the text and told
  
  **Then: [At name](../parts/at-name.md)**. It knows the people; here a name is only a word.
- Two people write in one text at the same time, or it has tables and pictures
  
  **Then: Nothing here**. It takes an editor made for that, with a server beside it; the last one who saves would win here.

**Other components send you here when**

- It is one text that a person writes (Rather than [Undo](undo.md): the browser takes back the typing there, letter by letter, and knows the place in the words)

## How to use it

### Your app gives

- The text that was saved, as the value, and what happens when it is saved
- A second cleaning on the server: a request can come from somewhere else than this field
- Clean nodes where the text is read, with the same function that this component uses
- The words for a picture that was left out, and an upload beside it when pictures count
- The check on how long a text may be

**The markup alone, with no script**

text-editor.html:

```html
<div data-part="field" data-el="field">
<label data-el="label" for="report">Report of the day</label>
<div data-part="text-editor" data-el="text-editor">
<textarea data-el="input" id="report" name="report" required><h3>Morning shift</h3><p>The new oven is <strong>two degrees too hot</strong>. Bake ten minutes less.</p><ul><li>Rye bread: sold out at ten</li><li>Oat rolls: <a href="https://mill.example/oats">order more flour</a></li></ul></textarea>
<div data-part="toolbar" data-el="toolbar" aria-label="Form of the text">
<button type="button" data-part="button" data-el="tool" value="bold" aria-pressed="false">Bold</button>
<button type="button" data-part="button" data-el="tool" value="italic" aria-pressed="false">Italic</button>
<hr data-el="line">
<button type="button" data-part="button" data-el="tool" value="heading" aria-pressed="false">Heading</button>
<button type="button" data-part="button" data-el="tool" value="bullets" aria-pressed="false">List</button>
<button type="button" data-part="button" data-el="tool" value="numbers" aria-pressed="false">Numbers</button>
<button type="button" data-part="button" data-el="tool" value="link" aria-pressed="false">Link</button>
<hr data-el="line">
<button type="button" data-part="button" data-el="tool" value="undo" aria-disabled="true">Undo</button>
<button type="button" data-part="button" data-el="tool" value="redo" aria-disabled="true">Redo</button>
<button type="button" data-part="button" data-el="more" popovertarget="report-more" data-away>More</button>
<div data-part="menu" data-el="menu" id="report-more" popover>
<button type="button" data-el="item" value="italic" aria-checked="false">Italic</button>
<hr data-el="line">
<button type="button" data-el="item" value="heading" aria-checked="false">Heading</button>
<button type="button" data-el="item" value="bullets" aria-checked="false">List</button>
<button type="button" data-el="item" value="numbers" aria-checked="false">Numbers</button>
<button type="button" data-el="item" value="link" aria-checked="false">Link</button>
<hr data-el="line">
<button type="button" data-el="item" value="undo" aria-disabled="true">Undo</button>
<button type="button" data-el="item" value="redo" aria-disabled="true">Redo</button>
</div>
</div>
<div data-el="area"></div>
<p data-el="lost" hidden>Pictures were left out. Only the words came in.</p>
<div data-el="box" id="report-link" popover aria-label="Link">
<label data-el="asks" for="report-address">Address of the link</label>
<input data-el="address" id="report-address" type="text" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false">
<p data-el="refused" hidden>Write a web address or an email address</p>
<div data-el="answers"><button type="button" data-part="button" data-el="put" data-kind="main">Set link</button><button type="button" data-part="button" data-el="remove" hidden>Remove link</button></div>
</div>
</div>
<p data-el="hint">For the next shift</p>
<p data-el="error" hidden>Write what the next shift must know</p>
</div>
```

## Get the most out of it

### Words

- The label says what the text is for: "Report of the day", not "Text"
- A tool has one word: "Bold", "List", "Link"
- The tools that people need least stand at the end, for they go into the menu first

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- No pictures, tables, colours, quotes or code: of these only the words stay
- No tool makes a list in a list: one that was pasted or saved so stays, and an item can be taken out of it
- One level of headings: a text with chapters under chapters loses their order
- A link to a page of the app itself needs its whole address
- Words cannot be moved with a drag, neither in the text nor out of it
- Two people who write at the same time: the one who saves last wins
- In a page with the rule require-trusted-types-for the browser refuses to read a pasted form, and only plain words would be safe: it was not built
- With no script there is nothing to write in
- Firefox and Safari were not tried by hand, no phone with its keyboard, and no person has tested it with a screen reader

### An editor for one line

**Not so.** A name needs no bold and no heading, the tools are letters that one has to guess, and nothing takes a step back.

text-editor.bad-tools.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/toolbar.css">
<link rel="stylesheet" href="./lib/text-editor.css">
<style>[data-el="toolbar"] { gap: 4px; padding: 4px 0; } button { min-height: 44px; font: inherit; } button[aria-pressed="true"] { background: #161616; color: #fff; } [data-el="area"] { padding: 12px; border: 1px solid; } [data-el="box"] { padding: 12px; border: 1px solid; background: Canvas; }</style>

<div data-part="field" data-el="field">
<label data-el="label" for="note">Name of the customer</label>
<div data-part="text-editor" data-el="text-editor">
<textarea data-el="input" id="note" name="note"></textarea>
<div data-part="toolbar" data-el="toolbar" aria-label="Tools"><button type="button" data-part="button" data-el="tool" value="bold" aria-pressed="false">B</button><button type="button" data-part="button" data-el="tool" value="italic" aria-pressed="false">I</button><button type="button" data-part="button" data-el="tool" value="heading" aria-pressed="false">H</button></div>
<div data-el="area"></div>
</div>
</div>

<script type="module">
import './lib/field.js';
import './lib/text-editor.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Field](../parts/field.md), [Comments](../parts/comments.md), [At name](../parts/at-name.md), [Toolbar](../parts/toolbar.md), [Upload](../parts/upload.md), [Undo](../parts/undo.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab, Shift+Tab` | from the bar to the text and on: Tab writes nothing. The bar is one stop |
| `ArrowRight, ArrowLeft, Home, End` | in the bar: as in `toolbar`. In the text: native |
| `Enter, Space` | on a tool: what it says, and the focus stays in the bar |
| `Escape` | in the bar: back to the text, where one was. In the box: closes it and changes nothing |
| `Ctrl+B, Ctrl+I` | bold, italic. On a Mac each Ctrl is Cmd |
| `Ctrl+K` | the box for a link |
| `Ctrl+Z, Ctrl+Shift+Z, Ctrl+Y` | back, and forth again |
| `Enter` | a new paragraph, or a new item. In an empty item: out of the list. In the address: sets the link and sends no form |
| `Shift+Enter` | a new line in the same paragraph |
| `Backspace` | at the beginning of an item or of a heading: it is a paragraph, or an item one level out. Else native |
| `Ctrl+Shift+V` | native: plain words |

- The text is a text box of more than one line, with the name, the hint and the error of its field
- The bar is one stop, and says of each tool if it is on
- All of it goes by key, and the keyboard is never held in the text
- A picture that was left out is heard, and an address that is none is heard too

## What it is made of

### Elements

- **field**: the component `field` round it: its label, its hint and its error, with all of its contract
- **text-editor**: any element in the field; it is the component
- **input**: a native textarea with an id and a name: the value, as HTML. Nobody sees it, and it takes the focus only to give it to the area. required, disabled and readonly as on each textarea. A text that was saved stands in it
- **toolbar**: the component `toolbar` with a name (`aria-label`), and with all of its contract
- **tool**: a tool of the bar, with one of the values bold, italic, heading, bullets, numbers, link, undo, redo; those of the first six have `aria-pressed`. Each one is optional. A tool with another value is the app's
- **more**: optional: the button of the menu for what has no room, as in `toolbar`
- **area**: an empty element: what one sees and writes in. `aria-placeholder`, optional: words for an empty one
- **lost**: optional: words for a paste that had a picture, with hidden in the markup
- **box**: optional, needed with the tool link: a native popover with a name (`aria-label`), for the address
- **address**: optional, needed with a box, and in it: a native input with an id and with no name, so it does not go out with the form
- **refused**: optional, needed with a box, and in it: words for an address that is none, with hidden in the markup
- **put**: optional, needed with a box, and in it: the button that sets the link
- **remove**: optional, needed with a box, and in it: the button that takes a link away and leaves its words, with hidden in the markup

#### Takes

- **`data-heading`**: on the component: the level of its headings, 2 to 6. With none it is 3
- **`--editor-high`**: the greatest height of the area; then it scrolls

#### Text

paragraphs, one level of headings, lists with signs or numbers, also in each other when they were pasted or saved so, bold, italic, links and new lines. As HTML: p, h3, ul, ol, li, strong, em, br and a, and no attribute but href. An address is http, https, mailto or tel. An empty text is ""

#### Clean

the text is read as data and drawn anew from that, with new nodes: at a paste, at a drop, at a keyboard that puts in more than letters, and when the app writes the value. What is not in `text` goes: its words stay, but for scripts, styles, frames, fields and what was hidden where it was copied. Nothing is fetched. The server cleans it a second time, for a request can come from anywhere

#### Layout

`text-editor.css`, `toolbar.css` and `hang.css`: the bar over the area, which scrolls by itself

#### The rule

letters are typed by the browser, also those that are put together from more than one key. All else changes the text as data, so it is the same in each browser. A tool with nothing marked is for the next letters. A letter after a link is no part of it. A word is one step of the way back, and so is each tool and each paste; there are 200. A new value of the app, and a reset, begin the way back anew

### States

- **rest**: as it is
- **hover**: `area:hover`
- **focus**: `area:focus-visible`
- **pressed**: `tool:active`
- **empty**: `area[data-empty]`
- **on**: `tool[aria-pressed="true"]`: so it is where one writes, or in all that is marked
- **off**: `tool[aria-disabled="true"]`: undo and redo with nothing to take back, bold in a heading
- **not all fits**: `more:not([data-away])`
- **closed**: `box:not(:popover-open)`
- **open**: `box:popover-open`. The words of the link are the highlight text-editor meanwhile
- **refused**: `address[aria-invalid="true"]`, and refused shows
- **picture left out**: `lost:not([hidden])`, until the next change
- **not valid**: `area[aria-invalid="true"]`
- **disabled**: `area[aria-disabled="true"]`, and the bar is inert
- **read only**: `area[aria-readonly="true"]`, and the bar is hidden
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **input**: at the area, for each change. The value is read with `htmlOf()`. The address in the box says input too, so listen at the area
- **change**: at the input, when the person leaves the component and the text is another one
- **`partchange`**: {html, lost, files}, before a paste or a drop goes in: html is what goes in, and clean, lost says that there was a picture, files are those of the paste. `preventDefault()` leaves the text as it is. {valid} comes from the field, {open} from the box
- **`sync(part)`**: the app calls it after it writes the value of the input in code

#### Calls

- **`htmlOf(part)`**: the text as clean HTML, or ""
- **cleanNodes(html, level)**: of `rich-text.js`: clean nodes for a page that shows such a text: element.replaceChildren(`cleanNodes(html)`)

```js
import { htmlOf } from './lib/text-editor.js';
```

### Rules

#### The library never

- puts a foreign node, a style, a name or an attribute into the page
- fetches what a text speaks of
- stores a text, or sends it
- writes a word of its own

#### The library writes

- the value of the input; tabindex -1, `aria-hidden` and `autocomplete="off"` on it
- all that stands in the area; role textbox, `aria-multiline`, `aria-labelledby`, contenteditable and tabindex on it, `data-empty`, and `aria-describedby`, `aria-invalid`, `aria-required`, `aria-disabled`, `aria-readonly` as the input has them
- `aria-pressed` on the tools, `aria-disabled` on bold, undo and redo; hidden or inert on the bar
- role dialog on the box, role alert on refused, role status on lost; hidden on refused, remove and lost; `aria-invalid` and `aria-describedby` on the address
- what `hang.js` sets on the box: left, top, `data-hangs`

#### When your app draws the state (data-controlled)

with `data-controlled` on the component the library puts no value of the app into the area, writes no value, and takes no paste. What a person types stays the browser's, and no tool does a thing. An app that wants an editor of its own takes this one out

#### A theme draws

- what `field` asks for, and the bar and the area as one field
- in the area: a heading, a paragraph, both lists with their signs, bold, italic and a link, each told from the others
- the box: a ground, an edge that tells it from the page, a padding; no place
- the words that are marked for a link: ::`highlight(text-editor)`
- lost and refused, with a sign
- a hit area of 44 px, 24 px or more when dense
- a focus mark with 3:1 against the ground
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`2127b2e4`](https://github.com/apcanario/toolkit/commit/2127b2e4), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

The line "Text editor with a toolbar" of docs/plans/ar-17/README.md, and the pattern toolbar of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
