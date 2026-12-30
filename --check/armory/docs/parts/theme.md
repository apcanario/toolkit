[Inputs and selection](../components.md#inputs-and-selection)

# Theme

(Done)

A button that turns a page from dark to light and back, and begins at what the system asks for.

It works, each theme draws it, and no change is planned.

## The component

### A button that remembers

**Good.** It turns the page, and a reload keeps it.

theme.kept.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<style>
:root { color-scheme: light dark; }
:root[data-theme="dark"] { color-scheme: dark; }
:root[data-theme="light"] { color-scheme: light; }
</style>

<script>try { const t = localStorage.getItem('theme'); if (t) document.documentElement.dataset.theme = t; } catch { /* a browser that keeps nothing */ }</script>
<button type="button" id="mode" data-part="theme" data-el="theme">Switch theme</button>

<script type="module">
import './lib/theme.js';
import { mount } from './lib/core.js';

document.getElementById('mode').addEventListener('partchange', e => { try { localStorage.setItem('theme', e.detail.value); } catch { /* the same */ } });
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Theme from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py theme --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`theme.js`](../try/lib/theme.js)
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

- A person reads for a long time, and the light of the room is not the one of the system (Seen in [learning kit/shell.js](https://github.com/apcanario/learning/blob/9daef92/kit/shell.js): themeB, `effTheme()`)
- Each page of a site has the same button in its top bar (Seen in [2026-12-23-components.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/2026-12-23-components.md), The page: top bar, theme switch: goes home, changes page and mode; each site)

### Not when

- A person can also choose "as the system"
  
  **Then: [Choice](../parts/choice.md)**. Three answers do not fit in a button that turns.
- It stands in a list of settings
  
  **Then: [Switch](../parts/switch.md)**. A switch says on and off beside its name.
- There is one mode only
  
  **Then: Nothing here**. The page then says color-scheme and needs no button.

**Other components send you here when**

- It is one button in a top bar that turns the page from dark to light (Rather than [Switch](switch.md): there is no room for a name and a state there, and it begins at what the system asks for)

## How to use it

### Your app gives

- Both modes in its colours
- A line in the head of the page that writes the stored `data-theme` before the first picture, or the page flashes
- Where the choice is kept: listen to `partchange`
- With a theme of this library: `data-attribute="data-mode"`, for its themes read that one, and `data-mode` in that line of the head too

**The markup alone, with no script**

theme.html:

```html
<button type="button" data-part="theme" data-el="theme" aria-label="Switch theme"><i data-el="sun" aria-hidden="true"></i><i data-el="moon" aria-hidden="true"></i></button>
```

## Get the most out of it

### Words

- The name says what it does: "Switch theme"
- No word for the mode that is on, unless the app changes it with each turn

### Limits

- One app has it
- A choice that is made cannot be taken back to "as the system" with this button
- Another tab of the site changes at its next load

### A mode that goes away

**Not so.** Nothing is kept, so each page begins in the other light again.

theme.bad-lost.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<style>
:root { color-scheme: light dark; }
:root[data-theme="dark"] { color-scheme: dark; }
:root[data-theme="light"] { color-scheme: light; }
</style>

<button type="button" data-part="theme" data-el="theme">Dark</button>

<script type="module">
import './lib/theme.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Button](../parts/button.md), [Switch](../parts/switch.md), [Choice](../parts/choice.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | native |

- It is a native button with a name
- It does not say which mode is on

## What it is made of

### Elements

- **theme**: a button; it is the component
- **sun, moon**: optional: a sign for each mode, of which the theme shows one: that of the mode that a tap brings

#### Takes

- **`data-for`**: optional: the id of the element that has the mode; else the page (html)
- **`data-attribute`**: optional: the attribute that has the mode, else `data-theme`. The themes of this library read `data-mode`, and know no system: so with this word the mode of the system is written at `mount()`, when the page has none

### States

- **dark**: `data-theme="dark"` on the page; with none of the two the system says it
- **light**: `data-theme="light"` on the page
- **hover**: `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {value}, "dark" or "light", before the change

### Rules

#### The library never

- stores the choice
- changes the words of the button

#### The library writes

- `data-theme` on the page, or the attribute that `data-attribute` names

#### When your app draws the state (data-controlled)

the app writes the mode; the library sends `partchange`

#### A theme draws

- both modes, and the one of the system when the page says none
- the sign of the mode that comes
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more

### Status

- **State**: (Done)
- **Since**: [`12b62dc`](https://github.com/apcanario/toolkit/commit/12b62dc), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/learning at 9daef92: `kit/shell.js`:343 to :345 (themeB, effTheme). Of the library: another attribute than `data-theme`

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
