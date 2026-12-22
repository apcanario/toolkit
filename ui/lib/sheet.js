// Sheet: a native modal dialog. The library opens it, names it, keeps the focus inside and gives it back.
// Escape and a tap on the scrim take one path: requestClose(), so `cancel` comes first and the app can refuse.
import { all, define, give, idOf, named, partOf, set } from './core.js';

const LIGHT = 'closedBy' in (globalThis.HTMLDialogElement?.prototype ?? {});
const FOCUS = 'a[href], button, input, select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable], [tabindex]';
// what the Tab key can reach: of the radios of one name, the browser stops at the checked one only
const stopsIn = sheet => {
  const list = all(sheet, FOCUS).filter(x => x.tabIndex >= 0 && !x.matches(':disabled') && !x.closest('[inert]') && x.checkVisibility({ visibilityProperty: true }));
  return list.filter(x => x.type !== 'radio' || x.checked || !list.some(y => y.type === 'radio' && y.checked && y.name === x.name && y.form === x.form));
};
const onScrim = e => {
  if (!e.target.matches?.('[data-part="sheet"]:modal')) return false;
  const r = e.target.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};
let down = false;

define('sheet', {
  sync(el, root) {
    if (LIGHT) give(el, 'closedby', 'any');
    const head = named(el, 'heading'), known = (el.getAttribute('aria-labelledby') ?? '').split(/\s+/).some(id => id && root.getElementById(id));
    if (head && !known && !el.hasAttribute('aria-label')) set(el, 'aria-labelledby', idOf(head, root));
  },
  opens(el) { for (const opener of all(el, '[data-opens]')) give(opener, 'aria-haspopup', 'dialog'); },
  on: {
    pointerdown(e) { down = !LIGHT && onScrim(e); },
    click(e, root) {
      // a press that began inside and ended on the scrim is not a tap on the scrim
      if (down && onScrim(e)) return e.target.requestClose ? e.target.requestClose() : e.target.close();
      const opener = e.target.closest?.('[data-opens]'), sheet = opener && root.getElementById(opener.dataset.opens);
      if (sheet && !sheet.open) sheet.showModal();
      const close = e.target.closest?.('[data-el="close"]');
      if (close) close.closest('dialog')?.close(close.value);
    },
    keydown(e, root) {
      const sheet = partOf(e, 'sheet');
      if (e.key !== 'Tab' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !sheet?.matches(':modal')) return;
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
