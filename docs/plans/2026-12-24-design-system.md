# Plan: the library as a public design system, with a guide for each part and a way to make a look

Date: 2026-12-24. Status: a plan. No code is changed and nothing is installed. The plan tests a proposal of five points (part 0). Numbers of this repo are of `main` at 960ff7c. Facts of other systems are from their repos, read on this date. Most of their doc sites were blocked (part 10).

## For Pedro

1. **The proposal holds, with five changes.** The guide is a file of its own and does not say again what the contract says. Each line of advice names its source. The form is fixed before I7 writes its first guide. Theming is a recipe, a starter look and a check, not a builder. The parts that exist need two sessions, not one.
2. **The systems that give advice put the same five things on a page:** what it is for, when to use it, when not and which other part then, a live example with code, keys and access. Carbon, Polaris, Primer and Spectrum name the other part. I found no data on which sections people read.
3. **The guide is `<part>.guide.json`** (part 2), one for each contract. A check fails on a part with no guide, on an "instead" that names nothing, and on a line with no source. The source rule is yours: "don't just guess".
4. **For coding agents the contract and the guide are the product already.** The others add an `llms.txt`, each page as Markdown, a skill file, and an MCP server. I think we take the first three and no server: three files that the build writes, against a service that must run.
5. **A look here is about 30 files, not six choices.** Radix makes a theme from six settings because its structure is fixed. Ours is not, and that is the point of it. So: no theme builder. A new look starts from a plain starter look, follows a recipe, and the front check says when it is complete.
6. **Install: copy with a lock stays the one way.** `take.py` learns to bring the contract and the guide, and to fetch from a tag with no clone. The library gets a version of its own and its own changelog. No npm package now.
7. **A stranger meets eight holes** (part 5). The three large ones: `choice` and `switch` send nothing with a form; the looks are not tested from right to left; no person with a screen reader has tested any part.
8. **Beside Carbon and Material, as a kit: not yet, and maybe never.** They have tables, menus, date pickers; we have twelve standard parts. What we have, and what I did not find in the seven systems read: instruments with one fixed way to play them, in many looks, with keys and a screen reader name. That is the public claim, as version 0.
9. **Rights: no blocker found.** All typefaces have their licence beside them. The app looks are public under MIT today, because this repo is. I think the app looks are shown as examples, and the playground looks and the starter are what a person takes.
10. **Five steps, about 11 sessions. The smallest version worth showing is the first three, 5 sessions:** each part with its guide, live in all looks, and "which part do I need?". Five questions for you are in part 9.

## 0. The proposal, and the verdict on each point

| Point of the proposal | Verdict | Change |
|---|---|---|
| 1. Each new part brings its guide as data beside the contract, with a check | **yes** | a file of its own, `<part>.guide.json`. It holds no keys, states or events: the page reads those from the contract. Each line of advice names its source |
| 2. One session writes the guides of the parts that exist | **yes, two sessions** | one for the 12 standard parts, one for the instruments. A fresh reader checks each guide against the source lines. The standard parts are not the public claim, but the agents of our own apps read their guides each day |
| 3. A site is generated from contract, guide and looks | **yes** | it also writes the files for agents. It is built here, on the functions of "A site with a frame of its own" in `ui/lib/README.md` |
| 4. Theming is a product of its own | **yes, but not as a builder** | a starter look, a recipe and the front check for one folder |
| 5. The site comes after the second batch of new parts (I8) | **yes for the site, no for the form** | the site (DS-3) runs beside I9, so it comes after I8 as proposed. The form does not wait: I7 writes its guides in the form of part 2, and the check (DS-1) follows when I6 is merged |

## 1. What the others put on the page of one part

Read in the docs source of each repo. Slider and tabs in each.

| System | The page of one part | "Which one do I need?" |
|---|---|---|
| Carbon | four tabs: Usage, Style, Code, Accessibility. Usage has Overview (When to use, When not to use, Variants), Formatting (anatomy), Content, Behaviors, Interactions, Related | "When not to use" names the other part: "use content switcher instead". "Related" has "Content switcher versus tabs". Pattern pages (forms, dialog, filtering) |
| Material (web) | Usage, Theming (tokens), API; tabs has Accessibility, slider does not. The design site was blocked | a "Types" part in each page. No chooser in the repo |
| Polaris | examples, props, Best practices, Content guidelines with Do and Don't, Related components, Accessibility | one line: "To collect a number value as a text input, use the text field component". Pattern pages |
| Primer | Usage, Anatomy, Layout, Accessibility, Related links; Do and Don't boxes; a status and a date of the access review for each part | "Toggle switch vs checkbox"; "When to use a data table" and "When to use something else"; a decision picture for tabbed navigation |
| Spectrum | Anatomy, Component options, States, Behaviors, Usage guidelines, Internationalization (RTL), Keyboard interactions, WCAG | a decision list by task, made for agents: "Use Picker when typing to search is not important. Use ComboBox when the user should type to filter" |
| Radix primitives | Anatomy, API Reference, Examples, Accessibility (Keyboard Interactions), Caveats | none: it is behaviour only |
| shadcn | Installation, Usage, variants, RTL, API Reference | none |
| Web Awesome | Examples by hand; the rest is generated from a manifest: Slots, Attributes, Events, CSS parts, SSR | none |

