// Forced colours and text at 200 %, each component in each theme that has a theme.css (forced.mjs), and planted faults. `node --test ui/forced.test.mjs`
// take.py reads a commit: a change in ui/ is here after `git commit`.
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { THEMES, ask, byHand, take } from './forced.mjs';

// drawn by hand still, and their words are whole at 200 % already
const WHOLE = ['film', 'sphere', 'sphere-swap', 'step-grid', 'thread', 'tiles', 'choice', 'switch'];
let browser; const made = {};
before(async () => { browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}); await Promise.all(THEMES.map(async t => { made[t] = await take(t); })); });
after(async () => { await browser?.close(); for (const dir of Object.values(made)) rmSync(dir, { recursive: true }); });

test('each component in each theme: a state that the theme draws is seen with forced colours, and no words are cut at 200 %', { concurrency: 2 }, async t => {
  assert.ok(THEMES.length >= 4);
  await Promise.all(THEMES.map(theme => t.test(theme, async () => {
    const { asked, bad, cut } = await ask(browser, made[theme]), hand = byHand(made[theme]).filter(f => !WHOLE.includes(f));
    assert.ok(asked > 1500, `${asked} states were looked at`); assert.deepEqual(bad, [], 'not seen with forced colours'); assert.deepEqual(cut.filter(c => !hand.includes(c.split(':')[0])), [], 'cut at 200 %');
  })));
});

// a rule goes, and the check must say what is lost: [theme, the forms on the page, what goes, by what, what is said]
const FAULTS = [
  ['rcl', ['button', 'compare'], /background: Highlight !important; color: HighlightText !important;/, '', 'button: button, aria-pressed'],
  ['rcl', ['edit-list', 'open-rows'], /::before \{ background: GrayText !important; \}/, '::before {}', 'open-rows: button, disabled'],
  ['portfolio', ['field', 'number-field'], /outline: 2px dashed CanvasText !important;/, '', 'field: input, aria-invalid'],
  ['grv', ['step-grid'], /:where\(button, \[data-part="dial"\]/, ':where([data-part="dial"]', 'step-grid: step, at rest'],
  ['portfolio', ['pager'], /ButtonText !important; \}\n\}/, 'Canvas !important; }\n}', 'pager: step, at rest'],
  ['rcl', ['count', 'button-group'], /min-height: var\(--high\);/, 'height: var(--high);', 'count: number, out of its box'],
];
test('each planted fault is found', { concurrency: 2 }, async t => {
  await Promise.all(FAULTS.map(([theme, only, what, by, said]) => t.test(said, async () => {
    const dir = made[theme], own = join(dir, 'look', `look-${said.replace(/\W+/g, '-')}.css`), whole = readFileSync(join(dir, 'look/look.css'), 'utf8'); assert.match(whole, what); writeFileSync(own, whole.replace(what, () => by));
    const right = await ask(browser, dir, { only }), { bad, cut } = await ask(browser, dir, { only, sheet: own.split('/').pop() }), found = list => list.some(one => one.startsWith(said));
    assert.equal(found([...right.bad, ...right.cut]), false, 'not there before'); assert.equal(found([...bad, ...cut]), true, [...bad, ...cut].join('\n') || 'nothing was said');
  })));
});
