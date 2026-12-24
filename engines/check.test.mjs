// Each planted fault is found; the real engines are clean.
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkAll, checkCode, checkEngine, checkTypes, runTests, SYNTAX } from './check.mjs';

const HERE = fileURLToPath(new URL('.', import.meta.url));
test('the engines of the toolkit pass: rules, types, interface tests', async () => assert.deepEqual(await checkAll(), []));

// an engine that is made up, with a browser part and a file for the phone
const WEB = `let last = -Infinity;
/**
 * @param {number} ms
 * @param {{ gap?: number }} [options]
 * @returns {boolean}
 */
export function hum(ms, { gap = 40 } = {}) {
  const now = performance.now();
  if (now - last < gap || !navigator.vibrate) return false;
  last = now;
  return navigator.vibrate(ms);
}
`;
const NATIVE = `import { hum as web } from './hum.js';
/**
 * @param {number} ms
 * @param {{ gap?: number }} [options]
 * @returns {boolean}
 */
export function hum(ms, options = {}) {
  const phone = /** @type {any} */ (globalThis).Capacitor?.Plugins?.Hum;
  if (!phone) return web(ms, options);
  phone.vibrate({ ms });
  return true;
}
`;
const FACE = { name: 'hum', what: 'Shakes the phone.', interface: 1, apps: { a: 'x.js:1', b: 'needs it now' }, exports: { hum: { params: ['ms', 'options?'], does: 'One shake.', gives: 'true when it was sent' } }, never: ['It holds no pattern.'], phone: ['Is a short shake felt?'] };
const TEST = `import assert from 'node:assert/strict';
import { each } from '../each.mjs';
each(import.meta.url, ({ test, load }) => {
  const phone = () => { const sent = []; return { sent, navigator: { vibrate: ms => { sent.push(ms); return true; } }, Capacitor: { Plugins: { Hum: { vibrate: ({ ms }) => sent.push(ms) } } } }; };
  test('one shake', async t => { const { sent, ...browser } = phone(), { hum } = await load(t, browser); assert.equal(hum(8), true); assert.deepEqual(sent, [8]); });
  test('the last test left nothing', async t => { const { sent, ...browser } = phone(), { hum } = await load(t, browser); assert.equal(hum(8), true); });
  test('no part of the browser', async t => { const { hum } = await load(t, { navigator: {} }); assert.equal(hum(8), false); });
});
`;
const make = (t, files = {}) => {
  const root = mkdtempSync(join(tmpdir(), 'engines-'));
  t.after(() => rmSync(root, { recursive: true }));
  cpSync(join(HERE, 'each.mjs'), join(root, 'each.mjs'));
  mkdirSync(join(root, 'hum'));
  for (const [name, body] of Object.entries({ 'hum.js': WEB, 'hum-native.js': NATIVE, 'hum.json': JSON.stringify(FACE), 'hum.test.mjs': TEST, ...files })) if (body !== null) writeFileSync(join(root, 'hum', name), body);
  return root;
};
const swap = (s, a, b) => { assert.ok(s.includes(a), `the test's own text is gone: ${a}`); return s.replace(a, b); };

test('the made-up engine is clean: rules, types, and its test on both files', async t => assert.deepEqual(await checkAll(make(t)), []));

