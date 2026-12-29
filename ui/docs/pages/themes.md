# Themes

A theme is how the components are drawn: the colours, the typeface, the lines, and how a press shows. Choose one here, and touch it.

{{stage}}

## Change the theme

In the folder of your page, with `take.py` beside `lib/` ([Install](install.md) gets both). With a clone it is `python3 ../toolkit/ui/take.py`. One line:

```sh
python3 take.py --look scifi --into lib
```

It writes in `lib/look/`, and in the lock. What you do next depends on the component. Look at its markup in your page, and at its file in `lib/look/markup/`:

**Neither begins with `<div data-cell`:** nothing to do. This component has one markup for all themes but `rstr`, so your page and your script stay as they are. So it is for most components of an app: `work-table`, `form` with the fields in it, `menu`, `dialog`, `top-bar`. An app of 20 of them, and the same app in 14 themes: `ui/example/` in the source.

**One of the two begins with `<div data-cell`:** each theme draws it in its own way, and has its own markup, as `tabs` and `table`. So it is too with `field`, `select`, `checkbox`, `radio` and `search` when you take them alone: `rcl`, `esc`, `portfolio` and `grv` have the one markup, and the others their own. For these:

`take.py` names the files whose markup is another one now. It names some that you never took too, for another component needs their script: leave those.

1. Copy the markup of each one from `lib/look/markup/` into your page again, in the place of the old one. Until then it looks broken.
2. Write your words again, and each `value`, `id`, `aria-label`, `min` and `max` that was yours. Delete again what you deleted from the demo. Your script stays as it is.

## Change a colour, a corner or a typeface

The components with one markup take their colours, corners and typefaces from names that begin with `--a-`. Give one another value in your own CSS, after `look.css`:

```css
:root, [data-mode], [data-size] { --a-accent: #0a5c36; --a-on-accent: #fff; --a-corner: 6px; }
```

A theme can give one kind of thing a value of its own, as `--a-corner-control` for the buttons in `wado`: then change that name too. On a box of your page, with a class of yours, it changes what is in that box alone. All the names, each with its value: `ui/lib/draw/names.css`. The contrast is yours to check. The colours of the others stand at the top of `look.css`, under other names in each theme.

{{kit}}

## All themes

{{themes}}
