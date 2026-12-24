// The full filter: several groups at once, each with its choices, and at each choice how many things are left with it. What is on stands as chips over the list; a tap takes one away. In a narrow place the groups are in a sheet, in a wide one beside the list.
// It is made of the parts of the library: choice for the items, disclosure for a group, sheet for the narrow place. The app hears one event with the whole state, before the change.
//   import { fill, read, write } from './instruments/facets.js'; import { mount } from './core.js'; mount(document);
//   fill(part, { groups: [{ id: 'level', name: 'Level', choices: [{ id, name }] }, { id: 'q', name: 'Search', search: true }], items: [{ id, in: { level: 'easy', tags: ['a', 'b'] }, text }], state: read(groups, location.search), words });
//   part.addEventListener('partchange', e => { const { phase, state, ids, left } = e.detail; … });
// With `items` the part counts. An app that counts itself leaves them away and calls count(part, { left, all, counts }) in its listener, or later.
import { define, give, idOf, named, send, set, sync } from '../core.js';
import '../choice.js';
import '../disclosure.js';
import '../sheet.js';
import { dataOf, folds, keepFocus, make, said } from './role-rows.js';

const PART = 'facets', WIDE = 680, OPEN = 4, TYPING = 120; // px of the part from which the groups stand beside the list; groups that are open at the start when there are more; ms after the last letter
/** The English words. {n}, {all}, {group}, {name} and {on} are filled in; one and other are the plural of the language. */
export const WORDS = {
  lang: 'en', left: { one: '{n} of {all}', other: '{n} of {all}' }, none: 'Nothing fits. Take one of these away.', blank: 'There is nothing here', any: 'Any', item: '{name}, {n}', empty: '{name}, nothing left with it', off: 'Take away {group}: {name}', found: '“{name}”',
  opener: { none: 'Filter', one: 'Filter, {on} on', other: 'Filter, {on} on' }, see: { zero: 'Nothing to show', one: 'Show {n}', other: 'Show {n}' }, clear: 'Clear all', count: 'Counting',
};
const worlds = new WeakMap(); // part -> { groups, items, all, state, left, counts, ids, words, … }
const worldOf = part => { const w = worlds.get(part); if (!w) throw new Error('facets: fill() comes first'); return w; };
const listOf = v => v === undefined || v === null ? [] : Array.isArray(v) ? v : [v];
// without its accents and in small letters: a search for "pure" finds "Purée"
const plain = text => String(text).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

