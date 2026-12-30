[Lists and data](../components.md#lists-and-data)

# File preview

(In progress)

One file as a tile: its picture or its first page, its name and its size, and a plain word when there is no picture.

It works, but not each theme draws it yet.

## The component

### The files of an order

**Good.** A photo, a first page, a file with no picture and one that cannot be shown stand on one grid, and each says what it is. Pick a file under them, and it stands there too.

file-preview.order.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/file-preview.css">
<style>
/* a theme draws it. With no theme these lines do */
ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 16px; max-width: 720px; padding: 0; list-style: none; }
[data-el="view"] { background: #eee; color: #000; --preview-air: 12px; }
[data-el="kind"] { font-weight: 700; }
[data-part="file-preview"]:has(a:focus-visible) { outline: 2px solid; outline-offset: 2px; }
</style>

<main>
<ul id="files" aria-label="Files of the order">
<li><div data-part="file-preview" data-el="file-preview">
<div data-el="text"><a data-el="name" href="#harbour.jpg">harbour.jpg</a><span data-el="size">2.4 MB</span></div>
<div data-el="view"><span data-el="kind" aria-hidden="true">JPG</span><img data-el="picture" alt="" width="480" height="320" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='320'%3E%3Cpath fill='%23f2c14e' d='M0 0h480v320H0z'/%3E%3Cpath fill='%23101014' d='M0 230h480v90H0z'/%3E%3Cpath fill='%23d8433f' d='M232 48v150H112z'/%3E%3Cpath fill='%23fff' d='M248 80v118h96z'/%3E%3Cpath fill='%23101014' d='M104 210h272l-40 40H144z'/%3E%3C/svg%3E"><span data-el="none" hidden>No picture</span><span data-el="broken" hidden>Cannot be shown</span></div>
</div></li>
<li><div data-part="file-preview" data-el="file-preview">
<div data-el="text"><a data-el="name" href="#offer.pdf">offer.pdf</a><span data-el="size">0.4 MB</span></div>
<div data-el="view"><span data-el="kind" aria-hidden="true">PDF</span><img data-el="picture" alt="" width="320" height="420" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='420'%3E%3Cpath fill='%23fff' d='M0 0h320v420H0z'/%3E%3Cg fill='%239a9a96'%3E%3Cpath d='M40 150h220v8H40z'/%3E%3Cpath d='M40 174h240v8H40z'/%3E%3Cpath d='M40 198h232v8H40z'/%3E%3Cpath d='M40 222h160v8H40z'/%3E%3Cpath d='M40 262h240v8H40z'/%3E%3Cpath d='M40 286h226v8H40z'/%3E%3Cpath d='M40 310h120v8H40z'/%3E%3C/g%3E%3Cpath fill='%23101014' d='M40 44h150v22H40zM40 78h90v10H40z'/%3E%3Cpath fill='%23d8433f' d='M40 112h240v4H40z'/%3E%3C/svg%3E"><span data-el="none" hidden>No picture</span><span data-el="broken" hidden>Cannot be shown</span></div>
</div></li>
<li><div data-part="file-preview" data-el="file-preview">
<div data-el="text"><span data-el="name">orders.zip</span><span data-el="size">18 MB</span></div>
<div data-el="view"><span data-el="kind" aria-hidden="true">ZIP</span><img data-el="picture" alt=""><span data-el="none" hidden>No picture</span><span data-el="broken" hidden>Cannot be shown</span></div>
</div></li>
<li><div data-part="file-preview" data-el="file-preview">
<div data-el="text"><span data-el="name">scan.tif</span><span data-el="size">6.1 MB</span></div>
<div data-el="view"><span data-el="kind" aria-hidden="true">TIF</span><img data-el="picture" alt="" width="480" height="320" src="data:image/png,none"><span data-el="none" hidden>No picture</span><span data-el="broken" hidden>Cannot be shown</span></div>
</div></li>
</ul>
<template id="tile"><li><div data-part="file-preview" data-el="file-preview">
<div data-el="text"><span data-el="name"></span><span data-el="size"></span></div>
<div data-el="view"><span data-el="kind" aria-hidden="true"></span><img data-el="picture" alt=""><span data-el="none" hidden>No picture</span><span data-el="broken" hidden>Cannot be shown</span></div>
</div></li></template>
<label>One more <input type="file" id="more"></label>
</main>

<script type="module">
import { show } from './lib/file-preview.js';
import { mount } from './lib/core.js';

mount(document);
document.getElementById('more').addEventListener('change', ({ target }) => {
  const [file] = target.files, tile = document.getElementById('tile').content.cloneNode(true).firstElementChild;
  if (!file) return;
  document.getElementById('files').append(tile);
  // a picture is its own. For a paper an app gives the first page as the third value
  show(tile.firstElementChild, file);
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use File preview from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py file-preview --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`file-preview.js`](../try/lib/file-preview.js)
- [`lib.css`](../try/lib/lib.css)
- [`file-preview.css`](../try/lib/file-preview.css)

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

- A record has some files, and one knows them by how they look: photos, papers, drawings (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-23/README.md), the line "File preview": one file as a tile, with its picture or first page, name and size)
- A person has picked one file and wants to see that it is the right one before it goes (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-23/README.md), the line "Upload": one file fills the whole place)

