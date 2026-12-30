## Build a page: the steps

A link in this file is relative to the address that you have it from. In the code a component has the name `part`, and a theme `look`.

**1. Choose the components.** Start from what the person does, not from the name of a control. All of them stand in this file, each with one line. When two fit, open their pages: "Not when" says which one is wrong.

**2. Choose a theme.** Take the one that the person names, else `minimal`. The table has its ground, its text and its typeface, for your page round the components.

{{looks}}

{{undrawn}}

**3. Take the files into `lib/`, beside your page.** With Python 3.9 or newer and Git, and the names of your components in one call. It writes a lock, which later says how to update them:

```sh
git clone --depth 1 https://github.com/apcanario/toolkit ../toolkit
python3 ../toolkit/ui/take.py tabs button --look minimal --into lib
```

<!-- ready -->
With no Python, or no Git, copy them from here. [ready/files.json](ready/files.json) has the names for each component and each theme:

- each name under `lib` of a component: from `try/lib/<name>` to `lib/<name>`
- each name under `files` of the theme, and under `look` of a component: from `ready/<theme>/<name>` to `lib/look/<name>`
- each name under `markup` of a component: `ready/<theme>/markup/<name>.txt` is the markup, to copy into your page
- `ready/LICENSE` to `lib/LICENSE`

For `tabs` and `button` in `minimal`:

```sh
from=<the address of this file, without its name>
mkdir -p lib/instruments lib/look/fonts lib/look/markup
for f in core.js tabs.js button.js; do curl -fsS "$from/try/lib/$f" -o "lib/$f"; done
for f in look.css fonts/inter-tight-latin-500-normal.woff2 fonts/OFL-InterTight.txt markup/tabs.txt markup/button.txt; do curl -fsS "$from/ready/minimal/$f" -o "lib/look/$f"; done
curl -fsS "$from/ready/LICENSE" -o lib/LICENSE
```
<!-- /ready -->

**4. Write `index.html`.** The markup of each component in the theme is in `lib/look/markup/`: read it there. Most components of an app, such as `button`, `tabs`, `sheet`, `work-table`, `form` and `menu`, have one markup for all themes but `rstr`. The others have another one in each theme, and it begins with `<div data-cell`; `field`, `select`, `checkbox`, `radio` and `search` taken alone have it in some themes and not in others. Copy it into the page and change its words. The page below is for `minimal`, dark: for another theme or for light, change `background`, `color` and `font` of `body` to those of the table.

```html
<!doctype html>
<html lang="en" data-mode="dark"> <!-- or "light". With neither, it is light -->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>My page</title>
<style>
  body { margin: 0; background: #000000; color: #ededea; font: 16px/1.5 "minimal/Inter Tight", sans-serif; }
  main { max-width: 560px; margin: 0 auto; padding: 24px 16px; }
  .box, .box [data-cell] { margin-block: 16px; }
  h1, .words { padding-inline: 12px; } /* a theme draws about 12 px inside its box: so your words stand in line with it */
  [hidden] { display: none !important; }
</style>
<link rel="stylesheet" href="lib/look/look.css">
</head>
<body>
<main>
<h1>My page</h1>
<!-- the markup of your components, and your own words: <p class="words"> -->
</main>
<script type="module">
import './lib/tabs.js';   // one line for each component that has a script
import './lib/button.js';
import { mount } from './lib/core.js';

mount(document);          // one time, for all of them
document.querySelector('[data-part="tabs"]').addEventListener('partchange', e => console.log(e.detail.value));
</script>
</body>
</html>
```

An instrument draws itself: `lib/draw/` comes with it, and it takes its colours from the theme each time that it draws. You give it nothing, as here for `handpan`:

```js
import './lib/instruments/handpan.js';
import { mount } from './lib/core.js';

mount(document);
document.querySelector('[data-part="handpan"]').addEventListener('partchange', e => console.log(e.detail.value, e.detail.strength)); // your app makes the sound
```

Only when its markup begins with `<div data-cell` does the theme draw it with a script of its own: a `.js` file in `lib/look/` with the name of the markup, and nothing says so when you forget it. Give that one to the component: `import { wear } from './lib/instruments/handpan.js'; import { look } from './lib/look/handpan.js'; wear(pan, look);`. With any other markup leave that file alone.

`scenes` is another case: its page says how it is drawn.

**5. Know the box, or the page breaks.** Look at the first line of the markup.

**No `<div data-cell`:** the component stands in the page as any element. Leave out the box, and give it no `height`: it grows with what is in it. Keep each `data-part` and `data-el`. It takes its colours, corners and typefaces from names that begin with `--a-`, the same in each theme: `:root, [data-mode], [data-size] { --a-accent: #0a5c36; --a-on-accent: #fff }`, after `look.css`. One that stands in the box of another component needs `data-place` on itself. Another theme needs no new markup for it, when its file there has no `<div data-cell` too. An app made of these alone can take the ground and the letters of its page from the same names: `body { background: var(--a-page); color: var(--a-ink); font: var(--a-size)/1.45 var(--a-font) }`.

**A `<div data-cell="…">`:** the theme draws only what is in one. What follows in this step is about these. The examples on the pages of the components have no theme: no box, and `lib.css` in place of `look.css`, which has it already.

- **Keep the box, and in it each `class`, `data-part`, `data-el`, and each `<i>` and `<svg>`.** They are the drawing. Change the words, the values, `id`, `for` and `aria-controls`. An `id` is in the page one time.
- **A box is 230 px high, an instrument 380 px, and it does not grow.** `height: auto` breaks the drawing. Write a height for a smaller one. Leave it as it is when you do not have to.
- **A slider has two forms.** `slider` is large, for one value that counts. `slider-ticks` is low, for one of many settings; its theme draws ten steps, so leave `data-ticks="10"` as it is.
- **No box stands in a box.** Tabs have no box, so a component in a box can stand in one of their panels:

```html
<div data-part="tabs" data-el="tabs" aria-label="Views"> … the buttons, with aria-controls="view-day" and so on … </div>
<section data-el="panel" id="view-day"> <div data-cell="slider"> … </div> </section>
<section data-el="panel" id="view-week" hidden> … </section>
```

- **A drawing in a box is made for the number of things in its markup,** as a pager of five.
- **A box is 160 to 600 px wide.** Your own words stand outside of it.
- **Your own CSS** stands on classes of your own, before `look.css`: a rule for each `button` or `p` reaches into the box.

**6. Hear what the person does.** A component sends `partchange` before it changes, with the new value in `e.detail`: `value` for tabs and a choice, `on` for a switch. A slider is a native range: listen for `input`. The value at the start is what you write in the markup: `aria-selected` and which panel is `hidden`, `aria-checked`, `value`. Write a saved value there before `mount(document)`. After it, import `sync` from `./lib/core.js` too, and call `sync(part)` when your app has written a value. The page of a component has all of its events and its keys, and under "Your app gives" what it cannot do without: some show nothing until your app gives them their data, and no instrument makes a sound by itself.

**7. Try it.** Start `python3 -m http.server` or another server in the folder, for a browser loads no module from a file. Open the page, and look for errors in the console. Press each component with a finger or a mouse, and with the keys. Look at it at 320 px. Then tell the person how to open it: through a server, and not with a double click on the file.
