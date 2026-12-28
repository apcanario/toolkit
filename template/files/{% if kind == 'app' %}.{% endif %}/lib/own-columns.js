// Own columns: a frame round `work-table`. A person makes a column wider, moves it, or takes it away, for this table and this person.
// One box has a line for each column: a tick, narrower and wider, earlier and later. A bar at the end of a head does the width by drag too. All of it works by key and by one press.
// The heads are the truth: their order, `hidden` and data-wide; the cells follow by data-column. The library makes no node, it puts the cells that are there in another order. The rule: parts/own-columns.json.
import { all, define, isControlled, isOff, partOf, send, set } from './core.js';
import './popover.js';
import { beside } from './work-table.js';

const PART = 'own-columns', STEP = 24, LEAST = 44, MOST = 640, STILL = 3; // px: one press, the least and the most of a column, and how much a press on the bar may tremble
const LINE = '[data-line]', TICK = 'input[type="checkbox"]';
const put = (one, name, on) => { if (one.hasAttribute(name) !== on) one.toggleAttribute(name, on); };
const gridOf = el => beside(el, '[data-el="grid"]');
const headsOf = el => [...gridOf(el)?.tHead?.rows[0]?.cells ?? []].filter(th => th.dataset.column);
const headOf = (el, column) => headsOf(el).find(th => th.dataset.column === column);
/** What stands in the box, and not something of the same name in the table or before it: a wait has a line that is said, and a field with a list has a list. */
const boxOf = el => all(el, '[data-el="box"]').find(one => one.parentElement.closest('[data-part]') === el), inBox = (el, name) => boxOf(el)?.querySelector(`[data-el="${name}"]`);
const linesOf = el => all(boxOf(el) ?? el, LINE), lineOf = (el, column) => linesOf(el).find(line => line.dataset.line === column);
const stays = th => th.hasAttribute('data-stays'), wideOf = th => Number(th.dataset.wide) || null;
const widthOf = th => Math.round(th.getBoundingClientRect().width);
/** How the columns stand now, in their order: this is what an app keeps for the next visit. */
export const columnsOf = el => headsOf(el).map(th => ({ column: th.dataset.column, hidden: th.hidden, wide: wideOf(th) }));
/** Of each part: how the markup had it, the line that the Tab key stops at, the column that changed last, and where a column can get no narrower or wider. */
const worlds = new WeakMap(), worldOf = el => { if (!worlds.has(el)) worlds.set(el, { first: columnsOf(el), stop: null, last: '', least: new Map(), most: new Map() }); return worlds.get(el); };
let drag = null; // { id, el, th, bar, from, size, was, wide, moved }

/** Put these in this order, where they stand. What has the focus does not move, the others go round it: an element that moves loses the focus. */
function arrange(parent, wanted) {
  const now = [...parent.children].filter(one => wanted.includes(one));
  if (now.every((one, i) => one === wanted[i])) return;
  const at = parent.getRootNode().activeElement, keep = at && wanted.find(one => one.contains(at));
  if (!keep) { const next = now.at(-1).nextSibling; for (const one of wanted) parent.insertBefore(one, next); return; }
  const i = wanted.indexOf(keep);
  keep.before(...wanted.slice(0, i)); keep.after(...wanted.slice(i + 1));
}
const inOrder = (els, name, order) => order.map(column => els.find(one => one.dataset[name] === column)).filter(Boolean);

