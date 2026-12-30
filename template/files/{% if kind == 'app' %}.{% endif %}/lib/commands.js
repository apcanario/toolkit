// Commands: one field that finds each command and each page of the app, and runs it, with no mouse. A key opens it from anywhere: Ctrl K, and on a Mac the command key with K.
// The box is the native dialog of sheet.js: the focus in it and back, Escape, a press beside it. The answers are of pick-list.js. Here: the key, groups, what fits, and that the box is closed and the focus is back before the command runs.
// Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/ (a list whose first answer is marked by itself), dialog-modal/, and "Character Key Shortcuts" of WCAG 2.2. The rule: parts/commands.json.
import { all, define, give, idOf, isControlled, isOff, named, partOf, set, within } from './core.js';
import { ask, hideIt, inputOf, isBusy, listOf, mark, nowOf, optionsOf, plain, worldOf } from './pick-list.js';
import { wordsFor } from './plural.js';
import { back, begin, drawnAgain, isModal, modal, openersOf, placeIn } from './sheet.js';

const PART = 'commands', REST = 200, TELL = 400, MAC = /Mac|iP(hone|ad|od)/.test(globalThis.navigator?.platform); // ms: that a person rests before the app is asked, and before the number is told
let held = false; // the Enter that is down began here: held on, it presses nothing that has the focus after it
const valueOf = option => option.getAttribute('value') ?? option.dataset.value ?? (named(option, 'word') ?? option).textContent.trim();
const texts = new WeakMap();
/** What a command is found by: its name, and the other words for it. Not its keys, nor why it is off. */
function textOf(option) {
  const raw = `${(named(option, 'word') ?? option).textContent} ${option.dataset.words ?? ''}`, had = texts.get(option);
  if (had?.raw === raw) return had.text;
  const text = ` ${plain(raw)} ${plain(raw.replace(/[^\p{L}\p{N}]+/gu, ' '))}`;
  texts.set(option, { raw, text });
  return text;
}
const shownOf = el => optionsOf(el).filter(option => !option.hidden);
function point(el, option) {
  for (const one of optionsOf(el)) set(one, 'aria-selected', one === option);
  const w = worldOf(el), list = listOf(el);
  w.at = option ? valueOf(option) : null;
  // the same one, and a person has scrolled on: the list stays there. Not scrolled: answers that came in over it take it out of view, and it comes back
  if (option && option === nowOf(el) && list.scrollTop !== w.top) return;
  mark(el, option ?? null);
  // the name of the first group is over it
  if (option && option === shownOf(el)[0]) list.scrollTop = 0;
  w.top = list.scrollTop;
}
/** Which commands show: each word that is typed begins a word of it. When none does so, one that has it anywhere. What the app found itself shows as it is. */
function filter(el) {
  const words = plain(inputOf(el).value).split(' ').filter(Boolean), busy = isBusy(el), options = optionsOf(el);
  const mine = options.filter(option => !option.closest('[data-asked], [data-recent]')), begins = option => words.every(word => textOf(option).includes(` ${word}`)), has = option => words.every(word => textOf(option).includes(word));
  const fits = mine.some(begins) ? begins : has;
  for (const option of options) hideIt(option, option.closest('[data-recent]') ? words.length > 0 : !(option.closest('[data-asked]') && !busy || fits(option)));
  for (const group of all(el, '[data-el="group"]')) hideIt(group, !all(group, '[data-el="option"]').some(option => !option.hidden));
  const shown = shownOf(el), w = worldOf(el), now = nowOf(el);
  el.toggleAttribute('data-typed', words.length > 0);
  hideIt(listOf(el), !shown.length); hideIt(named(el, 'wait'), !busy); hideIt(named(el, 'none'), busy || shown.length > 0);
  // the one that is marked stays so while it fits, also when more come in over it, or when the app drew it again: Enter is for what a person sees marked
  point(el, shown.includes(now) ? now : shown.find(option => valueOf(option) === w.at) ?? shown.find(option => !isOff(option)) ?? shown[0]);
  count(el, words.length && !busy ? shown.length : 0);
}
/** How many there are, for one who does not see it: when a person rests, and not for each letter. With none `none` says it. */
function count(el, many) {
  const w = worldOf(el), found = named(el, 'found');
  if (!found || w.many === many) return;
  w.many = many;
  clearTimeout(w.tell);
  w.tell = setTimeout(() => { found.textContent = many ? wordsFor(found, many) ?? '' : ''; }, many ? TELL : 0);
}
function step(el, by) {
  const list = shownOf(el), at = list.indexOf(nowOf(el));
  if (list.length) point(el, list[at < 0 ? (by > 0 ? 0 : list.length - 1) : (at + by + list.length) % list.length]);
}
/** Open it, in code too. Its field is empty, and the focus goes back to what has it now. */
export function show(el, opener) {
  if (el.open) return;
  const input = inputOf(el), w = worldOf(el);
  w.from = [null, document.body].includes(el.getRootNode().activeElement) && [scrollX, scrollY];
  w.place = placeIn(el.getRootNode());
  begin(el, opener);
  el.showModal();
  input.focus();
  if (isControlled(el)) return;
  input.value = ''; w.at = null; mark(el, null);
  set(input, 'aria-expanded', true);
  ask(el);
  filter(el);
}
/** Close it; the focus goes back. */
export function hide(el) {
  if (!el.open) return;
  const root = el.getRootNode();
  el.close();
  // the browser gives it back at once, but not to what the app drew again
  if ([null, document.body].includes(root.activeElement) || el.contains(root.activeElement)) back(el, root);
  stay(el);
}
/** The place in the words is back too. When nothing had the focus the button of the list has it, and the page does not go there. */
function stay(el) { const { from, place } = worldOf(el); place?.(); worldOf(el).place = null; if (from) scrollTo({ left: from[0], top: from[1], behavior: 'instant' }); worldOf(el).from = null; }