### Not when

- The thing is no file: an offer, a course, a place
  
  **Then: [Card](../parts/card.md)**. A card has a title and words of its own. This one has the name of a file and nothing to add.
- The pictures belong together and one looks through them
  
  **Then: [Gallery](../parts/gallery.md)**. There the picture is all, and its file name says nothing to anybody.
- One picture is to be seen large
  
  **Then: [Large picture](../parts/large-picture.md)**. This tile leads there: its name is the button that opens it.
- Many files, and one looks for a name or a date
  
  **Then: [Work table](../parts/work-table.md)**. Rows can be sorted, and a hundred names are read faster than a hundred tiles.
- Files are on their way to a server
  
  **Then: [Upload](../parts/upload.md)**. It says how far each one is. With one file it shows this tile in its place.

**Other components send you here when**

- The files are there already, and one looks at them or opens them (Rather than [Upload](upload.md): it is the tile of one file, with no place to bring more)
- It is a file, with a name and a size and no words of its own (Rather than [Card](card.md): it shows the picture or the first page, and says when there is none)
- They are files, and one looks for the right one by its name too (Rather than [Gallery](gallery.md): each has its name and its size under it, and none is the large one)
- Many files, to find one (Rather than [Stage](stage.md): a tile for each says which it is. The one that is chosen goes on the stage)

## How to use it

### Your app gives

- The name of the file with its end, and its size
- A small picture, and for a paper its first page as a picture. The library does not read a file
- A width and a height on each picture, or the browser does not know its form before it is there
- The words for no picture and for one that cannot be shown. Without them a person sees a mark and does not know what it means
- The grid: a list with columns of 160 px or more
- To get the most out of it: make the name the link that opens the file, so that all of the tile is a target; make the pictures about 600 px wide, so that they are sharp and quick; and give the first page of each paper, for that is what one knows it by

**The markup alone, with no script**

file-preview.html:

