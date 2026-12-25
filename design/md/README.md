# A look of the library as one file for an agent

`DESIGN.md` is an open format of Google for a design system: values that a program reads, and text that says how to use them. The specification and the linter are at https://github.com/google-labs-code/design.md; the version is `alpha`, so it can still change. Each look of the library has one here.

| A real app | A playground: no app has it |
|---|---|
| [esc](esc/DESIGN.md), [ram](ram/DESIGN.md), [wado](wado/DESIGN.md), [rdr](rdr/DESIGN.md), [academy](academy/DESIGN.md), [rstr](rstr/DESIGN.md), [rlx](rlx/DESIGN.md), [grv](grv/DESIGN.md), [portfolio](portfolio/DESIGN.md), [rcl](rcl/DESIGN.md) | [minimal](minimal/DESIGN.md), [fantasy](fantasy/DESIGN.md), [scifi](scifi/DESIGN.md), [eightbit](eightbit/DESIGN.md), [tube](tube/DESIGN.md) |

## Use one

1. Put the file in the first folder of your project, under the name `DESIGN.md`:
   ```
   curl -o DESIGN.md https://raw.githubusercontent.com/apcanario/toolkit/main/design/md/minimal/DESIGN.md
   ```
2. Tell your agent that it is there. In `AGENTS.md`, `CLAUDE.md` or the file that your agent reads first:
   ```
   Read DESIGN.md before you change anything that a person sees. Take each colour, size, space and time from it, by its name. When it has no value for something, say so and do not invent one.
   ```
3. Ask for something small: "Draw the settings page. Follow DESIGN.md." Look at it by day and by night.
4. When you want the values in your code:
   ```
   npx @google/design.md@0.5.0 export --format json-tailwind DESIGN.md
   ```
   This one has colours, type, spaces, corners and times. `css-vars` has only colours, spaces and corners; `css-tailwind` and `dtcg` have no times.

After a change of your own: `npx @google/design.md@0.5.0 lint DESIGN.md`. An error is a fault. A warning "defined but never referenced" is not: the look has more colours than its parts take at rest.

## What is in it, and what is not

- **All tokens of the look**, by day and by night. What the format has no place for (a shadow, a gradient, a size that grows with the window) stands in the text.
- **The parts by name**, with what each one is for. The file does not draw them: a part is a script, markup and CSS. To get the real ones, `ui/lib/README.md` and `ui/take.py`.
- **Under `components`** only what the CSS of a part takes from a token and nothing else, at rest and when chosen. No entry means that the part has a value of its own there, or that it depends on the size.
- **No fonts.** The files and their licences are in the folder `fonts` of the look. Without them your page shows the next font of the list.
- An agent that follows the file gets the colours, the type and the rules. It does not get a drawing that was made by hand: for that, take the look.

## For who changes a look

Nobody edits a `DESIGN.md` here. Change the look, then:

```
python3 design/md/make.py            # writes the files
python3 design/md/make.py --check    # exit 1 when one is old
python3 -m unittest discover -s design -p 'test_design_md.py'
```

A new look or a new part comes in by itself; write the new look into the table above too, or the test is red. The files also change when the guide of a part changes (`ui/lib/*/*.guide.json`), for they quote what it is and its rules for words. `make.py` takes the values from `design/tokens.json`, the pairs from `components.css` (`styles.py` reads it), the sentences from the look, the guides and `design/contract.json`. The few sentences that were written for these files stand in `NEW`, at the top of `make.py`.

The linter is a development tool, pinned at 0.5.0 (Apache-2.0). Nothing of it goes to a page or into an app that takes a part.

`design/lock.py` writes another `DESIGN.md`, for a new product: that one has reasons and TODOs, no value, and people write in it.
