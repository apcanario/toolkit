# AR-24: armory as plug and play as possible

Measured on 29 December 2026, and nothing built. Eleven fresh agents put a button, tabs, a dialog and a theme into an app, and then changed the theme: five with armory, three with Carbon, three with Material. The numbers of each try: `tries.json`. What each one was told: `brief.md`. The check that all had to pass: `accept.mjs`.

**In short**

- **All eleven came to the end,** and all 22 states passed the same check again afterwards.
- **To put it in, armory is near in lines and behind in steps.** Its lines by hand are 74 to 95, against 58 to 105 with the others; in plain HTML Carbon has fewer (58 against 74). Its steps are more in React (5 against 3) and in an app that exists (7 against 4).
- **To change the theme, armory is behind.** 2 to 6 steps against 1 to 2, because the markup of `button`, `sheet` and `tabs` is another one in each theme.
- **`dialog` was used in none of the five tries.** In 0.5.0 one theme of 15 draws it, so all five took `sheet`. `main` has this repaired already, and it is not published.
- **The largest gain is no new row.** It is to publish `main`, and then to do `button`, `sheet` and `tabs` of AR-22 first. An npm package saves one step; one markup and the colours of the page save up to five.
- **The goal:** no try takes more steps than the better of the two, and a change of theme is 1 step with no line of the page changed.

## 1. How it was measured

- **The app.** Four empty ones (plain HTML; React, Vue and Svelte with Vite, installed before the clock began) and one that exists: a small React app with its own CSS, with rules for `button`, `h2`, `*` and classes named `.tabs`, `.tab`, `.page`, `.title`.
- **A step** is one command, or one file that is made or edited, in the shortest way that the agent named when it was done. A file edited twice is one step.
- **Lines** are counted by git and not by the agent: added by hand, without the files of the kit, the lock files and `package.json`, which npm writes.
- **Minutes** are minutes of an agent, from `date -u`. They compare the tries with each other. They are not the minutes of a person.
- **Guesses** are places where the documentation did not answer. Each agent named the page.

**What makes the comparison unequal**

