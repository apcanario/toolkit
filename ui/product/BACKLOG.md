# Backlog

What is missing and what may come. It is a list and not a promise: there are no dates, and the order can change. If you need one of these, or have done one, say so in an [issue](https://github.com/{{repo}}/issues): that moves it up.

## First

What stands between this version and version 1.

- **A test by a person with a screen reader,** of each part, with the name of the device and the day. Nobody has done one.
- **Real phones.** Phones were only imitated. Most open: does an instrument lose a tap, how late does the sound come after a finger, and how many pictures a second does the sphere draw with 3,000 points.
- **Firefox.** The data of MDN says that it works from version 128. No test ran in it.
- **Safari itself.** The tests run in WebKit on Linux, which is not the same thing.

## Faults that are known

- `find-all`, `glossary`, `picture-dictionary` and `facets` stop with an error in Safari before 17.4, because they ask for `checkVisibility()`.
- When a drawer stands in a shadow root over open tiles, and the focus is outside the drawer, Escape closes the tile and not the drawer. This was read in the code and not tried.
- An open drawer with `data-behind` that is taken out of the page leaves the page behind it dead. Call its `shut()` first.
- In Chromium, when `trail-reader` goes back to a page that was left at its end, the first stroke of a finger there can be lost: the page round the reader moves with the second one.
- In Safari before 26.2 the line under a word is not drawn in most looks. This is what the data of MDN says. It was not tried.
- Safari's engine says "ResizeObserver loop completed with undelivered notifications" now and then, when the page shows the sphere in all looks at once. The cause is not known, and nothing wrong was seen on the screen.
- A change of look with the sphere, the radar or the thread in view takes about 0.2 seconds on a slow phone. It should be less.
- The typeface files of `eightbit` and `tube` carry a mark that says "for viewing and printing only". The mark is wrong: their licence is MIT. It comes from the tool that wrote the files.

## Parts

- `choice` and `switch` with a value that goes out with a form.
- `slider` with two thumbs, for a range from this to that.
- `sheet` over another sheet: it is not tested.
- `meter` that lies flat, and with a mark for "too loud".
- One heading for "Answer" in `questions`: in a list of buttons each of them sounds the same.
- Words for a number in languages with more than one plural. Today your page writes them.

## Looks

- More than the number of things in the demo: a row with four or five tabs.
- Right to left: the keys turn, and the check of a look reads from right to left, but the instruments and some looks are not tried by a person who reads so.
- Letters beyond Latin: the typeface files of the looks have only Latin ones.

## For the person who builds

- Types for TypeScript, made from the contracts.
- An example of each part in React and Preact, and not of tabs alone.
- "Copy a whole page" in the documentation copies the first example, with no look. It should bring the look that is on the screen.
- A package on npm. Version 0 has none on purpose: you see the files that you take, and a lock knows them. If many people ask for it, it can come beside `take.py`.

## Not planned

- A date picker: the native `<input type="date">` is the better one.
- A table for thousands of rows, a menu with levels, a tree. Other kits have good ones.
- Sound. A part says what a person played, and your page makes the sound.
