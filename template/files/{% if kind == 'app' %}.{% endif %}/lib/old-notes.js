// Old notes: what the app has told, to read again, in a box at a button. The button says how many are new. When the box closes, those that a person had in view are new no more; one further down stays new.
// It can keep what a toast or several-notes says (data-takes). The box is of hang.js. Read on 2026-12-28: the notification panel of Carbon, https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/ . The rule: parts/old-notes.json.
import { all, define, give, idOf, isControlled, named, partOf, send, set } from './core.js';
import { hide, isOpen, listens } from './hang.js';
import { hideIt } from './said.js';

const PART = 'old-notes', MINE = `[data-part="${PART}"]`, BOX = `${MINE} > [data-el="box"]`, NEW = 'data-new', MOST = 50;
const looked = new WeakMap(); // part -> the new notes that were in view since the box opened
const kept = new WeakMap(); // note -> { from, value, text }: which note of the app it was
const notesOf = el => all(el, '[data-el="note"]'), partIn = box => box.closest(MINE);

/** Remember which of the new ones are in view now: the middle of the note is. */
function look(el) {
  const list = named(el, 'list'), seen = looked.get(el) ?? new Set();
  looked.set(el, seen);
  if (!list) return seen;
  const { top, bottom } = list.getBoundingClientRect();
  for (const note of notesOf(el)) { const r = note.getBoundingClientRect(), middle = r.top + r.height / 2; if (note.hasAttribute(NEW) && middle >= top && middle <= bottom) seen.add(note); }
  return seen;
}
const seenIn = el => [...look(el)].filter(note => note.isConnected && note.hasAttribute(NEW));
// the box closes: the app hears which ones a person has seen, and can keep it for the next day
const shared = listens(BOX, undefined, box => isOpen(box) ? { seen: seenIn(partIn(box)).map(note => note.dataset.value) } : {});

/** The words of the list, the marks and the number, from the notes that are there. */
function draw(el) {
  const notes = notesOf(el), count = named(el, 'count');
  for (const note of notes) hideIt(named(note, 'fresh'), !note.hasAttribute(NEW));
  hideIt(named(el, 'none'), notes.length > 0);
  hideIt(named(el, 'list'), !notes.length);
  if (count) set(count, 'data-count', notes.filter(note => note.hasAttribute(NEW)).length);
}
/** Take notes out. The focus that was in one goes to the list, or to the button when the list is empty. */
function out(el, gone) {
  const at = el.getRootNode().activeElement, list = named(el, 'list'), had = at === list || gone.some(note => note.contains(at)); // an empty list is hidden, and has no focus
  for (const note of gone) note.remove();
  draw(el);
  if (had) (notesOf(el).length ? list : named(el, 'opener')).focus({ preventScroll: true });
}
/** One more, on top. value: to know it again; kind: "success", "warning", "fault", "info" or "work"; when: a Date, now with none. Gives back the li, or null when the app draws the list itself. */
export function add(el, text, { value, kind, when = new Date() } = {}) {
  const list = named(el, 'list'), from = named(el, 'new')?.content.querySelector('[data-el="note"]');
  if (isControlled(el) || !list || !from) return null;
  const note = /** @type {any} */ (from.cloneNode(true)), time = named(note, 'when'), before = list.scrollHeight;
  named(note, 'text').textContent = text;
  if (value !== undefined) note.dataset.value = value;
  if (kind) note.dataset.kind = kind;
  note.setAttribute(NEW, '');
  if (time) { time.dateTime = when.toISOString(); time.textContent = dayAndHour(el, when); }
  list.prepend(note);
  draw(el);
  // a person who reads further down keeps the place
  if (list.scrollTop > 0) list.scrollTop += list.scrollHeight - before;
  const most = +el.dataset.most >= 1 ? +el.dataset.most : MOST, over = notesOf(el).slice(most);
  if (over.length) out(el, over);
  return note;
}
/** The day too: a list that is open past midnight, or read next week, is right still. */
function dayAndHour(el, when) {
  const how = /** @type {const} */ ({ day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  try { return when.toLocaleString(el.closest('[lang]')?.getAttribute('lang') || document.documentElement.lang || undefined, how); } catch { return when.toLocaleString(undefined, how); } // a language that the browser cannot read
}
/** What it says is not true any more: take the notes with this value out. */
export function drop(el, value) { if (!isControlled(el)) out(el, notesOf(el).filter(note => note.dataset.value === String(value))); }

/** A toast, or several-notes, said something: it is kept. When a person took it back, it goes from here too. */
function takes(from, { open, text, value, why, note }, root) {
  const words = text ?? named(note ?? from, 'text')?.textContent.trim();
  if (!from.id || !words || !(open === true || open === false && why === 'action')) return;
  for (const el of all(root, `${MINE}[data-takes~="${CSS.escape(from.id)}"]`)) {
    if (open) { if (send(el, { came: true, text: words, value })) { const one = add(el, words, { value }); if (one) kept.set(one, { from: from.id, value, text: words }); } continue; }
    const one = notesOf(el).find(li => { const k = kept.get(li); return k?.from === from.id && k.value === value && k.text === words; });
    if (one && !isControlled(el)) out(el, [one]);
  }
}

define(PART, {
  sync(el, root) {
    const box = named(el, 'box'), button = named(el, 'opener'), head = named(el, 'heading'), list = named(el, 'list');
    if (!box || !button) return;
    give(button, 'popovertarget', idOf(box, root));
    give(button, 'aria-haspopup', 'dialog');
    set(button, 'aria-expanded', isOpen(box));
    give(box, 'role', 'dialog');
    if (head) for (const one of [box, list]) if (one && !one.hasAttribute('aria-label')) give(one, 'aria-labelledby', idOf(head, root));
    // a list with no numbers is no list any more for VoiceOver in Safari; and one that scrolls must take the focus, or no key moves it
    if (list) { give(list, 'role', 'list'); give(list, 'tabindex', 0); }
    draw(el);
  },
  on: {
    ...shared,
    beforetoggle(e, root) {
      const el = e.target.matches?.(BOX) && partIn(e.target);
      const seen = el ? seenIn(el) : []; // before the app hears of it, for it can draw the list again
      shared.beforetoggle(e, root);
      if (!el || e.defaultPrevented) return;
      looked.delete(el);
      if (e.newState === 'open') return named(el, 'list')?.addEventListener('scroll', () => { if (isOpen(e.target)) look(el); }, { passive: true, signal: listening(el) });
      listeners.get(el)?.abort();
      if (isControlled(el)) return;
      for (const note of seen) note.removeAttribute(NEW);
      draw(el);
    },
    click(e, root) {
      shared.click(e, root);
      const el = partOf(e, PART), box = el && named(el, 'box');
      // a link leads there, and the box is out of the way. One in a tab of its own leaves it as it is
      if (box?.contains(e.target) && e.target.closest('a[href]') && !e.ctrlKey && !e.metaKey && !e.shiftKey) hide(box);
    },
    // the app can say no to it in a listener that comes after this one
    partchange(e, root) { const { target, detail } = e; if (detail && !target.closest?.(MINE)) queueMicrotask(() => { if (!e.defaultPrevented) takes(target, detail, root); }); }, // after the event it has no target any more
  },
});
const listeners = new WeakMap(); // part -> what ends the listening to its list
const listening = el => { listeners.get(el)?.abort(); const off = new AbortController(); listeners.set(el, off); return off.signal; };