- **The agents knew Carbon and MUI before,** and said so: most of the code of try 9 came from memory. None knew armory. A person who is new to all three would find MUI slower than here.
- **Sites that this machine cannot reach:** mui.com, material-web.dev, the Storybooks of Carbon and its CDN. MUI has its documentation in its package too, so try 10 read it there. Carbon has not, and some of its guesses come from that. These refusals are counted apart (`errors_network`).
- **armory came from a copy.** This session may read no other repo on GitHub, so the folder was built here with `ui/product/build.py` from 3c6c6203, the commit that the public site names, and served as a git repo. Nine of eleven files that were compared with the public site were the same byte for byte; the other two were pages of HTML that differ by 114 bytes in the head and the foot. The clone took 2.3 s from this machine; from GitHub it was not measured.
- **The agents with Carbon and Material made a second theme of their own,** and those with armory took a ready one. A ready theme of Carbon is one word: try 8 began with one (`theme="g10"`), and tries 6 and 7 read of it. None changed from one ready theme to another.
- **One try for each cell.** A difference of a few lines or half a minute says nothing.
- MUI has no plain HTML without React, so that cell has `@material/web`, which is in maintenance ([its README](https://cdn.jsdelivr.net/npm/@material/web@2.5.0/README.md)). It is a reference and not a rival.

## 2. The tries

s1: the three components in the first theme. s2: the second theme.

| Try | Kit | App | Minutes s1 + s2 | Steps s1 + s2 | Commands as they were given | Lines s1 + s2 | Pages read | Errors (of them network) | Guesses |
|---|---|---|---|---|---|---|---|---|---|
| 1 | armory 0.5.0 | plain HTML | 1.2 + 0.3 | **3 + 2** | 2 + 1 | 74 + 86 | 6 | 0 | 4 |
| 2 | armory 0.5.0 | React | 1.3 + 0.5 | **5 + 3** | 3 + 1 | 94 + 28 | 10 | 1 | 4 |
| 3 | armory 0.5.0 | Vue | 1.3 + 0.6 | **5 + 3** | 5 + 1 | 95 + 24 | 10 | 1 | 5 |
| 4 | armory 0.5.0 | Svelte | 1.1 + 0.6 | **8 + 6** | 3 + 1 | 92 + 85 | 10 | 1 | 5 |
| 5 | armory 0.5.0 | exists | 2.2 + 0.5 | **7 + 3** | 2 + 1 | 83 + 25 | 13 | 1 | 6 |
| 6 | Carbon web components 2.70.0 | plain HTML | 1.8 + 0.5 | **4 + 2** | 3 + 0 | 58 + 44 | 9 | 4 (2) | 5 |
| 7 | Carbon React 1.123.0 | React | 2.8 + 1.1 | **4 + 1** | 3 + 0 | 82 + 44 | 11 | 6 (1) | 2 |
| 8 | Carbon React 1.123.0 | exists | 3.3 + 0.2 | **6 + 2** | 2 + 0 | 89 + 34 | 10 | 7 (1) | 6 |
| 9 | MUI 9.6.0 | React | 0.8 + 0.1 | **3 + 1** | 2 + 0 | 100 + 23 | 6 | 1 (1) | 1 |
| 10 | MUI 9.6.0 | exists | 1.6 + 0.5 | **4 + 1** | 5 + 1 | 78 + 14 | 12 | 3 (1) | 3 |
| 11 | Material Web 2.5.0 | plain HTML | 1.4 + 0.1 | **3 + 1** | 2 + 0 | 105 + 16 | 12 | 4 (2) | 6 |
| 6th | armory | hikite, its first use | not measured | | | | | | |

- **hikite: not measured.** The session had no tool to read that repo.
- **Try 4 made one file for each component,** so 8 and 6 steps are partly its choice. In one file they would be 5 and 4.
- **Of the errors with armory, two were its own:** a "Save" that was a line about 15 px high (try 2) and one that was cut off (try 3). The one in try 4 was in a script of the agent, the one in try 5 a mistake with `@scope`; the agent of try 8 made the same one.
- **Material Web was not made for the check:** its tab says its role in a way that the tool of the check does not see.

**Where armory takes more steps than the better of the two, and what changes that**

| Where | armory | The better one | What changes it |
|---|---|---|---|
| React, s1 | 5 | MUI 3 | the clone goes (one command, AR-24.4); the CSS of the page goes (AR-24.11) |
| App that exists, s1 | 7 | MUI 4 | the same two; the edit of the app's own CSS goes (AR-24.12) |
| React, s2 | 3 | Carbon and MUI 1 | one markup for `button`, `sheet` and `tabs` (AR-22, parts 2 and 4); AR-24.11 |
| App that exists, s2 | 3 | MUI 1 | the same |
| Plain HTML, s2 | 2 | Carbon 2, and 1 with a ready theme; Material Web 1 | the same |
| Plain HTML, s1 | 3 | Carbon 4, Material Web 3 | nothing needed; 2 is possible |
| Vue, Svelte | 5 and 8 | not tried: neither Carbon nor MUI has its own components for them | the same rows bring both to 3 |

**What a kit costs in the same React app,** built for production, `gzip -9`, over the empty app (67.4 kB of JavaScript). Mine, from the state s1 of tries 2, 7 and 9. The third line is from try 8, over its own app with nothing in it:

| | JavaScript | CSS | Together | Typefaces that the page loads | Build | Added to `node_modules` |
|---|---|---|---|---|---|---|
| armory (`button`, `tabs`, `sheet`, minimal) | 3.7 kB | 3.8 kB | **7.6 kB** | 22.6 kB | 0.5 s | 0; 164 kB in the source |
| MUI | 58.0 kB | 15.8 kB, of the typeface | 73.8 kB | 23.8 kB | 0.6 s | 104 MB |
| Carbon, only the styles in use | 34.2 kB | 18.0 kB | 52.1 kB | not measured | 4.7 s | the same as below |
| Carbon, all its styles, as its README says first | 34.3 kB | 113.4 kB | 147.7 kB | 22.3 kB | 8.0 s | 425 MB |

The short form of Carbon had a price: its agent had to find in the source which files of styles belong together, and one error was a button with no height that the check did not see. axe 4 (WCAG 2.0 to 2.2, A and AA) found nothing on the pages of tries 2, 7 and 9, at rest and with the dialog open. At 320 px none is wider than the window.

## 3. What `main` changes of it

All above is 0.5.0, which is what a stranger gets. On `main` (72716d19):

- **`dialog` is drawn in all themes but `rstr`, with one markup.** Tried: one page with a `button` and a question in a `dialog`, through rcl, esc, minimal, scifi and fantasy, one command each. The file of the page stayed the same byte for byte, and the dialog was drawn in the middle each time.
- **A `button` with no box round it takes the theme too.** It was on that same page. But `take.py` still gives the old markup of `button`, with four demo buttons in a box, and the page of the component does not say that the plain one is enough.
- **`tabs` with the markup of the base is not drawn:** it stays a grey button of the browser, in the three themes that were tried. From rcl to another theme 55 to 83 lines of its markup differ; of `button` 11 to 16.
- **The page round the components does not follow** (`body` stays transparent). Each app still copies the ground, the ink and the typeface by hand.
- **High contrast:** 98 style sheets of the library have rules for it. In 0.5.0 it was 1.

So `main` as it is takes away the second obstacle below, and a part of the first and third. It takes away no step.

## 4. armory beside Carbon and Material, line by line

"Material" is MUI, and Material Web where it is named. The verdict is for 0.5.0 against the better of the two. Where `main` differs, it says so. Sources with a letter stand under the table; a line "tries" is part 2.

| Line | armory | Carbon | Material | Verdict | What brings it to equal |
|---|---|---|---|---|---|
| Install | Python 3.9, a clone, `take.py` (tries) | `npm install @carbon/react sass` (tries; C1) | `npm install` of three packages (M1) | **below** | AR-24.4 |
| Steps to put it in | 3 to 8 (tries) | 4 to 6 | 3 to 4 | **below** in React and in an app that exists, equal in HTML | AR-24.4, .11, .12 |
| Change of theme | 2 to 6 steps; 24 to 86 lines, all in the page | 1 to 2 steps; 34 to 44 lines, nearly all in one file of the theme | 1 step; 14 to 23 lines, in the file of the theme | **below** | AR-22 parts 2 and 4, AR-24.11 |
| Themes that are ready | 15, in light and dark (A1) | 4: two light, two dark (C2) | one, light and dark; others one makes (M2) | **above** | |
| Types | none (A2) | 1,057 files of types in the package (C1) | 648 (M1) | **below** | AR-24.1 |
| Frameworks: components | none | React and web components are official; Vue, Angular and Svelte are the work of the community (C3) | React | **below** | AR-24.3 for React |
| Frameworks: does it work without | yes, in plain HTML, React, Vue and Svelte (tries 1 to 5) | web components should; not tried in Vue and Svelte | no | **above** MUI, **equal** to Carbon as far as tried | |
| Documentation | live examples, Markdown, `llms.txt`; React has one example, and Vue and Svelte none (A3) | 14 patterns in its overview and much more; the package points to two files that are not in it (tries 6 to 8) | complete, and in the package too: 134 files (M1) | **below** MUI: 4 to 6 guesses against 1 to 3; **equal** to Carbon: 2 to 6 | AR-24.13 |
| Access: tested by a machine | yes, a table for each component (A4) | yes (C4) | yes, 13 components in the report (M3) | **equal** | |
| Access: tested by a person | nobody (A4) | all 72 components of its table by hand, "such as screen reader testing"; for Modal the advanced states are "not tested" (C4) | none: "No screen-reader passes have been performed" (M3) | **below** Carbon, **equal** to MUI | AR-24.7 |
| Conformance report | none | none found | a draft for 13 components; Dialog and Tabs are not in it (M3) | **below** MUI | AR-24.7 |
| Browsers | Chromium, and WebKit in the night. Firefox and Safari itself not tested (A1) | the latest Edge, Firefox, Chrome and Safari (C3) | Edge and Firefox from 121, Chrome from 117, Safari from 17.0 (M4) | **below** | AR-24.6 |
| Phones | only imitated (A2) | not found | Safari on iOS from 17.0 (M4) | **below** | a real phone, in AR-24.7: a person holds it anyway |
| High contrast | 1 style sheet with rules; `main`: 98, and some tests | rules in its CSS, 88 times (C5) | rules in four components (Switch, Avatar, Slider, Badge), and a helper for the theme (M1) | **below**; `main`: **equal** in the code | AR-24.5, for the proof |
| Right to left | "Not tested in any part" (A4); `main` has tests for some parts | rules in its CSS (C5); no page about it found | a guide in three steps, with one more package (M5) | **below** | AR-24.15 |
| Languages | no words of its own: the app writes all | English, and a function to translate in 25 files of components (C1) | 60 files of languages (M1) | **below** | AR-24.16 |
| Weight | 7.6 kB for the three (part 2) | 52.1 kB with the styles in use, 147.7 kB with all | 73.8 kB | **above** | |
| Speed | build 0.5 s | 4.7 s, and 8.0 s with all styles | 0.6 s | **above** Carbon, **equal** to MUI. How fast the page answers: not measured | |
| Support between versions | none: "You can not rely on [...] a repair of an old version" (A5) | v10 was supported until 30 September 2024; for v11 no end is named (C6) | security and regressions for the major before the last (M6) | **below** | AR-24.10 |
| Tools that move an app to a new version | none; a lock and a check name each file (A3) | `@carbon/upgrade` (C7) | `@mui/codemod` (M7) | **below** | AR-24.10 |
| Files for designers | none for Figma; a `DESIGN.md` for each theme (A1) | five base libraries for Figma (C8) | a kit for Figma, free in a smaller form (M8) | **below** | AR-24.17 |
| Icons | none as a set | in the package, `@carbon/react/icons` (C1) | a package of its own, `@mui/icons-material` (M9) | **below** | AR-24.18 |
| Drawing on a server | no guide | Next.js is named as an example, no guide found (C9) | a guide for Next.js (M10) | **below** | AR-24.19 |
| Patterns and templates | none; `main` has an app of 20 components | 14 patterns in its overview (C10) | example projects (M11) | **below** | AR-26 |
| Components that others do not have | 129 in all, among them instruments (A4) | 72 in its table (C4) | not counted | **above** in number; quality of each: not compared | |
| What the package sends home | nothing: no request to a server (A1) | "By installing this package as a dependency you are agreeing to telemetry collection"; one can opt out (C1) | nothing found in its scripts | **above** Carbon, **equal** to MUI | |
| Tokens, licence, live examples | a subset of the 2025.10 format, MIT | Apache 2.0 | MIT | **equal**. Licences: the `package.json` of each. Tokens and examples: from a comparison of 28 December that is not in this repo, so there is no proof here | |

**No line stays below with no row.** Two will stay below for a long time, and the reason is people and not code: a screen reader in the hands of a person who uses it, and a promise for old versions that one person can keep. Patterns are AR-26, which is not planned here.

**What has changed since the comparison of 28 December** (not in this repo; the row of AR-24 told its results)**:** the report of MUI covers 13 components now, not 21, and it says itself that no screen reader was used. So MUI is not ahead of armory in tests by a person.

**Sources**

- **A1** `ui/product/README.md`. **A2** `ui/product/BACKLOG.md`. **A3** `docs/install.md` and `docs/frameworks.md` of the public folder. **A4** `ACCESS.md` of the public folder at 3c6c6203. **A5** `ui/product/VERSIONS.md`.
- **C1** package `@carbon/react` 1.123.0: `README.md`, `package.json`, the files `*.d.ts`, `icons/`; `translateWithId` in `es/components`. **C2** [themes](https://carbondesignsystem.com/elements/themes/overview/). **C3** [FAQ](https://carbondesignsystem.com/help/faq/). **C4** [accessibility status](https://carbondesignsystem.com/components/overview/accessibility-status/). **C5** package `@carbon/styles` 1.122.0, `css/styles.css`: lines with `forced-colors` 88, `dir=rtl` 23, `inline-start` 432. **C6** [deprecations](https://carbondesignsystem.com/deprecations/). **C7** package `@carbon/upgrade` 11.47.0. **C8** [Figma](https://carbondesignsystem.com/designing/kits/figma/). **C9** [React](https://carbondesignsystem.com/developing/frameworks/react/). **C10** [patterns](https://carbondesignsystem.com/patterns/overview/).
- **M1 to M11** are read in the package `@mui/material` 9.6.0, for mui.com cannot be reached from here. **M1** the files `*.d.ts`, `docs/`, `locale/`, and `docs/material-ui/getting-started/installation.md`. Below, `docs/material-ui/` is left out. **M2** `customization/theming.md`. **M3** `getting-started/accessibility.md`. **M4** `getting-started/supported-platforms.md`. **M5** `customization/right-to-left.md`. **M6** `getting-started/support.md`. **M7** package `@mui/codemod` 9.6.0. **M8** `design-resources/material-ui-for-figma.md`. **M9** the npm registry. **M10** `integrations/nextjs.md`. **M11** `getting-started/example-projects.md`.

## 5. The ten largest obstacles

In the order of what they cost in the five tries. S is up to an hour and a half of one row, M up to four hours, L more than one row (the times of AR-23.9 and AR-22.1 are the measure).

| | Obstacle | What it cost | Change | Size | What it breaks for a page of today | Order |
|---|---|---|---|---|---|---|
| 1 | Each theme has another markup for `button`, `sheet` and `tabs`, with the pictures of the demo in it | 5 of 5 tries wrote the markup again for the second theme: 24 to 86 lines, the largest part of s2 | AR-22: `button` and `sheet` of part 2 first, then `tabs` of part 4 before the instruments | L | nothing: old markup in a `[data-cell]` keeps its drawing | 2, 3 |
| 2 | `dialog` is drawn in one theme of 15, and its page says so at its end | 5 of 5 used `sheet`. 3 of 5 had to guess which of its buttons is "Delete it"; in minimal it is weaker than "Cancel" | publish `main` | S | what AR-21 and AR-22.1 changed is in the changelog under "Unreleased"; to be read again before the version | 1 |
| 3 | The box of a component has a fixed height, made for the number of things in the demo | 5 of 5 wrote heights or rows of their own; both errors that were the fault of armory; 5 guesses | goes with 1: the markup of the base has no box | in 1 | nothing | 2, 3 |
| 4 | The page does not take the ground, the ink and the typeface of the theme | 5 of 5 copied values by hand, two times: one step in s1 and one in s2 | AR-24.11 | S | nothing, when a page asks for it with one attribute | 4 |
| 5 | An app that has classes with the same names: `.tabs`, `.tab`, `.page`, `.title` | try 5: one step, one error, one guess; `@scope` round the CSS of the app | goes with 1 for the shared ones; AR-24.12 holds it with a test | S | nothing | 5 |
| 6 | To get it: a clone of 46 MB and Python, then a second command | 1 step in 5 of 5. No agent failed, for this machine has Python | AR-24.4 | M | nothing: `take.py` stays | 9 |
| 7 | The documentation does not say the short way: nothing for Vue and Svelte, nothing for one button, and "the head of your page stays as it is" is not true | 6 to 13 pages read; about 10 of the 24 guesses | AR-24.13 | S | nothing | 6 |
| 8 | One `import` for each component, and `mount(document)` at the right moment | one file more in 4 of 5; no error. The file stays, for each kit has a place where its theme comes in | `mount` by itself, and one file for all: a part of AR-24.4 | S | a page that calls `mount` too: the second call stops with an error today, and must do nothing | 9 |
| 9 | `lib.css` makes the letters of each input of the app 16 px or more | try 5: one guess, one rule to undo it | only inputs in a component: AR-24.12 | S | an app that counts on it: its own inputs under 16 px zoom on an iPhone again. It goes in the changelog as a break | 5 |
| 10 | No types | nothing in these tries: all apps were JavaScript. A TypeScript app needs `allowJs` and writes the type of each event (`docs/frameworks.md`) | AR-24.1 | M | nothing | 8 |

## 6. The goal

Measured again in the same way (AR-24.14), with fresh agents, the same brief and the same check.

| App | Steps today s1 + s2 | Goal | The better of the two today | Minutes today | Goal |
|---|---|---|---|---|---|
| plain HTML | 3 + 2 | **2 + 1** | 3 + 1 (Material Web) | 1.2 + 0.3 | 1.0 + 0.1 |
| React | 5 + 3 | **3 + 1** | 3 + 1 (MUI) | 1.3 + 0.5 | 0.8 + 0.1 |
| Vue | 5 + 3 | **3 + 1** | not tried | 1.3 + 0.6 | 0.8 + 0.1 |
| Svelte | 8 + 6 | **3 + 1** | not tried | 1.1 + 0.6 | 0.8 + 0.1 |
| exists | 7 + 3 | **4 + 1** | 4 + 1 (MUI) | 2.2 + 0.5 | 1.5 + 0.1 |

And for all: 0 lines of the page changed in s2, at most 2 guesses, no error that is the fault of armory, the component `dialog` and not another one in its place.

**The three steps in React, when it is done:** one command that brings the components and the theme; `main.jsx`, the theme and `mount`; `App.jsx`, the markup. In an app that exists there is one file more, for the new parts. The minutes are a hope and the steps are a sum: the minutes of agents who know nothing may stay above those of MUI, which they know.

## 7. Is a package on npm worth it?

**Yes, after the markup is one, and not before.** By the facts:

- **It saves one step of 3 to 8,** the clone. The markup and the page cost two to five.
- **It takes Python away.** In these tries that cost nothing. How many people it stops is not known: nobody was asked.
- **It is what the others have,** and what types (AR-24.1), React (AR-24.3), an update by a tool and a CDN need. Without it those four lines stay below.
- **A package before the markup is one makes it worse:** the markup of each theme would lie in `node_modules`, further from the page into which it must be copied.
- **It would be about 2.5 MB** with all components, 15 themes and their typefaces, packed (`ui/lib` and the CSS and typefaces of the themes on `main`). MUI is 1.3 MB and Carbon React 0.7 MB, each without the packages that they need.
- **The name `armory` is taken** (0.6.1, March 2013). `armory-ui` was free on 29 December 2026; so were `armory-kit` and `create-armory`.
- **What it costs for good:** an account, a second way to publish, and names of files that may not change.

`take.py` stays beside it: to have the files and see them is what armory has and the others have not. **The name, the account and the first publish are for the owner.**

## 8. The rows

In this order. Those with a number to .10 were there before and are corrected here; .11 to .19 are new. Each one: one pull request, the changelog, `docs/NEXT.md` and the notes; no other file than those that it names.

**First, rows that exist elsewhere**

1. **A version from `main`** (as AM-7 was). It gives a stranger `dialog` in 14 themes. Done means: the page of part 3 works from the public address.
2. **AR-22 part 2, cut in two: `button`, `sheet`, `form-buttons` and `danger` first.** Done means, for each of the four: `take.py` gives the markup of the base with no box, one command changes the theme in 14 themes, and the markup in the page stays the same byte for byte. For `button`: one alone is as high as it must be. For `sheet` and `danger`: a question with two answers is in the markup, and the one that destroys is not the weaker one.
3. **AR-22 part 4, cut in two: `tabs` alone first,** before the instruments. Done means: `ui/lib/parts/tabs.html` is drawn in 14 themes, and the pictures of the demo are not in it.

**Then**

| Row | What | Done means | Size | After |
|---|---|---|---|---|
| **AR-24.11** (new) | The page takes the theme: `data-page` on `<html>` gives `body` the ground, the ink, the typeface and light or dark | The five apps of the tries have no colour and no typeface of the theme in their own CSS, in 14 themes. A page without the attribute has the same pixels as before | S | |
| **AR-24.12** (new) | The CSS of an app and armory leave each other alone | A test page with rules for `*`, `button`, `h2`, `input`, `.tabs`, `.tab`, `.page`, `.title`: its own part has the same pixels with and without armory, and the components too. The rule "no-zoom" reaches only inputs in a component | S | AR-22 for the three |
| **AR-24.13** (new) | The short way, on one page for each: HTML, React, Vue, Svelte, an app that exists | The whole of s1 and s2 stands there, and a test runs each example. The first ten lines of a component say in which themes it is drawn. README, "Change the theme", is true | S | .11 |
| **AR-24.14** (new) | The tries again: five with armory, no others | The table of part 6 with new numbers beside the old, same brief, same check. Where the goal is missed: the obstacle and its row | S | 1 to 3, .11 to .13; again after .4 |
| **AR-24.1** | Types from the contracts | `partchange` and its `detail`, `mount`, each function that a page calls; a TypeScript app builds in strict mode with no `allowJs`. A contract that changes changes the types, or the check is red | M | |
| **AR-24.4** | A package on npm, prepared and not published. Corrected: one command also copies the files, as `take.py` does; `mount` runs by itself with one `import`, and a second call does nothing | From a packed file, with no network: React in 3 steps, HTML in 2, no Python. The name and the account are left open | M | .1, 1 to 3 |
| **AR-24.3** | React from the contracts. Corrected: **no components for Vue and Svelte.** Plain markup worked there at the first check of s1, with 95 and 92 lines against 94 in React; a page of the documentation is enough (.13) | The ten most used ones, with types; the lines of try 2 go from 94 to 60 or fewer. It saves lines and no step, so it stands late | L | .1, .4 |
| **AR-24.2** | The component writes its own markup. Corrected: smaller. Roles and the `tabindex` are already set by the library when the markup of the base has none. What is left is the frame of `dialog` and the links between a tab and its panel | A `dialog` from a title, a text and two buttons. Old markup stays | M | 1 to 3 |
| **AR-24.5** | High contrast and text at 200 %. Corrected: 98 style sheets have rules on `main`, so this row is the proof | Each component in forced colours and at 200 %, in one light and one dark theme; `ACCESS.md` has two columns more | M | 1 |
| **AR-24.6** | Firefox in the nightly run | The tests of the components run in it; what is red has a name. "Firefox" goes out of the list of what is not tested | M | |
| **AR-24.7** | Screen readers, and a draft of a report. Corrected: Carbon is the measure for the person, for MUI has had no pass with a screen reader; MUI is the measure for the report, with 13 components | A list of what to do, ready for a person, for `button`, `tabs` and `dialog` first, with a real phone; the draft for the same three says "not tested" where nobody was. No sentence claims a pass by a person before there was one | M, and a person | .5 |
| **AR-24.15** (new) | Right to left, shown | The five apps with `dir="rtl"` in four themes; the column in `ACCESS.md`. "Not read by a person who reads so" stays until one did | M | 1 to 3 |
| **AR-24.16** (new) | Words in languages | A list of all words that a component needs, from the contracts, and a file each for English and Portuguese | S | .1 |
| **AR-24.19** (new) | Drawing on a server | One example that is drawn on the server and then mounted, with no word in the console, and its page | S | .4 |
| **AR-24.18** (new) | Icons | No set of our own: a page that shows how an open set goes into `button`, `menu` and `side-nav`, with its licence. This is on a level with MUI, where the set is a package of its own | S | |
| **AR-24.17** (new) | Files for designers | The tokens of each theme as a file that Figma takes, tried in Figma by a person. No drawn components: they would be a second source | M, and a person | |
| **AR-24.8** | The eleven other themes: the ten that `main` draws from their values alone, and `rstr`, which has no `dialog` | Each of the ten has its character on the components of the base and stands on the board with its values; the front check is green for each. `rstr` draws `dialog`, or its page says why not. It saves no step | L | 1 to 3 |
| **AR-24.9** | One-time code, skip link, menu bar, coloured code, layout, chat. Corrected: one row for each, `skip link` first, for each page needs it. No try needed one of them | For each: one markup, a contract, a guide, tests, drawn in 14 themes, and a line in `ACCESS.md` | S to M each | 1 |
| **AR-24.10** | Version 1 and a promise of support. Corrected: it takes the tools for a move too. The promise that one person can keep: repairs of security for the major before the last, for six months | `VERSIONS.md` says it with dates; `take.py` names each line of a page that must change | M | .14 meets the goal |

**AR-25, a theme builder that gives the code.** Done means: a person sets the values on a page and takes one file, which the way of the short page (AR-24.13) uses with no other change. The tries give it one fact: all six agents with Carbon and Material wrote the second theme as values, nearly all in one file, 14 to 44 lines. A builder that gives such a file is on their level, and above it when the drawing changes too.

**AR-26, templates of pages and flows.** Done means: the first five that Carbon has as patterns and that armory has the components for (forms, empty states, loading, search, a global header) stand as whole pages, each with a test, and each changes its theme with one command. With them the line "Patterns" comes nearer to Carbon; equal is 14.

## 9. Not proved

- The minutes of a person. No person tried it.
- The public address on GitHub itself: a copy of the same version stood in its place.
- Carbon with its Storybook, and MUI with its site: not reachable from here.
- hikite.
- A change from one ready theme of Carbon to another, in one word.
- How fast the pages answer, in Firefox, in Safari and on a phone.
- That the goal is reached: the steps of part 6 are a sum of what goes away. AR-24.14 proves it or not.
