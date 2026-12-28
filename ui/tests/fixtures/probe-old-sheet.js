const oldScrim = e => {
  if (!e.target.matches?.(`[data-part="sheet"]${MODAL}`)) return false;
  const r = e.target.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};
const oldAsk = sheet => { if (isControlled(sheet)) send(sheet, { open: false }); else if (sheet.requestClose) sheet.requestClose(); else sheet.close(); };
let oldDown = false;
// iOS sends a click only to an element that listens for one, or to a control; the document does not count. The one on the root does the work.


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
    pointerdown(e) { oldDown = !(LIGHT && e.target.closedBy === 'any') && oldScrim(e); },
    click(e, root) {
      // a press that began inside and ended on the scrim is not a tap on the scrim
      if (oldDown && oldScrim(e)) return oldAsk(e.target);
      const opener = e.target.closest?.('[data-opens]'), sheet = opener && root.getElementById(opener.dataset.opens);
      if (sheet && !sheet.open) { if (isControlled(sheet)) send(sheet, { open: true }); else sheet.showModal(); }
      // a toast in the sheet has a close button of its own
      const close = e.target.closest?.('[data-el="close"]'), own = close?.closest('[data-part="sheet"], [data-part="toast"]');
      if (own?.matches('dialog')) { if (isControlled(own)) oldAsk(own); else own.close(close.value); }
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