/** How wide each column is: the browser lays it out from the head. One column takes the room that is left, so a width is what a person asked for. */
function sizes(el) {
  const heads = headsOf(el), seen = heads.filter(th => !th.hidden), loose = seen.every(wideOf) ? seen.findLast(th => th.dataset.column !== worldOf(el).last) : null;
  for (const th of heads) {
    const wide = wideOf(th);
    if (wide) th.style.setProperty('--wide', `${wide}px`); else th.style.removeProperty('--wide');
    put(th, 'data-loose', th === loose);
  }
}
function draw(el) {
  const heads = headsOf(el), grid = gridOf(el);
  if (!heads.length) return;
  const w = worldOf(el), order = heads.map(th => th.dataset.column), by = new Map(heads.map(th => [th.dataset.column, th])), across = [...grid.tHead.rows[0].cells].filter(cell => !cell.hidden).length;
  sizes(el);
  for (const row of grid.rows) {
    if (row.parentElement === grid.tHead) continue;
    // what stands below a row of open-rows is as wide as all columns that one sees
    if (row.hasAttribute('data-more')) { if (row.cells[0] && row.cells[0].colSpan !== across) row.cells[0].colSpan = across; continue; }
    const cells = [...row.cells].filter(cell => by.has(cell.dataset.column));
    for (const cell of cells) {
      const th = by.get(cell.dataset.column);
      if (cell.hidden !== th.hidden) cell.hidden = th.hidden;
      // a number that is cut is another number
      put(cell, 'data-cut', !!wideOf(th) && !cell.hasAttribute('data-number'));
    }
    arrange(row, inOrder(cells, 'column', order));
  }
  lines(el, w, heads);
}
function lines(el, w, heads) {
  const list = inBox(el, 'list');
  if (!list) return;
  const lines = inOrder(linesOf(el), 'line', heads.map(th => th.dataset.column)), free = heads.filter(th => !stays(th));
  arrange(list, lines);
  w.stop = lines.includes(w.stop) ? w.stop : lines[0];
  for (const line of lines) {
    const th = heads.find(th => th.dataset.column === line.dataset.line), column = th.dataset.column, tick = line.querySelector(TICK), wide = wideOf(th), at = free.indexOf(th);
    const off = { narrower: th.hidden || wide !== null && wide <= Math.max(LEAST, w.least.get(column) ?? 0), wider: th.hidden || wide !== null && wide >= Math.min(MOST, w.most.get(column) ?? MOST), earlier: at <= 0, later: at < 0 || at === free.length - 1 };
    if (tick) { if (tick.checked === th.hidden) tick.checked = !th.hidden; if (tick.disabled !== stays(th)) tick.disabled = stays(th); }
    // aria-disabled and not disabled: the button keeps the focus at the end of its way
    for (const button of all(line, 'button')) if (button.value in off) set(button, 'aria-disabled', off[button.value]);
    for (const one of all(line, 'button, input')) set(one, 'tabindex', line === w.stop ? 0 : -1);
  }
  const reset = inBox(el, 'reset');
  if (reset) set(reset, 'aria-disabled', JSON.stringify(columnsOf(el)) === JSON.stringify(w.first));
}

/** What an app gives, or what was kept from another day: a column that is not there any more is left out, and a new one stands at the end. */
function clean(el, columns) {
  const now = columnsOf(el), given = columns.filter((one, i) => now.some(it => it.column === one.column) && columns.findIndex(it => it.column === one.column) === i);
  const whole = [...given, ...now.filter(it => !given.some(one => one.column === it.column))].map(({ column, hidden, wide }) => ({ column, hidden: !!hidden && !stays(headOf(el, column)), wide: Number(wide) > 0 ? Math.min(MOST, Math.max(LEAST, Math.round(Number(wide)))) : null }));
  const fast = one => stays(headOf(el, one.column));
  return [...now.filter(fast).map(it => whole.find(one => one.column === it.column)), ...whole.filter(one => !fast(one))];
}
function write(el, columns) {
  const heads = headsOf(el);
  if (!heads.length) return;
  for (const { column, hidden, wide } of columns) {
    const th = headOf(el, column);
    if (!th) continue;
    th.hidden = hidden;
    if (wide) set(th, 'data-wide', wide); else th.removeAttribute('data-wide');
  }
  arrange(heads[0].parentElement, inOrder(heads, 'column', columns.map(one => one.column)));
  draw(el);
}
/** Put the columns as they were kept: a list as in `columns` of the event. No event. */
export function setColumns(el, columns) { const w = worldOf(el); w.last = ''; w.least.clear(); w.most.clear(); write(el, clean(el, columns)); }

