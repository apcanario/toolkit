// Forced colours and text at 200 %, each component in each theme that has a theme.css (forced.mjs), and planted faults. `node --test verify/forced.test.mjs`
// It is a test of ui/ and no test of the rule pack: it stands here for the time, and verify/tests/looks.spec.ts starts it (docs/plans/tk-64/README.md).
// take.py reads a commit: a change in ui/ is here after `git commit`.
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { THEMES, ask, isNew, take } from '../ui/forced.mjs';

const launch = () => chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), made = {};
before(async () => { await Promise.all(THEMES.map(async t => { made[t] = await take(t); })); });
after(() => { for (const dir of Object.values(made)) rmSync(dir, { recursive: true }); });

test('each component in each theme: a state that the theme draws is seen with forced colours, and no words are cut at 200 %', { concurrency: 4 }, async t => {
  assert.ok(THEMES.length >= 4);
  await Promise.all(THEMES.map(theme => t.test(theme, async () => {
    const browser = await launch(), { asked, bad, cut } = await ask(browser, made[theme]).finally(() => browser.close());
    assert.ok(asked > 3000, `${asked} states were looked at`); assert.deepEqual(bad, [], 'not seen with forced colours'); assert.deepEqual(cut.filter(isNew(theme, made[theme])), [], 'cut at 200 %');
  })));
});

// a rule goes, and the check (which has nothing to say about it with the rule: the test above) must say what is lost: [theme, the forms on the page, what goes, by what, what is said]
const FAULTS = [
  ['rcl', ['button', 'compare'], /forced-color-adjust: none !important; background: Highlight !important; color: HighlightText !important; border-color: HighlightText !important; outline: none; box-shadow: none !important;/, '', 'button: button, aria-pressed'],
  ['rcl', ['edit-list', 'open-rows'], /\[data-part="open-rows"\] \[data-tick\] > button, \[data-part="edit-list"\]/, '[data-part="edit-list"]', 'open-rows: button, disabled'],
  ['portfolio', ['field', 'number-field'], /outline: 2px dashed CanvasText !important;/, '', 'field: input, aria-invalid'],
  ['grv', ['switch', 'choice'], /background: GrayText !important; color: Canvas !important;/, '', 'switch: switch, disabled, dark and chosen'],
  ['portfolio', ['radar'], /forced-color-adjust: none; border-color: ButtonText; background: Canvas;/, 'forced-color-adjust: none; border-color: Canvas; background: Canvas;', 'radar: mark, at rest'],
  ['rcl', ['button', 'compare'], /outline: 2px solid HighlightText !important; outline-offset: -5px !important;/, 'outline-color: HighlightText !important;', 'button: button, focus, dark and chosen'],
  ['rcl', ['time-field'], /\[data-part="time-field"\] \[data-el="option"\]\[aria-selected="true"\]:focus-visible, /, '', 'time-field: option, focus, dark and chosen'],
  ['grv', ['move-by-hand'], /\[data-part="move-by-hand"\] \[data-el="row"\]\[data-held\] > :focus-visible, /, '', 'move-by-hand: handle, focus, dark and chosen'],
  ['esc', ['month'], /(\[aria-current\]\):where[^{]*::after \{ forced-color-adjust: none; background: )CanvasText/g, '$1currentColor', 'month: day, aria-current, dark and chosen'],
  ['rcl', ['count', 'button-group'], /min-height: var\(--high\);/, 'height: var(--high);', 'count: number, out of its box'],
];
test('each planted fault is found', { concurrency: 4 }, async t => {
  await Promise.all(FAULTS.map(([theme, only, what, by, said]) => t.test(said, async () => {
    const dir = made[theme], own = join(dir, 'look', `look-${said.replace(/\W+/g, '-')}.css`), whole = readFileSync(join(dir, 'look/look.css'), 'utf8'); assert.match(whole, what); writeFileSync(own, whole.replace(what, by));
    const browser = await launch(), { bad, cut } = await ask(browser, dir, { only, sheet: own.split('/').pop() }).finally(() => browser.close()), found = list => list.some(one => one.startsWith(said));
    assert.equal(found([...bad, ...cut]), true, [...bad, ...cut].join('\n') || 'nothing was said');
  })));
});
