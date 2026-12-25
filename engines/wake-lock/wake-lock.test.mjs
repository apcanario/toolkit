import assert from 'node:assert/strict';
import { each } from '../each.mjs';

const soon = () => new Promise(done => { setImmediate(done); });
// a browser: `answers` holds the grants back until the test gives them; the lock of a `bare` one has no `released`, and `back` has what was given back
const browser = ({ late = false, bare = false } = {}) => { const log = [], answers = [], heard = [], back = new Set(); let n = 0;
  const make = () => { if (bare) { const l = { release: async () => { back.add(l); } }; return l; } const id = ++n, l = { released: false, release: async () => { if (!l.released) log.push(`off ${id}`); l.released = true; } }; return l; }, locks = [];
  return { log, answers, locks, back, document: { visibilityState: 'visible', addEventListener: (k, fn) => { if (k === 'visibilitychange') heard.push(fn); } }, heard,
    navigator: { wakeLock: { request: kind => { log.push(kind); const l = make(); locks.push(l); return late ? new Promise(done => { answers.push(() => done(l)); }) : Promise.resolve(l); } } } }; };
const PLUGIN = { name: 'AppScreen', method: 'keepOn' };

each(import.meta.url, ({ test, load, native }) => {
  const web = (t, b, Capacitor) => load(t, { navigator: b.navigator, document: b.document, Capacitor });
  test('on asks for the screen, off gives it back', async t => {
    const b = browser(), { awake } = await web(t, b);
    assert.equal(await awake(true), true); assert.equal(await awake(false), false); assert.equal(await awake(false), false);
    assert.deepEqual(b.log, ['screen', 'off 1']);
  });
  test('on two times is one lock', async t => {
    const b = browser(), { awake } = await web(t, b);
    await awake(true); assert.equal(await awake(true), true); assert.deepEqual(b.log, ['screen']);
  });
  test('the page was hidden, so the browser took the lock: it is asked for again when the page comes back, and only while it is wanted', async t => {
    const b = browser(), { awake } = await web(t, b); await awake(true); assert.equal(b.heard.length, 1);
    b.locks[0].released = true; b.document.visibilityState = 'hidden'; b.heard[0](); await soon(); assert.deepEqual(b.log, ['screen']);
    b.document.visibilityState = 'visible'; b.heard[0](); await soon(); assert.deepEqual(b.log, ['screen', 'screen']);
    await awake(false); b.heard[0](); await soon(); assert.deepEqual(b.log, ['screen', 'screen', 'off 2']);
  });
  test('off before the answer: the lock goes back when it comes', async t => {
    const b = browser({ late: true }), { awake } = await web(t, b), on = awake(true); await awake(false);
    b.answers[0](); assert.equal(await on, false); assert.deepEqual(b.log, ['screen', 'off 1']);
  });
  test('on, off, on before the answers: one lock is left, and off gives that one back', async t => {
    const b = browser({ late: true }), { awake } = await web(t, b), all = [awake(true), awake(false), awake(true)];
    b.answers.forEach(a => a()); await Promise.all(all); assert.equal(b.locks.filter(l => !l.released).length, 1);
    await awake(false); assert.ok(b.locks.every(l => l.released));
  });
  test('a browser whose lock has no `released`: at most one lock at a time is left, and off leaves none', async t => {
    for (const late of [false, true]) {
      const b = browser({ late, bare: true }), { awake } = await web(t, b), held = () => b.locks.filter(l => !b.back.has(l)).length;
      const all = [awake(true), awake(true)]; b.answers.splice(0).forEach(a => a()); assert.deepEqual(await Promise.all(all), [true, true]); assert.equal(held(), 1);
      const again = awake(true); b.answers.splice(0).forEach(a => a()); assert.equal(await again, true); assert.equal(held(), 1);
      b.heard[0](); b.answers.splice(0).forEach(a => a()); await soon(); assert.equal(held(), 1);
      await awake(false); assert.equal(held(), 0);
    }
  });
  test('no wake lock, a refusal, no document: false, and no throw', async t => {
    for (const navigator of [{}, { wakeLock: { request: async () => { throw new Error('hidden'); } } }, undefined]) {
      const { awake } = await load(t, { navigator, document: undefined, Capacitor: undefined });
      assert.equal(await awake(true), false); assert.equal(await awake(false), false);
    }
  });
  test('the phone app: the plugin of the app keeps the screen on; the web file does not read it', async t => {
    const b = browser(), said = [], { awake } = await web(t, b, { nativePromise: async (...a) => { said.push(a); } });
    assert.equal(await awake(true, PLUGIN), true); assert.equal(await awake(false, PLUGIN), false);
    assert.deepEqual(said, native ? [['AppScreen', 'keepOn', { on: true }], ['AppScreen', 'keepOn', { on: false }]] : []);
    assert.deepEqual(b.log, native ? [] : ['screen', 'off 1']);
  });
  test('a plugin that refuses on and takes off: nothing is held after off, in each order of the answers', async t => {
    for (const late of [false, true]) { const b = browser(), refuse = []; 
      const { awake } = await web(t, b, { nativePromise: (n, m, { on }) => (!on ? Promise.resolve() : new Promise((_, no) => { refuse.push(() => no(new Error('no'))); })) });
      const on = awake(true, PLUGIN); if (!late) { refuse.forEach(f => f()); await on; } await awake(false, PLUGIN); refuse.forEach(f => f()); await on; await soon();
      assert.ok(b.locks.every(l => l.released)); assert.equal(await on, !late); }
  });
  test('a phone app with no such plugin, or an app that names none: as in the browser', async t => {
    for (const [plugin, Capacitor] of [[PLUGIN, { nativePromise: async () => { throw new Error('no plugin'); } }], [undefined, { nativePromise: async () => {} }], [PLUGIN, {}]]) {
      const b = browser(), { awake } = await web(t, b, Capacitor);
      assert.equal(await awake(true, plugin), true); assert.deepEqual(b.log, ['screen']);
    }
  });
});
