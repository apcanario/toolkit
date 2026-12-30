// Sheet: a native modal dialog. The library opens it, names it, keeps the focus inside and gives it back.
// Escape and a tap on the scrim take one path: requestClose(), so `cancel` comes first and the app can refuse.
// dialog.js and side-panel.js stand on it: modal() below has what the three do in one way.
import { all, define, give, idOf, isControlled, isSeen, named, partOf, send, set, within } from './core.js';

const LIGHT = 'closedBy' in (globalThis.HTMLDialogElement?.prototype ?? {});
// Chrome before 105, Safari before 15.6 and Firefox before 103 know the dialog and not `:modal`: matches() throws
const MODAL = globalThis.CSS?.supports('selector(:modal)') ? ':modal' : '[open]';
const FOCUS = 'a[href], button, input, select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable], [tabindex]';
// what the Tab key can reach: of the radios of one name, the browser stops at the checked one only
export const stopsIn = sheet => {
  const list = all(sheet, FOCUS).filter(x => x.tabIndex >= 0 && !x.matches(':disabled') && !x.closest('[inert]') && isSeen(x));
  return list.filter(x => x.type !== 'radio' || x.checked || !list.some(y => y.type === 'radio' && y.checked && y.name === x.name && y.form === x.form));
};
export const isModal = el => el.matches(MODAL);
const onScrim = (e, name) => {
  if (!e.target.matches?.(`[data-part="${name}"]${MODAL}`)) return false;
  const r = e.target.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};
/** The dialog -> the opener that a person used. */
export const used = new WeakMap();
/** That opener; when the app drew it again, the new one with its id. */
export const openerOf = (el, root) => { const was = used.get(el); return was && !was.isConnected ? was.id && root.getElementById(was.id) || null : was ?? null; };
export const openersOf = (el, root) => all(root, `[data-opens="${CSS.escape(el.id)}"]`);
// iOS sends a click only to an element that listens for one, or to a control; the document does not count. The one on the root does the work.
const listens = () => {};
/** It opens for this one. The browser goes back to what has the focus now: that is the opener, also when your own code named it, and in Safari, where a press gives a button no focus. */
export function begin(el, opener) {
  if (!opener) return;
  used.set(el, opener);
  const root = el.getRootNode(), at = openerOf(el, root);
  if (root.activeElement !== at) at?.focus({ preventScroll: true });
}
/** The place in words that one edits in the page. The browser gives the focus back to them, and not the place: this one does, when they have the focus again. */
export function placeIn(root) {
  const at = root.activeElement, marks = at?.isContentEditable && (root.getSelection?.() ?? document.getSelection()), range = marks?.rangeCount ? marks.getRangeAt(0).cloneRange() : null;
  return () => { if (range && root.activeElement === at && at.contains(range.startContainer)) { marks.removeAllRanges(); marks.addRange(range); } };
}
/** The focus goes back: to the opener that a person used, or the button of the closed menu that it stands in, or another opener; when none can take it, into the dialog that is on top now, or into a panel that is open beside the page. What cannot be reached takes no focus, so the first one that has it is right. */
export function back(el, root) {
  const takes = to => { to?.focus(); return !!to && root.activeElement === to; };
  const opener = openerOf(el, root), menu = opener?.closest('[popover]');
  if ([opener, ...menu?.id ? all(root, `[popovertarget="${CSS.escape(menu.id)}"]`) : [], ...openersOf(el, root)].some(takes)) return;
  all(root, 'dialog[open]').filter(other => other !== el).some(other => takes(named(other, 'heading')) || takes(stopsIn(other)[0]));
}

/** The app may have drawn it again in its listener: then it is the new one with this id. */
export const drawnAgain = (el, root) => el.isConnected ? el : el.id && root.getElementById(el.id) || null;

/** What a native dialog does as a part. open(el, opener): how it opens, and where the focus goes. close(el, value): how it closes. again(el, opener, e): it is open, and an opener is pressed. `tells`: each way in and out sends partchange, {open, item: the opener}, and the app can refuse, and a tap on the scrim closes with closedby="any" alone; without it only a part with data-controlled sends. */
export function modal(name, { open = el => el.showModal(), close = (el, value) => el.close(value), again, tells = false } = {}) {
  const may = (el, detail) => tells ? send(el, detail) : !isControlled(el) || send(el, detail);
  // drawn again in the listener, perhaps with its `open`: then the new one closes, and it knows the opener of the old one
  const shut = (el, root, value) => {
    const now = drawnAgain(el, root);
    if (!now) return;
    if (now !== el && used.has(el)) used.set(now, used.get(el));
    close(now, value);
    if (now !== el && [null, document.body].includes(root.activeElement)) back(now, root);
  };
  const leave = (el, value) => { const root = el.getRootNode(); if (may(el, { open: false })) shut(el, root, value); };
  // where requestClose() is there, `cancel` asks
  const ask = el => { if (el.requestClose && !isControlled(el)) el.requestClose(); else leave(el); };
  let down = false;
  return {
    may, leave,
    sync(el, root) {
      if (LIGHT) give(el, 'closedby', 'any');
      const head = named(el, 'heading'), known = (el.getAttribute('aria-labelledby') ?? '').split(/\s+/).some(id => id && root.getElementById(id));
      if (head && !known && !el.hasAttribute('aria-label')) set(el, 'aria-labelledby', idOf(head, root));
    },
    opens(el) {
      for (const opener of within(el, '[data-opens]')) give(opener, 'aria-haspopup', 'dialog');
      for (const one of within(el, `[data-part="${name}"]`)) one.addEventListener('click', listens);
    },
    on: {
      pointerdown(e) { down = !(LIGHT && e.target.closedBy === 'any') && onScrim(e, name) && (!tells || e.target.getAttribute('closedby') === 'any'); },
      click(e, root) {
        // a press that began inside and ended on the scrim is not a tap on the scrim
        if (down && onScrim(e, name)) return ask(e.target);
        const opener = e.target.closest?.('[data-opens]'), el = opener && root.getElementById(opener.dataset.opens);
        if (el?.dataset.part === name) {
          if (el.open) again?.(el, opener, e);
          else if (may(el, tells ? { open: true, item: opener } : { open: true })) { const now = drawnAgain(el, root); if (now) { used.set(now, opener); open(now, opener); } }
        }
        // a toast in the sheet has a close button of its own
        const button = e.target.closest?.('[data-el="close"]'), own = button?.closest('dialog[data-part], [data-part="toast"]');
        if (own?.dataset.part === name) leave(own, button.value);
      },
      // the app draws `open`: Escape asks it. A second Escape with no tap between is not refused by the browser: then `close` tells the app
      cancel(e, root) {
        if (e.target.dataset?.part !== name) return;
        if (!may(e.target, { open: false })) e.preventDefault(); else if (!e.target.isConnected) shut(e.target, root);
      },
      keydown(e, root) {
        const el = partOf(e, name);
        if (e.key !== 'Tab' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !el?.matches(MODAL) || e.target.closest('dialog') !== el) return;
        const stops = stopsIn(el), at = root.activeElement;
        if (stops.length && at !== (e.shiftKey ? stops[0] : stops.at(-1)) && !(e.shiftKey && at === el)) return;
        e.preventDefault();
        (e.shiftKey ? stops.at(-1) : stops[0])?.focus();
      },
      // the browser gives the focus back to the opener; when the app drew the opener again, that one is gone
      close(e, root) {
        const el = e.target, at = root.activeElement;
        if (el.dataset?.part === name && !el.open && (!at || at === document.body || el.contains(at))) back(el, root);
      },
    },
  };
}

define('sheet', modal('sheet'));
