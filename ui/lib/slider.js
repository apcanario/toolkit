// Slider: a native range. The library writes --at (0 to 1) on the part, the app's words into the output, and the words into aria-valuetext.
import { all, define, give, named, partOf, set, sync, write } from './core.js';

define('slider', {
  sync(el) {
    const range = named(el, 'input'), out = named(el, 'output');
    if (!range) return;
    const min = +(range.min || 0), max = +(range.max || 100), at = max > min ? (range.value - min) / (max - min) : 0;
    if (el.style.getPropertyValue('--at') !== String(at)) el.style.setProperty('--at', at);
    if (!out) return;
    if (el.dataset.text) write(out, el.dataset.text.replace('{value}', range.value));
    // the range says its own words: the output does not say them again
    give(out, 'aria-live', 'off');
    const words = out.textContent.trim();
    if (words) set(range, 'aria-valuetext', words); else range.removeAttribute('aria-valuetext');
  },
  on: {
    input(e) { const el = partOf(e, 'slider'); if (el) sync(el); },
    // after the event, and the event has no target then in a shadow root
    reset({ target }) { setTimeout(() => { for (const el of all(target, '[data-part="slider"]')) sync(el); }); },
  },
});
