// Step grid: rows of steps that a person turns on and off. One stroke draws over many. The step that plays now is given by the app. Each step is a native button; a look draws on aria-pressed.
// Where all of it is belongs to the library (step-grid.css), the same in each look. The library has no sound, no clock, no colour and no words. A week plan is the same grid with other words.
// What it does comes from github.com/apcanario/groovebox at 762b969: src/ui/tabs/InstrumentTab.tsx:193 (a tap turns a step, the mark of the step that plays), src/ui/tabs/DeskPads.tsx:70 (rows with
// their names). The stroke, the keys and the names for a screen reader are of the library.
//   import './instruments/step-grid.js'; import { mount } from './core.js'; mount(document);
//   part.addEventListener('partchange', e => { const { row, step, on } = e.detail; … });   the clock of the app: now(part, 3), and now(part, null) when it stands
import { all, define, give, isControlled, isOff, named, partOf, rove, send, set } from '../core.js';
import { noThrow } from '../strokes.js';

const PART = 'step-grid', STEP = '[data-el="step"]', ROW = '[data-el="row"]';
const REACH = 12;      // px between two looks at the way of a finger: under a half of the smallest step, so a fast stroke leaves none out
const CLICK = 700;     // ms: the click that comes after a touch
const strokes = new Map(), taps = new WeakMap(), given = new WeakMap(), played = new WeakMap(); // pointerId -> stroke; step -> its last touch; step -> the name that the library gave it; part -> the steps that play now

const rowsOf = part => all(part, ROW), stepsOf = row => all(row, STEP);
const isOn = step => step.getAttribute('aria-pressed') === 'true';
const property = (el, name, value) => { if (el.style.getPropertyValue(name) !== String(value)) el.style.setProperty(name, value); };
const offStep = (part, step) => isOff(part) || isOff(step);

/** One step gets a state. The app hears it first, in the task of the input, and may refuse it. */
function put(part, step, on, by) {
  if (isOn(step) === on || offStep(part, step)) return;
  const rows = rowsOf(part), at = rows.findIndex(r => r.contains(step)), row = rows[at];
  if (send(part, { on, row: at, step: stepsOf(row).indexOf(step), value: row.dataset.value ?? named(row, 'name')?.textContent.trim(), by, item: step })) set(step, 'aria-pressed', on);
}
/** The step that plays now, from 0, in all rows; null: none. As often as you like: it writes only what is new. */
export function now(part, step) {
  const next = step === null || step === undefined ? [] : rowsOf(part).map(row => stepsOf(row)[step]).filter(Boolean), was = played.get(part) ?? all(part, '[data-now]');
  for (const el of was) if (!next.includes(el)) el.removeAttribute('data-now');
  for (const el of next) set(el, 'data-now', '');
  played.set(part, next);
}

// ---- a stroke: the first step says what it does, on or off, and each one that it comes to gets the same ----
const isHeld = step => [...strokes.values()].some(s => s.over === step);
function over(stroke, step) {
  const was = stroke.over;
  if (was === step) return;
  stroke.over = step;
  if (isControlled(stroke.part)) return;
  if (was && !isHeld(was)) was.removeAttribute('data-down');
  if (step && !offStep(stroke.part, step)) set(step, 'data-down', '');
}
function reach(stroke, root, x, y) {
  const step = root.elementFromPoint(x, y)?.closest(STEP) ?? null, own = step && stroke.part.contains(step) ? step : null;
  if (own === stroke.over) return;
  over(stroke, own);
  if (!own || stroke.done.has(own)) return;
  stroke.done.add(own);
  put(stroke.part, own, stroke.on, 'draw');
}
function lift(e) {
  const stroke = strokes.get(e.pointerId);
  if (!stroke) return;
  taps.set(stroke.first, e.timeStamp);
  strokes.delete(e.pointerId);
  over(stroke, null);
}

