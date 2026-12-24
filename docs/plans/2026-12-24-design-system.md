# Plan: the library as a public design system, with a guide for each part and a way to make a look

Date: 2026-12-24. Status: a plan. No code is changed, nothing is installed. It tests a proposal of five points (part 0). Numbers of this repo come from its files on this date (`main` at 960ff7c). Facts of other systems come from their repos, read on this date; most of their doc sites were blocked (part 10).

## For Pedro

1. **The proposal holds, with four changes.** The guide is a file of its own and does not say again what the contract says. Theming is a recipe, a starter look and a check, not a builder. The guide form starts now, not after I8. The site is built in this repo and has its own address.
2. **What the others put on a page is the same five things:** what it is for, when to use it, when not and which other part then, a live example with code, keys and access. Carbon and Primer name the other part in the same line. Nobody publishes which sections people read; I found no data.
3. **The guide is `<part>.guide.json`, nine fields** (part 2). A check fails on a part with no guide, on an "instead" that names nothing, and on a line with no source. The source rule is yours: "don't just guess".
4. **For coding agents the contract and the guide are the product already.** The others add an `llms.txt`, each page as Markdown, a skill file, and an MCP server. I think we take the first three and no server: three files that the build writes, against a service that must run.
5. **A look here is about 30 files, not six choices.** Radix makes a theme from six settings because its structure is fixed. Ours is not, and that is the point of it. So: no theme builder. A new look starts from a plain starter look, follows a recipe, and the front check says when it is complete.
6. **Install: copy with a lock stays the one way.** `take.py` learns to fetch from a tag with no clone. The library gets one version of its own and its own changelog. No npm package now.
7. **A stranger meets eight holes** (part 5). The three large ones: `choice` and `switch` send nothing with a form; the looks are not tested from right to left; no person with a screen reader has tested any part.
8. **Beside Carbon and Material, as a kit: not yet, and maybe never.** They have tables, menus, date pickers; we have twelve standard parts. What we have and they do not: instruments with one fixed way to play them, in many looks, with keys and a screen reader name. That is the public claim, as version 0.
9. **Rights: no blocker found.** All typefaces have their licence beside them. The app looks are public under MIT today, because this repo is. I think the app looks are shown as examples, and the playground looks and the starter are what a person takes.
10. **Five steps, about 9 sessions. The smallest version worth showing is the first three, 5 sessions:** each part with its guide, live in all looks, and "which part do I need?". Five questions for you are in part 9.

## 0. The proposal, and the verdict on each point

| Point of the proposal | Verdict | Change |
|---|---|---|
| 1. Each new part brings its guide as data beside the contract, with a check | **yes** | a file of its own, `<part>.guide.json`. It holds no keys, states or events: the page reads those from the contract. Each line of advice names its source |
| 2. One session writes the guides of the parts that exist | **yes, two sessions** | one for the 12 standard parts, one for the instruments. A fresh reader checks each guide against the source lines |
| 3. A site is generated from contract, guide and looks | **yes** | it also writes the files for agents. It is built here, on the functions of "A site with a frame of its own" in `ui/lib/README.md` |
| 4. Theming is a product of its own | **yes, in another form** | a starter look, a recipe and the front check for one folder. No builder |
| 5. The site comes after the second batch of new parts (I8) | **no** | the form (step DS-1) comes before I7 writes its first guide. Seven instruments that no other system has are built already; the site does not need to wait for more |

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
- The five things of point 2 are on each page that gives advice. They are the frame of our page.
- The systems that give only behaviour (Radix, shadcn, Web Awesome) have no "when to use". Our library is behaviour too, and it would be the first of that kind with advice in data.
- "When not" is useful only with the name of the other part. So `instead` is a field, and the check reads it.
- Do and Don't pairs are about words (Polaris) and layout (Primer). Our looks own the layout. So our examples are about use and words, not about drawing.
- **Which parts of a page do people use? No hard data found.** The survey hosts were blocked. One statement of a team, from a search summary only: people copy the code examples as a start. So each guide has a first example that works when it is copied.

