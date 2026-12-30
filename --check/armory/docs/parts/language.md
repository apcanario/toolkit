[Inputs and selection](../components.md#inputs-and-selection)

# Language

(Done)

Two to five languages of one page: a tap changes all words at once, and the line that a person reads stays where it is.

It works, each theme draws it, and no change is planned.

## The component

### A recipe in two languages

**Good.** A switch in a bar that stays, a text that is longer in one language, and the line that one reads does not move. It works when it is copied.

language.recipe.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/language.css">
<style>
/* a theme draws the switch. With no theme these lines do */
body { margin: 0; font: 18px/1.5 system-ui, sans-serif; } header { position: sticky; top: 0; padding: 8px; background: white; border-bottom: 1px solid; } main { padding: 0 16px 60vh; }
[data-to] { border: 1px solid; } [data-to][aria-checked="true"] { background: black; color: white; } [data-to][aria-busy="true"] { border-style: dashed; }
</style>

<header>
<div data-part="language" data-el="language">
<div data-el="bar"><div data-el="choices"></div><p data-el="said" role="status"></p></div>
</div>
</header>

<main>
<h1 data-t="title">White bread</h1>
<p data-t="lead">Five things to do, and a lot of waiting.</p>
<h2 data-t="h1">Mix</h2>
<p data-t="p1">Put the flour, the water and the yeast in a bowl. Stir until no dry flour is left. Leave it alone for an hour.</p>
<h2 data-t="h2">Salt</h2>
<p data-t="p2">Now the salt. It comes late, because it slows the yeast.</p>
<h2 data-t="h3">Fold</h2>
<p data-t="p3">Pull one side up and lay it over the middle. Turn the bowl. Do that four times, and once more after half an hour.</p>
<h2 data-t="h4">Shape</h2>
<p data-t="p4">Flour on the table, dough on the flour. Make it round, with the fold below.</p>
<h2 data-t="h5">Bake</h2>
<p data-t="p5">In a closed pot, forty minutes at 230 degrees. The last ten minutes with no lid.</p>
<h2 data-t="h6">Wait</h2>
<p data-t="p6">An hour. It is still baking inside.</p>
</main>

<script type="module">
import { best, fill } from './lib/instruments/language.js';
import { mount } from './lib/core.js';

const part = document.querySelector('[data-part="language"]'), KEY = 'bread.language';
let kept = null;
try { kept = localStorage.getItem(KEY); } catch { /* a page that may keep nothing */ }
fill(part, {
  languages: [{ id: 'en', name: 'English', group: 'Language', said: 'The page is in English.' }, { id: 'pt-PT', name: 'Português', group: 'Língua', said: 'A página está em português.' }],
  at: best(['en', 'pt-PT'], navigator.languages, kept),
  words: { en: {
    title: "White bread",
    lead: "Five things to do, and a lot of waiting.",
    h1: "Mix",
    p1: "Put the flour, the water and the yeast in a bowl. Stir until no dry flour is left. Leave it alone for an hour.",
    h2: "Salt",
    p2: "Now the salt. It comes late, because it slows the yeast.",
    h3: "Fold",
    p3: "Pull one side up and lay it over the middle. Turn the bowl. Do that four times, and once more after half an hour.",
    h4: "Shape",
    p4: "Flour on the table, dough on the flour. Make it round, with the fold below.",
    h5: "Bake",
    p5: "In a closed pot, forty minutes at 230 degrees. The last ten minutes with no lid.",
    h6: "Wait",
    p6: "An hour. It is still baking inside.",
  }, 'pt-PT': {
    title: "Pão branco",
    lead: "Cinco coisas para fazer, e muita espera.",
    h1: "Misturar",
    p1: "Ponha a farinha, a água e o fermento numa tigela. Mexa até não haver farinha seca. Deixe a massa em paz durante uma hora, tapada com um pano.",
    h2: "Sal",
    p2: "Agora o sal. Entra tarde, porque trava o fermento, e uma massa sem tempo não tem sabor.",
    h3: "Dobrar",
    p3: "Puxe um lado para cima e deite-o sobre o meio. Rode a tigela. Faça isto quatro vezes, e outra vez depois de meia hora, sem pressa e com a mão molhada.",
    h4: "Dar forma",
    p4: "Farinha na mesa, massa na farinha. Faça uma bola, com a dobra para baixo, e deixe-a descansar enquanto o forno aquece.",
    h5: "Cozer",
    p5: "Numa panela fechada, quarenta minutos a 230 graus. Nos últimos dez minutos sem tampa, para a côdea ganhar cor.",
    h6: "Esperar",
    p6: "Uma hora. Por dentro ainda está a cozer, e uma faca agora estraga o miolo.",
  } },
});
part.addEventListener('partchange', e => { if (e.detail.phase === 'changed') try { localStorage.setItem(KEY, e.detail.lang); } catch { /* then the next visit asks the browser */ } });
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Language from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py language --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`instruments/frames.js`](../try/lib/instruments/frames.js)
- [`instruments/language.js`](../try/lib/instruments/language.js)
- [`lib.css`](../try/lib/lib.css)
- [`instruments/instruments.css`](../try/lib/instruments/instruments.css)
- [`instruments/language.css`](../try/lib/instruments/language.css)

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

