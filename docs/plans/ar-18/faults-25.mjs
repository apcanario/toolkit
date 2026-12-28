#!/usr/bin/env node
// Planted faults in the history and in the layout of the large number: each must make a test of ui/tests/lib-history.spec.ts or lib-large-number.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-25.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const past = { spec: 'lib-history', file: 'history.js' }, place = { spec: 'lib-history', file: 'history.css' }, sum = { spec: 'lib-large-number', file: 'large-number.css' }, words = { spec: 'lib-large-number', file: 'parts/large-number.html' };
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it. */
export const FAULTS = [
  { ...past, name: 'the button is not busy', from: 'set(more, \'aria-busy\', true);', to: '', test: 'by key' },
  { ...past, name: 'the part does not say that it waits', from: 'set(el, \'data-is\', \'work\');', to: '', test: 'by key' },
  { ...past, name: 'a second press asks again', from: ' || more.getAttribute(\'aria-busy\') === \'true\'', to: '', test: 'by key' },
  { ...past, name: 'the button stays busy', from: 'more.removeAttribute(\'aria-busy\');', to: '', test: 'by key' },
  { ...past, name: 'the focus stays on the button', from: 'goal.focus({ preventScroll: true });', to: '', test: 'by key' },
  { ...past, name: 'the event cannot take the focus', from: 'if (goal !== button) give(goal, \'tabindex\', -1);', to: '', test: 'by key' },
  { ...past, name: 'the focus is on the second that came', from: 'last + 1]', to: 'last + 2]', test: 'by key' },
  { ...past, name: 'the focus is on the last one that was there', from: 'last + 1]', to: 'last]', test: 'by key' },
  { ...past, name: 'the button is gone and nothing has the focus', from: '(button && isSeen(button) ? button : list.at(-1))', to: 'button', test: 'the last ones come' },
  { ...past, name: 'the focus leaves a button that is still there', from: '(button && isSeen(button) ? button : list.at(-1))', to: 'list.at(-1)', test: 'the last ones come' },
  { ...past, name: 'the promise is not waited for', from: 'Promise.resolve(detail.until)', to: 'Promise.resolve()', test: 'by key' },
  { ...past, name: 'the focus is taken from another place', from: '(now !== more && now !== document.body)', to: 'false', test: 'a person who went on' },
  { ...past, name: 'the focus is taken from outside of the shadow root', from: ' ?? document.activeElement', to: '  ?? document.body', test: 'a person who went on' },
  { ...past, name: 'a press by a script moves the focus', from: '!held || ', to: '', test: 'a person who went on' },
  { ...past, name: 'drawn again, and the focus is on the first of all', from: 'last < 0 ? before.length : last + 1', to: 'last + 1', test: 'an app that draws' },
  { ...past, name: 'a new event on top, and the focus is on an old one', from: 'last < 0 ? before.length : last + 1', to: 'before.length', test: 'an app that draws' },
  { ...past, name: 'a promise that fails is taken as good', from: '() => end(el, more, before, held, false)', to: '() => end(el, more, before, held, true)', test: '(fail)' },
  { ...past, name: 'a promise that fails is an error of the page', from: ', () => end(el, more, before, held, false)', to: '', test: '(fail)' },
  { ...past, name: 'false is taken as good', from: 'came !== false', to: 'true', test: '(false)' },
  { ...past, name: 'no word when they do not come', from: 'say(el, SHORT);', to: '', test: '(fail)' },
  { ...past, name: 'a short wait is told', from: 'SHORT = 400', to: 'SHORT = 0', test: 'a short wait' },
  { ...past, name: 'the app says no and it goes on', from: 'if (!send(el, detail)) return;', to: 'send(el, detail);', test: 'the app says no' },
  { ...past, name: 'a button that is off sends', from: 'isOff(more) || ', to: '', test: 'the app says no' },
  { ...past, name: 'a list with no dots is no list in Safari', from: 'give(list, \'role\', \'list\');', to: '', test: 'a screen reader has' },
  { ...place, name: 'the times have no column of their own', from: 'grid-column: 1; box-sizing', to: 'grid-column: 2; box-sizing', test: 'the times stand' },
  { ...place, name: 'each event has columns of its own', from: 'grid-template-columns: subgrid;', to: 'grid-template-columns: fit-content(34%) 28px minmax(0, 1fr);', test: 'the times stand' },
  { ...place, name: 'a long time takes the room of the words', from: 'fit-content(34%)', to: 'max-content', test: 'the times stand' },
  { ...place, name: 'no column for the line', from: 'var(--history-line, 28px)', to: '0', test: 'the times stand' },
  { ...sum, name: 'the numbers of a line stand at any height', from: 'grid-template: subgrid / minmax(0, 1fr);', to: 'grid-template: none / minmax(0, 1fr);', test: 'at one height' },
  { ...sum, name: 'one number is wider than the others', from: 'repeat(auto-fit, minmax(min(100%, 7.2em), 1fr))', to: 'repeat(auto-fit, minmax(min(100%, 7.2em), auto))', test: 'all are of one width' },
  { ...sum, name: 'fewer beside each other than have room', from: '7.2em', to: '12em', test: 'all are of one width' },
  { ...sum, name: 'a place that is narrower than one of them', from: 'minmax(min(100%, 7.2em), 1fr)', to: 'minmax(17em, 1fr)', test: 'all are of one width' },
  { ...sum, name: 'the band does not fill the page', from: 'repeat(auto-fit, minmax(min(100%, 7.2em), 1fr))', to: 'repeat(auto-fit, 7.2em)', test: 'all are of one width' },
  { ...sum, name: 'the wide form is as narrow as the other', from: '14em), 1fr)', to: '7.2em), 1fr)', test: 'the wide form' },
  { ...sum, name: 'long words push the trend beside them down', from: 'grid-row: span 2;', to: '', test: 'long words' },
  { ...sum, name: 'one that stands alone takes three rows of the page', from: ':where([data-el="group"] > li > [data-part="large-number"]) { min-width: 0;', to: ':where([data-part="large-number"]) { min-width: 0;', test: 'stands alone' },
  { ...sum, name: 'a name of one line stands away from its number', from: 'align-self: end;', to: '', test: 'at one height' },
  { ...sum, name: 'a long number goes out of its place', from: 'overflow-wrap: anywhere;', to: '', test: 'long words' },
  { ...words, name: 'the number is heard before its name', from: '<p data-el="name">Late invoices</p><p data-el="value">7</p>', to: '<p data-el="value">7</p><p data-el="name">Late invoices</p>', test: 'heard in one go' },
  { ...words, name: 'a trend that hangs on its sign alone', from: '3 more than in November', to: '+3', test: 'each way of a trend' },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-')), words = f.test.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const p = spawn('npx', ['playwright', 'test', f.spec, '--project', 'chromium', '--workers', '1', '--timeout', '15000', '--max-failures', '1', '--output', out, '-g', words], { cwd: UI, env: { ...process.env, FAULT: `25.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