## 2. The guide as data

### The form

One file beside the contract: `ui/lib/parts/<part>.guide.json`, or `ui/lib/instruments/<part>.guide.json`. Nine fields.

| Field | What it holds | Who reads it |
|---|---|---|
| `is` | one sentence: what it is for | the index, a card, an agent that chooses |
| `use_when` | a list of `{say, seen}`: a case, and where it is so (an app file and line, or a pattern of WAI-ARIA) | person, agent |
| `not_when` | a list of `{say, instead, why}`. `instead` is a part of the library, `native:<element>`, or `none` | the "which part" page is made from this |
| `app_gives` | what the app must bring: a name, the words, the sound, the data | an agent that writes the app |
| `words` | rules for the text: how long, which form, who writes it | person, the `fit` rule of a look |
| `examples` | a list of `{name, good, markup, why}`. The first is good and works when it is copied. `markup` is a file beside the guide, or the bare markup of the part | page (live in each look), agent |
| `access` | what a person with keys, a screen reader or less motion gets, and what the app must do for it. Not the key list | person, the access statement |
| `limits` | known holes of this part (part 5) | person, agent |
| `related`, `status` | names of other parts; `trial`, `stable` or `leaving`, and the commit it came in | index, changelog |

**Not in the guide:** elements, states, events, keys, calls, what a look draws, what the library never does. The contract has them, a test holds them, and the page and the agent read them there. A fact in two files goes wrong in one.

**Why a file of its own and not a field in the contract:** the contract changes when the code changes; the guide changes when we learn. And `take.py` can bring the guide into an app, where the agent of that app reads it.

**Precedent, read today.** Spectrum's design data has one JSON for each component with `documentBlocks` of type `purpose` and `guideline`, `anatomy`, `states`, `accessibility` (role, keys, WCAG criteria), and a file of `relationships`. Primer has `<Component>.docs.json` with `status` and `a11yReviewed` (a date). Neither has "not this, but that" as data: both write it as prose.

### The check

`ui/guide-check.mjs`, in CI. It fails when:
1. a contract has no guide (a list of known gaps, as `ui/front-known.json`, is empty after step DS-2);
2. `instead` or `related` names a part that is not there;
3. a `use_when` has no `seen`, or `seen` names a file that is not public;
4. the guide has a key that the contract owns (`keys`, `states`, `events`);
5. the markup of an example does not mount, or lacks an element of the contract;
6. `is` is longer than 140 characters, or a guide has no good example;
7. a part is `instead` of nothing, `related` to nothing, and not marked as an instrument: nobody can find it.

### Worked example: tabs (a standard part)

```json
{
  "part": "tabs",
  "is": "Two to five views of the same thing, one at a time, in one place of the page.",
  "use_when": [
    { "say": "the views are equal in weight and a person goes back and forth", "seen": "docs/plans/2026-12-22-ui-library.md, For Pedro, point 5: rdr, ram and rstr have tabs" },
    { "say": "the content of each view is in the page already", "seen": "ui/lib/parts/tabs.json: the library never loads the content of a panel" }
  ],
  "not_when": [
    { "say": "each view is a page with its own address", "instead": "native:a", "why": "the library never changes the address; a row of links in a nav does" },
    { "say": "it sets a value and shows no panel", "instead": "choice", "why": "one of many with no panel is a radio group" },
    { "say": "the steps come in an order", "instead": "pager", "why": "tabs say that any order is right" },
    { "say": "one block opens and closes", "instead": "disclosure", "why": "tabs always show one panel" },
    { "say": "there are more than five, or the names do not fit at 320 px", "instead": "native:select", "why": "the library does not scroll a row of tabs" }
  ],
  "app_gives": ["a name for the group (aria-label)", "for each tab the id of its panel", "which tab is chosen at the start"],
  "words": ["one or two words for a tab, a noun, no verb", "no number in the name: write the count in the panel"],
  "examples": [
    { "name": "three views", "good": true, "markup": "tabs.html", "why": "equal views, short names" },
    { "name": "tabs as a menu", "good": false, "markup": "tabs.bad-menu.html", "why": "each tab opens another page: these are links" }
  ],
  "access": ["one tab stop for all tabs; the arrow keys choose and show the panel at once", "the panel has the name of its tab", "an app that draws the state itself (data-controlled) writes the roles too"],
  "limits": ["before the script runs the tabs are buttons with no role (part 5, no script)", "the arrow keys turn round in a right-to-left page; the looks are not tested there"],
  "related": ["choice", "pager", "disclosure"],
  "status": "stable"
}
```

