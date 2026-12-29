// Pick list: a field where a person types, and the list under it that gets shorter. What combobox and multiselect do in the same way; no part of its own: ui/take.py brings it with the two.
// The keys and the roles are those of https://www.w3.org/WAI/ARIA/apg/patterns/combobox/ (a list, picked by hand) and listbox/, read on 2026-12-27. The place of the box is of hang.js.
import { all, give, idOf, isControlled, named, resetDone, send, set } from './core.js';
import { isOpen, show } from './hang.js';

const NOW = 'data-now', REST = 200; // ms that a person rests before the app is asked
const worlds = new WeakMap(), texts = new WeakMap();
export const worldOf = el => { if (!worlds.has(el)) worlds.set(el, {}); return worlds.get(el); };
export const inputOf = el => named(el, 'input');
export const boxOf = el => named(el, 'box');
export const listOf = el => named(el, 'list');
export const carrierOf = el => named(el, 'value');
export const optionsOf = el => all(el, '[data-el="option"]');
export const nowOf = el => el.querySelector(`[${NOW}]`);
export const wordsOf = option => option.textContent.trim().replace(/\s+/g, ' ');
export const valueOf = option => option.dataset.value ?? wordsOf(option);
export const isBusy = el => listOf(el).getAttribute('aria-busy') === 'true';
export const asks = el => el.hasAttribute('data-asks');
/** What is picked: one value, or one on each line of a textarea. */
export const valuesOf = el => carrierOf(el).value.split('\n').filter(Boolean);
export const hideIt = (one, off) => { if (one && one.hidden !== off) one.hidden = off; };
/** Without accents and capitals. Some letters are not taken apart by Unicode. */
export const ALIKE = { ß: 'ss', ø: 'o', ł: 'l', đ: 'd', ı: 'i', æ: 'ae', œ: 'oe' };
export const plain = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[ßøłđıæœ]/g, x => ALIKE[x]).trim().replace(/\s+/g, ' ');
/** The same of an option, made one time for as long as its words are the same: there can be hundreds. */
export function plainOf(option) { const raw = option.textContent, had = texts.get(option); if (had?.raw === raw) return had.text; const text = plain(raw); texts.set(option, { raw, text }); return text; }
/** What the list is made shorter with. The words of the one that is picked look for nothing: then all of them are there. */
export const queryOf = el => { const text = inputOf(el).value; return carrierOf(el)?.value && text === worldOf(el).words ? '' : text; };

/** Which answers show, and the words when there are none or when they are on their way. */
export function filter(el) {
  if (isControlled(el)) return;
  const busy = isBusy(el), words = plain(queryOf(el)).split(' ').filter(Boolean);
  // the app found these for what is typed, and may know more than their words say. While new ones are on their way the old ones that still fit stay
  const all = asks(el) && !busy;
  let shown = 0;
  for (const option of optionsOf(el)) { const on = all || words.every(word => plainOf(option).includes(word)); hideIt(option, !on); if (on) shown++; }
  hideIt(listOf(el), !shown); hideIt(named(el, 'wait'), !busy); hideIt(named(el, 'none'), busy || shown > 0);
  if (nowOf(el)?.hidden) mark(el, null);
}
/** An answer is in view in its list; the page does not move. */
export function reveal(el, option) {
  const list = listOf(el), a = list.getBoundingClientRect(), b = option.getBoundingClientRect();
  if (b.top < a.top) list.scrollTop -= a.top - b.top; else if (b.bottom > a.bottom) list.scrollTop += b.bottom - a.bottom;
}
/** The answer that the keyboard is on. The focus stays in the field. */
export function mark(el, option) {
  const input = inputOf(el);
  for (const old of all(el, `[${NOW}]`)) if (old !== option) old.removeAttribute(NOW);
  if (!option) return input.removeAttribute('aria-activedescendant');
  option.toggleAttribute(NOW, true);
  set(input, 'aria-activedescendant', idOf(option, el.getRootNode()));
  reveal(el, option);
}
/** The first answer in the list that is picked. */
export const pickedOf = el => { const values = new Set(valuesOf(el)); return values.size ? optionsOf(el).find(option => values.has(valueOf(option))) : undefined; };

/** Ask the app for answers. An older question that has none yet is taken back: its signal is aborted. */
export function ask(el, rest = 0) {
  const w = worldOf(el), text = queryOf(el), list = listOf(el);
  if (!asks(el) || w.asked === text && isBusy(el)) return;
  clearTimeout(w.late); w.stop?.abort();
  const stop = w.stop = new AbortController();
  w.asked = text;
  if (!isControlled(el)) set(list, 'aria-busy', true);
  const go = () => { if (el.isConnected) send(el, { text, signal: stop.signal }); };
  if (rest) w.late = setTimeout(go, rest); else go();
}

