// Pick in levels: one thing that stands under others, such as a street in a town in a country. A person goes in level by level, and what is taken at the end goes out with the form.
// It stands in a `field`: label, hint and error are of field.js, and the value is that of a native input that nobody sees. The levels are lists side by side; with no room for all of them one stands there alone, with a way back.
// Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/patterns/treeview/ and combobox/ (the roles, Right and Left, Home, End, first letters). There Right opens and a second Right goes in; here one does both, for the next level is a column of its own. The rule: parts/pick-in-levels.json.
import { all, define, give, idOf, isControlled, isOff, named, partOf, send, set, sync } from './core.js';
import { outside } from './entry.js';
import { hide, isOpen, listens, show } from './hang.js';
import { find, isTyping } from './letters.js';

const PART = 'pick-in-levels', MINE = `[data-part="${PART}"]`, BOX = `${MINE} [data-el="box"]`, LEVEL = '[data-el="level"]', OPTION = '[data-el="option"]', EDGE = 16, WIDE = 220; // px: what hang.js keeps free at the two edges of the window, and a level when a look says nothing
const open = new Map(); // part -> what its open box knows: its box, is that one up, the branches that are open from the first level on, which branch waits for its level, is the focus in it, on which element, and the value of the last option that had it
const said = new WeakMap(); // part -> the words of each value that it had: a value whose level is not there keeps those of the markup
const tries = new WeakMap(); // a level that is on its way -> that try
const partOfBox = box => box.matches?.(BOX) ? box.closest(MINE) : null;
const can = input => !!input && !input.matches(':disabled') && !input.readOnly;
const wordsOf = option => option.textContent.trim().replace(/\s+/g, ' ');
const optionsIn = level => all(level, OPTION).filter(option => !option.hidden);
const optionOf = (el, value) => value ? all(el, OPTION).find(option => option.value === value) : undefined;
/** The level under a branch. An option with none is an end, and that is what one takes. */
const levelOf = (el, value) => all(el, LEVEL).find(level => (level.dataset.of ?? '') === value);
/** The branches from the first level down to an option. */
function wayTo(el, value) {
  const way = [];
  for (let up = optionOf(el, value)?.closest(LEVEL).dataset.of; up && !way.includes(up); up = optionOf(el, up)?.closest(LEVEL).dataset.of) way.unshift(up);
  return way;
}
/** The branches that are open. With data-controlled the app says it, with aria-expanded. */
const wayOf = el => isControlled(el) ? all(el, `${OPTION}[aria-expanded="true"]`).map(option => option.value) : open.get(el)?.way ?? wayTo(el, named(el, 'input').value);
/** The levels that are open, the first one first. */
const levelsOf = (el, way = wayOf(el)) => ['', ...way].map(value => levelOf(el, value)).filter(Boolean);
const nowhere = root => (!root.activeElement || root.activeElement === document.body) && [null, document.body, root.host].includes(document.activeElement);
const hideIt = (one, off) => { if (one && one.hidden !== off) one.hidden = off; };
const write = (one, words) => { if (one && one.textContent !== words) one.textContent = words; };
let held = false; // Enter or Space went down in a box: as long as it is held it presses nothing more, wherever the focus is now
const shared = listens(BOX, box => { const el = partOfBox(box); return !can(named(el, 'input')) || !levelOf(el, '') || !optionsIn(levelOf(el, '')).length; });

/** Is there room for all levels side by side? Asked for all that can come and not for those that are open: so nothing changes its place on the way. */
function isNarrow(el) {
  const parents = new Map(all(el, LEVEL).map(level => [level.dataset.of ?? '', level])), deep = value => { let n = 0; for (let at = value; at && n < parents.size; n++) at = optionOf(el, at)?.closest(LEVEL).dataset.of; return n + 1; };
  const levels = Math.max(+el.dataset.levels || 1, ...[...parents.keys()].map(deep)), wide = parseFloat(getComputedStyle(named(el, 'list')).getPropertyValue('--level-wide')) || WIDE;
  return levels * wide > document.documentElement.clientWidth - EDGE;
}
/** Where one comes in: at the one on the way to the value, or at the first that can be taken. */
function door(el, level = levelsOf(el).at(-1)) {
  const { value } = named(el, 'input'), way = [...wayTo(el, value), value], list = level ? optionsIn(level) : [];
  return list.find(option => option.value && way.includes(option.value)) ?? list.find(option => !isOff(option)) ?? list[0];
}
const stopAt = (el, stop) => { for (const option of all(el, OPTION)) set(option, 'tabindex', option === stop ? 0 : -1); };

