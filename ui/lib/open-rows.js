// Open rows: a frame round `work-table`, for rows that show more below them. An arrow before the name opens the row under it, and the person stays in the same table.
// What is below stands in a row of its own, right after its row. It can come late: the app says how far it is with data-is on that row, and the words of the wait are those of waiting.js.
// Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/, and Carbon and Ant Design on rows that open. The rule: parts/open-rows.json.
import { all, define, give, idOf, isControlled, isOff, isSeen, named, partOf, send, set } from './core.js';
import { hideIt, isOf } from './said.js';
import { nowhere } from './work-table.js';

const PART = 'open-rows', TURN = '[data-tick] button', PAGE = 10; // PAGE: rows for one PageDown, as in work-table
const valueOf = turn => turn.getAttribute('value') ?? turn.dataset.value ?? '';
const isOpen = turn => turn.getAttribute('aria-expanded') === 'true';
/** The row that shows more: right after the row of the arrow. */
const moreOf = turn => { const next = turn.closest('tr').nextElementSibling; return next?.hasAttribute('data-more') ? next : null; };
const allTurns = el => all(el, `tbody ${TURN}`).filter(turn => partOf({ target: turn }, PART) === el);
const everyOf = el => el.querySelector(`thead ${TURN}`);
const turnsOf = el => allTurns(el).filter(turn => !turn.disabled && !turn.closest('tr').hidden);
/** The arrow of the row that holds this, also from what is below the row. */
const turnOf = (el, at) => { const more = at.closest?.('[data-more]'), row = more && el.contains(more) ? more.previousElementSibling : at.closest?.('tbody tr'); return row && el.contains(row) ? row.querySelector(TURN) : null; };
/** Of each part: the arrow that the Tab key stops at, and its place in the rows. */
const worlds = new WeakMap(), worldOf = el => { if (!worlds.has(el)) worlds.set(el, { stop: null, at: 0 }); return worlds.get(el); };
/** The part whose arrows, or what is below them, have the focus. There is one focus, so there is one. */
let holder = null;

/** One stop of the Tab key for all arrows. A row that went gives it to the same row, drawn again, or to the one in its place. */
function rove(el) {
  const w = worldOf(el), turns = turnsOf(el), old = w.stop;
  w.stop = (turns.includes(old) ? old : old && turns.find(turn => valueOf(turn) === valueOf(old)) || turns[Math.min(w.at, turns.length - 1)]) ?? null;
  w.at = Math.max(0, turns.indexOf(w.stop));
  for (const turn of turns) set(turn, 'tabindex', turn === w.stop ? 0 : -1);
  return w.stop;
}
/** What shows below a row for the state of now. */
function below(turn, root) {
  const more = moreOf(turn), on = isOpen(turn);
  if (!more) return;
  give(turn, 'aria-controls', idOf(more, root));
  hideIt(more, !on || turn.closest('tr').hidden);
  const is = isOf(more), wait = more.querySelector('[data-part="waiting"]');
  if (wait) { if (is) set(wait, 'data-is', is); else wait.removeAttribute('data-is'); }
  hideIt(more.querySelector('[data-body]'), is === 'work' || is === 'failed');
  hideIt(more.querySelector('[data-again]'), is !== 'failed');
}
function draw(el, root) {
  const turns = allTurns(el), every = everyOf(el), free = turnsOf(el), at = root.activeElement, held = at && el.contains(at);
  for (const turn of turns) { give(turn, 'aria-expanded', false); below(turn, root); }
  if (every) { set(every, 'aria-expanded', free.length > 0 && free.every(isOpen)); if (every.disabled !== !free.length) every.disabled = !free.length; }
  const stop = rove(el);
  // what had the focus is gone or closed, and nobody took the focus since
  if (holder === el && (nowhere(root) || held && !isSeen(at))) (stop ?? named(el, 'table'))?.focus({ preventScroll: true });
}

/** Open or close one row: the app hears it first, and can bring what is below it. */
function turnTo(el, turn, on) {
  if (isOff(turn) || isOpen(turn) === on || !send(el, { row: valueOf(turn), open: on, turn, more: moreOf(turn) })) return;
  set(turn, 'aria-expanded', on);
  draw(el, el.getRootNode());
}
function turnAll(el) {
  const turns = turnsOf(el).filter(turn => !isOff(turn)), on = !turns.every(isOpen), which = turns.filter(turn => isOpen(turn) !== on);
  if (!which.length || !send(el, { all: true, open: on, rows: which.map(valueOf) })) return;
  for (const turn of which) set(turn, 'aria-expanded', on);
  draw(el, el.getRootNode());
}

/** Open one row in code, or close it, by the value of its arrow. No event: bring what is below it yourself. */
export function openRow(el, row, on = true) {
  const turn = allTurns(el).find(turn => valueOf(turn) === row);
  if (!turn) return;
  set(turn, 'aria-expanded', on);
  draw(el, el.getRootNode());
}

define(PART, {
  sync: draw,
  on: {
    focusin(e) {
      const el = partOf(e, PART), turn = el && turnOf(el, e.target), w = el && worldOf(el);
      holder = turn && (e.target === turn || e.target.closest('[data-more]')) ? el : null;
      // from the tick or the button of a row Shift and Tab go to the arrow of the same row
      if (!turn || turn.disabled || turn === w.stop || isControlled(el)) return;
      if (w.stop) set(w.stop, 'tabindex', -1);
      set(turn, 'tabindex', 0);
      w.stop = turn; w.at = turnsOf(el).indexOf(turn);
    },
    // as in work-table: a person let go, or the app took the row
    focusout(e, root) { if (!e.relatedTarget && partOf(e, PART) === holder) setTimeout(() => { if (nowhere(root)) holder = null; }); },
    click(e) {
      const el = partOf(e, PART), button = el && !e.defaultPrevented && e.target.closest('button');
      if (!button) return;
      if (button.matches(`tbody ${TURN}`)) return turnTo(el, button, !isOpen(button));
      if (button === everyOf(el) && !isOff(button)) return turnAll(el);
      const more = button.hasAttribute('data-again') && button.closest('[data-more]'), turn = more && turnOf(el, more);
      if (turn && moreOf(turn) === more) send(el, { row: valueOf(turn), again: true, turn, more });
    },
    keydown(e) {
      const el = partOf(e, PART), turn = e.target.closest?.(`tbody ${TURN}`);
      if (!el || !turn || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const turns = turnsOf(el), at = turns.indexOf(turn), to = { ArrowDown: at + 1, ArrowUp: at - 1, PageDown: at + PAGE, PageUp: at - PAGE, Home: 0, End: turns.length - 1 }[e.key];
      if (to === undefined || at < 0) return;
      e.preventDefault();
      turns[Math.max(0, Math.min(to, turns.length - 1))].focus();
    },
  },
});
