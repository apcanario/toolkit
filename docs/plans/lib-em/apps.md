# esc and ram take the parts with the lock

Tried on 24 December 2026 on copies of `main`: esc at `3494495`, ram at `43c04fc`, with the toolkit at `9d3c8e1`. In each copy the app's own proof ran first as it was, and then with the change. `<toolkit>` is a clone of this repo at the commit that is in `main` after the merge; `take.py` writes that commit into the lock.

| App | Its proof before | With the lock | Its other tests |
|---|---|---|---|
| esc, `npm run front` | EQUAL: 388 states, 388 pictures, 93 cases, 14 long runs with 4,078 notes | EQUAL: the same numbers | `npm test`: 101 of 101 |
| ram, `npm run front` | EQUAL: 318 states, 318 pictures, 64 cases | EQUAL: the same numbers | `npm run check`: 173 of 173 (one test goes, below), `npm run parts`: 28 of 28 |

## esc

```
python3 <toolkit>/ui/take.py button choice sheet slider handpan hidden-controls bands breath-ring scenes --into lib
git rm lib/slider-ticks.js
sed -i "/^import '..\/lib\/slider-ticks.js';$/d" engine/main.js
sed -i 's#lib/slider-ticks\.js#lib/slider.js#g' engine/main.js front/parts.css front/markup/slider.html test/front/plants.mjs
python3 <toolkit>/ui/take.py --check lib
npm test && npm run front
```

- Name all the parts in the first line: `take.py` writes the lock for the names that it gets.
- `slider-ticks.js` must go in the same commit. With both files each tenth is said two times.
- The ticks of esc are the option `data-ticks` of `slider.js`. The page has the attribute already.
- `docs/plans/esc-2/lib/` can stay as history: no test needs it when each file of `lib/` is in the lock.

**The pan with `data-room="none"`, a second commit, when you like.** Write `data-room="none"` on `#pan` in `index.html`, and take the line `#pan>*{--pan:…}` out of `style.css`. Tried on the phone screen alone (`--only home,pan,play --screens p390`): the 3 pictures and 9 cases are equal, and one computed value is another one, `container-type` of `#pan`. That is one line in `test/front/known.json`, or a new record.

## ram

```
python3 <toolkit>/ui/take.py edit-list fit grouped-list long-press pager sheet tabs tick-row --into www/lib
git rm -r www/parts
sed -i 's#"\.\./parts/#"../lib/#' www/js/app.js www/js/fit.js
sed -i 's#www/parts/#www/lib/#g' www/js/app.js www/js/fit.js
npm run check && npm run parts && npm run front
```

Before the last line, by hand:
- `test/parts.test.js`: take out the first test (`www/parts/ is its source`) and the constant `COPY`.
- `test/parts/parts.mjs`: `./parts/` in the page is `./lib/` now (three places), and the files of the examples come from `www/` (`body: read(`www/${f}`)`).

**One change of behaviour comes with it.** `fit.js` is not the file of ram byte for byte: words that were up to half a pixel too wide "fitted" (`scrollWidth` is a whole number), and the browser cut them with three dots. They get 1 px smaller now. In the 318 states of ram no picture changes by it.