/** What the closed field says: the way in quiet words, and the end of it. */
function tell(el) {
  const input = named(el, 'input'), { value } = input, option = optionOf(el, value), [way, last] = ['way', 'last'].map(name => named(el, name)), known = said.get(el) ?? new Map();
  if (!said.has(el)) said.set(el, known);
  if (option) known.set(value, [wayTo(el, value).map(one => `${wordsOf(optionOf(el, one))}${el.dataset.between ?? ','}`).join(' '), wordsOf(option)]);
  // its level is not there yet: the app wrote the words
  else if (value && !known.has(value)) known.set(value, [way?.textContent ?? '', last?.textContent || value]);
  const [before, end] = value ? known.get(value) : ['', ''];
  write(way, before); write(last, end);
  hideIt(named(el, 'empty'), value !== '');
}
function draw(el, root) {
  const { value } = named(el, 'input'), way = wayOf(el), shown = levelsOf(el, way), narrow = isNarrow(el), last = shown.at(-1), chosen = [...wayTo(el, value), value], box = named(el, 'box'), back = named(el, 'back'), under = new Map(all(el, LEVEL).map(level => [level.dataset.of ?? '', level]));
  if (box.hasAttribute('data-one') !== narrow) box.toggleAttribute('data-one', narrow);
  for (const level of under.values()) {
    const at = shown.indexOf(level), head = named(level, 'head');
    give(level, 'role', 'group');
    // a list that scrolls would be a stop of the Tab key of its own
    give(level, 'tabindex', -1);
    if (head && !level.hasAttribute('aria-label')) give(level, 'aria-labelledby', idOf(head, root));
    hideIt(level, at < 0 || narrow && level !== last);
    if (level.hasAttribute('aria-busy') && all(level, OPTION).length) { tries.delete(level); level.removeAttribute('aria-busy'); }
    for (const option of at < 0 ? [] : all(level, OPTION)) {
      const below = under.get(option.value), holds = !!below && chosen.includes(option.value);
      give(option, 'role', 'treeitem');
      set(option, 'aria-level', at + 1);
      if (below) { set(option, 'aria-expanded', way.includes(option.value)); set(option, 'aria-owns', idOf(below, root)); option.removeAttribute('aria-selected'); } else { for (const name of ['aria-expanded', 'aria-owns']) option.removeAttribute(name); set(option, 'aria-selected', value !== '' && option.value === value); }
      if (option.hasAttribute('data-holds') !== holds) option.toggleAttribute('data-holds', holds);
    }
  }
  if (back) { hideIt(back, !narrow || !way.length); write(named(back, 'up'), way.length ? wordsOf(optionOf(el, way.at(-1)) ?? back) : ''); }
  const none = !!last && !all(last, OPTION).length, busy = none && last.getAttribute('aria-busy') === 'true';
  // a tree with nothing in it is none
  hideIt(named(el, 'list'), none && narrow);
  hideIt(named(el, 'wait'), !busy); hideIt(named(el, 'fault'), !none || busy);
}
/** The focus into the last level that is open. While that one is on its way it stays on its branch, or on the way back where the branch is away. */
function land(el, value) {
  const level = levelsOf(el).at(-1), to = value ? optionOf(el, value) : level && door(el, level) || optionOf(el, wayOf(el).at(-1)), back = named(el, 'back');
  const at = to && !to.closest('[hidden]') ? to : back;
  if (to && at === to) stopAt(el, to);
  at?.focus();
}
/** Open these branches and no other. value: the option that gets the focus; with none it is the one where one comes in. */
function go(el, way, root, value) {
  const into = way.at(-1) ?? '', level = levelOf(el, into), item = optionOf(el, into) ?? null, late = !value && level && !all(level, OPTION).length, state = open.get(el);
  if (late && level.getAttribute('aria-busy') === 'true' && state.way.at(-1) === into) return;
  // closed and opened again while it is on its way: the app is asked already
  const detail = { into, way, item }, yes = late && tries.get(level)?.ends || send(el, detail);
  if (!open.has(el)) return; // the app closed it
  if (!yes) { if (isControlled(el)) requestAnimationFrame(() => { if (open.has(el)) land(el, value); }); return; }
  state.way = way; state.waits = late ? into : null;
  // the app brought it at once, or it is asked for already
  if (late && !all(level, OPTION).length && level.getAttribute('aria-busy') !== 'true') {
    const now = { ends: !!detail.until };
    tries.set(level, now);
    set(level, 'aria-busy', true);
    const end = () => { if (tries.get(level) !== now) return; tries.delete(level); set(level, 'aria-busy', false); if (el.isConnected && open.has(el)) draw(el, root); };
    if (detail.until) Promise.resolve(detail.until).then(() => setTimeout(end), end);
  }
  draw(el, root);
  land(el, value);
}
function take(el, option, root) {
  const input = named(el, 'input'), { id } = input, { value } = option, does = input.value !== value && send(el, { value, way: wayTo(el, value), item: option });
  hide(named(el, 'box'));
  if (!does) return;
  input.value = value;
  // the browser says nothing of what a script writes: the field, the form and the app hear it as if it was typed
  const now = () => input.isConnected ? input : id && root.getElementById(id);
  for (const type of ['input', 'change']) now()?.dispatchEvent(new Event(type, { bubbles: true, composed: type === 'input' }));
  // the app drew the part again, and the focus went with the old one
  if (nowhere(root) && now()) named(now().closest(MINE) ?? el, 'opener')?.focus({ preventScroll: true });
}
function press(el, option, root) {
  if (isOff(option) || !can(named(el, 'input'))) return;
  if (levelOf(el, option.value)) go(el, [...above(el, option), option.value], root); else take(el, option, root);
}
/** The branches over an option. */
const above = (el, option) => { const of = option.closest(LEVEL).dataset.of; return of ? [...wayTo(el, of), of] : []; };

