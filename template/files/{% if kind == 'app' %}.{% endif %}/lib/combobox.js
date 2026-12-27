// Combobox, "search and pick": a person types, the list under the field gets shorter, and one of its answers is picked. The value of that one goes out with the form.
// The keys and the roles are those of https://www.w3.org/WAI/ARIA/apg/patterns/combobox/ (a list, picked by hand) and listbox/, read on 2026-12-27. The rule: parts/combobox.json.
// The answers are the app's: all of them in the markup, or with data-asks those that it finds for what is typed. The place of the box is of hang.js; label, hint and error are those of a field (entry.js).
import { all, define, give, idOf, isControlled, isOff, named, partOf, send, set } from './core.js';
import { entry } from './entry.js';
import { isOpen, show } from './hang.js';

const PART = 'combobox', NOW = 'data-now', REST = 200; // ms that a person rests before the app is asked
const base = entry(PART), worlds = new WeakMap(), texts = new WeakMap();
const worldOf = el => { if (!worlds.has(el)) worlds.set(el, {}); return worlds.get(el); };
const inputOf = el => named(el, 'input'), boxOf = el => named(el, 'box'), listOf = el => named(el, 'list'), carrierOf = el => named(el, 'value');
const optionsOf = el => all(el, '[data-el="option"]'), nowOf = el => el.querySelector(`[${NOW}]`);
const wordsOf = option => option.textContent.trim().replace(/\s+/g, ' '), valueOf = option => option.dataset.value ?? wordsOf(option);
const isBusy = el => listOf(el).getAttribute('aria-busy') === 'true', asks = el => el.hasAttribute('data-asks');
const hideIt = (one, off) => { if (one && one.hidden !== off) one.hidden = off; };
/** Without accents and capitals. Some letters are not taken apart by Unicode. */
const ALIKE = { ß: 'ss', ø: 'o', ł: 'l', đ: 'd', ı: 'i', æ: 'ae', œ: 'oe' };
const plain = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[ßøłđıæœ]/g, x => ALIKE[x]).trim().replace(/\s+/g, ' ');
/** The same of an option, made one time for as long as its words are the same: there can be hundreds. */
function plainOf(option) { const raw = option.textContent, had = texts.get(option); if (had?.raw === raw) return had.text; const text = plain(raw); texts.set(option, { raw, text }); return text; }
/** What the list is made shorter with. The words of the one that is picked look for nothing: then all of them are there. */
const queryOf = el => { const text = inputOf(el).value; return carrierOf(el).value && text === worldOf(el).words ? '' : text; };

