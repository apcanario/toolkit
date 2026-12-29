# Your first component

You need Python 3.9 or newer and a browser. In an empty folder:

```sh
curl -fsSO https://raw.githubusercontent.com/apcanario/toolkit/ui-v0.1.0/ui/take.py
python3 take.py tabs --look minimal --tag ui-v0.1.0 --into lib
```

The first line gets one file. Read it if you want: it says at its top what it does on the network. The second line takes one component, `tabs`, and one theme, `minimal`. In the code a theme has the name `look`, and a component `data-part`. Is the version not found? [Install](install.md) has another way.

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

Open `http://localhost:8000`. The tabs change with a tap and with the arrow keys, and the console says which one is chosen. A 404 for `favicon.ico` in the console is about an icon of your page, not about the component.

## Add a button

A button goes in the same way as the tabs. Take it:

```sh
python3 take.py button --into lib
```

Copy all that is in `lib/look/markup/button.html` into your page, delete the buttons that you do not want, and change the words. Give it its own line in the script:

```js
import './lib/button.js';
```

What it does is yours: `button.addEventListener('click', …)`. All forms of it, and when to take something else, are on the page [Button](parts/button.md).

## With no markup at all

`dialog`, `combobox` and `breadcrumbs` write their own markup, from your words: `python3 take.py dialog --into lib`, and this is the whole page.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>My page</title>
<link rel="stylesheet" href="lib/look/look.css">
<script type="module">
import { make, show } from './lib/dialog.js';
import { mount } from './lib/core.js';

mount(document);
const ask = make({ title: 'Delete Mill Bakery?', text: 'Its 41 invoices go away too.', close: 'Keep it', act: 'Delete it', question: true, danger: true });
ask.querySelector('[data-el="act"]').addEventListener('click', () => ask.close('gone'));
ask.addEventListener('close', () => console.log(ask.returnValue));
document.body.append(ask);
show(ask);
</script>
</html>
```

- **What each one takes** is in its contract, under `make(words)`, and in its types.
- **Your words are text.** What a person typed can stand in each of them: `<b>` in a name is shown as `<b>`, and never runs. An address of a link in `breadcrumbs` that would run a script is left out.
- **`make` gives you an element.** You put it where it belongs, and from then on it is the same as one that you wrote by hand. It reads the words one time.
- **By hand works as before,** and for a form in a dialog, or a list that a server finds, it is still the way. Your own elements go into a `dialog` with `body`.

## Make it yours

The markup is a small demo. It is yours from the moment that you copy it:

- **Words.** Change the text. What stands in `value="week"` is what your script gets as `e.detail.value`.
- **Names that belong together.** `id` and `aria-controls`, `id` and `for`: change both. An `id` is on the page one time only.
- **Fewer, and not more.** The components work with any number, but **a theme is drawn for the number in its demo**: three tabs, three items of a `choice`, three rows, a pager of five. A fourth tab stands in a second line, and the mark does not find it: then you write the CSS for it. Fewer leaves a gap. Some demos show two groups (`choice`) or one component three times (`switch`). To take one out, delete from its `data-part` to its own closing tag, and leave what is round it.
- **A slider or a dial.** `min`, `max`, `step` and `value` on the input, `data-text="{value} %"` on the component for the words, and the same words in the `<output>`.
- **Drawing.** `<i>` and `<svg>` with no words are the drawing. Leave them, and leave each `class` and `data-el`. A picture beside the words, such as a clock for a day, you can delete.
- **A second component.** Take it, copy its markup, and give it its own line in the script: `import './lib/slider.js';`. `mount(document)` stays one time, for all components, also those that come later.

**The box.** Many components, such as `work-table`, `form`, `menu` and `dialog`, have one markup for all themes but `rstr`. Their file does not begin with a `<div data-cell>`: they stand in your page as any element, as wide as their place and as high as what is in them, and the rest of this paragraph is not about them.

The others, as the tabs, begin with `<div data-cell="tabs">`. For these the theme touches nothing outside the box; `lib.css`, which it brings, has three small rules for the page. A component fills its box: as wide as its place, 230 px high, an instrument 380 px. A theme is drawn for a width of 160 to 600 px: on a wide page give the box a `max-width`. The box does not grow with what is in it, so a component that stands in another one needs an outer box with the height of both. Your own text stands outside a box: inside, it loses its style. Another height is a line in your CSS:

```css
[data-cell="tabs"] { height: 300px }
```

**Your own CSS reaches into the box too.** A rule of yours for each `p`, `h3`, `label` or `button` meets the words of the component too, with its colour and its typeface. So write your rules on classes, and put your style sheet before `look.css`.

**Colours.** A component with no box takes its colours, corners and typefaces from names that begin with `--a-`. They are the same in each theme, and your CSS, after `look.css`, can give them another value:

```css
:root, [data-mode], [data-size] { --a-accent: #0a5c36; --a-on-accent: #fff }
```

A component in a box paints its own ground, and your page round it keeps yours. The colours have names at the top of `look.css`, other ones in each theme, and your CSS can give them another value, one for each mode. The contrast is then yours to check. The ground of `minimal`:

```css
[data-cell] { --paper: #fff4e0 }
[data-mode="dark"] [data-cell] { --paper: #201a10 }
```

**Light and dark.** Each theme has both, and does not follow the system by itself. `data-mode="dark"` or `"light"` on `<html>`, or on a box round the component, picks one. To follow the system:

```js
const dark = matchMedia('(prefers-color-scheme: dark)');
const follow = () => { document.documentElement.dataset.mode = dark.matches ? 'dark' : 'light'; };
dark.addEventListener('change', follow);
follow();
```

## What a component tells you

A component sends `partchange` before it changes. Read `e.detail`, not the element: that still has the old value. `e.preventDefault()` keeps the component as it is. No event comes at the start: the first value is the one that you wrote in the markup. The event goes up through the page, so listen on the component itself, or look at `e.target`.

| Component | `e.detail` |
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

`item` is the element that was touched: the button, the input. `on` is what it will be. The whole contract of a component is `lib/<part>.json`.

**To open a sheet** from a button of your own: `<button data-opens="settings">` opens `<dialog id="settings" data-part="sheet">`. The `dialog` stays in its box. With a button of your own, delete the `<div>` that holds "Open sheet", beside the `dialog`, and write `[data-cell="sheet"] { height: 0 }`. What is in the body of the sheet is a demo: put your own there. A button of yours has the style of your page; the one in the demo has that of the theme, so keep that one when you want it. Each button with `data-el="close"` closes it, and so does `close()` of the `dialog`. A `data-part="button"` in the markup of another component works without taking `button`.

## An instrument

```sh
python3 take.py handpan --into lib
```

The library makes no sound: your app hears `partchange` and plays. `handpan`, `touch-pad`, `radar`, `bloom`, `strip` and `sphere` have one step more than the other components: the theme has a script that draws a hit, and you give it to the component with `wear`.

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
- With no theme, link `lib/lib.css`, `lib/instruments/instruments.css` and `lib/instruments/handpan.css`, in this order.
