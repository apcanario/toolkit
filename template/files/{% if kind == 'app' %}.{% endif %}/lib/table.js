// Table: a native table in a box that scrolls. The library names the box and sorts the rows. The first order is the app's: it says it with aria-sort.
import { all, define, give, idOf, named, partOf, send } from './core.js';

const word = (row, at) => { const cell = row.cells[at]; return cell?.dataset.value ?? cell?.textContent.trim() ?? ''; };
/** Less than 0: a comes first. What is no number, or has no words, comes last in both orders. */
function compare(a, b, number, down) {
  const [x, y] = number ? [a, b].map(v => v === '' ? NaN : Number(v)) : [a, b], none = v => number ? Number.isNaN(v) : v === '';
  if (none(x) || none(y)) return none(x) - none(y);
  return (number ? x - y : x.localeCompare(y, undefined, { numeric: true })) * (down ? -1 : 1);
}
/** A row with more about the one before it (open-rows) goes where that one goes. */
const together = rows => { const out = []; for (const row of rows) if (row.hasAttribute('data-more') && out.length) out.at(-1).push(row); else out.push([row]); return out; };

define('table', {
  sync(el, root) {
    const caption = named(el, 'grid')?.caption;
    give(el, 'tabindex', 0);
    give(el, 'role', 'region');
    if (caption && !el.hasAttribute('aria-label')) give(el, 'aria-labelledby', idOf(caption, root));
  },
  on: {
    click(e) {
      const el = partOf(e, 'table'), head = e.target.closest?.('button') && e.target.closest('thead th');
      if (!el || !head) return;
      const at = head.cellIndex, order = head.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
      if (!send(el, { column: at, order })) return;
      for (const th of all(head.closest('thead'), 'th')) if (th === head) th.setAttribute('aria-sort', order); else th.removeAttribute('aria-sort');
      const number = head.hasAttribute('data-number');
      for (const body of head.closest('table').tBodies) body.append(...together(body.rows).sort(([a], [b]) => compare(word(a, at), word(b, at), number, order === 'descending')).flat());
    },
  },
});
