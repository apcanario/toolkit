// Machine mark: says that a machine wrote or worked out a thing, and opens how it came to it. The words stand in the page right after the button, so a screen reader hears that they are open and reads them next.
// The box is of hang.js: its place, Escape, a click beside it, the focus back. Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/ and the AI label of Carbon. The rule: parts/machine-mark.json.
import { define, give, idOf, isControlled, named, partOf, set } from './core.js';
import { boxOf, hide, isOpen, listens } from './hang.js';

const PART = 'machine-mark', BOX = `[data-part="${PART}"] [data-el="box"]`, shared = listens(BOX);

define(PART, {
  sync(el, root) {
    const box = named(el, 'box'), button = named(el, 'opener');
    if (!box || !button || isControlled(box)) return;
    give(button, 'popovertarget', idOf(box, root));
    give(button, 'aria-controls', box.id);
    set(button, 'aria-expanded', isOpen(box));
    give(box, 'role', 'note');
  },
  on: {
    ...shared,
    click(e, root) {
      shared.click(e, root);
      // a link leads there, and the box is out of the way. One in a tab of its own leaves it as it is
      const el = partOf(e, PART), box = el && named(el, 'box');
      if (box?.contains(e.target) && e.target.closest('a[href]:not([target="_blank"])') && !e.ctrlKey && !e.metaKey && !e.shiftKey) hide(box);
    },
    focusout(e, root) {
      // a press on the words: the focus goes to what holds all of it, and nobody went on
      if (partOf(e, PART) && e.composedPath().includes(e.relatedTarget)) return;
      shared.focusout(e, root);
      // from the button on to the next thing: a box with nothing to press in it would stay, and lie over it
      const button = partOf(e, PART) && e.target.closest('[data-el="opener"]'), box = boxOf(button, BOX, root), to = e.relatedTarget;
      if (box && to && isOpen(box) && !box.contains(to)) box.hidePopover();
    },
  },
});
