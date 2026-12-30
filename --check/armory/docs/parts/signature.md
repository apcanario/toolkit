[Inputs and selection](../components.md#inputs-and-selection)

# Signature

(In progress)

A person writes their name by hand, or types it, and the app gets a picture of it.

It works, but not each theme draws it yet.

## The component

### A delivery

**Good.** What is signed stands over it, one button sends it, and the app shows the picture that it got.

signature.delivery.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/signature.css">
<style>
/* a theme draws it. With no theme these lines do */
body { margin: 16px; font: 16px/1.35 system-ui, sans-serif; color: #161616; background: #fff; } main { max-width: 560px; }
[data-part="signature"] { gap: 10px; } [data-el="ways"] { border: 1px solid #161616; } [data-el="ways"] > label { min-height: 44px; } [data-el="ways"] > label:has(:checked) { background: #161616; color: #fff; }
[data-el="paper"] { border: 1px solid #161616; background: linear-gradient(#757575 0 0) 50% 70% / 88% 1px no-repeat; } [data-el="line"] { stroke-width: 4; } [data-el="words"] { font: italic 400 92px "Snell Roundhand", "Segoe Script", cursive; }
[data-el="foot"] { gap: 12px; } [data-el="input"], button { box-sizing: border-box; min-height: 44px; padding: 0 12px; border: 1px solid #161616; background: #fff; color: #161616; font: inherit; } button[aria-disabled="true"] { border-color: #bbb; color: #757575; }
:focus-visible { outline: 2px solid #161616; outline-offset: 2px; } #got { max-width: 100%; max-height: 90px; }
</style>

<main>
<p>Two boxes of bread, for the house at the corner.</p>
<fieldset data-part="signature" data-el="signature">
<legend data-el="label">Signature of the person who took it</legend>
<div data-el="ways"><label><input type="radio" data-el="way" form="" name="signature-way" value="draw" checked><span>Draw</span></label><label><input type="radio" data-el="way" form="" name="signature-way" value="type"><span>Type</span></label></div>
<svg data-el="paper" viewBox="0 0 600 300" role="img" aria-label="No signature yet" data-empty="No signature yet" data-drawn="A signature is drawn" data-typed="Signature: {words}"><path data-el="line" d=""/><text data-el="words" x="300" y="196" text-anchor="middle"></text></svg>
<div data-el="foot"><p data-el="hint">Write on the line, with a finger, a pen or the mouse. Or type your name.</p><label data-el="name"><span>Your name</span><input type="text" data-el="input" maxlength="60" autocomplete="name" spellcheck="false"></label><button type="button" data-part="button" data-el="clear" aria-disabled="true">Clear</button></div>
<p data-el="told" role="status"></p>
</fieldset>
<p><button type="button" id="send">I have them</button></p>
<p id="sent" role="status"></p>
<img id="got" alt="Your signature" hidden>
</main>

<script type="module">
import { picture } from './lib/signature.js';
import { mount } from './lib/core.js';

mount(document);
const part = document.querySelector('[data-part="signature"]'), said = document.querySelector('#sent'), got = document.querySelector('#got');
// the app asks for the picture and does with it what it must. Here it shows it
document.querySelector('#send').addEventListener('click', async () => {
  const file = await picture(part);
  if (got.src) URL.revokeObjectURL(got.src);
  said.textContent = file ? 'The app has it' : 'Draw or type your name first';
  got.hidden = !file;
  if (file) got.src = URL.createObjectURL(file);
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Signature from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py signature --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`signature.js`](../try/lib/signature.js)
- [`strokes.js`](../try/lib/strokes.js)
- [`lib.css`](../try/lib/lib.css)
- [`signature.css`](../try/lib/signature.css)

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

- A name by hand is to stand on a paper: a contract, a delivery, a permission (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-23/README.md), the line "Signature": draw it or type it, clear it, and the app gets it as a picture)
- Somebody signs on the phone of another person, at a door or a desk (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-23/README.md), the line "Signature": the component keeps and sends nothing itself)

### Not when

- A yes is enough: "I have read this"
  
  **Then: [Checkbox](../parts/checkbox.md)**. One press, and nobody has to draw.
- Only the name is needed, as text
  
  **Then: [Field](../parts/field.md)**. A picture of a name cannot be searched or read aloud.
- The signature is there already, as a file
  
  **Then: [Upload](../parts/upload.md)**. It takes the picture as it is.
- A person draws a sketch or marks a picture
  
  **Then: Nothing here**. The paper has one shape, one line and no colours.

## How to use it

### Your app gives

- What is signed, in words beside it, and the button that sends it
- The picture to where it belongs: the component stores nothing and sends nothing
- A word beside it when it is empty and must not be
- A face for a typed name, if it is to look the same on each device
- What the signature is worth: a drawn or typed name is no proof of who wrote it

**The markup alone, with no script**

signature.html:

```html
<fieldset data-part="signature" data-el="signature">
<legend data-el="label">Your signature</legend>
<div data-el="ways"><label><input type="radio" data-el="way" form="" name="signature-way" value="draw" checked><span>Draw</span></label><label><input type="radio" data-el="way" form="" name="signature-way" value="type"><span>Type</span></label></div>
<svg data-el="paper" viewBox="0 0 600 300" role="img" aria-label="No signature yet" data-empty="No signature yet" data-drawn="A signature is drawn" data-typed="Signature: {words}"><path data-el="line" d=""/><text data-el="words" x="300" y="196" text-anchor="middle"></text></svg>
<div data-el="foot"><p data-el="hint">Write on the line, with a finger, a pen or the mouse. Or type your name.</p><label data-el="name"><span>Your name</span><input type="text" data-el="input" maxlength="60" autocomplete="name" spellcheck="false"></label><button type="button" data-part="button" data-el="clear" aria-disabled="true">Clear</button></div>
<p data-el="told" role="status"></p>
</fieldset>
```

## Get the most out of it

### Words

- "Your signature", or whose it is: "Signature of the driver"
- "Draw" and "Type" say the two ways in one word
- "Clear" and not "Reset": it takes away what one sees

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- It has no error of its own: the app says that a signature is missing
- One cannot take back a single stroke, only all of it
- The letters of a typed name are those of the device, unless the app brings a face
- It says nothing on who signed
- No person has tested it with a screen reader, and no hand on a real phone

### With drawing alone

**Not so.** Who cannot hold a mouse or a pen cannot sign. The way to type is hidden, and nothing on the page says so.

signature.bad-draw.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/signature.css">
<style>
/* a theme draws it. With no theme these lines do */
body { margin: 16px; font: 16px/1.35 system-ui, sans-serif; color: #161616; background: #fff; } main { max-width: 560px; }
[data-part="signature"] { gap: 10px; } [data-el="ways"] { border: 1px solid #161616; } [data-el="ways"] > label { min-height: 44px; } [data-el="ways"] > label:has(:checked) { background: #161616; color: #fff; }
[data-el="paper"] { border: 1px solid #161616; background: linear-gradient(#757575 0 0) 50% 70% / 88% 1px no-repeat; } [data-el="line"] { stroke-width: 4; } [data-el="words"] { font: italic 400 92px "Snell Roundhand", "Segoe Script", cursive; }
[data-el="foot"] { gap: 12px; } [data-el="input"], button { box-sizing: border-box; min-height: 44px; padding: 0 12px; border: 1px solid #161616; background: #fff; color: #161616; font: inherit; } button[aria-disabled="true"] { border-color: #bbb; color: #757575; }
:focus-visible { outline: 2px solid #161616; outline-offset: 2px; } #got { max-width: 100%; max-height: 90px; }
[data-el="ways"] { display: none; }
</style>

<main>
<fieldset data-part="signature" data-el="signature">
<legend data-el="label">Signature of the person who took it</legend>
<div data-el="ways"><label><input type="radio" data-el="way" form="" name="signature-way" value="draw" checked><span>Draw</span></label><label><input type="radio" data-el="way" form="" name="signature-way" value="type"><span>Type</span></label></div>
<svg data-el="paper" viewBox="0 0 600 300" role="img" aria-label="No signature yet" data-empty="No signature yet" data-drawn="A signature is drawn" data-typed="Signature: {words}"><path data-el="line" d=""/><text data-el="words" x="300" y="196" text-anchor="middle"></text></svg>
<div data-el="foot"><p data-el="hint">Write on the line, with a finger, a pen or the mouse.</p><label data-el="name"><span>Your name</span><input type="text" data-el="input" maxlength="60" autocomplete="name" spellcheck="false"></label><button type="button" data-part="button" data-el="clear" aria-disabled="true">Clear</button></div>
<p data-el="told" role="status"></p>
</fieldset>
</main>

<script type="module">
import './lib/signature.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Field](../parts/field.md), [Checkbox](../parts/checkbox.md), [Upload](../parts/upload.md), [Form](../parts/form.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: the ways are one stop, the field and the button one each |
| `ArrowLeft, ArrowRight, ArrowUp, ArrowDown` | native: the other way |
| `Enter, Space` | native, on the button |

| Gesture | What it does |
|---|---|
| stroke | with a finger, a pen or the mouse, on the paper: it draws. A point is a stroke too |

- Nobody must draw: with the keyboard alone one takes the other way and types
- A screen reader hears if the paper is empty, that a drawing is there, or which name is typed
- To change the way loses nothing
- A finger draws only on the paper, and while one types it scrolls there too
- The picture is dark on light, also when the page is dark

## What it is made of

### Elements

- **signature**: a fieldset; it is the component. disabled when nobody may sign now
- **label**: its legend
- **ways**: round the two ways, each in a label with its word in a span
- **way**: two native radios of one name, with the values draw and type, and `form=""`, so that they do not go out with a form. The library adds a number to the name, so that two signatures in one page do not share a choice. The one that is checked is the way it begins
- **paper**: an svg with viewBox="0 0 600 300" and `role="img"`. What it is called when it is empty, drawn and typed: `data-empty`, `data-drawn`, `data-typed` with {words}
- **line**: a path in it: what is drawn
- **words**: a text in it, in the middle: what is typed
- **foot**: round the hint, the name and the button
- **hint**: a p: what one does, while one draws
- **name**: a label round the input
- **input**: a native text input: the name as it is to stand there. With a name it goes out with a form
- **clear**: a native button: takes away what one sees, and not that of the other way
- **told**: an empty p with `role="status"`: a screen reader hears in it that a drawing is there, and that it is gone. Nobody sees it

#### Takes

- **`--signature-face`**: the letters of a typed one, as a font: of the theme or of the app. With none a script face of the device, and else the slanted one
- **`--signature-line`**: how thick the line of the hand is, on a paper of 600: 4 with none
- **`--signature-wide`**: how wide it gets at the most, 560px with none

#### Layout

`signature.css`: the ways, the paper, two to one, and one row under it. The hint and the field share one place, so to change the way moves nothing

#### The rule

nobody must draw: a typed name gives the same picture. The two ways are kept apart, so to change the way loses neither. What is drawn is kept in units of the paper and not of the screen, so it is the same on each. The picture is black on nothing, whatever the page looks like

### States

- **rest**: as it is
- **hover**: `way:hover`, `paper:hover`, `input:hover`, `clear:hover`
- **focus**: `way:focus-visible`, `input:focus-visible`, `clear:focus-visible`
- **pressed**: `way:active`, `clear:active`
- **chosen**: `way:checked`, and `data-way` on the component
- **held**: `data-held` on the component: a stroke is on its way
- **empty**: `data-is="empty"`
- **drawn**: `data-is="drawn"`
- **typed**: `data-is="typed"`
- **off**: `clear[aria-disabled="true"]`: it is empty
- **disabled**: the fieldset is disabled
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {is, words}, at the end of each stroke, at each letter, after clear and when the way changes. is: empty, drawn or typed. It stops nothing

#### Calls

- **picture(el, {wide, ink, ground, type, air})**: a promise of a Blob, or of null when it is empty: a PNG cut to its ink, black, with nothing behind it. wide: px for the whole paper, 1200 with none; ink and ground: colours; type: "image/jpeg" with a ground; air: what is free round it
- **`signatureOf(el)`**: {is, words, path}: for an app that lets a person come back to a page that is not sent. The app keeps it, or does not
- **put(el, that)**: puts one there with no event. With nothing it is empty

```js
import { signatureOf, put, picture } from './lib/signature.js';
```

### Rules

#### The library never

- stores a signature or sends it
- says that it is valid: what a signature is worth is a question of the law and of the app
- takes the scroll of the page while one types

#### The library writes

- d on the path, the words and their size in the text
- `data-is`, `data-way` and `data-held` on the component, `aria-label` on the paper
- `aria-disabled` on the button, a number at the end of the name of the radios, and the words that are heard

#### When your app draws the state (data-controlled)

nothing changes in what one draws and types: that is no state of the app. The app does not write in the component while a stroke is on its way

#### A theme draws

- a paper on which the ink has 4.5:1, and the line that one writes on
- which of the two ways is chosen, in more than its colour
- a focus mark with 3:1
- a hit area of 44 by 44 px or more; 24 or more when dense
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`cfafccf2`](https://github.com/apcanario/toolkit/commit/cfafccf2), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

docs/plans/ar-23/README.md, the line "Signature", and WCAG 2.2, 2.1.1: what is drawn by hand has another way with the keyboard. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
