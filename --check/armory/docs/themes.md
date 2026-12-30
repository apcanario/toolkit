# Themes

A theme is how the components are drawn: the colours, the typeface, the lines, and how a press shows. Choose one here, and touch it.

## Change the theme

In the folder of your page, with `take.py` beside `lib/` ([Install](install.md) gets both). With a clone it is `python3 ../armory/ui/take.py`. One line:

```sh
python3 take.py --look scifi --into lib
```

It writes in `lib/look/`, and in the lock. What you do next depends on the component. Look at its markup in your page, and at its file in `lib/look/markup/`:

**Neither begins with `<div data-cell`:** nothing to do. This component has one markup for all themes but `rstr`, so your page and your script stay as they are. So it is for most components of an app, as `button`, `tabs`, `sheet`, `work-table`, `form`, `menu` and `top-bar`. An app of 20 of them: `ui/example/` in the source.

**One of the two begins with `<div data-cell`:** each theme draws it in its own way, and has its own markup, as `slider`, `pager` and `card`. For these:

1. Copy the markup of each one from `lib/look/markup/` into your page again, in the place of the old one. Until then it looks broken.
2. Write your words again, and each `value`, `id`, `aria-label`, `min` and `max` that was yours. Delete again what you deleted from the demo. Your script stays as it is.

## Change a colour, a corner or a typeface

The components with one markup take their colours, corners and typefaces from names that begin with `--a-`. Give one another value in your own CSS, after `look.css`:

```css
:root, [data-mode], [data-size] { --a-accent: #0a5c36; --a-on-accent: #fff; --a-corner: 6px; }
```

A theme can give one kind of thing a value of its own, as `--a-corner-control` for the buttons in `wado`: then change that name too. The same line on a class of yours changes what is in that box alone. All the names, each with its value: `ui/lib/draw/names.css`. The contrast is yours to check. The colours of the others stand at the top of `look.css`, under other names in each theme.

A theme can go much further than colours, with the page as it is: letters of 120 px, a drawing that moves behind a sheet, a main button over the full width. [A wild theme, with no markup](make-a-look.md).

To change the colours, the corners or the typeface of a theme before you take it: [Make your kit](make-your-kit.md).

## All themes

A theme that is made for armory is yours to take. The theme of an app is yours to take too. DESIGN.md says a theme in one file, for an AI.

- **minimal** (made for armory): One typeface in two sizes on one grid: what counts is large, and the only colour is your hand. [DESIGN.md](https://github.com/apcanario/armory/blob/main/design/md/minimal/DESIGN.md)
- **fantasy** (made for armory): One heavy sheet, and a press with no ink: the forms are only relief and one fine line, and what is on is a cut with a lamp behind it. [DESIGN.md](https://github.com/apcanario/armory/blob/main/design/md/fantasy/DESIGN.md)
- **scifi** (made for armory): One centre and rings round it: thin and blue at rest, heavy where the value is, and red for what is on. [DESIGN.md](https://github.com/apcanario/armory/blob/main/design/md/scifi/DESIGN.md)
- **eightbit** (made for armory): One narrow house on a street of steps, for a machine with six colours: a window, a door, a person and a letter all fill the same slot, 8 dots by 20. [DESIGN.md](https://github.com/apcanario/armory/blob/main/design/md/eightbit/DESIGN.md)
- **tube** (made for armory): A small tube with one beam: all is wire in space, what counts is near and bright, and the rest is far. [DESIGN.md](https://github.com/apcanario/armory/blob/main/design/md/tube/DESIGN.md)
- **esc** (of an app): A generative handpan that plays slow music for a break. [DESIGN.md](https://github.com/apcanario/armory/blob/main/design/md/esc/DESIGN.md)
- **ram** (of an app): A planner for one day with four slots and no more. [DESIGN.md](https://github.com/apcanario/armory/blob/main/design/md/ram/DESIGN.md)
- **wado** (of an app): The handbook of a karate student: grades, kata, terms and drills. [DESIGN.md](https://github.com/apcanario/armory/blob/main/design/md/wado/DESIGN.md)
- **rdr** (of an app): An instrument of turning rings and gliding chords that plays itself. [DESIGN.md](https://github.com/apcanario/armory/blob/main/design/md/rdr/DESIGN.md)
- **academy** (of an app): A course site where each unit is a hill, each object a relief and each idea a figure. [DESIGN.md](https://github.com/apcanario/armory/blob/main/design/md/academy/DESIGN.md)
- **rstr** (of an app): A phone app that makes posters inside the rules of design movements. [DESIGN.md](https://github.com/apcanario/armory/blob/main/design/md/rstr/DESIGN.md)
- **rlx** (of an app): An arcade by the sea with no words: two pixel games and a sunset. [DESIGN.md](https://github.com/apcanario/armory/blob/main/design/md/rlx/DESIGN.md)
- **grv** (of an app): A phone groovebox: pick a vibe, switch sections, turn knobs while it plays. [DESIGN.md](https://github.com/apcanario/armory/blob/main/design/md/grv/DESIGN.md)
- **portfolio** (of an app): The site that shows the work: one peak per project, one orange. [DESIGN.md](https://github.com/apcanario/armory/blob/main/design/md/portfolio/DESIGN.md)
- **rcl** (of an app): A map of linked notes: flat dots, thin lines and one red point. [DESIGN.md](https://github.com/apcanario/armory/blob/main/design/md/rcl/DESIGN.md)

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
