# ui/make: the page "Make your kit"

A person changes how the parts look, sees the real parts change by day and by night, and takes a zip that works.

```
python3 ui/make/build.py                                      # ui/make/out/make-your-kit.html: one file, no request
python3 ui/make/build.py --to docs/plans/look-gen/make-your-kit.html
node ui/make/make.mjs <seed or address> <file.zip or folder> [part ...]   # the same kit without the page
node --test ui/make/make.test.mjs; python3 -m unittest discover -s ui -p test_make.py; cd ui && npx playwright test lib-make
```

- `kit.js`: what one can choose, the seed, the address, the colours. It holds the contrast: `pairs()` has each pair of colours that is measured. `pack.js`: the files of a kit, the zip. `page.*`: the page. `more.css`: the rules that a kit has more than the starter.
- The parts come through `take.py` from a commit, so **a change in `ui/lib` or in the starter is in the page only after a commit and a new build**.
- **What tokens alone change:** colour, ground, line, corner, type, size, space, shadow over the page, time. **What needs a rule:** how a button stands, the knobs, the first button; these are rules on new tokens in `more.css`, and no other markup. **What needs other markup:** each other look of the library. So "start from minimal" brings its colours, its typeface and its corner, and not its drawing.
- `look/` of a kit stands beside `lib/`, not in it: an update with `take.py` deletes from `lib/` what the library does not know.
- **A seed on paper must stay true.** In `fromSeed()` a new line goes to the end, and a list keeps its order and its length. A test holds one seed.
- `ui/front-check.mjs` can look at a kit as at a look. It found what the formula cannot see: a shadow with no button, a focus mark on a thick line.
