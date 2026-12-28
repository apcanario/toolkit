# Make a theme

The library knows what each component does. A theme says how it is drawn. A theme is one folder, and it can be anywhere on your disk. You begin with a copy of the starter, which is plain on purpose: it is there to be left.

There are two ways, and they are not the same thing. **A tint** is a theme that exists, in your colours and your typeface: an hour. **A theme** is your own drawing of each component: some days, or some hours for an agent.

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

**Done when:** the check says 0 faults, also in WebKit; it does not say `tint`; and a person who sees three components with no words can tell your sentence. The check does not see everything: look at the row of states in its page for a focus mark that your shadow covers, and for words that left their plate.
