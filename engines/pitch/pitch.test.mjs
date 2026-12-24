import assert from 'node:assert/strict';
import { each } from '../each.mjs';

each(import.meta.url, ({ test, load }) => {
  test('the octaves of A are whole numbers', async t => {
    const { hz } = await load(t);
    assert.deepEqual([21, 33, 45, 57, 69, 81, 93, 105].map(hz), [27.5, 55, 110, 220, 440, 880, 1760, 3520]);
  });
  // written out from Math.pow(2, (p - 69) / 12) * 440 of rdr and of groovebox: the same number to the last bit, also for a part of a note
  test('the same number as Math.pow gives, for each tenth of a note', async t => {
    const { hz } = await load(t);
    for (let p = -20; p <= 140; p += 0.1) assert.equal(hz(p), 440 * Math.pow(2, (p - 69) / 12));
  });
});