/** Open the list, also in code. False: the field is off. */
export function openList(el) {
  resetDone();
  const input = inputOf(el), box = boxOf(el), w = worldOf(el);
  if (input.matches(':disabled') || input.readOnly) return false;
  if (isOpen(box)) return true;
  ask(el);
  filter(el);
  // with tags in the field the list hangs on all of it, and not on the piece that is left for the letters
  if (!show(box, named(el, 'tag-field') ?? input)) return false;
  // it stays at the side that it took, also when it gets lower while a person types
  if (box.dataset.hangs === 'over' && !box.hasAttribute('data-side')) { w.side = true; set(box, 'data-side', 'over'); }
  const picked = pickedOf(el);
  if (picked && !picked.hidden) reveal(el, picked);
  return true;
}
/** The box itself and not hide() of hang.js: the focus was never in it, and that one would bring it back to a field that a person is leaving. */
export const close = el => { const box = boxOf(el); if (isOpen(box)) box.hidePopover(); };

/** What is wrong in the words of the field the browser is told too: with it a form stops. A rule of the app stays. */
export function rule(el, wrong) {
  const w = worldOf(el), input = inputOf(el);
  if (wrong && !input.validity.customError) { w.rule = (named(el, 'error') ?? named(el, 'label') ?? input).textContent.trim() || '?'; input.setCustomValidity(w.rule); }
  else if (!wrong && w.rule) { if (!input.validationMessage || input.validationMessage === w.rule) input.setCustomValidity(''); w.rule = ''; }
}
export const choose = el => { const values = new Set(valuesOf(el)); for (const option of optionsOf(el)) set(option, 'aria-selected', values.has(valueOf(option))); };
export function step(el, by) {
  const list = optionsOf(el).filter(option => !option.hidden), now = list.indexOf(nowOf(el)), picked = list.indexOf(pickedOf(el));
  if (list.length) mark(el, list[now >= 0 ? (now + by + list.length) % list.length : picked >= 0 ? picked : by > 0 ? 0 : list.length - 1]);
}
/** The roles and names of the field, its list and its button. */
export function roles(el, root) {
  const input = inputOf(el), list = listOf(el), box = boxOf(el), button = named(el, 'open'), label = named(el, 'label'), carrier = carrierOf(el), id = idOf(list, root);
  give(input, 'role', 'combobox'); give(input, 'aria-autocomplete', 'list'); give(input, 'autocomplete', 'off'); set(input, 'aria-controls', id); set(input, 'aria-expanded', isOpen(box));
  give(list, 'role', 'listbox');
  // a list that scrolls would be a stop of the Tab key of its own, and there no key of the field is heard
  give(list, 'tabindex', -1);
  if (label && !list.hasAttribute('aria-label')) give(list, 'aria-labelledby', idOf(label, root));
  if (button) { set(button, 'tabindex', -1); set(button, 'aria-controls', id); set(button, 'aria-expanded', isOpen(box)); }
  if (named(el, 'said')) give(named(el, 'said'), 'role', 'status');
  for (const option of optionsOf(el)) give(option, 'role', 'option');
  // the way back of the browser fills in the value and not the words
  give(carrier, 'autocomplete', 'off');
  // a field that is off sends nothing
  if (carrier.disabled !== input.disabled) carrier.disabled = input.disabled;
}
/** What the list shows, after the markup changed. */
export function shown(el) {
  filter(el);
  if (!nowOf(el) && inputOf(el).hasAttribute('aria-activedescendant')) mark(el, null);
}
/** A letter came: ask the app when the person rests, and show what fits. */
export function typed(el) {
  mark(el, null);
  ask(el, REST);
  if (isOpen(boxOf(el))) { filter(el); listOf(el).scrollTop = 0; } else if (inputOf(el).value) openList(el);
}
/** The keys that move in the list. True: this was one. */
export function moves(el, e) {
  const { key } = e, by = key === 'ArrowDown' ? 1 : -1;
  if (key === 'ArrowDown' || key === 'ArrowUp') {
    e.preventDefault();
    if (e.altKey) { if (by > 0) openList(el); else close(el); } else if (openList(el)) step(el, by);
  } else if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) mark(el, null); // back in the words
  else return false;
  return true;
}
/** A reset: a question that is on its way is of the old words. */
export function unasked(el) {
  const w = worldOf(el);
  clearTimeout(w.late); w.stop?.abort(); w.owes = false; w.asked = undefined; close(el);
  if (!isControlled(el)) listOf(el).removeAttribute('aria-busy');
}
/** The box opens or closes: the field and its button say so. */
export function turns(el, box, on) {
  for (const one of [inputOf(el), named(el, 'open')]) if (one) set(one, 'aria-expanded', on);
  if (on) return;
  mark(el, null);
  const w = worldOf(el);
  if (w.side) { w.side = false; box.removeAttribute('data-side'); }
}
