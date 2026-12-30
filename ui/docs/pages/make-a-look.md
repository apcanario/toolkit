# Make a theme

The library knows what each component does. A theme says how it is drawn. A theme is one folder, and it can be anywhere on your disk. You begin with a copy of the starter, which is plain on purpose: it is there to be left.

There are three ways, and they are not the same thing. **A wild theme** gives values, drawings and rules to the components that the library draws, and no markup: some hours. It stands [below](#a-wild-theme-with-no-markup). **A tint** is a theme that exists, in your colours and your typeface: an hour. **A theme** is your own drawing of each component: some days, or some hours for an agent.

You need a clone of this repo (`<toolkit>` below; run `npm ci` in it one time), Node 22, Python 3.11, and Chromium: `npx playwright install chromium webkit` in the clone. You have a Chromium already? `export VERIFY_CHROMIUM=<its path>`.

```
cp -r <toolkit>/ui/concepts/starter my-look       # then change "starter" to the name of your folder: app.toml, the @font-face lines, "face" in tokens.json
node <toolkit>/ui/front-check.mjs my-look --all   # up to a minute: is it complete? The faults, how to repair them, and my-look-check.html: a picture of each fault, and of each control in each state
python3 <toolkit>/ui/front-check-live.py my-look  # my-look-live.html: all components live, to press, by day and by night
```

## Level 1: a tint

Five decisions, all in `design/tokens.json`. Write a colour short, as `#rrggbb`: `"$value": "#1d3b2a"`, in place of the whole `{ … }`. A colour has two values: one in the set `light`, one in `dark`. The typeface has one.

| | Decision | What it does | What the check says when it is wrong |
|---|---|---|---|
| 1 | `ground` | the paper, and the words on a full button | `mode`: light and dark are one |
| 2 | `text` | the words, and the soft ones that are made from it | `contrast`: "Day" has 3.9:1, not 4.5:1 |
| 3 | `accent` | what is chosen | `contrast`: words in the ground colour stand on it, so 4.5:1 against the ground |
| 4 | `line` | the edge of a field, a switch, a button | `contrast`: the edge of the field has 2.1:1, not 3:1 |
| 5 | `face` | the typeface | `licence`, `fit` |

**The typeface.** Put the file (`.woff2`) in `fonts/`, and its licence beside it as `OFL-<Name>.txt`. Take the old files out. Then write two lines in `components.css`, one for the normal weight and one for the strong one, with the name `"my-look/<Name>"`, and the same name first in `face`. A licence that says "with Reserved Font Name" wants a file `fonts/SOURCE.txt` more, with the line `From <address>, not changed`. A typeface of the system needs no file: `"face": "Georgia, serif"`. The check says in a note when that face is not on your machine.

**Then:**
1. Write `tint_of = "starter"` at the top of `app.toml`. Without it the check says: `this is a tint of starter, not a look of its own`. That is no insult. It asks what you want.
2. Run the check until it says 0 faults. One colour repairs many lines: begin with `text` and `accent`.
3. Open the live page, by day and by night. Done.

You can begin with another theme of this repo in place of the starter. Then its names are other ones: `roles.json` says which token is the ground, the text, the accent and the line. And it brings its own open faults with it (`ui/front-known.json`); the starter has none.

## Level 2: a theme

**First one sentence:** what is it made of, and what does that thing do when you press it? "The departures board of a harbour: a flap turns." Write it as `line` in `app.toml`. If two of your answers below do not follow from it, the sentence is wrong.

**Then twelve decisions, in this order.** 1 to 9 are values in `design/tokens.json`. Take tokens out and add your own: a token `glow` is `var(--glow)` in the CSS, a value that is no colour and no length has the type `string`, and `dark` holds only what is another one there. Names that the library uses are taken (`--size`, `--at`, `--to`, `--x`, `--y`, `--down`, `--turn`): the check says so. `roles.json` names your four. 10 to 12 are drawings. The examples are folders in `<toolkit>/ui/fronts/` and `<toolkit>/ui/concepts/`.

| | Decision | One theme | Another theme | The check |
|---|---|---|---|---|
| 1 | ground | ram: cream paper | esc: a lagoon of glass, no flat colour | `mode` |
| 2 | text | minimal: black ink | scifi: dark blue on air | `contrast` 4.5:1; 3:1 from 24 px |
| 3 | accent: name the one thing that it is for | minimal: only your hand has it | rcl: only the thing that is picked | `contrast` |
| 4 | line | ram: the ink itself | esc: white, a third of it | `contrast` 3:1 at a field |
| 5 | the faces, and the sizes: three, and a smaller title for the smallest tile (`@container (max-width: 200px)`) | minimal: one face, two sizes, a jump between them | portfolio: tight capitals, and small typewriter labels | `licence`, `fit` |
| 6 | the unit of space | eightbit: a dot of 2 px, all stands on it | minimal: a bar of 6 px, and an edge of two of them | `fit`, `hit size` |
| 7 | the corner | ram: square | rstr: 10 px, and 18 px at a sheet | |
| 8 | the line: how thick, and where it stands | portfolio: 3 px over and under a band, none at its side | rcl: 1 px | `alike`: a component has more than 80 % of the styles of another theme, colours not counted |
| 9 | depth | rcl: none; what is near is large | esc: raised and sunk, with two shadows | |
| 10 | how "chosen" shows beside its colour | minimal: it is large | fantasy: a flame stands behind it | `state` |
| 11 | how a press shows, and what moves | eightbit: down or up, in whole dots | esc: it sinks and springs back | `state`, `motion` |
| 12 | the material of the instruments | ram: a thing to do, with its box | scifi: glass with an arc of light | `place`, `quiet`, `state` |

**Then draw.** Begin with `button`, for 10 and 11 are in it. Then choice, switch, slider, tabs, sheet, disclosure, pager, field, card, row, toast; the instruments last. While you draw: `front-check.mjs my-look --all --part button`, some seconds; it writes `my-look-check-part.html`. Look at the live page after each three components.

**Four rules of the markup** (`markup/<part>.html`, `instruments/<name>.html`):
- Each `data-el` of the starter stays, as often as it is there. Move it, wrap it, give it your classes. The live element takes the classes and stands in that place.
- What has no `data-el` is your drawing: an `<i>`, an `<svg>`. It has no words.
- **Three drawings of a theme can say nothing.** All others show a value or a state. In a button stand a word and a mark of 24 to 52 px, and what nobody can touch does not look like a key, a knob or a field. `front-check.mjs` counts them (`picture`), and it holds the order of the controls: low before high, back left of next (`order`).
- A tile is from 158 by 174 px to 595 by 280 px. The tile grows, a control does not. The check also reads from right to left (write `start` and `end`, not left and right), and puts in words that are 40 % longer: let rows wrap. No `:root`, `html` or `body`: tokens stand on `:host`.
- A state is there already, and you draw it and never write it: `:hover`, `:active`, `:focus-visible`, `:disabled`, `aria-busy`, `aria-pressed` (a button, any of many), `aria-checked` (one of many, a switch), `aria-selected` (a tab), `aria-current` (a row), `aria-disabled` (a pager at its end), `aria-invalid`, `[open]`, `:popover-open`; `--at`, 0 to 1, on a slider. What an instrument has stands at the top of its CSS file. A state that you want to leave as it is: `[same_on_purpose]` in `app.toml`, with your reason.

**The dense size, when your theme is for a desktop.** Write it as rules on `:host([data-size="dense"])`, at the end of each CSS file: lower controls, smaller letters, the same drawing. As soon as one such rule is there, the check opens each component that has the state `dense` a second time: a control is lower than for a finger, each target has 24 by 24 px, and the mark of the focus is in no word. With no such rule nothing is said. The parts of a desktop app (`menu`, `popover`, `tooltip`) go into `desk.css`. The example: `ui/fronts/rcl/`.

**The rule of the instruments.** The places, the sizes and the gestures belong to the component, so a hand that knows one theme knows all. Give a field, a surface or a step itself no width, no margin, no border and no transform; a corner is free, and so is a button of the components. Draw in it: `::before` and `::after` (they may turn and move), a background, an inner shadow. A drawing that leaves its box needs `pointer-events: none`, or it takes the finger from its neighbour. A hit is quiet: at its field, thin, and gone in half a second. On, off and waiting must differ with no colour. An app has no use for one? Take its files out: that is no fault (`dial.css` is of three: dial, number-drag, fader).

**The rule of the signature.** Your strongest trait is loud on a few components (three or four, the large ones: card, sheet, tabs, an instrument) and speaks by small means on the others: an edge, a corner, a texture, a letter, the way it moves. The same motif on each component is wallpaper. A small control is never made large to show it: a switch is as large as a switch needs, in a target of 44 px.

## A wild theme, with no markup

Most components have one markup for all themes, and the library draws them from names. A theme can go as far as you like on top of that, and the page of the app stays as it is. It is one file, `theme.css`, and perhaps a second one, `draw.js`. Begin with the starter, as above, and take out what it draws by hand and the library can draw:

```sh
for f in <toolkit>/ui/lib/draw/*.css; do n=$(basename $f .css); rm -f my-look/markup/$n.html my-look/instruments/$n.html; done
rm -f my-look/markup/text-field.html my-look/markup/typed-fields.html my-look/markup/fixed-fields.html my-look/markup/form-buttons.html
```

What is left in `markup/` and `instruments/` you draw as in level 2, in `components.css` and on `:host`. `theme.css` is another thing: it is for the page of an app, so its names stand on `:root`. The first run of the check, with your names alone, still finds some faults in `history`, `huge-table`, `switch-field`, `time-field` and `top-bar`: they are small, and a rule of yours repairs each.

For the components of the library you have four things:

| You want | You write | Where |
|---|---|---|
| another colour, letter, corner, line | a name that begins with `--a-` | `:root { ... }` in `theme.css`. All names: `ui/lib/draw/names.css` |
| a drawing behind the words, still or moving | `--a-art: sheet, button[data-kind="main"];` and then rules for `[data-art]`, or a function in `draw.js` | below |
| a large key, a sign in it, another arrangement | `--a-main-...`, `--a-sheet-plan`, `--a-head-way`, `--a-keys-full` | below |
| all else | a rule of your own: `[data-part="sheet"] > [data-el="heading"] { ... }` | `theme.css`. Sizes, places and spaces are free |

### One example

A sheet with a title of 120 px, rings that turn slowly behind it, and a main key over the full width. `theme.css`:

```css
:root {
  --a-ground: var(--ground); --a-ink: var(--text); --a-font: var(--face); --a-accent: var(--accent); --a-on-accent: var(--ground);
  /* the title, and where its key stands: under it */
  --a-size-sheet: clamp(52px, 15cqi, 120px); --a-leading-head: .9; --a-sheet-wide: 760px; --a-sheet-plan: var(--a-plan-stack);
  /* the main key */
  --a-main-wide: 100%; --a-main-high: 88px; --a-size-main: 28px; --a-corner-main: 0px; --a-main-spread: space-between; --a-main-sign: "";
  /* these components get a place for art */
  --a-art: sheet, nothing-here;
}
/* the drawing of draw.js: at the end of the sheet, larger than the sheet, and weak, for words stand on it */
[data-part="sheet"] > [data-art] { inset: 0 -30% -20% 30%; color: color-mix(in srgb, var(--line) 40%, var(--ground)); }
[data-part="sheet"] > [data-art] svg { width: 100%; height: 100%; animation: turn 60s linear infinite; }
@keyframes turn { to { rotate: 360deg; } }
/* a drawing with no script: a dial of 60 lines at the side */
[data-part="nothing-here"] > [data-art] { inset: 8px 8px 8px auto; aspect-ratio: 1; border-radius: 50%; background: repeating-conic-gradient(var(--line) 0 1deg, transparent 1deg 6deg); mask: radial-gradient(closest-side, transparent 80%, #000 81%); }
```

`draw.js`, beside it:

```js
// the name of a component, and what is drawn in its place
export default {
  sheet(place) {
    const rings = [20, 34, 48, 62, 76, 90].map(r => `<circle r="${r}" pathLength="100" stroke-dasharray="${r / 2} 4"/>`);
    place.innerHTML = `<svg viewBox="-100 -100 200 200" fill="none" stroke="currentColor">${rings.join('')}</svg>`;
  },
};
```

**Three things to know about the rules in `theme.css`.** `take.py` gives them all the same weight, over that of the library: so the last line wins, and not the longer selector. A `background` on a button is therefore there under a hand and a press too: write `--a-accent` or `--a-control` in its place, or write those states again. And a name of your own begins with `--a-` as well: `--a-dial`. Three names wait for the art of your theme, and the library draws nothing with them: `--a-art-1` and `--a-art-2` for a picture (a `url()` that you use as a mask, so its ink follows the mode) and `--a-art-room` for the room that it takes.

**A large title** has its size in `cqi`, a part of the width of the box round it: in a small box it is smaller, and in an app with no such box it goes by the window. `vw` is as large in a small box as in a large one. A narrow column of an app needs `container-type: inline-size` on it, or the letters of a main key and of a row are those of a wide window.

### The place for art

`--a-art` stands at `:root` and is a list of components. A word is a component, and what stands behind it says which ones: `button[data-kind="main"]`. Each of them gets one element, `<i data-art>`, as its last child. The app writes nothing for it.

- **It lies behind the words and over the ground,** as large as the component. `inset` makes it larger or smaller. It cuts what goes out of its own box, and `overflow: visible` lets it out. A sheet and a dialog cut at their edge. In a sheet it can stand in one place of the arrangement: `grid-area: title`.
- **Nobody has to know of it.** A screen reader skips it, no key goes into it, and a press goes through it to what lies behind. No rule of yours can change that, nor that it takes no room.
- **CSS is enough for most:** a background, `::before`, `::after`, an animation. The states of the component are there: `[data-part="switch"][aria-checked="true"] > [data-art]`. So are its values: a slider has `--at`, from 0 to 1.
- **`draw.js` is one file that imports nothing.** Its default export has a function for each component: `sheet(place, part, { signal })`. Draw in `place`. Read `part`, and change nothing in it. Give back a function, and it is called when the state of the component changes. A loop of your own stops at `signal`, and asks `matchMedia('(prefers-reduced-motion: reduce)')` first. A drawing that breaks says so in the console, and the component works on.
- **Who asked for less movement** gets your drawing with its CSS standing still. With forced colours it is gone.
- **A `disclosure`** has it behind what opens, and a group of fields (`checkbox`, `radio`) under its name. `scenes` has none that one sees, for it is a canvas, and the window of a `large-picture` has none.
- **You change the CSS of a page that runs?** Call `sync(document)` after it.

### The names for a voice

| Name | What it does | Without it |
|---|---|---|
| `--a-font-head`, `--a-weight-head`, `--a-leading-head` | the letters of each title | the letters of the text |
| `--a-size-sheet`, `--a-size-head`, `--a-size-page`, `--a-size-error`, `--a-size-panel`, `--a-size-title` | how large: in a sheet; in a dialog, a panel and an empty place, and the small headings of `record-facts` and `history` too, so give a large one near: `[data-part="dialog"] { --a-size-head: 64px; }`; at the head of a page; on an error page; in tabs; in smaller things | 30, 26, 34, up to 48, 26 and 21 px |
| `--a-main-wide`, `--a-main-high`, `--a-corner-main`, `--a-main-pad` | the width, height, shape and air of the main button. In a row of tools it stays as wide as its words. In a small box a high one is too much: `[data-part="form-steps"] { --a-main-high: 48px; --a-main-wide: auto; }` | as each button |
| `--a-font-main`, `--a-size-main`, `--a-weight-main`, `--a-main-spread` | its letters; `space-between` puts the words at one end and the sign at the other | as each button, in the middle |
| `--a-main-sign: "";`, `--a-sign-main`, `--a-main-sign-size`, `--a-main-sign-at` | a sign in it; its form, a `polygon()` or a `path()` for 16 px; its size; `-1` for before the words. It is the `::before` of the button; `::after` is free, but while the button works | no sign |
| `--a-sheet-plan` | `var(--a-plan-line)`: the title with its key at the end of the line. `var(--a-plan-stack)`: the title over the full width, the key under it. `var(--a-plan-side)`: both in a column beside the rest, and on a phone as `stack`. A grid of your own with the names `title`, `close`, `body` and `last` works too | `line` |
| `--a-head-way: column` | the same for a dialog and a side panel: the key under the title | `row` |
| `--a-page-words: 100%` | at the head of a page the buttons stand under the name | beside it, where there is room |
| `--a-keys-full: 1` | the keys at the foot of a dialog, a panel, a question and a tour stand under each other, each over the full width | beside each other |

### What can still break

```sh
python3 <toolkit>/ui/theme_check.py my-look       # the rules that can break a component, in words. It reads the CSS alone
node <toolkit>/ui/front-check.mjs my-look --all   # the same on the page, in pixels. Its page with a picture of each fault comes with --all
```

| It breaks | When | Who finds it |
|---|---|---|
| **reach** | a control goes away, a press does not get to it, or it is under 44 px (24 in the dense size) | both |
| **contrast** | words have less than 4.5:1 on what is behind them, your drawing too. From 24 px 3:1 is enough | the front check |
| **the order of reading** | what one sees stands in another order than what one hears and what Tab does: `order`, `row-reverse` | both |
| **words that are cut** | a fixed height, `overflow: hidden`, three points in the place of a word. Test it with words that are 40 % longer | both |

All else is free. You must do one of these? Write why before the rule: `/* layout: the row turns, and its keys do too */`. One thing more, from level 2: the front check counts the drawings that say nothing, in the place for art too. Three of them are the most, and in a button one is 52 px at the most. A ring of CSS (`conic-gradient`) in `::before` or `::after` of a button is no picture and is free.

### Take it into your app

```sh
node <toolkit>/tokens/build.mjs my-look/design/tokens.json my-look/design/tokens.css
python3 <toolkit>/ui/take.py --look ./my-look --into lib      # with the components in front, the first time
```

The `/` says that it is a folder of yours and not a theme of the library. `take.py` brings `draw.js` too, and the page needs no line for it.

## Done when

The check says 0 faults, also in WebKit; it does not say `tint`; and a person who sees three components with no words can tell your sentence. The check does not see everything: look at the row of states in its page for a focus mark that your shadow covers, and for words that left their plate.