const kind = modal(PART, { open: show, close: hide, tells: true });
/** Closed first, with the focus back, and then the command: it can open a dialog or take the focus itself. */
function run(e, el, option, root) {
  const link = option.closest('a[href]');
  if (isOff(option)) return e.preventDefault();
  // a new window for a link: the browser's own, and the list stays
  if (link && (e.ctrlKey || e.metaKey || e.shiftKey)) return;
  if (!isControlled(el)) {
    if (!kind.may(el, { open: false, value: valueOf(option) })) return e.preventDefault();
    const now = drawnAgain(el, root);
    if (now) hide(now);
  }
  const told = el.isConnected ? el : drawnAgain(el, root) ?? root;
  if (!told.dispatchEvent(new CustomEvent('partchange', { bubbles: true, cancelable: true, detail: { value: valueOf(option), item: option } }))) e.preventDefault();
}
/** Is it the key of this one? By its letter, and by its place on a keyboard with other letters. */
const isKey = (e, el) => !!el.dataset.key && !e.altKey && !e.shiftKey && (MAC ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey)
  && (/^[\x21-\x7e]$/.test(e.key) ? e.key.toLowerCase() === el.dataset.key.toLowerCase() : e.code === `Key${el.dataset.key.toUpperCase()}`);

define(PART, {
  sync(el, root) {
    const input = inputOf(el), list = listOf(el), label = named(el, 'label');
    if (!input || !list) return;
    const id = label && idOf(label, root), names = one => { if (id && !one.hasAttribute('aria-label')) give(one, 'aria-labelledby', id); };
    kind.sync(el, root);
    if (label?.localName === 'label') give(label, 'for', idOf(input, root));
    names(el); names(list);
    give(input, 'role', 'combobox'); give(input, 'aria-autocomplete', 'list'); give(input, 'autocomplete', 'off'); give(input, 'enterkeyhint', 'go');
    set(input, 'aria-controls', idOf(list, root)); set(input, 'aria-expanded', el.open);
    give(list, 'role', 'listbox'); give(list, 'tabindex', -1);
    if (named(el, 'said')) give(named(el, 'said'), 'role', 'status');
    for (const group of all(el, '[data-el="group"]')) { const name = named(group, 'name'); give(group, 'role', 'group'); if (name) { give(name, 'role', 'presentation'); give(group, 'aria-labelledby', idOf(name, root)); } }
    for (const option of optionsOf(el)) { give(option, 'role', 'option'); give(option, 'tabindex', -1); }
    if (el.open) filter(el);
  },
  opens(el, root) {
    kind.opens(el);
    for (const one of all(root, `[data-part="${PART}"][data-key]`)) for (const opener of openersOf(one, root)) give(opener, 'aria-keyshortcuts', `${MAC ? 'Meta' : 'Control'}+${one.dataset.key.toUpperCase()}`);
    // the markup says Ctrl, and a Mac has another key for it
    if (MAC) for (const keys of within(el, '[data-el="keys"]')) if (keys.closest(`[data-part="${PART}"], [data-opens]`) && /^Ctrl\b/.test(keys.textContent)) keys.textContent = keys.textContent.replace(/^Ctrl\b/, '⌘');
  },
  gone(el) { const w = worldOf(el); clearTimeout(w.late); clearTimeout(w.tell); w.stop?.abort(); },
  on: {
    ...kind.on,
    keydown(e, root) {
      const { key } = e;
      if (key === 'Enter' && e.repeat && (held || partOf(e, PART))) return e.preventDefault();
      if (!e.repeat) held = false;
      if (e.defaultPrevented || e.isComposing || e.keyCode === 229) return; // 229: Safari, for the key that ends a word of an input method
      const mine = all(root, `[data-part="${PART}"]`).find(one => isKey(e, one));
      if (mine) {
        e.preventDefault(); // the browser has a use for it too
        // under a dialog that waits for an answer nothing opens
        if (e.repeat || !mine.open && [...all(root, 'dialog[open]'), ...e.composedPath().filter(one => one.matches?.('dialog[open]'))].some(isModal)) return;
        const at = root.activeElement, opener = at && at !== document.body ? at : null;
        if (mine.open) return kind.leave(mine);
        if (!kind.may(mine, { open: true, item: opener })) return;
        const now = drawnAgain(mine, root);
        return now ? show(now, opener) : undefined;
      }
      const el = partOf(e, PART);
      if (!el) return;
      if (key === 'Enter') held = true;
      if (e.target !== inputOf(el) || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return kind.on.keydown(e, root);
      if (key === 'Enter') { e.preventDefault(); nowOf(el)?.click(); }
      else if (key === 'ArrowDown' || key === 'ArrowUp') { e.preventDefault(); step(el, key === 'ArrowDown' ? 1 : -1); }
      else kind.on.keydown(e, root);
    },
    keyup(e) { if (e.key === 'Enter') held = false; },
    input(e) {
      const el = partOf(e, PART);
      if (!el || e.target !== inputOf(el)) return;
      worldOf(el).at = null; mark(el, null);
      ask(el, REST);
      if (!isControlled(el)) filter(el);
    },
    // the focus stays in the field
    mousedown(e) { const el = partOf(e, PART); if (el && listOf(el)?.contains(e.target)) e.preventDefault(); },
    click(e, root) {
      const el = partOf(e, PART), option = el && !e.defaultPrevented && e.target.closest('[data-el="option"]');
      if (option) run(e, el, option, root); else kind.on.click(e, root);
    },
    close(e, root) {
      const el = e.target;
      kind.on.close(e, root);
      if (el.dataset?.part !== PART || el.open) return;
      stay(el);
      const w = worldOf(el), input = inputOf(el);
      clearTimeout(w.late); w.stop?.abort(); w.asked = undefined;
      if (isControlled(el)) return;
      count(el, 0); mark(el, null); listOf(el).removeAttribute('aria-busy');
      set(input, 'aria-expanded', false);
    },
  },
});
