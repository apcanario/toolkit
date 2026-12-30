// The model of a kit and the zip, with no browser: node --test ui/make/make.test.mjs
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { colours, luminance, pairs, parse, ratio } from './colour.js';
import { MIXES, FACES, FIELDS, LOOKS, STARTER, carries, fromSeed, newSeed, read, said, start, tokens, whole, write } from './kit.js';
import { effective, unmark } from './effects.js';
import { sha256, zip } from './pack.js';

let n = 0;
const random = () => { n = (n * 16807 + 11) % 2147483647; return n / 2147483647; };
const seeds = Array.from({ length: 200 }, () => newSeed(random));
const starters = seeds.map(s => ({ ...start('starter'), ...fromSeed(s), look: 'starter' })).map(whole);
const weak = kit => Object.entries(colours({ ...kit, main: kit.main || '1d57c4' })).flatMap(([mode, four]) => pairs(four).filter(([, a, b, least]) => ratio(a, b) < least).map(p => `${write(kit)} ${mode}: ${p[0]} ${ratio(p[1], p[2]).toFixed(2)}`));

test('the same seed gives the same kit, and another one another', () => {
  for (const seed of seeds) assert.deepEqual(fromSeed(seed), fromSeed(seed));
  assert.ok(new Set(seeds.map(s => write(fromSeed(s)))).size > 195);
  // written down: a seed that a person has on paper must give this kit in a later version too
  assert.equal(write(fromSeed('k7f3q')), KEPT);
});
const KEPT = 'look=starter&main=cdb736&turn=main&corner=16&face=saira&size=105&depth=floating&light=0&blend=two&second=009a93&angle=0';

test('200 random kits of the starter: words have 4.5:1, controls 3:1', () => { for (const kit of starters) assert.deepEqual(weak(kit), []); });

