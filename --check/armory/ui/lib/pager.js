// Pager: data-at of data-count, buttons with data-step. A button at the end is off with aria-disabled, so it keeps the focus.
import { all, define, give, isOff, named, partOf, redrawn, send, set, sync, write } from './core.js';

// a pager with no data-count has no last place
const place = el => {
  const count = el.hasAttribute('data-count') ? +el.dataset.count || 0 : Infinity;
  return { count, at: Math.min(Math.max(+el.dataset.at || 1, 1), count) };
};

define('pager', {
  sync(el) {
    const { at, count } = place(el), text = el.dataset.text;
    give(el, 'role', 'group');
    for (const button of all(el, '[data-step]')) { const to = at + +button.dataset.step; set(button, 'aria-disabled', to < 1 || to > count); }
    if (text && (count < Infinity || !text.includes('{count}'))) write(named(el, 'output'), text.replace('{at}', at).replace('{count}', count));
  },
  on: {
    click(e, root) {
      const el = partOf(e, 'pager'), button = el && e.target.closest('[data-step]');
      if (!button || isOff(button)) return;
      const { step } = button.dataset, at = place(el).at + +step, focused = button === root.activeElement, id = el.id, go = send(el, { at });
      if (redrawn(el, button, id, root, focused, now => now.querySelector(`[data-step="${CSS.escape(step)}"]`)) || !go) return;
      el.dataset.at = at;
      sync(el);
    },
  },
});