/** Which answers show, and the words when there are none or when they are on their way. */
function filter(el) {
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
function reveal(el, option) {
  const list = listOf(el), a = list.getBoundingClientRect(), b = option.getBoundingClientRect();
  if (b.top < a.top) list.scrollTop -= a.top - b.top; else if (b.bottom > a.bottom) list.scrollTop += b.bottom - a.bottom;
}
/** The answer that the keyboard is on. The focus stays in the field. */
function mark(el, option) {
  const input = inputOf(el);
  for (const old of all(el, `[${NOW}]`)) if (old !== option) old.removeAttribute(NOW);
  if (!option) return input.removeAttribute('aria-activedescendant');
  option.toggleAttribute(NOW, true);
  set(input, 'aria-activedescendant', idOf(option, el.getRootNode()));
  reveal(el, option);
}
const pickedOf = el => { const { value } = carrierOf(el); return value ? optionsOf(el).find(option => valueOf(option) === value) : undefined; };

/** Ask the app for answers. An older question that has none yet is taken back: its signal is aborted. */
function ask(el, rest = 0) {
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
export function open(el) {
  const input = inputOf(el), box = boxOf(el), w = worldOf(el);
  if (input.matches(':disabled') || input.readOnly) return false;
  if (isOpen(box)) return true;
  ask(el);
  filter(el);
  if (!show(box, input)) return false;
  // it stays at the side that it took, also when it gets lower while a person types
  if (box.dataset.hangs === 'over' && !box.hasAttribute('data-side')) { w.side = true; set(box, 'data-side', 'over'); }
  const picked = pickedOf(el);
  if (picked && !picked.hidden) reveal(el, picked);
  return true;
}
/** The box itself and not hide() of hang.js: the focus was never in it, and that one would bring it back to a field that a person is leaving. */
const close = el => { const box = boxOf(el); if (isOpen(box)) box.hidePopover(); };

/** Words that are none of the answers are no value, and the browser is told so: with it a form stops. A rule of the app stays. */
function judge(el) {
  const w = worldOf(el), input = inputOf(el), wrong = input.value !== '' && !carrierOf(el).value;
  if (wrong && !input.validity.customError) { w.rule = (named(el, 'error') ?? named(el, 'label') ?? input).textContent.trim() || '?'; input.setCustomValidity(w.rule); }
  else if (!wrong && w.rule) { if (!input.validationMessage || input.validationMessage === w.rule) input.setCustomValidity(''); w.rule = ''; }
}
const choose = el => { const { value } = carrierOf(el); for (const option of optionsOf(el)) set(option, 'aria-selected', value !== '' && valueOf(option) === value); };
/** The value and the words of the field. */
function put(el, value, words) {
  const w = worldOf(el), input = inputOf(el);
  carrierOf(el).value = w.value = value;
  if (words !== undefined && input.value !== words) input.value = words;
  w.words = value ? input.value : ''; w.owes = false;
  judge(el); choose(el);
}
function take(el, option) {
  if (isOff(option)) return;
  const input = inputOf(el), value = valueOf(option), words = wordsOf(option), same = carrierOf(el).value === value && input.value === words;
  const go = !same && send(el, { value, words, option });
  if (go) put(el, value, words);
  close(el);
  filter(el);
  // the browser says no change of what a script writes: the form, the error and the app hear it here
  if (go) input.dispatchEvent(new Event('change', { bubbles: true }));
}
/** A person typed the whole of one answer and picked nothing: that is the one. Not when two have the same words. */
function settle(el) {
  const text = plain(inputOf(el).value), same = text && !carrierOf(el).value ? optionsOf(el).filter(option => !isOff(option) && plainOf(option) === text) : [];
  if (same.length === 1) take(el, same[0]);
  return same.length === 1;
}
function step(el, by) {
  const list = optionsOf(el).filter(option => !option.hidden), now = list.indexOf(nowOf(el)), picked = list.indexOf(pickedOf(el));
  if (list.length) mark(el, list[now >= 0 ? (now + by + list.length) % list.length : picked >= 0 ? picked : by > 0 ? 0 : list.length - 1]);
}
const partWith = (e, name) => { const el = partOf(e, PART); return el && e.target === named(el, name) ? el : null; };

define(PART, {
  sync(el, root) {
    const w = worldOf(el), input = inputOf(el), list = listOf(el), box = boxOf(el), button = named(el, 'open'), label = named(el, 'label'), carrier = carrierOf(el), id = idOf(list, root);
    base.sync(el, root);
    give(input, 'role', 'combobox'); give(input, 'aria-autocomplete', 'list'); give(input, 'autocomplete', 'off'); set(input, 'aria-controls', id); set(input, 'aria-expanded', isOpen(box));
    give(list, 'role', 'listbox');
    if (label && !list.hasAttribute('aria-label')) give(list, 'aria-labelledby', idOf(label, root));
    if (button) { set(button, 'tabindex', -1); set(button, 'aria-controls', id); set(button, 'aria-expanded', isOpen(box)); }
    if (named(el, 'said')) give(named(el, 'said'), 'role', 'status');
    for (const option of optionsOf(el)) give(option, 'role', 'option');
    // the way back of the browser fills in the value and not the words
    give(carrier, 'autocomplete', 'off');
    // a field that is off sends nothing
    if (carrier.disabled !== input.disabled) carrier.disabled = input.disabled;
    if (carrier.value !== w.value) { // at the start, after a reset, or the app wrote it
      const option = pickedOf(el);
      // a value with no words and no answer of its own: nobody would see what goes out
      if (carrier.value && !option && !input.value) carrier.value = '';
      put(el, carrier.value, option ? wordsOf(option) : w.value && !carrier.value && input.value === w.words ? '' : undefined);
    } else { judge(el); choose(el); }
    filter(el);
    const now = nowOf(el);
    if (!now && input.hasAttribute('aria-activedescendant')) mark(el, null);
    // the answers came after the person had left the field, or had said that this is it
    if (w.owes && !isBusy(el)) { w.owes = false; if (!isOpen(box) && !settle(el) && root.activeElement !== input) base.on.change({ target: input }); }
  },
  on: {
    ...base.on,
    input(e) {
      const el = partWith(e, 'input');
      if (!el) return;
      const w = worldOf(el), carrier = carrierOf(el);
      // other words: what was picked is no more
      if (carrier.value && e.target.value !== w.words && send(el, { value: '', words: '', option: null })) put(el, '');
      judge(el);
      mark(el, null);
      ask(el, REST);
      if (isOpen(boxOf(el))) { filter(el); listOf(el).scrollTop = 0; } else if (e.target.value) open(el);
      base.on.input(e);
    },
    change(e) {
      const el = partWith(e, 'input');
      if (!el || settle(el)) return;
      // nobody knows yet if it is wrong
      if (isBusy(el) && e.target.value && !carrierOf(el).value) worldOf(el).owes = true; else base.on.change(e);
    },
    keydown(e) {
      const el = partWith(e, 'input'), { key } = e;
      if (!el || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey) return;
      const box = boxOf(el), on = isOpen(box), now = on ? nowOf(el) : null;
      if (key === 'ArrowDown' || key === 'ArrowUp') {
        const by = key === 'ArrowDown' ? 1 : -1;
        e.preventDefault();
        if (e.altKey) { if (by > 0) open(el); else close(el); } else if (open(el)) step(el, by);
      } else if (key === 'Enter') {
        // a key that is held picked an answer: it does not send the form too
        if (on || e.repeat) e.preventDefault();
        if (!on || e.repeat) return;
        if (now) take(el, now); else if (!settle(el) && !isBusy(el)) close(el); // on their way: the list stays, for they come into it
      } else if (key === 'Tab') { if (now) take(el, now); } // as in a select: a person went to it with the arrows
      else if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) mark(el, null); // back in the words
    },
    reset(e) {
      base.on.reset(e);
      // a question that is on its way is of the old words
      setTimeout(() => { if (!e.defaultPrevented) for (const el of all(e.target, `[data-part="${PART}"]`)) { const w = worldOf(el); clearTimeout(w.late); w.stop?.abort(); w.owes = false; w.asked = undefined; close(el); if (!isControlled(el)) listOf(el).removeAttribute('aria-busy'); } });
    },
    // the focus stays in the field
    mousedown(e) { const el = partOf(e, PART); if (el && (boxOf(el).contains(e.target) || named(el, 'open')?.contains(e.target))) e.preventDefault(); },
    click(e) {
      const el = partOf(e, PART), option = el && e.target.closest('[data-el="option"]'), input = el && inputOf(el);
      if (!el || e.defaultPrevented) return;
      if (option) { take(el, option); input.focus({ preventScroll: true }); }
      else if (named(el, 'open')?.contains(e.target)) { const on = isOpen(boxOf(el)); input.focus({ preventScroll: true }); if (on) close(el); else open(el); }
      else if (e.target === input) open(el);
    },
    focusout(e) { const el = partWith(e, 'input'), box = el && boxOf(el); if (el && !box.contains(e.relatedTarget)) close(el); },
    beforetoggle(e) {
      const el = partWith(e, 'box'), on = e.newState === 'open';
      if (!el) return;
      for (const one of [inputOf(el), named(el, 'open')]) if (one) set(one, 'aria-expanded', on);
      if (on) return;
      mark(el, null);
      const w = worldOf(el);
      if (w.side) { w.side = false; e.target.removeAttribute('data-side'); }
    },
  },
});
