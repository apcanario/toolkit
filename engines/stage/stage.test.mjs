import assert from 'node:assert/strict';
import { each } from '../each.mjs';

// a screen: frames come only from pass(), one each 1000 / rate ms
const screen = ({ width = 390, height = 844, ratio = 3, rate = 60 } = {}) => { let t = 0, ids = 0; const asked = new Map(), g = { g: true };
  const canvas = { width: 300, height: 150, clientWidth: width, clientHeight: height, getContext: kind => (kind === '2d' ? g : null) };
  return { g, canvas, asked, now: () => t, pass(n) { for (let i = 0; i < n; i++) { t += 1000 / rate; const all = [...asked.values()]; asked.clear(); for (const fn of all) fn(t); } },
    browser: { devicePixelRatio: ratio, requestAnimationFrame: fn => { asked.set(++ids, fn); return ids; }, cancelAnimationFrame: id => { asked.delete(id); }, performance: { now: () => t + 5 } } }; };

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

  test('poke says if it asked, and asked says if a frame is on its way', async t => {
    const s = screen(), { stage } = await load(t, s.browser), st = stage(s.canvas, { draw() {} });
    assert.deepEqual([st.asked, st.poke(), st.asked, st.poke(), s.asked.size], [false, true, true, false, 1]);
    s.pass(1); assert.equal(st.asked, false); assert.equal(st.poke(), true);
    s.pass(1); st.start(); assert.equal(st.poke(), false);
  });
  test('poke inside draw asks for the next one', async t => {
    const s = screen(), { stage } = await load(t, s.browser), said = [], st = stage(s.canvas, { draw: () => { said.push(st.asked, st.poke()); } });
    st.poke(); s.pass(3); assert.deepEqual(said, [false, true, false, true, false, true]);
  });
  test('drop takes the frame back, and ends the loop; poke and start work after it', async t => {
    const s = screen(), { stage } = await load(t, s.browser), got = [], st = stage(s.canvas, { draw: (g, at, still) => got.push(still) });
    st.drop(); st.poke(); st.drop(); assert.equal(st.asked, false); assert.equal(s.asked.size, 0); s.pass(3); assert.deepEqual(got, []);
    assert.equal(st.poke(), true); s.pass(3); assert.deepEqual(got, [true]);
    st.start(); s.pass(2); st.drop(); s.pass(3); assert.deepEqual(got, [true, false, false]); assert.equal(s.asked.size, 0);
    st.start(); s.pass(2); assert.equal(got.length, 5); assert.equal(s.asked.size, 1);
  });
  test('drop inside draw: no other frame', async t => {
    const s = screen(), { stage } = await load(t, s.browser); let n = 0;
    const st = stage(s.canvas, { draw: () => { if (++n === 3) st.drop(); } });
    st.start(); s.pass(10); assert.equal(n, 3); assert.equal(s.asked.size, 0);
  });
  test('draw draws at once; the frame that is on its way still comes, and the time does not go back', async t => {
    const s = screen({ rate: 1000 }), { stage } = await load(t, s.browser), got = [], st = stage(s.canvas, { draw: (g, at, still) => got.push([g === s.g, at, still]) });
    st.draw(); assert.deepEqual(got, [[true, 5, true]]); assert.equal(st.asked, false);
    st.poke(); s.pass(1); assert.deepEqual(got[1], [true, 5, true]);
    st.start(); st.draw(); assert.deepEqual(got[2], [true, 6, false]); assert.equal(s.asked.size, 1);
    s.pass(8); assert.deepEqual(got.slice(3).map(x => x[1]), [6, 6, 6, 6, 6, 7, 8, 9]);
  });
  test('draw does not count for fps: the frames of the loop come when they came before', async t => {
    const at = async extra => { const s = screen(), { stage } = await load(t, s.browser), got = []; let own = true; const st = stage(s.canvas, { fps: 30, draw: () => { if (own) got.push(s.now()); } });
      st.start(); for (let i = 0; i < 60; i++) { s.pass(1); if (extra) { own = false; st.draw(); own = true; } } return got; };
    assert.deepEqual(await at(true), await at(false));
  });
  test('an error of draw goes to the caller, and the loop goes on', async t => {
    const s = screen(), { stage } = await load(t, s.browser); let bad = false, n = 0;
    const st = stage(s.canvas, { draw() { n++; if (bad) { bad = false; throw new Error('one bad frame'); } } });
    st.start(); bad = true; assert.throws(() => st.draw(), /one bad frame/); s.pass(3); assert.equal(n, 4);
  });

  // ---- pixelStage ----
  // a page: a canvas of width by height CSS pixels on a screen; resize() is what the browser does after a layout
  const page = ({ width = 390, height = 844, ratio = 3, box = 'exact', insets = [0, 0, 0, 0], left = 0 } = {}) => {
    const watched = [], made = [], put = [], p = { width, height, ratio, insets };
    const context = (canvas, kind) => ({ canvas, kind, drawImage: (from, sx, sy, sw, sh, x, y, w, h) => put.push({ on: canvas, from, sx, sy, sw, sh, x, y, w, h }) });
    const element = tag => { const e = { tag, width: 300, height: 150, style: {}, getContext: (type, o) => (type === '2d' ? (e.g ??= Object.assign(context(e), o)) : null) }; made.push(e); return e; };
    const canvas = element('canvas'), hear = [], body = [];
    canvas.getBoundingClientRect = () => ({ left, top: 0, width: p.width, height: p.height });
    const entry = e => { const [w, h] = e === canvas ? [p.width, p.height] : [p.insets[3] + 2 * p.insets[1], p.insets[0] + 2 * p.insets[2]], k = box === 'css' ? 1 : p.ratio;
      return { target: e, contentRect: { width: w, height: h }, devicePixelContentBoxSize: box === 'none' ? undefined : [{ inlineSize: Math.round(w * k), blockSize: Math.round(h * k) }] }; };
    return Object.assign(p, { canvas, made, put, watched, body, resize: (...which) => { for (const fn of hear) fn((which.length ? which : watched).map(entry)); },
      set: (w, h) => { p.width = w; p.height = h; for (const fn of hear) fn([entry(canvas)]); },
      browser: { get devicePixelRatio() { return p.ratio; }, document: { createElement: element, body: { appendChild: e => body.push(e) } }, getComputedStyle: () => { const px = p.insets.map(v => `${v}px`); return { paddingTop: px[0], paddingRight: px[1], paddingBottom: px[2], paddingLeft: px[3] }; },
        ResizeObserver: class { constructor(fn) { hear.push(fn); } observe(e, how) { if (how && box === 'none') throw new TypeError('no such box'); watched.push(e); } } } });
  };
  /** Each pixel of the canvas is painted by one piece: no gap, and nothing two times. */
  const covered = ({ canvas, put }) => { let sum = 0; for (const { x, y, w, h } of put) { const X = Math.max(0, x), Y = Math.max(0, y); sum += (Math.min(canvas.width, x + w) - X) * (Math.min(canvas.height, y + h) - Y); } return sum; };

  test('a phone of 1080 pixels and a ratio of 2.625: 8 screen pixels for each of 135, none left over', async t => {
    for (const box of ['exact', 'none', 'css']) { const p = page({ width: 1080 / 2.625, height: 2400 / 2.625, ratio: 2.625, box }), { pixelStage } = await load(t, p.browser), got = [], st = pixelStage(p.canvas, { width: 135, rows: 240, draw: (g, size) => got.push([g === p.made[1].g, size]) });
      assert.equal(st.size().h, 0); st.render(); assert.equal(got.length, 0);
      p.resize(); assert.deepEqual([p.canvas.width, p.canvas.height], [1080, 2400], box); assert.equal(got.length, 1);
      assert.deepEqual(got[0], [true, { w: 135, h: 300, k: 8, x: 0, y: 0, safe: { top: 0, right: 0, bottom: 0, left: 0 } }]); assert.equal(got[0][1], st.size());
      assert.deepEqual(p.put.map(({ on, from, ...n }) => n), [{ sx: 0, sy: 0, sw: 135, sh: 300, x: 0, y: 0, w: 1080, h: 2400 }]); }
  });
  test('the step is the largest one that fits the width and the rows, and the picture covers the canvas', async t => {
    for (const ratio of [1, 2, 2.625, 3]) for (const [w, h] of [[360, 640], [412, 915], [915, 412], [800, 360], [1600, 900], [120, 200], [390, 100], [135, 240], [271, 481]]) {
      const p = page({ width: w, height: h, ratio }), { pixelStage } = await load(t, p.browser), st = pixelStage(p.canvas, { width: 135, rows: 240, draw() {} });
      p.resize(); const W = Math.round(w * ratio), H = Math.round(h * ratio), s = st.size(), fits = k => 135 * k <= W && 240 * k <= H;
      assert.ok(s.k === 1 || fits(s.k)); assert.ok(!fits(s.k + 1)); assert.equal(s.h, Math.max(1, Math.floor(H / s.k)));
      if (W >= 135) assert.equal(covered(p), W * H, `${W}x${H}`);
      assert.ok(p.put.every(d => !d.from.g.imageSmoothingEnabled && !d.on.g.imageSmoothingEnabled && d.on === p.canvas));
    }
  });
  test('each big pixel at an edge goes on in a straight line: a phone of 393 by 873 with a ratio of 3 has 49 pixels left at a side, 1 above and 2 under', async t => {
    for (const [width, height, ratio, how, x, y] of [[393, 873, 3, { width: 135, rows: 240 }, 49, 1], [873, 393, 3, { width: 135, rows: 240 }, 1039, 1], [100, 53, 1, { width: 32 }, 2, 1], [100, 300, 1, { width: 135 }, -18, 0]]) {
      const p = page({ width, height, ratio }), { pixelStage } = await load(t, p.browser), st = pixelStage(p.canvas, { ...how, draw() {} });
      p.resize(); const W = p.canvas.width, H = p.canvas.height, s = st.size(); assert.deepEqual([s.x, s.y], [x, y]);
      // the pixel of the small picture that a pixel of the canvas shows
      const from = (X, Y) => { const d = p.put.findLast(d => X >= d.x && X < d.x + d.w && Y >= d.y && Y < d.y + d.h); return [d.sx + Math.floor((X - d.x) * d.sw / d.w), d.sy + Math.floor((Y - d.y) * d.sh / d.h)]; };
      const near = (v, n) => Math.max(0, Math.min(n - 1, v)), want = (X, Y) => [near(Math.floor((X - s.x) / s.k), s.w), near(Math.floor((Y - s.y) / s.k), s.h)];
      for (let X = 0; X < W; X++) for (const Y of [0, s.y, H >> 1, s.y + s.h * s.k - 1, H - 1]) assert.deepEqual(from(X, Y), want(X, Y), `${W}x${H}: ${X}, ${Y}`);
      for (let Y = 0; Y < H; Y++) for (const X of [0, W - 1]) assert.deepEqual(from(X, Y), want(X, Y), `${W}x${H}: ${X}, ${Y}`);
    }
  });
  test('the rest at the sides goes on with the last column and row', async t => {
    const p = page({ width: 100, height: 53, ratio: 1 }), { pixelStage } = await load(t, p.browser); pixelStage(p.canvas, { width: 32, draw() {} });
    p.resize(); assert.deepEqual(p.put.map(({ sx, sy, sw, sh, x, y, w, h }) => [sx, sy, sw, sh, x, y, w, h]), [
      [0, 0, 1, 17, 0, 1, 2, 51], [31, 0, 1, 17, 98, 1, 2, 51], [0, 0, 32, 17, 2, 1, 96, 51],
      [0, 0, 1, 1, 0, 0, 2, 1], [31, 0, 1, 1, 98, 0, 2, 1], [0, 0, 32, 1, 2, 0, 96, 1],
      [0, 16, 1, 1, 0, 52, 2, 1], [31, 16, 1, 1, 98, 52, 2, 1], [0, 16, 32, 1, 2, 52, 96, 1]]);
  });
  test('a place of a finger in pixels of the picture', async t => {
    const p = page({ width: 412, height: 915, ratio: 2.625, left: 10 }), { pixelStage } = await load(t, p.browser), st = pixelStage(p.canvas, { width: 135, rows: 240, draw() {} });
    assert.deepEqual(st.at(10, 0), { x: 0, y: 0 });
    p.resize(); const { x, y, k } = st.size(), near = (a, b) => assert.ok(Math.abs(a - b) < 0.01, `${a} is not ${b}`), css = 412 / p.canvas.width;
    let at = st.at(10 + x * css, y * css); near(at.x, 0); near(at.y, 0);
    at = st.at(10 + (x + 100 * k) * css, (y + 7.5 * k) * css); near(at.x, 100); near(at.y, 7.5);
    assert.ok(st.at(0, 0).x < 0);
  });
  test('the safe edges, rounded up to whole pixels of the picture; a half turn of the phone, which changes no size', async t => {
    const p = page({ width: 1080 / 2.625, height: 2400 / 2.625, ratio: 2.625, insets: [38, 0, 16, 0] }), { pixelStage } = await load(t, p.browser); let n = 0;
    const st = pixelStage(p.canvas, { width: 135, draw: () => { n++; } });
    assert.equal(p.body.length, 1); p.resize(); assert.deepEqual(st.size().safe, { top: 13, right: 0, bottom: 6, left: 0 }); assert.equal(n, 1);
    p.insets = [16, 0, 38, 0]; p.resize(p.body[0]); assert.deepEqual(st.size().safe, { top: 6, right: 0, bottom: 13, left: 0 }); assert.equal(n, 2); assert.equal(st.size().k, 8);
  });
  test('an inset that is a whole number of steps gets no pixel more', async t => {
    const p = page({ width: 1080 / 2.625, height: 900, ratio: 2.625, insets: [32, 0, 0, 0] }), { pixelStage } = await load(t, p.browser), st = pixelStage(p.canvas, { width: 154, draw() {} });
    p.resize(); assert.equal(st.size().k, 7); assert.equal(st.size().safe.top, 12);
  });
  test('the app can give the edges: then nothing is put on the page', async t => {
    const p = page({ ratio: 1, width: 270, height: 600 }), { pixelStage } = await load(t, p.browser), st = pixelStage(p.canvas, { width: 135, edges: () => [24, 0, 3, NaN], draw() {} });
    p.resize(); assert.deepEqual(st.size().safe, { top: 12, right: 0, bottom: 2, left: 0 }); assert.deepEqual([p.body.length, p.watched.length], [0, 1]);
  });
  test('five sizes in one second, with a frame on its way: each is drawn at once in its size, and the frame comes one time', async t => {
    const p = page({ ratio: 2 }), s = screen(), { stage, pixelStage } = await load(t, { ...s.browser, ...Object.fromEntries(Object.entries(p.browser).filter(([k]) => k !== 'devicePixelRatio')), devicePixelRatio: 2 }), seen = [];
    const px = pixelStage(p.canvas, { width: 135, rows: 240, draw: (g, size) => seen.push(size.h) }), frames = stage(p.canvas, { draw: () => px.render() });
    p.resize(); frames.poke(); seen.length = 0;
    for (const [w, h] of [[844, 390], [390, 844], [390, 700], [390, 844], [844, 390]]) { p.set(w, h); assert.deepEqual([p.canvas.width, p.canvas.height], [w * 2, h * 2]); assert.equal(seen.at(-1), px.size().h); }
    assert.equal(seen.length, 5); assert.equal(frames.asked, true); s.pass(3); assert.equal(seen.length, 6); assert.equal(seen[5], seen[4]);
  });
  test('a canvas that is not shown keeps its last picture, and comes back', async t => {
    const p = page(), { pixelStage } = await load(t, p.browser); let n = 0; const st = pixelStage(p.canvas, { width: 135, draw: () => { n++; } });
    p.resize(); const was = st.size(); p.set(0, 0); assert.equal(st.size(), was); assert.equal(n, 1); p.set(390, 844); assert.equal(n, 2);
  });
  test('a drawing that throws in a new size: the size is right, and the next one is drawn', async t => {
    const p = page({ ratio: 1, width: 270, height: 600 }), { pixelStage } = await load(t, p.browser); let bad = true;
    const st = pixelStage(p.canvas, { width: 135, draw() { if (bad) { bad = false; throw new Error('one bad frame'); } } });
    assert.throws(() => p.resize(), /one bad frame/); assert.equal(st.size().k, 2); assert.equal(p.put.length, 0); st.render(); assert.equal(covered(p), 270 * 600);
  });
  test('edges that throw at a new size change nothing; a page with no body yet', async t => {
    const p = page({ ratio: 1, width: 270, height: 600 }); let bad = false; delete p.browser.document.body; p.browser.document.documentElement = { appendChild: e => p.body.push(e) };
    const { pixelStage } = await load(t, p.browser), st = pixelStage(p.canvas, { width: 135, edges() { if (bad) throw new Error('no edges'); return [0, 0, 0, 0]; }, draw() {} });
    p.resize(); const was = st.at(100, 100); bad = true; assert.throws(() => p.set(600, 270), /no edges/); assert.equal(p.canvas.width, 270); assert.equal(st.size().h, 300);
    p.width = 270; p.height = 600; assert.deepEqual(st.at(100, 100), was);
    pixelStage(p.canvas, { width: 135, draw() {} }); assert.equal(p.body.length, 1);
  });
  test('no canvas, nothing to draw on, or no ResizeObserver: null', async t => {
    const p = page(), { pixelStage } = await load(t, p.browser), how = { width: 135, draw() {} };
    assert.equal(pixelStage(null, how), null); assert.equal(pixelStage({ getContext: () => null }, how), null);
    globalThis.ResizeObserver = undefined; assert.equal(pixelStage(p.canvas, how), null); assert.equal(p.body.length, 0);
  });
});
