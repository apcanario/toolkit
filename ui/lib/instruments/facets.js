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
import { folds, make, said } from './role-rows.js';

const PART = 'facets', WIDE = 680, OPEN = 4, TYPING = 120; // px of the part from which the groups stand beside the list; groups that are open at the start when there are more; ms after the last letter
/** The English words. {n}, {all}, {group}, {name} and {on} are filled in; one and other are the plural of the language. */
export const WORDS = {
  lang: 'en', left: { one: '{n} of {all}', other: '{n} of {all}' }, none: 'Nothing fits. Take one of these away.', any: 'Any', item: '{name}, {n}', empty: '{name}, nothing left with it', off: 'Take away {group}: {name}', found: '“{name}”',
  opener: { none: 'Filter', one: 'Filter, {on} on', other: 'Filter, {on} on' }, see: { zero: 'Nothing to show', one: 'Show {n}', other: 'Show {n}' }, clear: 'Clear all', count: 'Counting',
};
const worlds = new WeakMap(); // part -> { groups, items, all, state, left, counts, ids, words, … }
const worldOf = part => { const w = worlds.get(part); if (!w) throw new Error('facets: fill() comes first'); return w; };
const list = v => v === undefined || v === null ? [] : Array.isArray(v) ? v : [v];
// without its accents and in small letters: a search for "pure" finds "Purée"
const plain = text => String(text).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

