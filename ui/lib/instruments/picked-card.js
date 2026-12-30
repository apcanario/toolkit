// The card of what is chosen, on a ball, in a list or on a map: its kind, its name, one line, up to six near things that go on to the next one, and up to three actions.
// It knows nothing of where a choice comes from. The app hears the choice there and calls show(); it hears `go`, `act` and `back` here and says what comes next.
//   import { show, close } from './instruments/picked-card.js'; import { mount } from './core.js'; mount(document);
//   show(card, { id, kind, role, name, line, near: [{ id, name, role }], actions: [{ id, name }] });
//   card.addEventListener('partchange', e => { const { phase, id, act } = e.detail; … });
import { all, define, give, idOf, isOff, named, partOf, send, set, write } from '../core.js';

const PART = 'picked-card', NEAR = 6, ACTIONS = 3;
const states = new WeakMap(); // part -> { id, from: what had the focus before, watch: the way back of the phone, own: a person opened it, tag and action: what the buttons stand for }
const stateOf = part => { let s = states.get(part); if (!s) states.set(part, s = { id: null, from: null, watch: null, own: false, tag: [], action: [] }); return s; };
/** What has the focus, also in a shadow root. */
const focused = () => { let at = document.activeElement; while (at?.shadowRoot?.activeElement) at = at.shadowRoot.activeElement; return at === document.body ? null : at; };
const words = (el, text = '') => { if (!el) return; write(el, text); el.hidden = !text; };
/** One button for each thing that there is, of those that the markup has. */
function dealt(part, name, list) {
  stateOf(part)[name] = list;
  all(part, `[data-el="${name}"]`).forEach((el, i) => {
    const one = list[i];
    el.hidden = !one;
    if (!one) return;
    write(el, one.name);
    set(el, 'data-id', one.id);
    if (one.role) set(el, 'data-role', one.role); else el.removeAttribute('data-role');
  });
}
/** The way back of the phone closes the card, where the browser says it (CloseWatcher). Elsewhere the app calls close(). */
function watch(part, s) {
  if (s.watch || !s.own || !part.isConnected || !globalThis.CloseWatcher) return;
  try { s.watch = new CloseWatcher(); } catch { return; }
  s.watch.onclose = () => { s.watch = null; ask(part, 'back'); if (s.id !== null) watch(part, s); };
}
// a card that is out of the page, or not seen, does not take the way back from what is there
const seen = globalThis.ResizeObserver && new ResizeObserver(list => { for (const { target } of list) { const part = target.closest(`[data-part="${PART}"]`), s = part && states.get(part); if (!s || s.id === null) continue; if (target.getClientRects().length) watch(part, s); else { s.watch?.destroy(); s.watch = null; } } });
function hide(part) {
  const s = stateOf(part), card = named(part, 'card'), at = focused(), empty = named(part, 'empty');
  s.id = null; s.own = false;
  s.watch?.destroy(); s.watch = null;
  seen.unobserve(card);
  const held = !at || card.contains(at);
  card.hidden = true;
  if (empty) empty.hidden = false;
  part.removeAttribute('data-chosen');
  write(named(part, 'said'), ' ');
  // the focus goes back to where the choice came from, and not when a person is somewhere else by now
  if (held && s.from?.isConnected) s.from.focus({ preventScroll: true });
  s.from = null;
}
const ask = (part, by) => { const { id } = stateOf(part); if (id !== null && send(part, { phase: 'back', id, by })) hide(part); };
/** Show what is chosen: with no event. The focus goes to the card and the page stays where it is; from: what gets it back, else what has it now.
    focus: false: the focus stays, and a live region says the thing. A screen reader hears it one time in both. */
export function show(part, thing, { focus = true, from } = {}) {
  begin(part);
  const s = stateOf(part), card = named(part, 'card'), empty = named(part, 'empty'), at = focused(), inside = !!at && card.contains(at), { near = [], actions = [] } = thing;
  if (from) s.from = from; else if (at && !inside) s.from = at;
  s.id = thing.id;
  set(part, 'data-chosen', thing.id);
  if (thing.role) set(card, 'data-role', thing.role); else card.removeAttribute('data-role');
  for (const n of ['kind', 'name', 'line']) words(named(card, n), thing[n]);
  card.hidden = false;
  if (empty) empty.hidden = true;
  // first the focus, then the tags: one of them may have it, and it goes away. A card in a box that is not seen cannot take it, and then the live region says the thing
  const take = () => { card.focus({ preventScroll: true }); return focused() === card; };
  let moved = focus && at !== card && take();
  dealt(part, 'tag', near.slice(0, NEAR));
  dealt(part, 'action', actions.slice(0, ACTIONS));
  for (const n of ['near', 'actions']) { const box = named(card, n); if (box) box.hidden = !(n === 'near' ? near : actions).length; }
  if (!moved && inside && at.closest('[hidden]')) moved = take();
  card.scrollTop = 0;
  write(named(part, 'said'), moved ? ' ' : [thing.kind, thing.name, thing.line].filter(Boolean).join(', '));
  s.own ||= focus;
  watch(part, s); seen.observe(card);
}
/** The card goes, with no event. */
export function close(part) { if (stateOf(part).id !== null) hide(part); }
/** The id of what is shown, or null. */
export const shown = part => stateOf(part).id;
/** An example that is there from the first: nobody chose it, so the focus stays. */
export const fill = (part, thing) => show(part, thing, { focus: false });

/** The card has a name, and can take the focus. */
function begin(part) {
  const card = named(part, 'card'), root = part.getRootNode();
  if (!card) return;
  give(card, 'role', 'group'); give(card, 'tabindex', -1);
  // the ids are of the page: a card that is not in it yet gets them when it comes
  if (!root.getElementById) return;
  const name = named(card, 'name'), more = ['kind', 'line'].map(n => named(card, n)).filter(Boolean);
  if (name) give(card, 'aria-labelledby', idOf(name, root));
  if (more.length) give(card, 'aria-describedby', more.map(el => idOf(el, root)).join(' '));
}
define(PART, {
  sync: begin,
  on: {
    click(e) {
      const part = partOf(e, PART), el = part && e.target.closest('[data-el="tag"], [data-el="action"], [data-el="back"]'), by = e.detail ? 'hand' : 'key';
      if (!el || isOff(el)) return;
      const s = stateOf(part), { id } = s, one = () => s[el.dataset.el][all(part, `[data-el="${el.dataset.el}"]`).indexOf(el)]?.id ?? el.dataset.id; // an id that is a number stays one
      if (el.dataset.el === 'back') ask(part, by);
      else if (el.dataset.el === 'tag') send(part, { phase: 'go', id: one(), from: id, by });
      else send(part, { phase: 'act', act: one(), id, by });
    },
    keydown(e) {
      const part = partOf(e, PART);
      if (!part || e.key !== 'Escape' || e.defaultPrevented || stateOf(part).id === null) return;
      e.preventDefault();
      ask(part, 'key');
    },
  },
});
