// Disclosure: a native details. The browser opens it and says its state; the library sends partchange before that, and the app can refuse.
// A close can wait for a fold: the listener sets e.detail.until to a promise. `open` goes when it ends, well or not; a tap before that opens it again.
import { define, partOf, send } from './core.js';

const folds = new WeakMap(); // the fold that a details waits for

define('disclosure', {
  on: {
    // Enter and Space on a summary arrive as a click too
    click(e) {
      const summary = e.target.closest?.('summary'), el = summary?.parentElement;
      if (!el || el !== partOf(e, 'disclosure') || e.defaultPrevented) return;
      // a link or a control in the summary has its own tap
      const own = e.target.closest('a[href], button, input, select, textarea');
      if (own && summary.contains(own)) return;
      const fold = { open: !el.open || folds.has(el) };
      if (!send(el, fold)) return e.preventDefault();
      folds.delete(el);
      // open: it was folding, and `open` is still there
      if (fold.open ? el.open : fold.until) e.preventDefault();
      if (fold.open || !fold.until) return;
      folds.set(el, fold);
      const end = () => { if (folds.get(el) === fold) { folds.delete(el); el.open = false; } };
      Promise.resolve(fold.until).then(end, end);
    },
  },
});
