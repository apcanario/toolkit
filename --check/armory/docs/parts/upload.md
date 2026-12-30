[Inputs and selection](../components.md#inputs-and-selection)

# Upload

(In progress)

A place for files, to pick or to drop, and a row for each one that says how far it is and what became of it.

It works, but not each theme draws it yet.

## The component

### Bills, one of which fails

**Good.** Each file has its own way and its own end, and the one that failed can be tried again in its place.

upload.bills.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/upload.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-part="upload"] { max-width: 420px; }
[data-el="area"] { display: grid; place-items: center; min-height: 88px; border: 1px dashed; }
[data-el="area"][data-over] { border-style: solid; background: #ddd; color: #000; }
[data-el="area"]:has(:focus-visible) { outline: 2px solid; outline-offset: 2px; }
[data-el="again"], [data-el="remove"] { min-width: 44px; min-height: 44px; }
</style>

<main>
<div data-part="upload" data-el="upload" data-most="5000000" data-wrong-type="This is no PDF and no picture" data-too-large="Larger than 5 MB" data-failed="Did not arrive. Try it again">
<div data-part="field" data-el="field">
<label data-el="label" for="bills">Bills</label>
<div data-el="area"><input data-el="input" id="bills" type="file" multiple accept=".pdf,image/*"><label data-el="call" for="bills">Choose files, or drop them here</label></div>
<p data-el="hint">PDF or picture, up to 5 MB. At most 3 files</p>
</div>
<p data-el="full" role="status" data-text="There is room for 3 files. Left out: {count}"></p>
<ul data-el="rows" aria-label="Files" hidden>
<li data-el="row" hidden><div data-part="progress" data-el="progress"><span data-el="label"></span> <span data-el="value"></span> <progress data-el="bar" max="100" value="0" hidden></progress><p data-el="said" role="status"><span data-el="start" hidden><span data-el="of"></span> On its way</span><span data-el="done" hidden><span data-el="of"></span> Is here</span><span data-el="failed" hidden><span data-el="of"></span> <span data-el="why"></span></span></p></div><span data-el="size"></span> <button type="button" data-el="again" aria-label="Try again" hidden>↻</button> <button type="button" data-el="remove" aria-label="Remove">✕</button></li>
<li data-el="row" hidden><div data-part="progress" data-el="progress"><span data-el="label"></span> <span data-el="value"></span> <progress data-el="bar" max="100" value="0" hidden></progress><p data-el="said" role="status"><span data-el="start" hidden><span data-el="of"></span> On its way</span><span data-el="done" hidden><span data-el="of"></span> Is here</span><span data-el="failed" hidden><span data-el="of"></span> <span data-el="why"></span></span></p></div><span data-el="size"></span> <button type="button" data-el="again" aria-label="Try again" hidden>↻</button> <button type="button" data-el="remove" aria-label="Remove">✕</button></li>
<li data-el="row" hidden><div data-part="progress" data-el="progress"><span data-el="label"></span> <span data-el="value"></span> <progress data-el="bar" max="100" value="0" hidden></progress><p data-el="said" role="status"><span data-el="start" hidden><span data-el="of"></span> On its way</span><span data-el="done" hidden><span data-el="of"></span> Is here</span><span data-el="failed" hidden><span data-el="of"></span> <span data-el="why"></span></span></p></div><span data-el="size"></span> <button type="button" data-el="again" aria-label="Try again" hidden>↻</button> <button type="button" data-el="remove" aria-label="Remove">✕</button></li>
</ul>
</div>
</main>

<script type="module">
import './lib/field.js';
import './lib/progress.js';
import { arrived, failed, went } from './lib/upload.js';
import { mount } from './lib/core.js';

mount(document);
// a server that is made up: each second file fails the first time. In an app: XMLHttpRequest, whose upload.onprogress says how far it is
let sent = 0;
const send = (item, fails) => {
  let share = 0;
  const step = setInterval(() => {
    share += .1;
    // false: the file was taken away in the meantime
    if (!went(item, share)) clearInterval(step);
    else if (fails && share > .5) { clearInterval(step); failed(item); }
    else if (share >= 1) { clearInterval(step); arrived(item); }
  }, 200);
};
document.addEventListener('partchange', ({ detail }) => {
  if (detail.what === 'add') for (const item of detail.items) send(item, ++sent % 2 === 0);
  if (detail.what === 'again') setTimeout(send, 0, detail.item, false);
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Upload from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Field and Progress and Button come too: the examples have them. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py upload field progress button --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
- [`entry.js`](../try/lib/entry.js)
- [`field.js`](../try/lib/field.js)
- [`file-preview.js`](../try/lib/file-preview.js)
- [`progress.js`](../try/lib/progress.js)
- [`said.js`](../try/lib/said.js)
- [`upload.js`](../try/lib/upload.js)
- [`lib.css`](../try/lib/lib.css)
- [`file-preview.css`](../try/lib/file-preview.css)
- [`progress.css`](../try/lib/progress.css)
- [`upload.css`](../try/lib/upload.css)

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

- A person adds bills, pictures or papers to a record, some at a time (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "File upload": lets a person add files with a button or by dropping them)
- Files take a while to go, or can fail on their way (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Upload": drop files, see how far)
- A person gives one picture or one paper, and sees it before it goes (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-23/README.md), the line "Upload": one file fills the whole place)

### Not when

- It is one small file, sent with a form and seldom
  
  **Then: The native `<input type=file>`**. The browser has all of it, and a field round it has the label and the error.
- The app makes the file, or brings it from another place
  
  **Then: [Progress](../parts/progress.md)**. Nobody picks a file there: how far it is is all there is to say.
- The pictures are there to be looked at
  
  **Then: [Gallery](../parts/gallery.md)**. Here one brings files. A picture is shown only to say which file it is.
- A person puts things of the app in an order
  
  **Then: [Edit list](../parts/edit-list.md)**. This place takes files of the device, and its rows do not move.
- The files are there already, and one looks at them or opens them
  
  **Then: [File preview](../parts/file-preview.md)**. It is the tile of one file, with no place to bring more.

**Other components send you here when**

- It is a file, and more than one can come (Rather than [Field](field.md): it has a row for each, and says how far it is)
- The signature is there already, as a file (Rather than [Signature](signature.md): it takes the picture as it is)
- Files are on their way to a server (Rather than [File preview](file-preview.md): it says how far each one is. With one file it shows this tile in its place)
- Files come from outside the page (Rather than [Move by hand](move-by-hand.md): it takes what is dropped from another window)
- The files are still to come (Rather than [Page strip](page-strip.md): the strip has pages that are there already)

## How to use it

### Your app gives

- One empty row for each file that there can be; a loop writes them
- What may come in: accept, `data-most`, and multiple. The hint says the same in words
- The words for a wrong type, for one that is too large, and for one that did not arrive
- The sending: a listener of `partchange` takes the items and calls `went()`, `arrived()` and `failed()`. With no listener the files go with the form
- A stop of its request, when it hears that a file is taken away or finds it in replaces
- The check on the server: accept and `data-most` are help for a person, and no lock
- For a button that saves: one function that takes a file and gives a promise. The state of the row, the way of the file, a second try and the stop come from that
- To get the most out of it: send at once, so that a file that fails is seen while the person is still there; let a person paste, for a picture of the screen is a file that has no place yet; and with one file let it fill the place, so that a wrong one is seen before it goes

Each example runs as you copy it: alone in an empty page, with `lib/` beside it and no theme.

### One picture that fills the place

**Good.** One sees which picture it is, and can pick, drop or paste another one over it. How far it is stands under the place.

upload.place.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/upload.css">
<link rel="stylesheet" href="./lib/file-preview.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-part="upload"] { max-width: 420px; }
[data-el="area"] { display: grid; place-items: center; min-height: 260px; padding: 12px; border: 1px dashed; }
[data-el="area"][data-over] { border-style: solid; background: #ddd; color: #000; }
[data-el="area"]:has(:focus-visible) { outline: 2px solid; outline-offset: 2px; }
[data-el="again"], [data-el="remove"] { min-width: 44px; min-height: 44px; }
[data-el="rows"]:not([hidden]) { place-self: stretch; }
[data-el="view"] { background: #eee; color: #000; }
</style>

<main>
<div data-part="upload" data-el="upload" data-paste="page" data-most="5000000" data-wrong-type="This is no picture" data-too-large="Larger than 5 MB" data-failed="Did not arrive. Try it again">
<div data-part="field" data-el="field">
<label data-el="label" for="cover">Picture of the cover</label>
<div data-el="area"><input data-el="input" id="cover" type="file" accept="image/*"><label data-el="call" for="cover">Choose a picture, or drop it here</label>
<ul data-el="rows" aria-label="Picture" hidden>
<li data-el="row" data-progress="cover-way" hidden><div data-part="file-preview" data-el="preview"><div data-el="text"><span data-el="name"></span><span data-el="size"></span></div><div data-el="view"><span data-el="kind" aria-hidden="true"></span><img data-el="picture" alt=""><span data-el="none" hidden>No picture</span><span data-el="broken" hidden>Cannot be shown</span></div></div><button type="button" data-el="again" aria-label="Try again" hidden>↻</button><button type="button" data-el="remove" aria-label="Remove">✕</button></li>
</ul>
</div>
<p data-el="hint">One picture, up to 5 MB. Or paste one</p>
</div>
<p data-el="full" role="status" data-text="Only one picture. Left out: {count}"></p>
<div data-part="progress" data-el="progress" id="cover-way" hidden><span data-el="label"></span> <span data-el="value"></span> <progress data-el="bar" max="100" value="0" hidden></progress><p data-el="said" role="status"><span data-el="start" hidden><span data-el="of"></span> On its way</span><span data-el="done" hidden><span data-el="of"></span> Is here</span><span data-el="failed" hidden><span data-el="of"></span> <span data-el="why"></span></span></p></div>
</div>
</main>

<script type="module">
import './lib/field.js';
import './lib/progress.js';
import { arrived, went } from './lib/upload.js';
import { mount } from './lib/core.js';

mount(document);
// a server that is made up. In an app: XMLHttpRequest, whose upload.onprogress says how far it is
document.addEventListener('partchange', ({ detail }) => {
  if (detail.what !== 'add') return;
  for (const item of detail.items) {
    let share = 0;
    // false: the picture was taken away, or another one took its place
    const step = setInterval(() => { share += .1; if (!went(item, share)) clearInterval(step); else if (share >= 1) { clearInterval(step); arrived(item); } }, 200);
  }
});
</script>
```

### Files that one saves, each or all

**Good.** The app gives one function, and both buttons use it. One that fails does not stop the others.

upload.save.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/upload.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-part="upload"] { max-width: 420px; }
[data-el="area"] { display: grid; place-items: center; min-height: 88px; border: 1px dashed; }
[data-el="area"][data-over] { border-style: solid; background: #ddd; color: #000; }
[data-el="area"]:has(:focus-visible) { outline: 2px solid; outline-offset: 2px; }
[data-el="again"], [data-el="remove"], [data-el="save"], [data-el="save-all"] { min-width: 44px; min-height: 44px; }
</style>

<main>
<div data-part="upload" data-el="upload" data-paste data-most="5000000" data-wrong-type="This is no PDF and no picture" data-too-large="Larger than 5 MB" data-failed="Did not arrive. Try it again">
<div data-part="field" data-el="field">
<label data-el="label" for="bills">Bills</label>
<div data-el="area"><input data-el="input" id="bills" type="file" multiple accept=".pdf,image/*"><label data-el="call" for="bills">Choose files, or drop them here</label></div>
<p data-el="hint">PDF or picture, up to 5 MB. At most 3 files</p>
</div>
<p data-el="full" role="status" data-text="There is room for 3 files. Left out: {count}"></p>
<ul data-el="rows" aria-label="Files" hidden>
<li data-el="row" hidden><div data-part="progress" data-el="progress"><span data-el="label"></span> <span data-el="value"></span> <progress data-el="bar" max="100" value="0" hidden></progress><p data-el="said" role="status"><span data-el="start" hidden><span data-el="of"></span> On its way</span><span data-el="done" hidden><span data-el="of"></span> Is here</span><span data-el="failed" hidden><span data-el="of"></span> <span data-el="why"></span></span></p></div><span data-el="size"></span> <button type="button" data-el="save" aria-label="Save" hidden>Save</button> <button type="button" data-el="again" aria-label="Try again" hidden>↻</button> <button type="button" data-el="remove" aria-label="Remove">✕</button></li>
<li data-el="row" hidden><div data-part="progress" data-el="progress"><span data-el="label"></span> <span data-el="value"></span> <progress data-el="bar" max="100" value="0" hidden></progress><p data-el="said" role="status"><span data-el="start" hidden><span data-el="of"></span> On its way</span><span data-el="done" hidden><span data-el="of"></span> Is here</span><span data-el="failed" hidden><span data-el="of"></span> <span data-el="why"></span></span></p></div><span data-el="size"></span> <button type="button" data-el="save" aria-label="Save" hidden>Save</button> <button type="button" data-el="again" aria-label="Try again" hidden>↻</button> <button type="button" data-el="remove" aria-label="Remove">✕</button></li>
<li data-el="row" hidden><div data-part="progress" data-el="progress"><span data-el="label"></span> <span data-el="value"></span> <progress data-el="bar" max="100" value="0" hidden></progress><p data-el="said" role="status"><span data-el="start" hidden><span data-el="of"></span> On its way</span><span data-el="done" hidden><span data-el="of"></span> Is here</span><span data-el="failed" hidden><span data-el="of"></span> <span data-el="why"></span></span></p></div><span data-el="size"></span> <button type="button" data-el="save" aria-label="Save" hidden>Save</button> <button type="button" data-el="again" aria-label="Try again" hidden>↻</button> <button type="button" data-el="remove" aria-label="Remove">✕</button></li>
</ul>
<button type="button" data-part="button" data-el="save-all" data-kind="main" aria-disabled="true">Save all</button>
</div>
</main>

<script type="module">
import './lib/button.js';
import './lib/field.js';
import './lib/progress.js';
import { saves } from './lib/upload.js';
import { mount } from './lib/core.js';

mount(document);
// a server that is made up: each second file fails the first time. In an app: fetch(address, { method: 'POST', body: item.file, signal })
let sent = 0;
const known = new Set();
saves(document.querySelector('[data-part="upload"]'), async (item, share, signal) => {
  const fails = !known.has(item.file) && ++sent % 2 === 0;
  known.add(item.file);
  for (let part = 0; part < 1; part += .1) {
    await new Promise(done => setTimeout(done, 200));
    if (signal.aborted) return;
    if (fails && part > .5) throw new Error('no network');
    share(part);
  }
});
</script>
```

**The markup alone, with no script**

upload.html:

```html
<div data-part="upload" data-el="upload" data-most="5000000" data-wrong-type="This is no PDF and no picture" data-too-large="Larger than 5 MB" data-failed="Did not arrive. Try it again">
<div data-part="field" data-el="field">
<label data-el="label" for="bills">Bills</label>
<div data-el="area"><input data-el="input" id="bills" name="bills" type="file" multiple accept=".pdf,image/*"><label data-el="call" for="bills">Choose files, or drop them here</label></div>
<p data-el="hint">PDF or picture, up to 5 MB. At most 4 files</p>
<p data-el="error" hidden>Add at least one bill</p>
</div>
<p data-el="full" role="status" data-text="There is room for 4 files. Left out: {count}"></p>
<ul data-el="rows" aria-label="Files">
<li data-el="row">
<div data-part="progress" data-el="progress" data-is="done">
<span data-el="label">may.pdf</span><span data-el="value">100%</span>
<progress data-el="bar" max="100" value="100"></progress>
<p data-el="said" role="status"><span data-el="start" hidden><span data-el="of">may.pdf</span> On its way</span><span data-el="done"><span data-el="of">may.pdf</span> Is here</span><span data-el="failed" hidden><span data-el="of">may.pdf</span> <span data-el="why"></span></span></p>
</div>
<span data-el="size">0.4 MB</span>
<button type="button" data-el="again" aria-label="Try again" hidden></button>
<button type="button" data-el="remove" aria-label="Remove"></button>
</li>
<li data-el="row">
<div data-part="progress" data-el="progress" data-is="work">
<span data-el="label">june.pdf</span><span data-el="value">40%</span>
<progress data-el="bar" max="100" value="40"></progress>
<p data-el="said" role="status"><span data-el="start"><span data-el="of">june.pdf</span> On its way</span><span data-el="done" hidden><span data-el="of">june.pdf</span> Is here</span><span data-el="failed" hidden><span data-el="of">june.pdf</span> <span data-el="why"></span></span></p>
</div>
<span data-el="size">2.4 MB</span>
<button type="button" data-el="again" aria-label="Try again" hidden></button>
<button type="button" data-el="remove" aria-label="Remove"></button>
</li>
<li data-el="row">
<div data-part="progress" data-el="progress" data-is="failed">
<span data-el="label">july.png</span><span data-el="value">70%</span>
<progress data-el="bar" max="100" value="70"></progress>
<p data-el="said" role="status"><span data-el="start" hidden><span data-el="of">july.png</span> On its way</span><span data-el="done" hidden><span data-el="of">july.png</span> Is here</span><span data-el="failed"><span data-el="of">july.png</span> <span data-el="why">Did not arrive. Try it again</span></span></p>
</div>
<span data-el="size">1.2 MB</span>
<button type="button" data-el="again" aria-label="Try again"></button>
<button type="button" data-el="remove" aria-label="Remove"></button>
</li>
<li data-el="row" hidden>
<div data-part="progress" data-el="progress">
<span data-el="label"></span><span data-el="value"></span>
<progress data-el="bar" max="100" value="0" hidden></progress>
<p data-el="said" role="status"><span data-el="start" hidden><span data-el="of"></span> On its way</span><span data-el="done" hidden><span data-el="of"></span> Is here</span><span data-el="failed" hidden><span data-el="of"></span> <span data-el="why"></span></span></p>
</div>
<span data-el="size"></span>
<button type="button" data-el="again" aria-label="Try again" hidden></button>
<button type="button" data-el="remove" aria-label="Remove"></button>
</li>
</ul>
</div>
```

## Get the most out of it

### Words

- The label says what for: "Bills". The place says what one can do: "Choose files, or drop them here"
- The hint has the types, the size and the number: "PDF or picture, up to 5 MB. At most 5 files"
- An error says what is so: "Larger than 5 MB", and at a bad end what to do: "Did not arrive. Try it again"
- A line in a row is read after the name of its file: "may.pdf Is here"
- Where one can paste say so in the hint: "Or paste a picture"
- "Save" and "Save all" when the person decides when; no button when the app sends at once

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- As many files as there are rows. A file that did not get in needs a row too; where none is free one line under the place says why. For one file write two rows
- A folder is not opened: it is refused
- A file that failed and is picked again has two rows until one is taken away
- The form can be sent while a file is on its way: an app that sends the files itself holds it back
- A file that was in the page from the start and is taken away does not come back with a reset
- Before the script runs it is the file input of the browser: it takes the last pick alone, and shows no names
- No person has tested it with a screen reader
- It sends nothing itself: a function of the app does
- A picture of the file only where one file fills the place
- A phone has no way to paste into it: there one picks
- In a shadow root a paste is heard only while the focus is in it
- A saved file is not saved again with "Save all", also when the app has changed what it makes of it

### A file is refused, and nobody says why

**Not so.** The words for a wrong type and for a size are missing: the row is there with an empty line, and the person tries the same file again.

upload.bad-silent.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/upload.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-part="upload"] { max-width: 420px; }
[data-el="area"] { display: grid; place-items: center; min-height: 88px; border: 1px dashed; }
[data-el="area"][data-over] { border-style: solid; background: #ddd; color: #000; }
[data-el="area"]:has(:focus-visible) { outline: 2px solid; outline-offset: 2px; }
[data-el="again"], [data-el="remove"] { min-width: 44px; min-height: 44px; }
</style>

<main>
<div data-part="upload" data-el="upload" data-most="5000000">
<div data-part="field" data-el="field">
<label data-el="label" for="bills">Bills</label>
<div data-el="area"><input data-el="input" id="bills" type="file" multiple accept=".pdf,image/*"><label data-el="call" for="bills">Choose files, or drop them here</label></div>
<p data-el="hint">PDF or picture, up to 5 MB. At most 3 files</p>
</div>
<p data-el="full" role="status" data-text="There is room for 3 files. Left out: {count}"></p>
<ul data-el="rows" aria-label="Files" hidden>
<li data-el="row" hidden><div data-part="progress" data-el="progress"><span data-el="label"></span> <span data-el="value"></span> <progress data-el="bar" max="100" value="0" hidden></progress><p data-el="said" role="status"><span data-el="start" hidden><span data-el="of"></span> On its way</span><span data-el="done" hidden><span data-el="of"></span> Is here</span><span data-el="failed" hidden><span data-el="of"></span> <span data-el="why"></span></span></p></div><span data-el="size"></span> <button type="button" data-el="again" aria-label="Try again" hidden>↻</button> <button type="button" data-el="remove" aria-label="Remove">✕</button></li>
<li data-el="row" hidden><div data-part="progress" data-el="progress"><span data-el="label"></span> <span data-el="value"></span> <progress data-el="bar" max="100" value="0" hidden></progress><p data-el="said" role="status"><span data-el="start" hidden><span data-el="of"></span> On its way</span><span data-el="done" hidden><span data-el="of"></span> Is here</span><span data-el="failed" hidden><span data-el="of"></span> <span data-el="why"></span></span></p></div><span data-el="size"></span> <button type="button" data-el="again" aria-label="Try again" hidden>↻</button> <button type="button" data-el="remove" aria-label="Remove">✕</button></li>
<li data-el="row" hidden><div data-part="progress" data-el="progress"><span data-el="label"></span> <span data-el="value"></span> <progress data-el="bar" max="100" value="0" hidden></progress><p data-el="said" role="status"><span data-el="start" hidden><span data-el="of"></span> On its way</span><span data-el="done" hidden><span data-el="of"></span> Is here</span><span data-el="failed" hidden><span data-el="of"></span> <span data-el="why"></span></span></p></div><span data-el="size"></span> <button type="button" data-el="again" aria-label="Try again" hidden>↻</button> <button type="button" data-el="remove" aria-label="Remove">✕</button></li>
</ul>
</div>
</main>

<script type="module">
import './lib/field.js';
import './lib/progress.js';
import './lib/upload.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[File preview](../parts/file-preview.md), [Used space](../parts/used-space.md), [Field](../parts/field.md), [Progress](../parts/progress.md), [Edit list](../parts/edit-list.md), [Form](../parts/form.md), [Signature](../parts/signature.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: the place for the files, then the buttons of each row |
| `Enter, Space` | on the place: opens the window with the files of the device (native). On a button of a row: tries the file again, or takes it away; then the focus is on the same button of the next file, of the one before, or on the place |
| `Control+V, Command+V` | with `data-paste`: the files that were copied come in, as with a drop |

- The place is a native file input with the label and what one can do as its name: by key, by voice and by finger
- A drop is never the only way: by key the window of the device opens
- Each button of a row is read with the name of its file: "Remove may.pdf"
- A file that did not get in, one that arrived and one that failed are said with their name. The steps between are not said
- After a file is taken away the focus is on the next one

## What it is made of

### Elements

- **upload**: any element round all of it; it is the component
- **field**: in it: the component `field`, with its label, its hint and its error, and with all of its contract
- **area**: in the field: the place for the files, round the input and the words
- **input**: in it: a native input `type="file"`. accept, multiple, required and name as in any other. One that the app sends itself has no name
- **call**: in it, after the input: a second label of the input, with what one can do here: "Choose files, or drop them here". The name of the input is that of both
- **full**: optional: an empty p. The library writes in it how many files did not fit, and why one was refused that found no row
- **rows**: a list with a name and with hidden. It stands after the field; or in the area, after `call`: then the one file fills the whole place
- **row**: one for each file that there can be, empty and with hidden. As many as there are, so many files fit
- **progress**: in each row: the component `progress` with no `data-is`, with all of its contract. Or anywhere else in the page, with an id and with hidden, and the row names it
- **label**: in it: the library writes the name of the file
- **value**: in it: the library writes how far it is, in percent
- **bar**: in it: a native progress
- **said**: in it: the three lines
- **start**: "On its way"
- **done**: "Is here"
- **failed**: round `why`
- **of**: in each of the three: an empty span. The library writes the name of the file in it, for the ear alone
- **why**: in failed: an empty span. The library writes in it why
- **size**: optional, in the row: the library writes how large the file is
- **preview**: optional, in a row that stands in the area: the component `file-preview`, empty, with its contract. The library puts the file in it
- **again**: optional, in the row: a native button with `aria-label`: "Try again". It is there after a file failed on its way
- **save**: optional, in the row: a native button with its word: "Save". It goes when the file is there; after a file failed `again` stands in its place
- **remove**: in the row: a native button with `aria-label`: "Remove". One reads it with the name of its file
- **save-all**: optional, after the rows: the component `button`, "Save all". It saves what is not there yet, also what failed

#### Takes

- **`data-most`**: on the component, optional: how large a file can be, in bytes
- **`data-wrong-type`**: on the component: the words at a file that `accept` does not take
- **`data-too-large`**: on the component: the words at a file that is larger than `data-most`
- **`data-failed`**: on the component: the words at a file that did not arrive
- **`data-paste`**: on the component, optional: files can be pasted. With no value while the focus is in the component; with "page" from anywhere in the page where nobody writes, and not from behind an open dialog. In a shadow root it is heard only while the focus is in it
- **`data-progress`**: on a row, optional: the id of its progress, when that stands outside of the row
- **`data-text`**: on full: "There is room for 3 files. Left out: {count}"

#### Layout

`upload.css`: the input lies over the whole area, and nobody sees it. Rows in the area lie over the input and let each press through, but for their buttons

#### Order

- **progress, remove**: as one reads

#### The rule

files that come later are added to those that are there; one that is there already is not added twice. With no multiple a new file takes the place of the old one. The input has the files that are kept, so they go with the form: not one that was refused, and not one that failed. A file that is dropped beside the place is not opened by the browser. A refused file with no free row is told in full. After a reset the picked files are gone, and those that stood in the page stay. A pasted file is as a dropped one. In an input that writes a paste stays a paste. A file that is refused never fills the place: full says why. Save all goes one after the other when there is no function for all, and one that fails does not stop the others

### States

- **rest**: as it is
- **hover**: `area:hover`, and the buttons `:hover`
- **focus**: `input:focus-visible`, to be drawn at the area; the buttons `:focus-visible`
- **pressed**: `area:active`, and the buttons `:active`
- **dragging over**: `area[data-over]`
- **not valid**: `input[aria-invalid="true"]`
- **disabled**: `input:disabled`, and `remove[aria-disabled="true"]`
- **with no files**: `rows[hidden]`
- **picked**: a row whose progress has no `data-is`: nothing is sent yet, and there is no bar
- **on its way**: `progress[data-is="work"]`
- **there**: `progress[data-is="done"]`
- **failed**: `progress[data-is="failed"]`: again is there
- **refused**: `row[data-refused]`: a wrong type, or too large. There is no bar and no again, and it goes when the next files come
- **full**: `full:not(:empty)`
- **one fills the place**: `area:has(> rows:not([hidden]))`. A press beside the buttons picks another file, and a drop takes its place
- **can be saved**: save is there, and save-all has no `aria-disabled`
- **saving all**: `save-all[aria-busy="true"]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {what: "add", items, refused, left, replaces}, before the files are there: items are those that get in, refused those that do not (row is null when none was free), left is how many right ones had no place, replaces is a list: the old item when only one can be there, else it is empty. {what: "save", items}, before they are saved. {what: "remove", item} and {what: "again", item}, before it happens. An item is {file, row, why}. `preventDefault()` leaves it as it is
- **input, change**: native, at the input, when it has all files that are kept

#### Calls

- **went(item, share)**: so much of it is sent, 0 to 1; with no share nobody knows how much there is
- **`arrived(item)`**: it is there
- **failed(item, why)**: it did not arrive. why: words for this one, or those of `data-failed`. All three give false when the file is not in the list any more
- **`itemsOf(part)`**: the items of the rows, in the order of the page
- **saves(part, one, all)**: the app says how files are saved, on a server or on the device. one(item, share, signal) takes one, all(items, share, signal) takes them all in one go; with one of the two both buttons use it. Each gives a promise: false or an error is a bad end. `share(0.4)` says how far it is, and signal is aborted when the files are taken away, and the others go on also when the function does not look at it. A save goes on when the component leaves the page
- **`saveAll(part)`**: as a press on save-all. Called while it is at work, it goes on with what came in since then
- **`sync(part)`**: the app calls it after it writes the files of the input in code

```js
import { itemsOf, saves, saveAll, went, arrived, failed } from './lib/upload.js';
import { sync } from './lib/core.js';
```

### Rules

#### The library never

- sends a file, or reads what is in it: a function of the app does
- makes a row
- writes a word: percent and size are written by the browser, in the language of the page
- says how far a file is at each step

#### The library writes

- the files of the input
- hidden on rows, on each row, on its bar, on again and on save, and on a progress outside of its row; `data-refused` on a row
- the order of the rows: an empty one goes to the end
- the text of label, value, of, why, size and full
- `data-is`, and the value of the bar
- `data-over` on the area
- `aria-labelledby` on again, save and remove, `aria-disabled` on them and on save-all, `aria-busy` on save-all

#### When your app draws the state (data-controlled)

the app draws the rows and writes the files of the input. The library sends `partchange` with what was picked or dropped, sorted into items, refused and left, and writes `data-over`. With save, remove and again the item has the row alone; save-all sends those that are not hidden, not refused, and not on their way or there; replaces is empty, and left does not know which rows the app has filled

#### A theme draws

- a place that one sees as one: at least as high as two lines of words, and larger than the button of a form
- a file that is over it, in more than its colour
- the focus of the input, at the place
- what `field` and `progress` ask for
- a refused and a failed file told from the others with no colour
- a mark on again and on remove
- one file in the place: the same air round all of it, and the place as high with it as without

### Status

- **State**: (In progress)
- **Since**: [`b9924ba7`](https://github.com/apcanario/toolkit/commit/b9924ba7), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "File upload" of docs/plans/ar-17/README.md, and the file uploader of Carbon. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
