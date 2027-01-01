# Backlog

What is missing and what may come. It is a list and not a promise: there are no dates, and the order can change. If you need one of these, or have done one, say so in an [issue](https://github.com/{{repo}}/issues): that moves it up.

## First

What stands between this version and version 1.

- **A test by a person with a screen reader,** of each component, with the name of the device and the day. Nobody has done one.
- **Real phones.** Phones were only imitated. Most open: does an instrument lose a tap, how late does the sound come after a finger, and how many pictures a second does the sphere draw with 3,000 points.
- **Firefox.** The data of MDN says that it works from version 128. No test ran in it.
- **Safari itself.** The tests run in WebKit on Linux, which is not the same thing.

## Faults that are known

- `message-list`: two real messages that come at once into an empty talk count as a history, and a screen reader says neither.
- `message-list`: a history that loads in parts, with pauses between them, is read out to a screen reader from the second part on.
- With text at 200 % on a narrow page the title of `thread` is cut in some themes, and a name in `sphere-swap` in `eightbit`. The ten themes that have values alone were not asked for each component.
- High contrast was tried in Chromium, and not on a real Windows.
- `find-all`, `glossary`, `picture-dictionary` and `facets` stop with an error in Safari before 17.4, because they ask for `checkVisibility()`.
- When a drawer stands in a shadow root over open tiles, and the focus is outside the drawer, Escape closes the tile and not the drawer. This was read in the code and not tried.
- An open drawer with `data-behind` that is taken out of the page leaves the page behind it dead. Call its `shut()` first.
- In Chromium, when `trail-reader` goes back to a page that was left at its end, the first stroke of a finger there can be lost: the page round the reader moves with the second one.
- In Safari before 26.2 the line under a word is not drawn in most themes. This is what the data of MDN says. It was not tried.
- Safari's engine says "ResizeObserver loop completed with undelivered notifications" now and then, when the page shows the sphere in all looks at once. The cause is not known, and nothing wrong was seen on the screen.
- A change of theme with the sphere, the radar or the thread in view takes about 0.2 seconds on a slow phone. It should be less.
- The typeface files of `eightbit` and `tube` carry a mark that says "for viewing and printing only". The mark is wrong: their licence is MIT. It comes from the tool that wrote the files.
- The colours of `code-block` are not complete. In TypeScript a type is coloured in one place and not in another (`let x: string` is plain, `a: string;` is not). `jsx` and `tsx` stay plain, for the reader does not know markup in code. In JavaScript the name after `...` can lose its keyword (`...new Set()`), a key such as `{default: 1}` is coloured as a keyword, a `#!` line is not a comment, and a pattern with a backtick inside `${ }` of a template can end the colours in the wrong place. A JSON key with more than 39 spaces before its `:` is coloured as a text.

## Components

- `grid` with a fixed number of columns.
- An empty child of a `stack` takes a gap.
- A `prose` with `data-wide` cannot be a wide cell of a `grid`: put a box round it.
- In `prose`: a drawing of a native table, of a definition list and of a picture with words under it.
- In a row of a `stack` that goes on in a new line, a line between two things can stand at the end of a line.
- The pages here, the board and the check of a look (`ui/lib/undrawn.json`) say "not drawn yet" for many components in seven themes. `take.py` brings them there, from the values of the theme. The pages are to show them too.
- `meter` that lies flat, and with a mark for "too loud".
- One heading for "Answer" in `questions`: in a list of buttons each of them sounds the same.
- Words for a number in languages with more than one plural, in `multiselect` and `upload`. In `count`, `act-on-many` and `two-lists` they are there: you give the words for each form, and the component takes the right one.

## Themes

- A theme that begins with the starter and gives names alone has seven small faults in the check, which are of the library: `history` that failed, `huge-table` and `top-bar` at 320 px, a `switch-field` that is not valid and looks as at rest, and one that is 4 px too wide, and the empty `time-field`.
- The pages here show a theme with a `draw.js` only in the live page of its folder (`front-check-live.py`).
- The check of a theme counts the drawings in the place for art as pictures: three that say nothing are the most.
- More than the number of things in the demo: a row with four or five tabs.
- Right to left: the keys turn, and the check of a theme reads from right to left, but the instruments and some themes are not tried by a person who reads so.
- Letters beyond Latin: the typeface files of the themes have only Latin ones.

## For the person who builds

- The components for React in Preact: not tried yet.
- "Copy a whole page" in the documentation copies the first example, with no theme. It should bring the theme that is on the screen.
- A package on npm. Version 0 has none on purpose: you see the files that you take, and a lock knows them. If many people ask for it, it can come beside `take.py`.

## Not planned

- Sound. A component says what a person played, and your page makes the sound.
