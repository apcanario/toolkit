[Lists and data](../components.md#lists-and-data)

# Tree

(In progress)

A list with levels: a person opens branches to see what is inside, and chooses one thing.

It works, but not each theme draws it yet.

## The component

### The papers of a bakery

**Good.** One sees what is open and what is chosen, and the invoices come only when somebody opens them.

tree.papers.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/tree.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-el="group"] { margin-inline-start: 22px; border-inline-start: 1px solid GrayText; }
[data-el="line"] { min-height: 44px; }
[data-el="turn"] { width: 44px; text-align: center; line-height: 44px; }
[data-el="line"][aria-expanded="true"] > [data-el="turn"]::before { content: "\2212"; }
[data-el="line"][aria-expanded="false"] > [data-el="turn"]::before { content: "+"; }
[data-el="line"][aria-selected="true"] { font-weight: 700; }
[data-el="line"][data-holds] { text-decoration: underline; }
[data-el="line"]:focus-visible { outline: 2px solid; outline-offset: -2px; }
</style>

<main>
<h2 id="papers">Papers</h2>
<ul data-part="tree" data-el="tree" id="p-tree" aria-labelledby="papers">
<li data-el="node"><div data-el="line" data-value="contracts" aria-expanded="true"><span data-el="turn"></span><span data-el="name">Contracts</span></div>
<ul data-el="group">
<li data-el="node"><div data-el="line" data-value="mill" aria-selected="true"><span data-el="turn"></span><span data-el="name">Mill Bakery</span></div></li>
<li data-el="node"><div data-el="line" data-value="harbour"><span data-el="turn"></span><span data-el="name">Harbour café</span></div></li>
<li data-el="node"><div data-el="line" data-value="old" aria-expanded="false"><span data-el="turn"></span><span data-el="name">Old ones</span></div>
<ul data-el="group">
<li data-el="node"><div data-el="line" data-value="quay"><span data-el="turn"></span><span data-el="name">Quay kiosk</span></div></li>
</ul></li>
</ul></li>
<li data-el="node"><div data-el="line" data-value="invoices" aria-expanded="false"><span data-el="turn"></span><span data-el="name">Invoices</span><span data-el="waits" hidden>On its way</span></div>
<ul data-el="group">
</ul></li>
<li data-el="node"><div data-el="line" data-value="notes"><span data-el="turn"></span><span data-el="name">Notes</span></div></li>
</ul>
<p role="status">Mill Bakery</p>
</main>

<script type="module">
import './lib/tree.js';
import { mount } from './lib/core.js';

