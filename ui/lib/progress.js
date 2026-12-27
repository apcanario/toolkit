// Progress: how far a longer job is, with the native element. The app writes how far it is and what became of it; the library says the start and the end, and no step.
// Read on 2026-12-27: WAI-ARIA 1.2 (progressbar, status), WCAG 2.2 (4.1.3, status messages). The rule: parts/progress.json.
import { define, give, idOf, named, set } from './core.js';
import { isOf, say } from './said.js';

const full = new WeakSet();

define('progress', {
  sync(el, root) {
    const bar = named(el, 'bar'), label = named(el, 'label'), value = named(el, 'value')?.textContent.trim();
    if (bar) {
      if (label?.localName === 'label') give(label, 'for', idOf(bar, root)); else if (label && !bar.ariaLabel) give(bar, 'aria-labelledby', idOf(label, root));
      // a person who goes to the bar hears "3 of 12" and not "25 %"
      if (value) set(bar, 'aria-valuetext', value); else bar.removeAttribute('aria-valuetext');
      // done is a full bar, also when nobody knew how long it takes. One time: after it an app writes 0 to begin again
      if (isOf(el) !== 'done') full.delete(el); else if (!full.has(el)) { full.add(el); if (bar.position !== 1) bar.value = bar.max; }
    }
    say(el);
  },
});
