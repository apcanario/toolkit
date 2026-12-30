// Progress: how far a longer job is, with the native element. The app writes how far it is and what became of it; the library says the start and the end, and no step. It gives the share to the look as a number, --at (0 to 1) on the part, as `slider` does.
// Read on 2026-12-27: WAI-ARIA 1.2 (progressbar, status), WCAG 2.2 (4.1.3, status messages). The rule: parts/progress.json.
import { define, give, idOf, isControlled, named, set } from './core.js';
import { isOf, say } from './said.js';

const full = new WeakSet(), unknown = new WeakSet(), told = new WeakSet(); // filled at the end; with no value before that; its words are of the library
const seen = new WeakSet(); // the bars that are looked at
/** --at: how much of it is done, as a number for a drawing of its own, a ring or a line at the edge. With no known end there is none, so the drawing has a value for that: var(--at, 0). */
function share(el, bar) {
  const at = bar.position;
  if (at < 0) el.style.setProperty('--at', 'initial'); /* a slider or two panes round it have an --at too, and it would come down */ else if (el.style.getPropertyValue('--at') !== String(at)) el.style.setProperty('--at', at);
}
// an app may write the bar and nothing else, and core.js does not hear a value. It hears max
const looks = globalThis.MutationObserver && new MutationObserver(all => { for (const { target } of all) { const el = target.closest('[data-part="progress"]'); if (el && !isControlled(el) && named(el, 'bar') === target) share(el, target); } });

define('progress', {
  sync(el, root) {
    const bar = named(el, 'bar'), label = named(el, 'label'), value = named(el, 'value')?.textContent.trim();
    if (bar) {
      if (label?.localName === 'label') give(label, 'for', idOf(bar, root)); else if (label && !bar.ariaLabel) give(bar, 'aria-labelledby', idOf(label, root));
      // a person who goes to the bar hears "3 of 12" and not "25 %"
      if (value) { set(bar, 'aria-valuetext', value); told.add(bar); } else if (told.delete(bar)) bar.removeAttribute('aria-valuetext');
      // done is a full bar, also when nobody knew how long it takes. One time: after it an app writes 0 to begin again
      if (isOf(el) === 'done') { if (!full.has(el)) { full.add(el); if (bar.position < 0) unknown.add(el); if (bar.position !== 1) bar.value = bar.max; } } else {
        full.delete(el);
        // a second run of a job with no known end; a value that the app wrote stays
        if (isOf(el) === 'work' && unknown.delete(el) && bar.position === 1) bar.removeAttribute('value');
      }
      if (!seen.has(bar)) { seen.add(bar); looks.observe(bar, { attributes: true, attributeFilter: ['value'] }); }
      share(el, bar);
    }
    say(el);
  },
});
