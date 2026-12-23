# Plan: one behaviour library, one front end per app, and the switchboard (steps G9, G10, G11)

Date: 2026-12-22. Status: a plan. Nothing is built. Numbers come from the code and from runs on this date; an estimate is marked "est.".

## For Pedro

1. **What you get.** One small library that knows what a sheet, a choice, tabs, a slider do. It has no look. Each app has a folder with its own look. The gallery shows one grid of 12 live parts and 8 switches, one per app. A tap changes the whole look of the grid.
2. **It works.** A trial with 12 parts and two looks that differ in structure: a full swap took 20 ms (median) and 42 ms (worst of 21) on a slow phone profile. The limit is 200 ms. The slider kept its value and the focus. The page's CSS did not leak into the grid.
3. **The base is our own `kit.js`,** changed, not an outside library. The outside ones need React, or a build step, or bring a second state. All of ours is 4 kB compressed; the dialog of the nearest one alone is 21.7 kB.
4. **Your assumption "a deep refactoring" is wrong for most apps.** No app uses the kit today, and the behaviour code of a part is 5 to 60 lines per app. It is deep only for wado-ryu (546 inline styles, nearly no ARIA) and for grv (its own touch model). The plan does not move those two as a whole.
5. **What the apps gain is accessibility, not looks.** Today the 7 sheets of ram, and the sheets of esc, grv, rstr and wado-ryu, do not hold the focus. Tabs in rdr, ram and rstr have no arrow keys. In rstr, Escape does not close the export sheet. The library repairs these one time.
6. **Honest lines.** rlx is a canvas: it gets a front end for the gallery and never moves. learning and portfolio gain nothing: they do not move. Of the 96 cells of the grid (12 parts, 8 apps), 52 exist in an app today and 44 are drawn new in the app's look and marked.
7. **Cost.** Gallery and library: 13 sessions. Apps: 6 sessions for the smallest useful version (esc, the sheets of ram, the two sheets of rstr), 16 for all that is worth it.
8. **The first session** gives a page that you open on your phone: the switchboard with esc and ram and three parts (button, sheet, slider).
9. **Not seen:** Safari (no WebKit in the session), a real phone, and the live pages of other galleries (the network allowed GitHub only).

**Three questions** (details in part 10):
- Q1. rlx has no DOM component: all 12 of its cells are new. Keep its switch? I think yes, marked.
- Q2. Which app does a visitor see first? I think esc, with ram as the second switch.
- Q3. grv has two looks. One switch or two? I think one (look 6 comes later as a folder).

## 1. Architecture

```mermaid
flowchart LR
  subgraph toolkit
    LIB["ui/lib/core.js, one file per part, lib.css<br/>behaviour, no look"]
    CON["ui/lib/parts/*.json<br/>contract of each part"]
    CHK["ui/front-check.mjs<br/>does a front end keep the contract?"]
    BLD["ui/gallery/build.py"]
  end
  subgraph front["front end = one folder per app"]
    CSS["components.css"]
    MK["markup/part.html"]
    TOK["design/tokens.json (own names)"]
    ROLE["roles.json + app.toml"]
  end
  CON --> LIB
  CON --> CHK
  front --> CHK
  LIB --> APP["the app: lib copy + its front end"]
  front --> APP
  LIB --> BLD
  front --> BLD
  BLD --> SB["/systems/ switchboard<br/>one shadow root, sheet swapped"]
```

**Library** (`ui/lib/`). Plain JS modules, no dependency, no build. It finds a part by `data-part="slider"` and an element by `data-el="input"`. It adds roles, keys, focus and state. State is in ARIA and native attributes (`aria-checked`, `open`, `value`). It sends one event, `partchange`, before the state changes; `preventDefault()` leaves the state to the app. `mount(root)` puts the listeners on a root (the document or a shadow root). The library makes no element, sets no class, and reads no token. It sets no style; the one exception is the number `--at` of the slider (part 2). One file per part (`slider.js`) and one `core.js`, so a part has its own hash.

**Contract** (`ui/lib/parts/<part>.json`). For each part: elements, states, events, what a front end must draw, what the library must not do. The check and the gallery read the same file.

