# The front check

Is a look (a folder of `ui/fronts/`) complete, correct, and not a copy of another one? No person checks 9 looks, 12 parts and 2 modes by eye.

```
node ui/front-check.mjs ui/fronts/<name>...            # exit 0: no fault, 1: faults, 2: it could not run
node ui/front-check.mjs ui/fronts/rdr --part tabs,row  # while you draw: two parts, some seconds; the tiles of the form too: --part text-field
node ui/front-check.mjs ui/fronts/* --json
cd ui && npx playwright test front-check               # the check itself
```

Needs Node 22, Python 3.11, and the Chromium of Playwright, or `VERIFY_CHROMIUM=<path>`.

A line is: look, part, mode, state, rule, element, reason. Your look is also compared with the looks beside it in the same folder.

| Rule | It fails when | How it is measured |
|---|---|---|
| `state` | a state of the contract looks as at rest; a hidden thing shows; an open sheet has no backdrop | under 12 pixels of the control change |
| `contrast` | words under 4.5:1, or 3:1 from 24 px (18.7 px bold); a drawing in a button with no words, the mark of a switch or a summary, a slider, or the edge of a field under 3:1 | pixels: the ink of the words against what is behind them, at the worst tenth of the line, so a gradient, a picture and an opacity count |
| `focus` | no mark, or less than 64 pixels of it at 3:1; **the frame cuts through a word**: a line of 8 pixels or more stands in the letters, of the control itself or beside it | pixels, also on the chosen one. For the cut: the page with no words, with the focus and without it. A ground behind the whole word is no cut. The day, month or year of a date that has the focus gets a ground of the browser: it is not judged. Also not judged: a word that the edge of a scrolled box cuts, and the space beside a word |
| `press` | a press moves another target, changes its size by more than 1 px, hides it or shows it. Its own button may move | the boxes of all other controls of the tile, before and while it is held, also on the chosen one |
| `hit size` | a control under 44 by 44 px | its box, or a larger place to tap that a pseudo element or a label gives |
| `mode` | light and dark are the same picture | pixels of the tile, and of the open sheet or note |
| `motion` | with reduced motion something moves: all but opacity, colours and shadows | the transitions and animations that the browser starts in each state |
| `fit` | words are cut or lie on each other, a control leaves its tile, a long sheet does not scroll, a note covers `--foot`, the field moves when its error shows | boxes at screens of 320, 360, 390, 1000 and 1920 px, in the tiles of the board |
| `mark size` | the mark of a checkbox or a radio is not 24 to 28 px | its box |
| `missing` | a file, a part, or an element of a part is not there | the markup against `lib/parts/<part>.html` |
| `markup words` | the markup has words of its own | |
| `root selector`, `import`, `k- name`, `network` | `:root`, `html`, `body`; `@import` or a file outside the folder; a name of the old kit; a request | the files, and each request of the page |
| `state write` | `front.js` writes ARIA, `value`, `hidden`, `open`, the focus | its text, and what changes when it starts |
| `alike` | more than 80 % of the styles of a part are those of another look | box, border, radius, shadow, font, spacing, display of each element of the contract. Colour does not count, nor what the browser gives to both |
| `contract`, `library style` | the check does not know a state of `lib/parts/*.json`; `lib.css` has a look | |

**The parts of a form** (select, checkbox, radio, link, danger, search, alert, table) stand in a tile over the whole width of a phone, and are drawn in `components.css` or in `plain.css` beside it. What the rules above ask of them more:
- `state`: on, off and some of them are three pictures in grey. The four signs of an alert have four forms. The act of a danger has another edge, corner or shadow than the way back. A link in a text has a line under it, one that leaves the site has a sign, and there is a rule for `:visited`: a browser does not say if it is drawn, so the check looks at `[data-visited]`.
- `fit`: the act of a danger stands 12 px or more after the way back. In a table the head and the first column stay when the box scrolls, no row shows through them, and numbers stand at the right.
- `hit size`: the words of a checkbox count as its place, and a link in a text has the height of its line.
- It does not see the open list of a select: that is the browser's.

**Same on purpose.** A state that a look does not draw has a line in `app.toml`. The key is part and state, or part and `mode`. A focus mark cannot be left out. A line that nothing needs is a fault.

```toml
[same_on_purpose]
"field.read only" = "the app has no field that is read only"
"card.mode" = "the hues of the slots are the same in both modes"
```

**Rulings.**
- What is off (disabled, a pager at its end) has no contrast rule, as in WCAG. What is busy is not off: its words stay at 4.5:1.
- The edge of a button with words has no rule, as in WCAG 1.4.11: the words say what it is. A field, a switch, a slider and a button with no words have one.
- A state is judged as on a phone: `:active` with no hover beside it.

**The group "Form"** of the switchboard (a normal field in each state, and the second, quiet, busy and disabled button) is judged as four tiles more: `text-field`, `typed-fields`, `fixed-fields`, `form-buttons`. It is no part and has no contract; its bare markup is `ui/gallery/board_form.html`. A look that has one of the four has all; a look that is not on the board can be without them.

**Known faults.** `ui/front-known.json` holds the faults of the day that the check came, so CI stops new ones. A line that is repaired fails until it is out of the list.

**It does not see:** WebKit; the instruments; a pressed control that looks like the chosen one, and a wrong value that looks like "on"; if opening is smooth; if "chosen" differs in more than its colour; a card or a row that holds a control; what `front.js` writes later through words that it builds.
