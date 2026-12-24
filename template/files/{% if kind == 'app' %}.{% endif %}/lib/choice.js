// Choice: native buttons, one of many (radios) or many (data-many: pressed buttons).
// One of many has one tab stop, and an arrow key selects. With many, each item is a tab stop, and an arrow key only moves.
import { all, arrows, chosen, define, give, partOf, pick, rove } from './core.js';

const ITEMS = '[data-el="item"]';
const kind = el => { const many = el.hasAttribute('data-many'); return { items: ITEMS, state: many ? 'aria-pressed' : 'aria-checked', many, upDown: true }; };

define('choice', {
  sync(el) {
    const { state, many } = kind(el), items = all(el, ITEMS);
    give(el, 'role', many ? 'group' : 'radiogroup');
    for (const item of items) { if (!many) give(item, 'role', 'radio'); give(item, state, false); }
    if (!many) rove(items, chosen(items, state));
  },
  on: {
    click(e, root) { const el = partOf(e, 'choice'), item = el && e.target.closest(ITEMS); if (item) pick(el, item, root, kind(el)); },
    keydown(e, root) { const el = partOf(e, 'choice'); if (el) arrows(e, el, root, kind(el)); },
  },
});
