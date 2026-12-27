// Waiting: the app works on something, and nobody knows how long. A sign and a line of words, after a second; the end is always said.
// Read on 2026-12-27: WAI-ARIA 1.2 (status, aria-busy), WCAG 2.2 (4.1.3, status messages). The second is of Atlassian (spinner). The rule: parts/waiting.json.
import { define, named, set } from './core.js';
import { hideIt, isOf, say } from './said.js';

const LATE = 1000, busy = new WeakMap(), owners = new WeakMap(); // ms: a shorter wait shows nothing. busy: the region of a part; owners: the parts that wait for a region

/** What loads is busy from the first moment: a screen reader waits with what changes in it. */
function region(el, root) {
  const now = isOf(el) === 'work' && el.dataset.region ? root.getElementById(el.dataset.region) : null, was = busy.get(el);
  if (was && was !== now) leave(el, was);
  if (now) { set(now, 'aria-busy', true); busy.set(el, now); owners.set(now, (owners.get(now) ?? new Set()).add(el)); }
}
/** The last part that waited for a region lets it go. */
function leave(el, was) {
  const parts = owners.get(was);
  busy.delete(el);
  parts.delete(el);
  if (!parts.size) was.removeAttribute('aria-busy');
}

define('waiting', {
  // a framework took it out, or drew it again
  gone(el) { if (busy.has(el)) leave(el, busy.get(el)); },
  sync(el, root) {
    region(el, root);
    say(el, +(el.dataset.after ?? LATE), on => hideIt(named(el, 'sign'), !on));
  },
});