### Worked example: the handpan (a part that nobody else has)

```json
{
  "part": "handpan",
  "is": "A round instrument of nine fields that a person hits with fingers or keys to play the notes of one scale.",
  "use_when": [
    { "say": "a person plays notes by hand, and each note has a name", "seen": "esc engine/main.js: buildPan(), at 93614ef" },
    { "say": "the scale has no wrong note, so each hit sounds right", "seen": "ui/lib/instruments/handpan.html: D Kurd, nine notes" },
    { "say": "the app plays too, and shows its notes on the same fields", "seen": "ui/lib/instruments/handpan.json: play(part, value, strength)" }
  ],
  "not_when": [
    { "say": "a person sets a value", "instead": "dial", "why": "a hit has no value that stays" },
    { "say": "a person drags for two values at once", "instead": "touch-pad", "why": "a field does not know where in it the finger moves" },
    { "say": "the fields are choices of a form", "instead": "choice", "why": "a hit is not a choice: nothing stays chosen" },
    { "say": "there are more than nine notes, or all twelve of a keyboard", "instead": "none", "why": "the layout is one ring round one centre; a keyboard is another part, and the library does not have it" }
  ],
  "app_gives": [
    "the sound: the library makes none. In the listener of partchange, play the note of e.detail.value at e.detail.strength",
    "the notes, low to high, as buttons with a value and a name",
    "a name for the instrument with its scale",
    "a way to start the sound on the first touch (engines/sound-start)"
  ],
  "words": ["a field has the name of its note and its octave: they are what a screen reader says", "no word in a field other than its name"],
  "examples": [
    { "name": "nine notes with a tone for each", "good": true, "markup": "handpan.sound.html", "why": "the bare markup and fifteen lines that make a tone: it sounds when it is copied" },
    { "name": "a number pad made of a handpan", "good": false, "markup": "handpan.bad-numbers.html", "why": "nine round buttons are not a handpan: a form wants a field" }
  ],
  "access": [
    "one tab stop; the arrow keys go up and down the scale; Enter and Space hit; the digits 1 to 9 hit a field while the focus is in the part",
    "each field is a native button with its note as its name, so a switch or a screen reader can play it",
    "with less motion nothing goes from place to place; a hit is light only",
    "not tested: a person who plays it with a screen reader on a phone, where a tap is two taps"
  ],
  "limits": ["no sound of its own", "a field is 48 px or more: the pan needs a place of 288 by 340 px", "the delay of the sound on a phone is the app's and is not measured here"],
  "related": ["touch-pad", "dial"],
  "status": "trial"
}
```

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

An MCP server is a service to run and to keep safe, for what three static files do. The option that lost comes back when a person asks for it.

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

**Level 1, a new tint of a look that exists: five decisions.** Ground, text, accent, line (the four roles of `roles.json`), and one typeface. The token file changes, the folder stays. The check is contrast and `mode`. This is what the builders of the others do. It is small, and it gives no new look: it gives a cousin.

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
| no check of the fonts | each face has its licence file; a face with a reserved name is not cut and kept under that name without a note |
| no run from right to left, no long words | one run with `dir="rtl"` and one with words that are 40 % longer (part 5) |
| `front-known.json` is the list of this repo | a stranger starts with an empty list |

