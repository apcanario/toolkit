[Reading and media](../components.md#reading-and-media)

# Film

(Done)

A film beside its text: a still picture until a tap, then the film in the same place, and words that say where it comes from.

It works, each theme draws it, and no change is planned.

## The component

### A knot, and the steps to it

**Good.** The text is enough alone, and the film shows the movement. The player of the example is in the page, so it works when it is copied and with no network.

film.knot.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/film.css">
<style>
/* a theme draws all of it. With no theme these lines do */
body { margin: 0; font: 16px/1.45 system-ui, sans-serif; }
[data-el="frame"] { background: #1c3a46; }
[data-play] > * { background: white; color: black; } [data-play]:focus-visible { outline: 4px solid white; outline-offset: -4px; box-shadow: inset 0 0 0 7px black; }
[data-stop] { border: 1px solid; }
</style>

<div data-part="film" data-el="film">
<div data-el="box">
<div data-el="frame"></div>
<div data-el="beside">
<h2 data-el="name"></h2>
<p data-el="said" role="status"></p>
<div data-el="ways"></div>
<div data-el="text"></div>
</div>
</div>
</div>

<script type="module">
import { fill } from './lib/instruments/film.js';
import { mount } from './lib/core.js';

// the player and the still of this example are in the page. Yours: src: 'https://www.youtube-nocookie.com/embed/…', host: 'YouTube', page: 'https://www.youtube.com/watch?v=…', still: 'stills/knot.jpg'
const rope = moves => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="640" height="360"><path d="M0 0h320v180H0z" fill="#1c3a46"/><path d="M20 130h110c70 0 70-90 10-90s-60 90 10 90h150" fill="none" stroke="#e8c98a" stroke-width="12" pathLength="100" stroke-dasharray="100">${moves ? '<animate attributeName="stroke-dashoffset" from="100" to="0" dur="4s" repeatCount="indefinite"/>' : ''}</path></svg>`;
fill(document.querySelector('[data-part="film"]'), {
  name: 'A loop that holds', lang: 'en', length: '0:04',
  src: `data:text/html,${encodeURIComponent(`<style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>${rope(true)}`)}`,
  still: `data:image/svg+xml,${encodeURIComponent(rope(false))}`,
  text: 'It holds a boat, and one hand opens it.',
  steps: ['Lay the rope over itself, so that it makes a ring.', 'Bring the end up through the ring.', 'Go round the long part, and down through the ring again.', 'Pull the long part. The loop keeps its size.'],
});
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Film from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py film --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`instruments/film.js`](../try/lib/instruments/film.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/film.css`](../try/lib/instruments/film.css)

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

- A text explains a movement, and a film of another host shows it (Seen in [wado-ryu site/index.html](https://github.com/apcanario/wado-ryu/blob/5b5b03a/site/index.html): KataDetailView, a frame of YouTube under the text of a kata)
- A person reads with no network, or with little of it, and the text must stay where it is (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i10/cases.md), Film: with no network the frame is an empty box, and no word says why)
- Nobody should be counted by another firm for reading a page (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i10/cases.md), Film: the frame is asked for when a person scrolls near it, with no tap)

### Not when

- A film of the page itself is the page, and there is no text to it
  
  **Then: The native `<video>`**. The browser has the picture, the buttons and the words already.
- It is only heard
  
  **Then: The native `<audio>`**. A place of 16 by 9 for a sound is an empty box.
- A movement of some seconds with no sound says it all
  
  **Then: Nothing here**. Such a picture should move by itself and stop for a person who wants less motion. The library does not have it.
- Some films stand side by side to be chosen
  
  **Then: [Card](../parts/card.md)**. A wall of stills with a button on each asks for a choice, and a card opens the page of one.

**Other components send you here when**

- It is a film (Rather than [Large picture](large-picture.md): it plays in its place)
- The sign is a movement that three pictures do not show (Rather than [Picture dictionary](picture-dictionary.md): a person cannot see from still pictures how quick it is, and where it stops)

## How to use it

### Your app gives

- The address of the player; at YouTube the one of youtube-nocookie.com
- A still as a file beside the page, with the rights for it
- The page of the film, for a person who wants it there or whose browser blocks the player
- The text: what to look for, and the steps
- The words in the language of the page
- A place with a width; with a height too the text scrolls in it

**The markup alone, with no script**

film.html:

```html
<div data-part="film" data-el="film">
<div data-el="box">
<div data-el="frame"></div>
<div data-el="beside">
<h3 data-el="name"></h3>
<p data-el="said" role="status"></p>
<div data-el="ways"></div>
<div data-el="text"></div>
</div>
</div>
</div>
```

## Get the most out of it

### Words

- The line says where the film comes from and that nothing loads before the tap; it does not ask to agree to something
- The name says what one sees: The paper boat, and not Video 1

### Limits

- Little use yet: one public app has the case, with code of its own
- A player that is refused, or shows a fault in its own frame, cannot be told from one that plays: so the words say what to do when nothing shows, and the link is always there
- After the tap the other host knows that the film is seen
- Before the script runs there is no film and no link: write the address in the text when that counts

### A film that has to say it all

**Not so.** With no text a person with no network, or with no sound, has nothing.

film.bad-alone.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/film.css">
<style>
/* a theme draws all of it. With no theme these lines do */
body { margin: 0; font: 16px/1.45 system-ui, sans-serif; }
[data-el="frame"] { background: #1c3a46; }
[data-play] > * { background: white; color: black; } [data-play]:focus-visible { outline: 4px solid white; outline-offset: -4px; box-shadow: inset 0 0 0 7px black; }
[data-stop] { border: 1px solid; }
</style>

<div data-part="film" data-el="film">
<div data-el="box">
<div data-el="frame"></div>
<div data-el="beside">
<h2 data-el="name"></h2>
<p data-el="said" role="status"></p>
<div data-el="ways"></div>
<div data-el="text"></div>
</div>
</div>
</div>

<script type="module">
import { fill } from './lib/instruments/film.js';
import { mount } from './lib/core.js';

fill(document.querySelector('[data-part="film"]'), { name: 'Video 1', lang: 'en', src: `data:text/html,${encodeURIComponent('<p>The film says what to do, and nobody else does.</p>')}` });
mount(document);
</script>
```

### Beside it

[Card](../parts/card.md), [Disclosure](../parts/disclosure.md), [Picture dictionary](../parts/picture-dictionary.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | the still, or the film; Stop; the link |
| `Enter, Space` | on the still: the film begins and has the focus |

| Gesture | What it does |
|---|---|
| tap | anywhere on the still: the film begins |

- The button says the name and the length
- The focus goes into the film, and back to the button after Stop
- That the film is on its way, plays, or does not come is said
- The text is there with and without the film
- Words under the film for one who does not hear are of the film: the library cannot add them
- Not tested: a person who uses it with a screen reader

## What it is made of

### Elements

- **film**: any element; it is the component, and has the name of the film
- **box**: what holds the place and the text
- **frame**: empty: the place of the film
- **beside**: what stands beside it
- **name**: a heading: the name
- **said**: role=status: where the film comes from, that it is on its way, that it plays, that it does not come
- **ways**: empty: Stop, and the link to the page of the host
- **text**: the text; the library writes text and steps in it, or the app has its own markup there
- **data**: optional: script type=application/json with what `fill()` takes

#### Drawn in

book

#### Data

- **src**: the address of the player, or of a film file (mp4, webm, mov). Needed
- **name**: needed
- **host**: the name of the host in the words; without it the name in the address
- **page**: optional: the page of the film at the host
- **still**: optional: a picture of the page itself. One of another host is refused
- **length**: 2:14
- **ratio**: 16 / 9 when it is not there; 9 / 16 for a film that stands
- **text, steps**: a line or lines; a list with numbers
- **file**: true: src is a film file with no such ending
- **words, lang**: play, label, stop, page, rest, own, waits, plays, playsOwn, offline, back, late, lateOwn. WORDS has the English ones

#### Layout

`film.css`, the same in each theme. The place has the ratio of the film from the first moment, and a film that stands is not higher than 68 % of the screen. Narrow: the text under it; from 640 px beside it. The lines under the place do not move when the words change

### States

- **rest, back**: `data-state` on the component: the still with its button
- **waits, plays**: the film is in the place, and Stop is there
- **offline, late**: the still, and words that say why
- **a still that did not come**: the img is hidden; the button is there
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller letters, less room and lower targets, in each theme that the base draws

### Events

- **`partchange`**: { phase: "play", by } and { phase: "stop", by } before the change; `preventDefault()` keeps it as it is. by: hand, key, app. { phase: "stop", by: "other" } comes after it, because another film began: it cannot be refused. { phase: "fail", why } after it: offline, late

#### Calls

- **fill(part, data)**: the film; the same call again with the same src, in another language, does not stop it
- **`play(part)`, `stop(part)`**: as a tap does. A browser plays with sound only after a tap
- **`state(part)`**: the word of `data-state`

```js
import { fill, play, stop, state } from './lib/instruments/film.js';
```

### Rules

#### The library never

- asks another host for anything before a tap, also not for a picture or for a connection
- plays by itself, also not when the network comes back
- knows how long a film was seen
- plays again by itself when the component left the page and is put back

#### The library writes

- `role="group"`, `aria-label` and `data-state` on the component
- all that is in frame and ways
- the words of name and said, and of text when it is in the data

#### When your app draws the state (data-controlled)

no: the library draws the state. An app that refuses the event can play the film itself

#### A theme draws

- the place when there is no still
- the button on the still: its sign, its word and the length, each on its own ground, for the still has any colour
- a finger on the still
- the name, the words, Stop, the link
- the text and the steps
- a focus mark on any still: a light line in a dark one

### Status

- **State**: (Done)
- **Since**: [`0e99c2b`](https://github.com/apcanario/toolkit/commit/0e99c2b), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

wado-ryu `site/index.html`, KataDetailView and KumiteFormDetailView at 5b5b03a: a frame of a video host under the text, in a place of 16 by 9. New here: the still, nothing from another host before a tap, the words, no network, one film at a time, the text beside it

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
