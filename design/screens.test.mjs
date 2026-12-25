// settle() of screens.mjs with a browser that gives no answer to a change of the window size.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { settle } from './screens.mjs';

const soon = () => new Promise(done => { setImmediate(done); });
// a page whose window takes `good` sizes, and then gives no answer
const page = good => { const sizes = []; return { sizes, evaluate: async () => 1234, setViewportSize: size => { sizes.push(size); return sizes.length > good ? new Promise(() => {}) : Promise.resolve(); } }; };

test('no answer to a size of the window: settle ends after 10 s and names the size', async t => {
  for (const [good, size] of [[0, '390 by 844'], [1, '390 by 1234']]) {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    let end = 'still waits';
    settle(page(good)).then(() => { end = 'done'; }, e => { end = e.message; });
    for (let i = 0; i < 5; i++) await soon();
    t.mock.timers.tick(9_999); await soon(); assert.equal(end, 'still waits');
    t.mock.timers.tick(1); await soon();
    assert.equal(end, `the browser gave no answer to a window of ${size} px in 10 s`);
    t.mock.timers.reset();
  }
});

test('with an answer: the window is as tall as the page, and no timer is left', async () => {
  const p = page(2); await settle(p);
  assert.deepEqual(p.sizes, [{ width: 390, height: 844 }, { width: 390, height: 1234 }]);
  assert.deepEqual(process.getActiveResourcesInfo().filter(r => r === 'Timeout'), []);
});
