[Reading and media](../components.md#reading-and-media)

# Qr code

(In progress)

A link or a short text as a code, so that a phone gets it with its camera.

It works, but not each theme draws it yet.

## The component

### The menu of a bakery

**Good.** It says what one gets, and the same address stands beside the code.

qr-code.menu.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/qr-code.css">
<style>body { margin: 16px; font: 16px/1.35 system-ui, sans-serif; } figure { gap: 16px 24px; } [data-el="place"]:not(:has(> [hidden][data-el="code"])) { background: #fff; fill: #101014; } [data-el="place"] { border: 1px solid #ccc; } [data-el="link"] { display: inline-flex; align-items: center; min-height: 44px; color: inherit; } button { min-height: 44px; font: inherit; }</style>

<main>
<figure data-part="qr-code" data-el="qr-code" aria-labelledby="menu-code">
<div data-el="place" hidden>
<svg data-el="code" role="img" aria-label="QR code with the link to the menu"><path data-el="dots"></path></svg>
<div data-el="said" role="status"><p data-el="waits" hidden>The code is on its way</p><p data-el="old" hidden>This code is too old</p><p data-el="read" hidden>A phone has read it. Go on there</p><p data-el="long" hidden>Too long for a code. Use the link</p></div>
<button type="button" data-part="button" data-kind="main" data-el="again" hidden>New code</button>
</div>
<figcaption data-el="words"><strong data-el="name" id="menu-code">The menu on your phone</strong><span data-el="more">Point the camera of the phone at the code, or open the link.</span><a data-el="link" href="https://example.org/menu">example.org/menu</a></figcaption>
</figure>
</main>

<script type="module">
import './lib/qr-code.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Qr code from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py qr-code --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`qr-code.js`](../try/lib/qr-code.js)
- [`lib.css`](../try/lib/lib.css)
- [`qr-code.css`](../try/lib/qr-code.css)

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

- A person reads on a large screen, or on paper, and wants to go on with the phone (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "QR code": for print and phones)
- A phone must get something that is long to type, as the name of a network (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "QR code, watermark": turns a link into a code for a phone)

### Not when

- The person reads on the phone already
  
  **Then: The native `<a>`**. A phone cannot photograph its own screen: there the link alone is enough.
- The person needs the text on the same computer
  
  **Then: [Copy](../parts/copy.md)**. One press puts it on the clipboard.
- The text is long
  
  **Then: Nothing here**. Each letter makes the squares finer, and a camera fails: put the text on a page and give its address.

**Other components send you here when**

- A person wants it on the phone, and not on this computer (Rather than [Copy](copy.md): the clipboard does not reach the phone; a camera does)
- A phone shows the code to another device (Rather than [One time code](one-time-code.md): a camera reads it, and nobody types)

## How to use it

### Your app gives

- An address that is short and stays, above all for paper
- What the code is for, in words
- A page at that address that works on a phone
- With a code that ends: `data-is="old"` at the right time, and a new address after the press on the button

**The markup alone, with no script**

qr-code.html:

```html
<figure data-part="qr-code" data-el="qr-code" aria-labelledby="menu-code">
<div data-el="place" hidden>
<svg data-el="code" role="img" aria-label="QR code with the link to the menu"><path data-el="dots"></path></svg>
<div data-el="said" role="status"><p data-el="waits" hidden>The code is on its way</p><p data-el="old" hidden>This code is too old</p><p data-el="read" hidden>A phone has read it. Go on there</p><p data-el="long" hidden>Too long for a code. Use the link</p></div>
<button type="button" data-part="button" data-kind="main" data-el="again" hidden>New code</button>
</div>
<figcaption data-el="words"><strong data-el="name" id="menu-code">The menu on your phone</strong><span data-el="more">Point the camera of the phone at the code, or open the link.</span><a data-el="link" href="https://example.org/menu">example.org/menu</a></figcaption>
</figure>
```

## Get the most out of it

### Words

- The name says what one gets: "The menu on your phone", and not "Scan me"
- The link shows the address, so a person knows where the code goes before they use it
- An old code says so, and the button says what comes: "New code"

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- Read by three decoders from pictures of the screen, and by no real phone yet
- Text of at most 666 bytes with the usual repair; from about 330 on it is wider than 240 px
- In a place that is too narrow for 3 px for each square the squares get smaller, and a camera must come nearer
- No picture in the middle: it covers a part of the code
- With no script there is the link and no code
- Letters outside of ASCII are sent as UTF-8 with no sign that says so: the decoders that were tried read them
- No person has tested it with a screen reader

### A code alone

**Not so.** Nobody knows where it goes, and a person with no camera or with a screen reader gets nothing.

qr-code.bad-alone.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/qr-code.css">
<style>body { margin: 16px; font: 16px/1.35 system-ui, sans-serif; } figure { gap: 16px 24px; } [data-el="place"]:not(:has(> [hidden][data-el="code"])) { background: #fff; fill: #101014; } [data-el="place"] { border: 1px solid #ccc; } [data-el="link"] { display: inline-flex; align-items: center; min-height: 44px; color: inherit; } button { min-height: 44px; font: inherit; }</style>

<main>
<figure data-part="qr-code" data-el="qr-code" data-text="https://example.org/menu" aria-label="Code">
<div data-el="place" hidden>
<svg data-el="code" role="img" aria-label="Code"><path data-el="dots"></path></svg>
<div data-el="said" role="status"><p data-el="waits" hidden>The code is on its way</p><p data-el="old" hidden>This code is too old</p><p data-el="read" hidden>A phone has read it. Go on there</p><p data-el="long" hidden>Too long for a code. Use the link</p></div>
<button type="button" data-part="button" data-kind="main" data-el="again" hidden>New code</button>
</div>
<figcaption data-el="words"><strong data-el="name">Scan me</strong></figcaption>
</figure>
</main>

<script type="module">
import './lib/qr-code.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Copy](../parts/copy.md), [Large picture](../parts/large-picture.md), [One time code](../parts/one-time-code.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: to the link, or to the button |
| `Enter, Space` | native: the link opens, the button asks for a new code. The focus goes to the component while it waits, and to the link when the code is there |

- The code has a name for a screen reader, and the link beside it does the same with no camera
- With a text and no link, write the same text beside the code
- That a code is old, on its way or read is said one time
- After the press on the button the focus stays in the component, and goes to the new link
- In dark mode and with forced colours the code stays dark on light: some cameras read nothing else

## What it is made of

### Elements

- **qr-code**: a figure, named by `aria-labelledby`; it is the component
- **place**: with hidden in the markup: the square with the code, or with the words in its place. The library shows it
- **code**: in place: an svg with `role="img"` and an `aria-label` that says what the code is for
- **dots**: in code: an empty path. The library writes the dark squares into it
- **said**: in place, with `role="status"`: round the four lines below, so a screen reader hears the one that comes
- **waits**: in said, with hidden: words for a code that is on its way
- **old**: in said, with hidden: words for a code that holds no longer
- **read**: in said, with hidden: words for a code that a phone has read
- **long**: in said, with hidden: words for a text that is too long for a code
- **again**: optional, in place: a button with hidden, for a new code. It shows while the code is old
- **words**: a figcaption, beside the code
- **name**: in words: what one gets, in a few words
- **more**: optional, in words: what to do, or the same text for a person who has no camera
- **link**: optional, in words: a native link. Its address is what the code says, so the two are never different

#### Takes

- **`data-text`**: on the component: the text of the code, when it is not the address of the link
- **`data-is`**: on the component: "waits", "old" or "read", from the app. With none the code is there. With no link and no text it waits
- **`data-level`**: on the component: how much of the code may be dirty or covered: L 7 %, M 15 %, Q 25 %, H 30 %. M with none. It gets more by itself where that makes the code no larger
- **`--qr-size`**: how wide the place of the code is: 240px, and 180px dense. In it each square is a whole number of pixels, 3 or more, and a long text makes the place wider

#### Layout

`qr-code.css`: the code, and the words beside it, or under it in a narrow place. The place keeps its size while there is no code, so nothing jumps. Each square is a whole number of pixels, as long as the place is wide enough for it. On paper the button is away

#### Order

- **said, again**: as one reads: the words, and under them the button

#### The rule

the code is made in the page: no request, and nobody else sees the text. An old code is taken out of the page, and not only covered

### States

- **rest**: the code is there
- **hover**: `link:hover`, `again:hover`
- **focus**: `link:focus-visible`, `again:focus-visible`
- **pressed**: `link:active`, `again:active`
- **waits**: `[data-is="waits"]`, or nothing to say: words in the place, and no link
- **old**: `[data-is="old"]`: words and the button in the place, and no link
- **read**: `[data-is="read"]`: words in the place, and no link
- **too long**: more than 666 bytes at M, 858 at L, 482 at Q, 382 at H: words in the place, and the link stays
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller

### Events

- **`partchange`**: { again: true } on the component, after a press on the button. The component waits then, until the app has brought a new address or text and taken `data-is` away; it can do so at once, in the listener. One that draws the whole component again there gives it an id, or the focus is lost. `preventDefault()` keeps the old state

#### Calls

- **codeOf(text, level)**: the code of a text as rows of 0 and 1, or null when it is too long
- **`pathOf(code)`**: the same as a path of an svg, with its viewBox

```js
import { codeOf, pathOf } from './lib/qr-code.js';
```

### Rules

#### The library never

- sends the text to a service
- says that a phone has read it: the app knows that
- puts a picture into the middle of the code
- shortens a link

#### The library writes

- hidden on place, code, waits, old, read, long, again, link and more
- viewBox on code, d on dots
- `--qr-count` on the component
- `data-is="waits"` after a press on the button
- `tabindex="-1"` on the component, as long as it has the focus

#### When your app draws the state (data-controlled)

with `data-controlled` the app writes all of these, with `codeOf()` and `pathOf()`; the library sends `partchange`

#### A theme draws

- dark squares on a light ground in light and in dark, with 7:1 or more
- four squares of free ground round the code
- a line round the place
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more, 24 or more when dense
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`1ba7adeb`](https://github.com/apcanario/toolkit/commit/1ba7adeb), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

The line "QR code, watermark" of docs/plans/ar-17/README.md ("QR code" in short-list.md: for print and phones): the states of Ant Design, the text name and the link beside it. The code itself: ISO/IEC 18004. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
