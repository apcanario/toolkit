// Error page: what stands in the place of a page that cannot be shown: not found, no right to see it, or a fault. What happened, what one can do now, and for a fault a button that tries again.
// The app shows it and puts the real page back; the library does the second try, and says when it was in vain.
// Read on 2026-12-28: https://design-system.service.gov.uk/patterns/page-not-found-pages/ and https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html . The rule: parts/error-page.json.
import { define, give, isOff, named, partOf } from './core.js';
import { act, tidy } from './message.js';

const PART = 'error-page', button = e => e.target.closest?.('button[data-el="action"]');
define(PART, {
  sync(el, root) {
    // an app that changes its pages itself brings the focus here
    if (named(el, 'title')) give(named(el, 'title'), 'tabindex', -1);
    // in the page from the start, so the words of a try in vain are heard when they come
    if (named(el, 'said')) give(named(el, 'said'), 'role', 'status');
    tidy(el, root);
  },
  on: {
    click(e) {
      const el = partOf(e, PART), again = el && !e.defaultPrevented && button(e);
      if (again && !isOff(again) && again.getAttribute('aria-busy') !== 'true') act(el, el, again, () => {}); // a good end: the app shows the page, and nothing is said about the old one
    },
    // one press, one try: a try that fails at once would begin again as long as Enter is held
    keydown(e) { if (e.repeat && e.key === 'Enter' && partOf(e, PART) && button(e)) e.preventDefault(); },
  },
});
