# ui/make: the page "Make your kit"

A page of the documentation (`ui/docs/build.py` takes it in), and one file for a private look at it. A person starts from values of their own or from a real look, changes it, puts effects on it, sees the real parts by day and by night, and takes a zip that works.

```
python3 ui/make/build.py                                      # ui/make/out/make-your-kit.html: one file, no request, and out/data.json for the tools
python3 ui/make/build.py --to docs/plans/look-gen/make-your-kit.html
node ui/make/make.mjs <seed or address> <file.zip or folder> [part ...]   # the same kit without the page
node --test ui/make/make.test.mjs; python3 -m unittest discover -s ui -p test_make.py; cd ui && npx playwright test lib-make
node ui/make/sweep.mjs --n 200                                # random kits in pixels, 2 minutes; --kit "<address>": one
node ui/make/speed.mjs                                        # a finger that drags, CPU 4x slower
```

| File | What |
|---|---|
| `kit.js` | what one can choose, what each look can carry (`LOOKS`), the seed, the address, the mixes of a surprise |
| `colour.js` | the starter: four colours and each pair that is painted. A real look: `repaint()` |
| `effects.js`, `tilt.js` | the effects as CSS; the one that needs a script |
| `app.html`, `maker.css`, `maker.js` | the page itself. `page.html` holds it as one file, `ui/docs/build.py` as a page of the documentation |
| `pack.js` | the CSS and the files of a kit, the zip |
| `plates.json` | made by `plates.mjs` and `sweep.mjs --drawn`: which class paints a button or a tile, the least contrast of each look, the parts that need more height |
| `measure.mjs` | contrast from pixels: a word against what is really behind it |

**"Your own" (`own`), a theme from values alone.** `named()` in `kit.js` gives the names of `ui/lib/draw/names.css`, the base draws, and `own()` in `build.py` takes each component that has a file in `draw/`. So a new component is in it with no line here. Its theme is `themeCss()`, one file; its parts and their scripts come with it, not in the first load. It carries no effect. Seeds never give it: their list is `SEEDED`.

**How a real look takes another colour.** Nobody can list the pairs of forty colours in pictures and gradients. So a colour turns its hue and keeps its luminance: a ratio of two colours is a ratio of their luminance, so what could be read can be read. This is why a yellow becomes an ochre in a look with a dark accent, and the page says so. A tint of the ground takes only as much as the look has to spare.

**How an effect gets under the words.** `build.py` puts a mark in each `background` and `box-shadow` of a plate («bi», «bs» of a button, «ti», «ts» of a tile). With an effect the mark is a variable in front of what the look draws there, and with none it goes away: then a kit is the look as `take.py` gives it, rule for rule (`ui/test_make.py`). What lies under words goes the way of the ground: white where the ink is dark, black where it is light.

- The parts come through `take.py` from a commit, and `own_words()` of `ui/product/build.py` takes out what may not go out. **A change in `ui/lib` or in a look is in the page only after a commit and a new build.**
- **After a look has another drawing, or for a new look:** a line in `LOOKS`, then `build.py`, `plates.mjs`, `build.py`, `sweep.mjs --drawn`, `build.py`.
- A control that a drawing cannot carry is not in its line of `LOOKS`, and the page does not show it.
- `look/` of a kit stands beside `lib/`, not in it: an update with `take.py` deletes from `lib/` what the library does not know.
- **A seed on paper must stay true.** In `fromSeed()` a new line goes to the end, and a list keeps its order and its length. A test holds one seed.