test('the hardest wishes are held too, and the page says what it changed', () => {
  for (const main of ['000000', 'ffffff', 'ffff00', '00ff00', '0000ff', 'ff0000', '777777']) for (const ground of [-10, 0, 10]) for (const contrast of [0, 10]) for (const blend of ['none', 'two']) assert.deepEqual(weak(whole({ main, ground, contrast, blend })), []);
  const says = some => said(whole(some), tokens(whole(some))).join(' ');
  assert.match(says({ main: 'ffff00' }), /^By day your colour is #/);
  assert.match(says({ main: '000000' }), /^By night your colour is #/);
  assert.match(says({ face: 'eightbit' }), /16 px/);
  assert.equal(says({}), '');
});

// a look with two colours of its own, a tint and a gradient, as build.py gives it
const LOOK = { name: 'minimal', roles: { ground: 'paper', text: 'ink', accent: 'hand', line: 'ink' }, plates: { least: { light: 6, dark: 6 } }, tokens: { light: { paper: '#f4efe4', ink: '#141414', hand: '#c02020', other: '#1f7a5a', thin: 'rgba(20, 20, 20, .5)', pad: '12px', wait: '0.2s' }, dark: { paper: '#101010', ink: '#eeeeee', hand: '#ff7a6a' } } };
test('a real look: another main colour turns the hue and holds the luminance, so each ratio stays', () => {
  for (const main of ['1f6feb', 'ffd400', '0a9a6e', '7a3cff', '888888']) for (const turn of ['all', 'main']) {
    const { light, dark } = tokens(whole({ look: 'minimal', main, turn }), LOOK);
    for (const [name, old] of Object.entries(LOOK.tokens.light)) if (/^#/.test(old)) assert.ok(Math.abs(luminance(light[name]) - luminance(old)) < .012, `${main} ${name}: ${old} ${light[name]}`);
    assert.ok(Math.abs(luminance(dark.hand) - luminance('#ff7a6a')) < .012);
    assert.equal(light.other === '#1f7a5a', turn === 'main');
    assert.equal(parse(light.thin)[3], .5);
    assert.equal(light.pad, '12px');
  }
  assert.deepEqual(tokens(start('minimal'), LOOK).light, LOOK.tokens.light);
});
test('a real look: a colour inside a line, a shadow or a gradient turns too', () => {
  const look = { ...LOOK, tokens: { light: { ...LOOK.tokens.light, ring: '2px solid #c02020', glow: '0 0 4px rgba(192, 32, 32, .5), 0 1px #141414' }, dark: LOOK.tokens.dark } }, { light } = tokens(whole({ look: 'minimal', main: '1f6feb' }), look);
  assert.equal(light.ring, `2px solid ${light.hand}`);
  assert.match(light.glow, /^0 0 4px rgb\(\d+ \d+ \d+ \/ 0\.5\), 0 1px #141414$/);
});
test('a real look: a tint of the ground and more contrast never make a ratio less than the least one allows', () => {
  for (const ground of [-10, 10]) for (const contrast of [0, 5, 10]) for (const blend of ['none', 'two']) for (const mode of ['light', 'dark']) {
    const made = tokens(whole({ look: 'minimal', ground, contrast, blend }), LOOK), of = set => ({ ...set.light, ...mode === 'dark' ? set.dark : {} }), now = of(made), was = of(LOOK.tokens);
    for (const [a, b] of [['paper', 'ink'], ['paper', 'hand'], ['paper', 'other'], ['ink', 'hand']]) { const old = ratio(was[a], was[b]); assert.ok(ratio(now[a], now[b]) > Math.min(old, old ** (Math.log(4.5) / Math.log(6))) - .15, `${ground} ${contrast} ${blend} ${mode}: ${a} on ${b} ${old} ${ratio(now[a], now[b])}`); }
  }
});

test('a surprise has three effects at most, and the marks of a look go away when it has none', () => {
  for (const mix of MIXES) assert.ok(Object.keys(mix).filter(k => ['depth', 'shadow', 'tilt', 'thick', 'lean', 'surface', 'blend', 'edge'].includes(k)).length <= 3);
  for (const seed of seeds) assert.ok(['depth', 'shadow', 'tilt', 'thick', 'lean', 'surface', 'blend', 'edge'].filter(k => fromSeed(seed)[k] !== start('minimal')[k]).length <= 3);
  assert.equal(unmark('a { background: «bi»red; box-shadow:«bs:none»; }', false), 'a { background: red; box-shadow: none; }');
  assert.equal(unmark('a { background: «bi»red; box-shadow:«ts:none»; }', true), 'a { background: var(--fx-bi), red; box-shadow:var(--fx-ts); }');
  for (const look of Object.keys(LOOKS)) assert.equal(effective(start(look)), false);
});

test('the address holds the whole kit, and a wrong one gives no wrong value', () => {
  for (const seed of seeds) assert.deepEqual(read(`https://example.com/make.html#${write(fromSeed(seed))}`), fromSeed(seed));
  assert.deepEqual(read('#k7f3q'), fromSeed('k7f3q'));
  for (const text of ['', 'hello there', '#p-colour', 'abc']) assert.equal(read(text), null);
  assert.deepEqual(read('corner=999&face=}</style>&main=red&size=&line=x&second=url(x)&depth=__proto__&look=constructor'), whole({ corner: 24 }));
  assert.equal(whole({ look: 'rlx', corner: 9 }).corner, 0); // a drawing of dots has no corner to turn
  assert.equal(whole({ look: 'ram', face: 'eightbit' }).face, 'own');
  assert.deepEqual(whole(), STARTER);
  assert.ok(FIELDS.face.every(f => f in FACES));
  for (const look of FIELDS.look) assert.ok(carries(look, 'depth') === (look !== 'own') && carries(look, 'main') === (look !== 'rstr'));
  // what is not good on a drawing does not come by an address either
  assert.equal(write(read('look=rstr&main=ff0000')), 'look=rstr');
  assert.equal(write(read('look=scifi&shadow=hard&thick=5&depth=raised')), 'look=scifi&depth=raised');
});

test('the hash is SHA-256, and the zip has the same bytes each time', () => {
  for (const size of [0, 1, 55, 56, 63, 64, 65, 1000, 70000]) { const body = new Uint8Array(size).map((_, i) => i * 7); assert.equal(sha256(body), createHash('sha256').update(body).digest('hex')); }
  const all = () => new Map([['a.txt', new TextEncoder().encode('one')], ['b/c.txt', new Uint8Array(300)]]);
  assert.deepEqual(zip(all(), 'my-kit'), zip(all(), 'my-kit'));
});

test('a theme from values alone is one file: the same address gives the same bytes, and another theme changes that file and what tells of it', async () => {
  const { files } = await import('./pack.js');
  const lib = { 'core.js': '', 'a.js': '' }, inter = { licence: ['OFL.txt', ''], files: [['400', 'inter.woff2', '']] }, other_ = { licence: ['OFL-2.txt', ''], files: [['400', 'saira.woff2', '']] };
  const data = () => ({ repo: 'x/y', path: 'ui/lib', commit: '0', forced: '', lib: { ...lib }, faces: { inter, saira: other_ }, parts: {}, looks: { own: { name: 'own', faces: '', line: '', forms: { a: { html: '<p id="x" data-part="a"></p>\n', of: 'a', draw: ['a'] } }, parts: { a: { made: ['a'], files: ['a.js', 'core.js'], what: '' } }, lib: {}, scripts: {}, given: {}, base: {}, names: ':root {}', draw: { a: '¤' }, apart: '', sizes: { 'a-size': 'calc(16px - 2px * var(--a-dense))' }, times: { 'a-fast': '140ms' }, groups: [['A', ['a']]] } } });
  const kit = text => new Map([...files(data(), read(text), ['a'])].map(([n, b]) => [n, Buffer.from(b).toString()])), one = kit('look=own&main=ff3b1f'), other = kit('look=own&main=0a7a4b&corner=8&size=125&motion=still&line=2');
  assert.deepEqual(one, kit('main=ff3b1f&look=own'));
  assert.deepEqual([...one.keys()].filter(n => one.get(n) !== other.get(n)), ['README.md', 'DESIGN.md', 'look/theme.css']);
  const face = kit('look=own&face=saira');       // and a typeface brings its files
  assert.deepEqual([...new Set([...one.keys(), ...face.keys()])].filter(n => one.get(n) !== face.get(n)).filter(n => !n.startsWith('look/fonts/')), ['README.md', 'DESIGN.md', 'look/theme.css']);
  assert.match(other.get('look/theme.css'), /--a-size: calc\(20px - 2.5px \* var\(--a-dense\)\);/);
});
test('no seed of a paper becomes "own"', () => { let n = 5; for (let i = 0; i < 300; i++) assert.notEqual(fromSeed(newSeed(() => (n = n * 16807 % 2147483647) / 2147483647)).look, 'own'); });
