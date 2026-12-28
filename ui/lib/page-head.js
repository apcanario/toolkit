// Page head: where one is, the name of the page, how it stands, and what one can do here. Where the actions have no room beside each other, all but the first go behind one button.
// Each action stands in the page one time, and the app listens to it alone. The way up is breadcrumbs.js, the state is the part state.
// Read on 2026-12-28: https://atlassian.design/components/page-header/usage and https://www.w3.org/WAI/tutorials/page-structure/headings/. The rule: parts/page-head.json.
import { define, give, isOff, named, partOf } from './core.js';
import { hide, listens } from './hang.js';
import { fit, follows } from './room.js';

const PART = 'page-head', FOLD = `[data-part="${PART}"] > [data-el="actions"] > [data-el="fold"]`, shared = listens(FOLD); // the breadcrumbs in it have a fold too
/** The actions are as wide as their words. Are they wider than the head? */
function isOver(el) {
  const acts = named(el, 'actions'), s = getComputedStyle(el);
  return acts.getBoundingClientRect().width > el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) + .5;
}
const look = el => { const acts = named(el, 'actions'); if (acts) fit(el, acts, isOver); };
const watch = follows(PART, el => [...named(el, 'actions')?.querySelectorAll('button, a') ?? []], look);

define(PART, {
  sync(el) {
    const title = named(el, 'title');
    // an app that changes its pages itself brings the focus here
    if (title) give(title, 'tabindex', -1);
    look(el);
    watch(el);
  },
  on: {
    ...shared,
    click(e, root) {
      shared.click(e, root);
      // it is chosen: the box is out of its way. One that opens a box of its own keeps it
      const box = partOf(e, PART) && e.target.closest(`${FOLD}[popover]`), act = box && e.target.closest('button, a[href]');
      if (act && box.contains(act) && !isOff(act) && !act.hasAttribute('popovertarget') && !e.target.closest('[data-part="menu"]') && !e.ctrlKey && !e.metaKey && !e.shiftKey) hide(box);
    },
  },
});
