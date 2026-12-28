// Several notes: what is done, one note over the other, each with a way back of its own. A new one takes the place of none, and one with a way back stays until a person uses it or closes it.
// Read on 2026-12-28: https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html, https://atlassian.design/components/flag/usage (the newest on top),
// https://react-spectrum.adobe.com/Toast (one with an action does not go by itself). The rule: parts/several-notes.json.
import { all, define, give, idOf, isControlled, isOff, isSeen, named, partOf, send, set, within } from './core.js';
import { wordsFor } from './plural.js';
import { hideIt } from './said.js';
import { slipsIn } from './toast.js';

const PART = 'several-notes', TIME = 6000, MOST = 3, KEY = 'F8', TOLD = 100, LIFT = 400, OPEN = 'data-open', FOLDED = 'data-folded';
const worlds = new WeakMap(), facts = new WeakMap(), spent = new WeakSet(), live = new Set(); // spent: notes that are closed, and never used again, for the app can hold one and call for it late; facts: note -> { value, opener }; live: the parts with a note that one sees
let held = false; // the Enter that is down began in a note
let finger = false; // the last pointer was a finger: after a tap the browser says that it still hovers
const worldOf = el => { if (!worlds.has(el)) worlds.set(el, { timers: new Map(), pressed: 0, back: null, closed: false, byKey: true, words: [], tell: 0 }); return worlds.get(el); };
const notesOf = el => all(el, '[data-el="note"]'), openOf = el => notesOf(el).filter(note => !note.hidden), rootOf = el => /** @type {any} */ (el.getRootNode());
const canGoBack = note => { const button = named(note, 'action'); return !!button && !button.hidden; };
const write = (el, text) => { if (el && text !== undefined && el.textContent !== text) el.textContent = text; };
/** A person is at the notes: then no time runs and none folds, so nothing goes away under the hand. */
function isHeld(el) {
  const box = named(el, 'box');
  return !!worldOf(el).pressed || box.contains(rootOf(el).activeElement) || !finger && box.matches(':hover');
}
const firstOf = (note, kind) => [kind, 'action', 'close'].map(name => name && named(note, name)).find(button => button && !button.hidden && !isOff(button));