**What this means for us.**
- The five things of point 2 are on the pages of Carbon, Polaris, Primer and Spectrum. They are the frame of our page.
- The three that give behaviour or code only (Radix, shadcn, Web Awesome) have no "when to use" in what I read. Our library is behaviour too, so advice in data would set it apart from them.
- "When not" is useful only with the name of the other part. So `instead` is a field, and the check reads it.
- Do and Don't pairs are about words (Polaris) and layout (Primer). Our looks own the layout. So our examples are about use and words, not about drawing.
- **Which parts of a page do people use? No hard data found.** The survey hosts were blocked. One statement of a team, from a search summary only: people copy the code examples as a start. So each guide has a first example that works when it is copied.

## 2. The guide as data

### The form

One file for each contract, beside it: `ui/lib/parts/<part>.guide.json`, or `ui/lib/instruments/<part>.guide.json`. Today that is 16 guides: 12 standard parts and 4 instrument contracts (handpan, touch-pad, dial, meter). A contract with more than one layout (the harmony pad is a touch pad with lanes; the number and the fader are layouts of the dial) names each in `forms`, so that "which part do I need?" can send a person to `dial:fader`.

| Key | What it holds | Who reads it |
|---|---|---|
| `is` | one sentence: what it is for | the index, a card, an agent that chooses |
| `forms` | optional. A list of `{name, is}` for each layout of the contract | the index; `instead` can name `part:form` |
| `use_when` | a list of `{say, seen}`: a case, and where it is so | person, agent |
| `not_when` | a list of `{say, instead, why}`. `instead` is a part, `part:form`, `native:<element>`, or `none` | the "which part" page is made from this |
| `app_gives` | what the app must bring: a name, the words, the sound, the data | an agent that writes the app |
| `words` | rules for the text: how long, which form, who writes it | person |
| `examples` | a list of `{name, good, markup, why}`. The first is good and works when it is copied. `markup` is a file beside the guide | page (live in each look), agent |
| `access` | what a person with a screen reader or less motion gets, and what the app must do for it. No key names: the contract has them | person, the access statement |
| `limits` | known holes of this part (part 5) | person, agent |
| `related` | names of other parts | index |
| `status` | `{state, since, reviewed}`: `trial`, `stable` or `leaving`; the commit it came in; the date when a person tested it with a screen reader, or `null` | index, changelog, the access table |

**What `seen` may be:** a file of a public app with its commit; a line of a plan in this repo that counted the apps; a pattern of WAI-ARIA. The contract of the part is not a source: it says what the part does, not that anybody needed it.

**Not in the guide:** elements, states, events, keys, calls, what a look draws, what the library never does. The contract has them, a test holds them, and the page and the agent read them there. A fact in two files goes wrong in one.

**Why a file of its own and not a field in the contract:** the contract changes when the code changes; the guide changes when we learn.

**Precedent, read today.** Spectrum's design data has one JSON for each component with `documentBlocks` of type `purpose` and `guideline`, `anatomy`, `states`, `accessibility` (role, keys, WCAG criteria), and a folder of `relationships` (its content was not read). Primer has `<Component>.docs.json` with `status` and `a11yReviewed` (a date). In the files read, "not this, but that" is prose.

### The check

`ui/guide-check.mjs`, in CI. Rules 1 to 4, 6 and 7 read files only. Rule 5 is one more test in the Playwright run that exists. It fails when:
1. a contract has no guide (a list of known gaps, as `ui/front-known.json`, is empty after step DS-2);
2. `instead` or `related` names a part or a form that is not there;
3. a `use_when` has no `seen`; or `seen` names a repo that is not in the list of public repos, or names no commit; or `seen` is the part's own contract. The check reads the form of the line. That the line is true is the work of the fresh reader in DS-2;
4. the guide has a key that the contract owns (`keys`, `states`, `events`), or its text names a key of the keyboard (Arrow, Enter, Space, Tab, Home, End);
5. an example, good or bad, does not mount, or lacks an element that the contract does not call optional;
6. `is` is longer than 140 characters, or the first example is not a good one;
7. no other guide names the part in `instead` or `related`: nobody can find it.

### Worked example: tabs (a standard part)

```json
{
  "part": "tabs",
  "is": "Two or more views of the same thing, one at a time, in one place of the page.",
  "use_when": [
    { "say": "the views are equal in weight and a person goes back and forth", "seen": "docs/plans/2026-12-22-ui-library.md, part 3, row 5: rdr, ram, grv and rstr have tabs" }
  ],
  "not_when": [
    { "say": "each view is a page with its own address", "instead": "native:a", "why": "the library never changes the address; a row of links in a nav does" },
    { "say": "the content of a view must load when it is chosen", "instead": "none", "why": "the library never loads the content of a panel: the app does it in its listener, or the views are pages" },
    { "say": "it sets a value and shows no panel", "instead": "choice", "why": "one of many with no panel is a radio group" },
    { "say": "the steps come in an order", "instead": "pager", "why": "tabs say that any order is right" },
    { "say": "one block opens and closes", "instead": "disclosure", "why": "tabs always show one panel" },
    { "say": "the names do not fit in one row at 320 px", "instead": "native:select", "why": "the part has no way to scroll or fold a row; the rule `fit` of the front check fails the look" }
  ],
  "app_gives": ["a name for the group (aria-label)", "for each tab the id of its panel", "which tab is chosen at the start, and `hidden` on the other panels"],
  "words": ["one or two words for a tab, a noun, no verb", "no number in the name: write the count in the panel"],
  "examples": [
    { "name": "three views", "good": true, "markup": "tabs.html", "why": "equal views, short names" },
    { "name": "tabs as a menu", "good": false, "markup": "tabs.bad-menu.html", "why": "each tab opens another page: these are links" }
  ],
  "access": ["the keyboard stops one time at the group, and the choice shows its panel at once", "the panel has the name of its tab", "an app that draws the state itself (data-controlled) writes the roles too"],
  "limits": ["before the script runs the tabs are buttons with no role (part 5, no script)", "the looks are not tested from right to left"],
  "related": ["choice", "pager", "disclosure"],
  "status": { "state": "stable", "since": "<commit>", "reviewed": null }
}
```

