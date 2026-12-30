---
name: component-library
description: "Choose, take, draw and check a component of armory. It has buttons, inputs, navigation, sheets, lists, status, components to read with, and components to make music with. Use it when a page needs a control, or when a theme for the components is drawn."
---

# How to use the library

The library is behaviour on native HTML, with no theme. A theme draws it. Your app gives the words, the values and the sound. A link in this file is relative to the place on the site that you have it from: keep that address when you copy the file.

## Build a page: the steps

A link in this file is relative to the address that you have it from. In the code a component has the name `part`, and a theme `look`.

**1. Choose the components.** Start from what the person does, not from the name of a control. All of them stand in this file, each with one line. When two fit, open their pages: "Not when" says which one is wrong.

**2. Choose a theme.** Take the one that the person names, else `minimal`. The table has its ground, its text and its typeface, for your page round the components.

| Theme | What it is | Dark: ground, text | Light: ground, text | `font-family` |
|---|---|---|---|---|
| `academy` | A course site where each unit is a hill, each object a relief and each idea a figure. | `#0a0a0c` `#ececf1` | `#e8e4dc` `#1b1915` | `"academy/DM Sans"` `"academy/Space Mono"` |
| `eightbit` | One narrow house on a street of steps, for a machine with six colours: a window, a door, a person and a letter all fill the same slot, 8 dots by 20. | `#1f1435` `#f6ecd2` | `#f6ecd2` `#1f1435` | `"eightbit/Slim"` `"eightbit/Block"` `"eightbit/Tall"` `"eightbit/Great"` |
| `esc` | A generative handpan that plays slow music for a break. | `#19b3b0` `#ffffff` | `#7fdcd8` `#07303f` | `"esc/Inter"` `"esc/Instrument Serif"` |
| `fantasy` | One heavy sheet, and a press with no ink: the forms are only relief and one fine line, and what is on is a cut with a lamp behind it. | `#1e1e22` `#d8d0be` | `#cfc6b2` `#26252a` | `"fantasy/EB Garamond"` |
| `grv` | A phone groovebox: pick a vibe, switch sections, turn knobs while it plays. | `#2f2e2a` `#eeebe4` | `#d0cdc5` `#2b2a27` | `"grv/DM Sans"` |
| `minimal` | One typeface in two sizes on one grid: what counts is large, and the only colour is your hand. | `#000000` `#ededea` | `#ffffff` `#0a0a0a` | `"minimal/Inter Tight"` |
| `portfolio` | The site that shows the work: one peak per project, one orange. | `#131311` `#ECE8DE` | `#EFECE3` `#161614` | `"portfolio/Archivo"` `"portfolio/Space Mono"` |
| `ram` | A planner for one day with four slots and no more. | `#0b0b0b` `#F1E9DA` | `#F1E9DA` `#0b0b0b` | `"ram/Anton"` `"ram/Newsreader"` |
| `rcl` | A map of linked notes: flat dots, thin lines and one red point. | `#0c0c11` `#eeede8` | `#efeee9` `#101014` | `"rcl/Archivo"` `"rcl/Space Mono"` |
| `rdr` | An instrument of turning rings and gliding chords that plays itself. | `#0a0a0c` `#ececf1` | `#f3f3ef` `#17171c` | `"rdr/Space Mono"` |
| `rlx` | An arcade by the sea with no words: two pixel games and a sunset. | `#141026` `#CDD6FF` | `#FFF7EC` `#30486B` | `"rlx/Jersey 10"` |
| `rstr` | A phone app that makes posters inside the rules of design movements. | `#0a0a0c` `#f1efe9` | `#d9d5ca` `#141417` | `"rstr/DM Sans"` `"rstr/DM Mono"` |
| `scifi` | One centre and rings round it: thin and blue at rest, heavy where the value is, and red for what is on. | `#02050d` `#b9d6ff` | `#f6f9fd` `#16386f` | `"scifi/Saira"` |
| `tube` | A small tube with one beam: all is wire in space, what counts is near and bright, and the rest is far. | `#0a0603` `#ffe3a8` | `#f0d188` `#33170a` | `"tube/Beam"` |
| `wado` | The handbook of a karate student: grades, kata, terms and drills. | `#0a0d0e` `#f0eeeb` | `#f7f5f0` `#1a1a1a` | `"wado/DM Sans"` `"wado/Space Mono"` `"wado/Noto Serif JP"` |

Each of these themes draws all components, but for these:

- Drawn in `academy`, `eightbit`, `esc`, `fantasy`, `grv`, `minimal`, `portfolio`, `ram`, `rcl`, `rdr`, `rlx`, `scifi`, `tube`, `wado` alone: `button-group`, `floating-button`, `menu`, `menu-bar`, `right-click`, `split-button`, `toolbar`, `undo`, `any-colour`, `at-name`, `combobox`, `date`, `date-range`, `edit-in-place`, `field-extras`, `form`, `form-steps`, `month`, `multiselect`, `number-field`, `one-time-code`, `pick-in-levels`, `range-slider`, `signature`, `stars`, `switch-field`, `tag-field`, `text-editor`, `time-field`, `two-lists`, `upload`, `breadcrumbs`, `commands`, `doors`, `foot-bar`, `many-tabs`, `pagination`, `product-menu`, `side-nav`, `skip-link`, `top-bar`, `dialog`, `help-button`, `page-head`, `popover`, `side-panel`, `small-question`, `tooltip`, `tour`, `two-panes`, `act-on-many`, `cells-to-edit`, `chart`, `comments`, `cut-words`, `file-preview`, `filter-rules`, `history`, `huge-table`, `large-number`, `list-to-select`, `move-by-hand`, `open-rows`, `own-columns`, `page-strip`, `person`, `pick-rows`, `plan`, `record-facts`, `table-bar`, `table-in-levels`, `tag`, `tree`, `work-table`, `app-message`, `count`, `error-page`, `grey-forms`, `message-to-close`, `nothing-here`, `old-notes`, `progress`, `several-notes`, `state`, `used-space`, `waiting`, `code-block`, `compare`, `handles`, `large-picture`, `machine-mark`, `picture-row`, `qr-code`, `stage`.

**3. Take the files into `lib/`, beside your page.** With Python 3.9 or newer and Git, and the names of your components in one call. It writes a lock, which later says how to update them:

```sh
git clone --depth 1 https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py tabs button --look minimal --into lib
```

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

An instrument draws itself: `lib/draw/` comes with it, and it takes its colours from the theme each time that it draws. You give it nothing. Only when its markup begins with `<div data-cell` does the theme draw it with a script of its own: a `.js` file in `lib/look/` with the name of the markup that you copied, and nothing says so when you forget it. Give that one to the component with `wear`, as here for `handpan`:

```js
import { wear } from './lib/instruments/handpan.js';
import { look } from './lib/look/handpan.js';
import { mount } from './lib/core.js';

mount(document);
const pan = document.querySelector('[data-part="handpan"]');
wear(pan, look);
pan.addEventListener('partchange', e => console.log(e.detail.value, e.detail.strength)); // your app makes the sound
```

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

## Draw a component yourself

- Style the state that is there: `[aria-checked="true"]`, `:focus-visible`, `:disabled`. The page of the component lists them under "States".
- Draw all of "A theme draws". Chosen differs in more than its colour.
- Never move or size what a finger hits in an instrument: its places belong to the component.
- With less motion nothing goes from place to place.
- A whole theme: [Make a theme](make-a-look.md).

## Check more

- Look at it in light and dark, and with less motion.
- `python3 <armory>/ui/take.py --check lib` names each file that was edited by hand.
- For a whole theme: `node <armory>/ui/front-check.mjs <folder of the look>`.
- Say what you did not test. No person has tested a component with a screen reader, unless its page has a date.
- Never edit a file of the library in the app.

## All components, and when each one is wrong

Start from what the person does, not from the name of a control. Read the line of the component, then the cases where it is wrong. `none` means that the library has nothing for it: do not bend a component.

### Actions

- **[Button](parts/button.md)**: Something to do here and now, or a tool that stays on while a person works with it.
  
  Not when:
  
  - A tap goes to another page or another address: **[Link](parts/link.md)**
  - What it does cannot be taken back: **[Danger](parts/danger.md)**
  - It is a setting that has a name and is on or off: **[Switch](parts/switch.md)**
  - One of some buttons stays chosen: **[Choice](parts/choice.md)**
  - A tap changes the panel under it: **[Tabs](parts/tabs.md)**
  - It turns a thing on or off, and that waits for the next bar of the music: **[Queued switch](parts/queued-switch.md)**
  - One thing has a second, rarer action, and there is no room for another button: **[Long press](parts/long-press.md)**
  - The words of the button come from a person, and its place is fixed: **[Fit](parts/fit.md)**
  - It copies a text that stands beside it: **[Copy](parts/copy.md)**
  - There are three or more tools for one thing, side by side: **[Toolbar](parts/toolbar.md)**
  - Two or three buttons answer one question, such as approve and decline: **[Button group](parts/button-group.md)**
  - One button stands for five actions: **[Menu](parts/menu.md)**
- **[Button group](parts/button-group.md)**: Two or three actions for one thing, side by side as one, and only one of them at a time.
  
  Not when:
  
  - One of them stays chosen: **[Choice](parts/choice.md)**
  - There are four tools or more for one thing: **[Toolbar](parts/toolbar.md)**
  - One is what most people want, and the others are ways to do the same: **[Split button](parts/split-button.md)**
  - It is one action that cannot be taken back: **[Danger](parts/danger.md)**
  - The buttons end a dialog: **[Dialog](parts/dialog.md)**
  - Each button goes to another page: **[Link](parts/link.md)**
- **[Copy](parts/copy.md)**: A text with a button that puts all of it on the clipboard.
  
  Not when:
  
  - It is code, of more than one line or with colours: **[Code block](parts/code-block.md)**
  - A person shares the page: **Nothing here**
  - The text is one word in a sentence: **Nothing here**
  - A person changes the text first: **[Field](parts/field.md)**
  - A person wants it on the phone, and not on this computer: **[Qr code](parts/qr-code.md)**
- **[Danger](parts/danger.md)**: The button for what cannot be taken back, with what goes away and the way back beside it.
  
  Not when:
  
  - A person can take it back: **[Toast](parts/toast.md)**
  - It is the usual end of a task: **[Button](parts/button.md)**
  - The person stands in the middle of other work, and must answer now: **[Sheet](parts/sheet.md)**
- **[Floating button](parts/floating-button.md)**: The one thing that most people come to a page for, always in reach at the foot of the window.
  
  Not when:
  
  - The window is wide, or the page is short: **[Page head](parts/page-head.md)**
  - It sends the form that one fills in: **[Button](parts/button.md)**
  - It acts on rows that are ticked: **[Act on many](parts/act-on-many.md)**
  - A person looks for help, or for a talk with someone: **[Help button](parts/help-button.md)**
- **[Long press](parts/long-press.md)**: Hold a thing for half a second to get what else can be done with it; a key does the same.
  
  Not when:
  
  - It is the only way to something that a person needs: **[Button](parts/button.md)**
  - The hold opens a menu that a button opens too: **[Right click](parts/right-click.md)**
  - There is room for a button in the row: **[Disclosure](parts/disclosure.md)**
  - A sound or a move goes on while the finger is down: **Nothing here**
