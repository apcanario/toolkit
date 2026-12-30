// Breath ring: a ring that grows and shrinks with a breath, a word for the phase in its middle, and a line under it. The app gives the clock: a function
// that says where the breath is now. The part asks it in each frame while the breath runs, writes --at on the ring, the word and the line only when
// they are new, and sends partchange at each new phase. At rest no frame runs. The library has no clock, no pattern, no word and no vibration.
// The small form, data-form="halo": the part is the ring itself and has no words; the app says each phase, and a look moves it in a transition.
// How it is comes from esc (github.com/apcanario/esc at 070c8f4, engine/main.js: guide(), breathe(); style.css: #guide, #halo).
//   import { follow } from './instruments/breath-ring.js';   follow(part, () => running ? { at, key, word, text, run } : { text });
//   part.addEventListener('partchange', e => vibrate(15));   in the small form: phase(part, 'in'), phase(part, 'out'), phase(part, null)
import { define, give, named, send, set } from '../core.js';

const rings = new WeakMap(); // part -> { read, raf, key, run, at }
const write = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
// --at in steps of 0.0002: a look that draws the ring from half its size to its whole size gets a scale with four places, as esc wrote it
const stepped = at => (2 * +(0.5 + 0.5 * Math.min(1, Math.max(0, at))).toFixed(4) - 1).toFixed(4);

/** The level in the ring: aria-valuenow, 0 to 100, is what is true, and --level is what a look draws. A new picture only at a new percent. */
function fill(level, value = +(level.getAttribute('aria-valuenow') ?? 0)) {
  const now = Math.round(Math.min(100, Math.max(0, value || 0))), at = String(now / 100);
  set(level, 'aria-valuenow', now);
  if (level.style.getPropertyValue('--level') !== at) level.style.setProperty('--level', at);
}

function frame(part) {
  const m = rings.get(part);
  if (!m) return;
  m.raf = 0;
  try {
    const now = m.read() ?? {}, runs = typeof now.at === 'number', ring = named(part, 'ring'), word = named(part, 'word'), at = runs ? stepped(now.at) : '0';
    if (ring && at !== m.at) ring.style.setProperty('--at', m.at = at);
    if (typeof now.level === 'number') { const level = named(part, 'level'); if (level) fill(level, now.level * 100); }
    if (!runs) { m.key = null; write(word, ''); write(named(part, 'text'), now.text ?? ''); return; }
    // a new run of the app (it gives another `run`): its first phase is no change
    if (now.run !== m.run) { m.run = now.run; m.key = null; }
    if (now.key !== m.key) {
      if (m.key !== null) send(part, { phase: now.key, word: now.word });
      m.key = now.key;
      // written also when it is the same word again: a hold after a hold is said
      if (word) word.textContent = now.word ?? '';
    }
    write(named(part, 'text'), now.text ?? '');
  } catch { return; } // a clock or a frame that fails stops this ring alone, until the app calls follow() again
  m.raf = requestAnimationFrame(() => frame(part));
}
/** The clock of the ring, and a look at it now. read() gives { at: 0 to 1, key: a name of the phase, word, text, run } while the breath runs, and { text } at rest. With level: 0 to 1 in either, the level in the ring is that.
    The app calls it again each time its own state changes: a ring at rest asks then, one that runs goes on. */
export function follow(part, read) {
  const m = rings.get(part) ?? { raf: 0, key: null, run: undefined, at: undefined };
  m.read = read;
  rings.set(part, m);
  if (!m.raf) frame(part);
}
/** The small form: the phase that begins now, 'in', 'out' or 'hold'; null: at rest. */
export function phase(part, kind) { if (kind) set(part, 'data-phase', kind); else part.removeAttribute('data-phase'); }

define('breath-ring', {
  // the word is said when it changes, and waits for what is said now
  sync(part) { const word = named(part, 'word'); if (word) give(word, 'aria-live', 'polite'); const level = named(part, 'level'); if (level) { give(level, 'role', 'meter'); fill(level); } },
});