DS-2 replaces the plan line in `seen` with the file and line of each app.

### Worked example: the handpan (a part that nobody else has)

```json
{
  "part": "handpan",
  "is": "A round instrument, one field in the middle and a ring of fields round it, that a person hits to play the notes of one scale.",
  "use_when": [
    { "say": "a person plays notes by hand, and each note has a name", "seen": "esc engine/main.js: buildPan(), at 93614ef" },
    { "say": "the app plays too, and shows its notes on the same fields", "seen": "esc engine/main.js: flash(), at 93614ef" }
  ],
  "not_when": [
    { "say": "a person sets a value", "instead": "dial", "why": "a hit has no value that stays" },
    { "say": "a person drags for two values at once", "instead": "touch-pad", "why": "a field says where a hit landed; it holds no value that stays" },
    { "say": "the fields are choices of a form", "instead": "choice", "why": "a hit is not a choice: nothing stays chosen" },
    { "say": "the scale has more notes than fit in one ring at 48 px each", "instead": "none", "why": "the layout is one ring round one centre; a keyboard is another part, and the library does not have it" }
  ],
  "app_gives": [
    "the sound: the library makes none. In the listener of partchange, play the note of e.detail.value at e.detail.strength",
    "the notes, low to high, as buttons with a value and a name",
    "a name for the instrument with its scale",
    "aria-keyshortcuts on a field, when a key of its own hits it",
    "a way to start the sound on the first touch (engines/sound-start)"
  ],
  "words": ["a field has the name of its note and its octave: they are what a screen reader says", "no word in a field other than its name"],
  "examples": [
    { "name": "nine notes with a tone for each", "good": true, "markup": "handpan.sound.html", "why": "the bare markup and some lines that make a tone: it sounds when it is copied" },
    { "name": "a number pad made of a handpan", "good": false, "markup": "handpan.bad-numbers.html", "why": "nine round buttons are not a handpan: a form wants a field" }
  ],
  "access": [
    "each field is a native button with its note as its name, so a switch or a screen reader can play it",
    "the keyboard stops one time at the instrument, and plays all of it",
    "with less motion nothing goes from place to place; a hit is light only",
    "not tested: a person who plays it with a screen reader on a phone, where a tap is two taps"
  ],
  "limits": ["no sound of its own", "a field is 48 px or more: the pan needs a place of 288 by 340 px", "the delay of the sound on a phone is the app's and is not measured here"],
  "related": ["touch-pad", "dial"],
  "status": { "state": "trial", "since": "<commit>", "reviewed": null }
}
```

The two `seen` lines come from the `source` line of the contract. DS-2 confirms each against the app.

The handpan shows why the form works for a part with no peer: `app_gives` and the first example do the work that a page of prose does in Carbon. A stranger who copies the bare markup of today gets a silent pan and no word on why.

### What the others give to agents today

| System | What it ships | Read in |
|---|---|---|
| Carbon | `llms.txt` (a list of links by group); an MCP server in public preview, hosted, with sign-in, four search tools; a skill | carbon-website `static/llms.txt`; carbon-mcp README |
| Primer | `components.json` in the package; Markdown docs built for agents; an MCP server with 20 tools (`get_component`, `get_component_usage_guidelines`, `lint_css` and more); `llms.txt` for each component | primer/react `packages/mcp/src/server.ts` |
| Spectrum | agent skills with a decision tree of components; MCP servers for docs and for design data (offline); each page as `.md`; `llms.txt` in each package | react-spectrum `pages/s2/ai.mdx`; spectrum-design-data |
| shadcn | the registry (one JSON for each item: files, dependencies, CSS variables, docs); an MCP server over any registry; a skill; `llms.txt` | `public/schema/registry-item.json`; `packages/shadcn/src/mcp/index.ts` |
| Web Awesome | `llms.txt` with the full API and agent skills, both written by each build into the package | `docs/docs/ai/` |
| Material (web) | a custom elements manifest only | `custom-elements.json` in the package |
| Radix | nothing found | - |

**For us: three files that the build writes, and no server.**
1. `llms.txt` at the root of the site: the list of parts with the `is` line of each, and links.
2. Each page as Markdown at the same address with `.md`, and `parts.json`: all contracts and guides in one file.
3. One skill file: how to choose a part (made from `not_when`), how to take it, how to draw a look, how to run the checks.

An MCP server is a service to run and to keep safe, for what three static files do. It lost. We look at it again when a person outside asks for one.

**Lost too: the custom elements manifest.** Our parts are not custom elements: they are `data-part` on native elements. The manifest has no place for "what a look must draw" or "what the library never does". Our contract says more.

## 3. Theming for strangers

### How the others do it