- **[Menu](parts/menu.md)**: A few actions for one thing, behind one button.
  
  Not when:
  
  - A person takes them again and again, and there is a row for them: **[Toolbar](parts/toolbar.md)**
  - There is room for the two or three buttons: **[Button](parts/button.md)**
  - The box holds words, a field or a form: **[Popover](parts/popover.md)**
  - A person picks a value that goes out with a form: **[Select](parts/select.md)**
  - The entries are the pages of the site: **[Drawer](parts/drawer.md)**
  - Each choice needs a line that explains it: **[Sheet](parts/sheet.md)**
  - A program has twenty or more commands of some kinds: **[Menu bar](parts/menu-bar.md)**
  - There are more than about twelve, or a person looks for a command by typing: **[Commands](parts/commands.md)**
- **[Menu bar](parts/menu-bar.md)**: A row of names with a menu behind each: all that a program can do, in one place.
  
  Not when:
  
  - The entries are the pages of a site or an app: **[Top bar](parts/top-bar.md)**
  - On a phone, beside the button with the three lines: **[Drawer](parts/drawer.md)**
  - There are five actions for one thing: **[Menu](parts/menu.md)**
  - The same few tools are used again and again: **[Toolbar](parts/toolbar.md)**
  - A person knows what the command is called: **[Commands](parts/commands.md)**
- **[Right click](parts/right-click.md)**: The menu of a thing opens where the mouse is, with a right click, a key or a hold.
  
  Not when:
  
  - No button in the thing opens the same menu: **[Menu](parts/menu.md)**
  - A hold does one single thing, and opens no menu: **[Long press](parts/long-press.md)**
  - A person marks many things first, and then acts on all of them: **[Toolbar](parts/toolbar.md)**
  - There is one action: **[Button](parts/button.md)**
  - The things are links or pictures that a person wants to save, copy or open in a new window: **Nothing here**
- **[Split button](parts/split-button.md)**: One main action, and an arrow beside it with the other ways to do the same thing.
  
  Not when:
  
  - No way is more usual than the others: **[Menu](parts/menu.md)**
  - There are two actions: **[Button](parts/button.md)**
  - The actions are different things, as print and delete: **[Toolbar](parts/toolbar.md)**
  - A person sets a value, and it stays: **[Select](parts/select.md)**
- **[Toolbar](parts/toolbar.md)**: The tools that a person needs often for one thing, in one row; what does not fit is in a menu at its end.
  
  Not when:
  
  - There are one or two buttons: **[Button](parts/button.md)**
  - There is room for one button and not for a row: **[Menu](parts/menu.md)**
  - One of some values stays chosen: **[Choice](parts/choice.md)**
  - Each button shows another panel: **[Tabs](parts/tabs.md)**
  - The entries are pages: **[Drawer](parts/drawer.md)**
  - A person types in it, as in a search over a list: **[Search](parts/search.md)**
- **[Undo](parts/undo.md)**: The steps of a whole tool go back and come again, one by one, by two buttons and by the keys.
  
  Not when:
  
  - A row was just taken off a list, and only that can come back: **[Several notes](parts/several-notes.md)**
  - It is one text that a person writes: **[Text editor](parts/text-editor.md)**
  - One wants to read who changed what last week: **[History](parts/history.md)**
  - It cannot be taken back, such as a letter that is sent: **[Small question](parts/small-question.md)**

### Inputs and selection

- **[Any colour](parts/any-colour.md)**: A field for any colour: one types its code or its name, or picks it by hand in a box beside it.
  
  Not when:
  
  - There are a few colours, and no other one is right: **[Choice](parts/choice.md)**
  - The colour stands for a thing, such as a kind of work: **[Select](parts/select.md)**
  - A person sets how strong one thing is: **[Slider](parts/slider.md)**
- **[At name](parts/at-name.md)**: A field where a person names somebody or something while they write: a sign opens a list, and the name stands in the text.
  
  Not when:
  
  - The answer is one name and no text: **[Combobox](parts/combobox.md)**
  - Several names are the answer: **[Tag field](parts/tag-field.md)**
  - One looks for a thing to go there: **[Commands](parts/commands.md)**
- **[Checkbox](parts/checkbox.md)**: A thing in a form that is on or off, or some of a few things. It counts when the form is sent.
  
  Not when:
  
  - It acts at once, with no form to send: **[Switch](parts/switch.md)**
  - It is a setting of which one says that it is on or off, and the form saves it: **[Switch field](parts/switch-field.md)**
  - Only one of them can be on: **[Radio](parts/radio.md)**
  - A few short values stand beside each other, and each acts at once: **[Choice](parts/choice.md)**
  - There are more than about ten: **[Multiselect](parts/multiselect.md)**
- **[Choice](parts/choice.md)**: A few named values, all in sight: a person picks one of them, or some of them, and it counts at once or goes with a form.
  
  Not when:
  
  - They stand in a column beside what they are about, and each has a second line: **[List to select](parts/list-to-select.md)**
  - It is only on or off: **[Switch](parts/switch.md)**
  - A panel under it changes with it: **[Tabs](parts/tabs.md)**
  - The values are steps of one amount, from less to more, and there are more than five: **[Slider](parts/slider.md)**
  - The things come in the order of time, in rows of the same steps: **[Step grid](parts/step-grid.md)**
  - It is on or off, and it waits for the next bar of the music: **[Queued switch](parts/queued-switch.md)**
  - The items are small pictures, and the chosen one shows large: **[Gallery](parts/gallery.md)**
  - A tap opens the thing or starts it: **[Card](parts/card.md)**
  - A person picks a place on a plan or in a picture: a seat, a point of a map: **Nothing here**
  - One of some named values waits for the next bar of the music: **Nothing here**
  - There are more than about seven, or the list grows: **[Select](parts/select.md)**
  - Some of them can be on, and each needs a line of words: **[Checkbox](parts/checkbox.md)**
  - A form must have an answer, and none is chosen at the start: **[Radio](parts/radio.md)**
  - A long list gets short with some groups of choices at the same time: **[Facets](parts/facets.md)**
  - Five or more groups are on or off over one picture, and the row must stay one line of a phone: **[Filter rail](parts/filter-rail.md)**
- **[Combobox](parts/combobox.md)**: One of many known answers, found by typing some letters of it.
  
  Not when:
  
  - There are up to about seven answers: **[Choice](parts/choice.md)**
  - There are up to about thirty, and a person knows their order: **[Select](parts/select.md)**
  - Any words are right, and a list would only help: **[Field](parts/field.md)**
  - It finds pages or rows, and no value stays: **[Find all](parts/find-all.md)**
  - Letters make a list on the page shorter: **[Search](parts/search.md)**
  - A person picks some of them: **[Multiselect](parts/multiselect.md)**
- **[Date](parts/date.md)**: One day: typed as in any field, or picked from a month that opens beside it.
  
  Not when:
  
  - The day is the main thing on the page: **[Month](parts/month.md)**
  - There is a first and a last day: **[Date range](parts/date-range.md)**
  - A time is asked for, and no day: **[Time field](parts/time-field.md)**
  - Only the month or the year counts: **[Select](parts/select.md)**
- **[Date range](parts/date-range.md)**: A first and a last day: two fields to type in, and one calendar where two presses pick both.
  
  Not when:
  
  - Some pieces of work each have a first and a last day, and one sees them together: **[Plan](parts/plan.md)**
  - There is one day: **[Date](parts/date.md)**
  - Nearly all take the same few spans: today, this week, this month: **[Choice](parts/choice.md)**
  - It is a range of amounts, as a price: **[Range slider](parts/range-slider.md)**
  - Hours count too: **The native `<input type=datetime-local>`**
- **[Dial](parts/dial.md)**: One amount that a finger drags up and down while something sounds or moves: a knob, a number that one can type too, or a fader.
  
  Not when:
  
  - It stands in a list of settings, one to a line: **[Slider](parts/slider.md)**
  - A person knows the number and writes it, in a form: **[Field](parts/field.md)**
  - There are two to five steps, and each has a name: **[Choice](parts/choice.md)**
  - One finger sets two amounts at the same time: **[Touch pad](parts/touch-pad.md)**
  - It shows how loud something is, and nobody sets it: **[Meter](parts/meter.md)**
  - A hit makes a note, and nothing stays: **[Handpan](parts/handpan.md)**
- **[Edit in place](parts/edit-in-place.md)**: A value that stands in the page as words: a press makes a field of it, and one key gives the old value back.
  
  Not when:
  
  - A person fills in all of it, one after the other: **[Form](parts/form.md)**
  - The values go out together: **[Field](parts/field.md)**
  - It is a list of names, and each can be moved and taken out too: **[Edit list](parts/edit-list.md)**
  - It is one of a few named values: **[Select](parts/select.md)**
  - The value is on or off: **[Switch](parts/switch.md)**
  - The change cannot be taken back, as a price that all customers see: **[Danger](parts/danger.md)**
- **[Facets](parts/facets.md)**: A filter over a list: several groups at once, with how many things are left at each choice before one taps it.
  
  Not when:
  
  - There is one group with two to five choices: **[Choice](parts/choice.md)**
  - Each choice shows another view of the same thing: **[Tabs](parts/tabs.md)**
  - A person knows the name of the thing: **[Field](parts/field.md)**
  - A person has a word and does not know of which kind the thing is: **[Find all](parts/find-all.md)**
  - A person sets a range, as a price from and to: **[Range slider](parts/range-slider.md)**
