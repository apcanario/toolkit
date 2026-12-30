# Next



**A component writes its own markup (2026-12-29, step AR-24.2):** `make(words)` of `dialog`, `combobox` and `breadcrumbs`. How a page uses it: `ui/docs/pages/first-component.md`, "With no markup at all". No version.
- **Waits for Pedro:** the merge.
- **After AR-22.2: the links between a tab and its panel.** `tabs` gets its one markup there. Then `make()` of `tabs`, from a list of names and what is in each panel, writes the ids that tie the two.
- **For one component more:** `make()` in its script with `node()` of `ui/lib/markup.js`, its words in `calls` and `types.names` of the contract, `node ui/types.mjs`, and a line in `BY_HAND` and `MADE` of `ui/tests/lib-own-markup.spec.ts`. An address goes through `address()`. A component from which a page would only save one or two lines does not need it.
- **For AR-24.3 (React):** `DialogWords`, `ComboboxWords` and `BreadcrumbsWords` are the types to build on. `make()` gives an element and not JSX, and reads its words one time.
- Backlog, a find: a `combobox` whose answers a server finds (`data-asks`) still needs its markup by hand, and so does each answer that comes later. A function that puts answers into the list would do for both.
- **For a test that asks if two pages are drawn alike:** `drawing()` of `ui/tests/lib-own-markup.spec.ts` compares boxes, words and styles. Pictures differ by chance: here by 1 of 255 for the same page opened two times, on GitHub by up to 15 between the page by hand and the one from words. That one could not be brought about here, so its cause is not proved.
- **After a change of a script in `ui/lib/`** some pages in `docs/plans/` hold a copy of it. The template of a new app has one too: `python3 template/carry.py`. The pages that are old: `for f in docs/plans/*/build*.py; do python3 $f --check; done`. `docs/plans/ds-2/build.py` stops there with an error on main too, for a file that it reads is gone.
- `.agent/profile.toml`, which the row names, is not in this repo, as was found before.
- Not seen: Firefox, a real Safari, a screen reader. WebKit runs the new tests in the night.
