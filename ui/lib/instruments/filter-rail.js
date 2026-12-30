// The filter rail: a row of small marks, one for each group, on or off. A tap opens a list: a pressed button for each group with its count, one for all of them that turns into none, and more sections under it.
// What is chosen is told by one event with the full set, whatever was tapped. The app puts it on its data and stores it.
// The list is a native popover: a tap outside, Escape and the way back of the phone close it, and the browser says that it is open. A section works as the part `choice` with data-many does, with the same code of core.js: each button is a tab stop, and the arrows go from one to the next.
//   import { fill, set } from './instruments/filter-rail.js'; import { mount } from './core.js'; mount(document);
//   fill(part, { sections: [{ id: 'groups', name: 'Beds', items: [{ id, name, role, count }] }, { id: 'order', name: 'Order', kind: 'order', items: [{ id, name, ways: ['A to Z', 'Z to A'] }] }], set, words });
//   part.addEventListener('partchange', e => store(e.detail.set));      { groups: ['trees', …], order: { id: 'name', way: 0 } }
import { all, arrows, define, give, isOff, named, partOf, send, set as put, write } from '../core.js';

const PART = 'filter-rail', GAP = 6, EDGE = 12; // px from the rail to its list, and from the list to the edge of the window
/** The English words. {on} and {all} are numbers, {name} is that of the section. */
export const WORDS = { rail: 'Filter, {on} of {all}', count: '{on} of {all}', every: 'All {all}', all: 'All', none: 'None', which: '{word}, {name}' };
const rails = new WeakMap(), heard = new WeakSet(); // part -> { sections, set, words }
const said = (text, by) => text.replace(/\{(\w+)\}/g, (_, k) => by[k] ?? '');
const make = (tag, data = {}, text) => { const el = document.createElement(tag); if (tag === 'button') el.type = 'button'; Object.assign(el.dataset, data); if (text !== undefined) el.textContent = text; return el; };
// a look has six colours and six signs: the seventh group has the first one again, and its name says which it is
const colour = i => i % 6 + 1;
const isOrder = section => section.kind === 'order';
const railOf = part => { const w = rails.get(part); if (!w) throw new Error('filter-rail: fill() comes first'); return w; };