let changes;
const heard = new WeakSet();
/** The field writes at the input that it is wrong and what says so, and an app or a fieldset turns it off: nobody sees the input, so the button says it. */
function watch(el, input) {
  changes ??= new MutationObserver(records => { for (const one of new Set(records.flatMap(({ target }) => target.matches('fieldset') ? all(target, MINE) : [target.closest(MINE)]))) if (one?.isConnected && !isControlled(one)) sync(one); });
  const see = (one, attributeFilter) => { if (!heard.has(one)) { heard.add(one); changes.observe(one, { attributes: true, attributeFilter }); } };
  see(input, ['aria-invalid', 'aria-describedby', 'required', 'disabled', 'readonly']);
  for (let set = el.closest('fieldset'); set; set = set.parentElement?.closest('fieldset')) see(set, ['disabled']);
}
const room = () => {
  for (const [el, state] of open) {
    if (!el.isConnected || isControlled(el)) continue;
    const root = el.getRootNode(), had = state.on;
    draw(el, root);
    // the level with the focus is away now
    const at = root.activeElement;
    if (had && (nowhere(root) || at?.closest?.('[hidden]') && el.contains(at))) land(el);
  }
};

define(PART, {
  sync(el, root) {
    const [input, box, button, list] = ['input', 'box', 'opener', 'list'].map(name => named(el, name)), label = el.closest('[data-part="field"]')?.querySelector('[data-el="label"]');
    if (!input || !box || !button || !list) return;
    give(input, 'tabindex', -1); give(input, 'aria-hidden', true); give(input, 'autocomplete', 'off');
    give(list, 'role', 'tree');
    for (const one of [list, button]) if (label && !one.hasAttribute('aria-label')) give(one, 'aria-labelledby', idOf(label, root));
    give(button, 'role', 'combobox'); give(button, 'aria-haspopup', 'tree'); set(button, 'aria-controls', idOf(list, root));
    if (!root.getElementById(button.getAttribute('popovertarget'))) set(button, 'popovertarget', idOf(box, root));
    for (const name of ['aria-invalid', 'aria-describedby']) if (input.hasAttribute(name)) set(button, name, input.getAttribute(name)); else button.removeAttribute(name);
    set(button, 'aria-required', input.required);
    set(button, 'aria-disabled', !can(input));
    if (named(el, 'said')) give(named(el, 'said'), 'role', 'status');
    watch(el, input);
    // drawn again or moved while it was open: the browser closes it and says nothing
    const state = open.get(el);
    if (state && (state.box !== box || state.up && !isOpen(box))) open.delete(el);
    if (open.has(el) && !can(input)) hide(box);
    set(button, 'aria-expanded', open.has(el));
    // a branch that the app took away is open no more
    if (open.has(el)) { const lost = state.way.findIndex(value => !optionOf(el, value) || !levelOf(el, value)); if (lost >= 0) { state.way = state.way.slice(0, lost); state.waits = null; } }
    tell(el);
    draw(el, root);
    if (!open.has(el)) return stopAt(el, door(el));
    // the level that a person waits for is there now: they go in, unless they went elsewhere
    const came = state.waits && levelOf(el, state.waits), at = root.activeElement;
    if (came && all(came, OPTION).length) { const wait = state.waits; state.waits = null; if (state.way.at(-1) === wait && (at === named(el, 'back') || at?.value === wait || nowhere(root))) return land(el); }
    // the app drew the options again, and the one with the focus went
    if (state.on && isOpen(box) && nowhere(root) && (!state.item.isConnected || state.item.closest('[hidden]'))) return land(el, optionOf(el, state.at)?.closest(`${LEVEL}:not([hidden])`) ? state.at : undefined);
    if (!list.contains(at)) stopAt(el, door(el));
  },
  on: {
    ...shared,
    // what is in the form, core.js brings in line itself
    reset({ target }) { setTimeout(() => { for (const el of outside(target, MINE)) if (!isControlled(el)) sync(el); }); },
    change(e) { const el = partOf(e, PART); if (el && !isControlled(el) && e.target === named(el, 'input')) sync(el); },
    beforetoggle(e, root) {
      const el = partOfBox(e.target);
      shared.beforetoggle(e, root);
      if (!el || e.defaultPrevented) return;
      if (e.newState !== 'open') { open.delete(el); if (!open.size) removeEventListener('resize', room); return; }
      if (isOpen(e.target)) return;
      const state = { box: e.target, up: false, way: wayTo(el, named(el, 'input').value), waits: null, on: false, item: null, at: '' };
      open.set(el, state);
      addEventListener('resize', room);
      // the browser opens it right after this. Is it closed by then, the part was moved in the same moment
      setTimeout(() => { state.up = true; if (open.get(el) === state && !isOpen(state.box)) sync(el); });
      if (!isControlled(el)) draw(el, root);
      const first = door(el);
      stopAt(el, first);
      // the browser gives the focus to it as it opens, and to the first one that has the word: "toggle", which takes it away, can come after the next opening
      for (const option of all(el, `${OPTION}[autofocus]`)) option.removeAttribute('autofocus');
      first?.setAttribute('autofocus', '');
    },
    toggle(e, root) {
      shared.toggle(e, root);
      const el = partOfBox(e.target);
      if (!el) return;
      for (const option of all(el, `${OPTION}[autofocus]`)) option.removeAttribute('autofocus');
      // each level shows the one that is open or chosen in it, when the box has its place
      if (e.newState === 'open') requestAnimationFrame(() => { for (const one of all(el, `${LEVEL}:not([hidden]) :is([aria-expanded="true"], [aria-selected="true"])`)) one.scrollIntoView({ block: 'nearest' }); });
    },
    focusin(e) {
      const el = partOf(e, PART), option = el && e.target.closest(OPTION), state = el && open.get(el);
      // the name of the field, a list of errors and the browser itself go to the input
      if (el && e.target === named(el, 'input')) return named(el, 'opener')?.focus();
      if (state) { state.on = named(el, 'box').contains(e.target); state.item = e.target; if (option) state.at = option.value; }
      if (option) stopAt(el, option);
    },
    click(e, root) {
      shared.click(e, root);
      const el = partOf(e, PART);
      if (!el || e.defaultPrevented) return;
      const option = e.target.closest(OPTION), way = wayOf(el);
      if (option) press(el, option, root); else if (e.target.closest('[data-el="back"]') && way.length) go(el, way.slice(0, -1), root, way.at(-1));
    },
    keydown(e, root) {
      const el = partOf(e, PART), pressing = e.key === 'Enter' || e.key === ' ';
      if (pressing && !e.repeat) held = false; else if (pressing && held) return e.preventDefault();
      if (!el || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey) return;
      const option = e.target.closest(OPTION), { key } = e;
      if (named(el, 'opener') === e.target) { if ((key === 'ArrowDown' || key === 'ArrowUp') && !e.shiftKey) { e.preventDefault(); if (!open.has(el)) show(named(el, 'box'), e.target); } return; }
      if (e.altKey || e.shiftKey && (!option || key.length > 1)) return;
      const [ahead, back] = getComputedStyle(el).direction === 'rtl' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'], over = option ? above(el, option) : wayOf(el);
      if (key === back && over.length && named(el, 'box').contains(e.target)) { e.preventDefault(); return go(el, over.slice(0, -1), root, over.at(-1)); }
      if (pressing && !(key === ' ' && isTyping(el, e.timeStamp))) { if (e.repeat) e.preventDefault(); else held = named(el, 'box').contains(e.target); return; }
      if (!option) return;
      const list = optionsIn(option.closest(LEVEL)), at = list.indexOf(option);
      if (key === ahead) { if (levelOf(el, option.value)) press(el, option, root); }
      else if (key.length === 1) (find(el, list, at, key, e.timeStamp, wordsOf) ?? option).focus();
      else { const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: list.length - 1 }[key]; if (to === undefined) return; list[to]?.focus(); }
      e.preventDefault();
    },
  },
  gone(el) { open.delete(el); if (!open.size) removeEventListener('resize', room); },
});