const face = change => JSON.stringify({ ...FACE, ...change }), fn = change => face({ exports: { hum: { ...FACE.exports.hum, ...change } } });
for (const [what, files, want] of [
  ['no interface file', { 'hum.json': null }, /hum\.json: missing/],
  ['no test', { 'hum.test.mjs': null }, /hum\.test\.mjs: missing/],
  ['no web file', { 'hum.js': null, 'hum-native.js': null }, /hum\.js: missing/],
  ['a strange file', { 'notes.md': '' }, /notes\.md: no file of an engine/],
  ['an interface file that does not parse', { 'hum.json': '{' }, /hum\.json: /],
  ['another name', { 'hum.json': face({ name: 'him' }) }, /`name`/],
  ['one app', { 'hum.json': face({ apps: { a: 'x.js:1' } }) }, /fewer than two apps/],
  ['nothing that it must not do', { 'hum.json': face({ never: [] }) }, /`never`/],
  ['no list for the phone', { 'hum.json': face({ phone: undefined }) }, /`phone`/],
  ['no version of the interface', { 'hum.json': face({ interface: 0 }) }, /`interface`/],
  ['a function with no sentence', { 'hum.json': fn({ does: '' }) }, /`does`/],
  ['a function that gives nothing that is named', { 'hum.json': fn({ gives: {  a: '' } }) }, /`gives`/],
  ['a function that the file has and the interface has not', { 'hum.js': `${WEB}export const off = () => {};` }, /hum\.js: exports off/],
  ['a function that the native file has and the interface has not', { 'hum-native.js': `${NATIVE}export const off = () => {};` }, /hum-native\.js: exports off/],
  ['a function that is not there', { 'hum-native.js': 'export const other = 1;' }, /hum-native\.js: does not export hum/],
  ['one argument more', { 'hum.js': 'export function hum(ms, options, more) {}' }, /takes 3 arguments/],
  ['one argument less', { 'hum.js': 'export function hum() {}' }, /takes 0 arguments/],
  ['a function with no arguments in the interface', { 'hum.json': fn({ params: undefined }) }, /needs `params`/],
  ['an argument with another name', { 'hum.json': fn({ params: ['time', 'options?'] }) }, /argument 1 is ms/],
  ['an argument that cannot be left out', { 'hum.json': fn({ params: ['ms?', 'options?'] }) }, /ms has no default value/],
  ['an argument that can be left out', { 'hum.js': swap(WEB, '{ gap = 40 } = {}', 'options'), 'hum.json': fn({ params: ['ms', 'options'] }) }, /options can be left out/],
  ['a rest', { 'hum.js': 'export const hum = (ms, ...options) => {};' }, /options is a rest/],
  ['the browser is touched while it loads', { 'hum.js': `const root = document.body;\n${WEB}` }, /does not load where there is no browser/],
  ['a test that runs on one file only', { 'hum.test.mjs': `import { hum } from './hum.js';` }, /does not call each[\s\S]*reads a file of the engine itself/],
]) test(`found: ${what}`, async t => assert.match((await checkEngine(join(make(t, files), 'hum'), 'hum')).join('\n'), want));

for (const [code, want] of [
  [`import x from 'tone';`, /imports tone/], [`import './other.js';`, /imports \.\/other\.js/], [`export { x } from 'tone';`, /imports tone/], [`const x = () => import('tone');`, /imports tone/],
  [`const x = a => import(a);`, /not named/], [`const x = require('tone');`, /imports tone/], [`import x from 'https://a.example/x.js';`, /imports https/],
  [`const c = '#ff6b6b';`, /a colour/], [`g.fillStyle = 'white';`, /a colour/], ['g.fillStyle = `rgb(${r} 0 0)`;', /a colour/], [`const c = { ink: 'oklch(.5 .1 20)' };`, /a colour/],
  [`g.font = size + 'px ' + face;`, /sets a font/], [`const f = '12px Inter';`, /a font/], [`const f = 'font-family: x';`, /a font/], [`new FontFace(a, b);`, /loads a font/],
  [`el.textContent = 'Play';`, /a word that a person reads/], ['el.ariaLabel = `Note ${n}`;', /a word that a person reads/], [`el.setAttribute('aria-label', 'Play');`, /a word that a person reads/], [`confirm('Delete?');`, /a word that a person reads/],
  [`const said = { off: 'The sound is off' };`, /words for a person/], [`const said = 'Não há som';`, /words for a person/],
  [`localStorage.setItem('esc', x);`, /a storage key/], [`localStorage.esc = x;`, /a storage key/], [`localStorage['esc'] = x;`, /a storage key/], [`const KEY = 'esc'; localStorage.getItem(KEY);`, /a storage key/],
  [`const A = 'esc', B = A + 1; localStorage.getItem(B);`, /a storage key/], [`export const read = (key = 'esc') => localStorage.getItem(key);`, /a storage key/], ['const read = key => sessionStorage.getItem(`v1-${key}`);', /a storage key/],
  [`const s = localStorage; s.setItem('esc', x);`, /a storage key/], [`localStorage.clear();`, /clears the whole storage/], [`indexedDB.open('esc', 1);`, /a storage key/], [`caches.open('v1');`, /a storage key/], [`document.cookie = x;`, /a cookie/],
  [`const nav = navigator.wakeLock;`, /touches navigator while the file loads/], [`const s = globalThis.localStorage;`, /touches localStorage/], [`export const x = { a: document };`, /touches document/],
  [`export const = 1;`, /does not parse/],
  ['a ||= b;', /newer than ES2020/], ['a ??= b;', /newer than ES2020/], ['a &&= b;', /newer than ES2020/], ['const n = 1_000;', /newer than ES2020/], ['class A { #x = 1; }', /newer than ES2020/], ['const r = /a/d;', /newer than ES2020/], ['await x;', /newer than ES2020/],
]) test(`found: ${code}`, () => assert.match(checkCode(code).join('\n'), want));