/** A set with all that it leaves out: a section that it does not name has all of its items on; what is not there is left out. */
function whole(w, some = {}) {
  return Object.fromEntries(w.sections.map(s => {
    const own = some[s.id] ?? w.set?.[s.id];
    if (isOrder(s)) { const one = s.items.find(i => i.id === own?.id) ?? s.items[0]; return [s.id, { id: one?.id ?? null, way: own?.id === one?.id && own?.way ? 1 : 0 }]; }
    const on = own && new Set(own);
    return [s.id, s.items.filter(i => !on || on.has(i.id)).map(i => i.id)];
  }));
}
/** The sections, their items and their first set. The same call again brings other data, and what is chosen stays where the app says no other set. */
export function fill(part, { sections, set: some, words = {} }) {
  begin(part);
  const held = holds(part), list = named(part, 'list'), marks = named(part, 'marks'), was = rails.get(part), w = { sections, words: { ...WORDS, ...words }, set: {} };
  // what a person put away stays away; what was not there before is on
  for (const s of sections) { const old = was?.sections.find(o => o.id === s.id), had = old && new Set(old.items.map(i => i.id)); if (old) w.set[s.id] = isOrder(s) ? was.set[s.id] : s.items.filter(i => !had.has(i.id) || was.set[s.id].includes(i.id)).map(i => i.id); }
  w.set = whole(w, some);
  rails.set(part, w);
  marks.replaceChildren(...(sections[0]?.items ?? []).map((item, i) => make('i', { role: item.role ?? colour(i) })));
  list.replaceChildren(...sections.map(s => {
    const box = make('div', { section: s.id }), head = make('div', { head: '' }), name = make('p', { name: '' }, s.name);
    head.append(name);
    if (!isOrder(s)) head.append(make('button', { all: s.id }, w.words.all));
    const items = make('div', { items: isOrder(s) ? 'order' : 'many' });
    items.setAttribute('role', 'group'); items.setAttribute('aria-label', s.name);
    items.append(...s.items.map((item, i) => {
      // a colour is of a group: an item of another section has one only when the app gives it
      const role = item.role ?? (s === sections[0] ? colour(i) : null), b = make('button', { item: '', ...role && { role }, ...item.state && { state: item.state } });
      b.value = item.id;
      b.append(make('i', {}), make('span', {}, item.name));
      if (isOrder(s)) b.append(make('em', {}, item.ways?.[0] ?? '')); else if (item.count !== undefined) b.append(make('b', {}, String(item.count)));
      return b;
    }));
    box.append(head, items);
    return box;
  }));
  drawn(part, w);
  // new counts while a person is in the list: the focus is on the same row again
  if (held) (all(list, 'button').find(b => rowOf(b) === held) ?? list.querySelector('button') ?? named(part, 'rail')).focus({ preventScroll: true });
}
/** The row or the "all" that has the focus, as a word: its section and what it is there. */
const rowOf = b => [b.closest('[data-section]').dataset.section, 'all' in b.dataset ? '' : `=${b.value}`].join();
const holds = part => { const at = part.getRootNode().activeElement, b = at && named(part, 'list').contains(at) && at.closest('[data-section] button'); return b ? rowOf(b) : null; };
/** What is on, in the markup. */
function drawn(part, w) {
  const list = named(part, 'list'), first = w.sections[0], own = isOrder(first ?? {}) ? null : new Set(w.set[first?.id] ?? []), by = { on: own?.size ?? 0, all: first?.items.length ?? 0 };
  [...named(part, 'marks').children].forEach((mark, i) => mark.toggleAttribute('data-on', !!own?.has(first.items[i].id)));
  write(named(part, 'count'), said(by.on === by.all ? w.words.every : w.words.count, by));
  put(named(part, 'rail'), 'aria-label', said(w.words.rail, by));
  for (const s of w.sections) {
    const box = list.querySelector(`[data-section="${CSS.escape(s.id)}"]`), now = w.set[s.id], buttons = all(box, '[data-item]');
    s.items.forEach((item, i) => {
      const on = isOrder(s) ? now.id === item.id : now.includes(item.id);
      put(buttons[i], 'aria-pressed', on);
      if (!isOrder(s)) return;
      const way = on ? now.way : 0;
      put(buttons[i], 'data-way', way);
      write(buttons[i].querySelector('em'), item.ways?.[way] ?? '');
    });
    const every = box.querySelector('[data-all]');
    if (!every) continue;
    const word = now.length === s.items.length ? w.words.none : w.words.all;
    write(every, word);
    put(every, 'aria-label', said(w.words.which, { word, name: s.name }));
  }
}
/** What a hand asks for: the app hears the full set, and can refuse it. It may also bring other data while it hears: then the set goes on those, and what is new there stays on. */
function ask(part, w, section, value) {
  if (!send(part, { phase: 'set', section: section.id, set: structuredClone({ ...w.set, [section.id]: value }) })) return;
  const now = rails.get(part), had = new Set(section.items.map(i => i.id));
  now.set = whole(now, { [section.id]: now === w || isOrder(section) ? value : [...value, ...(now.set[section.id] ?? []).filter(id => !had.has(id))] });
  drawn(part, now);
}
/** What is on, by the app itself: a part of a set is enough. No event. */
export function set(part, some) { const w = railOf(part); w.set = whole(w, some); drawn(part, w); }
/** The full set of now. */
export const chosen = part => structuredClone(railOf(part).set);
/** Close the list: for an app whose way back is its own. */
export function close(part) { const list = named(part, 'list'); if (list.matches(':popover-open')) list.hidePopover(); }

