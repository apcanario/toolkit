[Inputs and selection](../components.md#inputs-and-selection)

# Pick in levels

(In progress)

One thing that stands under others, such as a street in a town in a country: a person goes in level by level.

It works, but not each theme draws it yet.

## The component

### A team whose names come later

**Good.** The second level is asked for when it is opened, and a person hears that it is on its way.

pick-in-levels.team.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/pick-in-levels.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-part="field"] { max-width: 420px; }
[data-el="opener"], [data-el="option"], [data-el="back"] { min-height: 44px; }
[data-el="option"], [data-el="back"] { padding: 0 12px; border: 1px solid transparent; background: none; color: inherit; }
[data-el="option"][aria-expanded]::after { content: " \203A"; }
:is([data-el="option"][aria-expanded="true"], [data-el="option"][aria-selected="true"], [data-holds]) { border-color: currentColor; }
[data-el="option"][aria-disabled="true"] { opacity: .6; }
[data-el="head"] { padding: 8px 12px; background: Canvas; }
</style>

<form>
<div data-part="field" data-el="field">
<label data-el="label" for="team">Team</label>
<div data-part="pick-in-levels" data-el="pick-in-levels" data-levels="2">
<input data-el="input" id="team" name="team" type="text" required>
<button type="button" data-el="opener"><span data-el="empty">Choose a team</span><span data-el="way"></span> <span data-el="last"></span></button>
<div data-el="box" popover>
<button type="button" data-el="back" hidden>Back from <span data-el="up"></span></button>
<div data-el="list">
<div data-el="level"><p data-el="head">Department</p><button type="button" data-el="option" value="sales">Sales</button><button type="button" data-el="option" value="store">Store</button></div>
<div data-el="level" data-of="sales" hidden><p data-el="head">Team</p></div>
<div data-el="level" data-of="store" hidden><p data-el="head">Team</p></div>
</div>
<div data-el="said"><p data-el="wait" hidden>One moment</p><p data-el="fault" hidden>They did not come. Go back and open it again</p></div>
</div>
</div>
<p data-el="hint">Who looks after this customer</p>
<p data-el="error" hidden>Choose a team</p>
</div>
<button>Save</button>
</form>
<p role="status"></p>

<script type="module">
import './lib/field.js';
import './lib/pick-in-levels.js';
import { mount } from './lib/core.js';

