// Meter: a level that one sees. The app says a number, as often as it likes; the part draws it in the next frame, holds the peak, and stops its frames at rest.
// A look draws on --level and --peak, 0 to 1, with a clip or a move and no size: a frame costs no layout. A screen reader finds the level when it looks, and is never told of a change.
// It comes from the meters of github.com/apcanario/groovebox at 617f681: src/ui/components.tsx:360 and :578, src/ui/motion.ts (one loop, only what changed is written).
//   import { level } from './instruments/meter.js';   level(part, 0.7);   level(part, 0.7, '-6 dB')
import { define, give, isControlled, set } from '../core.js';
import { still } from './frames.js';

const PART = 'meter', HOLD = 1000, FALL = 0.9; // ms that a peak stays; how much of the whole it falls in a second
const SAID = 1000, STILL = 200;                // ms between two notes for a screen reader; ms between two pictures with less motion
const seen = new Map();
const NONE = { value: 0 };                     // a level has its words with it
const louder = (a, b) => b.value >= a.value ? b : a;
const clamp = v => Math.min(1, Math.max(0, +v || 0));
let raf = 0;

function draw(part, m) {
  for (const [name, value] of [['level', m.now.value], ['peak', m.peak]]) {
    const text = value.toFixed(3);
    if (m[`${name}Was`] !== text) { m[`${name}Was`] = text; part.style.setProperty(`--${name}`, +text); }
  }
}
function say(part, m, now) {
  const { value, words } = m.top;
  m.said = now; m.told = value; m.top = NONE;
  set(part, 'aria-valuenow', Math.round(value * 100));
  if (words) set(part, 'aria-valuetext', words); else part.removeAttribute('aria-valuetext');
}
function frame(now) {
  raf = 0;
  for (const [part, m] of seen) {
    if (!part.isConnected) { m.top = m.last.value ? NONE : m.last; say(part, m, now); seen.delete(part); continue; } // it does not come back with an old level
    const calm = still(part), passed = Math.max(0, now - m.at) / 1000;
    if (calm && now - m.at < STILL && m.now.value) continue;
    m.at = now;
    // the highest of all the numbers since the last picture: none is lost
    m.now = m.high; m.high = m.last; m.top = louder(m.top, m.now);
    const { value } = m.now;
    if (value >= m.peak) { m.peak = value; m.held = now; }
    else if (now - m.held > HOLD) m.peak = calm ? value : Math.max(value, m.peak - FALL * passed);
    draw(part, m);
    // a note has the highest since the last one, so a pulse between two is not told as silence. The last note is the silence
    if (now - m.said > SAID) say(part, m, now);
    if (!value && !m.high.value && !m.peak && !m.told) seen.delete(part);
  }
  if (seen.size) raf = requestAnimationFrame(frame);
}
/** What sounds now, 0 to 1, and its words. */
export function level(part, value, words) {
  if (isControlled(part)) return;
  const v = clamp(value);
  let m = seen.get(part);
  if (!m) { if (!v) return; seen.set(part, m = { now: NONE, last: NONE, high: NONE, top: NONE, peak: 0, held: 0, at: performance.now(), said: -SAID, told: 0 }); }
  m.last = { value: v, words };
  m.high = louder(m.high, m.last);
  raf ||= requestAnimationFrame(frame);
}

define(PART, {
  sync(part) {
    give(part, 'role', 'meter');
    give(part, 'aria-valuemin', 0);
    give(part, 'aria-valuemax', 100);
    give(part, 'aria-valuenow', 0);
  },
});
