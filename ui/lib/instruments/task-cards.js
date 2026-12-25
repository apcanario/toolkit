// Task cards: a list of things to do. Closed, a card says its name, how long it takes, its level and its tags; open, it has its warnings, its steps in order, who does what, and links. Many can be open, and what the finger is on does not move.
// Each card is the disclosure of the library, a native details. The library writes the cards, for they are data; a look draws them, in CSS alone. What is in a card comes into the page when it opens for the first time: with 300 bodies in it, a filter took a third longer.
//   import { fill } from './instruments/task-cards.js'; import { mount } from './core.js'; mount(document);
//   fill(part, { tasks: [{ id, name, length, level: 2, tags, group, text, warnings, steps: [{ text, who, length }], roles: [{ name, does, at }], links: [{ name, href }] }], levels: ['Easy', …], scale: [{ name, about }, …], groups: [{ id, name, role }], words });
//   part.addEventListener('partchange', e => { const { phase, id, on } = e.detail; … });   show(part, ids), open(part, 'soup'), close(part, 'soup'): the app itself
import { define, give, named, send } from '../core.js';
import '../disclosure.js';
import { address, bring, hold, printed, unfold } from './place.js';
import * as rows from './role-rows.js';
import { dataOf, folds, keepFocus, link, make } from './make.js';
import { build, check, mark } from './role-rows.js';

const PART = 'task-cards', CARD = '[data-card] > details';
/** The English words. */
export const WORDS = { ...rows.WORDS, steps: 'Steps', roles: 'Who does what', warning: 'Careful', links: 'Read more' };
const worlds = new WeakMap(); // part -> { tasks: Map, groups: Map, levels, scale, words }
const worldOf = part => { const w = worlds.get(part); if (!w) throw new Error('task-cards: fill() comes first'); return w; };
const rowOf = (part, id) => [...named(part, 'cards').children].find(c => c.dataset.card === String(id));
const foldOf = (part, id) => { const li = rowOf(part, id); if (!li) throw new Error(`task-cards: no card ${id}`); return li.firstElementChild; };
const listed = list => { list.setAttribute('role', 'list'); return list; };

