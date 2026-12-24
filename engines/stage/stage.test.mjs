import assert from 'node:assert/strict';
import { each } from '../each.mjs';

// a screen: frames come only from pass(), one each 1000 / rate ms
const screen = ({ width = 390, height = 844, ratio = 3, rate = 60 } = {}) => { let t = 0, ids = 0; const asked = new Map(), g = { g: true };
  const canvas = { width: 300, height: 150, clientWidth: width, clientHeight: height, getContext: kind => (kind === '2d' ? g : null) };
  return { g, canvas, asked, pass(n) { for (let i = 0; i < n; i++) { t += 1000 / rate; const all = [...asked.values()]; asked.clear(); for (const fn of all) fn(t); } },
    browser: { devicePixelRatio: ratio, requestAnimationFrame: fn => { asked.set(++ids, fn); return ids; } } }; };

each(import.meta.url, ({ test, load }) => {
  test('nothing is drawn before start or poke; poke draws one still frame', async t => {
    const s = screen(), { stage } = await load(t, s.browser), got = [], st = stage(s.canvas, { draw: (g, at, still) => got.push([g === s.g, still]) });
    s.pass(5); assert.deepEqual(got, []);
    st.poke(); st.poke(); s.pass(5); assert.deepEqual(got, [[true, true]]);
  });
  test('start draws each frame of the screen, one loop only; stop lets the one that is asked for come, as still', async t => {
    const s = screen(), { stage } = await load(t, s.browser), got = [], st = stage(s.canvas, { draw: (g, at, still) => got.push(still) });
    st.start(); st.start(); st.poke(); s.pass(10); assert.deepEqual(got, Array(10).fill(false)); assert.equal(s.asked.size, 1);
    st.stop(); s.pass(5); assert.deepEqual(got.slice(10), [true]);
  });
  test('stop inside draw: no other frame', async t => {
    const s = screen(), { stage } = await load(t, s.browser); let n = 0;
    const st = stage(s.canvas, { draw: () => { if (++n === 3) st.stop(); } });
    st.start(); s.pass(10); assert.equal(n, 3); assert.equal(s.asked.size, 0);
  });
  test('fps is the most: 30 on screens of 60, 90 and 120 Hz', async t => {
    for (const rate of [60, 90, 120]) { const s = screen({ rate }), { stage } = await load(t, s.browser), at = [], st = stage(s.canvas, { fps: 30, draw: (g, x) => at.push(x) });
      st.start(); s.pass(rate * 2); assert.equal(at.length, 60, `${rate} Hz`); assert.ok(at.every((x, i) => !i || x - at[i - 1] >= 31)); }
  });
  test('size: the box times the pixels of the screen times the scale, rounded; k is what the canvas really has', async t => {
    const s = screen({ width: 411, height: 733, ratio: 2.625 }), { stage } = await load(t, s.browser);
    assert.deepEqual(stage(s.canvas, { draw() {} }).size(), { w: 411, h: 733, k: 1079 / 411 }); assert.deepEqual([s.canvas.width, s.canvas.height], [1079, 1924]);
    assert.deepEqual(stage(s.canvas, { draw() {}, scale: 0.5, box: () => [390, 844] }).size(), { w: 390, h: 844, k: 512 / 390 }); assert.deepEqual([s.canvas.width, s.canvas.height], [512, 1108]);
  });
  test('size writes to the canvas only when it changes: a write clears it', async t => {
    const s = screen(), { stage } = await load(t, s.browser); let wrote = 0, w = 0, h = 0;
    Object.defineProperties(s.canvas, { width: { get: () => w, set: v => { wrote++; w = v; } }, height: { get: () => h, set: v => { wrote++; h = v; } } });
    const st = stage(s.canvas, { draw() {} }); st.size(); st.size(); assert.equal(wrote, 2);
    s.canvas.clientWidth = 844; s.canvas.clientHeight = 390; st.size(); assert.equal(wrote, 4); assert.deepEqual([w, h], [2532, 1170]);
  });
  test('a canvas that is not shown has one pixel and a box of 0', async t => {
    const s = screen({ width: 0, height: 0 }), { stage } = await load(t, s.browser), got = stage(s.canvas, { draw() {} }).size();
    assert.equal(got.w, 0); assert.equal(got.k, 1); assert.deepEqual([s.canvas.width, s.canvas.height], [1, 1]);
  });
  test('an error of one frame does not end the loop', async t => {
    const s = screen(), { stage } = await load(t, s.browser); let n = 0;
    stage(s.canvas, { draw() { if (!n++) throw new Error('one bad frame'); } }).start();
    assert.throws(() => s.pass(1)); s.pass(3); assert.equal(n, 4);
  });
  test('no canvas, or a browser that gives nothing to draw on: null', async t => {
    const { stage } = await load(t, screen().browser);
    assert.equal(stage(null, { draw() {} }), null); assert.equal(stage({ getContext: () => null }, { draw() {} }), null);
  });
});
