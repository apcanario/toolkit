// Progress: how far a longer job is, with the native element. The app writes how far it is and what became of it; the library says the start and the end, and no step.
// Read on 2026-12-27: WAI-ARIA 1.2 (progressbar, status), WCAG 2.2 (4.1.3, status messages). The rule: parts/progress.json.
import { define, give, idOf, named, set } from './core.js';
import { isOf, say } from './said.js';

const full = new WeakSet(), unknown = new WeakSet(), told = new WeakSet(); // filled at the end; with no value before that; its words are of the library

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
    }
    say(el);
  },
});
