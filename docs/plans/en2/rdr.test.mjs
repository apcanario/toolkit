// How rdr would use each of the six engines, small, with rdr's own numbers (apcanario/rdr at a0b1fd7). The whole app: docs/plans/esc-1/rdr.mjs of apcanario/esc.
// The sketch of esc (docs/plans/esc-1/rdr.test.mjs), here against engines/:
//     node --test docs/plans/en2/rdr.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { clock } from '../../../engines/clock/clock.js';
import { openSound } from '../../../engines/sound-start/sound-start.js';
import { stage } from '../../../engines/stage/stage.js';
import { buzz as vibrate } from '../../../engines/haptics/haptics.js';
import { hz } from '../../../engines/pitch/pitch.js';
import { awake } from '../../../engines/wake-lock/wake-lock.js';

const give = (t, parts) => { for (const [k, value] of Object.entries(parts)) { const had = Object.getOwnPropertyDescriptor(globalThis, k); Object.defineProperty(globalThis, k, { value, configurable: true, writable: true });
  t.after(() => { if (had) Object.defineProperty(globalThis, k, had); else delete globalThis[k]; }); } };
// the first two turns of a new rdr (seed 2, five rings, 8 s for a turn): [turn, note], from its own engine.js
const TURNS = [[0.125,71], [0.1875,60], [0.3125,67], [0.5625,71], [0.75,60], [0.875,53], [0.875,67], [0.875,77], [1.125,71], [1.1875,60], [1.3125,67], [1.5625,71], [1.75,60], [1.875,53], [1.875,67], [1.875,77]];

test('clock: windows become slices of turns; each note of rdr sounds one time, at its time', t => {
  t.mock.timers.enable({ apis: ['setInterval'] });
  const ac = { currentTime: 0 }, LOOP = 8, C = { T: 0, tS: 0 }, heard = [], slices = [];
  const events = (T0, T1) => TURNS.filter(([turn]) => turn >= T0 && turn < T1);
  const beat = clock({ get currentTime() { return ac.currentTime; } }, { ahead: 0.3, every: 0.025 }, (from, to) => { const T = C.T, dT = (to - from) / LOOP; slices.push(dT);
    for (const [turn, note] of events(T, T + dT)) heard.push([from + (turn - T) * LOOP, note]);
    C.T = T + dT; C.tS = to; });
  const begin = ac.currentTime + 0.05; C.tS = begin; beat.start(begin);     // S.hold() of rdr gives the moment the music starts
  for (let ms = 25; ms <= 16000; ms += 25) { ac.currentTime = ms / 1000; if (ms % 4000 > 100) t.mock.timers.tick(25); }  // four times the timers are 0.1 s late
  beat.stop();
  const want = TURNS.filter(([turn]) => turn < C.T); assert.equal(heard.length, want.length); assert.ok(want.length > 10);
  heard.forEach(([at, note], i) => { assert.ok(Math.abs(at - (begin + want[i][0] * LOOP)) < 1e-9); assert.equal(note, want[i][1]); });
  assert.ok(Math.max(...slices) * LOOP > 0.12); assert.ok(Math.abs(C.T - (C.tS - begin) / LOOP) < 1e-12);
});
test('sound start: ready, now and wake of rdr', async t => {
  const said = []; give(t, { AudioContext: class { currentTime = 3; constructor(o) { said.push(o.latencyHint); } async resume() { said.push('resume'); throw new Error('no touch yet'); } } });
  let sound = null; const ready = () => !!sound, now = () => (sound ? sound.ctx.currentTime : 0);
  assert.equal(ready(), false); assert.equal(now(), 0); sound = openSound('playback'); assert.equal(now(), 3); assert.equal(await sound.wake(), false); assert.deepEqual(said, ['playback', 'resume']);
});
test('stage: the radar at 383 px and 2.625 pixels, a strip of 28 px in the same frame, a loop that ends when nothing plays', t => {
  const asked = []; give(t, { devicePixelRatio: 2.625, requestAnimationFrame: fn => asked.push(fn) });
  const canvas = (clientWidth, clientHeight) => ({ width: 300, height: 150, clientWidth, clientHeight, getContext: () => ({}) }), cv = canvas(383, 383), sc = canvas(383, 28); let frames = 0, playing = true;
  const strip = stage(sc, { draw() {}, box: () => [sc.clientWidth, 28] }), show = stage(cv, { draw() { frames++; if (!playing) show.stop(); } });
  assert.deepEqual([show.size().w, cv.width, cv.height], [383, Math.round(383 * 2.625), Math.round(383 * 2.625)]); strip.size(); assert.deepEqual([sc.width, sc.height], [1005, 74]);
  show.start(); for (let i = 1; i <= 5; i++) { if (i === 5) playing = false; asked.shift()(i * 16); } assert.equal(frames, 5); assert.equal(asked.length, 0);
});
test('haptics: at least 30 ms between two, so four fingers cannot buzz', t => {
  const got = []; let now = 1000; give(t, { navigator: { vibrate: ms => got.push(ms) }, performance: { now: () => now } });
  const buzz = ms => vibrate(ms, 30); buzz(15); now += 12; buzz(15); now += 12; buzz(10); now += 6; buzz(18); assert.deepEqual(got, [15, 18]);
});
test('pitch: the notes of rdr, and a finger between two of them', () => { for (const p of [...new Set(TURNS.map(([, n]) => n)), 57.34, 66.66]) assert.equal(hz(p), 440 * Math.pow(2, (p - 69) / 12)); });
test('wake lock: play and stop, with no wait and no try', async t => {
  const log = []; give(t, { document: { visibilityState: 'visible', addEventListener() {} }, navigator: { wakeLock: { request: async kind => { log.push(kind); return { released: false, release: async () => { log.push('off'); } }; } } } });
  awake(true); await null; await null; await awake(false); assert.deepEqual(log, ['screen', 'off']);
});
