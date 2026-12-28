// Help button: a small sign beside a name that opens a few words about it on a click, and keeps them open. The words stand in the page right after the button, so a screen reader hears that they are open and reads them next.
// The box is of hang.js: its place, Escape, a click beside it, the focus back. Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/ and the toggletip of Carbon. The rule: parts/help-button.json.
import { define, give, idOf, isControlled, named, partOf, set } from './core.js';
import { boxOf, isOpen, listens } from './hang.js';

const PART = 'help-button', BOX = `[data-part="${PART}"] [data-el="box"]`, shared = listens(BOX);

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
    focusout(e, root) {
      // a press on the words: the focus goes to the dialog or to the place that holds all of it, and nobody went on
      if (partOf(e, PART) && e.composedPath().includes(e.relatedTarget)) return;
      shared.focusout(e, root);
      // from the button on to the next thing: words with nothing to press in them would stay, and lie over it
      const button = partOf(e, PART) && e.target.closest('[data-el="opener"]'), box = boxOf(button, BOX, root), to = e.relatedTarget;
      if (box && to && isOpen(box) && !box.contains(to)) box.hidePopover();
    },
  },
});
