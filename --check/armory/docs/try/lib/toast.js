// Toast: a live region that is always in the page, and in it one note, a native popover, so it lies over the page. The rule: parts/toast.json.
import { define, give, isControlled, isOff, named, partOf, send, write } from './core.js';

const TIME = 6000, timers = new WeakMap(), from = new WeakMap();
const noteOf = el => named(el, 'note');
const isOpen = el => !!noteOf(el)?.matches(':popover-open');
const stop = el => { clearTimeout(timers.get(el)); timers.delete(el); };

function hide(el, why, root) {
  stop(el);
  if (!isOpen(el) || !send(el, { open: false, why })) return;
  const note = noteOf(el), had = note.contains(root.activeElement), back = from.get(el);
  note.hidePopover();
  if (had && back?.isConnected) back.focus();
}
// data-time="0": it stays until a person closes it
function start(el) {
  stop(el);
  const time = +(el.dataset.time ?? TIME), root = el.getRootNode(), note = noteOf(el);
  if (!time || !note || note.contains(root.activeElement) || note.matches(':hover')) return;
  timers.set(el, setTimeout(() => { if (el.isConnected) document.hidden ? start(el) : hide(el, 'time', root); }, time));
}
// A finger that is down beside an open note goes through it until its click: a note that slides in under it would take the end of the tap, and then the tap does nothing
const shown = new Set();
let later;
const through = (value, e) => { clearTimeout(later); for (const note of shown) if (!e?.composedPath().includes(note)) note.style.pointerEvents = note.isConnected ? value : (shown.delete(note), ''); };
const down = e => { through(''); through('none', e); }, click = () => through('');
const up = () => { later = setTimeout(click, 400); }; // the click of a touch comes after this, and a swipe has none
/** From now on this open note takes no tap that began beside it (several-notes.js too). */
export function slipsIn(note) {
  shown.add(note);
  for (const [type, on] of Object.entries({ pointerdown: down, click, pointerup: up, pointercancel: up })) document.addEventListener(type, on, true); // the same one is added one time only
}
/** Show the app's words. opener: the element that gets the focus back when the person closes the note. */
export function toast(el, text, opener) {
  if (opener) from.set(el, opener);
  if (!send(el, { open: true, text })) return;
  const note = noteOf(el);
  if (!isOpen(el)) note.showPopover();
  slipsIn(note);
  // the words come into a region that is there already: this is what a screen reader hears
  if (text) write(named(el, 'text'), text);
  start(el);
}
const inNote = e => { const el = partOf(e, 'toast'); return el && !isControlled(el) && isOpen(el) ? el : null; };

define('toast', {
  sync(el) { give(el, 'role', 'status'); },
  on: {
    click(e, root) {
      const opener = e.target.closest?.('[data-toasts]'), el = opener && root.getElementById(opener.dataset.toasts);
      if (el && !isOff(opener)) toast(el, opener.dataset.text, opener);
      const button = e.target.closest?.('[data-el="close"], [data-el="action"]'), own = button && partOf(e, 'toast');
      if (own) hide(own, button.dataset.el, root);
    },
    keydown(e, root) { const el = partOf(e, 'toast'); if (el && e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); hide(el, 'close', root); } },
    focusin(e) { const el = inNote(e); if (el) stop(el); },
    // the focus is still in the note while this event runs
    focusout(e) { const el = inNote(e); if (el && !el.contains(e.relatedTarget)) queueMicrotask(() => start(el)); },
    pointerover(e) { const el = inNote(e); if (el) stop(el); },
    pointerout(e) { const el = inNote(e); if (el && !el.contains(e.relatedTarget)) queueMicrotask(() => start(el)); },
  },
});