**Lost: a theme builder.** For level 1 it is a week of work that gives what a text editor and the contrast check give. For level 2 it cannot exist. If visitors ask for it later, it is a page over the starter look.

**Tokens in tiers.** The Design Tokens format 2025.10 has a resolver module with sets and modifiers for light, dark and high contrast. Our looks keep their own token names (decision of 22 December: "centralise the management, not the values"), and `roles.json` is the one shared tier, four names. I think that stays: a second shared tier would make the looks more alike. The recipe may ask for two more roles when the instruments need them (a second accent, a colour for "off").

## 4. Install and trust

**The four ways, and the verdict.**

| Way | Who does it | Verdict |
|---|---|---|
| Copy with a lock (`ui/take.py`: files of one commit, a sha256 for each, `--check` names a file edited by hand) | this repo | **stays, the one way** |
| An npm package | Carbon, Primer, Material, Radix, Web Awesome | **not now.** A publish adds a token to guard and a second version line. The parts are 8.3 kB (gzip, 10 parts with core and CSS, measured today); a package manager gains nothing |
| A registry in the shadcn form | shadcn: "open code", any framework, a third party can host one; pinned by a git ref | **later, as a second door.** A build step could write our parts as registry items, and the shadcn tool and its MCP server would then read them. It has no lock and no hash, so it is not the first way |
| A copy by hand from the site | anybody | it works today; the page of a part shows the files |

**What `take.py` needs for a stranger:** today it reads a clone of this repo (`git show` of a commit). It learns to fetch the files of a tag over HTTPS, so one file and one command are enough. The lock stays the same. A person with no Python copies by hand and has no lock; the page says so.

**Versions.** Today the app's lock names a commit, and the changelog of the library says "(no version)" for each step. That is right for our apps and too little for a stranger. So:
- one version for the whole library, not for each part (rule 4 of the engines says the same), as a tag `ui-v0.x.y`;
- it stays at 0 until part 6 says otherwise; 0 means: a contract can change;
- a change of `elements`, `states`, `events` or `keys` of a contract is a breaking change, and CI names it by comparing the contract with the last tag;
- `ui/CHANGELOG.md` for the library alone, with one line for a person who took a part: what to do.

**Browser support: a table from the tests, not a promise.** Tested today: Chromium in each run; WebKit when `UI_WEBKIT=1`, for the library and the switchboard, not for the front check. Not tested: Firefox. The library stands on native `dialog`, popover, `details`, and `closedby`; the looks use container queries and `@property`. Step DS-5 writes the least version of each browser from browser-compat-data, and adds Firefox to the run or says "not tested".

**An access statement that is tested.** Carbon's is the model: for each part four columns (default state, advanced states, keys, screen reader) and five marks, of which one is "not tested"; automated tests on each change, and tests by a person with three named screen readers. Ours, made by the build from the tests:

| Column | From |
|---|---|
| contrast, focus mark, hit size, less motion, for each look and mode | the front check |
| keys | the tests of each part against the `keys` of its contract |
| WCAG 2.2 A and AA by machine | axe: today on the instruments of the switchboard; to add for the 12 parts |
| a screen reader, by a person | **nobody yet.** The column says "not tested" until someone does it and signs with a date |

A statement with an honest empty column is worth more than "accessible". Primer writes the date of its review in data (`a11yReviewed`); we do the same in `access` of the guide.

**Licence and maintainer.** MIT, one maintainer, said on the first page. This repo vets an outside tool by its maintainer, its licence and its source. A stranger will vet us the same way, so the site shows what a careful person asks: who, which licence, the date of the last release, the tests, and that a copy cannot change under them.

## 5. The holes that a stranger meets