**Front end** (a folder). `components.css` (any class names, any structure), `markup/<part>.html` (the markup as the app writes it, with `data-part` and `data-el` on the elements of the contract; decoration has no words), `design/tokens.json` (the app's own names, format of `tokens/README.md`), `roles.json` (which token is `ground`, `text`, `accent`, `line`; used by the check and by the switch swatch), `app.toml` (name, one line, live link, case link, screens), `fonts/`. A front end may have `front.js` for what CSS cannot draw (text fitted to its box, a frame loop, a drawn ground): `start(root)` gives back `stop()`, it reads state and never writes state, ARIA or the focus; the check fails on such a write. Sound and haptics stay in the app: the app listens for `partchange`. The gallery says per theme which trait it does not show (sound, haptics, canvas).

**Structural CSS** (`ui/lib/lib.css`), complete list: `[hidden]{display:none!important}`, scroll lock while a modal sheet is open, and the 16 px floor of a text field (iOS zoom; a floor with `max()`, so a front end's larger size wins). Selectors are in `:where()`, so one class of a front end wins. Each rule has a name and a reason in the file. The check fails on any other property. In the gallery the file is adopted in the shadow root, and the scroll lock rule is also in the page.

**Gallery build** (`ui/gallery/build.py`). Reads each front folder; writes one page, one CSS file per front and mode set, one font file list. A new folder appears with no change of the page.

```
ui/
  lib/            core.js  <part>.js  lib.css  parts/<part>.json  parts/<part>.html (bare markup, the words of the grid)
                  parts.json (manifest: name, version, sha256 of each part)   lib.spec.ts
  fronts/<app>/   components.css  markup/  design/tokens.json  roles.json  app.toml  fonts/
  front-check.mjs front-check.test.mjs
  gallery/        board_build.py  board.js  frame.css  records.json  out/ (written, not committed)
```

**Ruling: where a front end lives.** In `ui/fronts/<app>/` of the toolkit until the app moves (G11); then the folder moves to `front/` in the app's repo and the portfolio fetches it as it fetches `portfolio/` today. Why: G10 needs no write to eight repos. Cost if wrong: one folder move and one line in `sources.toml` per app.
Said plainly: learning and rlx never move, and grv and wado-ryu move only in small parts. Their folders stay in the toolkit as **gallery skins**: a look of the app that is drawn for the gallery, by a session and not by the app. The page says so.
**Ruling: the side door.** `ui/fronts/` has no shared file. A front end imports nothing from another front end or from the library. The check fails on `@import`, on a `--k-` or `--ks-` name, on a class that begins with `k-`, and on two front ends that are too alike: for each part it compares the computed styles of the contract's elements (box, border, radius, shadow, font, spacing, display) and fails when two front ends are equal in more than 80 % of them. Cost if the number is wrong: one constant.
**Ruling: the words of the grid** (`lib/parts/<part>.html`) are gallery content, the same for each theme so that only the look differs. No app takes them.

## 2. The contract of a part, in full for three parts

**Button** (`data-part="button"`)
- Elements: one `button` or `a`. A variant (main, quiet, icon) is the front end's own class: the library does not read or list variants.
- States: rest, hover, focus-visible, pressed (`:active`), `disabled` or `aria-disabled="true"`, busy (`aria-busy="true"`), on (`aria-pressed="true"`, only when the app sets `aria-pressed`).
- Events: the native `click`. With `aria-pressed`: `partchange {on}` before the change.
- The front end must draw: each state above in each mode; a focus mark with 3:1 against the ground; a hit area of 44 by 44 px or more; text at 4.5:1; no motion with `prefers-reduced-motion` other than opacity.
- The library must never: set a style, a class or a size; act on `pointerdown` (a press look is CSS); stop a native click.

**Sheet** (`data-part="sheet"` on a native `dialog`)
- Elements: `dialog` (root), `heading` (h1 to h3), `close` (a button, 1 or more), `body`. Opener: any element with `data-opens="<id>"`.
- States: closed, open (`[open]`, `:modal`), opening and closing (`@starting-style`, `transition-behavior: allow-discrete`: CSS only), scrolled body.
- Events: native `cancel` (the app can refuse), native `close`. The library uses `requestClose()` for the scrim tap and Escape, so there is one path. `closedby="any"` where the browser has it (Chrome 134, iOS 27.3), the hand-written scrim tap elsewhere.
- The library does: name from the heading, focus kept inside, focus back to the opener (also when the app drew the opener again), `aria-haspopup` on the opener.
- The front end must draw: the open sheet, its `::backdrop`, the close control, the focus mark, a body that scrolls at 390 by 600 px. Position, edge, handle, direction and motion are free.
- The library must never: set the position or the size; add a scrim element; animate; lock the scroll in JS (the rule is in `lib.css`).

**Slider** (`data-part="slider"`)
- Elements: `input` (native `type="range"`), a name (`label`, or `aria-label` as in esc), `output` (optional). Decoration (ticks, glow, bubble) is the front end's.
- States: rest, focus-visible, dragging (`:active`), disabled, at minimum, at maximum.
- Events: native `input` and `change`. No `partchange`: the range is the state.
- The library does: `--at` on the root (0 to 1, a number for a fill: the one custom property that it sets, named in the contract), `aria-valuetext` from the output's words; when the app's markup has `data-text="{value} %"`, that text of the app in the output (the library has no words and no unit of its own); `sync(el)` after a value set in code.
- The front end must draw: track, fill, thumb (hit area 44 px in the drag axis), label, value, focus mark, disabled.
- The library must never: replace the native range; handle a pointer; make a node.

A vertical dial (grv) and a canvas pad (rdr, rstr) are not this part. They stay in the app.

## 3. The 12 parts of the grid

Twelve fills 2 columns by 6 rows at 390 px, 3 by 4 at 768 px, and 4 by 3 at 1280 px, with no empty cell. Order: the parts that react to a tap come first, so the first screen at 390 px shows six live parts.

| # | Part | Why | rdr | esc | ram | rlx | grv | rstr | wado | academy |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | button | every app | has | has | has | new | has | has | has | has |
| 2 | choice (one of many, or many) | 6 apps, ARIA differs in each | has | has | has | new | has | has | has | new |
| 3 | switch | grv, rstr, wado | new | new | new | new | has | has | has | new |
| 4 | slider | shows shape and motion best | has | has | new | new | has | has | new | new |
| 5 | tabs | 4 apps, none has arrow keys | has | new | has | new | has | has | new | new |
| 6 | sheet | 6 apps, none holds the focus | new | has | has | new | has | has | has | has |
| 7 | disclosure | native `details` | new | has | has | new | new | new | has | has |
| 8 | pager | steps, pages | has | new | has | new | has | has | new | has |
| 9 | field | text input | new | new | has | new | has | has | has | new |
| 10 | card | a ground with content; no behaviour: a contract of states only, no library code | has | has | has | new | new | has | has | has |
| 11 | row | a list line; no behaviour: as card | new | new | has | new | new | new | new | has |
| 12 | toast | one app (ram) today; a live region with a timer is easy to do wrong | new | new | has | new | new | new | new | new |
| | has today | 52 of 96 | 6 | 6 | 10 | 0 | 8 | 9 | 7 | 6 |

In the table, a drawer counts as a sheet (wado-ryu, academy), and the pointer faders of grv count as a slider; its dials do not. Not in the grid: menu (native `select` in rdr and ram), progress, long press, dial, pads, canvas. portfolio is the neutral page and is no theme. A mode that an app does not have (rdr, grv look 3 and rstr are dark only; ram is light only; esc has palettes) is drawn for the gallery and marked in the same way as a new part.

What makes each look its own, beyond colour, type and radius (from the runs at 390 px):
- **rdr**: no radius at all, 1 px rules, no shadow, a hue per tab that the panel takes, 11 px square thumbs on a 1 px track, haptics per event.
- **esc**: two glass materials (raised, sunk) with a four-layer relief shadow, a press that fades two shadow layers and springs back, a sliding thumb in the segmented choice, a sheet with 30 px top corners, palettes that fade in 2.5 s, 11 haptic patterns.
- **ram**: no radius, no shadow, no grey; 2 px black rules; grids whose gaps are the rules; selected is inverted; Anton capitals of 44 to 76 px fitted by code; a drawn strike on a done row.
- **rlx**: pixel art on a 135-unit grid, stepped corners, dither, a sky that moves to dusk.
- **grv**: a hardware faceplate: 3 px corners, 2 px gaps, a 4 px colour edge for "off", a hatched frame for "next bar"; one frame loop writes the motion; look 6 is a light putty body with knob caps.
- **rstr**: chrome with no hue; "chosen" is a lighter plate and a 1.5 px inset edge; one filled control; an icon on every option; nothing scrolls.
- **wado-ryu**: a fixed layer of moving contour lines and a glow, tinted gradients on tiles, a sheen and a spring on hover, glass bars, ghost kanji.
- **academy (learning)**: hard corners, rules for shadows, flat tinted bands, mono capital eyebrows, contour drawings that swell.

## 4. The switchboard

```
390 px                                   1280 px
┌──────────────────────────────────┐     ┌──────────────────────────────────────────────────────────────┐
│ SYSTEMS   8 looks, 1 library     │     │ SYSTEMS  8 looks, 1 library                  [light | dark]  │
├──────────────────────────────────┤     │ [rdr][esc][ram][rlx][grv][rstr][wado][acad]                  │
│ ┌──────────────┐┌──────────────┐ │     ├──────────────────────────────────────────────────────────────┤
│ │ 1 button     ││ 2 choice     │ │     │ ┌───────────┐┌───────────┐┌───────────┐┌───────────┐         │
│ └──────────────┘└──────────────┘ │     │ │ 1 button  ││ 2 choice  ││ 3 switch  ││ 4 slider  │         │
│ ┌──────────────┐┌──────────────┐ │     │ └───────────┘└───────────┘└───────────┘└───────────┘         │
│ │ 3 switch     ││ 4 slider     │ │     │ ┌───────────┐┌───────────┐┌───────────┐┌───────────┐         │
│ └──────────────┘└──────────────┘ │     │ │ 5 tabs    ││ 6 sheet   ││ 7 disclos.││ 8 pager   │         │
│ ┌──────────────┐┌──────────────┐ │     │ └───────────┘└───────────┘└───────────┘└───────────┘         │
│ │ 5 tabs       ││ 6 sheet      │ │     │ ┌───────────┐┌───────────┐┌───────────┐┌───────────┐         │
│ └──────────────┘└──────────────┘ │     │ │ 9 field   ││ 10 card   ││ 11 row    ││ 12 toast  │         │
│  (7 to 12 below, same grid)      │     │ └───────────┘└───────────┘└───────────┘└───────────┘         │
├──────────────────────────────────┤     ├──────────────────────────────────────────────────────────────┤
│ [rdr ][esc ][ram ][rlx ]  ◐      │     │ esc: one line. Live app → Case →     │ screens (scroll-snap) │
│ [grv ][rstr][wado][acad]         │     │ How it is managed: numbers from the records                  │
└──────────────────────────────────┘     └──────────────────────────────────────────────────────────────┘
  fixed at the foot: thumb zone            switches above the grid; the foot bar is not fixed
```

- **First screen at 390 px**: one title line, six live cells, the switch bar. Nothing else.
- **One thumb**: the bar is fixed at the foot, 2 rows of 4, each switch 86 by 48 px, with the app's short name and three dots (ground, text, accent from `roles.json`). All eight are in view: no scroll and no menu. The mode switch (◐) is the ninth control.
- **Under the grid, in this order**: the app behind the theme (name, one line, live app, case); its screens; then "how it is managed" with numbers that the build reads from the records (lines and bytes of the library, bytes of each front end, the count of parts, the measured swap time of the last gate run). No speed claim that a record does not hold.
- **A swap**: the build has one constructed style sheet per front end. A tap sets `root.adoptedStyleSheets = [lib, frame, front]`, then dresses each cell: it stamps the front end's `markup/<part>.html`; each element there with a `data-el` is a place; the live element with the same `data-el` (the n-th for the n-th) takes the classes of the place and is moved to it (`moveBefore` where it exists, `insertBefore` and a focus call elsewhere). The same nodes stay, so value, checked item, open state and typed text stay. A modal sheet is not moved: only its children are.
- **What moves**: the grid cuts in one frame. No fade: a cut shows that all changed at once, and it costs no time. The marker of the selected switch slides 120 ms (not with reduced motion). The text below the grid changes with no motion.
- **The neutral frame**: system font, one grey scale, no accent, no radius above 2 px. The frame owns the grid tracks only (columns, and one block size per row, so no theme moves the layout). The ground, the padding and the density inside a cell are the front end's. A sheet and a toast open over the page, in the front end's look, from an opener in their cell. The part name and the mark "new for the gallery" are frame text under each cell.
- **Light and dark**: the second switch sets `data-mode` on the host; the first value comes from the system. Front end tokens are written for `:host` and `:host([data-mode="dark"])`.
- **Address**: `?theme=esc&mode=dark`, written with `history.replaceState`; a wrong name falls back to the first theme.
- **Keyboard**: the switch bar is a choice part of the library in the frame's look (arrow keys, one tab stop). The grid follows in tab order. Keys 1 to 8 are not used: they would take keys from the fields.
- **Fonts**: `@font-face` in a shadow tree is not dependable (WPT pull 44993). The build writes all faces at document level with a family name per front end (`esc/Inter`), `font-display: swap`. The page loads the faces of a theme on `pointerenter` and `focus` of its switch and all others when the page is idle.
- **Without JavaScript**: the build writes the first theme as a declarative shadow root (`<template shadowrootmode="open">` with a `<link>` to that front end's CSS). Native parts work (details, range, field, buttons). Each switch is a link to `/systems/<app>/`, a static page of the same grid in that look. These pages replace today's token pages; each keeps a link to its tokens.
- **Avoid** (from the gallery review): themes that differ in colour only, a configurator with knobs, a code export panel, a reset of state on a swap, layout shift, a font flash on the first tap, more than one accent in the frame.

## 5. Research: one recommendation per point

**1. The base: our own `kit.js`, on native elements. Lost: Zag.js.** Zag is the only outside base for plain DOM, Preact and React. It keeps the state in a machine per part (a second state), ships as npm packages (a build step for five apps that have none), and its vanilla dialog is 21.7 kB gzip (own measure with esbuild 0.28.2; no source states a size) against 3,962 bytes gzip for all of `kit.js`. Base UI, Radix, React Aria and Headless UI need React; Melt needs Svelte; Ark has no plain or Preact adapter; Web Awesome brings a look and shadow DOM per component; Lit and custom elements are packaging, not behaviour. The cost of our own: the accessibility tests are ours. Rule for a part that is hard (combobox, menu, date picker): take that one Zag machine inside the app; do not write it.
Native features that keep the library small: `dialog` with `requestClose()` (iOS 18.4) and `closedby` (iOS 27.3, so the fallback stays for a year), `details name` (iOS 17.2), `@starting-style` (iOS 17.5), `inert`. Not used yet: `base-select`, scoped view transitions, `popover=hint`, `interpolate-size`, `commandfor` (iOS 26.2: too new for the Android WebView of an old phone).
**Preact and React with no second state.** The app renders the ARIA attribute from its state and puts `data-controlled` on the part. The library then sends `partchange` and writes nothing; it still does keys and focus. Preact: `onpartchange={...}` works (Preact uses `addEventListener`; the name is all lower case for that reason). React 18 from a CDN (wado-ryu): a ref and `addEventListener` in `useEffect`; React ignores an unknown `on*` prop on a plain element (read in the source of v18.3.1 and v19.0.0; the app loads 18.2.0). React listens at its root container, so a `stopPropagation()` in a React handler hides a click from a listener on the document: `mount()` takes the app's root. For grv, "next bar" is a `preventDefault()` and a later render.

**2. Swap: one open shadow root, the adopted style sheet replaced, live nodes dressed again. Lost: one iframe per theme** (state is lost, 69 ms median and 100 ms worst). `@scope` lost second: the page's CSS still reaches in, and Safari 26.0 to 26.3 does not apply `@scope` rules to `input` and `textarea` (browser-compat-data; the bug tracker was not opened). `@layer` with `data-theme` separates by convention only.

| Trial, 390 px, Chromium 159, 21 swaps each | CPU 4x | CPU 6x, 12 parts | CPU 6x, 24 parts |
|---|---|---|---|
| Shadow root, sheet replaced, nodes moved (tap to frame, median / worst) | 14 / 20 ms | **20 / 42 ms** | 41 / 71 ms |
| The same with no `moveBefore` (the Safari path) | | 29 / 112 ms | |
| Stamp again and restore the state from a snapshot | 17 / 29 ms | 22 / 30 ms | 66 / 118 ms |
| iframe with a new document | 54 / 60 ms | 69 / 100 ms | 85 / 149 ms |

Also measured: slider value 73, the checked item and the focus stayed; the nodes were the same objects; a page rule `label{color:red!important}` and `input{outline}` did not reach the grid. A modal `dialog` in the shadow root opens in the top layer with the front end's `::backdrop`, takes its name from a heading in the same root, and stays modal through `moveBefore`; `appendChild` ends the modal state (reason for "the dialog is not moved"). A click inside arrives at the document with the host as target: the library must listen on the root that it is given. Limits of the trial: its 12 parts are 6 sliders and 6 choices; no sheet in the swap, no field, no font file, no frame sheet beside the front sheet, and each look set `:host{all:initial}`. So "typed text stays" and "an open sheet stays" follow from "the same nodes" and are not measured: S1 measures them. The 200 ms limit is the one of the step. The trial is in a scratch folder and is not committed; the two looks were invented for it. Frames in headless Chromium come every 16.7 ms, so "tap to frame" has that grain.

**3. The gallery.** Closest example: shadcn/ui "create" (12 Dec 2025), which changes component code and not only colours, for the stated reason that all apps looked the same. CSS Zen Garden is the proof of "one markup, many looks", with fixed markup. Radix Themes and daisyUI change a few knobs or colours: every result is still that kit. Material's theme builder has many side controls and its repo was archived on 23 Jul 2026. What makes it clear in ten seconds (a judgement, not measured): the same 12 parts at the same places; the first two themes as unlike as possible in shape, density and motion; switches with the app's name; one state that stays through a tap; one line of fact. The live pages were not opened: this point stands on repo documents.

**4. Growth.** Rules of entry, all four needed: (a) behaviour or meaning only, no CSS property but those of `lib.css`; (b) two apps need it, or one app and a WAI-ARIA pattern, or, for an instrument (a part that a person plays or reads and that no form has: `docs/plans/2026-12-23-components.md`), one app, where it worked first; (c) it worked in an app first; (d) it comes with its tests and its contract file in one pull request of one part. Radix writes the same line: no visual parts such as a box, a chip or a badge. A part has its own version and hash in `ui/lib/parts.json`. An app takes a part by copy (`ui/take.py <part> --into <folder>` copies `core.js` and `<part>.js`), and the guard lock that exists today holds the hash. `drift/` then says which app is behind on which part, and the front check says which front end has no markup for a new part; the gallery draws that cell as "not drawn yet". No tool that was read (shadcn registry, copier) has a lock hash per file: this is ours. The "two apps" rule is a house rule; no source states it.

## 6. Today's `ui/`, file by file

| File | What happens |
|---|---|
| `kit.js` (203 lines) | Changes, becomes `lib/core.js` and one file per part: `data-part` and `data-el` for `k-` classes, `mount(root)` for the document listeners, `partchange` for `k-change`, `data-controlled`, `byId` on the root. The logic of choice, tabs, pager, slider, sheet stays |
| `kit.css` (155 lines) | Goes. Its three structural rules move to `lib/lib.css`. The rest is a look that 93 tokens steer: the shared look that this step removes |
| `contract.json` (93 `--k-` names, 14 `--ks-`) | Goes. `lib/parts/*.json` replaces it. The 14 semantic names shrink to 4 roles in each front end's `roles.json` |
| `tokens/base.css`, `plain.css` | Go |
| `tokens/rdr.css`, `ram.css`, `esc.css` | Go, after their source lines and `@gap` notes are read into `fronts/<app>/` (the `@gap` list is the to-do list of each front end) |
| `check.mjs`, `check.test.mjs` | Change, become `front-check.mjs`: the literal scan of the library stays; the token name check goes; the contract checks come |
| `gallery/build.py` | Stays until S12 (`design/new-system.py` loads it), then goes. The switchboard is a new file, `gallery/board_build.py` |
| `gallery/parts/*.html` | Change, become `lib/parts/<part>.html`: bare markup and the words of the grid |
| `gallery/*.html`, `compare.css` (730 lines), `gallery.css`, `states.css`, `shots/` | Go |
| `gallery/fonts/`, `fonts.css` | Move into the front ends that use each face |
| `tests/kit.spec.ts` (417 lines) | Changes, becomes `lib/lib.spec.ts`: the same key, role and state tests, on bare markup with no CSS, in the document and in a shadow root |
| `tests/fixtures/`, `gallery.site.ts`, `gallery.config.ts` | Change: fixtures are written from `lib/parts/`; the rule pack runs on each theme and mode |
| `README.md` | Written again |

Outside `ui/`, files that name the kit today (count of lines with a kit name): `design/new-system.py` 28, `test_design.py` 15 (and `test_new_system.py`), `directions.py` 6, `check.py` 5, `lock.py` 3, four `.mjs` files 5, `design/contract.json` 1; `template/files/www/tokens.css` 33, `index.html.jinja` 5, `app.css` 3, `tools/build.mjs` 1. No app repo has a `k-` class, a `--k-` name or a kit file in its code (searched in all nine; two documents of esc name `--ks-`). The portfolio's `tools/systems.py` uses the toolkit's token showcase, not the kit.

## 7. Rows, one session each

Every row ends with the repo's own gate green, and from S2 on with `node ui/front-check.mjs`. Model: "strong" or "fast" (the fast one where the work is mechanical). Q1 and Q3 have a default (part 10): S8 and S7 use it when there is no answer.

| Row | Goal | Files | Done when (the command that proves it) | Size | Model | Needs |
|---|---|---|---|---|---|---|
| S1 | The switchboard seed that Pedro opens on his phone: esc and ram, three parts (button, sheet, slider), the swap, light and dark, the address | `ui/lib/core.js`, `button.js`, `sheet.js`, `slider.js`, `lib.css`, `parts/{button,sheet,slider}.*`, `ui/fronts/{esc,ram}/`, `ui/gallery/board.js`, `frame.css`, `board_build.py` (new; the old `build.py` is not touched) | `python3 ui/gallery/board_build.py --one-file && cd ui && npx playwright test swap` passes: a swap at CPU 6x and 390 px is under 200 ms in 21 of 21 runs with the lib, frame and front sheets together; value, typed text, focus and an open sheet stay; a page rule does not reach the grid; a second `mount()` is refused. Not a command: the one file `ui/gallery/out/switchboard.html` is published as a private page and its link is in the pull request | L | strong | this plan |
| S2 | The front check | `ui/front-check.mjs`, its test | `cd ui && npx playwright test front-check` (the check needs a browser): one planted fault per rule fails. "A state not drawn": the element in that state has the same computed paint as at rest, and the front end does not list the state under `same_on_purpose` with a reason. The others: contrast, hit size, a mode missing, no focus mark, motion with reduced motion, a `:root` or `body` selector, `@import`, a `k-` name, a state write in `front.js`, two front ends too alike (part 1) | M | strong | S1 |
| S3 | Parts 2, 3, 5, 7, 8 in the library (choice, switch, tabs, disclosure, pager), controlled mode, a WebKit project if the browser can be installed | `ui/lib/`, `lib.spec.ts` | `cd ui && npx playwright test lib` passes in the document and in a shadow root; each old test of `kit.spec.ts` has a new one (a list in the pull request) | M | strong | S1 |
| S4 | Parts 9 to 12: field and toast in the library; card and row as contract files only | `ui/lib/` | as S3; the toast test: a live region, a timer that stops on focus, one at a time | M | strong | S3 |
| S5 | esc and ram drawn for all 12 parts and both modes | `ui/fronts/{esc,ram}/` | `node ui/front-check.mjs ui/fronts/esc ui/fronts/ram` passes; not a command: the pictures of the parts that the app has stand beside shots of the app at 390 px in the pull request, for Pedro's eye | L | strong | S2, S4 |
| S6 | rdr and rstr front ends | `ui/fronts/{rdr,rstr}/` | as S5 | L | strong | S5 |
| S7 | grv (look 3) and wado-ryu front ends | `ui/fronts/{grv,wado}/` | as S5 | L | strong | S5 |
| S8 | academy and rlx front ends | `ui/fronts/{academy,rlx}/` | as S5; rlx: all 12 marked new | L | strong | S5 |
| S9 | The whole page: bar at the foot, app section, screens, numbers from records, no-JS pages, fonts on intent | `ui/gallery/` | `npx playwright test board`: the six rules of part 4 each have a test (first screen, address, keys, reduced motion, no JS, no layout shift between themes: each cell rectangle is equal in all themes that exist); `records.json` is written by the build from file sizes and from the last swap test, and the page shows no number that is not in it | M | strong | S5 |
| S10 | `/systems/` on the portfolio (in the portfolio repo) | its `tools/systems.py`, `build.py`, one template, tests | the portfolio's fast check passes; `verify` passes on `/systems/` at five widths in both modes; the old token pages are linked | M | strong | S9, with the themes that exist. **Ruling**: the portfolio's rules `only_stylesheet` and `frame()` get one named exception, the route `/systems/`, for one script and one style sheet per front end. Why: the page cannot work without them. Cost if wrong: one line; without it the gallery lives on a page of its own and `/systems/` links to it |
| S11 | The design tools treat a direction as a whole front folder. `new-system.py` writes `design/tokens.json` and `roles.json` only, and no `components.css`: a recipe that draws components for every product is the kit again. The components of a direction are drawn by hand (a session), per direction | `design/directions.py`, `new-system.py`, `lock.py`, `check.py`, `contract.json`, tests | `python3 -m pytest design` passes; `grep -rnE "\-\-ks?-|\bk-[a-z]" design` gives no line; the tern fixture holds three hand-drawn front folders that pass the front check and are not too alike | L | strong | S2, S4 |
| S12 | A new product starts with the library and an empty front end: bare native elements, `lib.css`, a `components.css` with no rule. No look is shipped. Its gate runs the rule pack on the bare page and the front check in the mode `empty` (structure only) until the design stage fills the folder. The old kit goes | `template/files/www/`, `tools/build.mjs`, `ui/kit.*`, `ui/contract.json`, `ui/tokens/`, old gallery files, READMEs | a scratch `copier copy` builds and its page passes the rule pack; `grep -rnE "\-\-ks?-|\bk-[a-z]" ui template design --exclude="front-check*"` gives no line | M | fast | S3, S4, S10, S11 |
| S13 | Growth tools | `ui/lib/parts.json`, `ui/take.py`, `drift/drift.py`, `guard/` lock list | `python3 -m pytest ui drift`: a part that changed in the toolkit shows as "behind" for a scratch app; a front end with no markup for a new part is named | M | fast | S4 |

S1 to S5 give a gallery with two themes that is true. S6 to S8 can run at the same time. S10 can ship after S9 with as many themes as exist. S1 is the largest row: if it does not fit one session, it stops after the swap test and the two front ends keep one part less.

## 8. Every app on the library (G11)

Rules for each part of each app: one part, one pull request; computed styles and pictures equal in each state before and after; the app's old code for the part goes in the same pull request; work can stop after any part. No app has picture baselines of its UI today. So the first session of each app makes them (the `screens` check of `design/`, pictures from GitHub Actions), and that session changes no code. Lines are estimates from the inventory, for the app's own code; the copied library (about 300 lines for all 12 parts, est.) is not counted.

| App | Built how | Parts that fit | Never | Lines go / come (est.) | Tests that protect | Risk | Verdict | Sessions |
|---|---|---|---|---|---|---|---|---|
| esc | plain DOM, 1,524 JS, 302 CSS | sheet, choice (chips and segmented), disclosure, slider | pan, scenes (canvas), breath ring | 60 / 25, 5 files | 89 node tests, none of the page | haptics hang on the old handlers: they move to `partchange` | **Move now, first** | 3 |
| ram | plain DOM, 3,625 JS, 595 CSS | 7 sheets, tabs, choice, toast, field | board and tiles, long press, speech | 120 / 50, 3 files | 143 node tests; a smoke script of 1,881 lines that reads the markup | the smoke script; the Android WebView version for `dialog` features | **Part by part, second**: sheets first | 4 (2 for the sheets) |
| rstr | Preact 11, all in one `App.tsx` of 1,232 lines | sheet, tabs, choice | poster canvas, preview gestures, thumbnails | 30 / 35, 2 files | 664 tests, nearly all on the engine | no test of the UI | **Its two sheets now** (Escape and focus are broken today), the rest when a screen is touched | 2 (1 for the sheets) |
| rdr | plain DOM, 898 JS, 73 CSS | tabs, choice (toggles get `aria-pressed`), slider | radar, pad, bloom (canvas) | 30 / 15, 1 file | 2 node files, audio probes | the tab bar is cloned for a second layout | Part by part, when a screen is touched | 2 |
| grv | Preact 10, 7,486 UI lines; taps by any finger, "next bar" | sheet (5 uses), arrow keys for tabs and radio groups | dials, faders, pads, lanes, step grid; its tap model | 25 / 40, 3 files | 1,083 tests, 15 files on the UI | the library acts on `click`, grv on each finger: only the sheet and the keys are safe | Sheet only, when a sheet is touched. **Gains little else** | 2 |
| wado-ryu | React 18.2 from a CDN, one file, JSX compiled in the browser, 546 inline styles, 6 ARIA attributes in all | drawer (sheet), disclosure, choice | background layer, router, galleries | 60 / 120, 1 file | 7 node tests | "nothing visible changes" is hard to prove with inline styles; no build | Gallery front end only. Drawer and disclosure if the page is touched: **the largest accessibility gain and the largest cost** | 3 |
| learning (academy) | Python generator, `shell.js` 379 lines, state in ARIA today, native `details` | none worth it | figures, router | 0 / 0 | 24 Playwright tests | none | Gallery front end only. **Gains nothing** | 0 |
| rlx | canvas, 3 DOM elements | none | all | 0 / 0 | simulations | none | Gallery front end only. **Never moves** | 0 |
| portfolio | static, no component JS | none | all | 0 / 0 | 385 tests | none | The host of the gallery. Nothing moves | 0 |

**Total**: 16 sessions for every row above; **6 for the smallest version** (esc 3, ram sheets 2, rstr sheets 1). What Pedro gets for the 6: ten sheets in three apps that hold the focus and close with Escape, chips in esc that a screen reader can read, and proof in one plain app and one Preact app that the library and a front end work in a real product. What he does not get: any change that he can see. That is the rule of G11.

**esc goes first** because it is plain DOM with no build, its token file is the only one already shaped by component, four of its parts gain real accessibility, and it is one of the two themes of S1, so its front end exists.

**Is "a deep refactoring" right?** For esc, ram, rdr and rstr: no. It is a replacement of 5 to 60 lines of behaviour per part, behind picture checks. For grv: no, and it should not be made deep; its controls are instruments, not form parts. For wado-ryu: yes, and the plan does not start it. For learning, rlx and portfolio there is nothing to refactor. The front end methodology itself (a folder per app that the gallery can load) needs no change in any app: that is G10, and it is done by S5 to S8.

## 9. Risks, each with its check; and what the plan does not know

| Risk | The check that shows it |
|---|---|
| A shared look comes back: front ends copy from each other, or the library grows CSS | `front-check`: equal CSS for a part in two front ends fails; any property in `lib.css` outside the named list fails; a `k-` or `--k-` name fails (S2) |
| A swap is slow on a real phone, or fonts flash | The swap test at CPU 6x in the gate (S1); one manual run on Pedro's phone at S1 and at S9 |
| Safari differs (`moveBefore` missing, `@font-face`, `closedby`) | The trial's path with no `moveBefore` passed in Chromium only. A WebKit project in the Playwright config of `ui/` (S1 tries to add it; if the browser cannot be installed, the row says so) |
| A gallery front end drifts from the real app | S5 to S8 compare by eye one time. After an app moves, its app uses the same folder, and the app's own picture check holds it. Before that: nothing holds it; the page says "drawn for the gallery" where true |
| A G11 pull request changes a pixel | The `screens` check on baselines that are made before the first part |
| The library breaks an app with Preact (two owners of one attribute) | `lib.spec.ts`: with `data-controlled`, a MutationObserver sees no attribute write by the library (S3) |
| Two copies of the library in one page act twice | `mount()` marks its root and refuses a second mount, with a test (S1) |
| The portfolio's rules refuse the page (one style sheet, no script, fixed word list) | The portfolio's own fast check in S10; the exception is one named route |
| Fonts of an app may not be copied (wado-ryu uses Google Fonts) | S7 reads the licence of each face; a face with no file in the repo is named, and the front end uses the next face of the app's own stack |

Not known:
- How Safari on iOS and a real Android phone do the swap. Not run: no WebKit and no device in the session.
- How the live galleries (Radix, shadcn, Material, Carbon, daisyUI, Zen Garden, Storybook) look on the first screen. Their sites were not reachable; only their repos were read.
- If our key handling matches the WAI-ARIA patterns in a screen reader. No library that was read publishes a conformance report; React Aria's device list (VoiceOver, TalkBack, NVDA, JAWS) is the list to copy for a manual pass.
- The WebView versions of the Android builds of esc, ram and rlx.
- The line counts of part 8 are estimates. The session counts are estimates too: no row was tried. The swap time of the real 12 parts with real fonts is not measured: S1 measures 3, S9 measures 12.

## 10. For Pedro

- **Q1. Keep a switch for rlx?** All 12 of its cells would be new, in pixel art, because the app is a canvas. I think yes: it is the strongest proof of "a new look fast", and each cell says that it is new. The option that lost: seven switches, and rlx only as a case link. Costly to undo only in work: one session (half of S8).
- **Q2. Which app is first on the page?** I think esc first and ram second: soft glass with depth against flat ink with no radius is the largest difference in one tap, and ram's light ground makes the first tap also a change of mode. The option that lost: ram first (it loads faster, with one font and no shadow).
- **Q3. One switch for grv, or two?** grv has two complete looks over one markup. I think one switch (look 3, the app's default) and look 6 later as its own folder: nine switches break the bar of 2 by 4 at 390 px. The option that lost: two switches now, which shows your point inside one app.

## 11. Review by a fresh reader (it did not write the plan)

Fifteen findings. Applied: 12. Rejected: 3.
1. "A front end has no JS" removes the traits that code draws. Applied: `front.js`, presentation only (part 1).
2. `new-system.py` and the template bring a shared look back. Applied: the tool writes tokens and roles only; the template ships no look (S11, S12).
3. Half of the front ends never leave the toolkit. Applied: named "gallery skins"; "too alike" is a measure on computed styles (part 1).
4. The frame flattened the density. Applied: the frame owns the tracks only; S1 tests the three sheets together (part 4).
5. Four roles and two modes force invention. Half applied: `accent` may be empty in `roles.json`. Rejected for the modes: the step asks for light and dark; an invented mode is marked.
6. `data-kind` is the kit's list of kinds again. Applied: variants are the front end's own classes (part 2).
7. The slider forced a label element and words. Applied: `aria-label` is a name; the text is the app's; `--at` is the named exception (parts 1, 2).
8. `lib.css` beat a front end's class and could not lock the scroll from a shadow root. Applied: `:where()`, and where the file loads (part 1).
9. Card and row have no behaviour. Applied: contract files only, no library code (part 3, S4).
10. S1 did not stand alone. Applied: a new build file, `--one-file`, the front check from S2 on (part 7).
11. The swap and the hash per part were not defined. Applied: `data-el` places (part 4); one file per part (part 1).
12. Done-when lines with no command, and wrong needs. Applied in S2, S5, S9, S10, S12.
13. Wrong facts. Applied: wado-ryu has 546 inline styles and 6 ARIA attributes; `kit.js` is 3,962 bytes gzip; rstr has two sheets. Rejected: "academy has no sheet" (its drawer is counted as a sheet, now said) and "grv has no slider" (its pointer faders are counted, now said).
14. The trial proves less than the text said. Applied: its limits are written out (part 5).
15. "The line counts of app repos are private detail." Rejected: all nine repos are public; the plan has no name and no personal detail.

## Sources

Opened on 2026-12-22. The session's network reached GitHub and the npm registry only.
- Libraries: READMEs and docs sources of chakra-ui/zag, chakra-ui/ark, mui/base-ui, radix-ui/primitives (and `philosophy.md`), adobe/react-spectrum, tailwindlabs/headlessui, melt-ui, shoelace-style/webawesome, lit/lit, under https://github.com/ ; versions and dates from https://registry.npmjs.org/ (Zag 1.49.5 of 2026-12-18, Base UI 1.10.0 of 2026-12-18, radix-ui 1.9.1 of 2026-12-17, react-aria-components 1.23.0 of 2026-12-02, Headless UI 2.2.10 of 2026-04-07, Lit 3.3.3 of 2026-05-14, Web Awesome 3.16.0 of 2026-12-09). Sizes: own measure.
- Platform support: https://github.com/mdn/browser-compat-data v8.1.14 (2026-12-17), https://github.com/web-platform-dx/web-features v3.51.0 (2026-12-17), https://github.com/mdn/content (dialog, `moveBefore`, `@scope`, font loading; undated).
- Frameworks: preactjs/preact `src/diff/props.js`; facebook/react v18.3.1 and v19.0.0 `ReactDOMComponent.js`; reactjs/react.dev React 19 post (2024-12-05) and React 17 RC post (2020-08-10).
- Shadow DOM and fonts: https://github.com/web-platform-tests/wpt/pull/44993 (2024-03-08), https://github.com/w3c/csswg-drafts/issues/1995 (2017 to 2021), WICG reference-target explainer (undated).
- Galleries and growth: shadcn-ui/ui docs sources (registry pages; "create" changelog of 2025-12-12), radix-ui/themes, https://github.com/material-foundation/material-theme-builder (archived 2026-07-23), carbon-design-system/carbon `packages/themes`, https://github.com/mezzoblue/csszengarden.com , saadeghi/daisyui, storybookjs/storybook themes addon, openui/open-ui proposal guide, copier-org/copier `docs/updating.md`, mui/base-ui and adobe/react-spectrum `CONTRIBUTING.md`.
- **Not opened**: every live site (zagjs.com, ark-ui.com, base-ui.com, radix-ui.com, react-spectrum.adobe.com, headlessui.com, melt-ui.com, webawesome.com, lit.dev, ui.shadcn.com, m3.material.io, carbondesignsystem.com, csszengarden.com, daisyui.com, storybook.js.org, open-ui.org), developer.mozilla.org, caniuse.com, web.dev, webkit.org, developer.chrome.com, the W3C APG, bundlephobia.com, the Chromium, WebKit and Mozilla bug trackers.