test('no false alarm', () => {
  for (const code of [`const g = c.getContext('2d');`, `throw new TypeError('hum: ms is not a number');`, `console.warn('no sound here');`, `'use strict';`, `const still = () => matchMedia('(prefers-reduced-motion: reduce)');`, `addEventListener('pointerdown', f);`,
    `export const read = key => localStorage.getItem(key);`, `export const openDb = (name, version) => indexedDB.open(name, version);`, `export const keep = (key, x) => localStorage.setItem(key, JSON.stringify(x));`, `x.open('GET', y);`,
    `// a comment: color: red, font: Inter, 'The sound is off'\n`, 'const w = `${n}px`;', `el.textContent = words;`, `phone.isPluginAvailable('Haptics');`, `const type = 'text/plain';`, `const id = '#stage';`, `const has = typeof navigator !== 'undefined';`, `const x = a?.b?.[0] ?? 1n;`, `const o = { screen: 1 }; o.location;`, `export const f = () => navigator.wakeLock;`])
    assert.deepEqual(checkCode(code), [], code);
  assert.deepEqual(checkCode(`import { hum } from './hum.js';`, 'hum.js'), []);
  assert.match(checkCode(`import { hum } from '@capacitor/haptics';`, 'hum.js').join(), /imports @capacitor/);
});

test('found: an argument with no type, and a type that is wrong only in a loose app', t => {
  const at = body => [join(make(t, { 'hum.js': body }), 'hum', 'hum.js')];
  assert.match(checkTypes(at('export const hum = ms => ms;')).join(), /strict.*[\s\S]*TS7006/);
  assert.match(checkTypes(at(swap(WEB, 'vibrate(ms)', "vibrate('x', 1)"))).join('\n'), /strict[\s\S]*loose/);
});

for (const [what, files, want] of [
  ['the native file does another thing', { 'hum-native.js': swap(NATIVE, 'return true', 'return false') }, /hum-native\.js/],
  ['the web file does another thing', { 'hum.js': swap(WEB, 'vibrate(ms)', 'vibrate(ms + 1)') }, /hum\.js/],
  ['a result with other names than the interface says', { 'hum.json': fn({ gives: { stop: 'ends it' } }), 'hum-native.js': null, 'hum.js': `export const hum = (ms, o) => ({ halt() {} });`, 'hum.test.mjs': TEST.replace(/assert\.\w+\([^;]*;/g, m => m.includes('hum(8)') ? 'hum(8);' : '') }, /gives other names/],
  ['a function that no test calls', { 'hum.test.mjs': `import { each } from '../each.mjs';\neach(import.meta.url, ({ test, load }) => { test('loads', async t => { await load(t); }); });` }, /each function of the interface was called/],
]) test(`found by the interface test: ${what}`, t => assert.match(runTests([join(make(t, files), 'hum', 'hum.test.mjs')]).join('\n'), want));

test('found: a part of the library that is newer than the syntax', t => {
  const at = body => [join(make(t, { 'hum.js': body }), 'hum', 'hum.js')], typed = '/** @param {string[]} list */\n';
  assert.match(checkTypes(at(`${typed}export const hum = list => list.at(-1);`)).join(), /strict.*[\s\S]*'at'/);
  assert.deepEqual(checkTypes(at(`${typed}export const hum = list => list[list.length - 1];`)), []);
});

test('the guide is short and names the rules', () => assert.ok(readFileSync(join(HERE, 'README.md'), 'utf8').split('\n').length <= 121));
test('the guide promises the syntax that the check holds', () => assert.match(readFileSync(join(HERE, 'README.md'), 'utf8'), new RegExp(`ES${SYNTAX} at the newest, so Chrome 80`)));
