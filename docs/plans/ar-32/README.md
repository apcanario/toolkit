# AR-32: layout and the text of a page

The third slice of AR-24.9: what Ant Design, MUI and shadcn/ui have and armory did not.

## What was there
- A line that divides: `<hr data-el="line">` inside `menu`, `toolbar` and `text-editor` only.
- No stack, no grid and no component for the text of a page. `record-facts` has a grid of its own for facts.

## Decisions
| Decision | What lost, and why |
|---|---|
| Three components: `stack`, `grid`, `prose` | A fourth, `divider`: a native `<hr>` in `stack` and `prose` is enough |
| CSS alone, no script | A script that measures: flex and grid do it |
| `grid` takes as many columns as have room | A fixed number of columns: it needs a rule for each width of a screen. In the backlog |
| `prose` draws only elements with no `data-el`, and nothing inside a component | Rules for all elements: they would redraw a title in a card |
| The sizes of `h2` and `h3` come from the size of the text; `h1` is the larger of the title of the theme and 1.6 times the text | `--a-size-title` and `--a-size-lead`: themes give them for other places, and in 3 themes a third heading was no larger than the text (`pictures.mjs`) |
| `pre` in `prose` wraps | A box that scrolls: it needs a focus and a name. Coloured code is `code-block` (AR-31) |
| No planted faults in `ui/each/`: they stand in `ui/tests/lib-page-layout.spec.ts` | Entries in `planted`: they run in the job `units`, which has 2 of its 15 minutes left |

## Cases
No app has asked for these yet. The cases that the guides name:
- **stack:** a title, some facts and two buttons under each other with one rhythm; buttons side by side that go to a new line on a phone.
- **grid:** cards or tiles of one kind in equal columns on a page or in a panel.
- **prose:** a page of help or terms that a person reads from the top; text from a file or a database as plain HTML with no names.

## Cost of the rules
`stack` 5 selectors in the base, `grid` 3, `prose` 20. Each begins with its own `data-part`. The layout of `stack` has 8 selectors: 3 of them give a width to what has none of its own.