// ---- the state: { level: ['easy', 'hard'], q: 'soup' }. A group with nothing on is not in it ----
/** What of a state is true for these groups: no group and no choice that is not there, no choice two times, one choice in a group that takes one. */
function clean(groups, state = {}) {
  const out = {};
  for (const g of groups) {
    const given = state[g.id];
    if (g.search) { const text = typeof given === 'string' ? given.trim() : ''; if (text) out[g.id] = text; continue; }
    const on = new Set(list(given).map(String)), own = g.choices.map(c => String(c.id)).filter(id => on.has(id));
    if (own.length) out[g.id] = g.one ? own.slice(0, 1) : own;
  }
  return out;
}
/** A state as the words of an address: level=easy&level=hard&q=soup. The same state gives the same words. */
export const write = state => { const out = new URLSearchParams(); for (const [id, on] of Object.entries(state)) for (const v of list(on)) out.append(id, v); return out.toString(); };
/** The state in the words of an address. What the groups do not have is left away. */
export function read(groups, text) {
  const from = new URLSearchParams(text.replace(/^[?#]/, ''));
  return clean(groups, Object.fromEntries(groups.map(g => [g.id, g.search ? from.get(g.id) ?? '' : from.getAll(g.id)])));
}
export const state = part => structuredClone(worldOf(part).state);

// ---- the counts ----
/** The things of a state, and for each choice how many are left with it: with all other groups as they are. In a group of which several can be on, one of them is enough; with `every` a thing has all of them. */
function counted(w, now) {
  const { groups, items } = w, ids = [], counts = Object.fromEntries(groups.filter(g => !g.search).map(g => [g.id, { '': 0 }])), asked = groups.map(g => g.search ? plain(now[g.id] ?? '').split(/\s+/).filter(Boolean) : list(now[g.id]));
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
export function fill(part, { groups, items, state: first, words = {}, counts, left, all }) {
  const was = worlds.get(part), w = { part, groups, words: { ...WORDS, ...words }, items: items?.map(item => ({ id: item.id, has: groups.map(g => list(item.in?.[g.id]).map(String)), text: plain([item.text ?? '', item.name ?? ''].join(' ')) })), wide: was?.wide ?? false, late: 0 };
  clearTimeout(was?.late);
  w.rule = new Intl.PluralRules(w.words.lang);
  w.state = clean(groups, first ?? was?.state);
  Object.assign(w, w.items ? counted(w, w.state) : { counts: counts ?? {}, left, all });
  worlds.set(part, w);
  wire(part);
  const box = named(part, 'groups'), many = groups.length > OPEN;
  box.replaceChildren(...groups.map((g, i) => {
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
  }));
  paint(w);
}
const plural = (w, forms, n, by = {}) => said(forms[n ? w.rule.select(n) : 'zero'] ?? forms.other, { n: new Intl.NumberFormat(w.words.lang).format(n), ...by });
const nameOf = (w, g, id) => g.choices.find(c => String(c.id) === id).name;
const say = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
/** The page in line with the state. Only what is new is written: 60 choices change with each tap. */
function paint(w) {
  const { part, state: now, words } = w, on = [];
  for (const g of w.groups) {
    const box = named(part, 'groups').querySelector(`[data-group="${CSS.escape(g.id)}"]`);
    if (g.search) { const input = box.querySelector('input'), text = now[g.id] ?? ''; if (input.value.trim() !== text) input.value = text; if (text) on.push([g, null, said(words.found, { name: text })]); continue; }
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
  say(line, waits ? words.count : left ? plural(w, words.left, left, { all: new Intl.NumberFormat(words.lang).format(w.all ?? left) }) : words.none);
  if (close) say(close, waits ? words.count : plural(w, words.see, left));
  if (opener) { say(opener, words.opener.none); set(opener, 'data-on', on.length); set(opener, 'aria-label', said(on.length ? words.opener[w.rule.select(on.length)] ?? words.opener.other : words.opener.none, { on: on.length })); }
  if (clear) { say(clear, words.clear); if (clear.disabled !== !on.length) clear.disabled = !on.length; }
}
function chips(w, on) {
  const box = named(w.part, 'chips'), keyOf = ([g, id]) => `${g.id}\n${id ?? ''}`, there = new Map([...box.children].filter(li => li.dataset.chip).map(li => [li.dataset.chip, li]));
  const want = on.map(one => {
    const li = there.get(keyOf(one)) ?? make('li', { chip: keyOf(one) }, make('button', { off: '' }, make('span'), make('i', { cross: '' }))), b = li.firstElementChild;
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
function change(w, next, what) {
  const { part } = w, now = clean(w.groups, next), sum = w.items ? counted(w, now) : { left: undefined, ids: undefined };
  if (write(now) === write(w.state)) return false;
  w.fresh = null;
  if (!send(part, { phase: 'change', state: structuredClone(now), left: sum.left, ids: sum.ids, ...what }) || worlds.get(part) !== w) { if (worlds.get(part) === w) paint(w); return false; }
  Object.assign(w, sum, w.fresh);
  w.state = now;
  paint(w);
  return true;
}
/** The whole state, by the app itself, with no event: an address that changed. */
export function choose(part, next) { const w = worldOf(part); w.state = clean(w.groups, next); if (w.items) Object.assign(w, counted(w, w.state)); paint(w); }
/** What the app counted: { left, all, counts: { level: { easy: 3 } } }. In the listener of the event, or later: until then the line says that it counts. */
export function count(part, { left, all, counts = {} }) { const w = worldOf(part); w.fresh = { left, all, counts }; Object.assign(w, w.fresh); paint(w); }
/** The ids of what is left, when the part has the things. */
export const ids = part => worldOf(part).ids;

function toggle(w, g, id, by) {
  const own = w.state[g.id] ?? [], on = id !== '' && !own.includes(id), next = !id ? [] : g.one ? [id] : on ? [...own, id] : own.filter(x => x !== id);
  return change(w, { ...w.state, [g.id]: next }, { group: g.id, choice: id || null, on: on || !!g.one && id !== '', by });
}
function typed(w, input, by) {
  clearTimeout(w.late);
  const id = input.closest('[data-group]').dataset.group;
  change(w, { ...w.state, [id]: input.value }, { group: id, choice: null, on: !!input.value.trim(), by });
}
// ---- narrow: a sheet; wide: beside the list. The groups are the same elements in both ----
function lay(part, wide) {
  const w = worlds.get(part), box = named(part, 'groups'), sheet = named(part, 'sheet'), side = named(part, 'side');
  if (!w || !box || !side || w.wide === wide && box.parentElement === (wide ? side : sheet)) return;
  const at = part.getRootNode().activeElement, kept = box.contains(at) ? at : null;
  w.wide = wide;
  part.toggleAttribute('data-wide', wide);
  if (wide) { if (sheet.open) sheet.close(); side.append(box); } else sheet.insertBefore(box, named(sheet, 'foot'));
  kept?.focus({ preventScroll: true });
}
const eyes = new ResizeObserver(all => { for (const { target, contentRect } of all) lay(target, contentRect.width >= (Number(target.dataset.wideFrom) || WIDE)); });
const wired = new WeakSet();
/** What the part hears of the parts in it, one time for each part. */
function wire(part) {
  if (wired.has(part)) return;
  wired.add(part);
  eyes.observe(part);
  part.addEventListener('click', e => { const w = worlds.get(part); if (w) w.hand = e.detail > 0; }, true);
  folds(part, 'details[data-group]', (el, on) => { el.open = on; });
  const sheet = named(part, 'sheet');
  // the choice inside asks first; the app hears only the event of the whole filter
  part.addEventListener('partchange', e => {
    const box = e.target.closest('[data-group]'), w = worlds.get(part);
    if (e.target === sheet) return e.stopPropagation();
    if (e.target === part || !box || e.target.dataset.part !== 'choice') return;
    e.stopPropagation(); e.preventDefault();
    toggle(w, w.groups.find(g => g.id === box.dataset.group), e.detail.value, w.hand ? 'hand' : 'key');
  }, true);
}

define(PART, {
  sync(part, root) {
    give(part, 'role', 'group');
    const data = named(part, 'data'), opener = named(part, 'opener'), sheet = named(part, 'sheet');
    if (!named(part, 'groups')) return;
    if (data && !worlds.has(part)) fill(part, JSON.parse(data.textContent));
    if (opener && sheet && !opener.dataset.opens) { opener.dataset.opens = idOf(sheet, root); sync(opener); }
  },
  on: {
    click(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), w = worlds.get(part), button = e.target.closest?.('button');
      if (!w || !button) return;
      const by = e.detail ? 'hand' : 'key';
      if (button.hasAttribute('data-off')) {
        const li = button.parentElement, [group, id] = li.dataset.chip.split('\n'), g = w.groups.find(x => x.id === group), next = li.nextElementSibling?.dataset.chip ? li.nextElementSibling : li.previousElementSibling, had = part.getRootNode().activeElement === button;
        if (g.search ? change(w, { ...w.state, [group]: '' }, { group, choice: null, on: false, by }) : toggle(w, g, id, by)) if (had) (next?.firstElementChild ?? rest0(w)).focus();
      } else if (button.hasAttribute('data-clear') || button === named(part, 'clear')) { if (change(w, {}, { group: null, choice: null, on: false, by }) && !button.checkVisibility() || button.disabled) rest0(w).focus(); }
    },
    input(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), w = worlds.get(part);
      if (!w || !e.target.hasAttribute('data-search') || e.isComposing) return;
      clearTimeout(w.late);
      w.late = setTimeout(typed, TYPING, w, e.target, 'key');
    },
    keydown(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), w = worlds.get(part);
      if (!w || !e.target.hasAttribute?.('data-search') || e.key !== 'Enter' || e.isComposing) return;
      e.preventDefault();
      typed(w, e.target, 'key');
      const sheet = named(part, 'sheet');
      if (sheet?.open && w.left) sheet.close();
    },
  },
});
/** Where the focus goes when what had it is gone: the button of the sheet, or the first thing beside the list. */
function rest0(w) { const sheet = named(w.part, 'sheet'), box = named(w.part, 'groups'); return sheet?.open || w.wide ? box.querySelector('summary, input') : named(w.part, 'opener'); }
