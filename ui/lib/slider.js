// Slider: a native range. The library writes --at (0 to 1) on the part, the app's words into the output, and the words into aria-valuetext.
import { all, define, give, named, partOf, set, sync } from './core.js';

define('slider', {
  sync(el) {
    const range = named(el, 'input'), out = named(el, 'output');
    if (!range) return;
    const min = +(range.min || 0), max = +(range.max || 100), at = max > min ? (range.value - min) / (max - min) : 0;
    if (el.style.getPropertyValue('--at') !== String(at)) el.style.setProperty('--at', at);
    if (!out) return;
    if (el.dataset.text) {
      // the characters of the text that is there change; no node does
      const text = el.dataset.text.replace('{value}', range.value), node = [...out.childNodes].find(n => n.nodeType === 3);
      if (node && node.data !== text) node.data = text;
    }
    // the range says its own words: the output does not say them again
    give(out, 'aria-live', 'off');
    const words = out.textContent.trim();
    if (words) set(range, 'aria-valuetext', words); else range.removeAttribute('aria-valuetext');
  },
  on: {
    input(e) { const el = partOf(e, 'slider'); if (el) sync(el); },
    reset(e) { setTimeout(() => { for (const el of all(e.target, '[data-part="slider"]')) sync(el); }); },
  },
});