/** The cards. The same call again with other data: what is open stays open, when it is still there. `open`: the ids that are open at the start. */
export function fill(part, { tasks, groups = [], levels = [], scale = [], words = {}, open: first = [] }) {
  const was = worlds.get(part), list = named(part, 'cards'), on = new Set([...was ? opened(part) : [], ...was ? [] : first].map(String));
  const w = { part, tasks: new Map(tasks.map(t => [String(t.id), t])), groups: new Map(groups.map((g, i) => [g.id, { role: i % 6 + 1, ...g }])), levels, scale, words: { ...WORDS, ...words } };
  if (w.tasks.size !== tasks.length) throw new Error('task-cards: two tasks have one id');
  for (const t of tasks) for (const role of t.roles ?? []) check(scale, role.at);
  const rows = tasks.map(t => card(w, t));
  // from here nothing can go wrong: data with a fault leaves all as it was
  worlds.set(part, w);
  keepFocus(part, at => at.closest('[data-card]')?.dataset.card, () => list.replaceChildren(...rows), id => rowOf(part, id)?.firstElementChild.firstElementChild);
  for (const li of list.children) if (on.has(li.dataset.card)) { body(w, li); li.firstElementChild.open = true; }
  wire(part);
}
/** A number from 0 to 7 that is always the same for one id: a look can vary its drawing with it. */
const seed = text => { let h = 7; for (const c of String(text)) h = Math.imul(h, 31) + c.codePointAt(0) | 0; return (h ^ h >>> 9) & 7; };
function card(w, t) {
  const { part, words } = w, group = w.groups.get(t.group), tags = [...group ? [group.name] : [], ...t.tags ?? []], heading = part.dataset.heading;
  const level = t.level ? mark(w.levels, t.level, words) : null, name = make(heading ? `h${heading}` : 'span', { name: '' }, t.name), head = make('summary', {}, make('i', { sign: '' }), name,
    t.length || level ? make('span', { facts: '' }, t.length ? make('span', { length: '' }, t.length) : '', level) : '', tags.length ? make('span', { tags: '' }, ...tags.map((tag, i) => make('span', { tag: '', kind: !!group && !i }, tag))) : '', make('i', { turn: '' }));
  // the words of a summary run into each other in the ear: one line with commas
  head.setAttribute('aria-label', [t.name, t.length, level?.getAttribute('aria-label'), ...tags].filter(Boolean).join(', '));
  // the address names the head and not the row: the browser goes there too, and the focus is on it
  if (part.dataset.address) head.id = `${part.dataset.address}-${t.id}`;
  return make('li', { card: t.id, role: group?.role, seed: seed(t.id) }, make('details', { part: 'disclosure' }, head));
}
/** What is in a card, one time. */
function body(w, li) {
  const fold = li.firstElementChild, t = w.tasks.get(li.dataset.card), { words } = w;
  if (!t || fold.querySelector(':scope > [data-body]')) return;
  const part = (kind, title, inside) => make('div', { [kind]: '' }, make('p', { head: '' }, title), inside);
  fold.append(make('div', { body: '' },
    t.text ? make('p', { text: '' }, t.text) : '',
    ...(t.warnings ?? []).map(text => { const p = make('p', { warning: '' }, make('b', {}, words.warning), ' ', make('span', {}, text)); p.setAttribute('role', 'note'); return p; }),
    t.steps?.length ? part('steps', words.steps, listed(make('ol', {}, ...t.steps.map((s, i) => { const { text, who, length } = s.text ? s : { text: s }; return make('li', { step: '' }, make('b', { number: '' }, i + 1), make('span', { text: '' }, text), who || length ? make('span', { by: '' }, who ? make('span', { who: '' }, who) : '', length ? make('span', { length: '' }, length) : '') : ''); })))) : '',
    t.roles?.length ? part('roles', words.roles, build({ roles: t.roles, scale: w.scale, words }, words.roles)) : '',
    t.links?.length ? part('links', words.links, listed(make('ul', {}, ...t.links.map(l => make('li', {}, link(l.name, l.href)))))) : ''));
}
function turn(w, fold, on) {
  body(w, fold.parentElement);
  fold.open = on;
  // the motion of the way in belongs to a tap: markup that a look moves does not run it again
  delete fold.dataset.opening;
  if (!on) return;
  fold.dataset.opening = '';
  Promise.allSettled(fold.querySelector('[data-body]').getAnimations().map(a => a.finished)).then(() => { delete fold.dataset.opening; });
}
/** Open a card, by the app itself, with no event. near: it comes to the top of the screen and has the focus, as when an address named it. */
export function open(part, id, { near = false } = {}) {
  const w = worldOf(part), fold = foldOf(part, id), head = fold.firstElementChild;
  fold.parentElement.hidden = false;
  if (!near) return hold(part, head, () => turn(w, fold, true));
  bring(part, head, () => turn(w, fold, true));
  head.focus({ preventScroll: true });
}
export function close(part, id) { const w = worldOf(part), fold = foldOf(part, id); hold(part, fold.firstElementChild, () => turn(w, fold, false)); }
/** The ids of the cards that are open. */
export const opened = part => [...named(part, 'cards').children].filter(li => li.firstElementChild.open).map(li => li.dataset.card);
/** Only these cards are in the list, all others are away; null: all. A card that comes back is as it was. */
export function show(part, ids) { const on = ids && new Set([...ids].map(String)); for (const li of named(part, 'cards').children) { const away = !!on && !on.has(li.dataset.card); if (li.hidden !== away) li.hidden = away; } }

/** What the part hears and is asked, also when the app draws first and mounts later, and with data-controlled. */
const wired = new WeakSet();
function wire(part) {
  if (!wired.has(part)) {
    wired.add(part);
    folds(part, CARD, (fold, on, by) => {
      const { id } = worldOf(part).tasks.get(fold.parentElement.dataset.card);
      if (!send(part, { phase: 'open', id, on, by })) return;
      // the app can bring other data in its listener: it is the card of now that opens
      const now = rowOf(part, id)?.firstElementChild;
      if (now) hold(part, now.firstElementChild, () => turn(worldOf(part), now, on));
    });
    // the roles in a card fold their key themselves: the app of the cards hears of cards alone
    named(part, 'cards').addEventListener('partchange', e => e.stopPropagation());
    printed(part, () => { const w = worldOf(part), shown = [...named(part, 'cards').children].filter(li => !li.hidden); for (const li of shown) body(w, li); return unfold(shown.map(li => li.firstElementChild)); });
  }
  if (part.dataset.address) address(part, id => { if (!worldOf(part).tasks.has(id)) return false; open(part, id, { near: true }); return true; });
}

define(PART, {
  sync(part) {
    give(part, 'role', 'group');
    const list = named(part, 'cards'), data = !worlds.has(part) && dataOf(part);
    if (list) give(list, 'role', 'list'); // Safari takes a list with no signs for no list
    if (data) fill(part, data);
    if (worlds.has(part)) wire(part);
  },
});
