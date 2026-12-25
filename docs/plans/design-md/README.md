# DESIGN-MD: each look as one file for an agent

25 December 2026. 15 files in `design/md/`, made by `design/md/make.py`, in the format of github.com/google-labs-code/design.md, version alpha, read from `@google/design.md` 0.5.0.

## Where each thing comes from

| In the file | From |
|---|---|
| `name`, `description`, the first line | `app.toml` of the look |
| `colors.light`, `colors.dark` | `design/tokens.json`. `primary`, `surface`, `on-surface`, `outline` are the four roles of `roles.json` |
| `typography` | the sizes that are tokens, each with the face that the CSS sets beside it most often. A look with no such token has its faces alone |
| `rounded`, `spacing` | the tokens whose name says so, or that the CSS uses for a gap, a padding or a margin |
| `motion` | the times, each with the curve that the CSS writes after it most often |
| `components` | the first element of each name in the twelve parts of the board: what `components.css` gives it, when that is one token and nothing else |
| the text of the look | the first comment of its `components.css`, without the sentences about files |
| parts, rules for words | `is` and `words` of the guides (`ui/lib/*/*.guide.json`) |
| "Each part of the look has" | what at least half of the twelve contracts ask |
| all other sentences | `NEW` in `make.py`: placeholders, written for these files |

## Measured

- `python3 docs/plans/design-md/beside.py`: 617 values under `components`, each beside what Chromium computes for the same element at rest or chosen, in a tile of 180 by 220 px in the first mode of the look. 0 differ. Not compared: the family of the type (the size is), and the second mode, which has the same names.
- `node design/md/lint.mjs design/md/*/DESIGN.md`: 0 errors. Warnings: "defined but never referenced", for a look has more colours than its parts take at rest; and in wado two of 3.31:1, white on the red by night. Those words are large (20 to 30 px, weight 800), and large words need 3:1.
- All 15 files go through the four exports of the tool.
- The tests take 3 to 4 seconds: `design/test_design_md.py`, in the job "units (design)" that was there.

## What the format does not take

A `clamp()` as a size of type, a corner of four values, `linear()` as a curve, and any field for a shadow or a gradient. The linter calls the first three an error. They stand in the text.

A reference inside `colors` that leads nowhere is no error in 0.5.0. Our test looks at it.

## The tool

`@google/design.md` 0.5.0 is Apache-2.0. It is in `devDependencies` with its exact version, so `npm ci` brings it to the job that runs the tests. An app that has the toolkit as a dependency does not get it.