define(PART, {
  strokes(part) { noThrow(part, STEP); },
  sync(part) {
    const rows = rowsOf(part), lists = rows.map(stepsOf), steps = lists.flat(), beat = +part.dataset.beat || 4, words = part.dataset.text ?? '{row} {step}';
    give(part, 'role', 'group');
    property(part, '--steps', Math.max(1, ...lists.map(l => l.length)));
    property(part, '--rows', rows.length || 1);
    rove(steps, steps.find(s => s.getAttribute('tabindex') === '0'));
    rows.forEach((row, r) => {
      const name = named(row, 'name');
      // the name of a row is in the name of each of its steps: it is not said again
      if (name) give(name, 'aria-hidden', true);
      lists[r].forEach((step, i) => {
        give(step, 'aria-pressed', false);
        step.toggleAttribute('data-first', i % beat === 0);
        // a name that the app wrote stays
        if (step.hasAttribute('aria-label') && step.getAttribute('aria-label') !== given.get(step)) return;
        const label = words.replace('{row}', name?.textContent.trim() ?? '').replace('{step}', step.dataset.name ?? i + 1).trim();
        given.set(step, label);
        set(step, 'aria-label', label);
      });
    });
  },
  on: {
    pointerdown(e) {
      const part = partOf(e, PART), step = part && e.target.closest(STEP);
      if (!step || e.button || offStep(part, step)) return;
      const stroke = { part, first: step, on: !isOn(step), done: new Set([step]), over: null, x: e.clientX, y: e.clientY };
      strokes.set(e.pointerId, stroke);
      over(stroke, step);
      put(part, step, stroke.on, 'hand');
    },
    pointermove(e, root) {
      const stroke = strokes.get(e.pointerId);
      if (!stroke) return;
      if (!e.buttons || !stroke.part.isConnected) return lift(e); // the mouse was let go outside the window
      const way = e.getCoalescedEvents?.() ?? [];
      for (const p of way.length ? way : [e]) {
        const { x, y } = stroke, n = Math.max(1, Math.ceil(Math.hypot(p.clientX - x, p.clientY - y) / REACH));
        for (let i = 1; i <= n; i++) reach(stroke, root, x + (p.clientX - x) * i / n, y + (p.clientY - y) * i / n);
        stroke.x = p.clientX; stroke.y = p.clientY;
      }
    },
    pointerup: lift,
    pointercancel: lift,
    // a screen reader, a switch and a script send a click and no touch before it
    click(e) {
      const part = partOf(e, PART), step = part && e.target.closest(STEP);
      if (!step) return;
      const last = taps.get(step);
      taps.delete(step);
      if (last === undefined || e.timeStamp - last > CLICK) put(part, step, !isOn(step), 'click');
    },
    keydown(e) {
      const part = partOf(e, PART), step = part && e.target.closest(STEP);
      if (!step || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault(); // no click after it
        if (!e.repeat) put(part, step, !isOn(step), 'key');
        return;
      }
      const lists = rowsOf(part).map(stepsOf), r = lists.findIndex(l => l.includes(step)), i = lists[r].indexOf(step), next = getComputedStyle(part).direction === 'rtl' ? -1 : 1;
      const [dr, di] = { ArrowRight: [0, next], ArrowLeft: [0, -next], ArrowUp: [-1, 0], ArrowDown: [1, 0], Home: [0, -Infinity], End: [0, Infinity] }[e.key] ?? [];
      if (dr === undefined) return;
      e.preventDefault();
      // to the end and no further; over the ones that are off
      let to = null;
      if (di && !Number.isFinite(di)) to = (di < 0 ? lists[r] : [...lists[r]].reverse()).find(s => !isOff(s));
      else for (let a = r + dr, b = i + di; !to && lists[a] && b >= 0 && b < lists[a].length; a += dr, b += di) if (!isOff(lists[a][b])) to = lists[a][b];
      if (!to || to === step) return;
      to.focus();
      // Shift draws, as a finger does: what one comes to gets the state of the one before
      if (e.shiftKey && !(di && !Number.isFinite(di))) put(part, to, isOn(step), 'key');
    },
    keyup(e) { if (e.key === ' ' && partOf(e, PART) && e.target.closest(STEP)) e.preventDefault(); },
    focusin(e) { const part = partOf(e, PART), step = part && e.target.closest(STEP); if (step && step.getAttribute('tabindex') !== '0') rove(all(part, STEP), step); },
  },
});
