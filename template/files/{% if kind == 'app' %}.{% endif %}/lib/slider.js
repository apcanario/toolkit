// Slider: a native range. The library writes --at (0 to 1) on the part, the app's words into the output, and the words into aria-valuetext.
// The output is in the part, or anywhere in the page with for="<the id of the range>", and that id alone.
// With ticks: a slider that says data-ticks="10" sends partchange with { tick, from, value } each time its value comes into another of that many equal steps, and has data-held
// while a finger is on its range. What a tick is, a vibration or a sound, the app says in its listener. With no data-ticks nothing is sent and nothing is written.
import { all, define, give, named, partOf, send, set, sync, within, write } from './core.js';

const last = new WeakMap(), held = new Set(); // range -> the step that its value was in; the sliders with a finger on them
// the step of the value now: 0 to data-ticks. Only the highest value is in the last one
function stepOf(part, range) {
  const min = +(range.min || 0), max = +(range.max || 100), n = +part.dataset.ticks;
  return max > min && n > 0 ? Math.floor((range.value - min) * n / (max - min)) : 0;
}
/** The slider with ticks whose range has the event. */
const ticked = e => { const part = partOf(e, 'slider'); return part?.hasAttribute('data-ticks') && named(part, 'input') === e.target ? part : null; };
// before a finger or a key moves it the value is read again: the app or the browser can have written another one since the last move
const read = e => { const part = ticked(e); if (part) last.set(e.target, stepOf(part, e.target)); return part; };
const letGo = () => { for (const part of held) part.removeAttribute('data-held'); held.clear(); };

define('slider', {
  sync(el, root) {
    const range = named(el, 'input');
    if (!range) return;
    const out = named(el, 'output') ?? (range.id && root.querySelector(`output[for="${CSS.escape(range.id)}"]`));
    const min = +(range.min || 0), max = +(range.max || 100), at = max > min ? (range.value - min) / (max - min) : 0;
    if (el.style.getPropertyValue('--at') !== String(at)) el.style.setProperty('--at', at);
    if (!out) return;
    if (el.dataset.text) write(out, el.dataset.text.replace('{value}', range.value));
    // the range says its own words: the output does not say them again
    give(out, 'aria-live', 'off');
    const words = out.textContent.trim();
    if (words) set(range, 'aria-valuetext', words); else range.removeAttribute('aria-valuetext');
  },
  // the first time that a slider with ticks is seen: where its value stands. Later nothing changes here, also when the app draws the state itself
  opens(el) { for (const part of within(el, '[data-part="slider"][data-ticks]')) { const range = named(part, 'input'); if (range && !last.has(range)) last.set(range, stepOf(part, range)); } },
  on: {
    input(e) {
      const el = partOf(e, 'slider'), part = ticked(e);
      if (el) sync(el);
      if (!part) return;
      const from = last.get(e.target), tick = stepOf(part, e.target);
      last.set(e.target, tick);
      // a value that no finger and no key gave (a screen reader) counts from the last one that was seen here
      if (from !== undefined && tick !== from) send(part, { tick, from, value: e.target.value });
    },
    pointerdown(e) { const part = read(e); if (part) { held.add(part); set(part, 'data-held', ''); } },
    // any finger that leaves: a range can lose its own with no event when the browser takes the touch for a scroll
    pointerup: letGo,
    pointercancel: letGo,
    keydown: read,
    // after the event, and the event has no target then in a shadow root
    reset({ target }) { setTimeout(() => { for (const el of all(target, '[data-part="slider"]')) sync(el); }); },
  },
});
