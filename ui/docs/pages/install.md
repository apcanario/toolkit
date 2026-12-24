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
<link rel="stylesheet" href="lib/lib.css">
<link rel="stylesheet" href="lib/look/look.css">

<!-- here: all that is in lib/look/markup/tabs.html -->

<script type="module">
import './lib/tabs.js';
import { mount } from './lib/core.js';

mount(document);
document.addEventListener('partchange', e => console.log(e.detail.value));
</script>
</html>
```

Copy all that is in `lib/look/markup/tabs.html` to the place of the comment. Then start a server, because a browser loads no module from a file:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. The tabs change with a tap and with the arrow keys, and the console says which one is chosen. Now write your own words in the markup.

## What you have now

| File | What it is |
|---|---|
| `lib/core.js`, `lib/tabs.js` | what the part does. `mount(document)` starts all parts of the page, also those that come later. Call it one time |
| `lib/lib.css` | the few rules without which a part does not work. It has no look |
| `lib/tabs.json` | the contract: the elements, states, events and keys of the part |
| `lib/tabs.guide.json` | when to take this part, when to take another one, and what your app must bring. Not each part has one yet |
| `lib/look/look.css`, `lib/look/fonts/` | the look, for the parts that you took and for no other. Each typeface has its licence beside it |
| `lib/look/markup/` | the markup of each part in this look |
| `lib/LICENSE`, `lib/lock.json` | the licence, and the version with a sha256 for each file |

Four things to know:

- **The look stands in a box.** Each piece of markup begins with `<div data-cell="tabs">`. The look touches nothing outside such a box, and a part fills its box: 230 px high, an instrument 380 px, and as wide as the place where it is. Another height: `[data-cell] { height: 300px }` in your own CSS.
- **Light and dark.** Each look has both. `data-mode="dark"` or `data-mode="light"` on `<html>`, or on any box round the part, picks one. It does not follow the system by itself.
- **The part tells you what a person did.** It sends `partchange` before it changes: `e.target` is the part, `e.detail` is in the contract under `events`. `e.preventDefault()` keeps the part as it is. A slider and a field are native inputs, so you listen for `input`.
- **Do not edit a file in `lib/`.** The update stops at a file that you changed. To change a look, copy `lib/look/` to a folder of your own and take the parts with `--look none`.

## Which parts there are

Standard parts: `button`, `card`, `choice`, `disclosure`, `field`, `pager`, `row`, `sheet`, `slider`, `switch`, `tabs`, `toast`. A `card` and a `row` have no script.

Instruments: `dial`, `handpan`, `meter`, `queued-switch`, `step-grid`, `touch-pad`.

Looks to take: `eightbit`, `fantasy`, `minimal`, `scifi`.

A wrong name gets the list of that version as its answer.

## More parts, an update, a check

```sh
python3 take.py slider sheet --into lib            # two more, at the version that you have
python3 take.py --tag ui-v0.2.0 --into lib         # an update: all that you have, at another version
python3 take.py --look scifi --into lib            # another look
python3 take.py --drop slider --into lib           # one less
python3 take.py --check lib                        # is each file the one of the lock? No network
```

- An update writes all files or none. It stops at a file that you changed and says its name. Read `lib/lock.json` in your version control to see what is new.
- The markup in your page is yours, so an update does not touch it. After an update look at `lib/look/markup/` for what changed there.
- Put `python3 take.py --check lib` in your tests: exit 1 when a file is another one. With no Python in your tests, [taken.mjs](https://github.com/apcanario/toolkit/blob/main/gate/adopt/taken.mjs) does the same in Node.
- Commit `lib/` with your app. Keep your formatter and your linter out of it. On Windows write `lib/** -text` in `.gitattributes`, or Git changes the bytes.

## In an app with Vite and TypeScript

Take the files into the source: `--into src/lib`. Then in `src/main.ts`:

```ts
import './lib/lib.css';
import './lib/look/look.css';
import tabs from './lib/look/markup/tabs.html?raw';
import './lib/tabs.js';
import { mount } from './lib/core.js';

document.querySelector('#app')!.innerHTML = tabs;
mount(document);

document.addEventListener('partchange', e => {
  const { value } = (e as CustomEvent<{ value: string }>).detail;
  console.log(value);
});
```

`tsconfig.json` needs `"allowJs": true`. The types of the functions come from the comments in the files; the type of `detail` you write yourself, from the contract. There is no package of types.

## In an app that draws its own state: React, Preact

Write `data-controlled` on the part. Then the library writes nothing in it: it moves the focus and sends `partchange`, and your app draws the rest. The line `controlled` of the contract says what your app must write. With Preact:

```jsx
import { useEffect, useRef, useState } from 'preact/hooks';
import './lib/lib.css';
import './lib/look/look.css';
import './lib/tabs.js';
import { mount } from './lib/core.js';

mount(document); // one time, not in a component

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

React is the same, with `react` in the place of `preact/hooks`. The classes are those of `lib/look/markup/tabs.html`: another look has other ones. A `slider` needs none of this: it is a native range, so give it `value` and `onInput` as any input.

## An instrument

```sh
python3 take.py handpan --into lib
```

It has two more style sheets, for the places of its fields, and, in some looks, a script that draws a hit. The library makes no sound: your app hears `partchange` and plays.

```html
<link rel="stylesheet" href="lib/lib.css">
<link rel="stylesheet" href="lib/instruments/instruments.css">
<link rel="stylesheet" href="lib/instruments/handpan.css">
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

`value` is the number of the note, 69 is A4. A fader is a `dial` with a `meter` in it: take both, and `lib/look/markup/` has `fader.html`.

## By hand, with no Python

It works, and **there is no lock**: nothing tells you later which version you have, or that a file was changed. Write the version down yourself.

Take these files from `https://raw.githubusercontent.com/apcanario/toolkit/ui-v0.1.0/`, in this order:

1. `LICENSE` to `lib/LICENSE`.
2. `ui/lib/core.js` and `ui/lib/lib.css` to `lib/`.
3. For each standard part: `ui/lib/tabs.js` to `lib/`, and its contract `ui/lib/parts/tabs.json`.
4. For each instrument: `ui/lib/instruments/handpan.js` and `handpan.css` to `lib/instruments/`, and there `frames.js` and `instruments.css` too.
5. The bare markup, to copy into your page: `ui/lib/parts/tabs.html`, `ui/lib/instruments/handpan.html`.

`ui/files.json` in the same place has the sha256 of each file: `shasum -a 256 lib/tabs.js` must give the same.

**A look does not come by hand.** Its CSS is written for a shadow root, and `take.py` turns it into CSS for a page. By hand you have the parts with no look, and you draw them yourself: the contract says under `front_draws` what a drawing must show.

## With a clone

```sh
git clone https://github.com/apcanario/toolkit
python3 toolkit/ui/take.py tabs --look minimal --into my-app/lib
```

The same command with no `--tag`. It takes the files of the newest commit, or of `--at <commit>`, and the lock names that commit. This is the way for a change that is not in a version yet.

## What `take.py` does on the network

It asks one host, `raw.githubusercontent.com`, over HTTPS: first for the list of files of the version, then for the files that you named. It sends nothing about you or your project. It compares each file with its sha256 in the list before it writes the first one. When a file is wrong, a download is cut, an address sends it to another place, or a name leaves the folder, it writes nothing and says why. If a version is another one than when you took it, it stops too.

What it cannot see: the list and the files come from the same place. If somebody takes over that place before your first take, the list is theirs as well. So read what comes in, as with any code of others.

`--from https://…` takes the files from a mirror of your own, which has them under `/<version>/`.

## Browsers

| | Chrome, Edge | Firefox | Safari, also on iOS |
|---|---|---|---|
| the parts, with your own look | 114 | 125 | 17.4 |
| with an instrument | 125 | 125 | 17.4 |
| with a look to take | 125 | 128 | 17.4 |

These are the least versions that know all that the library needs, from the [browser data of MDN](https://github.com/mdn/browser-compat-data). They are not a test. The tests run in Chromium and, for the parts and the looks, in WebKit, both of this month. **Firefox and a real phone are not tested.** Each number with its reason: `ui/docs/data/browsers.json`.

## Access

For each part a table says what a test holds: contrast, the mark of the focus, the size of a target, less motion, the keys, and the rules of WCAG that a machine can read. It is `ui/docs/data/access.json`. **No person with a screen reader has tested any part yet**, and the table says that too.

Your words, your colours and the names that you give (`aria-label`) are yours to check.

## What the licence asks

MIT: use it, change it, sell what you make with it. One thing is asked: the text of the licence stays with the copy. `lib/LICENSE` is that text, so leave it there. A typeface has a licence of its own, in `lib/look/fonts/`: the same rule. Your app needs no line about the library on its screen.

## Who maintains it

One person, Pedro Canário, who uses it in his own apps. There is no company and no support contract. Questions and faults: [the issues](https://github.com/apcanario/toolkit/issues). Your copy does not change when the library does, and it goes on working if the library stops.

## What version 0 means

- A contract can change from one version to the next: an element, a state, an event or a key has another name. The changelog names each such change with what you must do.
- One number for the whole library, `ui-v0.x.y`, not one for each part. A tag never moves.
- Version 1 comes when a person outside has used a part and it worked, when the access table has no empty column for the instruments, and when the contracts did not break for two months.
