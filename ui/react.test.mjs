// The components for React are what the contracts and the markup say, and their types are right. How they work: tests/lib-react.spec.ts.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { check, exampleOf, madeOf, nodesOf, write } from './react.mjs';

const UI = fileURLToPath(new URL('.', import.meta.url)), app = mkdtempSync(join(tmpdir(), 'react-')), lib = join(app, 'lib'), examples = join(app, 'examples');
cpSync(join(UI, 'lib'), lib, { recursive: true });
cpSync(join(UI, 'react'), examples, { recursive: true });
after(() => rmSync(app, { recursive: true, force: true }));

test('they are those of the contracts now', () => assert.deepEqual(check(), []));

// one fault each: what is changed in the copy, and what the check must say
const FAULTS = [
  ['a contract has a new element that the markup has', { 'parts/tabs.json': ['"panel": "any', '"title": "the name of a day", "panel": "any'] }, /^lib\/react\/tabs\.js is not what/],
  ['a contract has an element that no markup shows', { 'parts/tabs.json': ['"panel": "any', '"badge": "a number on a tab", "panel": "any'] }, /^parts\/tabs\.json: badge has no component for React/],
  ['a tag of an element that is not there', { 'parts/at-name.json': ['"tags": {"full"', '"tags": {"fall"'] }, /^parts\/at-name\.json: types\.tags has fall, and there is no such element/],
  ['a contract loses an element', { 'parts/pager.json': ['"output":', '"words":'] }, /^lib\/react\/pager\.js is not what/],
  ['the markup makes another element of it', { 'parts/tabs.html': ['<h3 data-el="title">2027</h3>', '<h4 data-el="title">2027</h4>'] }, /^react\/tabs\.jsx is not what/],
  ['a button is a link now', { 'parts/switch.html': [/button/g, 'a'] }, /^lib\/react\/switch\.js is not what/],
  ['the words of an element change', { 'parts/tabs.json': ['a button, 2 or more', 'a button, 3 or more'] }, /^lib\/react\/tabs\.d\.ts is not what/],
  ['the value stands in another attribute', { 'parts/tabs.json': ['"name": "aria-selected"', '"name": "aria-current"'] }, /^react\/tabs\.jsx is not what/],
  ['the value is in no element', { 'parts/tabs.json': ['{"in": "tab"', '{"in": "door"'] }, /^parts\/tabs\.json: types\.value is in door, and there is no such element/],
  ['the event does not have the value', { 'parts/tabs.json': ['"is": "value"', '"is": "words"'] }, /^parts\/tabs\.json: types\.value is words of the event, and no shape/],
  ['a value has a key that nobody reads', { 'parts/tabs.json': ['"is": "value"', '"is": "value", "of": "x"'] }, /^parts\/tabs\.json: types\.value\.of is no key/],
  ['a prop has no function', { 'instruments/meter.json': ['"given": {"level"', '"given": {"loud"'] }, /^instruments\/meter\.json: types\.given has loud, and types\.calls does not/],
  ['a field counts from another number', { 'instruments/bloom.json': ['"plus": 1', '"plus": 0'] }, /^react\/bloom\.jsx is not what/],
  ['a value has two fields and one name', { 'instruments/touch-pad.json': ['"is": "x, y"', '"is": "x"'] }, /^instruments\/touch-pad\.json: types\.value is in x, y, and is x: as many/],
  ['the second field of a value is not there', { 'instruments/touch-pad.json': ['"in": "x, y"', '"in": "x, z"'] }, /^instruments\/touch-pad\.json: types\.value is in z, and there is no such element/],
  ['a component was edited by hand', { 'react/tabs.js': ["'button'", "'a'"] }, /^lib\/react\/tabs\.js is not what/],
];
for (const [name, changes, says] of FAULTS) test(`a planted fault is found: ${name}`, () => {
  assert.deepEqual(check(lib, examples), []);
  const was = Object.entries(changes).map(([file, [from, to]]) => {
    const path = join(lib, file), text = readFileSync(path, 'utf8'), now = text.replace(from, to);
    assert.notEqual(now, text, `${file} has ${from}`);
    writeFileSync(path, now);
    return [path, text];
  });
  try { const found = check(lib, examples); assert.ok(found.some(line => says.test(line)), found.join('\n') || 'nothing was found'); } finally { for (const [path, text] of was) writeFileSync(path, text); }
});
test('a planted fault is found: a component with no contract, and a contract with no component', () => {
  writeFileSync(join(lib, 'react/door.js'), '');
  rmSync(join(lib, 'react/tabs.d.ts'));
  const found = check(lib, examples);
  assert.ok(found.includes('lib/react/door.js has no contract: node ui/react.mjs') && found.some(l => l.startsWith('lib/react/tabs.d.ts is not what')), found.join('\n'));
  write(lib, examples);
  assert.deepEqual(check(lib, examples), []);
  assert.ok(!existsSync(join(lib, 'react/door.js')) && existsSync(join(lib, 'react/part.js')), 'what is written by hand stays');
});