mount(document);
const tree = document.getElementById('p-tree');
const months = { november: 'November', december: 'December' };
tree.addEventListener('partchange', e => {
  const { value, open, item } = e.detail;
  // chosen: the page shows it
  if (open === undefined) document.querySelector('[role="status"]').textContent = item.querySelector('[data-el="name"]').textContent;
  // a branch opens for the first time: bring what is in it. Your server takes the place of the timer
  const group = item.parentElement.querySelector('[data-el="group"]');
  if (value !== 'invoices' || !open || group.children.length || item.ariaBusy === 'true') return;
  item.setAttribute('aria-busy', 'true');
  setTimeout(() => {
    group.innerHTML = Object.entries(months).map(([value, name]) => `<li data-el="node"><div data-el="line" data-value="${value}"><span data-el="turn"></span><span data-el="name">${name}</span></div></li>`).join('');
    item.removeAttribute('aria-busy');
  }, 600);
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Tree from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py tree --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`letters.js`](../try/lib/letters.js)
- [`tree.js`](../try/lib/tree.js)
- [`lib.css`](../try/lib/lib.css)
- [`tree.css`](../try/lib/tree.css)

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

- Things lie in folders, and folders in folders, as many levels as a person made (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Tree": a person opens branches to see what is inside and selects items)
- A part of the page beside it shows the one that is chosen (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Tree": folders in folders)

### Not when

- There are no levels
  
  **Then: [List to select](../parts/list-to-select.md)**. A screen reader hears a list there, and not a tree with one level.
- The entries are the pages of an app
  
  **Then: [Side nav](../parts/side-nav.md)**. A page has an address, so its entry is a link; here one chooses a thing and goes nowhere.
- There is one level of groups
  
  **Then: [Grouped list](../parts/grouped-list.md)**. The first rows of each group stay in sight, and nobody has to open anything to see them.
- What opens is a text, a form or a picture
  
  **Then: [Disclosure](../parts/disclosure.md)**. Here each line is one name; a disclosure holds anything.
- A person looks for one of hundreds and knows its name
  
  **Then: [Combobox](../parts/combobox.md)**. Some letters find it wherever it lies; here one has to know the way.
- Each thing has some columns, as a date and a sum
  
  **Then: Nothing here**. Rows in levels are a table of their own kind, and the library has none yet: put the tree beside a table, and show there what is in the chosen folder.
- Each thing has numbers or facts in columns
  
  **Then: [Table in levels](../parts/table-in-levels.md)**. The columns stay under each other in each level.

**Other components send you here when**

- The tree stays on the page, and one works with what is chosen (Rather than [Pick in levels](pick-in-levels.md): it is always open, and one sees more branches at a time)
- It holds the folders and papers of a person, in more than two levels (Rather than [Side nav](side-nav.md): that one has as many levels as there are, and chooses a thing where this one goes to a page)
- The things lie in folders (Rather than [List to select](list-to-select.md): that one has levels, and this one has none)
- There are no columns, only names in names (Rather than [Table in levels](table-in-levels.md): it chooses one thing, and it needs less room)

## How to use it

### Your app gives

- A list in a list, with a name for all of it and a value for each thing
- Which branches are open at the start, and which one thing is chosen
- What the page shows for the chosen one
- What is in a branch that you bring later, and the words for the wait
- An id on the component, when it is drawn again in your listener: else the focus is lost

**The markup alone, with no script**

tree.html:

```html
<ul data-part="tree" data-el="tree" aria-label="Papers">
<li data-el="node"><div data-el="line" data-value="contracts" aria-expanded="true"><span data-el="turn"></span><span data-el="name">Contracts</span></div>
<ul data-el="group">
<li data-el="node"><div data-el="line" data-value="mill" aria-selected="true"><span data-el="turn"></span><span data-el="name">Mill Bakery</span></div></li>
<li data-el="node"><div data-el="line" data-value="harbour"><span data-el="turn"></span><span data-el="name">Harbour café</span></div></li>
</ul></li>
<li data-el="node"><div data-el="line" data-value="invoices" aria-expanded="false"><span data-el="turn"></span><span data-el="name">Invoices</span> <span data-el="waits" hidden>On its way</span></div>
<ul data-el="group">
<li data-el="node"><div data-el="line" data-value="december"><span data-el="turn"></span><span data-el="name">December</span></div></li>
</ul></li>
<li data-el="node"><div data-el="line" data-value="notes"><span data-el="turn"></span><span data-el="name">Notes</span></div></li>
</ul>
```

## Get the most out of it

### Words

- A noun, as the person wrote it: the name of the folder
- The names in one branch begin with different letters where you can choose them, for a letter leads there
- No number of things in the name: a letter would still find it, but it is read aloud each time

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- One thing at a time: no ticks for many, and no parent that is partly ticked
- Nothing is moved by a drag
- No button, link or field in a line: what one does with the chosen thing stands beside the tree
- All lines that are open are in the page: with thousands of them open at once it gets slow
- With no script it is a list with all of it open, and nobody can choose
- No person has tested it with a screen reader

### One thing in each folder

**Not so.** Four presses lead to one paper: a folder with one thing in it only hides it.

tree.bad-deep.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/tree.css">
<style>
/* a theme draws it. With no theme these lines do */
[data-el="group"] { margin-inline-start: 22px; border-inline-start: 1px solid GrayText; }
[data-el="line"] { min-height: 44px; }
[data-el="turn"] { width: 44px; text-align: center; line-height: 44px; }
[data-el="line"][aria-expanded="true"] > [data-el="turn"]::before { content: "\2212"; }
[data-el="line"][aria-expanded="false"] > [data-el="turn"]::before { content: "+"; }
[data-el="line"][aria-selected="true"] { font-weight: 700; }
[data-el="line"][data-holds] { text-decoration: underline; }
[data-el="line"]:focus-visible { outline: 2px solid; outline-offset: -2px; }
</style>

<ul data-part="tree" data-el="tree" aria-label="Papers">
<li data-el="node"><div data-el="line" data-value="customers" aria-expanded="false"><span data-el="turn"></span><span data-el="name">Customers</span></div>
<ul data-el="group">
<li data-el="node"><div data-el="line" data-value="bakery" aria-expanded="false"><span data-el="turn"></span><span data-el="name">Mill Bakery</span></div>
<ul data-el="group">
<li data-el="node"><div data-el="line" data-value="y2026" aria-expanded="false"><span data-el="turn"></span><span data-el="name">2026</span></div>
<ul data-el="group">
<li data-el="node"><div data-el="line" data-value="signed" aria-expanded="false"><span data-el="turn"></span><span data-el="name">Signed</span></div>
<ul data-el="group">
<li data-el="node"><div data-el="line" data-value="paper"><span data-el="turn"></span><span data-el="name">Contract.pdf</span></div></li>
</ul></li>
</ul></li>
</ul></li>
</ul></li>
</ul>

<script type="module">
import './lib/tree.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Pick in levels](../parts/pick-in-levels.md), [List to select](../parts/list-to-select.md), [Two panes](../parts/two-panes.md), [Side nav](../parts/side-nav.md), [Grouped list](../parts/grouped-list.md), [Disclosure](../parts/disclosure.md), [Breadcrumbs](../parts/breadcrumbs.md), [Table in levels](../parts/table-in-levels.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | one stop: at the chosen one, or at the closed branch that holds it, or at the first one |
| `ArrowDown, ArrowUp` | to the next one that is in view, and to the one before; at the ends it stops |
| `ArrowRight` | opens a closed branch; on an open one, to the first thing in it. From right to left it is ArrowLeft |
| `ArrowLeft` | closes an open branch; on anything else, to the branch that it is in. From right to left it is ArrowRight |
| `Home, End` | the first one, the last one in view |
| `Enter, Space` | chooses the one with the focus |
| `a letter` | the next one in view whose name begins with it; letters that come soon after each other are one word, with its spaces. An accent does not count |

| Gesture | What it does |
|---|---|
| press | on the arrow: opens or closes. On the rest of the line: chooses it |

- A screen reader hears the name, the level, the place among its neighbours, and if a branch is open
- The keyboard stops one time at the tree, at the chosen one
- To go past a thing does not choose it, so nothing else on the page changes meanwhile
- A branch that closes round the focus takes it
- A branch that waits says so in its name

## What it is made of

### Elements

- **tree**: a ul with a name (`aria-label`). It is the component. With an id when the app draws it again in its listener
- **node**: an li: the place of one thing, and of all that is in it
- **line**: a div, the first child of the node: the thing itself, what one sees and presses. Its value in `data-value`. `aria-expanded="true"` on a branch that is open, `aria-selected="true"` on the one that is chosen, `aria-disabled="true"` on one that cannot be chosen. No button and no link in it
- **turn**: an empty span in it: the place of the arrow. It stands in a line with nothing under it too, so that all names begin in one line
- **name**: its name
- **waits**: optional, on a branch whose things come later: the words for that, with hidden. They are there while the line has `aria-busy="true"`
- **group**: in a branch: a ul after the line, with the nodes that are in it. With nothing in it yet, it is a branch all the same

#### Layout

`tree.css`: a list in a list; what is in a closed branch is not there. With no script all of it is open

#### The rule

one thing at a time is chosen, and the arrows choose nothing: to go past a thing must not open it in the app. When a branch closes round the focus, the branch has the focus, and what was chosen stays chosen

### States

- **rest**: as it is
- **hover**: `line:hover`, and `turn:hover` for the arrow alone
- **focus**: `line:focus-visible`
- **pressed**: `line:active`
- **open**: `line[aria-expanded="true"]`
- **closed**: `line[aria-expanded="false"]`
- **chosen**: `line[aria-selected="true"]`
- **holds the chosen**: `line[data-holds]`: a closed branch, and the chosen one is in it
- **off**: `line[aria-disabled="true"]`: it is not chosen; a branch opens all the same
- **on its way**: `line[aria-busy="true"]`: what is in it comes
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: at the component, before it changes. {value, open, item}: a branch opens or closes. {value, on: true, item}: one is chosen; not when it was chosen already. `preventDefault()` keeps it as it is. To bring what is in a branch when it opens: set `aria-busy="true"` on item, write the nodes into its group, which comes after item, and take `aria-busy` away

### Rules

#### The library never

- makes a node
- loads what is in a branch
- chooses more than one
- moves a thing to another branch
- keeps which branches were open after the page is gone

#### The library writes

- role on the component, on nodes, lines and groups, and `aria-owns` on the line of a branch
- `aria-expanded="false"` on a branch that says nothing; none on a line with no group
- `aria-selected`, `data-holds` and tabindex on lines
- hidden on waits
- an id on a group that has none

#### When your app draws the state (data-controlled)

the app writes all of these, tabindex too. The library sends `partchange` and moves the focus

#### A theme draws

- an arrow that says open or closed, and none where there is nothing to open
- a step to the side for each level
- that the line under the mouse can be pressed
- the chosen one, in more than its colour, and another sign at a closed branch that holds it
- that one is off, and that one is on its way
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more, for the arrow too; 24 or more when dense
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (In progress)
- **Since**: [`c57d7799`](https://github.com/apcanario/toolkit/commit/c57d7799), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Tree" of docs/plans/ar-17/README.md, and of WAI-ARIA the pattern treeview. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
