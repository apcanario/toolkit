[Reading and media](../components.md#reading-and-media)

# Code block

(In progress)

A piece of code with colours, which a person reads and copies.

It works, but not each theme draws it yet.

## The component

### A command

**Good.** The text is there to read and to select, with no script too.

code-block.shell.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/code-block.css">

<figure data-part="code-block" data-el="code-block" data-language="sh">
<pre data-el="box" dir="ltr" tabindex="0" role="group" aria-label="Command"><code data-el="text">npm install   # once, after a copy of the project
npm test</code></pre>
</figure>

<script type="module">
import './lib/code-block.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Code block from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py code-block --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`code-block.js`](../try/lib/code-block.js)
- [`code-words.js`](../try/lib/code-words.js)
- [`lib.css`](../try/lib/lib.css)
- [`code-block.css`](../try/lib/code-block.css)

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

- A page shows the markup or the script that a person takes into their own (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-31/README.md), The cases: the documentation of a library)
- A person is told to run a command (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-31/README.md), The cases: the steps of an install)

### Not when

- The text to copy is words and no code, as a prompt or a coupon
  
  **Then: [Copy](../parts/copy.md)**. Words wrap, and code does not.
- The code is one word in a sentence
  
  **Then: Nothing here**. A box for one word cuts the sentence in two.
- A person changes the code
  
  **Then: The native `<textarea>`**. This box only shows: it is no editor.

**Other components send you here when**

- It is code, of more than one line or with colours (Rather than [Copy](copy.md): that keeps each line and colours its words; the copy component stands round it)

## How to use it

### Your app gives

- The code as text inside the element code, with the signs of HTML escaped as for any text
- `data-language`, when the code is of a language that it knows
- A label of the box that says what is in it: a screen reader reads it when the box gets the focus
- The component copy round it, when a person takes the code with them
- After it writes `data-language` or `data-numbers` anew: `sync(part)`

**The markup alone, with no script**

code-block.html:

```html
<div data-part="copy" data-el="copy">
<figure data-part="code-block" data-el="code-block" data-language="js" data-numbers>
<figcaption data-el="name">hi.js</figcaption>
<pre data-el="box" dir="ltr" tabindex="0" role="group" aria-label="Code, hi.js"><span data-el="numbers" aria-hidden="true"></span><code data-el="text">// greet by name
function hi(n) {
  return `Hi, ${n}`;
}
hi('Pedro'); // 1
</code></pre>
</figure>
<button type="button" data-el="button">Copy code</button>
<span data-el="said" role="status"></span>
</div>
```

## Get the most out of it

### Words

- The name is the file or the thing: "`greet.js`", "Command"
- The button says what it copies: "Copy code"

### Limits

- No app has it yet, and four themes draw it: rcl, esc, portfolio and grv
- It is no parser: it knows enough to colour an example, and where it is not sure the word stays plain. In shell a variable has no colour; in JavaScript there is no JSX
- Firefox before 140 and Safari before 17.2 show the code plain
- Only tried in Chromium
- No person has tested it with a screen reader

### A picture of code

**Not so.** Nobody can copy it, search it or hear it, and it does not grow with the letters.

code-block.bad-picture.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/code-block.css">

<figure data-part="code-block" data-el="code-block">
<pre data-el="box"><img data-el="text" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="Code"></pre>
</figure>

<script type="module">
import './lib/code-block.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Copy](../parts/copy.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | to the box, and past it |
| `ArrowLeft, ArrowRight, ArrowUp, ArrowDown` | scroll the box that has the focus (native) |

- A screen reader reads the code as it is written, with no numbers between
- A person with a keyboard comes to the box and scrolls it without a mouse
- A colour says nothing that the words do not say

## What it is made of

### Elements

- **code-block**: any element round the box, as a figure; it is the component. `data-language`: what the code is. `data-numbers`: with a number for each line
- **name**: optional: the name of the file or of what is shown
- **box**: a native pre with `tabindex="0"`, a role and an `aria-label`: it scrolls, so it takes the focus
- **numbers**: optional: an empty span with `aria-hidden="true"`, first in the box. It is for `data-numbers`
- **text**: a native code in the box: the app writes the code into it as text. It is what a person copies

#### Takes

- **`data-language`**: optional: html, css, js, ts, json or sh (also xml, svg, jsx, tsx, javascript, typescript, jsonc, bash, shell, zsh). Another one, or none, stays plain
- **`data-numbers`**: optional: a number before each line. It needs the element numbers

#### Layout

`code-block.css`: the box scrolls in both ways and never makes the page wider; the code is not wrapped and runs from left to right in each language

#### The rule

the text is never changed: no element is made in it, and a word is marked with a range of the CSS Custom Highlight API, by one of five kinds: comment, string, number, keyword, name. The numbers are drawn from an attribute, so no one copies, finds or hears them. A code of more than 200,000 letters stays plain. With no script, or in a browser with no such API, it is plain and reads as before

### States

- **rest**: as it is
- **focus**: `box:focus-visible`
- **dense**: optional: inside `[data-size="dense"]`: less room; the letters of the code keep their 14 px

### Events

None.

### Rules

#### The library never

- changes the text
- wraps a line
- copies: the component copy does

#### The library writes

- `data-lines` on the element numbers
- ranges in CSS.highlights, under the names a-source-`<kind>`

#### When your app draws the state (data-controlled)

nothing to draw

#### A theme draws

- a ground for the box, and each kind of word at 4.5:1 or more on it
- all words plain and readable with forced colours
- a focus mark with 3:1 against the ground

### Status

- **State**: (In progress)
- **Since**: [`8a1fa89a`](https://github.com/apcanario/toolkit/commit/8a1fa89a)
- **Tested by a person with a screen reader**: Not yet

**Where it comes from**

The comparison with other kits of 28 December 2026 (AR-24.9): Web Awesome and shadcn/ui have it. The CSS Custom Highlight API Module Level 1

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