- A page has all its text in two languages, and a person goes from one to the other to compare or to learn (Seen in [wado-ryu site/index.html](https://github.com/apcanario/wado-ryu/blob/5b5b03a/site/index.html): LanguageToggle in the bar of each page, English and Portuguese)
- A person is in the middle of a long text when they see that the other language is better (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i10/cases.md), Language switch: the place in 15,270 px of text is held by the browser, or by nobody)
- A page is read aloud, and the voice must change with the words (Seen in [cases.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/i10/cases.md), Language switch: lang of the page stays en, and the text is Portuguese)

### Not when

- There are more than five languages
  
  **Then: The native `<select>`**. A row of buttons becomes a wall. A list of the browser holds as many as one likes.
- Each language is a page of its own with its own address
  
  **Then: The native `<a>`**. Then it is a way to another page: a link with hreflang can be sent and opened alone.
- It is about units, a currency or a country
  
  **Then: [Choice](../parts/choice.md)**. The words stay in the same language, and nothing has to hold the place.

## How to use it

### Your app gives

- All words in each language, or a promise that brings them
- The name of each language in itself: Português, and not Portuguese or a flag
- The memory: the listener keeps the choice, and the next visit begins with it
- The page in the right language from the first moment, with lang in the markup: this component begins after the script
- Data that do not depend on a word: a group has an id, and its name is only shown

**The markup alone, with no script**

language.html:

```html
<div data-part="language" data-el="language">
<div data-el="bar"><div data-el="choices"></div><p data-el="said" role="status"></p></div>
<div data-el="page"></div>
</div>
```

## Get the most out of it

### Words

- No flag: a flag is a country
- What is said after the change is one short sentence in the new language
- Never the language that is on as the only word: a person cannot know what a tap brings

### Limits

- Little use yet: one public app has the case, with code of its own
- The place is held by the line that begins highest in the view, under the bars that stand there: with nodes that are drawn again it needs an id, or the same structure in both languages
- Text in the shadow root of another component does not change: that component gets its words again from the app
- A page that is found by a search engine needs an address for each language: this component does not make one

### A switch for a title

**Not so.** Only the title is there in the second language, so after the tap a person reads the first one, and the page says it is the second.

language.bad-title.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/instruments/language.css">
<style>
/* a theme draws the switch. With no theme these lines do */
body { margin: 0; font: 18px/1.5 system-ui, sans-serif; } header { position: sticky; top: 0; padding: 8px; background: white; border-bottom: 1px solid; } main { padding: 0 16px 60vh; }
[data-to] { border: 1px solid; } [data-to][aria-checked="true"] { background: black; color: white; } [data-to][aria-busy="true"] { border-style: dashed; }
</style>

<header>
<div data-part="language" data-el="language">
<div data-el="bar"><div data-el="choices"></div><p data-el="said" role="status"></p></div>
</div>
</header>

<main>
<h1 data-t="title">White bread</h1>
<p data-t="lead">Five things to do, and a lot of waiting.</p>
<p data-t="p1">Put the flour, the water and the yeast in a bowl. Stir until no dry flour is left.</p>
</main>

<script type="module">
import { fill } from './lib/instruments/language.js';
import { mount } from './lib/core.js';

fill(document.querySelector('[data-part="language"]'), { languages: [{ id: 'en', name: 'English' }, { id: 'pt-PT', name: 'Português' }], at: 'en', words: { en: { title: 'White bread' }, 'pt-PT': { title: 'Pão branco' } } });
mount(document);
</script>
```

### Beside it

[Choice](../parts/choice.md), [Glossary](../parts/glossary.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | one stop |
| `ArrowRight, ArrowLeft, ArrowDown, ArrowUp, Home, End` | to another language, and the page is in it |

| Gesture | What it does |
|---|---|
| tap | on a language: the page is in it |

- Each language is said in its own voice, and which one is on
- After the change one short sentence in the new language, with its voice
- Lang of the page is the language of the page, and a word that stayed in another one has its own
- The focus stays on the switch
- Not tested: a person who uses it with a screen reader

## What it is made of

### Elements

- **language**: any element; it is the component
- **bar**: what holds the switch
- **choices**: empty: a button for each language
- **said**: role=status: heard and not seen
- **page**: optional: only this changes, and it scrolls under the switch. Without it the whole page changes; for a switch in a shadow root, all that is in that root, and its host has the lang
- **data**: optional: script type=application/json with what `fill()` takes

#### Drawn in

book

#### Data

- **languages**: [{ id: "pt-PT", name: "Português", group: "Língua", said: "A página está em português." }]: two to five. name is in its own language; group is the name of the switch, said is what a screen reader hears after the change
- **at**: the one that is on at the start; without it the one that lang of the page says
- **words**: optional: { en: { title: "Bread" } }. In the page: `data-t="title"` on an element, `data-t-attr="placeholder:search aria-label:search"` for attributes that hold words. An app that draws the page itself leaves it away

#### Layout

`language.css`, the same in each theme: the buttons side by side, 44 px high; in a narrow place they break into two lines

#### More than one

two switches for the same text, at the head and at the foot, say the same after each change

### States

- **the language that is on**: `aria-checked="true"`
- **words are on their way**: `aria-busy="true"` on the button that was tapped; the page is whole in the old language
- **a word that is not there in this language**: `data-t-other` and lang on its element: it stays in the language that has it
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller letters, less room and lower targets, in each theme that the base draws

### Events

- **`partchange`**: { phase: "change", lang, from, by } before it; `preventDefault()` keeps the language. An app that draws the page does it in this listener, or sets `e.detail.until` to a promise; when that gives an object it is the words, when it gives a function it is called at the moment of the change. { phase: "changed", lang, from, by } after it. { phase: "fail", lang, from, by }: the promise did not hold, and the page is as it was

#### Calls

- **fill(part, data)**: the languages and the words; the same call again keeps the one that is on, a change that waits, and words that came later
- **change(part, lang)**: as a tap does; a promise
- **best(ids, asked, kept)**: the language for a person: what the app kept, else what navigator.languages says, else the first one
- **`at(part)`**: the one that is on

```js
import { best, fill, at, change } from './lib/instruments/language.js';
```

### Rules

#### The library never

- keeps the choice: the app does, in the listener
- guesses a language from the place of a person
- writes markup from a word
- translates

#### The library writes

- the buttons in choices, their lang, role, `aria-checked` and tabindex
- `role="radiogroup"` and `aria-label` on choices
- lang and dir of the page, or of page in the component
- the words of `data-t` and `data-t-attr`
- the text and lang of said

#### When your app draws the state (data-controlled)

no: the library draws the state

#### A theme draws

- a language: free, on, on its way, each another form
- the text of page, when it is there: a title, a head, a line, a link
- a focus mark with 3:1

### Status

- **State**: (Done)
- **Since**: [`0e99c2b`](https://github.com/apcanario/toolkit/commit/0e99c2b), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.5.0 (2026-12-28)
- Version 0.1.0 (2026-12-25)

**Where it comes from**

wado-ryu `site/index.html`, LanguageToggle and setLang at 5b5b03a: one tap, and the page is in the other language with no new load. New here: each language by its own name, lang and dir of the page, the line that stays, the words for a screen reader, words that come later, keys

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
