# The look rstr, "Three strips": the state on 2026-12-24

Pedro picked direction 1 of `page.html`, saw `all-dark.jpg` and `all-light.jpg`, and said yes. The look is in `ui/fronts/rstr/`, built at `97b3d79`.

**In it, light and dark:** 12 parts, 4 form tiles, 13 instruments. The pictures show no form tiles. How the seed works: `ui/lib/README.md`, "A look that throws by chance". What to run after a change, and what the portfolio needs to take it: `docs/NEXT.md`.

**Checked on that commit, in Chromium**
- Front check: 14 looks, 0 faults.
- Suite: 646 passed, 1 failed ("a throw, sphere" in `lib-steps`, the bare library with no look). Alone it passed 8 of 8.
- `ui/rstr.test.mjs`: 500 seeds. `ui/tests/board-rstr.spec.ts`: 200 seeds.

**Open**
- `CPU 6x` in `swap.spec.ts` was red on the machine of the build: mostly "runner too slow", and several looks were over 200 ms, rstr with the sphere or the thread too. It was not run again after the last merge. CI must judge it.
- What a lock keeps is not in the address: a reload deals those strips again.
- One single strip can come two times on a board: 8 cases in 200 seeds.
- Three art directors gave 6.5, 7 and 6.5 of 10, each before the repairs that followed. Nobody reviewed the last repairs or the form tiles.
- One of them saw a family likeness with two living artists (arches, stripes, hot colours), and no copy. The cut and the outline are our own: keep them in front.
- WebKit: only pictures, compared by eye, before the form tiles. Not seen: a real phone, Safari, Firefox, a screen reader.
- Not in `main` on that day, so not drawn: glossary, select and others.