/** The list stands at the rail, under it or over it, and in the window. It is over the page, so its place is that of the window. While it is open it keeps its side. */
function stand(part, first) {
  const list = named(part, 'list'), r = named(part, 'rail').getBoundingClientRect(), high = innerHeight, wide = document.documentElement.clientWidth, low = high - r.bottom, under = first ? low >= Math.min(320, r.top) : list.style.bottom === 'auto', own = Math.min(320, wide - 2 * EDGE);
  Object.assign(list.style, { left: `${Math.max(EDGE, Math.min(r.left + r.width / 2 - own / 2, wide - EDGE - own))}px`, width: `${own}px`, maxHeight: `${Math.max(120, (under ? low : r.top) - GAP - EDGE)}px`, top: under ? `${r.bottom + GAP}px` : 'auto', bottom: under ? 'auto' : `${high - r.top + GAP}px` });
}
const open = new Set(), follow = () => { for (const part of open) stand(part); };
const hear = () => { for (const type of ['scroll', 'resize']) open.size ? addEventListener(type, follow, { passive: true, capture: true }) : removeEventListener(type, follow, { capture: true }); };
// a list that goes out of the page with its part is closed by the browser with no event
const gone = globalThis.ResizeObserver && new ResizeObserver(seen => { for (const { target } of seen) if (!target.matches(':popover-open')) shut(target.closest(`[data-part="${PART}"]`), target); });
// a rail that has left the window, or the box that scrolls round it, takes its list with it: a list with no rail covers what a person scrolled to
const left = globalThis.IntersectionObserver && new IntersectionObserver(seen => { for (const { target, isIntersecting } of seen) if (!isIntersecting) { const part = target.closest(`[data-part="${PART}"]`); if (open.has(part)) close(part); } });
function shut(part, list) { if (part) left.unobserve(named(part, 'rail'));  gone.unobserve(list); part?.removeAttribute('data-open'); open.delete(part); hear(); }

/** The list hangs on the rail. mount() does it, and fill() where the app draws the state itself (data-controlled). */
function begin(part) {
  const rail = named(part, 'rail'), list = named(part, 'list');
  if (!rail || !list) return;
  give(list, 'popover', 'auto'); give(list, 'role', 'group');
  if (rail.popoverTargetElement !== list) rail.popoverTargetElement = list;
  if (heard.has(part)) return;
  heard.add(part);
  list.addEventListener('beforetoggle', e => {
    const on = e.newState === 'open';
    if (on) { part.setAttribute('data-open', ''); stand(part, true); open.add(part); hear(); gone.observe(list); left.observe(rail); } else shut(part, list);
    // in a shadow root the browser does not give the focus back itself
    if (!on && list.contains(part.getRootNode().activeElement)) rail.focus({ preventScroll: true });
  });
}
define(PART, {
  sync(part) {
    begin(part);
    // small data can stand in the markup
    const data = named(part, 'data');
    if (data && !rails.has(part)) fill(part, JSON.parse(data.textContent));
  },
  on: {
    click(e) {
      const part = partOf(e, PART), w = rails.get(part), every = w && e.target.closest('[data-all]'), one = w && e.target.closest('[data-item]'), own = (every ?? one)?.closest('[data-section]').dataset.section, s = own !== undefined && w.sections.find(s => String(s.id) === own);
      if (every) ask(part, w, s, w.set[s.id].length === s.items.length ? [] : s.items.map(i => i.id));
      if (!one || isOff(one)) return;
      const item = s.items.find(i => String(i.id) === one.value), now = w.set[s.id];
      // the order that is on already turns round
      if (isOrder(s)) ask(part, w, s, { id: item.id, way: now.id === item.id && item.ways?.length > 1 ? 1 - now.way : 0 });
      else ask(part, w, s, s.items.map(i => i.id).filter(i => i === item.id ? !now.includes(i) : now.includes(i)));
    },
    keydown(e, root) { const group = partOf(e, PART) && e.target.closest?.('[data-items]'); if (group) arrows(e, group, root, { items: '[data-item]', state: 'aria-pressed', many: true, upDown: true }); },
  },
});
