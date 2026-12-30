// What the page of the board alone has: which tiles wait in the frame of a change of look, beside those that are far (board.js).
// The tiles of a group that nobody is near are left out as a whole in the frame of a change of look, when all of them wait: the tiles themselves, some hundred with four elements each, were 15 % of a change with `thread` in view
// (docs/plans/tk-59/README.md). The group keeps its height (frame.css). Its tiles have no box then, and that tells the observers of board.js nothing new: they were far, and stay so till the group is back.
// It comes back when a person comes near it, for a key, and with the pause. Not in Safari, where the tiles sleep (SLEEPS).
import { cells, draws, far, groups, inSight, overtake, SLEEPS, waiting } from './board.js';

// ---- the cells of which nothing is seen, also when they are near. In the frame of a change they wait, as the far ones do
const out = new Set();
// a cell that the look before did not draw had no box, so nobody knows if it is seen now: there the tile counts (far)
groups.unseen = cell => out.has(cell) && !cell.hasAttribute('data-board-waits') && cell.parentElement.style.display !== 'none';
inSight(cells.map(one => one.cell), list => { for (const { target, isIntersecting } of list) if (isIntersecting) out.delete(target); else out.add(target); overtake(waiting().filter(one => !far.has(one.cell.parentElement) && !out.has(one.cell))); }, 0);

// ---- whole groups
const all = SLEEPS ? [] : [...document.getElementById('grid').shadowRoot.querySelectorAll('[data-board-tiles]')].map(at => ({ at, own: cells.filter(one => at.contains(one.cell)) })), away = new Set();
groups.leave = (name, hold) => {
  // the names of the tiles stand in the page (slot): the group of the one that has the focus stays
  const named = document.activeElement?.closest?.('#grid > [slot]')?.assignedSlot;
  for (const { at, own } of all) if (away.has(at) && !(named && at.contains(named)) && own.every(one => hold.has(one) || !draws(name, one.part) && far.has(one.cell.parentElement))) at.style.contentVisibility = 'hidden'; else groups.back([at]);
};
/** These are back, or all of them: before a key goes on to a name of a tile or opens the search of the browser, and before a script goes to a tile. */
groups.back = (some = all.map(one => one.at)) => { for (const at of some) if (at.style.contentVisibility) at.style.contentVisibility = ''; };
inSight(all.map(one => one.at), list => { for (const { target, isIntersecting } of list) if (isIntersecting) { away.delete(target); groups.back([target]); } else away.add(target); });
if (all.length) for (const type of ['keydown', 'beforeprint']) addEventListener(type, () => groups.back(), { capture: true });