```html
<div data-part="file-preview" data-el="file-preview">
<div data-el="text"><a data-el="name" href="#harbour.jpg">harbour.jpg</a><span data-el="size">2.4 MB</span></div>
<div data-el="view"><span data-el="kind" aria-hidden="true">JPG</span><img data-el="picture" alt="" width="480" height="320" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='320'%3E%3Cpath fill='%23f2c14e' d='M0 0h480v320H0z'/%3E%3Cpath fill='%23101014' d='M0 230h480v90H0z'/%3E%3Cpath fill='%23d8433f' d='M232 48v150H112z'/%3E%3Cpath fill='%23fff' d='M248 80v118h96z'/%3E%3Cpath fill='%23101014' d='M104 210h272l-40 40H144z'/%3E%3C/svg%3E"><span data-el="none" hidden>No picture</span><span data-el="broken" hidden>Cannot be shown</span></div>
</div>
<div data-part="file-preview" data-el="file-preview">
<div data-el="text"><a data-el="name" href="#offer.pdf">offer.pdf</a><span data-el="size">0.4 MB</span></div>
<div data-el="view"><span data-el="kind" aria-hidden="true">PDF</span><img data-el="picture" alt="" width="320" height="420" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='420'%3E%3Cpath fill='%23fff' d='M0 0h320v420H0z'/%3E%3Cg fill='%239a9a96'%3E%3Cpath d='M40 150h220v8H40z'/%3E%3Cpath d='M40 174h240v8H40z'/%3E%3Cpath d='M40 198h232v8H40z'/%3E%3Cpath d='M40 222h160v8H40z'/%3E%3Cpath d='M40 262h240v8H40z'/%3E%3Cpath d='M40 286h226v8H40z'/%3E%3Cpath d='M40 310h120v8H40z'/%3E%3C/g%3E%3Cpath fill='%23101014' d='M40 44h150v22H40zM40 78h90v10H40z'/%3E%3Cpath fill='%23d8433f' d='M40 112h240v4H40z'/%3E%3C/svg%3E"><span data-el="none" hidden>No picture</span><span data-el="broken" hidden>Cannot be shown</span></div>
</div>
<div data-part="file-preview" data-el="file-preview">
<div data-el="text"><span data-el="name">orders.zip</span><span data-el="size">18 MB</span></div>
<div data-el="view"><span data-el="kind" aria-hidden="true">ZIP</span><img data-el="picture" alt=""><span data-el="none" hidden>No picture</span><span data-el="broken" hidden>Cannot be shown</span></div>
</div>
<div data-part="file-preview" data-el="file-preview">
<div data-el="text"><span data-el="name">scan.tif</span><span data-el="size">6.1 MB</span></div>
<div data-el="view"><span data-el="kind" aria-hidden="true">TIF</span><img data-el="picture" alt="" width="480" height="320" src="data:image/png,none"><span data-el="none" hidden>No picture</span><span data-el="broken" hidden>Cannot be shown</span></div>
</div>
```

## Get the most out of it

### Words

- The name as the person gave it, with its end: "offer-may.pdf", and not "Document 3"
- For no picture two words and no excuse: "No picture"
- For one that cannot be shown say that, and not that the file is broken: "Cannot be shown". A browser does not draw each kind of picture, and the file can be well

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- It reads no file: with no picture from the app a paper shows the end of its name
- A picture with no size of its own, as some svg files, can count as one that cannot be shown
- A long name goes on to more lines, and its tile gets higher than the others
- Before the script runs a picture that does not come leaves the end of the name, with no word
- No person has tested it with a screen reader, and no hand on a real phone

### A picture that did not come, and no word

**Not so.** The words are missing: one sees a torn sheet and does not know if the file is lost.