// ---- the state: { level: ['easy', 'hard'], q: 'soup' }. A group with nothing on is not in it ----
/** What of a state is true for these groups: no group and no choice that is not there, no choice two times, one choice in a group that takes one. */
function clean(groups, state = {}) {
  const out = {};
  for (const g of groups) {
    const given = state[g.id];
    if (g.search) { const text = typeof given === 'string' ? given.trim() : ''; if (text) out[g.id] = text; continue; }
    const on = new Set(listOf(given).map(String)), own = g.choices.map(c => String(c.id)).filter(id => on.has(id));
    if (own.length) out[g.id] = g.one ? own.slice(0, 1) : own;
  }
  return out;
}
/** A state as the words of an address: level=easy&level=hard&q=soup. The same state gives the same words. */
export const write = state => { const out = new URLSearchParams(); for (const [id, on] of Object.entries(state)) for (const v of listOf(on)) out.append(id, v); return out.toString(); };
/** The state in the words of an address. What the groups do not have is left away. */
export function read(groups, text) {
  const from = new URLSearchParams(text.replace(/^[?#]/, ''));
  return clean(groups, Object.fromEntries(groups.map(g => [g.id, g.search ? from.get(g.id) ?? '' : from.getAll(g.id)])));
}
export const state = part => structuredClone(worldOf(part).state);

// ---- the counts ----
/** The things of a state, and for each choice how many are left with it: with all other groups as they are. In a group of which several can be on, one of them is enough; with `every` a thing has all of them. */
function counted(w, now) {
  const { groups, items } = w, ids = [], counts = Object.fromEntries(groups.filter(g => !g.search).map(g => [g.id, { '': 0 }])), asked = groups.map(g => g.search ? plain(now[g.id] ?? '').split(/\s+/).filter(Boolean) : listOf(now[g.id]));
  for (const c of groups) for (const { id } of c.choices ?? []) counts[c.id][id] = 0;
  for (const item of items) {
    let missed = 0, where = -1;
    for (let i = 0; i < groups.length && missed < 2; i++) {
      const want = asked[i];
      if (!want.length) continue;
      const g = groups[i], fits = g.search ? want.every(word => item.text.includes(word)) : g.every ? want.every(id => item.has[i].includes(id)) : want.some(id => item.has[i].includes(id));
      if (!fits) { missed++; where = i; }
    }
    if (missed > 1) continue;
    if (!missed) ids.push(item.id);
    // a thing that only one group sends away counts in that group: it comes back with another choice there
    for (let i = missed ? where : 0; i < (missed ? where + 1 : groups.length); i++) {
      const g = groups[i];
      if (g.search || missed && g.every) continue;
      const own = counts[g.id];
      own['']++;
      for (const id of item.has[i]) if (id in own) own[id]++;
    }
  }
  return { ids, left: ids.length, all: items.length, counts };
}

// ---- what is in the page ----
/** The groups and the things. The same call again with other data keeps what is on, when no `state` is given. */
export function fill(part, { groups: given, items, state: first, words = {}, counts, left, all }) {
  // an id can be a number: in the page and in the state it is a text
  const groups = given.map(g => ({ ...g, id: String(g.id), choices: g.choices?.map(c => ({ ...c, id: String(c.id) })) }));
  const was = worlds.get(part), w = { part, groups, words: { ...WORDS, ...words }, items: items?.map(item => ({ id: item.id, has: groups.map(g => [...new Set(listOf(item.in?.[g.id]).map(String))]), text: plain([item.text ?? '', item.name ?? ''].join(' ')) })), wide: was?.wide ?? false, late: 0, given: !!first };
  clearTimeout(was?.late);
  w.rule = new Intl.PluralRules(w.words.lang);
  w.state = clean(groups, first ?? was?.state);
  Object.assign(w, w.items ? counted(w, w.state) : { counts: counts ?? {}, left, all });
  worlds.set(part, w);
  wire(part);
  const box = named(part, 'groups'), many = groups.length > OPEN;
  keepFocus(part, at => { const group = at.closest('[data-group]')?.dataset.group; return group && [group, at.value]; }, () => box.replaceChildren(...groups.map((g, i) => {
    if (g.search) {
      const input = make('input', { search: '' }), label = make('label', { group: g.id }, make('span', { name: '' }, g.name), input);
      Object.assign(input, { type: 'search', value: w.state[g.id] ?? '', enterKeyHint: 'search', autocomplete: 'off' });
      return label;
    }
    const items = [...g.one ? [{ id: '', name: g.any ?? w.words.any }] : [], ...g.choices].map(c => { const b = make('button', { el: 'item' }, make('span', { name: '' }, c.name), make('span', { count: '' })); b.type = 'button'; b.value = c.id; return b; });
    const choice = make('div', { part: 'choice', ...!g.one && { many: '' } }, ...items), fold = make('details', { part: 'disclosure', group: g.id }, make('summary', {}, make('span', { name: '' }, g.name), make('span', { picked: '' }), make('i', { turn: '' })), choice);
    choice.setAttribute('aria-label', g.name);
    fold.open = !many || i < OPEN - 1 || !!w.state[g.id];
    return fold;
  })), ([group, value]) => { const own = boxOf(w, group); return own?.querySelector('input') ?? [...own?.querySelectorAll('[data-el="item"]') ?? []].find(b => b.value === value) ?? own?.querySelector('summary'); });
  paint(w, true);
}
const plural = (w, forms, n, by = {}) => said(forms[n ? w.rule.select(n) : 'zero'] ?? forms.other, { n: new Intl.NumberFormat(w.words.lang).format(n), ...by });
const nameOf = (w, g, id) => g.choices.find(c => String(c.id) === id).name;
const boxOf = (w, id) => named(w.part, 'groups').querySelector(`[data-group="${CSS.escape(id)}"]`);
const say = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
/** The page in line with the state. Only what is new is written: 60 choices change with each tap. field: the text of a search too; else it is left alone, for a person can be writing in it. */
function paint(w, field = false) {
  const { part, state: now, words } = w, on = [];
  for (const g of w.groups) {
    const box = boxOf(w, g.id);
    if (g.search) { const input = box.querySelector('input'), text = now[g.id] ?? ''; if (field && input.value.trim() !== text) input.value = text; if (text) on.push([g, null, said(words.found, { name: text })]); continue; }
    const own = now[g.id] ?? [], names = own.map(id => nameOf(w, g, id));
    own.forEach((id, i) => on.push([g, id, names[i]]));
    say(box.querySelector('[data-picked]'), names.join(', '));
    for (const b of box.querySelectorAll('[data-el="item"]')) {
      const n = w.counts[g.id]?.[b.value], chosen = b.value ? own.includes(b.value) : !own.length, none = n === 0 && !chosen && !!b.value, name = b.firstElementChild.textContent;
      set(b, g.one ? 'aria-checked' : 'aria-pressed', chosen);
      if (none) set(b, 'aria-disabled', true); else if (b.hasAttribute('aria-disabled')) b.removeAttribute('aria-disabled');
      say(b.lastElementChild, n === undefined ? '' : new Intl.NumberFormat(words.lang).format(n));
      set(b, 'aria-label', n === undefined ? name : said(none ? words.empty : words.item, { name, n }));
    }
  }
  chips(w, on);
  const { left } = w, waits = left === undefined, line = named(part, 'left'), close = named(part, 'close'), opener = named(part, 'opener'), clear = named(part, 'clear');
  part.toggleAttribute('data-none', left === 0);
  if (waits) set(line, 'aria-busy', true); else line.removeAttribute('aria-busy');
  say(line, waits ? words.count : w.all === 0 ? words.blank : left ? plural(w, words.left, left, { all: new Intl.NumberFormat(words.lang).format(w.all ?? left) }) : words.none);
  if (close) say(close, waits ? words.count : plural(w, words.see, left));
  // while the sheet is open a screen reader hears nothing of what is outside it
  say(named(part, 'told'), line.textContent);
  if (opener) { say(opener, words.opener.none); set(opener, 'data-on', on.length); set(opener, 'aria-label', said(on.length ? words.opener[w.rule.select(on.length)] ?? words.opener.other : words.opener.none, { on: on.length })); }
  if (clear) { say(clear, words.clear); if (clear.disabled !== !on.length) clear.disabled = !on.length; }
}
function chips(w, on) {
  const box = named(w.part, 'chips'), keyOf = (...one) => JSON.stringify(one), there = new Map([...box.children].filter(li => 'chip' in li.dataset).map(li => [keyOf(li.dataset.chip, li.dataset.choice), li]));
  give(box, 'role', 'list');
  const want = on.map(one => {
    const [g, id] = one, li = there.get(keyOf(g.id, id ?? '')) ?? make('li', { chip: g.id, choice: id ?? '' }, make('button', { off: '' }, make('span'), make('i', { cross: '' }))), b = li.firstElementChild;
    b.type = 'button'; say(b.firstElementChild, one[2]); set(b, 'aria-label', said(w.words.off, { group: one[0].name, name: one[2] }));
    return li;
  });
  let all = box.querySelector('[data-all]');
  if (!all) { all = make('li', { all: '' }, make('button', { clear: '' }, w.words.clear)); all.firstElementChild.type = 'button'; }
  want.push(all);
  if (want.length !== box.children.length || want.some((li, i) => box.children[i] !== li)) box.replaceChildren(...want);
  box.hidden = !on.length;
}

// ---- a change ----
/** What the state is with the words that a person wrote and that were not told yet. */
const written = w => ({ ...w.state, ...Object.fromEntries(w.groups.filter(g => g.search).map(g => [g.id, boxOf(w, g.id).querySelector('input').value])) });
/** What is known of a state before the app counts: nothing, when it is the app that counts. */
const known = (w, state) => w.items ? counted(w, state) : { left: undefined, ids: undefined, counts: {} };
function change(w, next, what, field = false) {
  const { part } = w, now = clean(w.groups, next), sum = known(w, now);
  if (write(now) === write(w.state)) return false;
  Object.assign(w, { fresh: null, next: now, chosen: false });
  const go = send(part, { phase: 'change', state: structuredClone(now), left: sum.left, ids: sum.ids && [...sum.ids], ...what }), on = worlds.get(part), { fresh, chosen } = w;
  Object.assign(w, { fresh: null, next: null });
  if (!go) { if (on === w) paint(w, field); return false; }
  // the app can bring other data in its listener, or another state: that one is newer
  if (on !== w ? on.given : chosen) return true;
  clearTimeout(w.late);
  on.state = clean(on.groups, now);
  Object.assign(on, on === w ? sum : known(on, on.state), on === w ? fresh : null);
  paint(on, field);
  return true;
}
/** The whole state, by the app itself, with no event: an address that changed. */
export function choose(part, state) { const w = worldOf(part); clearTimeout(w.late); w.chosen = true; w.state = clean(w.groups, state); Object.assign(w, known(w, w.state)); paint(w, true); }
/** What the app counted: { left, all, counts: { level: { easy: 3 } }, state }. In the listener of the event, or later: until then the line says that it counts. state: for which state it is; an answer for an old one is left away. */
export function count(part, { left, all, counts = {}, state }) {
  const w = worldOf(part), fresh = { left, all, counts };
  if (state && write(clean(w.groups, state)) !== write(w.next ?? w.state)) return;
  if (w.next) w.fresh = fresh; else { Object.assign(w, fresh); paint(w); }
}
/** The ids of what is left, when the part has the things. */
export const ids = part => worldOf(part).ids?.slice();

function toggle(w, g, id, by) {
  const own = w.state[g.id] ?? [], on = id !== '' && !own.includes(id), next = !id ? [] : g.one ? [id] : on ? [...own, id] : own.filter(x => x !== id);
  return change(w, { ...written(w), [g.id]: next }, { group: g.id, choice: id || null, on: on || !!g.one && id !== '', by });
}
function typed(w, input, by) {
  clearTimeout(w.late);
  const id = input.closest('[data-group]').dataset.group;
  change(w, written(w), { group: id, choice: null, on: !!input.value.trim(), by }, true);
}
// ---- narrow: a sheet; wide: beside the list. The groups are the same elements in both ----
function lay(part, wide) {
  const w = worlds.get(part), box = named(part, 'groups'), sheet = named(part, 'sheet'), side = named(part, 'side');
  if (!w || !box || !side || w.wide === wide && box.parentElement === (wide ? side : sheet)) return;
  const at = part.getRootNode().activeElement, kept = box.contains(at) ? at : null;
  w.wide = wide;
  part.toggleAttribute('data-wide', wide);
  if (wide) { if (sheet.open) sheet.close(); side.append(box); } else sheet.insertBefore(box, named(sheet, 'foot'));
  if (kept) kept.focus({ preventScroll: true }); else if (wide && at && sheet.contains(at)) rest0(w)?.focus({ preventScroll: true });
}
const fits = (part, width) => lay(part, width >= (Number(part.dataset.wideFrom) || WIDE));
// the change makes the part higher or lower: in the call itself a browser says "ResizeObserver loop" as an error of the page, so it comes in the next frame
const eyes = new ResizeObserver(all => requestAnimationFrame(() => { for (const { target, contentRect } of all) if (target.isConnected) fits(target, contentRect.width); }));
const wired = new WeakSet();
/** What the part hears of the parts in it, one time for each part. */
function wire(part) {
  if (wired.has(part)) return;
  wired.add(part);
  // the first time at once: nobody sees the sheet jump to the side
  const style = getComputedStyle(part), inner = part.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  if (inner > 0) fits(part, inner);
  eyes.observe(part);
  let hand = false;
  part.addEventListener('click', e => { hand = e.detail > 0; }, true);
  part.addEventListener('keydown', () => { hand = false; }, true); // an arrow chooses with no click
  folds(part, 'details[data-group]', (el, on) => { el.open = on; });
  const sheet = named(part, 'sheet');
  // the choice inside asks first; the app hears only the event of the whole filter
  part.addEventListener('partchange', e => {
    const box = e.target.closest('[data-group]'), w = worlds.get(part);
    if (e.target === sheet) return e.stopPropagation();
    if (e.target === part || !box || e.target.dataset.part !== 'choice') return;
    e.stopPropagation(); e.preventDefault();
    toggle(w, w.groups.find(g => g.id === box.dataset.group), e.detail.value, hand ? 'hand' : 'key');
  }, true);
}

define(PART, {
  sync(part, root) {
    give(part, 'role', 'group');
    const data = !worlds.has(part) && dataOf(part), opener = named(part, 'opener'), sheet = named(part, 'sheet');
    if (!named(part, 'groups')) return;
    if (data) fill(part, data);
    if (opener && sheet && !opener.dataset.opens) { opener.dataset.opens = idOf(sheet, root); sync(opener); }
    // a page that moves the elements of the part does not know in which place the groups are now
    if (worlds.has(part)) lay(part, worlds.get(part).wide);
  },
  on: {
    click(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), w = worlds.get(part), button = e.target.closest?.('button');
      if (!w || !button) return;
      const by = e.detail ? 'hand' : 'key';
      if (button.hasAttribute('data-off')) {
        const li = button.parentElement, { chip: group, choice: id } = li.dataset, g = w.groups.find(x => x.id === group), next = 'chip' in (li.nextElementSibling?.dataset ?? {}) ? li.nextElementSibling : li.previousElementSibling, had = part.getRootNode().activeElement === button;
        if (g.search ? change(w, { ...written(w), [group]: '' }, { group, choice: null, on: false, by }, true) : toggle(w, g, id, by)) if (had) (next?.firstElementChild ?? rest0(w)).focus();
      } else if (button.hasAttribute('data-clear') || button === named(part, 'clear')) { if (change(w, {}, { group: null, choice: null, on: false, by }, true) && !button.checkVisibility() || button.disabled) rest0(w).focus(); }
    },
    input(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), w = worlds.get(part);
      if (!w || !e.target.hasAttribute('data-search')) return;
      // a phone writes each word as one that is not finished: waiting for its end would be waiting for the next word
      clearTimeout(w.late);
      w.late = setTimeout(typed, TYPING, w, e.target, 'key');
    },
    keydown(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), w = worlds.get(part);
      if (!w || !e.target.hasAttribute?.('data-search') || e.key !== 'Enter' || e.isComposing) return;
      e.preventDefault();
      typed(w, e.target, 'key');
      const sheet = named(part, 'sheet');
      if (sheet?.open && w.left !== 0) sheet.close();
    },
  },
});
/** Where the focus goes when what had it is gone: the button of the sheet, or the first thing beside the list. */
function rest0(w) { const sheet = named(w.part, 'sheet'), box = named(w.part, 'groups'); return sheet?.open || w.wide ? box.querySelector('summary, input') : named(w.part, 'opener'); }
