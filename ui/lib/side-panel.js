// Side panel: more about one thing, beside the page. Where there is room the page stays in use: it gets narrower, and nothing of it is covered. Where there is none the panel lies over the page, and then it is a sheet.
// One native dialog in both places: show() beside the page, showModal() over it. What it does over the page is of the sheet.
// The W3C has no pattern for a panel that leaves the page in use. Read on 2026-12-27: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ for the focus. The rule: parts/side-panel.json.
//   import './side-panel.js'; import { mount } from './core.js'; mount(document);
import { all, define, give, holdTop, isControlled, named, partOf, send, set } from './core.js';
import { back, begin, drawnAgain, isModal, modal, openerOf, openersOf, stopsIn } from './sheet.js';

const PART = 'side-panel', PANEL = `[data-part="${PART}"]`;
const heard = new WeakMap(); // root -> the media queries that it hears
const quiet = new WeakMap(); // a panel that changes its place -> how many `close` the browser still sends, and nobody closed it
// a native box that is open: Escape is for it, also with the focus at its button
const BOX = globalThis.CSS?.supports('selector(:popover-open)') ? ':is([popover=""], [popover="auto"]):popover-open' : 'no-box';
const isSide = el => !el.dataset.side || matchMedia(el.dataset.side).matches;
/** Which opener is it open for? One of a list says so, and the others do not. */
const tell = (el, root) => { const list = openersOf(el, root), at = openerOf(el, root) ?? (list.length === 1 ? list[0] : null); for (const opener of list) set(opener, 'aria-expanded', el.open && opener === at); };
function enter(el) {
  const head = named(el, 'heading');
  if (head) give(head, 'tabindex', -1);
  (stopsIn(el).find(x => x.hasAttribute('autofocus')) ?? head ?? stopsIn(el)[0])?.focus({ preventScroll: true });
}
/** Beside the page a click there must not close it, and Escape is of the page while the focus is there: so the browser closes nothing. */
const closes = el => set(el, 'closedby', isSide(el) ? 'none' : 'any');
/** In its place. */
function place(el) {
  closes(el);
  if (isSide(el)) el.show(); else el.showModal();
}
/** It is open and has to stand in the other place: a window that gets wider, a tablet that is turned. What was typed, how far it was scrolled and the focus stay. */
function turn(el, root) {
  if (!el.open || isControlled(el) || isModal(el) !== isSide(el)) return;
  // a dialog is over it: opened anew the panel would lie over that one. It turns when the dialog is closed
  if ([...new Set([root, document])].some(one => all(one, 'dialog[open]').some(other => other !== el && isModal(other)))) return;
  const at = root.activeElement, body = named(el, 'body'), top = body?.scrollTop;
  quiet.set(el, (quiet.get(el) ?? 0) + 1);
  el.close();
  // where the browser has the focus now is where it goes back to
  (el.contains(at) ? openerOf(el, root) : at)?.focus?.({ preventScroll: true });
  place(el);
  if (body) body.scrollTop = top; // Chromium keeps it by itself
  // the focus was in the page, which waits now: it goes into the panel
  if (at && (el.contains(at) || !isModal(el))) at.focus({ preventScroll: true }); else enter(el);
  if (body) holdTop(body, top);
}
/** Open it, for a person who pressed `opener`, or for your own code. */
export function show(el, opener) {
  begin(el, opener);
  if (!el.open) place(el);
  tell(el, el.getRootNode());
  enter(el);
}
/** Close it. The focus goes back to its opener when it was in the panel; else it stays where a person has it. */
export function hide(el, value) {
  const root = el.getRootNode(), held = el.contains(root.activeElement);
  if (!el.open) return;
  el.close(value);
  tell(el, root);
  if (held) back(el, root);
}

const kind = modal(PART, {
  open: show, close: hide, tells: true,
  // the page is in use, so its openers are too: the same one closes it, and another one takes it over
  again(el, opener, e) {
    const root = el.getRootNode();
    if (openerOf(el, root) !== opener) { if (send(el, { open: true, item: opener })) { const now = drawnAgain(el, root); if (now) show(now, opener); } }
    // the second press of a double click is no wish to close it
    else if (e.detail > 1) enter(el); else kind.leave(el);
  },
});
define(PART, {
  ...kind,
  sync(el, root) {
    const media = el.dataset.side, known = heard.get(root) ?? heard.set(root, new Set()).get(root);
    if (media && !known.has(media)) { known.add(media); matchMedia(media).addEventListener('change', () => { for (const one of all(root, PANEL)) if (one.dataset.side === media) turn(one, root); }); }
    closes(el);
    kind.sync(el, root);
    turn(el, root);
    tell(el, root);
  },
  // an opener that came after the panel
  opens(el, root) { kind.opens(el); for (const one of all(root, PANEL)) if (!isControlled(one)) tell(one, root); },
  on: {
    ...kind.on,
    keydown(e, root) {
      kind.on.keydown(e, root);
      // beside the page Escape is for the panel only while the focus is in it, and in no box over it
      const el = partOf(e, PART);
      if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !el?.open || isModal(el) || e.target.closest('dialog, [popover]') !== el || el.querySelector(BOX)) return;
      e.preventDefault();
      kind.leave(el);
    },
    close(e, root) {
      const el = e.target;
      // what was over a panel is closed: a panel that waited to change its place does it now
      if (el.dataset?.part !== PART) { if (el.matches?.('dialog')) for (const one of all(root, PANEL)) turn(one, root); return; }
      const left = quiet.get(el);
      if (left) { quiet.set(el, left - 1); e.stopImmediatePropagation(); return; }
      if (!isControlled(el)) tell(el, root);
      kind.on.close(e, root);
    },
  },
});