| Hole | What is there | What is missing | Where it goes |
|---|---|---|---|
| **Forms** | `field` uses the browser's validity | `choice` and `switch` are buttons: they send nothing with a form. No select, no checkbox as a native input, no date | `limits` now; a hidden input option in a later step; native select is batch 5 of the components plan |
| **Right to left** | the arrow keys turn (`core.js:71`); the slider is the native range | the looks: 250 rules with `left` or `margin-left` against 21 with logical sides (a count of all looks and the library CSS); no test with `dir="rtl"`; the pads and the dial are not looked at | the new run of the front check; `limits` until then |
| **Languages** | the library has no word of its own: all words are the app's | the font files are Latin subsets; `data-text="{at} of {count}"` knows no plural and no number format; the `fit` rule reads the short English words of the demo | the recipe says how to add a subset; the guide says "write the output yourself" for other languages; the run with long words |
| **Dates** | - | no date part at all | not planned. The guide of `field` says: the native date input |
| **No script, and a server** | the markup is HTML, so any server can write it; nothing hydrates | the roles come at `mount()`: before it, tabs are buttons and all panels show unless the app wrote `hidden`. The build can dress the markup (`board_still.py`), but only for the gallery, in Python | `limits`; the example of each part is written in its dressed state |
| **Frameworks** | `data-controlled` for an app that draws the state itself (Preact, React) | no types: the `detail` of `partchange` is prose in the contract; no wrapper; no example in a framework | one example with React in the guide of two parts; types from the contract are a later step, when someone asks |
| **Instruments make no sound** | by rule: the library never makes a sound | a stranger gets a silent handpan | `app_gives` and the first example of each instrument |
| **Browsers and people** | Chromium, WebKit on demand | Firefox; a real phone; a person with a screen reader | part 4 |

None of these stops the site. Each stands in `limits` of its part from the first day. The Web Awesome docs say of their own parts that they are "NOT meant to fully work without JavaScript": to say a limit is normal.

## 6. Is it worth a public release beside Carbon and Material?

**As a kit of standard parts: no.** Twelve parts, one maintainer, no table, no menu, no combobox, no date picker, no tooltip. A team that needs those takes Carbon, Primer or React Aria, and is right. React Aria alone has strings in over 30 languages, 13 calendars, and tests with four screen readers. We do not get there and should not try.

**What it has that I did not find in the seven systems read:**
1. **Parts to play:** handpan, touch pad, harmony pad, dial, number to drag, fader, meter; step grid and queued switch are next (I6), then the data sphere and the thread (I7). Each has live native elements under the drawing, so a finger, a key and a screen reader use the same box. The usual way is a canvas with its own hit test.
2. **The rule "the UX is the same always, the UI adapts", held by tests:** the same places in all looks to 2 %, a target that never moves, a hit that stays quiet with five fingers.
3. **A look is a folder and a check says when it is complete.** No other system that I read checks a custom theme at all.
4. **The contract says what the library never does.** For an agent that is the most useful line.

Your sentence of 23 December is the claim: "people with non standard needs are covered". It is true for a person who builds a music toy, a mixer, a lesson, a small synth, and wants it to work with keys and in their own look.

**Honest limits of that claim.** I did not read the full component list of each system, and I did not search for small libraries of audio controls: there may be one with a dial and a fader. No stranger has used a part. Seven instruments are a start, not a cover. So: **not yet a release. A public version 0**, with the word "trial" on each instrument, and the claim in one line: *parts that no standard kit has, each in many looks.* It becomes 1.0 when three things are true: one person outside has taken a part and it worked; the access table has no empty column for the instruments; the contracts did not break for two months.

**The standard twelve are not the product.** They are there so that an instrument has a page to live in. The site says so, and sends a person who needs a table to the others by name.

## 7. Rights