function draw(el, fold = false) {
  const box = named(el, 'box'), rest = named(el, 'rest'), notes = openOf(el), { timers } = worldOf(el), time = +(el.dataset.time ?? TIME), most = +el.dataset.most >= 1 ? +el.dataset.most : MOST;
  if (!box) return;
  const isOpen = box.matches(':popover-open');
  if (notes.length && !isOpen) { box.showPopover(); slipsIn(box); }
  if (notes.length) live.add(el); else live.delete(el);
  if (notes.length <= most) el.removeAttribute(OPEN);
  const held = isHeld(el), on = el.hasAttribute(OPEN);
  notes.forEach((note, i) => note.toggleAttribute(FOLDED, !on && i >= most && (fold || !held || note.hasAttribute(FOLDED))));
  if (rest) {
    const away = notes.filter(note => note.hasAttribute(FOLDED)).length, more = named(rest, 'more');
    if (away && more) write(more, wordsFor(more, away));
    hideIt(more, on);
    hideIt(named(rest, 'less'), !on);
    set(rest, 'aria-expanded', on);
    set(rest, 'aria-controls', idOf(named(el, 'list'), rootOf(el)));
    if (!away && !on && rest === rootOf(el).activeElement) firstOf(notes.at(-1) ?? el)?.focus();
    hideIt(rest, !away && !on);
  }
  for (const [note, timer] of timers) if (held || !notes.includes(note) || canGoBack(note)) { clearTimeout(timer); timers.delete(note); }
  if (time && !held) for (const note of notes) if (!canGoBack(note) && !timers.has(note)) timers.set(note, setTimeout(() => {
    timers.delete(note);
    // in a page that is out of sight the time begins again
    if (el.isConnected && !isControlled(el) && (document.hidden || !leave(el, note, 'time'))) draw(el);
  }, time));
  if (!notes.length && isOpen) box.hidePopover();
}
/** Back to where the person was, or to what opened the last note. Is neither there any more, the app says where. */
function goBack(el, opener) {
  const root = rootOf(el);
  for (const to of [worldOf(el).back, opener]) if (to?.isConnected && isSeen(to)) { to.focus({ preventScroll: true }); if (to === root.activeElement) return true; }
  root.activeElement?.blur();
  return false;
}
/** Take one out, and leave the focus where a person looks for it: by key at the next one, by mouse where it was. */
function putAway(el, note, byKey) {
  const had = note.contains(rootOf(el).activeElement), kind = had && rootOf(el).activeElement.dataset.el, at = openOf(el).indexOf(note), { opener } = facts.get(note) ?? {};
  if (at < 0) return;
  note.hidden = true;
  spent.add(note);
  facts.delete(note);
  if (had) {
    draw(el);
    const left = openOf(el).filter(one => !one.hasAttribute(FOLDED)), next = left[at] ?? left.at(-1), button = byKey && next && firstOf(next, kind);
    if (button) button.focus({ preventScroll: true }); else goBack(el, opener);
  }
  draw(el);
  note.remove();
  if (live.has(el)) return;
  const world = worldOf(el);
  clearTimeout(world.pressed);
  Object.assign(world, { back: null, pressed: 0 });
  if (!worldOf(el).tell) write(named(el, 'told'), ''); // nobody finds old news in the page
}
/** Asks the app, and closes. False: the app said no, and the note stays. */
function leave(el, note, why, byKey = false) {
  if (note.hidden || !send(el, { open: false, why, value: facts.get(note)?.value, note })) return false;
  putAway(el, note, byKey);
  return true;
}
/** What a screen reader hears: the words alone and no button. Those that come at once are said together, and the same words two times are said two times. */
function tell(el, text) {
  const told = named(el, 'told'), world = worldOf(el);
  world.words.push(text);
  write(told, '');
  if (!world.tell) world.tell = setTimeout(() => { world.tell = 0; write(told, world.words.splice(0).reduce((all, one) => `${all}${/\p{P}$/u.test(all) ? '' : '.'} ${one}`)); }, TOLD);
}
/** Show the app's words in a new note. value: what the app hears again when it closes; action: false when there is no way back; opener: gets the focus back. Gives back the note, or null when the app said no. */
export function note(el, text, { value, action = true, opener } = {}) {
  if (!el.isConnected || !send(el, { open: true, text, value })) return null;
  const root = rootOf(el), empty = notesOf(el).filter(li => li.hidden && !spent.has(li)), one = empty[0];
  if (!one) return null;
  // the last empty one stays as the app drew it: a copy of it is there for the next note
  if (empty.length === 1) { const next = one.cloneNode(true); for (const old of within(next, '[id]')) old.removeAttribute('id'); one.after(next); }
  // over the others: what stands already does not move, and a press on it is never for another one
  const list = named(el, 'list'), words = named(one, 'text'), before = list.scrollHeight - list.clientHeight;
  if (list.firstElementChild !== one) list.prepend(one);
  write(words, text);
  hideIt(named(one, 'action'), !action);
  for (const name of ['action', 'close']) if (named(one, name)) give(named(one, name), 'aria-describedby', idOf(words, root));
  facts.set(one, { value, opener });
  one.hidden = false;
  draw(el);
  // a list that scrolls grows at its top: it goes along by as much
  list.scrollTop = isHeld(el) || el.hasAttribute(OPEN) && list.scrollTop > 0 ? list.scrollTop + list.scrollHeight - list.clientHeight - before : 0;
  tell(el, text);
  return one;
}
/** Take a note away in code: what it says is not true any more. The app is not asked. */
export function away(one) {
  const el = one.closest(`[data-part="${PART}"]`);
  if (el && !el.isConnected) { spent.add(one); one.remove(); } else if (el) putAway(el, one, worldOf(el).byKey);
}

