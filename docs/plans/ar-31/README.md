# AR-31: coloured code

A piece of code that a person reads and copies. The second slice of AR-24.9 (`docs/plans/ar-24/README.md`, "The rows"). Still in AR-24.9 after it: layout and typography, chat.

## What was there already

`copy` puts a text on the clipboard and says that it did. It wraps the lines, for its text is words. Nothing coloured code, and no component had a box that scrolls with code in it.

## The cases

- **The documentation of a library.** A person takes markup or a script into their own page.
- **The steps of an install.** A person is told to run a command, and takes it to a terminal.

## What was decided, and what lost

| Question | Decision | What lost, and why |
|---|---|---|
| How is a word marked? | A range of the CSS Custom Highlight API; the text node of the app is not touched | A `span` for each word: the library makes no element, and a framework that writes the text anew would find other nodes than its own. The price: Firefox before 140 and Safari before 17.2 show plain code |
| Who reads the words? | A small reader of the library for five languages (`ui/lib/code-words.js`) | A package: the library takes none. A parser: an example needs colours and not a tree |
| Line numbers | One empty element; the script gives it the numbers in an attribute, and CSS draws them | Numbers as text: a person would copy and hear them. A CSS counter: it needs an element for each line |
| The button | The component `copy` round the block, with its text element as the `code` | A second button of its own |
| A block that goes | The component looks at the changes of the page itself, and gives up the marks of a part that is out of it; it takes them again when the part is back | The call of the core: it says nothing after `stop()` or when the host of a shadow root goes |
| `jsx` and `tsx` | They stay plain | The reader of JavaScript: it coloured the markup in the code wrong |
| Long lines | They do not wrap; the box scrolls and takes the focus | To wrap them: a command or a line of YAML would read as two |
| Colours | One loud colour for keywords and names, a tone of it for strings and numbers, a quiet ink for comments | A colour for each kind: a rainbow |

## The names

`--a-source-ground`, `--a-source-ink`, `--a-source-comment`, `--a-source-string`, `--a-source-number`, `--a-source-keyword`, `--a-source-name`, `--a-source-edge`, `--a-source-edge-line`, `--a-font-source`, `--a-size-source`. Their defaults are in `ui/lib/draw/names.css`.

## Pictures

`docs/plans/ar-31/pictures.mjs` makes them: `node docs/plans/ar-31/pictures.mjs`. It stops when the page is wider than the window, or a kind of word is under 4.5:1 in one of the four themes, light or dark. `node docs/plans/ar-18/faults-ar31.mjs` plants the faults that the tests must find.