| Thing | State today | Risk | Do |
|---|---|---|---|
| **Typefaces** | each look has its files and the licence beside them: all SIL Open Font License, and the four 8-bit faces drawn for this repo (MIT) | the files are Latin subsets. Two faces name a reserved font name in their licence (Marcellus, Encode Sans); a changed font may not keep a reserved name. Subsets from the common font packages are normal use, but I did not check their source | DS-5: write for each face where the subset comes from; if one was cut here, take the file of the font project, or rename it |
| **Icons** | grv and rstr: Material Symbols, Apache 2.0, with a notice. academy: seven drawings after icons under CC BY 3.0, each with its credit in `data-credit` | CC BY needs the credit where the drawing goes. It travels in the markup; a person who copies only the CSS loses nothing, a person who redraws the markup must keep it | the recipe says it; the check asks for `data-credit` where the source has it |
| **The app looks** (esc, ram, rdr, rstr, grv, rlx, wado, academy, portfolio, rcl) | public under MIT today, because this repo is | so the question is not "may they go out": they are out. It is "do we offer them". A person may make an app that looks like esc. For rcl, whose app is not public, the look is public here already | question 2 |
| **The look of the karate handbook** | the folder has the look only: `app.toml` says that the photos and the drawings of the kata are not shown | the content of the handbook (pictures, texts of others) is not in the look. The name of the style is the name of a martial art, not ours to give or keep | keep the content out, as today. The look is named `wado`, with the line that it is the look of one handbook, not of the style |
| **The Academy look** | the look and the seven drawings | "Academy" is a common word; no mark was checked | the same |
| **The playground looks** | drawn for this repo; the rule was "nothing that belongs to a known game, film, book or brand" | sci-fi and 8-bit were briefed with films as a direction. A direction is not a copy, but a public text that names a film as the model would invite the question | no public text names a film, a game or a brand as the model of a look |
| **The names of the others** | this plan and the site name Carbon, Material and more | to name a product in order to compare is normal. A logo or a page that looks like theirs is not | words only, no logo |
| **The name of our system** | none yet; the folder is `ui/` of `toolkit` | a name that a product has already | question 5 |

No blocker. Not legal advice: nobody with that job has read this.

## 8. The plan

Five steps. A session is one run with one pull request. "Top" is the strongest model, "standard" the usual one for building.

| Step | What | Sessions, model | Touches | Beside what |
|---|---|---|---|---|
| **DS-1** | the guide form: schema, `ui/guide-check.mjs` with a list of known gaps, the two guides of part 2 with their examples, `take.py` brings the guide | 1, standard | new files in `ui/lib/` and `ui/`; some lines in `ui/take.py` and CI | starts when I6 is merged; runs beside I7. I7 writes the guides of the sphere and the thread in this form, from part 2 of this plan |
| **DS-2** | the guides of the parts that exist: (a) the 12 standard parts, (b) the instruments. Each line with its source; a fresh reader checks each guide against its source lines and tries to choose a part from `not_when` alone | 2, top for (b): the advice for a part with no peer is new thought; standard for (a) | only new `*.guide.json` and example files | beside I8. No other session edits these files |
| **DS-3** | the site: a page for each part (live in all looks, from the switchboard functions), "which part do I need?" from `not_when`, foundations, install, limits; and `llms.txt`, the `.md` twins, `parts.json`, the skill file | 2, standard | a new folder (`ui/docs/`), which calls `board_build`; a Pages workflow | beside I9. It reads the gallery and does not change it |
| **DS-4** | theming: the starter look, the recipe, the front check for one folder from outside with the seven additions of part 3 | 3, standard; top for the starter look | `ui/front-check*`, `ui/concepts/starter/` | **not beside** a batch that adds a rule to the front check: between two batches |
| **DS-5** | the release as version 0: `take.py` from a tag, `ui-v0.x.y` and `ui/CHANGELOG.md`, the breaking-change check, the browser table, the access table, the sources of the fonts, the name | 1, standard, and your answers | `ui/take.py`, CI, the site | after DS-3; before or after DS-4 |

**About 9 sessions.** It is an estimate.

**The smallest version worth showing: DS-1, DS-2, DS-3. Five sessions.** A person opens a page, reads in one line what the handpan is for, sees when not to take it and what then, plays it in fourteen looks, and copies an example that sounds. An agent reads `parts.json` and chooses a part. No theming recipe, no version, the word "trial" on top.

