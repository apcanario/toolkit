// Small question: a small box beside the button that was pressed. It asks if a person means it, says what is lost, and has two buttons: one that changes nothing, and one that does it.
// The box is of hang.js: its place, Escape, a click beside it, the focus back. Here: one box for many buttons with the name of the thing in its words, the focus on the button that changes nothing, a write that takes time and its bad end, and the focus when the thing is gone.
// Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ and alertdialog/, and what Carbon says of the first focus in a dialog that deletes. The rule: parts/small-question.json.
import { all, define, give, idOf, isControlled, isOff, isSeen, named, partOf, send, set, within } from './core.js';
import * as hang from './hang.js';
import { anew, hideIt, isOf, say } from './said.js';

const PART = 'small-question', SHORT = 400, { boxOf, isOpen, listens, openersOf, usedBy } = hang; // SHORT, ms: a write that is quicker is not told as one that is on its way
/** Open it in code, at the button of the thing: after a menu, for example. */
export const show = hang.show;
/** Close it; the focus goes back. */
export const hide = hang.hide;

const valueOf = at => at?.getAttribute?.('value') ?? at?.dataset?.value ?? null;
const about = box => ({ value: valueOf(usedBy(box)), at: usedBy(box) ?? null });
const now = (el, is) => { if (is) set(el, 'data-is', is); else el.removeAttribute('data-is'); };
/** The words name the thing: "Delete {name}?" has the data-name of the button in it. */
function name(box) {
  const text = usedBy(box)?.dataset?.name;
  if (text) for (const one of all(box, '[data-text]')) one.textContent = one.dataset.text.replaceAll('{name}', () => text);
}

const can = one => one?.isConnected && !isOff(one) && isSeen(one);
const nowhere = root => { const at = root.activeElement, out = document.activeElement; return (!at || at === document.body) && (root.nodeType === 9 || !out || out === document.body); };
/** Who takes the focus when the thing goes, and its button with it: the same button of the next thing, of the one before, or what one can press in the row that has its place now. It is asked before the thing goes. */
function heirs(box, at, root) {
  if (at?.nodeType !== 1) return () => null;
  const list = at.closest('tbody, ul, ol'), own = () => openersOf(box, root), same = own().includes(at) ? own : () => list ? all(list, '[data-act] button') : [];
  const peers = same(), i = peers.indexOf(at), row = at.closest('tr, li'), rows = row ? [...row.parentElement.children] : [], j = rows.indexOf(row);
  const from = (list, i) => [...list.slice(i + 1), ...list.slice(0, Math.max(i, 0)).reverse()];
  return () => {
    const fresh = same().filter(can);
    return from(peers, i).find(can) ?? (i >= 0 ? fresh[Math.min(i, fresh.length - 1)] : null)
      ?? from(rows, j).filter(one => one.isConnected).flatMap(one => within(one, 'button, a[href], input')).find(can) ?? null;
  };
}
/** The focus is on the button of the thing. The app takes the thing away, now or later: the focus goes to its heir. It ends when a person goes on. */
function mind(at, heir, root) {
  const off = new AbortController(), { signal } = off, stop = () => { off.abort(); eye.disconnect(); };
  const look = () => {
    if (can(at)) return;
    stop();
    if (nowhere(root) || root.activeElement === at) heir()?.focus({ preventScroll: true });
  };
  const eye = new MutationObserver(look);
  eye.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'disabled'] });
  root.addEventListener('focusin', e => { if (e.target !== at) stop(); }, { signal });
  // a person let go of it. When the thing goes the browser says the same, and the button is gone then
  root.addEventListener('focusout', e => { if (e.target === at && !e.relatedTarget) setTimeout(() => { if (can(at)) stop(); }); }, { signal });
  look();
}

const busy = new WeakMap(); // box -> what is being written: what comes back late for another thing changes nothing
function off(box, on) { for (const one of ['keep', 'act']) if (named(box, one)) set(named(box, one), 'aria-disabled', on); }
function answer(box, root) {
  const { value, at } = about(box), heir = heirs(box, at, root), detail = { yes: true, value, at };
  const go = send(box, detail), end = () => {
    // gone already: the focus goes on before the box closes, or the box would give it to the first of its buttons
    const gone = at?.nodeType === 1 && !can(at) && box.contains(root.activeElement);
    if (gone) heir()?.focus({ preventScroll: true });
    hide(box);
    if (at?.nodeType === 1 && !gone) mind(at, heir, root);
  };
  if (!go) return;
  if (!detail.until) return end();
  const mine = {};
  busy.set(box, mine); off(box, true); now(box, 'work');
  const done = kept => {
    if (busy.get(box) !== mine) return;
    busy.delete(box); off(box, false);
    now(box, kept || !isOpen(box) ? '' : 'failed');
    // it was closed meanwhile: the focus is where the person took it
    if (kept && isOpen(box)) end();
  };
  Promise.resolve(detail.until).then(kept => done(kept !== false), () => done(false));
}

const shared = listens(PART, () => false, about);
define(PART, {
  sync(el, root) {
    const ask = named(el, 'ask'), text = named(el, 'text'), said = named(el, 'said');
    if (ask && !el.hasAttribute('aria-label')) give(el, 'aria-labelledby', idOf(ask, root));
    if (text) give(el, 'aria-describedby', idOf(text, root));
    give(el, 'role', 'dialog');
    if (said) { hideIt(said, false); say(el, SHORT); }
  },
  opens(el, root) {
    for (const button of within(el, '[popovertarget]')) { const box = boxOf(button, PART, root); if (box && !isControlled(box)) { give(button, 'aria-haspopup', 'dialog'); set(button, 'aria-expanded', isOpen(box) && usedBy(box) === button); } }
  },
  on: {
    ...shared,
    beforetoggle(e, root) {
      const box = e.target, on = e.newState === 'open';
      if (box.dataset?.part !== PART || on && isOpen(box)) return shared.beforetoggle(e, root);
      if (on) {
        // about another thing: what is still being written for the last one says nothing here
        if (!isControlled(box)) { busy.delete(box); off(box, false); now(box, ''); anew(box); name(box); }
        // the browser gives the focus to it as it opens
        named(box, 'keep')?.setAttribute('autofocus', '');
      }
      shared.beforetoggle(e, root);
      if (on && e.defaultPrevented) named(box, 'keep')?.removeAttribute('autofocus');
    },
    toggle(e, root) { shared.toggle(e, root); if (e.target.dataset?.part === PART) named(e.target, 'keep')?.removeAttribute('autofocus'); },
    // a key that is held since it opened the box answers nothing
    keydown(e) { if (e.repeat && e.key === 'Enter' && partOf(e, PART)) e.preventDefault(); },
    click(e, root) {
      shared.click(e, root);
      const box = partOf(e, PART), button = box && !e.defaultPrevented && e.target.closest('[data-el="keep"], [data-el="act"]');
      if (!button || isOff(button) || !isOpen(box)) return;
      if (button.dataset.el === 'act') answer(box, root); else hide(box);
    },
  },
});
