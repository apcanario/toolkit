# verify

Shared Playwright Test and axe-core rule pack for static sites. It replaces each site's own `verify.py`. Built in step C1.

## Use it in a site

1. Add the toolkit and Playwright as dev dependencies (pin the tag):
   ```json
   "devDependencies": { "toolkit": "github:apcanario/toolkit#v0.5.0", "@playwright/test": "1.66.1" }
   ```
2. `playwright.config.ts`:
   ```ts
   import { verifyConfig } from 'toolkit/verify';
   export default verifyConfig({ testDir: '.', testMatch: 'verify.spec.ts' });
   ```
3. `verify.spec.ts` (the site config, type `SiteConfig` in `config.ts`):
   ```ts
   import { verifySite } from 'toolkit/verify';
   verifySite({ base: 'site', themeSwitch: { selector: '.theme-switch', attribute: 'data-theme' } });
   ```
4. Run `npx playwright install --with-deps chromium`, then `npx playwright test`.

Output: the list reporter, the Playwright HTML report (`playwright-report/`) and `verify-report.json` (`ok`, `pages`, `widths`, `themes`, `failures`, `unfinished`, `not_measured`, `examined`). Exit 1 on any finding, and when a page test did not finish: the summary then says `verify: FAILED` and names the test.

To use a Chromium that is already installed, set `VERIFY_CHROMIUM` to its path.

## What a run does

- Serves `base` on 127.0.0.1 and lists every `.html` file under it (or uses `pages`).
- One test per page and theme. Each test loads the page once in the colour scheme and resizes through `widths` (default 320, 412, 820, 1024, 1440). When the page has a visible theme switch, it loads the page again in the other scheme and presses the switch until `<html data-theme>` is the theme.
- At each width it runs the layout rules, then opens every `<details>` and runs them again; those findings end in "(details open)".
- After the widths: `hosts` and `console`. Once per theme: `motion`, in a fresh context. Once per page: `print`.
- The reporter fails the run when a rule examined nothing in the whole run, unless `allowEmpty` names the rule.

## The rules (`rules/*.ts`, each exports `check(page, opts)`)

| Rule | Fails when | Default |
|---|---|---|
| overflow | the page or an element runs past the screen; a box scrolls sideways and is not a declared scroll frame | — |
| clipped | text runs out of an ancestor that clips it (overflow, ellipsis, line clamp); an SVG label runs out of its drawing | — |
| images | an `<img>` does not load; an image request fails | — |
| contrast | axe-core `color-contrast` (WCAG 2 AA) finds a violation; or HTML text that axe leaves "incomplete" is under the same threshold when the pack computes it (see below) | 4.5:1; 3:1 for large text |
| diagram | a diagram's drawing runs out of a frame that does not scroll; the frame runs past the screen; a chain is too tall; a chain or timeline label is small | `chainMax` off |
| motion | under reduced motion: a running animation (`document.getAnimations()`), a CSS animation or transition that takes time, SMIL, or two screenshots `stillMs` apart differ | 600 ms |
| measure | a line of reading text holds more than `measure` characters; a web font did not load | 80 |
| small | text under `small` px on screen; with `knockout` set, an SVG label not on its opaque knockout | 11 px |
| shots | an image is drawn under the least of its own width, its column and the shape minimum | 200 / 960 px |
| cover | a cover tag (`.mock-tag`) lies over an image | — |
| words | a word of a headline (h1 to h4) breaks across two lines | — |
| collide | glyphs of two lines of a wrapped headline overlap | — |
| rhythm | two text blocks are closer than `rhythm` px, or a rule between them has less on a side | 6 px |
| targets | a tap target is under `targets` px wide or tall (a link inside a sentence is exempt) | 44 px |
| hosts | a request goes to another host (blocked and listed), or the page file, its CSS or its SVG images name another host in a resource they load | — |
| console | a console error or an uncaught exception (failed resource loads belong to images and hosts) | — |
| print | the page prints to no A4 page or to more than `printPages` | 20 |

## Contrast that axe cannot decide

For HTML text that axe leaves "incomplete", the pack takes 15 points on each line of the text, asks the browser what is painted there, and computes the ratio of the text colour over that stack, with alpha and opacity. The worst point counts.

It stays **not measured** when the ground cannot be known: an image, a gradient, a filter or blend mode, a painted box or pseudo-element over or under the text, a text shadow, a frame or shadow tree. SVG text is always not measured when axe leaves it. `not_measured` in the report lists `{ page, detail, cases }`: `detail` has the selector and the reason; a case is one text at one width, theme, switch path and fold. The log prints one line per page. Not measured does not fail the run, so the summary line gives the count and the pages: read them.

## Exemptions

As in the old tool, the site's `theme.css` (in `base`; another file with `exemptionsFrom`) holds them in comment lines, so no site file has to change: `@scroll <selector>`, `@clamp <selector>`, `@min <px>px <selector>`, `@rhythm <selector>`, and the new `@target <selector>`. The config can add to each list.

## The portfolio's old thresholds

`tools/verify.py` in the portfolio used `rhythm` 16 px and a chain of at most 260 units, and checked the knockouts of `svg.topo text`. Its config sets: `thresholds: { rhythm: 16, chainMax: 260 }, knockout: 'svg.topo text'`.

## Develop

- `node verify/build.mjs` writes `dist/` from the `.ts` files (Node strips the types; Node does not do this inside `node_modules`, so a site loads `dist/`). Commit `dist/`; CI fails when it is stale.
- `cd verify && npx playwright test`: `tests/fixtures.spec.ts` loads `fixtures/clean.html` (no finding, every rule examines something, both theme paths) and one fault page per rule (caught by its own rule only). `tests/contrast.spec.ts` has a low and a good page for each reason axe gives up. `tests/report.spec.ts` runs a whole site run through `dist/` and reads `verify-report.json`.
