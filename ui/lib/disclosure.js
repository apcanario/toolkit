// Disclosure: a native details. The browser opens it and says its state; the library sends partchange before that, and the app can refuse.
import { define, partOf, send } from './core.js';

define('disclosure', {
  on: {
    // Enter and Space on a summary arrive as a click too
    click(e) {
      const summary = e.target.closest?.('summary'), el = summary?.parentElement;
      if (!el || el !== partOf(e, 'disclosure') || e.defaultPrevented) return;
      // a link or a control in the summary has its own tap
      const own = e.target.closest('a[href], button, input, select, textarea');
      if (own && summary.contains(own)) return;
      if (!send(el, { open: !el.open })) e.preventDefault();
    },
  },
});
