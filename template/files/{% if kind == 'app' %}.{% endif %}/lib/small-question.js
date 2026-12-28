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
const plain = new WeakMap(); // an element with data-text -> its words in the markup
/** The words name the thing: "Delete {name}?" has the data-name of the button in it. A button with none: the words of the markup, and never those of the last thing. */
function name(box) {
  const text = usedBy(box)?.dataset?.name;
  for (const one of all(box, '[data-text]')) {
    if (!plain.has(one)) plain.set(one, one.textContent);
    one.textContent = text ? one.dataset.text.replaceAll('{name}', () => text) : plain.get(one);
  }
}

const can = one => one?.isConnected && !isOff(one) && isSeen(one);
const nowhere = root => { const at = root.activeElement, out = document.activeElement; return (!at || at === document.body) && (root.nodeType === 9 || !out || out === document.body); };
/** Who takes the focus when the thing goes, and its button with it: its new button, when the app drew it again; the same button of the next thing, of the one before, or what one can press in the row that has its place now. It is asked before the thing goes. */
function heirs(box, at, root) {
  if (at?.nodeType !== 1) return () => null;
  const value = valueOf(at), list = at.closest('tbody, ul, ol'), own = () => openersOf(box, root), same = own().includes(at) ? own : () => list ? all(list, '[data-act] button') : [];
  const peers = same(), i = peers.indexOf(at), row = at.closest('tr, li'), rows = row ? [...row.parentElement.children] : [], j = rows.indexOf(row);
  const from = (list, i) => [...list.slice(i + 1), ...list.slice(0, Math.max(i, 0)).reverse()];
  return () => {
    const fresh = same().filter(can);
    return fresh.find(one => value && valueOf(one) === value) ?? from(peers, i).find(can) ?? (i >= 0 ? fresh[Math.min(i, fresh.length - 1)] : null)
      ?? from(rows, j).filter(one => one.isConnected).flatMap(one => within(one, 'button, a[href], input')).find(can) ?? null;
  };
}
let minded = null; // {of, look, stop}: there is one focus, so there is one
/** From a yes on: the app takes the thing away, at once, during its write or later, and the focus that is on its button or in the box goes to its heir. It ends when a person goes on. */
function mind(box, at, heir, root) {
  minded?.stop();
  if (at?.nodeType !== 1) return;
  const off = new AbortController(), { signal } = off, value = valueOf(at), same = one => value !== null && valueOf(one) === value, mine = minded = { of: value ?? at, look: () => look(true), stop() { off.abort(); eye.disconnect(); if (minded === mine) minded = null; } };
  const look = last => { // last: the box closes now
    if (can(at)) return;
    // the button is only off, or drawn again, while the box asks or says how it went: a person stays in the box, for the end is said there
    if (!last && isOpen(box) && box.contains(root.activeElement) && (at.isConnected && isSeen(at) || [...openersOf(box, root), ...all(root, '[data-act] button')].some(one => same(one) && isSeen(one)))) return;
    mine.stop();
    // before the box closes, or it would give the focus to the first of its buttons
    if (nowhere(root) || root.activeElement === at || box.contains(root.activeElement)) heir()?.focus({ preventScroll: true });
  };
  const eye = new MutationObserver(() => look(false));
  eye.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'disabled'] });
  root.addEventListener('focusin', e => { if (same(e.target)) at = e.target; else if (e.target !== at && !box.contains(e.target)) mine.stop(); }, { signal });
  // a press on another place is told at once: the timer below can come after the thing went. While the box is open the press only closes it
  addEventListener('pointerdown', e => { const path = e.composedPath(); if (!isOpen(box) && !path.includes(at) && !path.includes(box)) mine.stop(); }, { signal, capture: true });
  // a person let go of it. When the thing goes the browser says the same, and the button is gone then
  root.addEventListener('focusout', e => { if (e.target === at && !e.relatedTarget) setTimeout(() => { if (can(at)) mine.stop(); }); }, { signal });
  look(false);
}
/** It is done: the focus goes on before the box closes, when its button is no longer the one. */
const end = box => { minded?.look(); hide(box); };

const writes = new WeakMap(); // box -> the things that are being written now, by their value: one is not done twice, also when the box was closed meanwhile
const keyOf = box => { const { value, at } = about(box); return value ?? at; };
const isBusy = box => !!writes.get(box)?.has(keyOf(box));
/** What the box says is of the thing that it asks about now. */
function draw(box, is) { for (const one of ['keep', 'act']) if (named(box, one)) set(named(box, one), 'aria-disabled', is === 'work'); now(box, is); }
function answer(box, root) {
  const { value, at } = about(box), key = keyOf(box), heir = heirs(box, at, root), detail = { yes: true, value, at };
  if (!send(box, detail)) return;
  if (detail.until) { if (!writes.has(box)) writes.set(box, new Set()); writes.get(box).add(key); }
  mind(box, at, heir, root);
  if (!detail.until) return end(box);
  draw(box, 'work');
  const done = kept => {
    writes.get(box).delete(key);
    // it is closed, or asks about another thing: the focus is where the person took it
    if (!isOpen(box) || keyOf(box) !== key) return;
    draw(box, kept ? '' : 'failed');
    if (kept) end(box);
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
        if (minded && minded.of !== keyOf(box)) minded.stop();
        if (!isControlled(box)) { anew(box); draw(box, isBusy(box) ? 'work' : ''); name(box); }
        // the browser gives the focus to it as it opens
        named(box, 'keep')?.setAttribute('autofocus', '');
      }
      shared.beforetoggle(e, root);
      if (on && e.defaultPrevented) named(box, 'keep')?.removeAttribute('autofocus');
    },
    toggle(e, root) { shared.toggle(e, root); if (e.target.dataset?.part !== PART) return; named(e.target, 'keep')?.removeAttribute('autofocus'); if (e.newState === 'closed') minded?.look(); },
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
