[Layout and overlays](../components.md#layout-and-overlays)

# Picked card

(Done)

What one of many things is, in a card beside them: its kind, name and line, what is near it, and what one can do.

It works, each theme draws it, and no change is planned.

## The component

### A list of plants

**Good.** The list and the card know each other by events alone; a tag goes on, and the way back ends at the plant in the list.

picked-card.plants.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/instruments.css">
<link rel="stylesheet" href="./lib/instruments/picked-card.css">

<ul id="plants">
<li><button type="button" value="rose">Rose</button></li>
<li><button type="button" value="garlic">Garlic</button></li>
<li><button type="button" value="apple">Apple</button></li>
</ul>
<div style="height: 320px">
<div data-part="picked-card" data-el="picked-card">
<p data-el="empty">Tap a plant</p>
<div data-el="card" hidden>
<p data-el="kind">Kind</p>
<h3 data-el="name">Name</h3>
<p data-el="line">Line</p>
<div data-el="near" role="group" aria-label="Near">
<button data-el="tag" type="button" hidden>1</button>
<button data-el="tag" type="button" hidden>2</button>
<button data-el="tag" type="button" hidden>3</button>
<button data-el="tag" type="button" hidden>4</button>
<button data-el="tag" type="button" hidden>5</button>
<button data-el="tag" type="button" hidden>6</button>
</div>
<div data-el="actions">
<button data-el="action" type="button" hidden>1</button>
<button data-el="action" type="button" hidden>2</button>
<button data-el="action" type="button" hidden>3</button>
</div>
<button data-el="back" type="button" aria-label="Close">×</button>
</div>
<p data-el="said" role="status">&nbsp;</p>
</div>
</div>

<script type="module">
import { close, show } from './lib/instruments/picked-card.js';
import { mount } from './lib/core.js';

mount(document);
const PLANTS = {
  rose: { kind: 'Flowers', role: 2, name: 'Rose', line: 'Flowers from June on.', near: ['garlic', 'apple'] },
  garlic: { kind: 'Roots', role: 3, name: 'Garlic', line: 'Keeps mice away from the rose.', near: ['rose'] },
  apple: { kind: 'Trees', role: 1, name: 'Apple', line: 'Two of them, planted in 1998.', near: ['rose', 'garlic'] },
};
const list = document.getElementById('plants'), card = document.querySelector('[data-part="picked-card"]');
const thing = id => ({ ...PLANTS[id], id, near: PLANTS[id].near.map(id => ({ id, name: PLANTS[id].name, role: PLANTS[id].role })), actions: [{ id: 'water', name: 'Water' }, { id: 'move', name: 'Move' }] });
const choose = id => { for (const b of list.querySelectorAll('button')) b.setAttribute('aria-pressed', b.value === id); };

list.addEventListener('click', e => { const id = e.target.value; if (id) { choose(id); show(card, thing(id), { from: e.target }); } });
card.addEventListener('partchange', e => {
  const { phase, id, act } = e.detail;
  if (phase === 'go') { choose(id); show(card, thing(id)); }
  if (phase === 'back') choose(null);
  if (phase === 'act' && act === 'move') { choose(null); close(card); }
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Picked card from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py picked-card --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/picked-card.js`](../try/lib/instruments/picked-card.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/picked-card.css`](../try/lib/instruments/picked-card.css)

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

- A person chose one of many things, and the rest must stay in view (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i8/cases.md), card 1: what is chosen, beside the whole)
- A person goes from a thing to a near one, and on from there (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i8/cases.md), card 2: from a thing to the next)

### Not when

- The thing has more than a line: a text, a picture, a form
  
  **Then: [Sheet](../parts/sheet.md)**. The card is as high as its few words; a sheet has room, and a page behind it.
- Nobody chose it: it is one of many cards in a grid
  
  **Then: [Card](../parts/card.md)**. This one takes the focus and has a way back.
