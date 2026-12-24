import assert from 'node:assert/strict';
import { each } from '../each.mjs';

// The first numbers of the four apps, times 2 ** 32. Made by running the four files themselves (docs/plans/en/four-originals.mjs --known), not by this engine.
const KNOWN = [
  [0, [1144304738, 1416247, 958946056, 627933444, 2007157716]],
  [1, [2693262067, 11749833, 2265367787, 4213581821, 4159151403]],
  [42, [2581720956, 1925393290, 3661312704, 2876485805, 750819978]],
  [4294967295, [3850105811, 813802916, 3073704848, 4054706436, 3630262831]],
];

each(import.meta.url, ({ test, load }) => {
  test('the numbers of the four apps', async t => {
    const { rng } = await load(t);
    for (const [seed, want] of KNOWN) { const r = rng(seed); assert.deepEqual(want.map(() => r.next() * 2 ** 32), want, `seed ${seed}`); }
  });
  test('only the last 32 bits of the seed count', async t => {
    const { rng } = await load(t);
    assert.equal(rng(-1).next(), rng(2 ** 32 - 1).next());
    assert.equal(rng(2 ** 32 + 7).next(), rng(7).next());
  });
  test('each number is from 0 up to but not 1, and they fill the space between', async t => {
    const { rng } = await load(t), r = rng(5), tenth = Array(10).fill(0);
    for (let i = 0; i < 10000; i++) { const x = r.next(); assert.ok(x >= 0 && x < 1); tenth[Math.floor(x * 10)]++; }
    assert.ok(Math.min(...tenth) > 850 && Math.max(...tenth) < 1150, String(tenth));
  });
  test('a clone goes on with the same numbers, and the two do not touch each other', async t => {
    const { rng } = await load(t), r = rng(42), five = x => Array.from({ length: 5 }, () => x.next());
    five(r);
    const c = r.clone(), ahead = five(c);
    five(c);
    assert.deepEqual(five(r), ahead);
  });
  test('next works when it is taken out of its row', async t => {
    const { rng } = await load(t), { next } = rng(1);
    assert.equal(next(), rng(1).next());
  });
  test('pick takes one number and reaches each item', async t => {
    const { rng, pick } = await load(t), r = rng(3), twin = r.clone(), items = ['a', 'b', 'c'];
    assert.equal(pick(r, items), items[Math.floor(twin.next() * 3)]);
    assert.equal(r.next(), twin.next());
    assert.deepEqual([...new Set(Array.from({ length: 60 }, () => pick(r, items)))].sort(), items);
    assert.equal(pick(r, []), undefined);
  });
  test('shuffle changes the list itself, keeps each item, and takes one number less than there are items', async t => {
    const { rng, shuffle } = await load(t), r = rng(9), twin = r.clone(), items = [1, 2, 3, 4, 5, 6, 7, 8];
    assert.equal(shuffle(r, items), items);
    assert.notDeepEqual(items, [1, 2, 3, 4, 5, 6, 7, 8]);
    assert.deepEqual([...items].sort(), [1, 2, 3, 4, 5, 6, 7, 8]);
    for (let i = 0; i < 7; i++) twin.next();
    assert.equal(r.next(), twin.next());
    assert.deepEqual(shuffle(r, []), []);
  });
});
