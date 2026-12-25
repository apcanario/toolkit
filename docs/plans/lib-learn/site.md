# How the site learning takes the parts (a row of its own)

The parts came from there (`kit/parts/`, a copy of its `docs/plans/learn-1/lib/`). Here they are parts of the library, so the site can take them with a lock and delete its own copy. This row changed nothing in the site.

## The commands, in a clone of learning

```
python3 <toolkit>/ui/take.py button drawer reader contents continue wide copy theme --into kit/lib
git rm -r kit/parts docs/plans/learn-1/lib/*.js
python3 kit/library.py        # each file is a plain copy
cd kit && python3 build.py && npm run parts && npm run front
```

- `<toolkit>` is a clone at the commit of `main` that has this row. `button` and `core` go to that commit too.
- `questions` has no code, so nothing is taken. Its contract: `ui/lib/parts/questions.json`.
- `kit/library.py` compares `kit/parts/` with the `.js` files of `docs/plans/learn-1/lib/`: both go in one step, or the build stops.
- `docs/plans/learn-1/lib/parts/` stays for now: `npm run parts` reads its examples.
- `take.py` also brings `drawer.css`, `reader.css`, `wide.css` and `copy.css`. The site draws the parts in `design/theme.css` and does not need them: link none of them.
- The site keeps `data-theme`: the theme button writes that one when it has no `data-attribute`.

## What is different from the files of the site

Repairs, for each reader of the site:
- The drawer gives the focus back to the opener that was used. The opener of an open drawer closes it. Escape stays with a dialog that is over it.
- The reader takes only its own steps, not those of a pager in the text. When the button of the whole text goes away with its list, the focus goes to the way into the list. When something stands over the reader, the first step comes into view.
- The copy button takes one copy at a time, says a refusal for 8 s, and keeps words that the app wrote meanwhile.
- The contents find ids with signs in them, and follow a text that comes later.

New, and only for a page that writes the word: `tabindex="-1"` on the heading of a step (then the focus goes there), the element `said` in the copy button, a name on a wide drawing (then it is a stop for the keyboard while there is more), `data-attribute` on the theme button.

## What was tried, on a copy of learning at e72eb61

- The commands above, with the files of `b3de97bd`: the site builds, and `kit/library.py` finds each file a plain copy.
- `npm run parts`: 50 right, 0 wrong.
- `npm run front`, the new site beside the old one: 4900 pictures and 386 addresses, no picture and no text is different. 29 differences: `index.html` itself (its script), and 28 times one repair. After a tap on "Whole unit" in the list the focus is on the bar that opens the list; before, it was lost on the page. They are meant: they need a line each way (`focus`, `tree`) in `kit/front/known.json`.
- Not tried: `npm test` of the site, WebKit, a phone.
