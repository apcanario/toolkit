# Install

You copy the parts into your project, and a lock file says which version they are. There is no package, no build step and no account. The files are plain JavaScript and CSS, under the MIT licence.

> **There is no version yet.** The commands say `ui-v0.1.0`, the name that the first one will have. Until it is there, they answer that the tag is not found, and the way [with a clone](#with-a-clone) works.

## The first part, in two minutes

You need Python 3.9 or newer and a browser. In an empty folder:

```sh
curl -fsSO https://raw.githubusercontent.com/apcanario/toolkit/ui-v0.1.0/ui/take.py
python3 take.py tabs --look minimal --tag ui-v0.1.0 --into lib
```

The first line gets one file. Read it if you want: it says at its top what it does on the network. The second line takes one part, `tabs`, and one look, `minimal`.

Write `index.html`:

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>My page</title>
<link rel="stylesheet" href="lib/look/look.css">

<!-- here: all that is in lib/look/markup/tabs.html -->

<script type="module">
import './lib/tabs.js';
import { mount } from './lib/core.js';

mount(document);
const tabs = document.querySelector('[data-part="tabs"]');
tabs.addEventListener('partchange', e => console.log(e.detail.value));
</script>
</html>
```

Copy all that is in `lib/look/markup/tabs.html` to the place of the comment. Then start a server, because a browser loads no module from a file:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. The tabs change with a tap and with the arrow keys, and the console says which one is chosen. A 404 for `favicon.ico` in the console is about an icon of your page, not about the part.

## Make it yours

The markup is a small demo. It is yours from the moment that you copy it:

- **Words.** Change the text. What stands in `value="week"` is what your script gets as `e.detail.value`.
- **Names that belong together.** `id` and `aria-controls`, `id` and `for`: change both. An `id` is on the page one time only.
- **Fewer, and not more.** The parts work with any number, but **a look is drawn for the number in its demo**: three tabs, three items of a `choice`, three rows, a pager of five. A fourth tab stands in a second line, and the mark does not find it: then you write the CSS for it. Fewer leaves a gap. Some demos show two groups (`choice`) or one part three times (`switch`). To take one out, delete from its `data-part` to its own closing tag, and leave what is round it.
- **A slider or a dial.** `min`, `max`, `step` and `value` on the input, `data-text="{value} %"` on the part for the words, and the same words in the `<output>`.
- **Drawing.** `<i>` and `<svg>` with no words are the drawing. Leave them, and leave each `class` and `data-el`. A picture beside the words, such as a clock for a day, you can delete.
- **A second part.** Take it, copy its markup, and give it its own line in the script: `import './lib/slider.js';`. `mount(document)` stays one time, for all parts, also those that come later.

**The box.** Each piece begins with `<div data-cell="tabs">`. The look touches nothing outside it; `lib.css`, which it brings, has three small rules for the page. A part fills its box: as wide as its place, 230 px high, an instrument 380 px. A look is drawn for a width of 160 to 600 px: on a wide page give the box a `max-width`. The box does not grow with what is in it, so a part that stands in another one needs an outer box with the height of both. Your own text stands outside a box: inside, it loses its style. Another height is a line in your CSS:

```css
[data-cell="tabs"] { height: 300px }
```

**Your own CSS reaches into the box too.** A rule of yours for each `p`, `h3`, `label` or `button` meets the words of the part too, with its colour and its typeface. So write your rules on classes, and put your style sheet before `look.css`.

**Colours.** A part paints its own ground, and your page round it keeps yours. The colours have names at the top of `look.css`, other ones in each look, and your CSS can give them another value, one for each mode. The contrast is then yours to check. The ground of `minimal`:

```css
[data-cell] { --paper: #fff4e0 }
[data-mode="dark"] [data-cell] { --paper: #201a10 }
```

**Light and dark.** Each look has both, and does not follow the system by itself. `data-mode="dark"` or `"light"` on `<html>`, or on a box round the part, picks one. To follow the system:

```js
const dark = matchMedia('(prefers-color-scheme: dark)');
const follow = () => { document.documentElement.dataset.mode = dark.matches ? 'dark' : 'light'; };
dark.addEventListener('change', follow);
follow();
```

## What a part tells you

A part sends `partchange` before it changes. Read `e.detail`, not the element: that still has the old value. `e.preventDefault()` keeps the part as it is. No event comes at the start: the first value is the one that you wrote in the markup. The event goes up through the page, so listen on the part itself, or look at `e.target`.

| Part | `e.detail` |
|---|---|
| `tabs`, `choice` | `{ value: string, on: boolean, item }` |
| `switch`, `button` with `aria-pressed` | `{ on: boolean }` |
| `pager` | `{ at: number }`, from 1 |
| `disclosure` | `{ open: boolean }` |
| `field` | `{ valid: boolean }`. For the text listen for `input` |
| `toast` | `{ open: boolean, text?: string, why?: 'time', 'close' or 'action' }` |
| `slider` | sends none: it is a native range, listen for `input` |
| `sheet` | sends none: it is a native `dialog`, listen for `cancel` and `close` |
| `dial` | `{ value: number, at: number, by: string, fine: boolean, item }`. `at` is 0 to 1, `by` is in the contract |
| `handpan` | `{ value: string, strength: number, at: { x, y }, by: string, item }` |
| `touch-pad`, `step-grid`, `queued-switch` | in the contract, under `events` |

`item` is the element that was touched: the button, the input. `on` is what it will be. The whole contract of a part is `lib/<part>.json`.

**To open a sheet** from a button of your own: `<button data-opens="settings">` opens `<dialog id="settings" data-part="sheet">`. The `dialog` stays in its box. With a button of your own, delete the `<div>` that holds "Open sheet", beside the `dialog`, and write `[data-cell="sheet"] { height: 0 }`. What is in the body of the sheet is a demo: put your own there. A button of yours has the style of your page; the one in the demo has that of the look, so keep that one when you want it. Each button with `data-el="close"` closes it, and so does `close()` of the `dialog`. A `data-part="button"` in the markup of another part works without taking `button`.

## What you have now

| File | What it is |
|---|---|
| `lib/core.js`, `lib/tabs.js` | what the part does |
| `lib/lib.css` | the few rules without which a part does not work. `look.css` brings it: link it yourself only when you take no look |
| `lib/tabs.json` | the contract: the elements, states, events and keys of the part |
| `lib/tabs.guide.json` | when to take this part, when to take another one, and what your app must bring. |
| `lib/look/look.css`, `lib/look/fonts/` | the look, for the parts that you took and for no other. Each typeface has its licence beside it |
| `lib/look/markup/` | the markup of each part in this look |
| `lib/LICENSE`, `lib/lock.json` | the licence, and the version with a sha256 for each file |

**Do not edit a file in `lib/`.** An update stops at a file that you changed. To change a look, copy `lib/look/` to a folder of your own, take the parts with `--look none`, and correct the first lines of your `look.css`: they say where the style sheets of the library are.

## Which parts there are

Standard parts: `button`, `card`, `choice`, `disclosure`, `edit-list`, `field`, `fit`, `grouped-list`, `hidden-controls`, `long-press`, `pager`, `row`, `sheet`, `slider`, `switch`, `tabs`, `tick-row`, `toast`. For a form: `alert`, `checkbox`, `danger`, `link`, `radio`, `search`, `select`, `table`. `card`, `row`, `alert`, `danger`, `link` and `radio` have no script.

Instruments: `bands`, `bloom`, `breath-ring`, `cited-answer`, `dial`, `facets`, `film`, `filter-rail`, `find-all`, `glossary`, `handpan`, `ladder`, `language`, `line-in-place`, `meter`, `picked-card`, `picture-dictionary`, `queued-switch`, `radar`, `role-rows`, `scenes`, `sphere`, `sphere-swap`, `step-grid`, `strip`, `task-cards`, `thread`, `touch-pad`, `trail-reader`, `work-steps`.

Looks to take: `eightbit`, `fantasy`, `minimal`, `scifi`, `tube`.

- `minimal`: black, white and one red, two sizes of type.
- `eightbit`: drawings on a grid of large pixels.
- `fantasy`: thick paper with pressed and cut forms, ink and thin brass, lit from behind.
- `scifi`: thin rings round one centre, blue at rest and red when on.
- `tube`: wire in space, drawn by one beam, in amber and burnt sienna.

A wrong name gets the list of that version as its answer.

## More parts, an update, a check

```sh
python3 take.py slider sheet --into lib            # two more, at the version that you have
python3 take.py --tag ui-v0.2.0 --into lib         # an update: all that you have, at another version
python3 take.py --drop slider --into lib           # one less
python3 take.py --check lib                        # is each file the one of the lock? No network
python3 take.py --into lib                         # all again, at the version that you have
```

- **An update** writes all files or none. Your version control shows which files are other ones. The markup in your page is yours, so no update touches it: when the markup of a part is another one, `take.py` says so. So commit `lib/` before you update, and look with `git diff lib/look/markup` what is new, often one class, and write that into your page. The [changelog](https://github.com/apcanario/toolkit/blob/main/CHANGELOG.md) says what else you must do.
- **One less** needs a hand in your page: take its markup and its `import` out too. An `import` of a file that is gone stops the whole script.
- **A file that was edited** stops everything: an update, one more part, another look. `take.py` says its name. Delete that file and give the command again, or the last one of the list: then you have the file of the library.
- **The check** belongs in your tests, for example `"test": "python3 take.py --check lib"` in `package.json`, with `take.py` beside it: exit 1 when a file is another one. With no Python in your tests, [taken.mjs](https://github.com/apcanario/toolkit/blob/main/gate/adopt/taken.mjs) does the same in Node.
- **Commit `lib/`** with your app. Keep your formatter and your linter out of it. On Windows write `lib/** -text` in `.gitattributes`, or Git changes the bytes.

**Another look** is another drawing, so it has other markup:

1. `python3 take.py --look scifi --into lib`
2. Copy the markup of each part from `lib/look/markup/` into your page again, in the place of the old one. Until then the page looks broken.
3. Write your words again, and each `value`, `id`, `aria-label`, `min` and `max` that was yours. Delete again what you deleted from the demo. Your script stays as it is.

## In an app with Vite and TypeScript

Take the files into the source, here and in each later command: `--into src/lib`. Your `index.html` gets the markup, and no style sheet and no script of the library: only `<script type="module" src="/src/main.ts"></script>`. Then `src/main.ts`:

```ts
import './lib/look/look.css';
import './lib/tabs.js';
import { mount } from './lib/core.js';

mount(document);

const tabs = document.querySelector('[data-part="tabs"]')!;
tabs.addEventListener('partchange', e => {
  const { value } = (e as CustomEvent<{ value: string }>).detail;
  console.log(value);
});
```

`tsconfig.json` needs `"allowJs": true`, and `"types": ["vite/client"]` for the style sheet. The library has no types of its own: a function takes nearly anything, and the type of `detail` you write yourself, from the table above.

## In an app that draws its own state: React, Preact

JSX needs a project that knows it: `npm create vite@latest my-app -- --template preact`, or `react`. Take the files into its source, `--into src/lib`. Its `index.html` has a `<div id="app">` (React: `root`) and the line that starts `src/main.jsx`.

Write `data-controlled` on the part. Then the library writes nothing in it: it moves the focus and sends `partchange`, and your app draws the rest.

Start the library one time, in the file that starts your app, and not in a file with a component: a hot reload would run it again, and a second `mount` stops with an error.

```jsx
// main.jsx
import { render } from 'preact';
import './lib/look/look.css';
import './lib/tabs.js';
import { mount } from './lib/core.js';
import { Plan } from './plan.jsx';

mount(document);
render(<Plan />, document.querySelector('#app'));
```

This is the drawing of the look `minimal`. For another one take the elements, their order and their classes from its `lib/look/markup/tabs.html`:

```jsx
// plan.jsx
import { useEffect, useRef, useState } from 'preact/hooks';

const VIEWS = [['day', 'Day', 'Stretch, write, run.'], ['week', 'Week', 'Three days are free.'], ['year', 'Year', 'Two trips.']];

export function Plan() {
  const [at, setAt] = useState('day'), tabs = useRef(null);
  useEffect(() => {
    const el = tabs.current, hear = e => setAt(e.detail.value);
    el.addEventListener('partchange', hear);
    return () => el.removeEventListener('partchange', hear);
  }, []);
  return (
    <div data-cell="tabs">
      <div className="page sections">
        <div ref={tabs} data-part="tabs" data-controlled="" role="tablist" aria-label="Plan" className="tabs">
          {VIEWS.map(([id, name]) => (
            <button key={id} type="button" data-el="tab" role="tab" id={`tab-${id}`} value={id} className="tab"
              aria-controls={`view-${id}`} aria-selected={at === id} tabIndex={at === id ? 0 : -1}>{name}</button>
          ))}
          <i className="over" />
        </div>
        {VIEWS.map(([id, name, words]) => (
          <div key={id} data-el="panel" role="tabpanel" id={`view-${id}`} aria-labelledby={`tab-${id}`} hidden={at !== id} className="view">
            <h3 data-el="title" className="title">{name}</h3>
            <p data-el="text">{words}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

- **React** is the same, with `react` in the place of `preact/hooks`, and `createRoot` of `react-dom/client`.
- **Another part.** In its contract `controlled` names what your app must write, and `sets` has the roles, for example `radiogroup` and `radio` for a `choice`.
- **From the markup to JSX.** `class` is `className`, `for` is `htmlFor`, `tabindex` is `tabIndex`, and a `style` is an object: `style={{ '--a': '40deg' }}`. In a drawing Preact takes `stroke-width` as it stands, and React wants `strokeWidth`.
- **One way to hear a tap, never two.** Listen for `partchange` and give the same button no `onClick`: a tap sends both, and the second one takes back what the first one did.
- **`disclosure`** is a native `details`, and with `data-controlled` a tap opens nothing until your listener of `partchange` sets `open`. When you do not need to refuse a tap, take the bare `details` with `open` and `onToggle`, or a button with `aria-expanded`, and no `data-part`.
- **To refuse a change**, do not set the state. After an arrow key the focus is then on the item that was refused, and the next arrow goes on from there.
- **A listener that reads other state** needs it in the list at the end of `useEffect`, or it reads the first one for ever.
- **`slider`, `field` and `sheet`** need no `data-controlled`: they are native. Give the range `value` and `onInput`. Leave the `dialog` to the library, open it with `data-opens`, and listen for `close`.

## An instrument

```sh
python3 take.py handpan --into lib
```

The library makes no sound: your app hears `partchange` and plays. `handpan` and `touch-pad` have one step more than the other parts: the look has a script that draws a hit, and you give it to the part with `wear`.

```html
<link rel="stylesheet" href="lib/look/look.css">

<!-- here: all that is in lib/look/markup/handpan.html -->

<script type="module">
import { wear } from './lib/instruments/handpan.js';
import { look } from './lib/look/handpan.js';
import { mount } from './lib/core.js';

mount(document);
const pan = document.querySelector('[data-part="handpan"]');
wear(pan, look);
pan.addEventListener('partchange', e => console.log(e.detail.value, e.detail.strength));
</script>
```

`value` is the number of the note, 69 is A4. The others need only their import, such as `import './lib/instruments/dial.js';`.

- One instrument can have more than one form. `dial` brings `dial.html` and `number-drag.html`, and with `meter` also `fader.html`: copy the one that you want.
- When your app sets a value itself, it says so: `import { sync } from './lib/core.js'; input.value = '40'; sync(part);`.
- With no look, link `lib/lib.css`, `lib/instruments/instruments.css` and `lib/instruments/handpan.css`, in this order.

## By hand, with no Python

It works, and **there is no lock**: nothing tells you later which version you have, or that a file was changed. Write the version down yourself.

Take these files from `https://raw.githubusercontent.com/apcanario/toolkit/ui-v0.1.0/`. `tabs` and `handpan` stand for the part that you want:

1. `LICENSE`, `ui/lib/core.js` and `ui/lib/lib.css` to `lib/`.
2. For a standard part: `ui/lib/tabs.js` and its contract `ui/lib/parts/tabs.json` to `lib/`.
3. For an instrument: `handpan.js`, `handpan.css`, `handpan.json`, `frames.js` and `instruments.css` from `ui/lib/instruments/` to `lib/instruments/`.
4. The bare markup, to copy into your page: `ui/lib/parts/tabs.html` or `ui/lib/instruments/handpan.html`.

The page is the one of the first part, with `lib/lib.css` in the place of `lib/look/look.css`, and it needs no `data-cell`.

`ui/files.json` in the same place has the sha256 of each file under its name there: `shasum -a 256 lib/tabs.js` must give what stands beside `ui/lib/tabs.js`.

**A look does not come by hand.** Its CSS is written for a shadow root, and `take.py` turns it into CSS for a page. By hand you have the parts with no look, and you draw them yourself. In the contract, `states` has the selector of each state and `front_draws` what a drawing must show. With none, on and off look the same. A begin for the tabs:

```css
[data-el="tab"] { min-height: 44px; border: 0; background: none; font: inherit }
[data-el="tab"][aria-selected="true"] { font-weight: 700; box-shadow: inset 0 -3px }
[data-el="tab"]:focus-visible { outline: 3px solid }
```

## With a clone

```sh
git clone https://github.com/apcanario/toolkit
python3 toolkit/ui/take.py tabs --look minimal --into my-app/lib
```

The same command with no `--tag`. It takes the files of the newest commit, or of `--at <commit>`, and the lock names that commit. This is the way for a change that is not in a version yet.

## What `take.py` does on the network

It asks one host, `raw.githubusercontent.com`, over HTTPS: first for the list of files of the version, then for the files that you named. It sends nothing about you or your project. It compares each file with its sha256 in the list before it writes the first one. When a file is wrong, a download is cut, an address sends it to another place, or a name leaves the folder, it writes nothing and says why. If a version is another one than when you took it, it stops too.

What it cannot see: the list and the files come from the same place. If somebody takes over that place before your first take, the list is theirs as well. So read what comes in, as with any code of others.

`--from https://…` takes the files from a mirror of your own, which has them under `/<version>/`. The lock does not remember it: say it in each command.

## Browsers

| | Chrome, Edge | Firefox | Safari, also on iOS |
|---|---|---|---|
| the parts, with your own look | 114 | 125 | 17.4 |
| with an instrument | 125 | 125 | 17.4 |
| with a look to take | 125 | 128 | 17.4 |

These are the least versions that know all that the library needs, from the [browser data of MDN](https://github.com/mdn/browser-compat-data). They are not a test. The tests run in Chromium and, for the parts and the looks, in WebKit, in the versions of that table. **Firefox and a real phone are not tested.** Each number with its reason: `ui/docs/data/browsers.json`.

## Access

For each part a table says what a test holds: contrast, the mark of the focus, the size of a target, less motion, the keys, and the rules of WCAG that a machine can read. It is `ui/docs/data/access.json`. **No person with a screen reader has tested any part yet**, and the table says that too.

Your words, your colours and the names that you give (`aria-label`) are yours to check.

## What the licence asks

MIT: use it, change it, sell what you make with it. One thing is asked: the text of the licence stays with the copy. `lib/LICENSE` is that text. A typeface has a licence of its own, in `lib/look/fonts/`: the same rule. A built file holds the parts too, so publish the texts beside it: with Vite copy `lib/LICENSE` and the `.txt` files of `lib/look/fonts/` to `public/`, and again after another look. Your app needs no line about the library on its screen.

## Who maintains it

One person, Pedro Canário, who uses it in his own apps. There is no company and no support contract. Questions and faults: [the issues](https://github.com/apcanario/toolkit/issues). Your copy does not change when the library does, and it goes on working if the library stops.

## What version 0 means

- A contract can change from one version to the next: an element, a state, an event or a key has another name. The changelog names each such change with what you must do.
- One number for the whole library, `ui-v0.x.y`, not one for each part. A tag never moves.
- Version 1 comes when a person outside has used a part and it worked, when the access table has no empty column for the instruments, and when the contracts did not break for two months.
