import assert from 'node:assert/strict';
import { each } from '../each.mjs';

// the audio time goes with the timers; `skip` moves it alone, as when a timer is late
const run = (t, ctx = { currentTime: 0 }) => { t.mock.timers.enable({ apis: ['setInterval'] });
  return { ctx, pass(ms, by = 5) { for (let i = 0; i < ms; i += by) { ctx.currentTime = Math.round(ctx.currentTime * 1000 + by) / 1000; t.mock.timers.tick(by); } }, skip(s) { ctx.currentTime += s; } }; };

each(import.meta.url, ({ test, load }) => {
  test('window after window, with no hole and no overlap, the first one from `at`', async t => {
    const { clock } = await load(t), r = run(t), got = [], c = clock(r.ctx, { ahead: 0.3, every: 0.025 }, (a, b) => got.push([a, b]));
    c.start(0.05); assert.equal(got.length, 0);
    r.pass(1000);
    assert.equal(got.length, 40); assert.equal(got[0][0], 0.05); assert.ok(Math.abs(got[0][1] - 0.325) < 1e-9);
    got.forEach(([a, b], i) => { assert.ok(b > a); if (i) assert.equal(a, got[i - 1][1]); });
  });
  test('fill gives the window at once, and the timer goes on from its end', async t => {
    const { clock } = await load(t), r = run(t), got = [], c = clock(r.ctx, { ahead: 0.6, every: 0.06 }, (a, b) => got.push([a, b]));
    c.start(0.15); c.fill(); c.fill();
    assert.deepEqual(got, [[0.15, 0.6]]);
    r.pass(60);
    assert.equal(got[1][0], 0.6); assert.ok(Math.abs(got[1][1] - 0.66) < 1e-9);
  });
  test('with no `at` it begins now', async t => {
    const { clock } = await load(t), r = run(t, { currentTime: 7 }), got = [], c = clock(r.ctx, { ahead: 0.5, every: 0.1 }, (a, b) => got.push([a, b]));
    c.start(); c.fill(); assert.deepEqual(got, [[7, 7.5]]);
  });
  test('start while it runs moves the next window and keeps the one timer', async t => {
    const { clock } = await load(t), r = run(t), got = [], c = clock(r.ctx, { ahead: 0.6, every: 0.06 }, (a, b) => got.push([a, b]));
    c.start(0); r.pass(150); got.length = 0;
    c.start(0.3); c.fill(); assert.deepEqual(got, [[0.3, 0.75]]);
    r.pass(30); assert.equal(got.length, 2); assert.equal(got[1][0], 0.75);
    c.stop(); r.pass(600); assert.equal(got.length, 2);
  });
  test('start inside tick: the window that comes next is the new one', async t => {
    const { clock } = await load(t), r = run(t), got = []; let again = true;
    const c = clock(r.ctx, { ahead: 0.6, every: 0.06 }, (a, b) => { got.push(a); if (again) { again = false; c.start(0.2); c.fill(); } });
    c.start(0); c.fill(); r.pass(60);
    assert.deepEqual(got, [0, 0.2, 0.6]);
  });
  test('stop ends it, inside tick too; then neither the timer nor fill gives a window; start runs it again', async t => {
    const { clock } = await load(t), r = run(t); let n = 0;
    const c = clock(r.ctx, { ahead: 0.6, every: 0.06 }, () => { if (++n === 3) c.stop(); });
    c.start(0); r.pass(600); c.fill(); assert.equal(n, 3);
    c.stop(); c.start(); r.pass(60); assert.equal(n, 4);
  });
  test('late timers: one long window that begins in the past, and nothing between is lost', async t => {
    const { clock } = await load(t), r = run(t), got = [], c = clock(r.ctx, { ahead: 0.6, every: 0.06 }, (a, b) => got.push([a, b]));
    c.start(0); r.pass(60); r.skip(5); r.pass(60);
    assert.equal(got[1][0], got[0][1]); assert.ok(got[1][0] < r.ctx.currentTime); assert.ok(Math.abs(got[1][1] - r.ctx.currentTime - 0.6) < 1e-9);
  });
  test('while the audio time stands no window comes, and then they go on where they were', async t => {
    const { clock } = await load(t), r = run(t), got = [], c = clock(r.ctx, { ahead: 0.6, every: 0.06 }, (a, b) => got.push([a, b]));
    c.start(0); r.pass(60); t.mock.timers.tick(3000); assert.equal(got.length, 1);
    r.pass(60); assert.equal(got.length, 2); assert.equal(got[1][0], got[0][1]);
  });
  test('a tick that throws does not stop the clock', async t => {
    const { clock } = await load(t), r = run(t); let n = 0;
    const c = clock(r.ctx, { ahead: 0.6, every: 0.06 }, () => { if (!n++) throw new Error('one bad window'); });
    c.start(0); assert.throws(() => c.fill()); r.pass(120); assert.equal(n, 3);
  });
});