**Against the work that runs now.**
- I6 closes: nothing of this plan touches it.
- I7 to I11: each new part brings its guide. Before DS-1 is merged, a batch writes the guide in the form of part 2 and the check comes later; nothing is written twice.
- TPL-1 (`template/`): no file in common. One link: the template asks for "one of the looks in `ui/`"; when the starter look exists, it is the answer for "none of them".
- The conversions of the apps: no link. A converted app is a source for `seen`.

**Not in this plan, on purpose** ("keep the backlog tight"): an MCP server, an npm package, a theme builder, wrappers for React, types from the contract, a Figma file, a search on the site, a second language of the docs. Each comes back when a person outside asks for it.

**How it can fail.**
- The guides become filler ("use tabs to switch views"). The source rule and the fresh reader are against it. If a guide of DS-2 has three lines with no real source, the part has too little use to advise on: it says so and stays `trial`.
- The site shows fourteen looks and nobody understands what to take. Question 2 is against it.
- The form is wrong for the sphere. Then I7 says where, and the schema changes before DS-2 writes sixteen guides in it. That is why the form does not wait.

## 9. Questions for Pedro

1. **Where does the site live?** I think at its own address, built from this repo (GitHub Pages of the toolkit), and the portfolio page of the systems links to it. A stranger looks for the docs where the code is. The text of the portfolio is your voice; the text of a part is not. A version of the docs then belongs to a tag of the code. The other way: pages inside the portfolio.
2. **Which looks does a person take?** I think the four playground looks and the starter are offered to take; the ten app looks are shown as examples, with the line "the look of a real app". Your apps keep their face. Fourteen choices are too many for a first visit. They are MIT in any case, so this is about what we say, not about what is allowed. The other way: all fourteen.
3. **The public claim: "parts that no standard kit has, each in many looks", as version 0, and not "a design system like Carbon"?** I think yes. It is true today. It does not invite a count of parts that we lose. It can grow into the larger word later.
4. **DS-1 starts when I6 is merged, beside I7, and not after I8?** I think yes. Each batch without the form is written again. Sixteen parts test the form before the sphere. It is one session and new files only.
5. **The name.** I think you decide it at DS-5 and not now: I bring three names then, each checked against npm, GitHub and a web search. Nothing before DS-5 needs it. A name that is chosen today is chosen before the claim is tested. The other way: you have one already, then say it.

## 10. Not verified

- **Blocked hosts, so the live pages were not read:** carbondesignsystem.com, m3.material.io, polaris.shopify.com, shopify.dev, primer.style, spectrum.adobe.com, react-spectrum.adobe.com, radix-ui.com, ui.shadcn.com, webawesome.com, llmstxt.org, designtokens.org, storybook.js.org, w3.org, zeroheight.com, nngroup.com. The facts of part 1 to 4 come from the docs source in each repo. A heading that the site's layout adds can differ.
- Carbon's docs repo says that the site moved to another system and that the repo is an archive (last commit 30 September 2026): the live pages may differ. Nothing of the Material design site was read: only the web components repo, which says it is in maintenance mode.
- If the `llms.txt` and `.md` addresses of the others answer: read in their source, not fetched.
- **Which sections of a component page people use: no data.** The one statement of point 2 comes from a search summary.
- "No other system has these parts": true for what was read. The full component lists were not read, and small audio libraries were not searched.
- The live showcase was blocked (apcanario.github.io). The source of its page in the portfolio repo was read (`tools/systems.py`, the row of 23 December that turned the switchboard on); the page itself was not seen.
- Right to left, long words, Firefox, a real phone, a screen reader: nothing was run. The count of 250 and 21 is a text search, not a test.
- Where each font subset comes from, and whether a reserved font name is touched.
- Rights: no lawyer. No trade mark register was searched.
- The WAI-ARIA pattern pages were blocked: a `seen` that would name one is not in the two examples.
- Session counts are estimates. Nothing of the plan was tried: no guide was checked by a tool, no page was built.
- The two example guides name example files (`tabs.bad-menu.html`, `handpan.sound.html`) that do not exist yet.

## 11. Review by a fresh reader

Pending in this draft.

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
