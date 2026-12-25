# Changelog

What is new for a person who uses the library, the newest version first. The form is [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), with one group more: **Breaks**, which says what you must do. [VERSIONS.md](VERSIONS.md) says what the numbers mean.

## [Unreleased]

## [0.1.0] - not published yet

The first version with a number.

### Added

- **{{parts}} standard parts.** To do and to choose: `button`, `link`, `choice`, `switch`, `slider`, `tabs`, `pager`, `disclosure`, `long-press`. For a form: `field`, `checkbox`, `radio`, `select`, `search`, `danger`. To say something: `alert`, `toast`, `sheet`. For lists and facts: `row`, `card`, `table`, `grouped-list`, `edit-list`, `tick-row`, `tiles`, `gallery`. For reading: `drawer`, `contents`, `reader`, `continue`, `wide`, `copy`, `theme`, `questions`. And `fit` and `hidden-controls`.
- **{{instruments}} parts that few kits have.** To play: `handpan`, `touch-pad`, `bands`, `dial`, `meter`, `step-grid`, `queued-switch`, `radar`, `bloom`, `strip`. To look at and to walk through: `sphere`, `sphere-swap`, `picked-card`, `thread`, `scenes`, `breath-ring`. To find and to read: `filter-rail`, `facets`, `find-all`, `glossary`, `picture-dictionary`, `trail-reader`, `cited-answer`, `line-in-place`, `language`, `film`. To do things in order: `task-cards`, `role-rows`, `ladder`, `work-steps`.
- **{{looks}} looks to take,** each in light and dark: `minimal`, `eightbit`, `fantasy`, `scifi`, `tube`. `starter` is a plain one, to begin a look of your own.
- **A contract and a guide for each part.** The contract is `<part>.json`: elements, states, events, keys, and what the part never does. The guide is `<part>.guide.json`: when to take it, when to take another one, what your page must bring, and its limits.
- **`take.py`** copies the parts that you name, with a look for them, from this folder, from a clone or from a tag. It writes a lock with a sha256 for each file, and `--check` says which file was changed.
- **{{engines}} engines,** modules with no drawing: {{enginenames}}.
- **The documentation:** a page for each part, live in each look, with a way from a need to a part, and the same as Markdown, JSON and `SKILL.md` for a coding agent.
- **Each look as one `DESIGN.md`,** the open format for agents: its colours, sizes and times, and how to use them.
- **A check for a look of your own,** with a recipe: `ui/front-check.mjs` finds words with too little contrast, a state that looks like another one, a target that is too small, and more, and it makes a page with a picture of each fault.

### Known limits

- No person has tested a part with a screen reader. The names, roles and states are tested by a machine.
- Not tested: Firefox, a real phone, Safari itself. The tests run in Chromium, and for the parts and looks also in WebKit, on which Safari is built.
- `choice` and `switch` send nothing with a form. In a form take `radio` or `checkbox`.
- A look is drawn for the number of things in its demo. A fourth tab breaks the row of three.
- There are no types for TypeScript.

### Breaks

For a person who copied parts from [apcanario/toolkit](https://github.com/apcanario/toolkit) before there was a version:

- `noThrow` is not in `core.js` any more. Write `import { noThrow } from './strokes.js'`, and take `strokes`.
- `entry` is not in `core.js` any more. It is in `entry.js`, which comes with `field` and `select`.
- Take all your parts again in one call, so that they are of one version: `python3 take.py --into lib`.
