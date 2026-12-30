[Reading and media](../components.md#reading-and-media)

# Picture dictionary

(Needs an update)

Finds a sign by how it looks: small pictures in groups, a search, and a large view with back and next.

It works, and it has a known fault or a planned change: the first of its [limits](#limits) says it.

## The component

### Marks on a trail

**Good.** Six marks that one meets outside with no word beside them, and one of them has two pictures. It works when it is copied.

picture-dictionary.trail.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/finder.css">
<link rel="stylesheet" href="./lib/instruments/picture-dictionary.css">
<style>
/* a theme draws all of it. With no theme these lines do: an edge for what one taps, black for what is on, dashes for what is off */
body { margin: 0; font: 16px/1.45 system-ui, sans-serif; --finder-ground: white; }
[data-finder] [data-el="search"], [data-finder] :is([data-to], [data-by], [data-all]) { border: 1px solid; font: inherit; }
[data-finder] :is([aria-current="true"], [aria-checked="true"]) { background: black; color: white; }
[data-finder] [data-to][aria-disabled="true"] { border-style: dashed; color: #595959; }
[data-finder] mark { background: #ffe28a; }
[data-plate] { background: #f4f2ec; border: 1px solid; } [data-steps] > i { border-radius: 50%; }
[data-el="about"] > [data-name] { font-size: 24px; } [data-number] { background: black; color: white; }
:is([data-el="before"], [data-el="after"], [data-el="close"]) { border: 1px solid; } [data-el="foot"] > [aria-disabled="true"] { border-style: dashed; color: #595959; }
</style>

<div data-part="picture-dictionary" data-finder data-el="picture-dictionary" aria-label="Marks on a trail">
<div data-el="box">
<div data-el="head">
<div data-el="find"><i data-lens></i><input data-el="search" type="search"><button data-el="empty" type="button" hidden><i data-cross></i></button></div>
<p data-el="left" role="status"></p>
<div data-el="strip"></div>
</div>
<div data-el="list"></div>
</div>
<dialog data-el="large">
<div data-el="top"><button data-el="close" type="button"><i data-cross></i></button></div>
<div data-el="stage"></div>
<div data-el="about" role="status"></div>
<div data-el="foot"><button data-el="before" type="button"><i data-way></i></button><button data-el="after" type="button"><i data-way></i></button></div>
</dialog>
</div>

<script type="module">
import { fill } from './lib/instruments/picture-dictionary.js';
import { mount } from './lib/core.js';

// a file beside the page does the same: pictures: ['signs/cross.svg']
const draw = path => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><path d="${path}" fill="none" stroke="#111" stroke-width="8"/></svg>`)}`;
fill(document.querySelector('[data-part="picture-dictionary"]'), {
  lang: 'en',
  groups: [{ id: 'paint', name: 'Paint on a tree' }, { id: 'lamp', name: 'Lamp at night' }],
  signs: [
    { id: 'on', name: 'Straight on', meaning: 'You are on the trail.', looks: 'One bar', group: 'paint', pictures: [draw('M48 24v48')] },
    { id: 'left', name: 'Turn left', meaning: 'At the next tree.', looks: 'Two bars, the upper one to the left', group: 'paint', pictures: [draw('M56 50v28M40 18v28')] },
    { id: 'right', name: 'Turn right', meaning: 'At the next tree.', looks: 'Two bars, the upper one to the right', group: 'paint', pictures: [draw('M40 50v28M56 18v28')] },
    { id: 'wrong', name: 'Wrong way', meaning: 'Go back to the last mark.', looks: 'A cross', group: 'paint', pictures: [draw('m26 26 44 44m0-44-44 44')] },
    { id: 'stay', name: 'Stay there', meaning: 'Somebody comes to you.', looks: 'A lamp that does not move', group: 'lamp', pictures: [draw('M12 84h72M40 40h16v16H40z')] },
    { id: 'come', name: 'Come here', meaning: 'Come to the lamp.', looks: 'A lamp goes from side to side', group: 'lamp', pictures: [draw('M12 84h72M18 40h16v16H18z'), draw('M12 84h72M62 40h16v16H62z')] },
  ],
});
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Picture dictionary from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py picture-dictionary --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`instruments/finder.js`](../try/lib/instruments/finder.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/picture-dictionary.js`](../try/lib/instruments/picture-dictionary.js)
- [`instruments/place.js`](../try/lib/instruments/place.js)
- [`strokes.js`](../try/lib/strokes.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/finder.css`](../try/lib/instruments/finder.css)
- [`instruments/picture-dictionary.css`](../try/lib/instruments/picture-dictionary.css)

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

- A person saw a sign and wants to know its name and what it means (Seen in [wado-ryu site/index.html](https://github.com/apcanario/wado-ryu/blob/5b5b03a/site/index.html): WkfGesturesView, 64 pictures of the gestures of a referee with their names)
- A person learns a set of signs one after the other (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i10/cases.md), Picture dictionary: a tap on a picture does nothing, and there is no way from one to the next)
- A sign is a movement, and two or three pictures show it (Seen in [wado-ryu site/index.html](https://github.com/apcanario/wado-ryu/blob/5b5b03a/site/index.html): WKF_GESTURES, names with (1/2) and (2/2))

### Not when

- A person has the word and wants its meaning
  
  **Then: [Glossary](../parts/glossary.md)**. A word is found by letters, and a list of words is quicker to read than pictures.
- The pictures are photos that one looks at for pleasure
  
  **Then: Nothing here**. A gallery has no names, no groups and no search. The library does not have one.
- One picks one of the pictures, and it stays chosen
  
  **Then: [Choice](../parts/choice.md)**. Here a tap shows a sign and chooses nothing.
- It is one set of three to seven pictures in their order
  
  **Then: [Pager](../parts/pager.md)**. A search and groups are too much for what one sees with some taps.
- The sign is a movement that three pictures do not show
  
  **Then: [Film](../parts/film.md)**. A person cannot see from still pictures how quick it is, and where it stops.

**Other components send you here when**

- One knows the thing by how it looks (Rather than [Glossary](glossary.md): a list of words asks for the word that the person does not have)

## How to use it

### Your app gives

- The pictures as files of its own, square or higher than wide, drawn for a light ground
- For each sign its name, what it means, and what one sees in some plain words
- The groups in an order that a person expects
- A name for the dictionary (`aria-label`), and the words in the language of the page
- An address for a sign, when a person must be able to send it: the app reads it and shows the sign

**The markup alone, with no script**

picture-dictionary.html:

```html
<div data-part="picture-dictionary" data-finder data-el="picture-dictionary" aria-label="Signs">
<div data-el="box">
<div data-el="head">
<div data-el="find"><i data-lens></i><input data-el="search" type="search"><button data-el="empty" type="button" hidden><i data-cross></i></button></div>
<p data-el="left" role="status"></p>
<div data-el="strip"></div>
</div>
<div data-el="list"></div>
</div>
<dialog data-el="large">
<div data-el="top"><button data-el="close" type="button"><i data-cross></i></button></div>
<div data-el="stage"></div>
<div data-el="about" role="status"></div>
<div data-el="foot"><button data-el="before" type="button"><i data-way></i></button><button data-el="after" type="button"><i data-way></i></button></div>
</dialog>
</div>
```

## Get the most out of it

### Words

- What one sees is for a person who does not know the sign: two bars, the upper one to the left
- A name is one to three words
- The hint says how to search: say what you see

### Limits

- In Safari before 17.4 it stops with an error
- Little use yet: one public app has the case, with code of its own
- It finds by words, not by a drawing or a photo of the sign
- One to four pictures for a sign: they stand side by side
- Up to 300 signs
- The themes are not tested from right to left

### Pictures that are the same

**Not so.** A picture of a letter is a letter: one types it and does not look for it.

picture-dictionary.bad-letters.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/finder.css">
<link rel="stylesheet" href="./lib/instruments/picture-dictionary.css">
<style>
/* a theme draws all of it. With no theme these lines do: an edge for what one taps, black for what is on, dashes for what is off */
body { margin: 0; font: 16px/1.45 system-ui, sans-serif; --finder-ground: white; }
[data-finder] [data-el="search"], [data-finder] :is([data-to], [data-by], [data-all]) { border: 1px solid; font: inherit; }
[data-finder] :is([aria-current="true"], [aria-checked="true"]) { background: black; color: white; }
[data-finder] [data-to][aria-disabled="true"] { border-style: dashed; color: #595959; }
[data-finder] mark { background: #ffe28a; }
[data-plate] { background: #f4f2ec; border: 1px solid; } [data-steps] > i { border-radius: 50%; }
[data-el="about"] > [data-name] { font-size: 24px; } [data-number] { background: black; color: white; }
:is([data-el="before"], [data-el="after"], [data-el="close"]) { border: 1px solid; } [data-el="foot"] > [aria-disabled="true"] { border-style: dashed; color: #595959; }
</style>

<div data-part="picture-dictionary" data-finder data-el="picture-dictionary" aria-label="Letters">
<div data-el="box">
<div data-el="head">
<div data-el="find"><i data-lens></i><input data-el="search" type="search"><button data-el="empty" type="button" hidden><i data-cross></i></button></div>
<p data-el="left" role="status"></p>
<div data-el="strip"></div>
</div>
<div data-el="list"></div>
</div>
<dialog data-el="large">
<div data-el="top"><button data-el="close" type="button"><i data-cross></i></button></div>
<div data-el="stage"></div>
<div data-el="about" role="status"></div>
<div data-el="foot"><button data-el="before" type="button"><i data-way></i></button><button data-el="after" type="button"><i data-way></i></button></div>
</dialog>
</div>

<script type="module">
import { fill } from './lib/instruments/picture-dictionary.js';
import { mount } from './lib/core.js';

const draw = letter => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><text x="48" y="70" font-size="64" text-anchor="middle">${letter}</text></svg>`)}`;
fill(document.querySelector('[data-part="picture-dictionary"]'), { lang: 'en', signs: ['A', 'B', 'C', 'D', 'E', 'F'].map(name => ({ name, meaning: `The letter ${name}`, pictures: [draw(name)] })) });
mount(document);
</script>
```

### Beside it

[Glossary](../parts/glossary.md), [Pager](../parts/pager.md), [Card](../parts/card.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | the field, its button, the strip (one stop), then each picture |
| `ArrowRight, ArrowLeft, ArrowDown, ArrowUp, Home, End` | in the strip from name to name. On a picture: to the one beside it, over it or under it. In the large view right and left: the next one and the one before |
| `Enter` | in the field: finds at once. On a picture: opens it |
| `Escape` | in the field: makes it empty. In the large view: closes it, and the focus is on the sign that one saw last |

| Gesture | What it does |
|---|---|
| tap | on a picture: the large view. Beside the window: it closes |
| swipe | in the large view, 48 px or more to the side: the next one or the one before. Two fingers make the page larger, and then a finger looks round the picture |

- Each picture is a button with its name, and how many pictures it has is said
- In the large view a screen reader hears the name, what it means and which one of how many, each time that it changes
- What one sees is the text of the large picture
- The focus goes into the large view and comes back to the sign that one saw last
- Not tested: a person who uses it with a screen reader

## What it is made of

### Elements

- **picture-dictionary**: any element with `data-finder` and an `aria-label`; it is the component
- **box**: what holds head and list
- **head**: what stays when the list scrolls. In a page that scrolls it stays at `--finder-top`, for a bar of the site
- **find**: the field with its sign and its button
- **search**: an input: the search
- **empty**: the button in the field that makes it empty
- **left**: role=status: how many there are, how many a search found, or that it found nothing
- **strip**: empty: the name of each group, to go there
- **list**: empty: the groups with their pictures
- **large**: a dialog: the large view
- **top**: its head
- **close**: closes it
- **stage**: empty: the picture, or the pictures side by side with their numbers
- **about**: role=status, empty: the name, what it means, and where one is
- **foot**: its foot
- **before**: the way back, at the left; it holds `data-way`
- **after**: the way on, at the right; it holds `data-way`
- **data**: optional: script type=application/json with what `fill()` takes

#### Drawn in

book

#### Data

- **signs**: [{ id, name, group, pictures: ["a.svg", "b.svg"], `looks`, meaning, also }]. name and pictures are needed. `looks`: what one sees, in some words; it is found by the search, and a screen reader hears it at the large picture
- **groups**: [{ id, name }] in the order of the page
- **lang, text, level**: as in the glossary
- **words**: search, left, found, none, hint, all, empty, strip, to, steps, step, place, close, before, after. WORDS has the English ones

#### Layout

`finder.css` and `picture-dictionary.css`, the same in each theme. Small pictures of 92 px or more in rows. Some pictures of one sign stand side by side in the large view; on a phone that is held up, those that are not higher than wide stand one under the other. The large view fills a phone and is a window on a desk; the picture has the same size with each sign and the buttons never move; on a phone on its side the picture is at the left. The ground of a picture is light by day and by night

### States

- **where one is**: `aria-current="true"` on a name in the strip
- **a group with nothing in it**: `aria-disabled="true"` on its name
- **more than one picture**: `data-steps`, with an i for each
- **a picture that did not come**: `data-gone` on the img; its plate stays
- **an end**: `aria-disabled="true"` on before or after; it keeps the focus
- **a finger goes to the side**: `--drag` on stage
- **nothing found**: `data-none` on the component
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller letters, less room and lower targets, in each theme that the base draws

### Events

- **`partchange`**: before the change; `preventDefault()` keeps all as it is. { phase: "find", text, left, ids }, { phase: "go", to }, { phase: "open", id, at, of, by } for the first sign and for each next one, by: hand, key; { phase: "close", id } comes after it

#### Calls

- **fill(part, data)**: the signs; the same call again, also in another language, keeps the search, the place, the focus and the sign that is open
- **show(part, id)**: opens a sign, with no event. false: it is not there, or the component cannot be seen
- **choose(part, text)**: a search, with no event

```js
import { fill, show, choose } from './lib/instruments/picture-dictionary.js';
```

### Rules

#### The library never

- asks for a picture that is far out of view
- writes the address
- changes a picture

#### The library writes

- `role="group"` on the component
- all that is in strip, list, stage and about
- the words of left, before and after, and the names of search, empty and close
- `aria-label` on large
- `data-none`, `data-typed` and lang on the component

#### When your app draws the state (data-controlled)

no: the library draws the state

#### A theme draws

- the field and the strip, as in the glossary
- the plate of a picture, always light
- a name under a picture, with a mark
- the dots of a sign with some pictures
- the large view, its ground, its cross, the number of a picture
- the two buttons, and one that is at an end
- a finger that is down
- a focus mark with 3:1

### Status

- **State**: (Needs an update)
- **Since**: [`0e99c2b`](https://github.com/apcanario/toolkit/commit/0e99c2b), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

wado-ryu `site/index.html`, WkfGesturesView at 5b5b03a: small pictures in groups, each with its name. New here: the large view with the way back and on, the search, also in what one sees, the strip, one sign with some pictures, keys, a finger to the side

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
