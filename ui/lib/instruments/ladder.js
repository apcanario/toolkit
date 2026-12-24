// Ladder: stages in an order, as grades, levels or phases. One sees all of them, where one stands, and what the next one asks. A stage opens in its place, one at a time, and from there one goes to the one before and after.
// A stage is done, now, next or later: a form and a word say it, never a colour alone. Only the app says where a person stands: stand(). Each stage is the disclosure of the library, a native details.
//   import { fill, stand } from './instruments/ladder.js'; import { mount } from './core.js'; mount(document);
//   fill(part, { stages: [{ id, name, about, text, asks: ['a word', { text, done, href }], role }], at: 'wheel', words });
//   part.addEventListener('partchange', e => { const { phase, id, on, from } = e.detail; … });   open(part, 'glaze'), close(part): the app itself
import { all, define, give, named, send } from '../core.js';
import '../disclosure.js';
import { address, bring, hold, inView, printed, unfold } from './place.js';
import { dataOf, folds, keepFocus, link, make, said } from './role-rows.js';

const PART = 'ladder';
/** The English words. {n}, {of} and {name} are filled in. */
export const WORDS = { done: 'Done', now: 'You are here', next: 'Next', later: 'Later', here: '{n} of {of}', start: 'Not begun', end: 'This is the last one', asks: 'To reach {name}', met: '{n} of {of} done', ready: 'done', open: 'still to do', before: 'Before: {name}', after: 'After: {name}' };
const worlds = new WeakMap(); // part -> { stages, at, words }
const worldOf = part => { const w = worlds.get(part); if (!w) throw new Error('ladder: fill() comes first'); return w; };
const rowOf = (part, id) => [...named(part, 'stages').children].find(li => li.dataset.stage === String(id));
const stateOf = (i, at) => i < at ? 'done' : i === at ? 'now' : i === at + 1 ? 'next' : 'later';
const listed = list => { list.setAttribute('role', 'list'); return list; };
const askOf = ask => typeof ask === 'string' ? { text: ask } : ask;

/** What a stage asks: each with a box that is empty or done, in words too. */
function asked(w, stage, state) {
  return listed(make('ul', { asks: '' }, ...(stage.asks ?? []).map(askOf).map(({ text, done, href }) => {
    const met = state === 'done' || state === 'now' ? done !== false : !!done, words = href ? link(text, href, { text: '' }) : make('span', { text: '' }, text), sign = make('i', { box: '' });
    sign.setAttribute('role', 'img'); sign.setAttribute('aria-label', met ? w.words.ready : w.words.open);
    return make('li', { ask: met ? 'done' : 'open' }, sign, words);
  })));
}
const metIn = stage => stage.asks.map(askOf).filter(a => a.done).length;
/** The stages, and where one stands: the id of a stage, or null before the first one. The same call again keeps the open stage. */
export function fill(part, { stages, at = null, words = {}, open: first }) {
  const was = worlds.get(part), on = was ? opened(part) : first === undefined ? null : String(first), w = { part, stages, words: { ...WORDS, ...words }, at: place(stages, at) };
  if (new Set(stages.map(s => String(s.id))).size !== stages.length) throw new Error('ladder: two stages have one id');
  worlds.set(part, w);
  redraw(w, on);
  wire(part);
}
function place(stages, id) { if (id === null) return -1; const at = stages.findIndex(s => String(s.id) === String(id)); if (at < 0) throw new Error(`ladder: no stage ${id}`); return at; }
/** All again; the focus stays on its stage, or on the way to the next. */
const redraw = (w, on) => keepFocus(w.part, at => { const row = at.closest('[data-stage]'); return row && [row.dataset.stage, at.dataset.go]; }, () => draw(w, on), ([id, go]) => { const row = rowOf(w.part, id); return row && (go && row.querySelector(`[data-go="${go}"]`) || headOf(row)); });
function draw(w, on) {
  const { part, stages, at, words } = w, here = named(part, 'here'), now = stages[at], next = stages[at + 1];
  if (here) here.replaceChildren(...!stages.length ? [] : [
    make('p', { at: '' }, make('b', {}, now ? now.name : words.start), ' ', make('span', {}, said(words.here, { n: at + 1, of: stages.length }))),
    make('div', { way: '' }, ...stages.map((s, i) => make('i', { is: stateOf(i, at), role: s.role }))),
    next ? make('p', { asking: '' }, make('b', {}, said(words.asks, { name: next.name })), ' ', next.asks?.length ? make('span', {}, said(words.met, { n: metIn(next), of: next.asks.length })) : '') : make('p', { asking: '' }, words.end),
    next?.asks?.length ? asked(w, next, 'next') : '']);
  here?.querySelector('[data-way]')?.setAttribute('aria-hidden', 'true');
  named(part, 'stages').replaceChildren(...stages.map((s, i) => {
    const state = stateOf(i, at), go = (to, way, text) => { if (!to) return ''; const b = make('button', { to: to.id, go: way }, make('i'), make('span', {}, to.name)); b.type = 'button'; b.setAttribute('aria-label', said(text, { name: to.name })); return b; };
    const head = make('summary', {}, make('i', { rung: '' }), make('span', { name: '' }, s.name), make('span', { state: '' }, words[state]), s.about ? make('span', { about: '' }, s.about) : '', make('i', { turn: '' }));
    head.setAttribute('aria-label', [s.name, words[state], s.about].filter(Boolean).join(', '));
    const fold = make('details', { part: 'disclosure' }, head, make('div', { body: '' }, s.text ? make('p', { text: '' }, s.text) : '', s.asks?.length ? asked(w, s, state) : '', make('div', { ways: '' }, go(stages[i - 1], 'before', words.before), go(stages[i + 1], 'after', words.after)))), li = make('li', { stage: s.id, is: state, role: s.role }, fold);
    if (state === 'now') li.setAttribute('aria-current', 'step');
    if (part.dataset.address) head.id = `${part.dataset.address}-${s.id}`;
    fold.open = String(s.id) === on;
    return li;
  }));
}
/** Where one stands now: the app says it, with no event. null: before the first stage. */
export function stand(part, id) { const w = worldOf(part); w.at = place(w.stages, id); hold(part, part, () => redraw(w, opened(part))); }
/** The id of the open stage, or null. */
export const opened = part => [...named(part, 'stages').children].find(li => li.firstElementChild.open)?.dataset.stage ?? null;

