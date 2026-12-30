[Layout and overlays](../components.md#layout-and-overlays)

# Card

(Done)

One thing on a ground of its own: a title, some words, one small fact. It is looked at by itself.

It works, each theme draws it, and no change is planned.

## The component

### One thing, and a tap starts it

**Good.** One title, one sentence, one fact, and one button that does one thing.

card.start.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<article data-part="card" data-el="card">
<h3 data-el="title">Slow water</h3>
<p data-el="text">Rain on a lake, for a long evening.</p>
<p data-el="meta">40 min</p>
</article>
<button type="button" data-part="button" data-el="button" aria-label="Start Slow water">Start</button>

<script type="module">
import './lib/button.js';
import { mount } from './lib/core.js';

document.querySelector('[data-part="button"]').addEventListener('click', () => { document.querySelector('[data-el="meta"]').textContent = 'It plays: 40 min to go'; });
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Card from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Button comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py button --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`button.js`](../try/lib/button.js)
- [`lib.css`](../try/lib/lib.css)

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

- A person picks from a few things, and each needs a sentence before one knows it (Seen in [learning kit/build.py](https://github.com/apcanario/learning/blob/9daef92f/kit/build.py): `card()`, a course with its title, one sentence and three numbers, and the whole of it is the link)
- A tap on it starts the thing (Seen in [esc engine/main.js](https://github.com/apcanario/esc/blob/070c8f4/engine/main.js): needs, the cards of Breathe, buttons with a name, a line and the minutes)
- The first page of an app shows its places, each with a picture and some words (Seen in [wado-ryu site/index.html](https://github.com/apcanario/wado-ryu/blob/5b5b03a/site/index.html): `NavTile()`)

### Not when

- It is a file, with a name and a size and no words of its own
  
  **Then: [File preview](../parts/file-preview.md)**. It shows the picture or the first page, and says when there is none.
- There are many, and a person looks for one by its name or its number
  
  **Then: [Row](../parts/row.md)**. In lines the names stand under each other, and the eye goes down; cards make it jump.
- One of them stays chosen
  
  **Then: [Choice](../parts/choice.md)**. A card has no state that says which of them it is. The items of a choice can hold a picture.
- More of it opens in the same place
  
  **Then: [Disclosure](../parts/disclosure.md)**. Nothing in a card is folded.
- A few of them stand in a row, and the whole of one opens under the row
  
  **Then: [Tiles](../parts/tiles.md)**. The row stays as it is, and one place serves all of them.
- The numbers of some things are compared
  
  **Then: [Table](../parts/table.md)**. In cards no two numbers stand in one column.
- It only holds a part of the page together, such as a form
  
  **Then: Nothing here**. A heading and some space do that: a frame round each group makes all of them equally loud.
- It says what a person chose in a list, on a map or on a ball, and changes with the choice
  
  **Then: [Picked card](../parts/picked-card.md)**. That one takes the focus, goes on to near things, and has a way back.

**Other components send you here when**

- A tap opens the thing or starts it (Rather than [Choice](choice.md): nothing stays chosen then: it is a link or a button on a card)
- Nobody chose it: it is one of many cards in a grid (Rather than [Picked card](picked-card.md): this one takes the focus and has a way back)
- A tap leads to a page of its own, or starts something (Rather than [Tiles](tiles.md): nothing opens here then, and a card can be a link)
- The thing is no file: an offer, a course, a place (Rather than [File preview](file-preview.md): a card has a title and words of its own. This one has the name of a file and nothing to add)
- There are a few things, and each needs a sentence (Rather than [Row](row.md): a row has place for a name and one fact)
- Each thing needs a sentence or a picture (Rather than [Table](table.md): a sentence makes a column that nobody can read)
- A tap goes to a page of its own (Rather than [Task cards](task-cards.md): a task card opens in the list and stays there)
- It is a thing in a list with a title and some words (Rather than [Alert](alert.md): a sign says "look here", and after three of them nobody does)
- Some films stand side by side to be chosen (Rather than [Film](film.md): a wall of stills with a button on each asks for a choice, and a card opens the page of one)

## How to use it

### Your app gives

- A heading of the right level for the page (h2 to h4)
- When a tap does something: one link or one button in it. The library has no code for a card
- A list round some of them (ul and li), so that a person hears how many there are
- Where the cards stand: the component has no columns

**The markup alone, with no script**

card.html:

```html
<article data-part="card" data-el="card">
<h3 data-el="title">Slow water</h3>
<p data-el="text">Rain and a handpan, for a long evening.</p>
<p data-el="meta">40 min</p>
</article>
```

## Get the most out of it

### Words

- The title is the name of the thing, and it is the link: no "Read more" under it
- One sentence of up to fifteen words, or none
- One small fact, of the same kind on each card: "40 min"

### Limits

- No code: a tap on the whole card is the work of the app, or one link round it
- No picture in the contract: a theme draws one of its own, and the app has no place for its picture
- The themes draw one card in a tile. A page with twelve of them is not tried
- The themes are not tested from right to left
- No person has tested it with a screen reader

### A tap on all of it, and buttons in it

**Not so.** The finger wants the heart and gets the page: one tap has two answers, and a keyboard finds only the buttons.

card.bad-two.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<article data-part="card" data-el="card">
<h3 data-el="title">Slow water</h3>
<p data-el="text">Rain on a lake, for a long evening.</p>
<p data-el="meta">40 min</p>
<button type="button" data-part="button" data-el="button" aria-label="I like it">♥</button>
</article>

<script type="module">
import './lib/button.js';
import { mount } from './lib/core.js';

const card = document.querySelector('[data-part="card"]');
// the heart is in it, so a tap on the heart opens the page too; and no keyboard reaches the card
card.addEventListener('click', () => { document.querySelector('[data-el="meta"]').textContent = 'The page opens'; });
mount(document);
</script>
```

### Beside it

[Row](../parts/row.md), [Choice](../parts/choice.md), [Disclosure](../parts/disclosure.md), [File preview](../parts/file-preview.md)

## Keys and access

- A card has no role of its own: a screen reader hears its heading and its words
- The name of the button in it says which card it is: "Start Slow water", and not five times "Start"
- When the whole of a card is one link, all of its words are its name: keep them few

## What it is made of

### Elements

- **card**: any element; it is the component. One that acts is an a or a button (then `data-part="button"` on it, or in it)
- **title**: optional: a heading
- **text**: optional
- **meta**: optional: a small fact

### States

- **rest**: as it is
- **when it is an a or a button**: hover, focus, pressed and disabled as button; chosen: `[aria-pressed="true"]`, `[aria-current]`

### Events

None.

### Rules

#### The library never

- has code for it: the contract is this file

#### A theme draws

- a ground that is not the ground of the page, or an edge
- text at 4.5:1

### Status

- **State**: (Done)
- **Since**: [`361cd11`](https://github.com/apcanario/toolkit/commit/361cd11), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