/** The app hears it first, with all columns as they will be. It can draw the part again while it hears it: then the new one is meant. */
function change(el, columns, detail) {
  const root = el.getRootNode(), { id } = el, w = worldOf(el);
  if (!send(el, { ...detail, columns })) return null;
  const now = el.isConnected ? el : id && root.getElementById(id);
  if (!now) return null;
  if (now !== el) worlds.set(now, { ...w, stop: null });
  write(now, columns);
  return now;
}
const but = (el, column, how) => columnsOf(el).map(one => one.column === column ? { ...one, ...how } : one);
function tell(el, column, name, values) {
  const said = inBox(el, 'said'), words = said?.dataset[name], line = lineOf(el, column);
  if (!words) return;
  const name_ = (line?.querySelector('label') ?? headOf(el, column)).textContent.trim(), text = words.replace(/\{(\w+)\}/g, (all, key) => ({ name: name_, ...values })[key] ?? all);
  if (said.textContent !== text) said.textContent = text;
}
/** How wide it is now. A table with no rows is hidden: then what was asked for counts. */
const nowOf = th => widthOf(th) || wideOf(th) || 0;
/** What the browser makes of a width: a head and a number are never cut, and a name takes no more than half of the box. It is tried and taken back in one go, so the app hears a width that is there. */
function tryOut(el, column, wide) {
  if (!widthOf(headOf(el, column))) return wide;
  const was = columnsOf(el);
  write(el, but(el, column, { wide }));
  const got = widthOf(headOf(el, column));
  write(el, was);
  return Math.abs(got - wide) > 1 ? got : wide;
}
function resize(el, column, asked) {
  const before = nowOf(headOf(el, column)), w = worldOf(el), was = w.last, { least, most } = w;
  if (!before) return;
  w.last = column;
  const wide = isControlled(el) ? asked : tryOut(el, column, asked);
  if (asked < before) { most.delete(column); if (wide > asked) least.set(column, wide); } else { least.delete(column); if (wide < asked) most.set(column, wide); }
  // it stands at its end already
  if (wide === wideOf(headOf(el, column)) && wide !== asked) return draw(el);
  const now = change(el, but(el, column, { wide }), { column, wide });
  if (now) return tell(now, column, 'sized', { wide });
  // the app said no: the column that takes the room that is left is the one of before
  w.last = was;
  if (!isControlled(el)) draw(el);
}
const ACTS = {
  narrower: (el, column) => { resize(el, column, Math.max(LEAST, nowOf(headOf(el, column)) - STEP)); },
  wider: (el, column) => { resize(el, column, Math.min(MOST, nowOf(headOf(el, column)) + STEP)); },
  earlier: (el, column) => { step(el, column, -1); },
  later: (el, column) => { step(el, column, 1); },
};
function step(el, column, by) {
  const columns = columnsOf(el), at = columns.findIndex(one => one.column === column), [one] = columns.splice(at, 1);
  columns.splice(at + by, 0, one);
  const now = change(el, columns, { column, to: at + by });
  if (now) tell(now, column, 'moved', { at: at + by + 1, of: columns.length });
}

const barOf = e => { const bar = e.target.closest?.('thead [data-bar]'), el = bar && partOf(e, PART), th = bar?.closest('th'); return el && th?.dataset.column && headsOf(el).includes(th) ? { el, th, bar } : null; };
/** The drag is over. keep: the app hears where it ended; else it is as before. */
function end(keep) {
  const { el, th, bar, id, was, wide, moved, last } = drag, { column } = th.dataset;
  drag = null;
  el.removeAttribute('data-drags');
  if (bar.hasPointerCapture?.(id)) bar.releasePointerCapture(id);
  if (!el.isConnected) return;
  // rows that came while the bar was held have no order yet
  if (!moved) { if (!isControlled(el)) draw(el); return; }
  if (!isControlled(el)) { worldOf(el).last = last; write(el, was); }
  if (keep) resize(el, column, wide);
}
// Escape while one drags: the width of before, and nothing else hears it
globalThis.addEventListener?.('keydown', e => { if (e.key === 'Escape' && drag) { e.preventDefault(); e.stopImmediatePropagation(); end(false); } }, true);