| System | A theme is | Made by | What a theme cannot change |
|---|---|---|---|
| Material | tokens in three tiers (reference, system, component) as custom properties | the Theme Builder: one source colour or a picture gives all colour roles | structure. Spacing and motion tokens are not in the web components |
| Carbon | four themes; a custom one is a Sass map of role tokens over a base theme; four layers | by hand | structure. No check for a custom theme is described |
| Primer | base, functional and component tokens; nine colour modes, with high contrast and three for colour blindness | by hand; a custom theme "may break" when a key is missing | structure |
| Radix Themes | six settings: accent colour, gray colour, radius, scaling, panel background, appearance | a playground on the site | "relatively closed": only what the settings allow |
| shadcn | CSS variables and a base colour; five "styles" that rewrite the component code | a builder page that gives a preset | nothing: the code is yours |
| Web Awesome | a CSS file of custom properties; parts and states for the rest | a builder, for paying users | structure |
| Spectrum | system, colour, scale | not made by strangers: "colors and internal padding cannot be customized" | nearly all |

Each of them fixes the structure and lets a theme change values. Only shadcn changes structure, and it does so by giving a second copy of the code.

### What a look is here

A look is a folder. Counted in `ui/fronts/esc/` and `ui/concepts/minimal/`:

| File | esc | minimal |
|---|---|---|
| `design/tokens.json` | 117 tokens | 21 tokens |
| `roles.json` | 4 roles: ground, text, accent, line | the same |
| `components.css` | 291 lines | 164 lines |
| `markup/<part>.html` | 12 files | 12 files |
| `instruments/` | 13 files | 13 files |
| `app.toml`, `fonts/` with licences | yes | yes |

So the answer to "the smallest set of decisions that makes a complete new look" has two levels, and they are two different things:

**Level 1, a new tint of a look that exists: five decisions.** Ground, text, accent, line (the four roles of `roles.json`), and one typeface. The token file changes, the folder stays. The check is contrast and `mode`. This is what the builders of the others do. It is small. The result is the old look in new colours.

**Level 2, a new look: about twelve decisions, then the drawing.** (1 to 4) the four roles in both modes; (5) the faces and the scale of sizes; (6) the unit of space; (7) the corner; (8) the line: weight and where it stands; (9) depth: flat, shadow or layers; (10) how "chosen" shows beside colour; (11) how a hit and a press show, and what moves; (12) the material of the instruments. Then `components.css`, the markup of 12 parts, and the 13 instrument files are drawn from these. No tool makes that step: a person or an agent does, and the check judges it. The minimal look shows the floor: 21 tokens, 164 lines.

### The product

1. **A starter look**, `ui/concepts/starter/`: complete, plain, with a comment at each decision. A new look is a copy of it. (The gallery has a bare page today, `ui/gallery/plain.html`; it is not a look that passes the check.)
2. **The recipe**, one page: the twelve decisions in order, the rules of `ui/lib/README.md` ("Add a front end") in the order that a person needs them, and the rule of the instruments: the places and the gestures belong to the part.
3. **The front check for one folder of a stranger.** Today it needs Node 22, Python 3.11 and Chromium, and it compares a look with its neighbours in the same folder.

### What the front check must add

| Gap today | What to add |
|---|---|
| it reads the 12 parts; the instruments have tests of their own (`lib-handpan.spec.ts`, `lib-pads.spec.ts`, `lib-dial.spec.ts`) that know the looks of this repo | the same rules for a folder from outside: same places to 2 %, no box that changes, how much a hit may change, no layout of a target in the look |
| `alike` compares with the looks beside it | for a stranger: against the shipped looks, so that a copy of the starter with new colours is named a tint and not a look |
| "It does not see: WebKit" | one run in WebKit |
| a line of faults in a terminal | one page with a picture of each fault |
| no check of the fonts | each face has its licence file. A subset of a face with a reserved name has a note that says where it comes from |
| no run from right to left, no long words | one run with `dir="rtl"` and one with words that are 40 % longer (part 5) |
| `front-known.json` is the list of this repo | a stranger starts with an empty list |

**Lost: a theme builder.** For level 1 it is a week of work that gives what a text editor and the contrast check give. For level 2 it cannot exist. If visitors ask for it later, it is a page over the starter look.

**Tokens in tiers.** The Design Tokens format 2025.10 has a resolver module with sets and modifiers for light, dark and high contrast. Our looks keep their own token names (decision of 22 December: "centralise the management, not the values"), and `roles.json` is the one shared tier, four names. I think that stays: a second shared tier would make the looks more alike. The recipe may ask for two more roles when the instruments need them (a second accent, a colour for "off").

## 4. Install and trust

**The four ways, and the verdict.**

| Way | Who does it | Verdict |
|---|---|---|
| Copy with a lock (`ui/take.py`: files of one commit, a sha256 for each, `--check` names a file edited by hand) | this repo | **stays, the one way** |
| An npm package | Carbon, Primer, Material, Radix, Web Awesome | **not now.** A publish adds a token to guard. A package hides the files: a person does not see what changed, and the lock is the point. The parts are 8.3 kB (gzip, 10 parts with core and CSS, measured today) |
| A registry in the shadcn form | shadcn: "open code", any framework, a third party can host one; pinned by a git ref | **later, as a second door.** A build step could write our parts as registry items, and the shadcn tool and its MCP server would then read them. It has no lock and no hash, so it is not the first way |
| A copy by hand from the site | anybody | it works today; the page of a part shows the files |

**What `take.py` needs for a stranger.** Today it reads a clone of this repo (`git show` of a commit) and takes `.js` and `.css` only. Two things are new, both in DS-5. (1) It brings `<part>.json` and `<part>.guide.json` too, so the agent of the app has them; they go into the lock, and an app's lock changes at its next take, not before. (2) It fetches from a tag over HTTPS. For that the build writes one list of files with their hashes for each tag, because there is no clone to ask. A person with no Python copies by hand and has no lock; the page says so.

