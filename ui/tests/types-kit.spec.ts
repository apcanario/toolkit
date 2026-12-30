// The types of the library (ui/types.mjs): an app in TypeScript is right with them, a wrong name is marked, and a contract and its types do not part. No browser: it is here because `playwright test kit.spec` runs each time, beside `node ui/check.mjs`.
import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { check, write } from '../types.mjs';

const LIB = fileURLToPath(new URL('../lib', import.meta.url)), APP = fileURLToPath(new URL('./fixtures/types', import.meta.url)), TSC = fileURLToPath(new URL('../../node_modules/typescript/bin/tsc', import.meta.url));
let app = '';
/** The app in a folder of its own, with the library as take.py brings it: the scripts, and the types beside them. */
test.beforeEach(() => {
  app = mkdtempSync(join(tmpdir(), 'types-'));
  cpSync(APP, app, { recursive: true });
  cpSync(LIB, join(app, 'lib'), { recursive: true });
  mkdirSync(join(app, 'lib/look'));
  cpSync(join(LIB, 'instruments/handpan.look.d.ts'), join(app, 'lib/look/handpan.d.ts'));
});
test.afterEach(() => rmSync(app, { recursive: true, force: true }));

const lib = () => join(app, 'lib');
/** What tsc says of these files: "app.ts:12: error ..." */
function tsc(...files: string[]) {
  writeFileSync(join(app, 'tsconfig.json'), JSON.stringify({ ...JSON.parse(readFileSync(join(APP, 'tsconfig.json'), 'utf8')), include: files }));
  const { status, stdout, stderr } = spawnSync(process.execPath, [TSC, '-p', app, '--pretty', 'false'], { cwd: app, encoding: 'utf8' });
  expect(status, stdout + stderr).not.toBeNull();
  return { status, said: stdout, at: [...stdout.matchAll(/^(?:.*\/)?([\w-]+(?:\.d)?\.ts)\((\d+),\d+\): error/gm)].map(m => `${m[1]}:${m[2]}`) };
}
/** A contract of the copy with other words. */
function change(file: string, from: string, to: string) {
  const path = join(lib(), file), text = readFileSync(path, 'utf8');
  expect(text.split(from).length, `${file} has ${from} one time`).toBe(2);
  writeFileSync(path, text.replace(from, () => to));
}

test('an app is right in strict mode, with no allowJs', () => {
  expect(tsc('app.ts')).toEqual({ status: 0, said: '', at: [] });
});

test('the types of all parts are right together, each file looked at', () => {
  const names = ['', 'instruments/'].flatMap(f => readdirSync(join(lib(), f)).filter(n => n.endsWith('.d.ts')).map(n => `${f}${n}`));
  expect(names.length).toBeGreaterThan(150);
  // those of lib/react need the types of React: ui/react.test.mjs looks at each of them, with an app
  expect(tsc('lib/*.d.ts', 'lib/instruments/*.d.ts')).toEqual({ status: 0, said: '', at: [] });
});

test('each wrong name is marked, and nothing else', () => {
  const want = readFileSync(join(APP, 'wrong.ts'), 'utf8').split('\n').flatMap((line, i) => line.includes('// wrong:') ? [`wrong.ts:${i + 1}`] : []);
  expect(want.length).toBeGreaterThan(12);
  const { at, said } = tsc('wrong.ts');
  expect([...new Set(at)], said).toEqual(want);
});

test('the types are those of the contracts now', () => { expect(check()).toEqual([]); });

// one fault each: what is changed in the copy, and what the check must say
const FAULTS: [name: string, file: string, from: string, to: string, says: RegExp][] = [
  ['the types of a contract change, and the files do not', 'parts/tabs.json', '{ value: string, on: true, item: HTMLElement }', '{ value: number, on: true, item: HTMLElement }', /^lib\/tabs\.d\.ts is not what its contract says/],
  ['the words of an event have a new name', 'parts/tabs.json', '{value, on, item}', '{value, on, item, was}', /^parts\/tabs\.json: events\.partchange says was, and no shape/],
  ['the words of an event lose a name', 'parts/tabs.json', '{value, on, item}', '{value, on}', /^parts\/tabs\.json: types\.partchange has item, and the words/],
  ['the words of the functions have a new one', 'instruments/step-grid.json', '"now(part, step)"', '"last(part)": "the step before", "now(part, step)"', /^instruments\/step-grid\.json: calls says last\(\)/],
  ['the code sends a name that no contract has', 'pager.js', 'send(el, { at })', 'send(el, { at, was: 0 })', /^pager\.js sends was in detail/],
  ['core.js sends a name that no contract has', 'core.js', '{ value, on, item }', '{ value, on, item, was: 0 }', /^(?:choice|tabs)\.js sends was in detail/],
  ['the code has a function no more', 'chart.js', 'export function show(', 'function show(', /^parts\/chart\.json: types\.calls has show, and chart\.js does not export it/],
  ['the code takes fewer values', 'chart.js', 'export function show(el, row) {', 'export function show(el) { const row = null;', /^parts\/chart\.json: types\.calls\.show takes 2 values/],
  ['make() takes a word that the contract does not have', 'dialog.js', 'wide, id, body })', 'wide, id, body, more } = {})', /^parts\/dialog\.json: make\(\) in dialog\.js takes more, and types\.names\.DialogWords/],
  ['make() takes words that cannot be read', 'dialog.js', 'question, cross, wide, id, body })', 'question, cross, wide, id, body, ...more })', /^parts\/dialog\.json: dialog\.js has make\(\), and its words cannot be compared/],
  ['make() takes a word no more', 'combobox.js', 'hint, error, required, id })', 'error, required, id })', /^parts\/combobox\.json: types\.names\.ComboboxWords has hint, and make\(\)/],
  ['the words of make() do not name one', 'parts/breadcrumbs.json', 'Optional: here, the name of this page; between', 'Optional: the name of this page; between', /^parts\/breadcrumbs\.json: types\.names\.BreadcrumbsWords has here, and the words of make\(\)/],
  ['the file was edited by hand', 'tabs.d.ts', 'on: true', 'on: boolean', /^lib\/tabs\.d\.ts is not what its contract says/],
];
for (const [name, file, from, to, says] of FAULTS) {
  test(`a planted fault is found: ${name}`, () => {
    expect(check(lib()).filter(l => !l.includes('look/'))).toEqual([]);
    change(file, from, to);
    expect(check(lib())).toContainEqual(expect.stringMatching(says));
  });
}
test('a planted fault is found: a contract with an event and no types, and one with no file', () => {
  const path = join(lib(), 'parts/tabs.json'), { types, ...bare } = JSON.parse(readFileSync(path, 'utf8'));
  writeFileSync(path, JSON.stringify(bare));
  rmSync(join(lib(), 'theme.d.ts'));
  expect(types).toBeTruthy();
  expect(check(lib())).toEqual(expect.arrayContaining([expect.stringMatching(/^parts\/tabs\.json: it sends partchange and has no `types`/), expect.stringMatching(/^lib\/theme\.d\.ts is not what/)]));
});

test('a contract that changes changes the types, and tsc marks the app', () => {
  change('parts/tabs.json', '{ value: string, on: true, item: HTMLElement }', '{ chosen: string, on: true, item: HTMLElement }');
  change('parts/tabs.json', '{value, on, item}', '{chosen, on, item}');
  write(lib());
  const { at, said } = tsc('app.ts');
  expect(at.length, said).toBeGreaterThan(0);
  expect(said).toContain("Property 'value' does not exist");
});
