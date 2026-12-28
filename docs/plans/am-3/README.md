# AM-3: the page of a part, and how far each part is

2026-12-28. Pictures, before and after: [`phone.jpg`](phone.jpg), [`desktop.jpg`](desktop.jpg), made by `pictures.py`.

## The order of a page

The part with no look, Install, Why use it, How to use it, Get the most out of it, Keys and access, What it is made of, Looks. The examples that show a mistake stand under "Get the most out of it". The state, the date and the changelog stand under "What it is made of". A part that is not live on its page shows under "Looks" which looks draw it.

## The states

| State | Field | A part has it when |
|---|---|---|
| Done | `done` | each look draws it, and no change is planned for this part |
| Needs an update | `update` | it works, and a fault is known or a change is planned |
| In progress | `progress` | it works, and `ui/lib/undrawn.json` names a look that does not draw it |
| Not done yet | `todo` | AR-17 has it as "must" or "should", and there is no contract |

"Done" does not say that a person tested the part with a screen reader, or that an app runs on it. The page says both in its own lines.

`ui/test_states.py` holds what a test can know: `done` and `progress` against `undrawn.json`, and of `update` that `status.plan` names a file that speaks of the part.

## Why these need an update

| Part | The reason | From |
|---|---|---|
| `toast` | a new note takes the Undo of the old one with it | AR-17 |
| `alert` | no button that closes it, no place over the whole app | AR-17 |
| `edit-list` | no drag | AR-17 |
| `meter` | it does not lie flat | AR-17, `BACKLOG.md` |
| `questions` | each "Answer" sounds the same | `BACKLOG.md` |
| `find-all`, `glossary`, `picture-dictionary`, `facets` | an error in Safari before 17.4 | `BACKLOG.md` |
| `drawer` | taken out while it is open, it leaves the page dead | `BACKLOG.md` |
| `trail-reader` | on the way back the first stroke of a finger can be lost, in Chromium | `BACKLOG.md` |

`choice` and `switch` are done: since AR-18.16 a choice goes out with a form, and `switch-field` of AR-18.15 does it for a switch.

`slider` is done: the slider with two thumbs is a part of its own, `range-slider` of AR-18.18.

Not counted: that a change of look is slow with `sphere`, `radar` or `thread`. That is of the page that changes the look.

## What is not in the list of planned parts

- "Later" and "out" of AR-17: nobody has said that they come.
- A table of thousands of rows: `BACKLOG.md` says in public that it is not planned. It says the same of a date picker and of a tree, but `date-range` is there since AR-18.18 and `tree` since AR-18.21, and AR-18.17 is to bring the date and the month: so these two are in the list.
- What grows in a part that is there: it is the reason of an update above.
