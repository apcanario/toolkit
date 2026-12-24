import assert from 'node:assert/strict';
import { each } from '../each.mjs';

const audio = (refuse = false) => { const log = []; return { log, Context: class { constructor(o) { log.push(o); }
  resume() { log.push('resume'); return refuse ? Promise.reject(new Error('a call')) : Promise.resolve(); }
  suspend() { log.push('suspend'); return refuse ? Promise.reject(new Error('closed')) : Promise.resolve(); } } }; };

each(import.meta.url, ({ test, load }) => {
  test('one context with the hint; wake and sleep say what the browser did', async t => {
    const a = audio(), { openSound } = await load(t, { AudioContext: a.Context }), sound = openSound('playback');
    assert.ok(sound.ctx instanceof a.Context);
    assert.equal(await sound.wake(), true); assert.equal(await sound.sleep(), true);
    assert.deepEqual(a.log, [{ latencyHint: 'playback' }, 'resume', 'suspend']);
  });
  test('wake asks in the same moment, inside the touch', async t => {
    const a = audio(), { openSound } = await load(t, { AudioContext: a.Context });
    openSound(0.1).wake();
    assert.equal(a.log.at(-1), 'resume');
  });
  test('the old name of Safari', async t => {
    const a = audio(), { openSound } = await load(t, { AudioContext: undefined, webkitAudioContext: a.Context });
    assert.ok(openSound('playback').ctx instanceof a.Context);
  });
  test('a refusal is false and no error', async t => {
    const a = audio(true), { openSound } = await load(t, { AudioContext: a.Context }), sound = openSound('playback');
    assert.equal(await sound.wake(), false); assert.equal(await sound.sleep(), false);
  });
  test('no audio, or a browser that gives no context: null', async t => {
    for (const AudioContext of [undefined, class { constructor() { throw new Error('too many'); } }]) {
      const { openSound } = await load(t, { AudioContext, webkitAudioContext: undefined });
      assert.equal(openSound('playback'), null);
    }
  });
});
