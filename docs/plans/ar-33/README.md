# AR-33: chat parts

The fourth and last slice of AR-24.9 (`docs/plans/ar-24/README.md`, "The rows"): `message-list` and `message-field`.

## The cases

- **A shop and its customer write about an order.** A few messages a day. One does not go out, and goes again.
- **A program answers a question.** The answer comes word by word and is read while it grows. The field waits while it comes.

## What was there already, and is not made again

| Need | What armory has |
|---|---|
| A menu on a message | `menu`, `right-click` |
| To copy an answer | `copy` |
| The face of a writer | `person` |
| A file to send | `upload`, `file-preview` |
| Names with `@` in the field | `at-name` |
| Questions to pick from | `button`, `choice` |
| "Writes now" | a message that grows; `waiting` |
| Notes on a thing, with answers | `comments` |
| What happened, in order | `history`, `thread` (a line of years, no talk) |
| A list of talks | `list-to-select`, `grouped-list` |

Left out, with no part for it: markdown in a message (the words are text), reactions, "read by".

## What was decided, and what lost

| Question | Decision | What lost, and why |
|---|---|---|
| How many components? | Two: the list and the field | A third, for one message: it has no use outside of the list |
| Who makes the messages? | The app writes each one, with `textContent` | A call of the library that takes words: a second way to say what the markup says |
| How is a growing message not read word by word? | The log is quiet (`aria-live="off"`), and a line of its own says each message one time, when it is whole | `aria-busy` or `aria-relevant` alone: screen readers do not all keep them |
| How are mine told from theirs? | The side, the name, and a soft ground | A colour alone says nothing to some people; two boxes are two boxes too many |
| Where does the list stay? | At its end, till a person goes up | `flex-direction: column-reverse`: the order of reading and of the markup differ |
| How does the field grow? | A script sets its height | `field-sizing`: not in each browser, and two ways are two things to test |
| What is a history, and what is new? | Two or more that come when no known one is left are a history: nobody is told | A sign for "loading" that the app writes: one more thing to forget |
| Who keeps the place for older messages? | The component | The app: the browser holds it at 1 px and more, and not at 0, which is where a person asks |
| Keys on a phone | Enter sends, there too | To ask which keyboard it is: a page cannot know |

## Rules (a) to (g)

The rules (a) to (g) of AR-18 stand in no file of this repo, as was found before. "The rules for each slice" in `docs/plans/ar-17/plan.md` were followed.

## What was read

Nothing on the web. The log, the key that composes (`keyCode` 229 in Safari) and `field-sizing` are from memory, and Safari was not tried.

## Few rules

`ui/lib/draw/message-list.css` has 18 rules and `message-field.css` has 10, and each names its component, so a change of theme asks them only where the component is in view. Both are drawn by the base alone: no line in the file of a theme. rcl has no rule of its own, for its names say what is its own.

## Pictures

`node docs/plans/ar-33/pictures.mjs` makes them from the last commit: `390.jpg`, `1440.jpg`, and `hard.jpg` (longer words, letters of twice the size, forced colours, dense). There is no picture from before: armory had no such component. It stops when a word is cut, at 390, 1024 and 1440 px.

## Checks

```
cd ui && npx playwright test lib-message
node docs/plans/ar-18/faults-ar33.mjs       # 36 planted faults, each is found
node ui/front-check.mjs ui/fronts/{rcl,esc,portfolio,grv} --part message-list,message-field
```
