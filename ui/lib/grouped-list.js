// Grouped list: rows in groups, the first data-show of each in view, and a button that shows the rest of its group.
// It has no groups of its own when no element is a group: then the part is the one group.
import { all, define, isControlled, isOff, named, partOf, send, set, write } from './core.js';

const PART = 'grouped-list', CAN = 'a[href], button:enabled, input:enabled, select:enabled, textarea:enabled, [tabindex]';
const groupsOf = el => { const own = all(el, '[data-el="group"]'); return own.length ? own : [el]; };
const rowsOf = group => all(group, '[data-el="row"]');

function draw(el, group) {
  const rows = rowsOf(group), more = named(group, 'more'), show = +el.dataset.show || 5, open = group.hasAttribute('data-open'), over = rows.length - show;
  rows.forEach((row, i) => { const off = !open && i >= show; if (row.hidden !== off) row.hidden = off; });
  if (!more) return;
  if (more.hidden !== (open || over <= 0)) more.hidden = open || over <= 0;
  if (over > 0) write(more, (more.dataset.text ?? '+{n}').replace('{n}', String(over)));
}

define(PART, {
  sync(el) { for (const group of groupsOf(el)) draw(el, group); },
  on: {
    click(e, root) {
      const el = partOf(e, PART), more = el && e.target.closest('[data-el="more"]');
      if (!more || isOff(more)) return;
      const group = more.closest('[data-el="group"]') ?? el, before = rowsOf(group).filter(row => !row.hidden).length, focused = root.activeElement === more;
      const shown = { open: true, value: group.dataset.value, item: group }, go = send(el, shown);
      if (go) { set(group, 'data-open', ''); draw(el, group); }
      // the button goes away: the focus is on the first row that came. An app that draws the rows itself says when they are there (e.detail.until)
      const lead = () => {
        if (!focused || (root.activeElement && root.activeElement !== document.body && root.activeElement !== more)) return;
        const row = rowsOf(group)[before];
        (row?.matches(CAN) ? row : row?.querySelector(CAN))?.focus({ preventScroll: true });
      };
      if (go) lead(); else if (isControlled(el)) Promise.resolve(shown.until).then(lead, () => {});
    },
  },
});
