// The model of a kit and the zip, with no browser: node --test ui/make/make.test.mjs
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { FACES, FIELDS, STARTER, STARTS, colours, fromSeed, newSeed, pairs, ratio, read, said, start, tokens, whole, write } from './kit.js';
import { sha256, zip } from './pack.js';

let n = 0;
const random = () => { n = (n * 16807 + 11) % 2147483647; return n / 2147483647; };
const seeds = Array.from({ length: 200 }, () => newSeed(random));
const weak = kit => Object.entries(colours(kit)).flatMap(([mode, four]) => pairs(four).filter(([, a, b, least]) => ratio(a, b) < least).map(p => `${write(kit)} ${mode}: ${p[0]} ${ratio(p[1], p[2]).toFixed(2)}`));

test('the same seed gives the same kit, and another one another', () => {
  for (const seed of seeds) assert.deepEqual(fromSeed(seed), fromSeed(seed));
  assert.ok(new Set(seeds.map(s => write(fromSeed(s)))).size > 195);
  // written down: a seed that a person has on paper must give this kit in a later version too
  assert.equal(write(fromSeed('k7f3q')), KEPT);
});
const KEPT = 'main=802e52&lead=words&ground=10&contrast=9&press=raised&corner=12&knob=round&line=1&space=5&face=system&size=17&title=quiet&motion=quick';

test('200 random kits: words have 4.5:1, controls 3:1, and no size is under the least', () => {
  for (const seed of seeds) {
    const kit = fromSeed(seed), { light } = tokens(kit);
    assert.deepEqual(weak(kit), []);
    assert.ok(parseInt(light.small) >= 12 && parseInt(light.normal) >= 14, seed);
  }
});

test('the hardest wishes are held too, and the page says what it changed', () => {
  for (const main of ['000000', 'ffffff', 'ffff00', '00ff00', '0000ff', 'ff0000', '777777']) for (const ground of [-10, 0, 10]) for (const contrast of [0, 10]) assert.deepEqual(weak(whole({ main, ground, contrast })), []);
  for (const name of Object.keys(STARTS)) assert.deepEqual(weak(start(name)), []);
  assert.match(said(whole({ main: 'ffff00' })).map(s => s.say).join(' '), /^By day your colour is darker/);
  assert.match(said(whole({ main: '000000' })).map(s => s.say).join(' '), /^By night your colour is lighter/);
  assert.match(said(whole({ face: 'eightbit', size: 14 })).at(-1).say, /16 px/);
  assert.equal(tokens(whole({ face: 'eightbit', size: 14 })).light.normal, '16px');
  assert.ok(ratio('#000000', '#ffffff') > 20.99);
});

test('the address holds the whole kit, and a wrong one gives no wrong value', () => {
  for (const seed of seeds) assert.deepEqual(read(`https://example.com/make.html#${write(fromSeed(seed))}`), fromSeed(seed));
  assert.deepEqual(read('#k7f3q'), fromSeed('k7f3q'));
  for (const text of ['', 'hello there', '#p-colour', 'abc']) assert.equal(read(text), null);
  assert.deepEqual(read('corner=999&face=}</style>&main=red&size=&line=x'), whole({ corner: 22 }));
  assert.deepEqual(whole(), STARTER);
  assert.ok(FIELDS.face.every(f => f in FACES));
});

test('the hash is SHA-256, and the zip has the same bytes each time', () => {
  for (const size of [0, 1, 55, 56, 63, 64, 65, 1000, 70000]) { const body = new Uint8Array(size).map((_, i) => i * 7); assert.equal(sha256(body), createHash('sha256').update(body).digest('hex')); }
  const all = () => new Map([['a.txt', new TextEncoder().encode('one')], ['b/c.txt', new Uint8Array(300)]]);
  assert.deepEqual(zip(all(), 'my-kit'), zip(all(), 'my-kit'));
});
