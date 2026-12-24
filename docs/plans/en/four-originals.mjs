// The engine `random` gives the numbers of the four apps that had their own copy. It runs their files, read from GitHub at one commit each.
//     node docs/plans/en/four-originals.mjs [--known]     --known: prints the table of engines/random/random.test.mjs, from the app esc
import assert from 'node:assert/strict';
import { stripTypeScriptTypes } from 'node:module';
import { pick, rng, shuffle } from '../../../engines/random/random.js';

const FILES = {
  esc: 'esc/67dcc9d243c69e35498ce3bd4781809047e07d65/engine/gen.js',
  groovebox: 'groovebox/762b969ada3b9705ae4d0f9d84266d56e28f35d5/src/music/random.ts',
  rstr: 'rstr/652497fc23a98bef79840ddc5f158407baed62aa/src/engine/rng.ts',
  '4rk4d3': '4rk4d3/e99ef01986683a50547abd151bb69516e1ecedf2/games/pool/pool.js',
};
const text = {};
for (const [app, path] of Object.entries(FILES)) {
  const got = await fetch(`https://raw.githubusercontent.com/apcanario/${path}`);
  assert.equal(got.status, 200, path);
  text[app] = await got.text();
}
const module = code => import(`data:text/javascript,${encodeURIComponent(code)}`);
const cut = (s, from, to) => { const a = s.indexOf(from), b = s.indexOf(to, a); assert.ok(a >= 0 && b > a, `not there any more: ${from}`); return s.slice(a, b + to.length); };

const esc = await module(cut(text.esc, 'export function rng(seed)', '\n}\n'));                    // the file imports others: only its function
const groovebox = await module(stripTypeScriptTypes(text.groovebox));
const rstr = await module(stripTypeScriptTypes(text.rstr));
const pool = await module(`export const start = s => {\n${cut(text['4rk4d3'], 'const rnd = () => {', '\n  };')}\nreturn rnd; };`);      // a function inside a function: its text, with the seed given
const starts = { esc: esc.rng, groovebox: s => groovebox.createRng(s).next, rstr: rstr.rng, '4rk4d3': s => pool.start(s >>> 0) };

if (process.argv.includes('--known')) {
  for (const seed of [0, 1, 42, 4294967295]) { const r = starts.esc(seed); console.log(`  [${seed}, [${Array.from({ length: 5 }, () => r() * 2 ** 32).join(', ')}]],`); }
  process.exit();
}
const SEEDS = [0, 1, 7, 42, 2026, 0x7fffffff, 0x80000000, 4294967295, -1, -123456, 2 ** 32 + 5, 1766563200000], DRAWS = 100000;
for (const [app, start] of Object.entries(starts)) {
  let equal = 0;
  for (const seed of SEEDS) {
    const old = start(seed), now = rng(seed);
    for (let i = 0; i < DRAWS; i++, equal++) assert.equal(now.next(), old(), `${app}, seed ${seed}, number ${i}`);
  }
  console.log(`${app}: ${SEEDS.length} seeds, ${equal} numbers, all equal`);
}
let lists = 0;
for (const seed of SEEDS) for (let n = 1; n <= 40; n++, lists++) {
  const list = Array.from({ length: n }, (_, i) => i), a = rstr.rng(seed), b = rng(seed), c = groovebox.createRng(seed), d = rng(seed);
  assert.deepEqual(shuffle(b, [...list]), rstr.shuffle(a, [...list]));
  assert.equal(pick(b, list), rstr.pick(a, list));
  for (let i = 0; i < 5; i++) assert.equal(pick(d, list), c.pick(list));
  const c2 = c.clone(), d2 = d.clone();
  assert.equal(d2.next(), c2.next());
  assert.equal(d.next(), c.next());
}
console.log(`pick and shuffle of rstr, pick and clone of groovebox: ${lists} lists, all equal`);
