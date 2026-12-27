// Waiting: the app works on something, and nobody knows how long. A sign and a line of words, after a second; the end is always said.
// Read on 2026-12-27: WAI-ARIA 1.2 (status, aria-busy), WCAG 2.2 (4.1.3, status messages). The second is of Atlassian (spinner). The rule: parts/waiting.json.
import { define, named, set } from './core.js';
import { hideIt, isOf, say } from './said.js';

const LATE = 1000, busy = new WeakMap(); // ms: a shorter wait shows nothing

/** What loads is busy from the first moment: a screen reader waits with what changes in it. */
function region(el, root) {
  const now = isOf(el) === 'work' && el.dataset.region ? root.getElementById(el.dataset.region) : null, was = busy.get(el);
  if (was && was !== now) { was.removeAttribute('aria-busy'); busy.delete(el); }
  if (now) { set(now, 'aria-busy', true); busy.set(el, now); }
}

define('waiting', {
  sync(el, root) {
    region(el, root);
    say(el, +(el.dataset.after ?? LATE), on => hideIt(named(el, 'sign'), !on));
  },
});
