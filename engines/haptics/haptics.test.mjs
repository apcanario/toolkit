import assert from 'node:assert/strict';
import { each } from '../each.mjs';

const phone = (answer = true) => { const got = []; let now = 5000; return { got, wait: ms => { now += ms; }, navigator: { vibrate: p => { got.push(p); return answer; } }, performance: { now: () => now } }; };
const load1 = (load, t, { navigator, performance }) => load(t, { navigator, performance });

each(import.meta.url, ({ test, load, native }) => {
  test('a length and a pattern go to the phone as they are', async t => {
    const p = phone(), { buzz } = await load1(load, t, p);
    assert.equal(buzz(15), true); p.wait(40); assert.equal(buzz([10, 40, 10]), true);
    assert.deepEqual(p.got, [15, [10, 40, 10]]);
  });
  test('with no gap each call counts, also two in the same moment; in the phone app one in 40 ms', async t => {
    const p = phone(), { buzz } = await load1(load, t, p);
    for (let i = 0; i < 4; i++) buzz(5);
    assert.equal(p.got.length, native ? 1 : 4);
  });
  for (const gap of native ? [50, 40] : [50, 40, 30]) test(`a call inside a gap of ${gap} ms is left out, and does not move the gap`, async t => {
    const p = phone(), { buzz } = await load1(load, t, p);
    const said = [0, 10, gap - 11, 1].map(ms => { p.wait(ms); return buzz(18, gap); });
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

  // ---- the plugin of a phone app: the web file does not look at it ----
  const app = (vibrate = async () => {}) => { const p = phone(), sent = [], Hum = { vibrate: o => { sent.push(o); return vibrate(); } }; return { ...p, sent, Hum, Capacitor: { Plugins: { Hum } } }; };
  const open = (load, t, { navigator, performance, Capacitor }) => load(t, { navigator, performance, Capacitor });
  test('the plugin of the app vibrates, by its name or itself, and the browser does not', async t => {
    const p = app(), { buzz } = await open(load, t, p);
    for (const plugin of ['Hum', p.Hum]) { assert.equal(buzz(8, 0, plugin), true); p.wait(40); }
    assert.equal(buzz([10, 40, 10], 0, 'Hum'), true);
    assert.deepEqual([p.sent, p.got], native ? [[{ ms: 8 }, { ms: 8 }, { ms: [10, 40, 10] }], []] : [[], [8, 8, [10, 40, 10]]]);
  });
  test('no bridge, no such plugin, or one that cannot vibrate: the browser does it', async t => {
    for (const Capacitor of [undefined, {}, { Plugins: {} }, { Plugins: { Hum: {} } }, { isPluginAvailable: () => false, Plugins: { Hum: { vibrate: () => Promise.reject(new Error('not on the web')) } } }]) {
      const p = phone(), { buzz } = await load(t, { navigator: p.navigator, performance: p.performance, Capacitor });
      assert.equal(buzz(8, 0, 'Hum'), true); p.wait(40); assert.equal(buzz(9, 0, null), true); assert.deepEqual(p.got, [8, 9]);
    }
  });
  test('nothing that vibrates at all: silent', async t => {
    const { buzz } = await load(t, { navigator: {}, Capacitor: { Plugins: {} } });
    assert.equal(buzz(8, 0, 'Hum'), false);
  });
  test('a plugin that refuses later is silent, one that throws is false; the browser does not do it a second time', async t => {
    const lost = []; const hear = e => lost.push(e); process.on('unhandledRejection', hear); t.after(() => process.off('unhandledRejection', hear));
    for (const [vibrate, said] of [[() => Promise.reject(new Error('no')), true], [() => { throw new Error('no'); }, false], [() => undefined, true]]) {
      const p = app(vibrate), { buzz } = await open(load, t, p);
      assert.equal(buzz(8, 0, 'Hum'), native ? said : true); if (native) assert.deepEqual(p.got, []);
    }
    await new Promise(done => setImmediate(done)); assert.deepEqual(lost, []);
  });
  test('many calls: never two inside 40 ms in the phone app, also when the plugin comes and goes', async t => {
    const at = []; let now = 0; const mark = () => { at.push(now); return true; };
    const { buzz } = await load(t, { navigator: { vibrate: mark }, performance: { now: () => now }, Capacitor: { Plugins: { Hum: { vibrate: mark } } } });
    for (let i = 0; i < 400; i++) { now += 7 + (i % 5) * 6; buzz(8, i % 3 ? 0 : 40, i % 7 ? 'Hum' : null); }
    const gaps = at.slice(1).map((x, i) => x - at[i]); assert.ok(at.length > 50); if (native) assert.ok(Math.min(...gaps) >= 40, `${Math.min(...gaps)}`);
  });
});