test('markup that is not well formed stops it', () => assert.throws(() => nodesOf('<p><b>x</p>', 'x.html'), /x\.html: <\/p> closes <b>/));
test('a text in the markup is a text in JSX: brackets, quotes and new lines', () => {
  const { all, made } = madeOf(lib);
  made.count = { ...made.count, page: nodesOf('<span data-part="count" data-el="count" title="a &quot;b&quot;">1 &lt; {2}</span>') };
  const text = exampleOf('count', made, all);
  assert.match(text, /title=\{"a \\"b\\""\}>\{"1 < \{2\}"\}</);
});

/** What tsc says of these files, with the strictest rules. */
function tsc(include, more = {}) {
  const box = join(app, 'types');
  rmSync(box, { recursive: true, force: true });
  cpSync(join(UI, 'tests/fixtures/react'), box, { recursive: true });
  cpSync(join(UI, 'react'), box, { recursive: true });
  cpSync(lib, join(box, 'lib'), { recursive: true });
  mkdirSync(join(box, 'engines'));
  writeFileSync(join(box, 'engines/stage.d.ts'), 'export declare function stage(canvas: HTMLCanvasElement, how: object): object | null;'); // the engine has tests of its own
  // JavaScript has no words for a pair, nor for "an id or null": an app in TypeScript says SphereLink[] and useState<Id | null>(null)
  for (const name of ['sphere', 'sphere-swap']) writeFileSync(join(box, `${name}.jsx`), readFileSync(join(box, `${name}.jsx`), 'utf8').replace('useState(null)', 'useState(/** @type {string | number | null} */ (null))').replace(/links: (.*) \};/, 'links: /** @type {[string, string][]} */ ($1) };'));
  symlinkSync(join(UI, '../node_modules'), join(box, 'node_modules'), 'junction');
  writeFileSync(join(box, 'tsconfig.json'), JSON.stringify({ include, compilerOptions: { strict: true, noEmit: true, jsx: 'react-jsx', noUncheckedIndexedAccess: true, exactOptionalPropertyTypes: true, skipLibCheck: false, target: 'ES2023', module: 'ESNext', moduleResolution: 'bundler', lib: ['ES2023', 'DOM', 'DOM.Iterable'], types: [], ...more } }));
  const { stdout, stderr, status } = spawnSync(process.execPath, [join(UI, '../node_modules/typescript/bin/tsc'), '-p', box, '--pretty', 'false'], { cwd: box, encoding: 'utf8' });
  assert.notEqual(status, null, stderr);
  return stdout;
}
test('the types of all of them are right, with an app and with each example', () => {
  assert.equal(tsc(['app.tsx', 'edges.tsx', 'instruments.tsx', 'lib/react/*.d.ts']), '');
  // an example is JavaScript: the data of some has functions with no types
  assert.equal(tsc(['*.jsx'], { allowJs: true, checkJs: true, noImplicitAny: false }), '');
});
test('each wrong name is marked, and nothing else', () => {
  const want = readFileSync(join(UI, 'tests/fixtures/react/wrong.tsx'), 'utf8').split('\n').flatMap((line, i) => line.includes('// wrong:') ? [i + 1] : []), said = tsc(['wrong.tsx']);
  assert.deepEqual([...new Set([...said.matchAll(/^wrong\.tsx\((\d+),/gm)].map(m => +m[1]))], want, said);
  assert.ok(want.length >= 8);
});