file-preview.bad-silent.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/file-preview.css">
<style>
/* a theme draws it. With no theme these lines do */
ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 16px; max-width: 720px; padding: 0; list-style: none; }
[data-el="view"] { background: #eee; color: #000; --preview-air: 12px; }
[data-el="kind"] { font-weight: 700; }
[data-part="file-preview"]:has(a:focus-visible) { outline: 2px solid; outline-offset: 2px; }
</style>

<main>
<ul aria-label="Files of the order">
<li><div data-part="file-preview" data-el="file-preview">
<div data-el="text"><span data-el="name">scan.tif</span><span data-el="size">6.1 MB</span></div>
<div data-el="view"><span data-el="kind" aria-hidden="true">TIF</span><img data-el="picture" alt="" width="480" height="320" src="data:image/png,none"><span data-el="none" hidden></span><span data-el="broken" hidden></span></div>
</div></li>
</ul>
</main>

<script type="module">
import './lib/file-preview.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Card](../parts/card.md), [Gallery](../parts/gallery.md), [Upload](../parts/upload.md), [Large picture](../parts/large-picture.md), [Person](../parts/person.md), [Stage](../parts/stage.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: the name, when it is a link or a button |
| `Enter` | native: opens the file |

- The name is heard first, then the size, then that there is no picture or that it cannot be shown
- The letters on the sheet are not heard: they are the end of the name
- All of the tile is one target, and its name is the name of the file
- No picture and a broken one differ in their form and in their words, and not in colour alone

## What it is made of

### Elements

- **file-preview**: any element round all of it; it is the component
- **text**: round the name and the size. It comes first in the markup, and one sees it under the picture
- **name**: in it: the whole name of the file, with its end. A span; or an a or a button when a press opens the file: then all of the tile can be pressed
- **size**: optional, in it: how large the file is. `show()` writes it
- **view**: the place of the picture
- **kind**: in it: a span with `aria-hidden="true"`. The library writes the end of the name in it, "PDF". One sees it when there is no picture
- **picture**: in it: an img with `alt=""`, for the name says which file it is, or with words when they say more than the name. With a width and a height. With no src there is no picture
- **none**: in it, with hidden: the words when there is no picture, "No picture"
- **broken**: in it, with hidden: the words when it cannot be shown, "Cannot be shown"

#### Takes

- **`data-letters`**: on the component: other letters than the end of the name, five at the most
- **`data-broken`**: on the component: the app knows that the file itself is broken. After `mount()`: then call `sync(part)`
- **`--preview-come`**: how the picture comes, as a transition of opacity and scale: of the theme. With none it is there at once
- **`--preview-from-ink`, `--preview-from-size`**: from which opacity and which scale the picture comes, for `--preview-come`: of the theme. With none it is whole from the beginning

#### Layout

`file-preview.css`: the picture stands whole in the middle of a place of one shape, 6 to 5. `--preview-air`: what is free round it

#### Order

- **name, size**: as one reads

#### Roles

none of its own. Some of them stand in a list of the app

### States

- **picture**: `[data-is="picture"]`
- **on its way**: `[data-is="waits"]`: the letters are there until the picture is
- **no picture**: `[data-is="none"]`
- **broken**: `[data-is="broken"]`: the picture did not come, or the browser cannot draw it, or `data-broken`
- **hover**: `name:hover`, when it is an a or a button
- **focus**: `name:focus-visible`, to be drawn round the tile
- **pressed**: `name:active`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller

### Events

None.

#### Calls

- **show(part, file, picture)**: puts a File in the tile: its name, its size and its picture. A file that is a picture is its own; for another one picture is the address of its first page, or a Blob. With no file the tile is empty
- **sizeOf(part, bytes)**: "2.4 MB", in the language of the page
- **`sync(part)`**: the app calls it after it writes `data-broken` or `data-letters`

```js
import { sizeOf, show } from './lib/file-preview.js';
import { sync } from './lib/core.js';
```

### Rules

#### The library never

- reads what is in a file: the first page of a paper is a picture that the app gives
- sends or loads a file
- stretches or cuts a picture
- writes a word

#### The library writes

- `data-is` on the component
- hidden on none and on broken
- the text of kind
- with `show()`: the text of name and of size, and the src of picture

#### When your app draws the state (data-controlled)

the app writes `data-is`, hidden and the text of kind

#### A theme draws

- a place of one shape, with the same air round each picture
- a picture that is white at its edge told from the ground
- no picture, on its way and broken told from each other with no colour
- a file that opens, and the focus round all of its tile
- the letters at 4.5:1, five wide ones in their sheet too

### Status

- **State**: (In progress)
- **Since**: [`4c0e9690`](https://github.com/apcanario/toolkit/commit/4c0e9690), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

The line "File preview" of docs/plans/ar-23/README.md. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
