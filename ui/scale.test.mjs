// The arithmetic of a chart (ui/lib/scale.js): where an axis begins and ends, its words, and which of them have room.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apart, everyOf, nearest, placeOf, scaleOf, wordsOf } from './lib/scale.js';

const axis = (values, more) => { const { from, to, step } = scaleOf(values, more); return [from, to, step]; };
test('an axis begins at 0, and goes through it', () => {
  assert.deepEqual(axis([180, 512]), [0, 600, 200]); assert.deepEqual(axis([0, 3]), [0, 3, 1]); assert.deepEqual(axis([-20, 35]), [-20, 40, 20]); assert.deepEqual(axis([-9, -2]), [-10, 0, 5]); assert.deepEqual(axis([-103, -100]), [-150, 0, 50]);
});
test('it begins later only when 0 would make one flat line of all numbers; the app can say where', () => {
  assert.deepEqual(axis([.92, 1.08]), [.9, 1.1, .05]); assert.deepEqual(axis([200, 299]), [200, 300, 50]); assert.deepEqual(axis([200, 300]), [0, 300, 100], 'a third is no small part');
  assert.deepEqual(axis([.92, 1.08], { least: 0 }), [0, 1.5, .5]); assert.deepEqual(axis([200, 500], { least: 150 }), [100, 500, 100]); assert.deepEqual(axis([50, 500], { least: 150 }), [0, 600, 200], 'no number goes out of the plot');
});
test('one number, the same number, none, and whole numbers', () => {
  assert.deepEqual(axis([7]), [0, 8, 2]); assert.deepEqual(axis([0, 0]), [0, 1, 1]); assert.deepEqual(axis([]), [0, 1, 1]); assert.deepEqual(axis([1, 2]), [0, 2, 1], 'nobody has half an order'); assert.deepEqual(axis([.5, 2]), [0, 2, .5]);
  assert.deepEqual(axis([5, 5], { least: 5 }), [5, 6, 1]);
});
test('each number is in the axis, and a tick is a clean number', () => {
  for (let i = 1; i < 2000; i++) { const a = Math.sin(i) * 10 ** (i % 9 - 3), b = a + Math.abs(Math.cos(i * 7)) * 10 ** (i % 7 - 3), s = scaleOf([a, b], { many: 2 + i % 5 }); assert.ok(s.from <= Math.min(a, b) + 1e-9 * Math.abs(a) && s.to >= b - 1e-9 * Math.abs(b), `${a} ${b} ${JSON.stringify(s)}`); assert.ok(s.ticks.length >= 2 && s.ticks.length <= 9, `${s.ticks}`); }
  assert.deepEqual(scaleOf([0, .3], { many: 3 }).ticks, [0, .1, .2, .3]);
});
test('the words of a tick: as many digits as the step has, short only where nothing is lost', () => {
  const say = (values, lang = 'en', more) => { const s = scaleOf(values, more); return s.ticks.map(wordsOf(s, lang)); };
  assert.deepEqual(say([.92, 1.08]), ['0.90', '0.95', '1.00', '1.05', '1.10']); assert.deepEqual(say([0, 4000]), ['0', '1,000', '2,000', '3,000', '4,000']); assert.deepEqual(say([0, 4000], 'de'), ['0', '1.000', '2.000', '3.000', '4.000']);
  assert.deepEqual(say([0, 2e6]), ['0', '500K', '1M', '1.5M', '2M']); assert.equal(new Set(say([1e6, 1002000])).size, say([1e6, 1002000]).length, 'two ticks with one name say nothing');
});
test('a place on the line, from right to left too; the nearest one', () => { assert.equal(placeOf(0, 10, 100, 0)(2.5), 75); assert.equal(placeOf(4, 4, 0, 100)(4), 50); assert.equal(nearest([0, 10, 40], 24), 1); assert.equal(nearest([40, 10, 0], 39), 0); });
test('of words that have no room for all of them, each second or third stands', () => { assert.equal(everyOf([0, 50, 100], [20, 20, 20], 100), 1); assert.equal(everyOf([0, 30, 60, 90], [30, 30, 30, 30], 90), 2); assert.equal(everyOf([5], [40], 40), 1); assert.equal(everyOf([0, 1, 2], [40, 40, 40], 10), 3); });
test('names at one height move apart, keep their order, and stay in the plot', () => {
  assert.deepEqual(apart([50, 52], 20, 200), [50, 70]); assert.deepEqual(apart([199, 198], 20, 200), [190, 170]); assert.deepEqual(apart([0, 100], 20, 200), [10, 100]);
  const all = apart([100, 101, 99], 20, 200); assert.ok(all[2] < all[0] && all[0] < all[1]);
});