- It says that something happened
  
  **Then: [Toast](../parts/toast.md)**. The card stays until a person closes it.

**Other components send you here when**

- It says what a person chose in a list, on a map or on a ball, and changes with the choice (Rather than [Card](card.md): that one takes the focus, goes on to near things, and has a way back)

## How to use it

### Your app gives

- The thing as plain data
- A listener that shows the next thing for a tag
- A listener that lets go of the choice when the card closes
- One voice: where the ball or the list says the choice itself, `aria-live="off"` on its words
- A call that closes it from the history of the page, where the browser has no signal for the way back

**The markup alone, with no script**

picked-card.html:

```html
<div data-part="picked-card" data-el="picked-card">
<p data-el="empty">Tap a plant</p>
<div data-el="card" hidden>
<p data-el="kind">Kind</p>
<h3 data-el="name">Name</h3>
<p data-el="line">Line</p>
<div data-el="near" role="group" aria-label="Near">
<button data-el="tag" type="button" hidden>1</button>
<button data-el="tag" type="button" hidden>2</button>
<button data-el="tag" type="button" hidden>3</button>
<button data-el="tag" type="button" hidden>4</button>
<button data-el="tag" type="button" hidden>5</button>
<button data-el="tag" type="button" hidden>6</button>
</div>
<div data-el="actions">
<button data-el="action" type="button" hidden>1</button>
<button data-el="action" type="button" hidden>2</button>
<button data-el="action" type="button" hidden>3</button>
</div>
<button data-el="back" type="button" aria-label="Close">×</button>
</div>
<p data-el="said" role="status">&nbsp;</p>
</div>
```

## Get the most out of it

### Words

- The kind is one noun, a group and not a sentence
- The line has up to 60 letters
- A tag is the name of a thing, up to 16 letters
- An action is one verb

### Limits

- Six near things and three actions; the app says which are the most important ones
- In a browser with no CloseWatcher (before Chrome 126, Firefox 149, Safari 27.3) the way back of the phone does not close it by itself
- A card with two rows of tags needs 300 px

### A card that asks

**Not so.** It asks if a thing may be deleted, and one can go on without an answer: a question that must be answered is a sheet.

picked-card.bad-question.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/instruments.css">
<link rel="stylesheet" href="./lib/instruments/picked-card.css">

<div style="height: 320px">
<div data-part="picked-card" data-el="picked-card">
<p data-el="empty">Tap a plant</p>
<div data-el="card" hidden>
<p data-el="kind">Kind</p>
<h3 data-el="name">Name</h3>
<p data-el="line">Line</p>
<div data-el="near" role="group" aria-label="Near">
<button data-el="tag" type="button" hidden>1</button>
<button data-el="tag" type="button" hidden>2</button>
<button data-el="tag" type="button" hidden>3</button>
<button data-el="tag" type="button" hidden>4</button>
<button data-el="tag" type="button" hidden>5</button>
<button data-el="tag" type="button" hidden>6</button>
</div>
<div data-el="actions">
<button data-el="action" type="button" hidden>1</button>
<button data-el="action" type="button" hidden>2</button>
<button data-el="action" type="button" hidden>3</button>
</div>
<button data-el="back" type="button" aria-label="Close">×</button>
</div>
<p data-el="said" role="status">&nbsp;</p>
</div>
</div>

<script type="module">
import { show } from './lib/instruments/picked-card.js';
import { mount } from './lib/core.js';