define(PART, {
  sync(el) { if (drag?.el !== el) draw(el); },
  on: {
    click(e) {
      const el = partOf(e, PART), button = el && !e.defaultPrevented && e.target.closest('button');
      if (!button || isOff(button)) return;
      if (button === inBox(el, 'reset')) { const w = worldOf(el); w.last = ''; w.least.clear(); w.most.clear(); change(el, clean(el, w.first), { reset: true }); return; }
      const line = button.closest(LINE);
      if (line && Object.hasOwn(ACTS, button.value)) ACTS[button.value](el, line.dataset.line);
    },
    change(e) {
      const el = partOf(e, PART), tick = e.target.closest?.(TICK), line = el && tick?.closest(LINE);
      if (!line) return;
      const hidden = !tick.checked;
      // back to what it was: the app may keep the state for itself
      tick.checked = hidden;
      change(el, but(el, line.dataset.line, { hidden }), { column: line.dataset.line, hidden });
    },
    focusin(e) {
      const el = partOf(e, PART), line = el && e.target.closest(LINE), w = el && worldOf(el);
      if (!line || line === w.stop || isControlled(el)) return;
      w.stop = line; lines(el, w, headsOf(el));
    },
    // up and down go to the same control of the next line; one line is one stop after the other for the Tab key
    keydown(e) {
      const el = partOf(e, PART), line = el && e.target.closest(LINE);
      if (!line || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const same = one => e.target.matches('button') ? all(one, 'button').find(button => button.value === e.target.value) : one.querySelector(TICK), ways = linesOf(el).map(same).filter(one => one && !one.disabled), at = ways.indexOf(e.target);
      const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: ways.length - 1 }[e.key];
      if (to === undefined || at < 0) return;
      e.preventDefault();
      ways[Math.max(0, Math.min(to, ways.length - 1))].focus();
    },
    // no words are picked, and the focus stays where it is
    mousedown(e) { if (barOf(e)) e.preventDefault(); },
    pointerdown(e) {
      const at = barOf(e);
      if (!at || drag || e.button !== 0) return;
      drag = { ...at, id: e.pointerId, from: e.clientX, size: widthOf(at.th), was: columnsOf(at.el), last: worldOf(at.el).last, wide: 0, moved: false };
      at.bar.setPointerCapture(e.pointerId);
    },
    pointermove(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const { el, th, from, size, moved } = drag, by = (e.clientX - from) * (getComputedStyle(el).direction === 'rtl' ? -1 : 1);
      if (!el.isConnected) return void (drag = null);
      if (!moved && Math.abs(by) < STILL) return;
      drag.wide = Math.round(Math.max(LEAST, Math.min(MOST, size + by)));
      drag.moved = true;
      if (isControlled(el)) return;
      set(th, 'data-wide', drag.wide);
      if (moved) return sizes(el);
      worldOf(el).last = th.dataset.column; el.setAttribute('data-drags', ''); draw(el);
    },
    pointerup(e) { if (drag && e.pointerId === drag.id) end(true); },
    pointercancel(e) { if (drag && e.pointerId === drag.id) end(false); },
    lostpointercapture(e) { if (drag && e.pointerId === drag.id) end(false); },
    // two quick presses on the bar: as wide as its words ask for
    dblclick(e) { const at = barOf(e); if (at && at.th.dataset.wide) { const { column } = at.th.dataset; change(at.el, but(at.el, column, { wide: null }), { column, wide: null }); } },
  },
});