**Versions.** Today the app's lock names a commit, and the changelog of the library says "(no version)" for each step. That is right for our apps and too little for a stranger. So:
- one version for the whole library, not for each part (rule 4 of the engines says the same), as a tag `ui-v0.x.y`. The tags `v0.28.1` of today are of the whole toolkit: they move for the gate and the guard, which a person who took a slider does not care about;
- it stays at 0 until part 6 says otherwise; 0 means: a contract can change;
- a change of `elements`, `states`, `events` or `keys` of a contract is a breaking change, and CI names it by comparing the contract with the last tag;
- `ui/CHANGELOG.md` for the library alone, with one line for a person who took a part: what to do.

**Browser support: a table from the tests, not a promise.** Tested today: Chromium in each run; WebKit when `UI_WEBKIT=1`, for the library and the switchboard, not for the front check. Not tested: Firefox. The library stands on native `dialog`, popover, `details`, and `closedby`; the looks use container queries and `@property`. Step DS-5 writes the least version of each browser from browser-compat-data, and adds Firefox to the run or says "not tested".

**An access statement that is tested.** Carbon's is the model: for each part four columns (default state, advanced states, keys, screen reader) and five marks, of which one is "not tested"; automated tests on each change, and tests by a person with three named screen readers. Ours, made by the build from the tests:

| Column | From |
|---|---|
| contrast, focus mark, hit size, less motion, for each look and mode | the front check |
| keys | the tests of each part against the `keys` of its contract |
| WCAG 2.2 A and AA by machine | axe: today on button, field, tabs, the page of one look, and the instruments (`ui/tests/board.spec.ts`, `board-instruments.spec.ts`); to add for the other nine parts |
| a screen reader, by a person | **nobody yet, and no step of this plan does it.** The column says "not tested" until a person does it; the date goes into `status.reviewed` of the guide |

A table with one empty column says more than the word "accessible". Primer writes the date of its review in data (`a11yReviewed`); `status.reviewed` is the same.

**Licence and maintainer.** MIT, one maintainer, said on the first page. This repo vets an outside tool by its maintainer, its licence and its source. A stranger will vet us the same way, so the site shows what a careful person asks: who, which licence, the date of the last release, the tests, and that a copy cannot change under them.

## 5. The holes that a stranger meets

| Hole | What is there | What is missing | Where it goes |
|---|---|---|---|
| **Forms** | `field` uses the browser's validity | `choice` and `switch` are buttons: they send nothing with a form. No select, no checkbox as a native input, no date | `limits` now; a hidden input option in a later step; native select is batch 5 of the components plan |
| **Right to left** | the arrow keys turn (`core.js:71`); the slider is the native range | the looks: 503 lines with a physical side (`left:`, `right:`, `margin-left` and so on) against 34 with a logical one, by a text search of the CSS of all looks, their instruments and the library; no test with `dir="rtl"`; the pads and the dial are not looked at | the new run of the front check; `limits` until then |
| **Languages** | the library has no word of its own: all words are the app's | the font files are Latin subsets; `data-text="{at} of {count}"` knows no plural and no number format; the `fit` rule reads the short English words of the demo | the recipe says how to add a subset; the guide says "write the output yourself" for other languages; the run with long words |
| **Dates** | - | no date part at all | not planned. The guide of `field` says: the native date input |
| **No script, and a server** | the markup is HTML, so any server can write it; nothing hydrates | the roles come at `mount()`: before it, tabs are buttons and all panels show unless the app wrote `hidden`. The build can dress the markup (`board_still.py`), but only for the gallery, in Python | `limits`; the example of each part is written in its dressed state |
| **Frameworks** | `data-controlled` for an app that draws the state itself (Preact, React) | no types: the `detail` of `partchange` is prose in the contract; no wrapper; no example in a framework | `limits`. Types from the contract and an example in a framework are not in this plan |
| **Instruments make no sound** | by rule: the library never makes a sound | a stranger gets a silent handpan | `app_gives` and the first example of each instrument |
| **Browsers and people** | Chromium, WebKit on demand | Firefox; a real phone; a person with a screen reader | part 4 |

None of these stops the site. Each stands in `limits` of its part from the first day. The Web Awesome docs say of their own parts that they are "NOT meant to fully work without JavaScript": to say a limit is normal.

## 6. Is it worth a public release beside Carbon and Material?

**As a kit of standard parts: no.** Twelve parts, one maintainer, no table, no menu, no combobox, no date picker, no tooltip. A team that needs those takes Carbon, Primer or React Aria, and is right. React Aria alone has strings in over 30 languages, 13 calendars, and tests with four screen readers. We do not get there and should not try.

**What it has that I did not find in what I read of the seven systems** (their component pages for slider and tabs, their repos, not each full list):
1. **Parts to play:** handpan, touch pad, harmony pad, dial, number to drag, fader, meter; step grid and queued switch are next (I6), then the data sphere and the thread (I7). Each has live native elements under the drawing, so a finger, a key and a screen reader use the same box. The usual way is a canvas with its own hit test.
2. **The rule "the UX is the same always, the UI adapts", held by tests:** the same places in all looks to 2 %, a target that never moves, a hit that stays quiet with five fingers.
3. **A look is a folder and a check says when it is complete.** In the pages read, no system describes a check for a theme that a stranger made. Primer says a custom theme "may break".
4. **The contract says what the library never does.** For an agent that is the most useful line.