mount(document);
show(document.querySelector('[data-part="picked-card"]'), { id: 'delete', kind: 'Question', name: 'Delete the rose?', line: 'It does not come back.', actions: [{ id: 'yes', name: 'Yes' }, { id: 'no', name: 'No' }] }, { focus: false });
</script>
```

### Beside it

[Card](../parts/card.md), [Sheet](../parts/sheet.md), [Sphere](../parts/sphere.md), [Row](../parts/row.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | the tags, the actions, the way back |
| `Escape` | in the card: it goes, and the focus is where the choice came from. Where the browser has CloseWatcher (Chrome 126, Firefox 149, Safari 27.3) also when the focus is elsewhere, and with the way back of a phone, once `show()` gave the card the focus. A card that `show()` put there with focus: false takes no key of the page, and one that is not in the page or not seen takes none |

| Gesture | What it does |
|---|---|
| tap | on a tag: the next thing. On the way back: the card goes |

- A new thing is heard one time: by the focus on the card, or by the live region, never by both
- The way back gives the focus to the thing that was chosen
- The page does not move when the card comes: the app must have it in view
- Not tested: a person who uses it with a screen reader

## What it is made of

### Elements

- **picked-card**: any element; it is the component, and the place in which the card stands
- **card**: the card itself, hidden at the start
- **kind**: what kind of thing it is
- **name**: its name: a heading of the level that the page needs
- **line**: one line about it
- **near**: the place of the tags, with an `aria-label`
- **tag**: up to six buttons with a text in each: a near thing
- **actions**: the place of the actions
- **action**: up to three buttons with a text in each
- **back**: the button that closes the card, with an `aria-label`
- **empty**: optional: what is there while nothing is chosen
- **said**: an element with `role="status"`

#### Data

- **thing**: { id, kind, role, name, line, near, actions }: role 1 to 6 is the number of a colour of the theme, and of a sign (`--sign`); what is left out is not there
- **near**: [{ id, name, role }]: the first six are shown
- **actions**: [{ id, name }]: the first three are shown. A theme draws the first one as the main one

#### Layout

`picked-card.css`, the same in each theme: the card stands at the foot of the component, 12 px from its edges, and scrolls in itself when it has no room. Kind, name and line, then the tags in rows, then the actions in one row; the way back is at the top right. Each target has 44 px. A theme decides the ground of the card, the type, the tag, the action

### States

- **nothing chosen**: hidden on card
- **chosen**: `data-chosen="<id>"` on the component; `data-role` on card, when the thing has one
- **focus**: `:focus-visible` on card: it can take the focus, and is no tab stop
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller letters, less room and lower targets, in each theme that the base draws

### Events

- **`partchange`**: { phase: "go", id, from, by }: a tag; nothing changes until the app calls `show()`. { phase: "act", act, id, by }: an action. { phase: "back", id, by }: before the card goes; `preventDefault()` keeps it. by: hand, key, back (the way back of a phone)

#### Calls

- **show(part, thing, { focus, from })**: the card of this thing, with no event. The focus goes to the card and the page does not move; from: what gets the focus back, else what had it. focus: false: the focus stays, and the live region says the thing; only when it was on a tag that goes, it is on the card
- **`close(part)`**: the card goes, with no event. The focus goes back when it was in the card
- **`shown(part)`**: the id, or null

```js
import { show, close, shown } from './lib/instruments/picked-card.js';
```

### Rules

#### The library never

- knows what chose the thing
- shows the next thing itself
- writes in the history of the page

#### The library writes

- the words of kind, name, line, tag and action
- hidden on card, empty, line, tag, action and their places
- `role="group"`, `tabindex="-1"`, `aria-labelledby` and `aria-describedby` on card
- `data-id` and `data-role` on tag and action
- the words of said, only when the focus does not go to the card

#### When your app draws the state (data-controlled)

`data-controlled`: the way back only sends `partchange`; the app calls `close()`

#### A theme draws

- the ground of the card
- kind, name and line, with 4.5:1, a name of 24 px or more with 3:1
- a tag with the colour or the sign of its role
- the first action as the main one
- the focus on the card and on each button

### Status

- **State**: (Done)
- **Since**: [`0b616dc`](https://github.com/apcanario/toolkit/commit/0b616dc), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

An app of the same person that is not public: the kind, the name, one line, the near things as tags, the actions. New here: where the focus goes and comes back to, and that a screen reader hears it one time

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