const each = (root, does) => { for (const el of live) if (el.isConnected && rootOf(el) === root && !isControlled(el)) does(el); };
const mine = e => { const el = partOf(e, PART); return el && !isControlled(el) ? el : null; };
const lift = (e, root) => each(root, el => { const world = worldOf(el); if (world.pressed) { clearTimeout(world.pressed); world.pressed = setTimeout(() => { world.pressed = 0; draw(el); }, LIFT); } }); // the click of a tap comes after this

define(PART, {
  sync(el) {
    give(named(el, 'told') ?? el, 'role', 'status');
    const key = el.dataset.key ?? KEY;
    if (key) give(el, 'aria-keyshortcuts', key);
    draw(el);
  },
  gone(el) {
    const world = worlds.get(el);
    live.delete(el);
    if (!world) return;
    for (const timer of [...world.timers.values(), world.tell, world.pressed]) clearTimeout(timer);
    worlds.delete(el);
  },
  on: {
    click(e, root) {
      const opener = e.target.closest?.('[data-notes]'), to = opener && !isOff(opener) && root.getElementById(opener.dataset.notes);
      if (to) note(to, opener.dataset.text, { value: opener.dataset.value, action: !('plain' in opener.dataset), opener });
      const el = partOf(e, PART), button = el && e.target.closest('[data-el="close"], [data-el="action"], [data-el="rest"]');
      if (!button || !el.contains(button) || isOff(button)) return;
      const world = worldOf(el);
      world.byKey = !e.detail;
      if (e.detail < 2) world.closed = false;
      // the second half of a double click is for a note that is not there any more, and not for the one that came into its place
      if (world.closed) return;
      if (button.dataset.el !== 'rest') world.closed = leave(el, button.closest('[data-el="note"]'), button.dataset.el, world.byKey);
      else { const on = !el.hasAttribute(OPEN); if (send(el, { all: on })) { el.toggleAttribute(OPEN, on); draw(el, true); } }
    },
    keydown(e, root) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const inside = partOf(e, PART);
      // a key that is held closes one note, and presses nothing that gets the focus after it, in the notes or in the page
      if (e.key === 'Enter') { if (!e.repeat) held = !!inside && !!e.target.closest('[data-el="note"]'); else if (held) return e.preventDefault(); }
      // back to the page. It closes nothing, so no way back goes with it
      if (inside && e.key === 'Escape') { e.preventDefault(); goBack(inside); }
      each(root, el => {
        if (e.defaultPrevented || e.key !== (el.dataset.key ?? KEY) || e.key.length === 1 && (e.target.isContentEditable || e.target.matches?.('input, textarea, select'))) return;
        e.preventDefault();
        if (named(el, 'box').contains(root.activeElement)) goBack(el); else firstOf(openOf(el)[0])?.focus();
      });
    },
    focusin(e) { const el = mine(e); if (!el) return; if (e.relatedTarget && !el.contains(e.relatedTarget)) worldOf(el).back = e.relatedTarget; draw(el); },
    // the focus is still there while this event runs
    focusout(e) { const el = mine(e); if (el && !el.contains(e.relatedTarget)) queueMicrotask(() => { if (el.isConnected) draw(el); }); },
    pointerout(e) { const el = mine(e); if (el && !el.contains(e.relatedTarget)) queueMicrotask(() => { if (el.isConnected) draw(el); }); },
    pointerover(e, root) { finger = e.pointerType === 'touch'; each(root, el => draw(el)); },
    pointerdown(e, root) { finger = e.pointerType === 'touch'; const el = mine(e); if (el && finger) { const world = worldOf(el); clearTimeout(world.pressed); world.pressed = -1; draw(el); } },
    pointerup: lift,
    pointercancel: lift,
  },
});