const headOf = li => li.firstElementChild.firstElementChild;
/** One is open, all others are closed. */
const only = (part, li, on = true) => { for (const other of named(part, 'stages').children) other.firstElementChild.open = on && other === li; };
/** Open a stage by the app itself, with no event; the others close. It comes to the top of the screen and has the focus. */
export function open(part, id) { worldOf(part); const li = rowOf(part, id); if (!li) throw new Error(`ladder: no stage ${id}`); bring(part, headOf(li), () => only(part, li)); headOf(li).focus({ preventScroll: true }); }
export function close(part) { const id = opened(part); if (id !== null) hold(part, headOf(rowOf(part, id)), () => only(part, null)); }

/** What the part hears and is asked. */
function wire(part) {
  folds(part, '[data-stage] > details', (fold, on, by) => {
    const { id } = worldOf(part).stages.find(s => String(s.id) === fold.parentElement.dataset.stage);
    if (!send(part, { phase: 'open', id, on, by })) return;
    // the app can write where one stands in its listener: it is the stage of now that opens
    const li = rowOf(part, id);
    if (li) hold(part, headOf(li), () => only(part, li, on));
  });
  printed(part, () => unfold(all(part, '[data-stage] > details')));
  if (part.dataset.address) address(part, id => { if (!rowOf(part, id)) return false; open(part, id); return true; });
}

define(PART, {
  sync(part) {
    give(part, 'role', 'group');
    const list = named(part, 'stages'), data = !worlds.has(part) && dataOf(part);
    if (list) give(list, 'role', 'list'); // Safari takes a list with no signs for no list
    if (data) fill(part, data);
    if (worlds.has(part)) wire(part);
  },
  on: {
    click(e) {
      const button = e.target.closest?.('[data-to]'), part = button?.closest(`[data-part="${PART}"]`), w = worlds.get(part);
      if (!w) return;
      const { to } = button.dataset, was = button.closest('[data-stage]').dataset.stage, idOf = id => w.stages.find(s => String(s.id) === id).id;
      if (!send(part, { phase: 'go', id: idOf(to), from: idOf(was), by: e.detail ? 'hand' : 'key' })) return;
      const from = rowOf(part, was), li = rowOf(part, to);
      if (!from || !li) return;
      // the new head stands where the old one was; when that is out of view, at the top
      const old = headOf(from);
      if (inView(old)) hold(part, headOf(li), () => only(part, li), old.getBoundingClientRect().top); else bring(part, headOf(li), () => only(part, li));
      headOf(li).focus({ preventScroll: true });
    },
    keydown(e) {
      const head = e.target.closest?.('summary'), li = head?.closest('[data-stage]'), part = li?.closest(`[data-part="${PART}"]`);
      if (!worlds.has(part) || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const rows = [...named(part, 'stages').children], to = { ArrowDown: li.nextElementSibling, ArrowUp: li.previousElementSibling, Home: rows[0], End: rows.at(-1) }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      if (to) headOf(to).focus();
    },
  },
});