Your sentence of 23 December is the claim: "people with non standard needs are covered". It is true for a person who builds a music toy, a mixer, a lesson, a small synth, and wants it to work with keys and in their own look.

**What the claim does not cover.** I did not read the full component list of each system, and I did not search for small libraries of audio controls: there may be one with a dial and a fader. No stranger has used a part. Seven instruments are a start, not a cover. So: **not yet a release. A public version 0**, with the word "trial" on each instrument, and the claim in one line: *parts that no standard kit has, each in many looks.* It becomes 1.0 when three things are true: one person outside has taken a part and it worked; the access table has no empty column for the instruments; the contracts did not break for two months.

**The standard twelve are not the product.** They are there so that an instrument has a page to live in. The site says so, and sends a person who needs a table to the others by name.

## 7. Rights

| Thing | State today | Risk | Do |
|---|---|---|---|
| **Typefaces** | each look has its files and the licence beside them: all SIL Open Font License, and the four 8-bit faces drawn for this repo (MIT) | the files are Latin subsets. Two faces name a reserved font name in their licence (Marcellus, Encode Sans); a changed font may not keep a reserved name. Subsets from the common font packages are normal use, but I did not check their source | DS-5: write for each face where the subset comes from; if one was cut here, take the file of the font project, or rename it |
| **Icons** | grv and rstr: Material Symbols, Apache 2.0, with a notice. academy: seven drawings after icons under CC BY 3.0, each with its credit in `data-credit` | CC BY needs the credit where the drawing goes. It travels in the markup; a person who copies only the CSS loses nothing, a person who redraws the markup must keep it | the recipe says it; the check asks for `data-credit` where the source has it |
| **The app looks** (esc, ram, rdr, rstr, grv, rlx, wado, academy, portfolio, rcl) | public under MIT today, because this repo is | they are out already. The open point is if we offer them. A person may make an app that looks like esc | question 2 |
| **The look of the karate handbook** | the folder has the look only: `app.toml` says that the photos and the drawings of the kata are not shown | the content of the handbook (pictures, texts of others) is not in the look. The name of the style is the name of a martial art, not ours to give or keep | keep the content out, as today. The look is named `wado`, with the line that it is the look of one handbook, not of the style |
| **The Academy look** | the look and the seven drawings | "Academy" is a common word; no mark was checked | the same |
| **The playground looks** | drawn for this repo; the rule was "nothing that belongs to a known game, film, book or brand" | a look can be near a film or a game in mood and copy nothing. A public text that names a film as the model would still invite the question | no public text names a film, a game or a brand as the model of a look |
| **The names of the others** | this plan and the site name Carbon, Material and more | to name a product in order to compare is normal. A logo or a page that looks like theirs is not | words only, no logo |
| **The name of our system** | none yet; the folder is `ui/` of `toolkit` | a name that a product has already | question 5 |

No blocker. Not legal advice: nobody with that job has read this.

## 8. The plan

Five steps. A session is one run with one pull request. "Top" is the strongest model, "standard" the usual one for building.

| Step | What | Sessions, model | Touches | Beside what |
|---|---|---|---|---|
| **DS-1** (done, 2026-12-24) | the guide form: schema, `ui/guide-check.mjs` with a list of known gaps, the two guides of part 2 with their example files | 1, standard | new files in `ui/lib/` and `ui/`; one test more; CI | starts when I6 (pull request 67) is merged; runs beside I7 |
| **DS-2** | the guides of the parts that exist: (a) the 12 standard parts, (b) the instruments. Each line has its source. A fresh reader checks each guide against its source, and tries to choose a part from `not_when` alone | 2: standard for (a), top for (b), where there is no other system to learn from | only new `*.guide.json` and example files | beside I8. No other session edits these files |
| **DS-3** | the site, in the portfolio (`/systems/`), built here and taken by its pin: a page for each part (live in all looks, from the switchboard functions), "which part do I need?" from `not_when`, foundations, install, limits; and `llms.txt`, the `.md` twins, `parts.json`, the skill file | 2, standard | a new folder (`ui/docs/`), which calls `board_build`; no Pages workflow. The portfolio changes its pin and shows it | beside I9. It reads the gallery and does not change it |
| **DS-4** | theming: the starter look, the recipe, the front check for one folder from outside with the seven additions of part 3 | 4, standard; top for the starter look | `ui/front-check*`, `ui/concepts/starter/` | **not beside** a batch that adds a rule to the front check: between two batches |
| **DS-5** | the release as version 0: `take.py` brings contract and guide and fetches from a tag; `ui-v0.x.y` and `ui/CHANGELOG.md`; the breaking-change check; the browser table, with Firefox in the run or "not tested"; the access table; where each font subset comes from; the name | 2, standard, and your answers | `ui/take.py`, CI, the site | after DS-3; before or after DS-4 |

**Pedro's answers, 24 December: go for all five steps.** DS-2 and DS-3 start when the first app runs completely on the library.

**What DS-1 changed in the form** (part 2 is the plan; `ui/guide.schema.json` and `ui/guide.md` are the form now):
- An example is a whole piece: its styles, its markup and the script that mounts it. So the first one works when it is copied. The bare markup of a part does nothing alone. The names are `<part>.<name>.html`.
- Rule 7 (nobody can find the part) is a note while the list of known gaps has a name in it, and a fault when it is empty: with 16 guides missing, no part could pass.
- `instead` can name a form only when the guide of that part has it. `native:` can say a type: `native:input[type=date]`.
- Two `seen` lines of the examples were not true and are corrected: groovebox has a `nav` and no tabs with a role; in esc only the low note of the pan has a name.
- A case that only an app shows that is not public: a line in a plan here, with no name of the app, is its source.

