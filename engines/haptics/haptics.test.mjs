import assert from 'node:assert/strict';
import { each } from '../each.mjs';

const phone = (answer = true) => { const got = []; let now = 5000; return { got, wait: ms => { now += ms; }, navigator: { vibrate: p => { got.push(p); return answer; } }, performance: { now: () => now } }; };
const load1 = (load, t, { navigator, performance }) => load(t, { navigator, performance });

each(import.meta.url, ({ test, load }) => {
  test('a length and a pattern go to the phone as they are', async t => {
    const p = phone(), { buzz } = await load1(load, t, p);
    assert.equal(buzz(15), true); assert.equal(buzz([10, 40, 10]), true);
    assert.deepEqual(p.got, [15, [10, 40, 10]]);
  });
  test('with no gap each call counts, also two in the same moment', async t => {
    const p = phone(), { buzz } = await load1(load, t, p);
    for (let i = 0; i < 4; i++) buzz(5);
    assert.equal(p.got.length, 4);
  });
  test('a call inside the gap is left out, and does not move the gap', async t => {
    const p = phone(), { buzz } = await load1(load, t, p);
    const said = [0, 10, 19, 1].map(ms => { p.wait(ms); return buzz(18, 30); });
    assert.deepEqual(said, [true, false, false, true]); assert.equal(p.got.length, 2);
  });
  test('the first call is never left out', async t => {
    const p = phone(), { buzz } = await load(t, { navigator: p.navigator, performance: { now: () => 0 } });
    assert.equal(buzz(10, 30), true);
  });
  test('no vibration, a refusal, an error, no navigator: false, and no throw', async t => {
    for (const navigator of [{}, { vibrate: () => false }, { vibrate() { throw new Error('no'); } }, undefined]) {
      const { buzz } = await load(t, { navigator });
      assert.equal(buzz(10), false);
    }
  });
});
