// Checkbox: native inputs in native labels. The library adds the one that leads the others (data-all): it is on when all are on, and `indeterminate`,
// which has no attribute, when some are. A tap on it turns each one that is not off. A set with no leader needs no code.
import { all, define, isControlled, partOf, send } from './core.js';

const LEADER = '[data-el="box"][data-all]';
const others = el => all(el, '[data-el="box"]:not([data-all])').filter(box => !box.disabled);
const follow = el => {
  const boxes = others(el), on = boxes.filter(box => box.checked).length, some = on > 0 && on < boxes.length;
  // with nothing to lead it is an input like another one
  if (boxes.length) for (const lead of all(el, LEADER)) { if (lead.checked !== (on === boxes.length)) lead.checked = !lead.checked; if (lead.indeterminate !== some) lead.indeterminate = some; }
};

define('checkbox', {
  sync: follow,
  on: {
    change(e) {
      const el = partOf(e, 'checkbox');
      if (!el) return;
      const on = e.target.checked;
      if (e.target.matches(LEADER) && send(el, { on })) for (const box of others(el)) box.checked = on;
      if (!isControlled(el)) follow(el);
    },
    reset({ target }) { setTimeout(() => { for (const el of all(target, '[data-part="checkbox"]')) if (!isControlled(el)) follow(el); }); },
  },
});