**About 11 sessions.** It is an estimate. DS-4 is the least sure: seven additions to a check, one look and one page.

**The smallest version worth showing: DS-1, DS-2, DS-3. Five sessions.** A person opens a page, reads in one line what the handpan is for, sees when not to take it and what then, plays it in fourteen looks, and copies an example that sounds. An agent reads `parts.json` and chooses a part. No theming recipe, no version, the word "trial" on top.

**Against the work that runs now.**
- I6 closes: nothing of this plan touches it.
- I7 to I11 are the next batches of new parts (the data sphere and the thread first). They are newer than `docs/plans/2026-12-23-components.md`, which stops at batch 15 of its own order and does not have them. Each new part brings its guide. A batch that runs before DS-1 is merged writes its guides in the form of part 2, and the check comes after: nothing is written twice.
- TPL-1 (`template/`): no file in common. One link: the template asks for "one of the looks in `ui/`"; when the starter look exists, it is the answer for "none of them".
- The conversions of the apps: no link. A converted app is a source for `seen`.

**Not in this plan, on purpose** ("keep the backlog tight"): an MCP server, an npm package, a theme builder, wrappers for React, types from the contract, a Figma file, a search on the site, a second language of the docs. Each comes back when a person outside asks for it.

**How it can fail.**
- The guides become filler ("use tabs to switch views"). The source rule and the fresh reader are against it. If a guide of DS-2 has three lines with no real source, the part has too little use to advise on: it says so and stays `trial`.
- The site shows fourteen looks and nobody understands what to take. Question 2 is against it.
- The form is wrong for the sphere. Then I7 says where, and the schema changes before DS-2 writes sixteen guides in it. That is why the form does not wait.

**Work with no owner in this plan:** the test with a screen reader by a person; the first person outside who takes a part. Both are conditions of 1.0 (part 6), not of version 0.

## 9. Questions for Pedro

**Answered on 24 December.** Go for all five steps.
1. The site lives in the portfolio (`/systems/`), built here and taken by its pin, as the switchboard is. Not at an address of its own.
2. to 5. As recommended: the four playground looks and the starter are to take, the app looks are examples; the claim is "parts that no standard kit has, each in many looks", as version 0; the form is fixed now; the name comes at DS-5.

Steps DS-2 and DS-3 start when the first app runs completely on the library. The questions, as they were asked:

1. **Where does the site live?** I think at its own address, built from this repo (GitHub Pages of the toolkit), and the portfolio page of the systems links to it. A stranger looks for the docs where the code is. The text of the portfolio is your voice; the text of a part is not. A version of the docs then belongs to a tag of the code. The other way: pages inside the portfolio.
2. **Which looks does a person take?** I think the four playground looks and the starter are offered to take; the ten app looks are shown as examples, with the line "the look of a real app". Your apps keep their face. Fourteen choices are too many for a first visit. They are MIT in any case, so this is about what we say, not about what is allowed. The other way: all fourteen.
3. **The public claim: "parts that no standard kit has, each in many looks", as version 0, and not "a design system like Carbon"?** I think yes. It is true today. It does not invite a count of parts that we lose. It can grow into the larger word later.
4. **The guide form is fixed now: I7 writes its guides in the form of part 2, and DS-1 starts when I6 is merged?** I think yes. The sphere is the hardest part and tests the form first, before sixteen guides are written in it. A guide with no form is written again. DS-1 is one session and new files only. The other way: the form comes with the site, after I8.
5. **The name.** I think you decide it at DS-5 and not now: I bring three names then, each checked against npm, GitHub and a web search. Nothing before DS-5 needs it. A name that is chosen today is chosen before the claim is tested. The other way: you have one already, then say it.

## 10. Not verified

- **Blocked hosts, so the live pages were not read:** carbondesignsystem.com, m3.material.io, polaris.shopify.com, shopify.dev, primer.style, spectrum.adobe.com, react-spectrum.adobe.com, radix-ui.com, ui.shadcn.com, webawesome.com, llmstxt.org, designtokens.org, storybook.js.org, w3.org, zeroheight.com, nngroup.com. The facts of part 1 to 4 come from the docs source in each repo. A heading that the site's layout adds can differ.
- Carbon's docs repo says that the site moved to another system and that the repo is an archive (last commit 30 September 2026): the live pages may differ. Nothing of the Material design site was read: only the web components repo, which says it is in maintenance mode.
- If the `llms.txt` and `.md` addresses of the others answer: read in their source, not fetched.
- **Which sections of a component page people use: no data.** The one statement of point 2 comes from a search summary.
- "No other system has these parts", "no system describes a check for a custom theme", "the behaviour libraries give no advice", "not this, but that is prose": each is true for the files read, and no more. The full component lists were not read, Spectrum's `relationships` files were not opened, and small audio libraries were not searched.
- The live showcase was blocked (apcanario.github.io). The source of its page in the portfolio repo was read (`tools/systems.py`, the row of 23 December that turned the switchboard on); the page itself was not seen.
- Right to left, long words, Firefox, a real phone, a screen reader: nothing was run. The count of 503 and 34 is a text search, not a test.
- Where each font subset comes from, and whether a reserved font name is touched.
- Rights: no lawyer. No trade mark register was searched.
- The WAI-ARIA pattern pages were blocked: a `seen` that would name one is not in the two examples.
- Session counts are estimates. Nothing of the plan was tried: no guide was checked by a tool, no page was built.
- The two example guides name example files (`tabs.bad-menu.html`, `handpan.sound.html`) that do not exist yet. Their `seen` lines were not checked against the apps: esc was not opened today.

