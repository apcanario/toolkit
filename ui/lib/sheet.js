// Sheet: a native modal dialog. The library opens it, names it, keeps the focus inside and gives it back.
// Escape and a tap on the scrim take one path: requestClose(), so `cancel` comes first and the app can refuse.
import { all, define, give, idOf, isControlled, named, partOf, send, set, within } from './core.js';

const LIGHT = 'closedBy' in (globalThis.HTMLDialogElement?.prototype ?? {});
// a browser can know the dialog and not `:modal` (Chrome 37 to 104, Safari 15.4 and 15.5, Firefox 98 to 102): there matches() would throw at each tap. The library opens each sheet as a modal one
const MODAL = globalThis.CSS?.supports?.('selector(:modal)') ? ':modal' : '[open]';
const FOCUS = 'a[href], button, input, select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable], [tabindex]';
// the same browsers, and Safari before 17.4, do not know checkVisibility()
const seen = x => x.checkVisibility ? x.checkVisibility({ visibilityProperty: true }) : x.getClientRects().length > 0 && getComputedStyle(x).visibility === 'visible';
// what the Tab key can reach: of the radios of one name, the browser stops at the checked one only
const stopsIn = sheet => {
  const list = all(sheet, FOCUS).filter(x => x.tabIndex >= 0 && !x.matches(':disabled') && !x.closest('[inert]') && seen(x));
  return list.filter(x => x.type !== 'radio' || x.checked || !list.some(y => y.type === 'radio' && y.checked && y.name === x.name && y.form === x.form));
};
const onScrim = e => {
  if (!e.target.matches?.(`[data-part="sheet"]${MODAL}`)) return false;
  const r = e.target.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};
const ask = sheet => { if (isControlled(sheet)) send(sheet, { open: false }); else if (sheet.requestClose) sheet.requestClose(); else sheet.close(); };
let down = false;
// iOS sends a click only to an element that listens for one, or to a control; the document does not count. The one on the root does the work.
const listens = () => {};

define('sheet', {
  sync(el, root) {
    if (LIGHT) give(el, 'closedby', 'any');
    const head = named(el, 'heading'), known = (el.getAttribute('aria-labelledby') ?? '').split(/\s+/).some(id => id && root.getElementById(id));
    if (head && !known && !el.hasAttribute('aria-label')) set(el, 'aria-labelledby', idOf(head, root));
  },
  opens(el) {
    for (const opener of within(el, '[data-opens]')) give(opener, 'aria-haspopup', 'dialog');
    for (const sheet of within(el, '[data-part="sheet"]')) sheet.addEventListener('click', listens);
  },
  on: {
    pointerdown(e) { down = !(LIGHT && e.target.closedBy === 'any') && onScrim(e); },
    click(e, root) {
      // a press that began inside and ended on the scrim is not a tap on the scrim
      if (down && onScrim(e)) return ask(e.target);
      const opener = e.target.closest?.('[data-opens]'), sheet = opener && root.getElementById(opener.dataset.opens);
      if (sheet && !sheet.open) { if (isControlled(sheet)) send(sheet, { open: true }); else sheet.showModal(); }
      // a toast in the sheet has a close button of its own
      const close = e.target.closest?.('[data-el="close"]'), own = close?.closest('[data-part="sheet"], [data-part="toast"]');
      if (own?.matches('dialog')) { if (isControlled(own)) ask(own); else own.close(close.value); }
    },
    // the app draws `open`: Escape asks it. A second Escape with no tap between is not refused by the browser: then `close` tells the app
    cancel(e) { if (e.target.dataset?.part === 'sheet' && isControlled(e.target)) { e.preventDefault(); send(e.target, { open: false }); } },
    keydown(e, root) {
      const sheet = partOf(e, 'sheet');
      if (e.key !== 'Tab' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !sheet?.matches(MODAL)) return;
      const stops = stopsIn(sheet), at = root.activeElement;
      if (stops.length && at !== (e.shiftKey ? stops[0] : stops.at(-1)) && !(e.shiftKey && at === sheet)) return;
      e.preventDefault();
      (e.shiftKey ? stops.at(-1) : stops[0])?.focus();
    },
    // the browser gives the focus back to the opener; when the app drew the opener again, that one is gone
    close(e, root) {
      const sheet = e.target, at = root.activeElement;
      if (sheet.dataset?.part === 'sheet' && (!at || at === document.body || sheet.contains(at))) root.querySelector(`[data-opens="${CSS.escape(sheet.id)}"]`)?.focus();
    },
  },
});