// your server knows the teams
const TEAMS = { sales: [['north', 'North'], ['south', 'South']], store: [['day', 'Day'], ['night', 'Night']] };
const ask = of => new Promise(done => setTimeout(() => done(TEAMS[of]), 600));
document.addEventListener('partchange', e => {
  const { into, item } = e.detail;
  if (!into) return;
  const level = document.querySelector(`[data-el="level"][data-of="${into}"]`);
  if (level.querySelector('button')) return;
  // with this the part knows when it is over, also when nothing came
  e.detail.until = ask(into).then(teams => level.insertAdjacentHTML('beforeend', teams.map(([value, name]) => `<button type="button" data-el="option" value="${value}">${name}</button>`).join('')));
});
mount(document);
document.querySelector('form').addEventListener('submit', e => {
  e.preventDefault();
  document.querySelector('form + [role="status"]').textContent = `Saved: ${new FormData(e.target).get('team')}`;
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Pick in levels from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Field comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py pick-in-levels field --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`entry.js`](../try/lib/entry.js)
- [`field.js`](../try/lib/field.js)
- [`hang.js`](../try/lib/hang.js)
- [`letters.js`](../try/lib/letters.js)
- [`pick-in-levels.js`](../try/lib/pick-in-levels.js)
- [`lib.css`](../try/lib/lib.css)
- [`hang.css`](../try/lib/hang.css)
- [`pick-in-levels.css`](../try/lib/pick-in-levels.css)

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

- A person knows the way to the thing better than its name: country, town, street (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Pick in levels": country, city, street)
- The levels are large, and each one comes from the server when it is asked for (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Pick from a tree or in levels": picks one or more things from a tree, in a drop-down or level by level in columns)

### Not when

- A person knows the name and can type it
  
  **Then: [Combobox](../parts/combobox.md)**. Three letters are quicker than three levels.
- All of it is one short list
  
  **Then: [Select](../parts/select.md)**. With one level there is no way to go.
- The tree stays on the page, and one works with what is chosen
  
  **Then: [Tree](../parts/tree.md)**. It is always open, and one sees more branches at a time.
- Many things are chosen
  
  **Then: [Multiselect](../parts/multiselect.md)**. Here the box closes with the first one.

## How to use it

### Your app gives

- A value for each option that no other one has: "lis" for the town, and not "1" in each level
- An empty level under each branch whose options come later, and its promise in detail.until, so the component can say that nothing came
- `data-levels` when the levels come later: the component cannot know how deep it will be
- The words of way and last for a value whose level is not in the page yet
- An option "All of Porto" where the whole branch can be taken
- A check on the server that the value is one of yours

**The markup alone, with no script**

pick-in-levels.html:

```html
<div data-part="field" data-el="field">
<label data-el="label" for="street">Street</label>
<div data-part="pick-in-levels" data-el="pick-in-levels">
<input data-el="input" id="street" name="street" type="text" value="flores" required>
<button type="button" data-el="opener"><span data-el="empty" hidden>Choose a street</span><span data-el="way">Portugal, Porto,</span> <span data-el="last">Rua das Flores</span></button>
<div data-el="box" popover>
<button type="button" data-el="back" hidden>Back from <span data-el="up">Porto</span></button>
<div data-el="list">
<div data-el="level"><p data-el="head">Country</p><button type="button" data-el="option" value="pt">Portugal</button><button type="button" data-el="option" value="es">Spain</button><button type="button" data-el="option" value="fr">France</button></div>
<div data-el="level" data-of="pt"><p data-el="head">Town</p><button type="button" data-el="option" value="lis">Lisbon</button><button type="button" data-el="option" value="opo">Porto</button><button type="button" data-el="option" value="bga">Braga</button></div>
<div data-el="level" data-of="es" hidden><p data-el="head">Town</p><button type="button" data-el="option" value="mad">Madrid</button><button type="button" data-el="option" value="sev">Seville</button></div>
<div data-el="level" data-of="fr" hidden><p data-el="head">Town</p><button type="button" data-el="option" value="par">Paris</button></div>
<div data-el="level" data-of="lis" hidden><p data-el="head">Street</p><button type="button" data-el="option" value="augusta">Rua Augusta</button><button type="button" data-el="option" value="prata">Rua da Prata</button></div>
<div data-el="level" data-of="opo"><p data-el="head">Street</p><button type="button" data-el="option" value="almada">Rua do Almada</button><button type="button" data-el="option" value="flores">Rua das Flores</button><button type="button" data-el="option" value="miragaia" aria-disabled="true">Rua de Miragaia</button><button type="button" data-el="option" value="santa-catarina">Rua de Santa Catarina</button></div>
<div data-el="level" data-of="bga" hidden><p data-el="head">Street</p><button type="button" data-el="option" value="souto">Rua do Souto</button></div>
<div data-el="level" data-of="mad" hidden><p data-el="head">Street</p><button type="button" data-el="option" value="alcala">Calle de Alcalá</button><button type="button" data-el="option" value="mayor">Calle Mayor</button></div>
<div data-el="level" data-of="sev" hidden><p data-el="head">Street</p><button type="button" data-el="option" value="sierpes">Calle Sierpes</button></div>
<div data-el="level" data-of="par" hidden><p data-el="head">Street</p><button type="button" data-el="option" value="rivoli">Rue de Rivoli</button></div>
</div>
<div data-el="said"><p data-el="wait" hidden>One moment</p><p data-el="fault" hidden>They did not come. Go back and open it again</p></div>
</div>
</div>
<p data-el="hint">Where we come to fetch it</p>
<p data-el="error" hidden>Choose a street</p>
</div>
```

## Get the most out of it

### Words

- The label names what one takes in the end: "Street", and not "Place"
- The head of a level says what stands in it: "Town"
- The words while nothing is chosen say what to do: "Choose a street"
- The way back says from where: "Back from Porto"

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- One thing alone is taken, and only an end
- No search in all levels: a letter themes in the level that one is in
- With some thousand options in the page each step reads all of them again, and that was not measured. Let the levels come when they are asked for
- With no script the button opens nothing, and nobody sees the input
- Right opens a branch and goes in at once. In the pattern of the W3C that is two presses
- No person has tested it with a screen reader

### Four colours in two levels

**Not so.** Four words fit in one list, and one press is enough. Here it takes three, and nobody sees blue before dark is open.

pick-in-levels.bad-short.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/hang.css">
<link rel="stylesheet" href="./lib/pick-in-levels.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-part="field"] { max-width: 420px; }
[data-el="opener"], [data-el="option"], [data-el="back"] { min-height: 44px; }
[data-el="option"], [data-el="back"] { padding: 0 12px; border: 1px solid transparent; background: none; color: inherit; }
[data-el="option"][aria-expanded]::after { content: " \203A"; }
:is([data-el="option"][aria-expanded="true"], [data-el="option"][aria-selected="true"], [data-holds]) { border-color: currentColor; }
[data-el="option"][aria-disabled="true"] { opacity: .6; }
[data-el="head"] { padding: 8px 12px; background: Canvas; }
</style>

<div data-part="field" data-el="field">
<label data-el="label" for="colour">Colour</label>
<div data-part="pick-in-levels" data-el="pick-in-levels">
<input data-el="input" id="colour" name="colour" type="text" required>
<button type="button" data-el="opener"><span data-el="empty">Choose a colour</span><span data-el="way"></span> <span data-el="last"></span></button>
<div data-el="box" popover>
<button type="button" data-el="back" hidden>Back from <span data-el="up"></span></button>
<div data-el="list">
<div data-el="level"><p data-el="head">Colour</p><button type="button" data-el="option" value="dark">Dark</button><button type="button" data-el="option" value="light">Light</button></div><div data-el="level" data-of="dark" hidden><p data-el="head">Colour</p><button type="button" data-el="option" value="black">Black</button><button type="button" data-el="option" value="blue">Blue</button></div><div data-el="level" data-of="light" hidden><p data-el="head">Colour</p><button type="button" data-el="option" value="white">White</button></div>
</div>
<div data-el="said"><p data-el="wait" hidden>One moment</p><p data-el="fault" hidden>They did not come. Go back and open it again</p></div>
</div>
</div>
<p data-el="error" hidden>Choose a colour</p>
</div>

<script type="module">
import './lib/field.js';
import './lib/pick-in-levels.js';
import { mount } from './lib/core.js';
mount(document);
</script>
```

### Beside it

[Tree](../parts/tree.md), [Combobox](../parts/combobox.md), [Select](../parts/select.md), [Field](../parts/field.md), [Menu](../parts/menu.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: one stop for the field. In the box one stop for all options, and one for back where it is there; when the focus leaves the box, it closes |
| `Enter, Space` | on the button: opens the box, with the focus on what is taken, or on the first one. On a branch: opens its level and goes in. On an end: takes it, and the box closes |
| `ArrowDown, ArrowUp` | on the button: opens the box. In a level: the next option, or the one before; at the ends it stops |
| `ArrowRight` | on a branch: opens its level and goes in. From right to left it is ArrowLeft |
| `ArrowLeft` | back to the branch that it is under, and its level closes. From right to left it is ArrowRight |
| `Home, End` | the first and the last option of the level |
| `a letter` | the next option of the level that begins with it; letters that come soon after each other are one word |
| `Escape` | closes the box, and the value stays as it was. The focus goes back to the button |

- The field is heard as a combobox with its name, and what is chosen with all of the way
- The box is heard as a tree: each option says its level, and if it is open, closed or chosen
- The whole of it goes by key, and the focus is back on the button when the box closes
- An option that is off can be reached and is heard as off
- On a phone there is one level at a time, with a button for the way back

## What it is made of

### Elements

- **field**: the component `field` round it: its label, its hint and its error, with all of its contract. The for of the label is the id of the input
- **pick-in-levels**: any element in the field, round the input, the button and the box; it is the component
- **input**: in it: a native text input with a name. Its value is that of the option that is taken. Nobody sees it, and a focus that comes to it goes on to the button
- **opener**: a native button with `type="button"`. The library ties it to the box
- **empty**: in the opener: the words while nothing is chosen
- **way**: in the opener: an empty element for the names of the levels above
- **last**: in the opener: an empty element for the name of what is taken. For a value whose level is not in the page yet, the app writes the words of way and last
- **box**: a native popover (the attribute popover) in the component
- **back**: first in the box: a native button with `type="button"`, for a box with room for one level
- **up**: in back: an element for the name of the branch whose level one sees
- **list**: in the box: what holds all levels. It takes the name of the label, or its own `aria-label`
- **level**: in the list, one for each branch, with `data-of="<value of that branch>"`; the first one has no `data-of`. An empty one says that its options come later
- **head**: optional, first in a level: what stands in it, such as "Town". It names the level
- **option**: in a level: a native button with `type="button"` and a value that no other option of the component has. With a level of its own it is a branch, with none it is an end. `aria-disabled="true"` on one that cannot be taken
- **said**: optional, after the list: the place of the two lines below. It is heard when they change
- **wait**: in it: the words while a level is on its way
- **fault**: in it: the words when nothing came

#### Takes

- **`--level-wide`**: a CSS property on the list: how wide a level is, a number of px with no unit. 220 when it is missing
- **`--level-high`**: a CSS property on the list: how high a level is at the most, and then it scrolls. 20em when it is missing
- **`data-levels`**: how many levels there can be, when the app brings them later. Else the library counts those that are there
- **`data-between`**: what stands after each name of the way. A comma when it is missing
- **`data-side`, `data-from`**: on the box: as in `popover`

#### Layout

`pick-in-levels.css`: the levels side by side, or one alone, and each scrolls by itself. `hang.css`: the place of the box

#### The rule

only an end can be taken. For "all of Porto" the app writes an option with these words, first in the level of Porto. The value is that of the native input: it goes with the form under its name, and a reset brings the first one back. When the box opens, the levels on the way to the value are open. A branch that opens closes the one that was open beside it. Whether there is room for the levels is asked for all that there can be, so nothing changes its place on the way. A key that is held presses one time

### States

- **rest**: as it is
- **hover**: `:hover`, of each control
- **focus**: `:focus-visible`, of each control
- **pressed**: `:active`, of a button
- **closed**: `box:not(:popover-open)`
- **open**: `box:popover-open`; at the opener `aria-expanded="true"`
- **opening**: @starting-style
- **closing**: transition-behavior: allow-discrete
- **empty**: no value: the element empty has no hidden
- **not valid**: `opener[aria-invalid="true"]`
- **disabled**: `opener[aria-disabled="true"]`: the input is off or read only, or its fieldset is off
- **branch open**: `option[aria-expanded="true"]`: one sees its level
- **chosen**: `option[aria-selected="true"]`: the value of the input
- **holds the chosen**: `option[data-holds]`: a branch on the way to it
- **off**: `option[aria-disabled="true"]`
- **one level**: `box[data-one]`: no room for all levels side by side
- **on its way**: `level[aria-busy="true"]`, and wait has no hidden
- **did not come**: `level[aria-busy="false"]`, and fault has no hidden
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {value, way, item}, before a new value is written: way has the values of the branches above it. `preventDefault()` leaves the field as it is. {into, way, item}, before a branch opens or one goes back: into is the value of the branch, "" for the first level; `preventDefault()` leaves the levels as they are. For an empty level the app brings the options, and can give its promise in detail.until: when it ends and nothing came, the words of fault show, and until then the app is not asked again. With no promise it is asked each time that a person opens the empty level. From the box: {open}, and `preventDefault()` keeps it closed. {valid} comes from the field
- **input, change**: native, and the same two after an option was taken
- **`sync(part)`**: the app calls it after it writes value or readOnly in code

### Rules

#### The library never

- makes a node
- opens a level because the mouse is over a branch
- takes a branch
- looks for words in all levels: `combobox` does it

#### The library writes

- value on the input, after an option was taken
- tabindex, `aria-hidden` and autocomplete on the input
- the words of way, last and up, and hidden on empty, back, wait, fault, the levels and a list with nothing to see
- role combobox, popovertarget, `aria-haspopup`, `aria-controls`, `aria-expanded`, `aria-labelledby`, `aria-required`, `aria-invalid`, `aria-describedby` and `aria-disabled` on the opener
- role tree and `aria-labelledby` on the list; role group, tabindex, `aria-busy` and `aria-labelledby` on the levels
- role treeitem, `aria-level`, `aria-expanded`, `aria-owns`, `aria-selected`, `data-holds` and tabindex on the options; autofocus on one, while the box opens
- role status on said
- `data-one` on the box, and what `hang.js` sets on it: left, top, `data-hangs`

#### When your app draws the state (data-controlled)

with `data-controlled` on the component the app writes all of these but tabindex and autofocus: which levels show, `aria-expanded` on the branches that are open, the value and the words. The library sends `partchange`, and moves the focus into the last level that shows in the next picture

#### A theme draws

- what `field` asks for, at the opener
- a sign on the opener that says that it opens
- a sign on each branch, so that it is told from an end
- the open branch, the chosen end and the branch that holds it, each in more than its colour
- a ground under head: options scroll under it
- a line or a gap between two levels
- a focus mark with 3:1 against the ground
- options of 44 px or more in height, 24 or more when dense
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`196c249c`](https://github.com/apcanario/toolkit/commit/196c249c), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.5.0 (2026-12-28)

**Where it comes from**

The line "Pick from a tree or in levels" of docs/plans/ar-17/README.md, and the patterns tree view and combobox of WAI-ARIA. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
