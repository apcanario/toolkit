// List to select: one column of rows, and one of them is chosen: what stands beside the list is about it. One stop of the Tab key for all of it, and the arrows go; Enter, Space or a press chooses.
// Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/patterns/listbox/ (the keys, one that is chosen, "selection may follow the focus": here it does not, as in tree). The rule: parts/list-to-select.json.
import { all, chosen, define, give, isControlled, isOff, named, partOf, pick, set } from './core.js';
import { find, isTyping } from './letters.js';

const PART = 'list-to-select', ROW = '[data-el="item"]', KIND = { items: ROW, state: 'aria-selected' }, PAGE = 10;
const rowsOf = el => all(el, ROW).filter(row => !row.hidden);
const wordsOf = row => named(row, 'name')?.textContent ?? row.textContent;
const valueOf = row => row.dataset.value ?? (row.id || row.textContent.trim());
/** Of each part: the row that the Tab key stops at, and its place. */
const worlds = new WeakMap(), worldOf = el => { if (!worlds.has(el)) worlds.set(el, { stop: null, at: 0 }); return worlds.get(el); };
/** The part with the focus on a row. */
let holder = null;
const nowhere = root => { const at = root.activeElement; return !at || at === document.body; };

function stopAt(el, rows, row) {
  const w = worldOf(el);
  w.stop = row ?? null; w.at = Math.max(0, rows.indexOf(row));
  for (const one of all(el, ROW)) set(one, 'tabindex', one === row ? 0 : -1);
}
/** Where the Tab key comes in: at the chosen one, or at the first. */
const door = (el, rows) => rows.find(row => row.getAttribute(KIND.state) === 'true') ?? rows[0];

define(PART, {
  sync(el, root) {
    const every = all(el, ROW), rows = rowsOf(el), on = chosen(every, KIND.state), w = worldOf(el), old = w.stop, held = holder === el;
    give(el, 'role', 'listbox');
    for (const row of every) { give(row, 'role', 'option'); if (row !== on && isOff(row)) row.removeAttribute(KIND.state); else set(row, KIND.state, row === on); }
    if (!held) return stopAt(el, rows, door(el, rows));
    // the row with the focus went, or the app drew it again: the same one has it, or the one in its place
    const row = rows.includes(old) ? old : old && rows.find(one => valueOf(one) === valueOf(old)) || rows[Math.min(w.at, rows.length - 1)];
    stopAt(el, rows, row);
    // in Safari a row that is hidden has the focus for a while yet
    if (row !== old && (nowhere(root) || root.activeElement === old)) row?.focus({ preventScroll: row !== rows[w.at] });
  },
  on: {
    click(e, root) { const el = partOf(e, PART), row = el && !e.defaultPrevented && e.target.closest(ROW); if (row) pick(el, row, root, KIND); },
    keydown(e, root) {
      const el = partOf(e, PART), row = e.target, { key } = e;
      if (!el || !row.matches(ROW) || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      const letter = key.length === 1 && (key !== ' ' || isTyping(el, e.timeStamp));
      if (e.shiftKey && !letter) return;
      const rows = rowsOf(el), at = rows.indexOf(row);
      if (letter) { const to = find(el, rows, at, key, e.timeStamp, wordsOf); if (to) to.focus(); else if (key === ' ') pick(el, row, root, KIND); else return; }
      else if (key === 'Enter' || key === ' ') pick(el, row, root, KIND);
      else { const to = { ArrowDown: at + 1, ArrowUp: at - 1, PageDown: at + PAGE, PageUp: at - PAGE, Home: 0, End: rows.length - 1 }[key]; if (to === undefined) return; rows[Math.max(0, Math.min(to, rows.length - 1))]?.focus(); }
      e.preventDefault();
    },
    focusin(e) { const el = partOf(e, PART), row = el && e.target.closest(ROW); holder = row ? el : null; if (row && !isControlled(el)) stopAt(el, rowsOf(el), row); },
    // a person goes out: the next time one comes in at the chosen row. When the app took the row, sync() is there before this task
    focusout(e, root) {
      const el = partOf(e, PART);
      if (!el || el.contains(e.relatedTarget)) return;
      const out = () => { if (holder === el) holder = null; if (!isControlled(el)) stopAt(el, rowsOf(el), door(el, rowsOf(el))); };
      if (e.relatedTarget) out(); else setTimeout(() => { if (nowhere(root)) out(); });
    },
  },
});
