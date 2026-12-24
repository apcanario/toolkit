// Tick row: a native button that is one thing to do. A tap changes it at once, and the app writes it. When the write is refused, the row goes back by itself.
// The listener sets e.detail.until to the promise of its write: refused is one that fails, or that gives false.
import { define, give, isOff, partOf, send, set } from './core.js';

const PART = 'tick-row', isOn = el => el.getAttribute('aria-pressed') === 'true';
const writes = new WeakMap(); // the writes under way of a row: { sure: the state that is written, count }

define(PART, {
  sync(el) { give(el, 'aria-pressed', false); },
  on: {
    click(e) {
      const el = partOf(e, PART);
      if (!el || isOff(el) || e.defaultPrevented) return;
      const on = !isOn(el), turn = { on, phase: 'turn' };
      if (!send(el, turn)) return;
      const under = writes.get(el) ?? { sure: !on, count: 0 }, mine = ++under.count;
      set(el, 'aria-pressed', on);
      if (!turn.until) return writes.delete(el);
      writes.set(el, under);
      const end = kept => {
        if (kept) under.sure = on;
        if (under.count !== mine) return; // a later tap decides
        writes.delete(el);
        // the app can have drawn the row in the meantime: what it drew stays
        if (kept || isOn(el) !== on || under.sure === on) return;
        if (send(el, { on: under.sure, phase: 'back' })) set(el, 'aria-pressed', under.sure);
      };
      Promise.resolve(turn.until).then(v => end(v !== false), () => end(false));
    },
  },
});