- **[Field](parts/field.md)**: Words or a number that a person types, with its name, a hint, and an error that says how to repair it.
  
  Not when:
  
  - All good answers are known, and there are up to about seven: **[Choice](parts/choice.md)**
  - All good answers are known, there are many, and one list with all of them is enough: **[Select](parts/select.md)**
  - A person picks one of many from a list that gets shorter under the input: **[Combobox](parts/combobox.md)**
  - There are many of them that go out together, and a wrong one can be out of view: **[Form](parts/form.md)**
  - It is about the whole form and about no single value: **[Alert](parts/alert.md)**
  - The words look for something and are not kept: **[Search](parts/search.md)**
  - It is a short code that came in a message or stands in an app for codes: **[One time code](parts/one-time-code.md)**
  - A unit or a button that shows the password stands beside the input: **[Field extras](parts/field-extras.md)**
  - The value is read most of the time, and changed now and then: **[Edit in place](parts/edit-in-place.md)**
  - It is a file, and more than one can come: **[Upload](parts/upload.md)**
  - It is how many of a thing, and one more or one less is a likely answer: **[Number field](parts/number-field.md)**
  - It is a date: **[Date](parts/date.md)**
  - It is a first and a last day: **[Date range](parts/date-range.md)**
  - A number is found by ear or by eye, and not known before: **[Dial: number](parts/dial.md#forms)**
  - More or less of something, with no exact number: **[Slider](parts/slider.md)**
  - There are some names in a list, and each can be written, moved and taken out: **[Edit list](parts/edit-list.md)**
  - The words look through things of more than one kind: **[Find all](parts/find-all.md)**
- **[Field extras](parts/field-extras.md)**: A field with something fixed beside what one types: a unit as € or kg, or a button that shows the password.
  
  Not when:
  
  - Nothing fixed stands beside the input: **[Field](parts/field.md)**
  - The button empties what one looks for: **[Search](parts/search.md)**
  - It is a number that one changes a little with minus and plus: **[Number field](parts/number-field.md)**
  - A person picks the unit: **[Select](parts/select.md)**
  - The sign opens a list or a calendar: **[Combobox](parts/combobox.md)**
  - The words beside it explain something: **[Field](parts/field.md)**
- **[Filter rail](parts/filter-rail.md)**: Which groups are seen, in one short row of marks; a tap opens the list in which one turns them on and off.
  
  Not when:
  
  - There are three or four groups and nothing else to filter: **[Choice](parts/choice.md)**
  - One of the groups is seen at a time: **[Tabs](parts/tabs.md)**
  - A person looks for one thing by its name: **[Field](parts/field.md)**
  - It is one setting that is on or off: **[Switch](parts/switch.md)**
- **[Find all](parts/find-all.md)**: One field that looks through different kinds of things, and shows what fits in groups by kind while a person types.
  
  Not when:
  
  - The things are of one kind, and differ in several ways: **[Facets](parts/facets.md)**
  - It is one short list, under about 30 lines: **[Field](parts/field.md)**
  - A person writes a value, and nothing is looked for: **[Field](parts/field.md)**
  - A person looks for a command, as in a menu: **[Commands](parts/commands.md)**
  - One of the found things becomes the value of a form: **[Combobox](parts/combobox.md)**
- **[Form](parts/form.md)**: Many fields that go out together, in groups, with a list at the top of what is missing or wrong.
  
  Not when:
  
  - There is one value: **[Field](parts/field.md)**
  - Each setting acts at once: **[Switch](parts/switch.md)**
  - A few names in a list are written, moved and taken out: **[Edit list](parts/edit-list.md)**
  - Two or three fields that a person fills in without leaving the page: **[Sheet](parts/sheet.md)**
  - It is long because it has steps that come in an order: **[Form steps](parts/form-steps.md)**
- **[Form steps](parts/form-steps.md)**: A long form in three steps or more, one after the other, with a line that says which are done.
  
  Not when:
  
  - There are one or two steps, or all fields fit on a screen or two: **[Form](parts/form.md)**
  - Any order is right: **[Tabs](parts/tabs.md)**
  - It is a way of weeks or months, as grades: **[Ladder](parts/ladder.md)**
  - A person only reads, step by step: **[Reader](parts/reader.md)**
  - A machine works in steps and one waits for it: **[Work steps](parts/work-steps.md)**
- **[Language](parts/language.md)**: Two to five languages of one page: a tap changes all words at once, and the line that a person reads stays where it is.
  
  Not when:
  
  - There are more than five languages: **The native `<select>`**
  - Each language is a page of its own with its own address: **The native `<a>`**
  - It is about units, a currency or a country: **[Choice](parts/choice.md)**
- **[Month](parts/month.md)**: The days of one month in the page, to pick one from.
  
  Not when:
  
  - A person knows the day already, such as a date of birth: **[Date](parts/date.md)**
  - It is one field of many in a form: **[Date](parts/date.md)**
  - There is a first and a last day: **[Date range](parts/date-range.md)**
  - One of the next three days is right: **[Choice](parts/choice.md)**
- **[Multiselect](parts/multiselect.md)**: Some of many known answers in one field, each with a tick, found by typing some letters.
  
  Not when:
  
  - There are up to about ten answers: **[Checkbox](parts/checkbox.md)**
  - One answer is right: **[Combobox](parts/combobox.md)**
  - A few words are turned on and off over a list: **[Choice](parts/choice.md)**
  - Several conditions at the same time make a list shorter, with the number of hits beside each: **[Facets](parts/facets.md)**
  - A person writes names that nobody knows yet: **[Edit list](parts/edit-list.md)**
  - What is picked must stand in the field as tags with a cross: **[Tag field](parts/tag-field.md)**
- **[Number field](parts/number-field.md)**: A field for a number that a person types, or changes a little with minus and plus.
  
  Not when:
  
  - It is written with digits and is no number: a phone, a card, a post code, a year of birth: **[Field](parts/field.md)**
  - A price or a weight has its unit in the line, or is typed with a comma: **[Field extras](parts/field-extras.md)**
  - About the right amount is enough, and one sees or hears it change: **[Slider](parts/slider.md)**
  - A least and a most, and about right is enough: **[Range slider](parts/range-slider.md)**
  - A number in an instrument, that one drags: **[Dial: number](parts/dial.md#forms)**
  - There are five answers or less: **[Choice](parts/choice.md)**
- **[One time code](parts/one-time-code.md)**: A field for the short code that comes in a message or from an app.
  
  Not when:
  
  - A person chooses the word and keeps it, as a password: **[Field](parts/field.md)**
  - A number that one reads off a card, a bill or a parcel: **[Field](parts/field.md)**
  - How many of a thing: **[Number field](parts/number-field.md)**
  - A phone shows the code to another device: **[Qr code](parts/qr-code.md)**
- **[Pick in levels](parts/pick-in-levels.md)**: One thing that stands under others, such as a street in a town in a country: a person goes in level by level.
  
  Not when:
  
  - A person knows the name and can type it: **[Combobox](parts/combobox.md)**
  - All of it is one short list: **[Select](parts/select.md)**
  - The tree stays on the page, and one works with what is chosen: **[Tree](parts/tree.md)**
  - Many things are chosen: **[Multiselect](parts/multiselect.md)**
- **[Queued switch](parts/queued-switch.md)**: On or off, but not yet: a tap chooses, one sees that it waits, and it turns at the next bar (measure) of the music.
  
  Not when:
  
  - It can turn at once: **[Switch](parts/switch.md)**
  - It is one of some named values, and it can count at once: **[Choice](parts/choice.md)**
  - It is one of some named values, and it waits for the bar: **Nothing here**
  - It waits for a person who taps Save: **[Checkbox](parts/checkbox.md)**
  - It waits for a server: **[Button](parts/button.md)**
  - An instrument sounds on some steps of the bar only: **[Step grid](parts/step-grid.md)**
- **[Radio](parts/radio.md)**: One of a few answers, with all of them in sight and words beside each.
  
  Not when:
  
  - The values are short, stand beside each other and act at once: **[Choice](parts/choice.md)**
  - There are more than about seven, or the list grows: **[Select](parts/select.md)**
  - More than one can be on: **[Checkbox](parts/checkbox.md)**
  - It is one thing that is on or off: **[Checkbox](parts/checkbox.md)**
- **[Range slider](parts/range-slider.md)**: A least and a most on one line, each with a thumb of its own.
  
  Not when:
  
  - There is one amount: **[Slider](parts/slider.md)**
  - A person knows the two numbers: **[Number field](parts/number-field.md)**
  - The two are days: **[Date range](parts/date-range.md)**
  - There are five spans or less, and each has a name: **[Choice](parts/choice.md)**
  - One finger sets two amounts that have nothing to do with each other: **[Touch pad](parts/touch-pad.md)**
- **[Search](parts/search.md)**: Words that a person looks for in a list or a site, with a button that takes them away again.
  
  Not when:
  
  - The words are the answer, and they are kept: **[Field](parts/field.md)**
  - There are fewer than about ten things: **Nothing here**
  - A person picks one of many known answers: **[Select](parts/select.md)**
- **[Select](parts/select.md)**: One of many known answers, from a list that the browser opens.
  
  Not when:
  
  - There are two to about seven answers, and they fit on the page: **[Choice](parts/choice.md)**
  - Each answer needs some words before one can pick it: **[Radio](parts/radio.md)**
  - A person knows the value and writes it faster than they find it: **[Field](parts/field.md)**
  - A person picks some of them, not one: **[Checkbox](parts/checkbox.md)**
  - A person looks for one of hundreds by its letters: **[Combobox](parts/combobox.md)**
  - A tap does something, and no value stays: **[Menu](parts/menu.md)**
- **[Signature](parts/signature.md)**: A person writes their name by hand, or types it, and the app gets a picture of it.
  
  Not when:
  
  - A yes is enough: "I have read this": **[Checkbox](parts/checkbox.md)**
  - Only the name is needed, as text: **[Field](parts/field.md)**
  - The signature is there already, as a file: **[Upload](parts/upload.md)**
  - A person draws a sketch or marks a picture: **Nothing here**
- **[Slider](parts/slider.md)**: One amount between a least and a most, which a person sets on a line, in a list of settings.
  
  Not when:
  
  - Some of them stand side by side and are turned while it sounds: **[Dial](parts/dial.md)**
  - It stands up, with the level of a sound beside it: **[Dial: fader](parts/dial.md#forms)**
  - A person knows the number: **[Field](parts/field.md)**
  - There are two to five steps, and each has a name: **[Choice](parts/choice.md)**
  - One finger sets two amounts at the same time: **[Touch pad](parts/touch-pad.md)**
  - It shows how loud something is, and nobody sets it: **[Meter](parts/meter.md)**
  - A person goes one on or one back, and looks at each: **[Pager](parts/pager.md)**
  - A person picks a least and a most on one line: **[Range slider](parts/range-slider.md)**
- **[Stars](parts/stars.md)**: One to five stars: a person gives them, or reads what others gave.
  
  Not when:
  
  - The answers are no steps from bad to good: **[Radio](parts/radio.md)**
  - It is yes or no: **[Switch field](parts/switch-field.md)**
  - One must know what went wrong: **[Field](parts/field.md)**
  - It is how hard a task is, or how sure a value: **[Role rows](parts/role-rows.md)**
- **[Switch](parts/switch.md)**: One setting with a name that is on or off, and that acts at once.
  
  Not when:
  
  - The two values have names of their own: **[Choice](parts/choice.md)**
  - It changes at the next bar of the music and not now: **[Queued switch](parts/queued-switch.md)**
  - It is a tool in a row of tools, and a person puts it away after the work: **[Button](parts/button.md)**
  - It is a setting that counts only after a tap on Save, or a form sends it: **[Switch field](parts/switch-field.md)**
  - A person agrees to something in a form, or ticks what is true: **[Checkbox](parts/checkbox.md)**
  - It only opens more settings under it: **[Disclosure](parts/disclosure.md)**
  - It is a thing to do, and then it is over: **[Tick row](parts/tick-row.md)**
  - It is one button in a top bar that turns the page from dark to light: **[Theme](parts/theme.md)**
- **[Switch field](parts/switch-field.md)**: A setting in a form that is on or off, and is saved when the form is sent.
  
  Not when:
  
  - It works at once, with nothing to save: **[Switch](parts/switch.md)**
  - A person agrees to something, or ticks what is true: **[Checkbox](parts/checkbox.md)**
  - A person picks some of a list: **[Checkbox](parts/checkbox.md)**
  - The two values have names of their own: **[Radio](parts/radio.md)**
- **[Tag field](parts/tag-field.md)**: Some of many known answers in one field, each as a tag with a cross in the field itself.
  
  Not when:
  
  - A person picks ten or more, and how many is what counts: **[Multiselect](parts/multiselect.md)**
  - There are up to about seven answers: **[Choice](parts/choice.md)**
  - One answer is right: **[Combobox](parts/combobox.md)**
  - The words stand over a list or at a record, and nobody types there: **[Tag](parts/tag.md)**
  - A person writes words that nobody knows yet: **[Edit list](parts/edit-list.md)**
- **[Text editor](parts/text-editor.md)**: A field for a longer text with headings, lists, bold words and links, with its tools in a bar over it.
  
  Not when:
  
  - A few sentences are enough: **[Field](parts/field.md)**
  - People talk about a thing, one after the other: **[Comments](parts/comments.md)**
  - Somebody has to be named in the text and told: **[At name](parts/at-name.md)**
  - Two people write in one text at the same time, or it has tables and pictures: **Nothing here**
- **[Theme](parts/theme.md)**: A button that turns a page from dark to light and back, and begins at what the system asks for.
  
  Not when:
  
  - A person can also choose "as the system": **[Choice](parts/choice.md)**
  - It stands in a list of settings: **[Switch](parts/switch.md)**
  - There is one mode only: **Nothing here**
- **[Time field](parts/time-field.md)**: A time of the day: typed as in any field, or taken with one press from the times that are free.
  
  Not when:
  
  - Each minute is as likely as the next one: when a train left, when a pain began: **[Field](parts/field.md)**
  - It is how long something takes: **[Number field](parts/number-field.md)**
  - A day must be chosen, and not a time: **[Date](parts/date.md)**
  - There are two or three times to choose from: **[Choice](parts/choice.md)**
  - A first and a last day belong together: **[Date range](parts/date-range.md)**
- **[Two lists](parts/two-lists.md)**: What is there on one side, what a person chose from it on the other, and the way between them.
  
  Not when:
  
  - The order does not count, and a few are chosen: **[Multiselect](parts/multiselect.md)**
  - There are seven things or fewer: **[Checkbox](parts/checkbox.md)**
  - It is about the columns of the table on this page: **[Own columns](parts/own-columns.md)**
  - All of them stay, and the order alone changes: **[Move by hand](parts/move-by-hand.md)**
  - One must compare facts of each before one picks: **[Pick rows](parts/pick-rows.md)**
- **[Upload](parts/upload.md)**: A place for files, to pick or to drop, and a row for each one that says how far it is and what became of it.
  
  Not when:
  
  - It is one small file, sent with a form and seldom: **The native `<input type=file>`**
  - The app makes the file, or brings it from another place: **[Progress](parts/progress.md)**
  - The pictures are there to be looked at: **[Gallery](parts/gallery.md)**
  - A person puts things of the app in an order: **[Edit list](parts/edit-list.md)**
  - The files are there already, and one looks at them or opens them: **[File preview](parts/file-preview.md)**

### Navigation

- **[Breadcrumbs](parts/breadcrumbs.md)**: Where a page stands in an app, and the way back up, in one line over its heading.
  
  Not when:
  
  - The app has one level of pages: **Nothing here**
  - It shows how far a person is in a row of steps: **[Ladder](parts/ladder.md)**
  - It leads to the page before and the page after: **[Pager](parts/pager.md)**
  - It is the way between the main pages: **[Side nav](parts/side-nav.md)**
- **[Commands](parts/commands.md)**: One field that finds each command and each page of an app and runs it, opened by a key from anywhere.
  
  Not when:
  
  - A person looks for a record, and wants to compare what is found: **[Table bar](parts/table-bar.md)**
  - A value goes into a form: **[Combobox](parts/combobox.md)**
  - The commands are all about one thing on the page: **[Menu](parts/menu.md)**
  - A person must find it with no help: the first way to a page: **[Side nav](parts/side-nav.md)**
  - An app has five commands: **[Toolbar](parts/toolbar.md)**
- **[Contents](parts/contents.md)**: A list of links to the places of one page, that marks the place where a person reads.
  
  Not when:
  
  - The links go to other pages: **[Drawer](parts/drawer.md)**
  - One place is shown at a time: **[Tabs](parts/tabs.md)**
  - It is a way back up through the pages: **The native `<nav>`**
- **[Continue](parts/continue.md)**: A link back to the last page that a person read, or a way to begin when there is none.
  
  Not when:
  
  - It goes to the next page of a row: **[Pager](parts/pager.md)**
  - It remembers the place inside one page: **[Reader](parts/reader.md)**
  - The browser's own way back is meant: **Nothing here**
- **[Doors](parts/doors.md)**: A few panels side by side: one is open, and the others stay in view as strips with their names.
  
  Not when:
  
  - All names have room in one line over the panel, and the place of each says nothing: **[Tabs](parts/tabs.md)**
  - A person wants two of them open at once, or none: **[Disclosure](parts/disclosure.md)**
  - One compares what is in two of them: **[Two panes](parts/two-panes.md)**
  - The steps must be done in an order: **[Form steps](parts/form-steps.md)**
  - There are more than about seven: **[List to select](parts/list-to-select.md)**
- **[Drawer](parts/drawer.md)**: The menu of a site with many pages: a panel at the side on a phone, a list that is always there on a wide screen.
  
  Not when:
  
  - A person must answer before they go on: **[Sheet](parts/sheet.md)**
  - Settings of the page open for a moment, on each screen: **[Sheet](parts/sheet.md)**
  - There are seven pages or less: **[Top bar](parts/top-bar.md)**
  - It is the menu of an app, and each main page has a picture that people know: **[Side nav](parts/side-nav.md)**
  - One block of a page opens and closes: **[Disclosure](parts/disclosure.md)**
- **[Foot bar](parts/foot-bar.md)**: The three to five main places of an app, in a bar at the foot of a phone.
  
  Not when:
  
  - There are more than five places: **[Side nav](parts/side-nav.md)**
  - It does something and goes nowhere: **[Floating button](parts/floating-button.md)**
  - It shows another part of the same page: **[Tabs](parts/tabs.md)**
  - It is a window with a mouse: **[Top bar](parts/top-bar.md)**
- **[Link](parts/link.md)**: Words that take a person to another place: a page, a part of a page, another site.
  
  Not when:
  
  - It does something and the address stays: **[Button](parts/button.md)**
  - It opens more in the place where it is: **[Disclosure](parts/disclosure.md)**
  - It goes between views of one thing in one place: **[Tabs](parts/tabs.md)**
  - It goes back to the page that a person left days ago: **[Continue](parts/continue.md)**
- **[Many tabs](parts/many-tabs.md)**: Tabs that are more than the row has room for: the rest is in a menu at its end, and the chosen one is always seen.
  
  Not when:
  
  - There are two to five views with short names, and all fit at 320 px: **[Tabs](parts/tabs.md)**
  - There are more than about twelve, or groups of them: **[Side nav](parts/side-nav.md)**
  - Each view is a page with its own address: **[Top bar](parts/top-bar.md)**
  - The entries do a thing and show no panel: **[Toolbar](parts/toolbar.md)**
  - It sets one of many values: **[Select](parts/select.md)**
- **[Pager](parts/pager.md)**: One on, one back: a person goes through things in their order and sees at which one they are.
  
  Not when:
  
  - There are two to five views, each has a name, and any order is right: **[Tabs](parts/tabs.md)**
  - The pages are pictures of one thing, and any order is right: **[Gallery](parts/gallery.md)**
  - Each page has its own address: **[Link](parts/link.md)**
  - There are more than about thirty, or a person goes to the middle at once: **[Pagination](parts/pagination.md)**
  - It sets a number: how many, how fast: **[Dial: number](parts/dial.md#forms)**
  - After the last one the first one comes again: **Nothing here**
  - The pages are stages of a long way, and a person stands on one of them: **[Ladder](parts/ladder.md)**
  - The pages point to each other, in no order: **[Trail reader](parts/trail-reader.md)**
  - One line of a long text was found, and a person wants what stands round it: **[Line in place](parts/line-in-place.md)**
  - Each step is a part of one long text: **[Reader](parts/reader.md)**
- **[Pagination](parts/pagination.md)**: The pages of a long list: one on, one back, the numbers, a page that is far, and how many rows a page has.
  
  Not when:
  
  - A person wants to go from one end of the list to the other with no stop: **[Huge table](parts/huge-table.md)**
  - The parts of the list have names, as the letters or the months: **[Many tabs](parts/many-tabs.md)**
  - One goes through a few things in their order: days, steps, chapters: **[Pager](parts/pager.md)**
  - All rows fit on two screens: **Nothing here**
  - A person looks for one thing whose name they know: **[Search](parts/search.md)**
  - Each page must work with no script, and have its own address: **The native `<a>`**
  - It shows how far a person is in a row of steps: **[Ladder](parts/ladder.md)**
- **[Product menu](parts/product-menu.md)**: A button in the head of an app that leads to the other products of the same firm.
  
  Not when:
  
  - The links lead to the pages of this app: **[Top bar](parts/top-bar.md)**
  - There are many pages in groups: **[Side nav](parts/side-nav.md)**
  - The entries do something, and lead nowhere: **[Menu](parts/menu.md)**
  - There is one other product: **The native `<a>`**
- **[Side nav](parts/side-nav.md)**: The main menu of an app at its side: in full, as a rail of pictures, or over the page on a phone.
  
  Not when:
  
  - There are seven main pages or less, and no groups: **[Top bar](parts/top-bar.md)**
  - It is a site or a course to read, with hundreds of pages: **[Drawer](parts/drawer.md)**
  - The entries do something and lead nowhere: **[Menu](parts/menu.md)**
  - The links lead to the headings of one page: **[Contents](parts/contents.md)**
  - It holds the folders and papers of a person, in more than two levels: **[Tree](parts/tree.md)**
- **[Skip link](parts/skip-link.md)**: The first link of a page: by keyboard it leads past the navigation to the content.
  
  Not when:
  
  - The page has a `top-bar`: **[Top bar](parts/top-bar.md)**
  - A list of the headings of a long text: **[Contents](parts/contents.md)**
  - The content is the first thing in the page: **Nothing here**
  - A way back to the start of a long page: **The native `<a>`**
- **[Tabs](parts/tabs.md)**: Two or more views of the same thing, one at a time, in one place of the page.
  
  Not when:
  
  - All panels can be closed, and a person sees the things first and then opens one: **[Tiles](parts/tiles.md)**
  - Each view is a page with its own address: **[Link](parts/link.md)**
  - It sets a value and shows no panel: **[Choice](parts/choice.md)**
  - The views are steps that come in an order: **[Pager](parts/pager.md)**
  - One block opens and closes: **[Disclosure](parts/disclosure.md)**
  - The names do not fit in one row at 320 px: **[Many tabs](parts/many-tabs.md)**
  - The names are headings of one long page: **[Contents](parts/contents.md)**
  - The row of them says something, as rooms or floors, and one should see what stands before and after the open one: **[Doors](parts/doors.md)**
- **[Top bar](parts/top-bar.md)**: The head of an app: its name, its main pages, a search and some tools, in one row that stays.
  
  Not when:
  
  - There are more than about seven pages, or groups of them: **[Side nav](parts/side-nav.md)**
  - The entries change what one sees of one thing: **[Tabs](parts/tabs.md)**
  - The row has tools for the thing that is open: **[Toolbar](parts/toolbar.md)**
  - The links lead to the headings of one page: **[Contents](parts/contents.md)**
  - It is a page to read, with a name and two links: **The native `<nav>`**
- **[Trail reader](parts/trail-reader.md)**: One place to read a page, go on by its links and come back, beside a list or a map that stays.
  
  Not when:
  
  - The pages come in an order: **[Pager](parts/pager.md)**
  - A person must be done with it before the page goes on: **[Sheet](parts/sheet.md)**
  - Each page has an address of its own, that one can send: **The native `<a>`**
  - A person looks at the links more than at the pages: **[Sphere](parts/sphere.md)**

### Layout and overlays

- **[Card](parts/card.md)**: One thing on a ground of its own: a title, some words, one small fact. It is looked at by itself.
  
  Not when:
  
  - It is a file, with a name and a size and no words of its own: **[File preview](parts/file-preview.md)**
  - There are many, and a person looks for one by its name or its number: **[Row](parts/row.md)**
  - One of them stays chosen: **[Choice](parts/choice.md)**
  - More of it opens in the same place: **[Disclosure](parts/disclosure.md)**
  - A few of them stand in a row, and the whole of one opens under the row: **[Tiles](parts/tiles.md)**
  - The numbers of some things are compared: **[Table](parts/table.md)**
  - It only holds a part of the page together, such as a form: **Nothing here**
  - It says what a person chose in a list, on a map or on a ball, and changes with the choice: **[Picked card](parts/picked-card.md)**
- **[Dialog](parts/dialog.md)**: A box in the middle that stops the page until a person answers or closes it.
  
  Not when:
  
  - The page must stay in use: a person looks from the list to the details and back: **[Side panel](parts/side-panel.md)**
  - It is an app for a phone first: **[Sheet](parts/sheet.md)**
  - It only says that something is done: **[Toast](parts/toast.md)**
  - The thing that goes away can come back: **[Toast](parts/toast.md)**
  - It has some groups of fields, or more than about seven: **[Form](parts/form.md)**
  - A few settings hang on one button: **[Popover](parts/popover.md)**
  - There would be a third box over the second one: **The native `<a>`**
- **[Disclosure](parts/disclosure.md)**: A heading that opens more under it, in the place where it is, while the rest of the page stays in use.
  
  Not when:
  
  - The page must wait until a person is done with it: **[Sheet](parts/sheet.md)**
  - One of some panels always shows: **[Tabs](parts/tabs.md)**
  - Each person needs what is in it: a price, an error, the next step: **Nothing here**
  - It turns a thing on: **[Switch](parts/switch.md)**
  - A tap goes to a page with the details: **[Link](parts/link.md)**
  - It opens a menu of commands that closes after a tap: **[Menu](parts/menu.md)**
  - What opens has steps, a length and a level, and there are many of them: **[Task cards](parts/task-cards.md)**
  - A list is long, and the first lines are always in sight: **[Grouped list](parts/grouped-list.md)**
  - Some things stand side by side, and what opens needs the whole width under all of them: **[Tiles](parts/tiles.md)**
  - All controls go away so that a person sees what is under them: **[Hidden controls](parts/hidden-controls.md)**
  - It is what a machine did for an answer, and it says what it does now: **[Work steps](parts/work-steps.md)**
  - A person tries to answer before they look: **[Questions](parts/questions.md)**
  - A small box opens over the page and closes with a click beside it: **[Popover](parts/popover.md)**
- **[Fit](parts/fit.md)**: A name of one line that gets smaller until it is in its box, and is cut only at the smallest size that can be read.
  
  Not when:
  
  - It is a sentence: **Nothing here**
  - The box has a known width and the words are the app's own: **Nothing here**
  - The names of a group must have one size: **Nothing here**
- **[Help button](parts/help-button.md)**: A small sign beside a name that opens a few words about it on a click, and keeps them there.
  
  Not when:
  
  - Each person needs the words to fill in the field: a format, a limit: **[Field](parts/field.md)**
  - They are the name of a button with a picture, or one line about a control: **[Tooltip](parts/tooltip.md)**
  - There are settings or a job in the box: **[Popover](parts/popover.md)**
  - It is more than three sentences: **[Disclosure](parts/disclosure.md)**
- **[Hidden controls](parts/hidden-controls.md)**: A surface whose controls go away so that a person sees what is under them, and come back at a touch.
  
  Not when:
  
  - One block opens and closes at its own button: **[Disclosure](parts/disclosure.md)**
  - The controls lie over the page for one task and then leave: **[Sheet](parts/sheet.md)**
  - A note shows and goes after a time: **[Toast](parts/toast.md)**
  - The page has a form or a thing that must be found at once: **Nothing here**
- **[Page head](parts/page-head.md)**: The top of one page: its name, how the thing on it stands, and what one can do with it.
  
  Not when:
  
  - It is for the whole app: its name, its pages, the search: **[Top bar](parts/top-bar.md)**
  - It is the head of a box over the page or beside it: **[Dialog](parts/dialog.md)**
  - There are many tools that a person uses again and again: **[Toolbar](parts/toolbar.md)**
  - There is a name and nothing else: **Nothing here**
- **[Picked card](parts/picked-card.md)**: What one of many things is, in a card beside them: its kind, name and line, what is near it, and what one can do.
  
  Not when:
  
  - The thing has more than a line: a text, a picture, a form: **[Sheet](parts/sheet.md)**
  - Nobody chose it: it is one of many cards in a grid: **[Card](parts/card.md)**
  - It says that something happened: **[Toast](parts/toast.md)**
- **[Popover](parts/popover.md)**: A small box that hangs on its button, with more about it or some settings, while the page stays in use.
  
  Not when:
  
  - A person must answer before the page goes on: **[Sheet](parts/sheet.md)**
  - It is a list of actions alone: **[Menu](parts/menu.md)**
  - It is a few words about a control, with nothing to press: **[Tooltip](parts/tooltip.md)**
  - What opens belongs to the text and pushes it down: **[Disclosure](parts/disclosure.md)**
  - A word says that something is done: **[Toast](parts/toast.md)**
- **[Sheet](parts/sheet.md)**: One task or one question over the page, which waits under it until a person is done.
  
  Not when:
  
  - It only says that something is done: **[Toast](parts/toast.md)**
  - A person needs to see or use the page meanwhile: **[Disclosure](parts/disclosure.md)**
  - It has some groups, and a person goes back and forth between them and the page: **[Tabs](parts/tabs.md)**
  - It is long, or somebody sends its address to another person: **[Link](parts/link.md)**
  - A small thing goes away, and it can come back: **[Toast](parts/toast.md)**
  - The controls lie over a picture, and go away while nobody touches them: **[Hidden controls](parts/hidden-controls.md)**
  - A person reads page after page, and the list behind it must stay in use: **[Trail reader](parts/trail-reader.md)**
  - It is the way through a site with many pages: **[Drawer](parts/drawer.md)**
  - A small box beside its button is enough, and the page stays in use: **[Popover](parts/popover.md)**
  - It is an app for a wide window, and the box asks or takes a few fields: **[Dialog](parts/dialog.md)**
  - A person looks at one row of a list after the other: **[Side panel](parts/side-panel.md)**
  - It is a short list of what one can do with one thing, on a screen with a mouse: **[Menu](parts/menu.md)**
- **[Side panel](parts/side-panel.md)**: More about one thing at the side, while the page beside it stays in use.
  
  Not when:
  
  - A person must answer before anything goes on: **[Dialog](parts/dialog.md)**
  - The page is needed only when the box is closed again, on each screen: **[Sheet](parts/sheet.md)**
  - A line or two are enough: **[Disclosure](parts/disclosure.md)**
  - What is in it has links from page to page: **[Trail reader](parts/trail-reader.md)**
  - It is the way through the app: **[Side nav](parts/side-nav.md)**
  - It is settings that one filters a list with: **[Facets](parts/facets.md)**
  - The details are as long as a page, or somebody sends their address: **[Link](parts/link.md)**
- **[Small question](parts/small-question.md)**: A small box beside the button that was pressed: it asks one time if a person means it.
  
  Not when:
  
  - The thing can come back: **[Toast](parts/toast.md)**
  - Much is lost, or a person must read what goes away: **[Dialog](parts/dialog.md)**
  - There is one such button on the page, at its end: **[Danger](parts/danger.md)**
  - There is something to type or to choose: **[Popover](parts/popover.md)**
  - Many ticked things go at once: **[Dialog](parts/dialog.md)**
- **[Tiles](parts/tiles.md)**: A few things side by side; one tap opens the whole of one in the same page, under all of them.
  
  Not when:
  
  - The panel comes right under its own button: **[Disclosure](parts/disclosure.md)**
  - One panel must always show: **[Tabs](parts/tabs.md)**
  - It sets a value: **[Choice](parts/choice.md)**
  - A person must finish something before the page goes on: **[Sheet](parts/sheet.md)**
  - A tap leads to a page of its own, or starts something: **[Card](parts/card.md)**
  - There are many things, or people send a link to one of them: **The native `<a>`**
- **[Tooltip](parts/tooltip.md)**: A few words about a control, while the mouse or the focus of the keyboard is on it.
  
  Not when:
  
  - There is a link or a button in it: **[Popover](parts/popover.md)**
  - Each person needs it: a format, a price, a reason: **Nothing here**
  - It says what is wrong with a value: **[Field](parts/field.md)**
  - It tells that something was done: **[Toast](parts/toast.md)**
- **[Tour](parts/tour.md)**: Small boxes that show a new person round: each stands beside one thing of the page and says what it is for.
  
  Not when:
  
  - The words help with one field, each time: **[Help button](parts/help-button.md)**
  - A button with a picture needs its name: **[Tooltip](parts/tooltip.md)**
  - Nothing is there yet, and a person must begin: **[Nothing here](parts/nothing-here.md)**
  - A person fills in one step after another: **[Form steps](parts/form-steps.md)**
  - It is news, or something to buy: **[Message to close](parts/message-to-close.md)**
- **[Two panes](parts/two-panes.md)**: Two parts of a page side by side, and a bar between them that a person moves to give one of them more room.
  
  Not when:
  
  - The second pane comes for one thing and goes again: **[Side panel](parts/side-panel.md)**
  - One looks at one pane at a time: **[Tabs](parts/tabs.md)**
  - The first pane is the menu of the app: **[Side nav](parts/side-nav.md)**
  - One size is right for each person: **Nothing here**
- **[Wide](parts/wide.md)**: A frame for a drawing that is wider than the screen: it scrolls sideways and says that there is more.
  
  Not when:
  
  - It is a table: **[Table](parts/table.md)**
  - The picture can be made smaller and is still read: **Nothing here**
  - It holds many equal things that one turns through: **[Pager](parts/pager.md)**
  - The text itself is wider than the screen: **Nothing here**

### Lists and data

- **[Act on many](parts/act-on-many.md)**: One line that says how many are ticked, and has what can be done with all of them at once.
  
  Not when:
  
  - The actions are for one row: **[Menu](parts/menu.md)**
  - The tools are for the whole page and always there: **[Toolbar](parts/toolbar.md)**
  - The ticks are in a table: **[Pick rows](parts/pick-rows.md)**
- **[Cells to edit](parts/cells-to-edit.md)**: A table in which one types as in a sheet: go to a cell, write, and go on to the next one.
  
  Not when:
  
  - One value on a page changes now and then: **[Edit in place](parts/edit-in-place.md)**
  - A change asks for more than one value of a record: **[Side panel](parts/side-panel.md)**
  - Nobody changes anything in it: **[Work table](parts/work-table.md)**
  - People count with it, or paste whole columns: **Nothing here**
- **[Chart](parts/chart.md)**: Numbers of a table as lines, bars or points: a person sees their shape, and reads each one.
  
  Not when:
  
  - One number says it, and how it stands now is the point: **[Large number](parts/large-number.md)**
  - A person looks for one number, or compares two of them exactly: **[Table](parts/table.md)**
  - Parts of a whole that change by a little, as shares of 24 and 26 in a hundred: **[Table](parts/table.md)**
  - The lines follow what happens now, many times a second: **[Bloom](parts/bloom.md)**
  - Two things have different units, as orders and degrees: **Nothing here**
- **[Comments](parts/comments.md)**: What people said about one thing, with the answers under it, and a field to say something.
  
  Not when:
  
  - It is what happened, and nobody answers: **[History](parts/history.md)**
  - One person writes one note about a record, and changes it later: **[Edit in place](parts/edit-in-place.md)**
  - The app itself says something: **[Message to close](parts/message-to-close.md)**
- **[Cut words](parts/cut-words.md)**: A text that is cut after some lines, with a button that shows all of it.
  
  Not when:
  
  - It is a title, a label or an error: **Nothing here**
  - Many cells of a table are long: **[Work table](parts/work-table.md)**
  - It is a name on a button or a tile: **[Fit](parts/fit.md)**
  - What is away is a piece of its own, with a title: **[Disclosure](parts/disclosure.md)**
- **[Edit list](parts/edit-list.md)**: A short list that a person keeps: each row is renamed in its place, moved, removed, and a new one is added at the end.
  
  Not when:
  
  - A person does the rows and does not change them: **[Tick row](parts/tick-row.md)**
  - The list is long and only the newest rows matter: **[Grouped list](parts/grouped-list.md)**
  - Each row has more than one value: **The native `<table>`**
  - The rows are there to be read: **[Row](parts/row.md)**
  - Only the order changes, and by more than a place or two: **[Move by hand](parts/move-by-hand.md)**
- **[File preview](parts/file-preview.md)**: One file as a tile: its picture or its first page, its name and its size, and a plain word when there is no picture.
  
  Not when:
  
  - The thing is no file: an offer, a course, a place: **[Card](parts/card.md)**
  - The pictures belong together and one looks through them: **[Gallery](parts/gallery.md)**
  - One picture is to be seen large: **[Large picture](parts/large-picture.md)**
  - Many files, and one looks for a name or a date: **[Work table](parts/work-table.md)**
  - Files are on their way to a server: **[Upload](parts/upload.md)**
- **[Filter rules](parts/filter-rules.md)**: A filter that a person builds from rules with "and" and "or", and reads as one sentence.
  
  Not when:
  
  - A few filters are enough, and all of them are true together: **[Table bar](parts/table-bar.md)**
  - A person looks for one record by its name: **[Search](parts/search.md)**
  - There is one thing to filter by: **[Select](parts/select.md)**
- **[Grouped list](parts/grouped-list.md)**: Rows under their headings, the first few of each group in view, and one button for each group that brings the older ones.
  
  Not when:
  
  - Each group must open and close: **[Disclosure](parts/disclosure.md)**
  - A person looks for one row by its words: **The native `<input>`**
  - All rows have the same weight: **[Row](parts/row.md)**
  - The rows come from a server, page after page: **[Pager](parts/pager.md)**
- **[History](parts/history.md)**: What happened to one thing, in the order of time: who did what, and when.
  
  Not when:
  
  - The things go over many years, and the empty years matter: **[Thread](parts/thread.md)**
  - The steps are known before, and a person sees how far they are: **[Ladder](parts/ladder.md)**
  - A person sorts the events, or looks for one kind of them: **[Work table](parts/work-table.md)**
  - Only the state of today matters: **[State](parts/state.md)**
- **[Huge table](parts/huge-table.md)**: A table for thousands of rows, with no pages and no wait: only the rows that one sees are drawn.
  
  Not when:
  
  - There are up to 500 rows: **[Work table](parts/work-table.md)**
  - A person comes back to the same place, or sends somebody the address of it: **[Pagination](parts/pagination.md)**
  - A person looks for one record and knows its name: **[Find all](parts/find-all.md)**
  - Nobody knows how many rows there are: **[Pagination](parts/pagination.md)**
- **[Large number](parts/large-number.md)**: One number that matters, large, with its name and how it changed.
  
  Not when:
  
  - There are many numbers, and a person compares them: **[Table](parts/table.md)**
  - The number is one of the facts of a record: **[Record facts](parts/record-facts.md)**
  - It says how much of a job is done: **[Progress](parts/progress.md)**
  - How it went over a year is the point: **[Chart](parts/chart.md)**
- **[Line in place](parts/line-in-place.md)**: One found line of a long record with its lines round it, and a button that brings more while it stays in view.
  
  Not when:
  
  - The whole text is short: **Nothing here**
  - A person goes on page by page: **[Pager](parts/pager.md)**
  - The line is one thing of a list, and opens to show more of itself: **[Disclosure](parts/disclosure.md)**
- **[List to select](parts/list-to-select.md)**: A list in which one row is chosen, and the page shows what that row is about.
  
  Not when:
  
  - There are two to seven short values, side by side: **[Choice](parts/choice.md)**
  - Each row leads to a page with an address: **[Row](parts/row.md)**
  - It is an answer in a form: **[Radio](parts/radio.md)**
  - The things lie in folders: **[Tree](parts/tree.md)**
  - A person compares some facts of each: **[Work table](parts/work-table.md)**
  - A person picks some of them, to do one thing with all: **[Pick rows](parts/pick-rows.md)**
  - Each row has buttons of its own: **[Work table](parts/work-table.md)**
- **[Move by hand](parts/move-by-hand.md)**: A list whose order a person makes: each row is dragged by its handle, or moved by a press or by key.
  
  Not when:
  
  - The rows have days, and what counts is when each one is done: **[Plan](parts/plan.md)**
  - A person renames the rows too, takes some away and adds new ones: **[Edit list](parts/edit-list.md)**
  - The order follows from the rows: by name, by day, by price: **[Work table](parts/work-table.md)**
  - It is the order of the columns of a table: **[Own columns](parts/own-columns.md)**
  - One of the rows is picked, and the page shows it: **[List to select](parts/list-to-select.md)**
  - Files come from outside the page: **[Upload](parts/upload.md)**
  - The rows are pages, and one knows them by how they look: **[Page strip](parts/page-strip.md)**
- **[Open rows](parts/open-rows.md)**: Rows of a table that show more below them: an arrow before the name opens the row, and one stays in the table.
  
  Not when:
  
  - A person looks at one record at a time, and works in it: **[Side panel](parts/side-panel.md)**
  - What opens has its own rows with the same columns: **[Table in levels](parts/table-in-levels.md)**
  - There are no columns: **[Disclosure](parts/disclosure.md)**
  - Each person needs what is below the row: **[Work table](parts/work-table.md)**
  - The words of one column are only long: **[Work table](parts/work-table.md)**
- **[Own columns](parts/own-columns.md)**: The columns of a table as one person wants them: wider or narrower, in another order, and some of them away.
  
  Not when:
  
  - All people do the same work in it: **[Work table](parts/work-table.md)**
  - A person wants to see fewer rows: **[Table bar](parts/table-bar.md)**
  - Only the words of one column are cut: **[Work table](parts/work-table.md)**
  - There are three or four columns: **[Table](parts/table.md)**
- **[Page strip](parts/page-strip.md)**: The pages of a document, small and beside each other, to put in order, to turn and to delete.
  
  Not when:
  
  - The rows are words, and each goes up or down: **[Move by hand](parts/move-by-hand.md)**
  - Records are ticked, and compared by their values: **[Pick rows](parts/pick-rows.md)**
  - One page is to be read: **[Stage](parts/stage.md)**
  - Pictures that one only looks at: **[Gallery](parts/gallery.md)**
  - The files are still to come: **[Upload](parts/upload.md)**
- **[Person](parts/person.md)**: A person or a firm as a small picture, or as the letters of the name when there is no picture.
  
  Not when:
  
  - The name alone is enough, as in a table with one name in each row: **Nothing here**
  - The picture is what one came for: **[Gallery](parts/gallery.md)**
  - It says how a thing stands: **[State](parts/state.md)**
  - One can take it away or filter by it: **[Tag](parts/tag.md)**
- **[Pick rows](parts/pick-rows.md)**: Rows that a person ticks, one, some or all of them, to do one thing with all of the ticked ones.
  
  Not when:
  
  - Each action is for one row: **[Work table](parts/work-table.md)**
  - A person picks some of a list of words, for a form: **[Multiselect](parts/multiselect.md)**
  - There are five things to say yes or no to: **[Checkbox](parts/checkbox.md)**
  - A tap on a row does its work at once: **[Tick row](parts/tick-row.md)**
- **[Plan](parts/plan.md)**: Pieces of work as bars on a line of time: a person sees what comes when, and moves a bar to other days.
  
  Not when:
  
  - Only the order counts, and no day is known: **[Move by hand](parts/move-by-hand.md)**
  - One date is picked, or a first and a last one: **[Date range](parts/date-range.md)**
  - Numbers went up and down over the time: **[Chart](parts/chart.md)**
  - It is work of hours in one day: **Nothing here**
  - There are hundreds of pieces of work, to sort and to search: **[Work table](parts/work-table.md)**
- **[Record facts](parts/record-facts.md)**: All that is known of one thing, as names with their values: one customer, one order.
  
  Not when:
  
  - There are many things with one fact each: **[Row](parts/row.md)**
  - A person compares two records or more: **[Table](parts/table.md)**
  - A person changes the facts: **[Form](parts/form.md)**
  - The names are words that need an explanation: **[Glossary](parts/glossary.md)**
- **[Role rows](parts/role-rows.md)**: Who does what in a thing that people do together, and how hard each one works, on one scale for all.
  
  Not when:
  
  - A person sets how hard it is: **[Slider](parts/slider.md)**
  - The number changes while one looks: **The native `<meter>`**
  - The thing has steps in time and not people: **[Task cards](parts/task-cards.md)**
  - Each row has one value and no scale: **[Row](parts/row.md)**
- **[Row](parts/row.md)**: One line of a list: a name, and one small fact at the other side. The eye goes down the names to find one.
  
  Not when:
  
  - One of the lines is chosen, and the page beside it is about that one: **[List to select](parts/list-to-select.md)**
  - There are a few things, and each needs a sentence: **[Card](parts/card.md)**
  - There are two facts or more for each, and a person compares them: **[Table](parts/table.md)**
  - A line opens and shows more under it: **[Disclosure](parts/disclosure.md)**
  - A person drags the lines into another order: **[Edit list](parts/edit-list.md)**
  - One of the lines is chosen, as a setting: **[Choice](parts/choice.md)**
  - A tap on the line says that it is done: **[Tick row](parts/tick-row.md)**
  - The list is long, and only the newest lines of each group matter: **[Grouped list](parts/grouped-list.md)**
  - A person changes the names, the order or the number of the lines: **[Edit list](parts/edit-list.md)**
- **[Sphere](parts/sphere.md)**: A ball of linked things in a few groups, that a person turns by hand to walk from one thing to the next.
  
  Not when:
  
  - A person looks for one thing by its name: **[Field](parts/field.md)**
  - Dates are the point: **[Thread](parts/thread.md)**
  - There are less than 30 things: **[Row](parts/row.md)**
  - Amounts must be compared: **Nothing here**
- **[Sphere swap](parts/sphere-swap.md)**: Two balls of linked things in one place: one is large, the other waits small in a corner, and a tap changes them.
  
  Not when:
  
  - There are three worlds or more: **[Tabs](parts/tabs.md)**
  - The two are to be compared point for point: **Nothing here**
  - One of the two has no links and no groups: **[Tabs](parts/tabs.md)**
- **[Table](parts/table.md)**: Facts about some things in columns, so that a person can compare them.
  
  Not when:
  
  - There is one fact for each thing: **[Row](parts/row.md)**
  - Each thing needs a sentence or a picture: **[Card](parts/card.md)**
  - A person changes the values in it: **[Cells to edit](parts/cells-to-edit.md)**
  - How the numbers went over a time is the point: **[Chart](parts/chart.md)**
  - It is only there to put things beside each other: **Nothing here**
  - It is a drawing and has no rows and columns: **[Wide](parts/wide.md)**
- **[Table bar](parts/table-bar.md)**: What stands over a table: the search, the tools, how many rows there are, and which filters are on.
  
  Not when:
  
  - There is a search and nothing else: **[Search](parts/search.md)**
  - The tools are for a drawing or a text: **[Toolbar](parts/toolbar.md)**
  - A person picks the filters: **[Facets](parts/facets.md)**
  - The tools are for the whole app: **[Top bar](parts/top-bar.md)**
  - The filter needs an "or", or a person saves it: **[Filter rules](parts/filter-rules.md)**
- **[Table in levels](parts/table-in-levels.md)**: Rows that hold other rows, with the same columns for all: a person opens one and still compares across.
  
  Not when:
  
  - There are no columns, only names in names: **[Tree](parts/tree.md)**
  - What opens is a text or a list, and has not the same columns: **[Open rows](parts/open-rows.md)**
  - No row is in another one: **[Work table](parts/work-table.md)**
  - A person compares rows of two branches with each other: **[Work table](parts/work-table.md)**
- **[Tag](parts/tag.md)**: A short word about a thing, or a set of them; some can be taken away.
  
  Not when:
  
  - A person turns filters on and off in one row: **[Choice](parts/choice.md)**
  - A tap on it opens a page: **[Link](parts/link.md)**
  - It does something else than go: **[Button](parts/button.md)**
  - A whole sentence says that something worked or failed: **[Alert](parts/alert.md)**
  - The word says how the thing stands: "Late", "Paid": **[State](parts/state.md)**
  - A person writes names, changes them and moves them: **[Edit list](parts/edit-list.md)**
  - One picks many things in a field and sees them in it: **[Tag field](parts/tag-field.md)**
- **[Task cards](parts/task-cards.md)**: A list of things to do: closed, a card says what it is and how long it takes; open, it says how to do it.
  
  Not when:
  
  - It is one text that folds, with no steps, no length and no level: **[Disclosure](parts/disclosure.md)**
  - The things come one after the other, and one stands at one of them: **[Ladder](parts/ladder.md)**
  - A tap goes to a page of its own: **[Card](parts/card.md)**
  - A person ticks what is done: **Nothing here**
- **[Thread](parts/thread.md)**: A line of years down the page: it shows which were full and which were empty, and each year opens in its place.
  
  Not when:
  
  - All is in one month or one day, and the hour matters: **[History](parts/history.md)**
  - What is linked to what is the point: **[Sphere](parts/sphere.md)**
  - A person looks for one thing by its name: **[Field](parts/field.md)**
  - How long a thing went on is the point: **Nothing here**
- **[Tick row](parts/tick-row.md)**: One thing to do: a tap crosses it out at once, and it goes back by itself when the app cannot write it.
  
  Not when:
  
  - It turns something on that works from then on: **[Switch](parts/switch.md)**
  - It picks some things for a next step: **[Choice](parts/choice.md)**
  - The write needs a yes first: **[Sheet](parts/sheet.md)**
  - A person changes the words or the order of the rows: **[Edit list](parts/edit-list.md)**
- **[Tree](parts/tree.md)**: A list with levels: a person opens branches to see what is inside, and chooses one thing.
  
  Not when:
  
  - There are no levels: **[List to select](parts/list-to-select.md)**
  - The entries are the pages of an app: **[Side nav](parts/side-nav.md)**
  - There is one level of groups: **[Grouped list](parts/grouped-list.md)**
  - What opens is a text, a form or a picture: **[Disclosure](parts/disclosure.md)**
  - A person looks for one of hundreds and knows its name: **[Combobox](parts/combobox.md)**
  - Each thing has some columns, as a date and a sum: **Nothing here**
  - Each thing has numbers or facts in columns: **[Table in levels](parts/table-in-levels.md)**
- **[Work table](parts/work-table.md)**: Many records in rows and columns to work with: they load, they sort, and each row has its actions.
  
  Not when:
  
  - A person does the same thing with many rows at once: **[Pick rows](parts/pick-rows.md)**
  - It is a small table that is only read, and it is there from the start: **[Table](parts/table.md)**
  - There is one fact for each thing: **[Row](parts/row.md)**
  - There are more than 500 rows: **[Pagination](parts/pagination.md)**
  - A person goes through thousands of rows by eye, with no pages: **[Huge table](parts/huge-table.md)**
  - A person writes in the cells: **[Cells to edit](parts/cells-to-edit.md)**

### Feedback and status

- **[Alert](parts/alert.md)**: A short message that stays in the page: good to know, done, be careful, or it failed.
  
  Not when:
  
  - It can go away by itself after some seconds: **[Toast](parts/toast.md)**
  - One value is wrong: **[Field](parts/field.md)**
  - The person must answer before anything goes on: **[Sheet](parts/sheet.md)**
  - A person may close it, or can try again right there: **[Message to close](parts/message-to-close.md)**
  - It is true for the whole app: **[App message](parts/app-message.md)**
  - It is a thing in a list with a title and some words: **[Card](parts/card.md)**
- **[App message](parts/app-message.md)**: One strip over the whole app for a thing that touches everybody in it, such as "No network".
  
  Not when:
  
  - It is about one record or one part of the page: **[Message to close](parts/message-to-close.md)**
  - A person did something, and it worked: **[Toast](parts/toast.md)**
  - It is an offer, a tip or a new feature: **Nothing here**
  - The person cannot go on at all until they decide: **[Dialog](parts/dialog.md)**
- **[Breath ring](parts/breath-ring.md)**: A ring that grows and shrinks with a breath, with the word of the phase in its middle.
  
  Not when:
  
  - It shows how much of a task is done: **Nothing here**
  - It shows a level of sound: **[Meter](parts/meter.md)**
  - A person sets a value by turning: **[Dial](parts/dial.md)**
  - The drawing of the breath is a picture on a canvas: **[Scenes](parts/scenes.md)**
- **[Count](parts/count.md)**: A small number on a button, a link or a tab: how many are new there, or a point when the number does not matter.
  
  Not when:
  
  - The number is what one came for: **[Large number](parts/large-number.md)**
  - It says how a thing stands: late, paid: **[State](parts/state.md)**
  - It says how many rows are ticked: **[Act on many](parts/act-on-many.md)**
  - The page must tell a person something now: **[Toast](parts/toast.md)**
  - It says how far something is: 3 of 12: **[Progress](parts/progress.md)**
- **[Error page](parts/error-page.md)**: What stands in the place of a page that cannot be shown: what happened, and the way on.
  
  Not when:
  
  - One thing in the page did not work, and the rest is there: **[Message to close](parts/message-to-close.md)**
  - There is no network: **[App message](parts/app-message.md)**
  - The page is there, and nothing is in it yet: **[Nothing here](parts/nothing-here.md)**
  - A field is filled in wrong: **[Form](parts/form.md)**
  - Something went well: **[Toast](parts/toast.md)**
- **[Grey forms](parts/grey-forms.md)**: The shape of what comes, in grey and in its own place, until the data is there. Then nothing on the page jumps.
  
  Not when:
  
  - Nobody knows what comes or how much: **[Waiting](parts/waiting.md)**
  - The rows are there, and only new ones come in their place: **[Waiting](parts/waiting.md)**
  - It is a table for work: **[Work table](parts/work-table.md)**
  - It is known how much is done: **[Progress](parts/progress.md)**
  - A button does something: **[Button](parts/button.md)**
- **[Ladder](parts/ladder.md)**: Stages in a fixed order: one sees all of them, where one stands, and what the next one asks.
  
  Not when:
  
  - A person goes through pages one by one, now: **[Pager](parts/pager.md)**
  - The things have dates and no order that one climbs: **[Thread](parts/thread.md)**
  - Any order is right: **[Task cards](parts/task-cards.md)**
  - It is a form with some sections, done in five minutes: **[Form steps](parts/form-steps.md)**
- **[Message to close](parts/message-to-close.md)**: A message in the page, near the thing it is about, that a person reads, acts on and closes.
  
  Not when:
  
  - It is true for the whole app, such as "No network": **[App message](parts/app-message.md)**
  - Something is done, and there is nothing to read twice: **[Toast](parts/toast.md)**
  - Nobody may close it, for it is still so: **[Alert](parts/alert.md)**
  - One value in a field is wrong: **[Field](parts/field.md)**
  - The person must decide before anything goes on: **[Dialog](parts/dialog.md)**
- **[Meter](parts/meter.md)**: How loud it is now, and how loud it was a moment ago: a column that only the app moves.
  
  Not when:
  
  - A person sets it and sees it sound: **[Dial: fader](parts/dial.md#forms)**
  - A person sets the value: **[Slider](parts/slider.md)**
  - It shows how far the work is: **[Progress](parts/progress.md)**
  - It is a fact that seldom changes: how full a disk is: **[Used space](parts/used-space.md)**
  - A person reads the exact number: **Nothing here**
  - It is some notes on one scale: **[Strip](parts/strip.md)**
  - A person follows a pace: in, hold, out: **[Breath ring](parts/breath-ring.md)**
- **[Nothing here](parts/nothing-here.md)**: Words in the place where a thing would be: what is not here, why, and the one step that a person can do now.
  
  Not when:
  
  - It is not known yet if there is something: **[Waiting](parts/waiting.md)**
  - It could not be loaded: **[Alert](parts/alert.md)**
  - The whole page does not open: not found, or no right to see it: **[Error page](parts/error-page.md)**
  - One field finds no answer: **[Combobox](parts/combobox.md)**
- **[Old notes](parts/old-notes.md)**: What the app has told, to read again: a box at a button, the newest on top, with those that are new marked.
  
  Not when:
  
  - It is about one record: who changed it, and when: **[History](parts/history.md)**
  - It was done just now, and can be taken back: **[Several notes](parts/several-notes.md)**
  - A person must do something before the work goes on: **[Alert](parts/alert.md)**
  - People write to each other: **Nothing here**
- **[Progress](parts/progress.md)**: How far a longer job is, and what became of it.
  
  Not when:
  
  - A list or a page loads, and nobody ever knows how much of it is there: **[Waiting](parts/waiting.md)**
  - A button does its work in a moment: **[Button](parts/button.md)**
  - It shows how loud a thing is: **[Meter](parts/meter.md)**
  - It shows how full a place is: **[Used space](parts/used-space.md)**
  - A person sees where they stand on a way of stages: **[Ladder](parts/ladder.md)**
  - An answer is made in steps that have words: **[Work steps](parts/work-steps.md)**
- **[Several notes](parts/several-notes.md)**: Short notes over the page that something is done, one over the other, each with its own way back.
  
  Not when:
  
  - There is never more than one at a time: **[Toast](parts/toast.md)**
  - A person picks many things and does one thing to all of them: **[Act on many](parts/act-on-many.md)**
  - It went wrong and the person must do something: **[Alert](parts/alert.md)**
  - Nothing goes on before the person answers: **[Dialog](parts/dialog.md)**
  - One wants to read next week what was done: **[History](parts/history.md)**
  - A person makes something in many steps, and goes back over some of them in their order: **[Undo](parts/undo.md)**
  - A person looked away, and wants to read it again: **[Old notes](parts/old-notes.md)**
- **[State](parts/state.md)**: How a thing stands, in one or two words with a sign: open, late, done.
  
  Not when:
  
  - The word sorts the thing, or a person can take it away: **[Tag](parts/tag.md)**
  - A person must read what happened and what to do: **[Alert](parts/alert.md)**
  - It is known how far the work is: **[Progress](parts/progress.md)**
  - A person waits for it now: **[Waiting](parts/waiting.md)**
  - A person turns it on and off: **[Switch](parts/switch.md)**
- **[Toast](parts/toast.md)**: A short note that something is done, over the page for some seconds, with one button that can take it back.
  
  Not when:
  
  - A person must answer before anything goes on: **[Sheet](parts/sheet.md)**
  - A value is not right: **[Field](parts/field.md)**
  - It is always true, such as "no network": **[Alert](parts/alert.md)**
  - One sees the result where the finger is, and nothing is lost: **Nothing here**
  - A second one can come while the first is there, and each has a way back: **[Several notes](parts/several-notes.md)**
  - It shows how far the work is: **[Progress](parts/progress.md)**
- **[Used space](parts/used-space.md)**: How much of a place is full, and how much there is: 8 of 10 GB. It says when it gets tight.
  
  Not when:
  
  - A job goes on to its end, as files that are sent: **[Progress](parts/progress.md)**
  - It shows how loud it is now: **[Meter](parts/meter.md)**
  - There is no limit: **[Large number](parts/large-number.md)**
  - A person sets the amount: **[Slider](parts/slider.md)**
- **[Waiting](parts/waiting.md)**: The app works on something, and nobody knows how long: a sign, a line of words, and a word at the end.
  
  Not when:
  
  - It is known how much there is, or will be soon: **[Progress](parts/progress.md)**
  - The wait belongs to one button, and is short: **[Button](parts/button.md)**
  - An answer is made in steps that have words: **[Work steps](parts/work-steps.md)**
  - A list or a page opens for the first time, and one knows how a row of it looks: **[Grey forms](parts/grey-forms.md)**
  - Something is done, and the person did not wait for it: **[Toast](parts/toast.md)**
- **[Work steps](parts/work-steps.md)**: One line that says what a machine does now for an answer, and after it a fold with the steps that it took.
  
  Not when:
  
  - It is known how long it takes, or how many there are: **[Progress](parts/progress.md)**
  - It is a text that a person opens, and nothing works: **[Disclosure](parts/disclosure.md)**
  - Something is done, and there is no answer: **[Toast](parts/toast.md)**
  - It is a list of errors for the people who repair the machine: **Nothing here**

### Reading and media

- **[Cited answer](parts/cited-answer.md)**: A text with small numbers after its facts: a tap on one opens the source that the fact comes from, over the text.
  
  Not when:
  
  - All of the text has one source: **Nothing here**
  - The mark leads to another site: **The native `<a>`**
  - A person goes on from the source to others, page after page: **[Trail reader](parts/trail-reader.md)**
  - It is a note of the writer, and no source: **[Disclosure](parts/disclosure.md)**
- **[Code block](parts/code-block.md)**: A piece of code with colours, which a person reads and copies.
  
  Not when:
  
  - The text to copy is words and no code, as a prompt or a coupon: **[Copy](parts/copy.md)**
  - The code is one word in a sentence: **Nothing here**
  - A person changes the code: **The native `<textarea>`**
- **[Compare](parts/compare.md)**: Two states of one thing lie on each other, and a person slides the line between them.
  
  Not when:
  
  - The two show different things, or one thing from two sides: **Nothing here**
  - There are three states or more: **[Gallery](parts/gallery.md)**
  - One picture is to be seen large: **[Large picture](parts/large-picture.md)**
  - A person sets an amount: **[Slider](parts/slider.md)**
  - The states are numbers or words: **[Table](parts/table.md)**
- **[Film](parts/film.md)**: A film beside its text: a still picture until a tap, then the film in the same place, and words that say where it comes from.
  
  Not when:
  
  - A film of the page itself is the page, and there is no text to it: **The native `<video>`**
  - It is only heard: **The native `<audio>`**
  - A movement of some seconds with no sound says it all: **Nothing here**
  - Some films stand side by side to be chosen: **[Card](parts/card.md)**
- **[Gallery](parts/gallery.md)**: Several pictures of one thing: one is large, and a tap on a small one brings that one into the large place.
  
  Not when:
  
  - They are files, and one looks for the right one by its name too: **[File preview](parts/file-preview.md)**
  - The pictures come in an order, as the pages of a story: **[Pager](parts/pager.md)**
  - All pictures are of the same weight and there is room for them: **Nothing here**
  - They are different things, as what goes with a product: **[Picture row](parts/picture-row.md)**
  - The choice sets a colour or a size of the thing: **[Choice](parts/choice.md)**
  - A person must see a small detail: **[Large picture](parts/large-picture.md)**
- **[Glossary](parts/glossary.md)**: Words with their reading and their meaning, in groups or from A to Z, with a search that marks what it finds.
  
  Not when:
  
  - One knows the thing by how it looks: **[Picture dictionary](parts/picture-dictionary.md)**
  - There are ten words or less: **The native `<ul>`**
  - One word in a text needs a line of help, there and now: **[Disclosure](parts/disclosure.md)**
  - Each thing has more than a line, and opens: **[Row](parts/row.md)**
- **[Handles](parts/handles.md)**: A box on a stage that a person places, sizes and turns, by hand or by number: a picture, a text, or the frame of a crop.
  
  Not when:
  
  - Nothing on the work is moved, one only looks at it: **[Stage](parts/stage.md)**
  - The thing has a few good places, as the four corners: **[Choice](parts/choice.md)**
  - Rows go into another order: **[Move by hand](parts/move-by-hand.md)**
  - A period of time gets longer or goes to other days: **[Plan](parts/plan.md)**
- **[Large picture](parts/large-picture.md)**: A small picture that opens over the whole page, where one comes nearer, turns it and goes to the next.
  
  Not when:
  
  - One compares pictures of a thing that is for sale, beside its text: **[Gallery](parts/gallery.md)**
  - The picture is only there to look nice: **Nothing here**
  - It is a film: **[Film](parts/film.md)**
- **[Machine mark](parts/machine-mark.md)**: A mark on words or a value that a machine made. A press opens how it came to them, and how wrong they can be.
  
  Not when:
  
  - Each fact of an answer has a source that one can open: **[Cited answer](parts/cited-answer.md)**
  - A person watches a machine at its work, step by step: **[Work steps](parts/work-steps.md)**
  - A word needs an explanation, and no machine is in it: **[Help button](parts/help-button.md)**
  - A plain sum or a sort: **Nothing here**
- **[Picture dictionary](parts/picture-dictionary.md)**: Finds a sign by how it looks: small pictures in groups, a search, and a large view with back and next.
  
  Not when:
  
  - A person has the word and wants its meaning: **[Glossary](parts/glossary.md)**
  - The pictures are photos that one looks at for pleasure: **Nothing here**
  - One picks one of the pictures, and it stays chosen: **[Choice](parts/choice.md)**
  - It is one set of three to seven pictures in their order: **[Pager](parts/pager.md)**
  - The sign is a movement that three pictures do not show: **[Film](parts/film.md)**
- **[Picture row](parts/picture-row.md)**: Pictures or cards in one row, some in view, and a person goes on to the rest.
  
  Not when:
  
  - The pictures show one thing, and one of them is large: **[Gallery](parts/gallery.md)**
  - A person looks for one of many things: **Nothing here**
  - News go by at the top of a page: **Nothing here**
  - The words are the main thing, and one compares them: **[Table](parts/table.md)**
- **[Qr code](parts/qr-code.md)**: A link or a short text as a code, so that a phone gets it with its camera.
  
  Not when:
  
  - The person reads on the phone already: **The native `<a>`**
  - The person needs the text on the same computer: **[Copy](parts/copy.md)**
  - The text is long: **Nothing here**
- **[Questions](parts/questions.md)**: Questions that a person answers in their head, and then opens the answer.
  
  Not when:
  
  - The page says right or wrong: **[Choice](parts/choice.md)**
  - They are questions of visitors with the answers of the site: **[Disclosure](parts/disclosure.md)**
  - The answer is written: **[Field](parts/field.md)**
- **[Reader](parts/reader.md)**: A long text that a person reads one step at a time, or whole, with a bar that says where they are.
  
  Not when:
  
  - The page is read in one go: **[Contents](parts/contents.md)**
  - The sections have no order: **[Tabs](parts/tabs.md)**
  - A person fills in a form in steps: **[Form steps](parts/form-steps.md)**
  - It turns through pictures or records: **[Pager](parts/pager.md)**
- **[Scenes](parts/scenes.md)**: One canvas that shows one of many slow pictures of the app, fades from one set of colours to the next, and goes on when one picture fails.
  
  Not when:
  
  - The picture shows data that a person must read: **Nothing here**
  - It is the drawing of an instrument under its fields: **[Handpan](parts/handpan.md)**
  - It is a level that moves with the sound: **[Meter](parts/meter.md)**
  - One number of a breath is all that is shown: **[Breath ring](parts/breath-ring.md)**
- **[Stage](parts/stage.md)**: One piece of work lies in a place of the page, and a person moves it and comes nearer.
  
  Not when:
  
  - A small picture in a text, that one opens to see it large: **[Large picture](parts/large-picture.md)**
  - Two states of one thing are to be held against each other: **[Compare](parts/compare.md)**
  - It is text that a person reads: **Nothing here**
  - Many files, to find one: **[File preview](parts/file-preview.md)**
  - Pictures that one looks through: **[Gallery](parts/gallery.md)**
  - Something on the work is to be placed, sized or turned: **[Handles](parts/handles.md)**

### Music

- **[Bands](parts/bands.md)**: The notes of one scale as a strip of wide fields, low at the foot, that a person plays with a finger that slides.
  
  Not when:
  
  - Each note is hit on its own, as on the instrument: **[Handpan](parts/handpan.md)**
  - The height of the finger sets a value with no steps: **[Touch pad](parts/touch-pad.md)**
  - The fields are choices that stay: **[Choice](parts/choice.md)**
  - One value is set by a drag up and down: **[Dial](parts/dial.md)**
- **[Bloom](parts/bloom.md)**: Lines that move through stages of time, past a playhead in the middle; a tap picks a stage, and a line when one is near.
  
  Not when:
  
  - A person draws or drags the lines: **[Touch pad](parts/touch-pad.md)**
  - Things are on or off at a time, with nothing between: **[Step grid](parts/step-grid.md)**
  - Only the values of this moment count: **[Strip](parts/strip.md)**
  - The lines are numbers of the past that a person reads: **[Chart](parts/chart.md)**
- **[Handpan](parts/handpan.md)**: A round instrument, one field in the middle and a ring of fields round it, that a person hits to play the notes of one scale.
  
  Not when:
  
  - A person sets a value: **[Dial](parts/dial.md)**
  - A person drags for two values at once: **[Touch pad](parts/touch-pad.md)**
  - The fields are choices of a form: **[Choice](parts/choice.md)**
  - A person types a number: **[Field](parts/field.md)**
  - There are more than twelve notes, at any size of the pan: **Nothing here**
  - A person plays runs of notes with one finger that slides, and need not aim: **[Bands](parts/bands.md)**
- **[Radar](parts/radar.md)**: A round loop with dots that turn on rings, and marks on the rim that a person turns on and off to say where a dot sounds.
  
  Not when:
  
  - Each row has its own steps: **[Step grid](parts/step-grid.md)**
  - A person hits a thing and it sounds: **[Handpan](parts/handpan.md)**
  - A person sets one value on a round scale: **[Dial](parts/dial.md)**
  - The places are answers of a form: **[Choice](parts/choice.md)**
- **[Step grid](parts/step-grid.md)**: Rows of the same steps in the order of time: a person taps or draws what comes when. A clock of the app can play them.
  
  Not when:
  
  - It is one group of things with no order in time: **[Choice](parts/choice.md)**
  - It must sound when the hand comes, and nothing stays: **[Handpan](parts/handpan.md)**
  - One wrong step does harm, as in a plan of medicines: **[Checkbox](parts/checkbox.md)**
  - A step has more than on and off: soft, loud, long: **Nothing here**
  - An instrument is on or off as a whole, from the next bar on: **[Queued switch](parts/queued-switch.md)**
  - A cell holds words or a number: **[Table](parts/table.md)**
  - Things turn at their own speeds, and one set of places counts for all of them: **[Radar](parts/radar.md)**
- **[Strip](parts/strip.md)**: A low ruler that shows which notes, or other values on one scale, are held now.
  
  Not when:
  
  - It is one level: **[Meter](parts/meter.md)**
  - A person sets the values: **[Dial](parts/dial.md)**
  - One must see where the values go next: **[Bloom](parts/bloom.md)**
- **[Touch pad](parts/touch-pad.md)**: A surface on which a finger sets two amounts at the same time, or slides over lanes, one for each note.
  
  Not when:
  
  - It is one amount, or two that are set one after the other: **[Dial](parts/dial.md)**
  - Each place is one note with a name, and a hit is short: **[Handpan](parts/handpan.md)**
  - The two amounts are exact numbers, such as a width and a height: **[Field](parts/field.md)**
  - The lanes are commands or answers: **[Choice](parts/choice.md)**
  - A person draws a line, or moves a picture: **Nothing here**

All needs in one list: [Choose a component](which.md). One page for each component is `parts/<part>.md`. One component as data is `parts/<part>.json`; all of them are in [parts.json](parts.json), which is large.