## 11. Review by a fresh reader

A second reader that did not write the plan tried to break it, with the files of this repo open. One round, all repaired above.

| It found | Repair |
|---|---|
| The verdict said "no" to "the site after I8", and the plan table put the site beside I9 | the verdict is "yes for the site, no for the form"; question 4 asks only about the form |
| "Sixteen parts test the form before the sphere" was the wrong way round | the sphere tests the form first, in I7; then the sixteen guides |
| Seven instruments, but four contracts: three layouts had no guide and no place in "which part" | one guide for each contract; `forms` names the layouts; `instead` can name `part:form` |
| I6 to I11 are not in the components plan | said so in part 8 |
| Handpan: "a field does not know where the finger moves" is false; "nine" is the demo, not the part; the digits are the app's | all three corrected |
| Both examples had key names in `access`, against the guide's own rule | removed; rule 4 now reads the text too |
| `seen` named the part's own contract, and a plan line that said another thing | what `seen` may be is defined; the contract is not a source; the tabs line names the right row |
| `take.py` takes no contract, so an app would get a guide with no contract; a fetch with no clone needs a list of files | both in DS-5, which has 2 sessions now |
| axe runs on three standard parts already | corrected in part 4 |
| The count of 250 and 21 could not be made again | 503 and 34, with what was searched |
| Keys that nothing held: the commit of `status`, the date of the review, `words` and the `fit` rule | `status` is `{state, since, reviewed}`; `words` is for a person only |
| "For Pedro" called the address of the site settled and counted four changes | five changes; the address is question 1 |
| "A second version line" was the reason against npm, and the plan adds one | another reason for npm; why the library needs its own tags |
| DS-4 was thin at 3 sessions; nobody owns the screen reader test or the first outside user | 4 sessions, 11 in all; the two are named as work with no owner |
| A React example was promised in no step | taken out |
| Four claims said more than was read | each now says "in what I read", and part 10 names them |

It held: the counts of parts and looks; the table of esc and minimal; 8.3 kB; what `take.py`, the front check and the WebKit run do today; the two reserved font names; the limits of the handpan; that the steps add up.

## Sources

All read on 2026-12-24, in the repo of each project (raw files and shallow clones), unless marked.

- Carbon: github.com/carbon-design-system/carbon-website (`src/pages/components/{slider,tabs}/*.mdx`, `components/overview/accessibility-status.mdx`, `elements/themes/`, `static/llms.txt`, `all-about-carbon/releases.mdx`); github.com/carbon-design-system/carbon (`AGENTS.md`, `docs/style.md`); github.com/carbon-design-system/carbon-mcp (README)
- Material: github.com/material-components/material-web (`docs/components/{slider,tabs}.md`, `docs/theming/`, `docs/support.md`, `docs/roadmap.md`, README); github.com/material-foundation/material-theme-builder (README); the package `@material/web` 2.5.0 (`custom-elements.json`)
- Polaris: github.com/Shopify/polaris (`polaris.shopify.com/content/components/`, `LICENSE.md`, README: archived)
- Primer: github.com/primer/react (`packages/react/src/UnderlineNav/UnderlineNav.docs.json`, `script/components-json/component.schema.json`, `packages/mcp/src/server.ts`, `contributor-docs/versioning.md`); github.com/primer/design (`content/components/`, `content/guides/`); github.com/primer/primitives
- Spectrum: github.com/adobe/react-spectrum (`packages/dev/s2-docs/pages/s2/`, `pages/react-aria/quality.mdx`, the skill `react-spectrum-s2/component-decision-tree.md`); github.com/adobe/spectrum-design-data (`packages/design-data/components/slider.json`, `docs/s2-docs/`); github.com/adobe/spectrum-web-components
- Radix: github.com/radix-ui/website (`data/primitives/docs/components/{slider,tabs}.mdx`, `data/themes/docs/`); github.com/radix-ui/themes (`src/components/theme.props.tsx`)
- shadcn: github.com/shadcn-ui/ui (`apps/v4/public/schema/registry-item.json`, `registry.json`, `content/docs/`, `packages/shadcn/src/mcp/index.ts`, `public/llms.txt`)
- Web Awesome and Shoelace: github.com/shoelace-style/webawesome (`packages/webawesome/docs/`); github.com/shoelace-style/shoelace (README: sunset); github.com/shoelace-style/localize
- Formats: github.com/AnswerDotAI/llms-txt (`ship/index.md`); github.com/webcomponents/custom-elements-manifest (`schema.json`); github.com/design-tokens/community-group (README: 2025.10 stable, 28 Oct 2025; `technical-reports/resolver/`); github.com/storybookjs/storybook (`docs/ai/`); github.com/figma/code-connect, github.com/figma/mcp-server-guide
- Versions: registry.npmjs.org for each package named
- This repo: `ui/lib/README.md`, `ui/lib/parts/*.json`, `ui/lib/instruments/*.json`, `ui/front-check.md`, `ui/take.py`, `ui/playwright.config.ts`, `ui/fronts/*/fonts/`, `ui/concepts/*/fonts/`, `tokens/README.md`, `engines/README.md`, `docs/plans/2026-12-22-ui-library.md`, `2026-12-23-components.md`, `2026-12-23-stacks.md`
- The portfolio repo: `tools/systems.py`, its backlog row of the switchboard
