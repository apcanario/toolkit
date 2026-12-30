# Install

You copy the components into your project, and a lock file says which version they are. There is no package, no build step and no account. The files are plain JavaScript and CSS, under the MIT licence.

**You have the folder already?** Then you need no tag and no network: `python3 <armory>/ui/take.py tabs --look minimal --into lib` takes the files of the folder. The commands below take them from the tag `ui-v0.6.0`.

## Take a component

You need Python 3.9 or newer and a browser. In an empty folder:

```sh
curl -fsSO https://raw.githubusercontent.com/apcanario/armory/ui-v0.6.0/ui/take.py
python3 take.py tabs --look minimal --tag ui-v0.6.0 --into lib
```

The first line gets one file. Read it if you want: it says at its top what it does on the network. The second line takes one component, `tabs`, and one theme, `minimal`.

The files are in `lib/`. To put the component into a page: [Your first component](first-component.md).

## What you have now

| File | What it is |
|---|---|
| `lib/core.js`, `lib/tabs.js` | what the component does |
| `lib/lib.css` | the few rules without which a component does not work. `look.css` brings it: link it yourself only when you take no theme |
| `lib/core.d.ts`, `lib/tabs.d.ts` | the types, for [TypeScript](frameworks.md#vite-and-typescript). A page with no TypeScript needs none of them |
| `lib/tabs.json` | the contract: the elements, states, events and keys of the component |
| `lib/tabs.guide.json` | when to take this component, when to take another one, and what your app must bring. |
| `lib/look/look.css`, `lib/look/fonts/` | the theme, for the components that you took and for no other. Each typeface has its licence beside it |
| `lib/look/markup/` | the markup of each component in this theme |
| `lib/LICENSE`, `lib/lock.json` | the licence, and the version with a sha256 for each file |

**Do not edit a file in `lib/`.** An update stops at a file that you changed. To change a theme, copy `lib/look/` to a folder of your own, take the components with `--look none`, and correct the first lines of your `look.css`: they say where the style sheets of the library are.

## Which components there are

- **Actions**: `button`, `button-group`, `copy`, `danger`, `floating-button`, `long-press`, `menu`, `menu-bar`, `right-click`, `split-button`, `toolbar`, `undo`.
- **Inputs and selection**: `any-colour`, `at-name`, `checkbox`, `choice`, `combobox`, `date`, `date-range`, `dial`, `edit-in-place`, `facets`, `field`, `field-extras`, `filter-rail`, `find-all`, `form`, `form-steps`, `language`, `month`, `multiselect`, `number-field`, `one-time-code`, `pick-in-levels`, `queued-switch`, `radio`, `range-slider`, `search`, `select`, `signature`, `slider`, `stars`, `switch`, `switch-field`, `tag-field`, `text-editor`, `theme`, `time-field`, `two-lists`, `upload`.
- **Navigation**: `breadcrumbs`, `commands`, `contents`, `continue`, `doors`, `drawer`, `foot-bar`, `link`, `many-tabs`, `pager`, `pagination`, `product-menu`, `side-nav`, `skip-link`, `tabs`, `top-bar`, `trail-reader`.
- **Layout and overlays**: `card`, `dialog`, `disclosure`, `fit`, `help-button`, `hidden-controls`, `page-head`, `picked-card`, `popover`, `sheet`, `side-panel`, `small-question`, `tiles`, `tooltip`, `tour`, `two-panes`, `wide`.
- **Lists and data**: `act-on-many`, `cells-to-edit`, `chart`, `comments`, `cut-words`, `edit-list`, `file-preview`, `filter-rules`, `grouped-list`, `history`, `huge-table`, `large-number`, `line-in-place`, `list-to-select`, `move-by-hand`, `open-rows`, `own-columns`, `page-strip`, `person`, `pick-rows`, `plan`, `record-facts`, `role-rows`, `row`, `sphere`, `sphere-swap`, `table`, `table-bar`, `table-in-levels`, `tag`, `task-cards`, `thread`, `tick-row`, `tree`, `work-table`.
- **Feedback and status**: `alert`, `app-message`, `breath-ring`, `count`, `error-page`, `grey-forms`, `ladder`, `message-to-close`, `meter`, `nothing-here`, `old-notes`, `progress`, `several-notes`, `state`, `toast`, `used-space`, `waiting`, `work-steps`.
- **Reading and media**: `cited-answer`, `code-block`, `compare`, `film`, `gallery`, `glossary`, `handles`, `large-picture`, `machine-mark`, `picture-dictionary`, `picture-row`, `qr-code`, `questions`, `reader`, `scenes`, `stage`.
- **Music**: `bands`, `bloom`, `handpan`, `radar`, `step-grid`, `strip`, `touch-pad`.

`alert`, `card`, `danger`, `large-number`, `link`, `nothing-here`, `questions`, `radio`, `record-facts`, `row` and `state` have no script.

Themes to take: `academy`, `eightbit`, `esc`, `fantasy`, `grv`, `minimal`, `portfolio`, `ram`, `rcl`, `rdr`, `rlx`, `rstr`, `scifi`, `tube`, `wado`.

- `minimal`: black, white and one red, two sizes of type.
- `eightbit`: drawings on a grid of large pixels.
- `fantasy`: thick paper with pressed and cut forms, ink and thin brass, lit from behind.
- `scifi`: thin rings round one centre, blue at rest and red when on.
- `tube`: wire in space, drawn by one beam, in amber and burnt sienna.

The theme of a real app each:

- `academy`: A course site where each unit is a hill, each object a relief and each idea a figure.
- `esc`: A generative handpan that plays slow music for a break.
- `grv`: A phone groovebox: pick a vibe, switch sections, turn knobs while it plays.
- `portfolio`: The site that shows the work: one peak per project, one orange.
- `ram`: A planner for one day with four slots and no more.
- `rcl`: A map of linked notes: flat dots, thin lines and one red point.
- `rdr`: An instrument of turning rings and gliding chords that plays itself.
- `rlx`: An arcade by the sea with no words: two pixel games and a sunset.
- `rstr`: A phone app that makes posters inside the rules of design movements.
- `wado`: The handbook of a karate student: grades, kata, terms and drills.

A wrong name gets the list of that version as its answer.

## More components, an update, a check

```sh
python3 take.py slider sheet --into lib            # two more, at the version that you have
python3 take.py --drop slider --into lib           # one less
python3 take.py --check lib                        # is each file the one of the lock? No network
python3 take.py --into lib                         # all again, at the version that you have
```

**An update.** Get `take.py` of the new version first: an old one does not know the files that a new version brings. Then all that you have comes at that version:

```sh
curl -fsSO https://raw.githubusercontent.com/apcanario/armory/ui-v0.6.0/ui/take.py
python3 take.py --tag ui-v0.6.0 --into lib
```

- **An update** writes all files or none. Your version control shows which files are other ones. The markup in your page is yours, so no update touches it: when the markup of a component is another one, `take.py` says so. So commit `lib/` before you update, and see with `git diff lib/look/markup` what is new, often one class, and write that into your page. The [changelog](changes.md) says what else you must do.
- **One less** needs a hand in your page: take its markup and its `import` out too. An `import` of a file that is gone stops the whole script.
- **A file that was edited** stops everything: an update, one more component, another theme. `take.py` says its name. Delete that file and give the command again, or the last one of the list: then you have the file of the library.
- **The check** belongs in your tests, for example `"test": "python3 take.py --check lib"` in `package.json`, with `take.py` beside it: exit 1 when a file is another one.
- **Commit `lib/`** with your app. Keep your formatter and your linter out of it. On Windows write `lib/** -text` in `.gitattributes`, or Git changes the bytes.

**Another theme:** [Change the theme](themes.md#change-the-theme).

## By hand, with no Python

It works, and **there is no lock**: nothing tells you later which version you have, or that a file was changed. Write the version down yourself.

Take these files from `https://raw.githubusercontent.com/apcanario/armory/ui-v0.6.0/`. `tabs` and `handpan` stand for the component that you want:

1. `LICENSE`, `ui/lib/core.js` and `ui/lib/lib.css` to `lib/`.
2. For a standard component: `ui/lib/tabs.js` and its contract `ui/lib/parts/tabs.json` to `lib/`.
3. For an instrument: `handpan.js`, `handpan.css`, `handpan.json`, `frames.js` and `instruments.css` from `ui/lib/instruments/` to `lib/instruments/`.
4. The bare markup, to copy into your page: `ui/lib/parts/tabs.html` or `ui/lib/instruments/handpan.html`.

The page is the one of the first component, with `lib/lib.css` in the place of `lib/look/look.css`, and it needs no `data-cell`.

`ui/files.json` in the same place has the sha256 of each file under its name there: `shasum -a 256 lib/tabs.js` must give what stands beside `ui/lib/tabs.js`.

By hand you have the components with no theme, and you draw them yourself. In the contract, `states` has the selector of each state and `front_draws` what a drawing must show. With none, on and off look the same. A begin for the tabs:

```css
[data-el="tab"] { min-height: 44px; border: 0; background: none; font: inherit }
[data-el="tab"][aria-selected="true"] { font-weight: 700; box-shadow: inset 0 -3px }
[data-el="tab"]:focus-visible { outline: 3px solid }
```

A theme comes by hand too: [SKILL.md](SKILL.md) says which files.

## With a clone

```sh
git clone https://github.com/apcanario/armory
python3 armory/ui/take.py tabs --look minimal --into my-app/lib
```

The same command with no `--tag`. It takes the files of the newest commit, or of `--at <commit>`, and the lock names that commit.

## What `take.py` does on the network

It asks one host, `raw.githubusercontent.com`, over HTTPS: first for the list of files of the version, then for the files that you named. It sends nothing about you or your project. It compares each file with its sha256 in the list before it writes the first one. When a file is wrong, a download is cut, an address sends it to another place, or a name leaves the folder, it writes nothing and says why. If a version is another one than when you took it, it stops too.

What it cannot see: the list and the files come from the same place. If somebody takes over that place before your first take, the list is theirs as well. So read what comes in, as with any code of others.

`--from https://…` takes the files from a mirror of your own, which has them under `/<version>/`. The lock does not remember it: say it in each command.

## Browsers

|  | Chrome, Edge | Firefox | Safari, also on iOS |
|---|---|---|---|
| the components, with your own theme | 114 | 125 | 17.4 |
| with an instrument | 125 | 125 | 17.4 |
| with a theme to take | 125 | 128 | 17.4 |

These are the least versions that know all that the library needs, from the [browser data of MDN](https://github.com/mdn/browser-compat-data). They are not a test. The tests run in Chromium and, for the components and the themes, in WebKit, in the versions of that table. **Firefox and a real phone are not tested.** Each number with its reason: `ui/docs/data/browsers.json`.

## Access

For each component a table says what a test holds: contrast, the mark of the focus, the size of a target, less motion, the keys, and the rules of WCAG that a machine can read. It is `ui/docs/data/access.json`. **No person with a screen reader has tested any component yet**, and the table says that too.

Your words, your colours and the names that you give (`aria-label`) are yours to check.

## What the licence asks

MIT: use it, change it, sell what you make with it. One thing is asked: the text of the licence stays with the copy. `lib/LICENSE` is that text. A typeface has a licence of its own, in `lib/look/fonts/`: the same rule. A built file holds the components too, so publish the texts beside it: with Vite copy `lib/LICENSE` and the `.txt` files of `lib/look/fonts/` to `public/`, and again after another theme. Your app needs no line about the library on its screen.

## Who maintains it

One person, Pedro Canário, who uses it in his own apps. There is no company and no support contract. Questions and faults: [the issues](https://github.com/apcanario/armory/issues). Your copy does not change when the library does, and it goes on working if the library stops.

## What version 0 means

- A contract can change from one version to the next: an element, a state, an event or a key has another name. The changelog names each such change with what you must do.
- One number for the whole library, `ui-v0.x.y`, not one for each component. A tag never moves.
- Version 1 comes when a person outside has used a component and it worked, when the access table has no empty column for the instruments, and when the contracts did not break for two months.

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
