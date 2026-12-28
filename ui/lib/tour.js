// Tour: small boxes that show a new person round, one after another. Each stands beside the thing that it speaks of; that thing stays clear, and the rest of the page is under a veil and waits.
// The box is the native dialog of sheet.js: the focus in it and back, and Escape; its place is of hang.js. Here: which steps there are, the way through them, the hole in the veil, and that the page is where it was at the end.
// Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/, https://atlassian.design/components/spotlight/usage and https://ant.design/components/tour/. The rule: parts/tour.json.
import { all, define, give, idOf, isControlled, isOff, isSeen, named, partOf, send, set } from './core.js';
import { place } from './hang.js';
import { hideIt } from './said.js';
import { begin, drawnAgain, modal, openerOf, placeIn } from './sheet.js';

const PART = 'tour', ROOM = 4, FRAME = 4, AIR = 8, EDGE = 8; // px: from the thing to the hole, round the hole for the line of a look, from that line to the box, and from the box to the edge of the window
const worlds = new WeakMap(); // part -> { step: the one that shows, at: its place among all, frame, last: where its thing was, moved: what was scrolled for it -> where it was, nowhere: nothing had the focus }
let held = false; // the Enter that is down began here: held on, it presses nothing more
const thingOf = step => { const { about } = step.dataset, thing = about && step.getRootNode().getElementById?.(about); return thing && isSeen(thing) && thing.getClientRects().length ? thing : null; };
/** The steps that there are now. One about a thing that is not on this page, or not on this screen, is left out; one about nothing stands in the middle. */
const stepsOf = (el, now) => all(el, '[data-el="step"]').filter(step => step === now || !step.dataset.about || thingOf(step));
const valueOf = step => step.dataset.value ?? step.dataset.about ?? '';
/** The app wrote the steps again: the one with the same name, or the one in its place. */
const fresh = (steps, old, i) => steps.find(step => step === old) ?? [steps[i]].find(step => step && valueOf(step) === valueOf(old)) ?? steps.find(step => valueOf(step) && valueOf(step) === valueOf(old)) ?? steps[Math.max(0, Math.min(i, steps.length - 1))];
function renew(el, w) { if (!w.step.isConnected) w.step = fresh(stepsOf(el), w.step, w.at) || w.step; }
const nowhere = root => [null, document.body].includes(root.activeElement);

function draw(el, w, root) {
  const steps = stepsOf(el, w.step), at = steps.indexOf(w.step), last = at === steps.length - 1, one = steps.length === 1, count = named(el, 'count'), next = named(el, 'forward'), done = named(el, 'done');
  w.at = at;
  for (const step of all(el, '[data-el="step"]')) hideIt(step, step !== w.step);
  const head = named(w.step, 'heading'), text = named(w.step, 'text');
  if (head) set(el, 'aria-labelledby', idOf(head, root));
  if (text) set(el, 'aria-describedby', idOf(text, root)); else el.removeAttribute('aria-describedby');
  if (count) { hideIt(count, one); const words = (count.dataset.text ?? '{at} / {all}').replace('{at}', String(at + 1)).replace('{all}', String(steps.length)); if (count.textContent !== words) count.textContent = words; }
  hideIt(named(el, 'back'), one); if (named(el, 'back')) set(named(el, 'back'), 'aria-disabled', at === 0);
  // the focus goes along when its button goes
  const lost = root.activeElement === (last ? next : done);
  hideIt(next, last); hideIt(done, !last);
  if (lost) (last ? done : next)?.focus({ preventScroll: true });
}
/** Its place, and that of the hole. */
function stand(el, w) {
  const thing = thingOf(w.step), { clientWidth: wide, clientHeight: high } = document.documentElement, side = w.step.dataset.side;
  el.toggleAttribute('data-lit', !!thing);
  el.style.setProperty('--hang-high', 'none'); el.style.setProperty('--hang-wide', `${wide - 2 * EDGE}px`);
  const { offsetWidth: w1, offsetHeight: h1 } = el, middle = { left: (wide - w1) / 2, top: (high - h1) / 2 };
  let at = null;
  if (thing) {
    const r = thing.getBoundingClientRect(), cut = (v, most) => Math.round(Math.max(FRAME, Math.min(v, most - FRAME)));
    const x = cut(r.left - ROOM, wide), y = cut(r.top - ROOM, high), right = cut(r.right + ROOM, wide), bottom = cut(r.bottom + ROOM, high);
    for (const [name, value] of Object.entries({ x, y, w: right - x, h: bottom - y })) el.style.setProperty(`--tour-${name}`, `${value}px`);
    // hang.js leaves 4 px between the two itself
    const far = FRAME + AIR - 4, box = new DOMRect(x - FRAME, y - far, right - x + 2 * FRAME, bottom - y + 2 * far);
    const fits = Math.max(box.top, high - box.bottom) >= h1 + 4 + EDGE, beside = [x - FRAME - far, wide - right - FRAME - far].some(room => room >= w1 + EDGE);
    if (fits || beside) {
      set(el, 'data-side', side === 'beside' && beside || !fits ? 'beside' : side === 'over' ? 'over' : 'under');
      at = el.dataset.side === 'beside' ? new DOMRect(x - far, y - FRAME, right - x + 2 * far, bottom - y + 2 * FRAME) : box;
    } else { set(el, 'data-side', 'under'); middle.top = high - EDGE - h1; } // as large as the window: over its lower end
  }
  // in the middle: under a line with no height
  at ??= new DOMRect(middle.left, Math.max(EDGE, middle.top) - 4, w1, 0);
  if (!thing) set(el, 'data-side', 'under');
  place(el, { getBoundingClientRect: () => at });
}
/** The thing comes into view, in the middle when it was not; one that is higher than the window with its top. */
function bring(el, step, moved) {
  const thing = thingOf(step);
  if (!thing) return;
  for (let up = thing; (up = up.assignedSlot ?? up.parentElement ?? up.getRootNode().host);) if (!moved.has(up)) moved.set(up, [up.scrollLeft, up.scrollTop]);
  const r = thing.getBoundingClientRect(), { clientHeight: high, clientWidth: wide } = document.documentElement;
  if (r.height > high) { if (r.top > high / 2 || r.bottom < high / 2) thing.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'instant' }); return; }
  // near an edge a bar of the page can lie over it. A thing that is in such a bar itself stays with it
  let stuck = false; for (let up = thing; up && !stuck; up = up.parentElement) stuck = /fixed|sticky/.test(getComputedStyle(up).position);
  // a tall one goes only so far that the box has its room under it
  const edge = !stuck && (r.top < high / 4 || r.bottom > high * 3 / 4), room = el.offsetHeight + ROOM + FRAME + AIR + EDGE + 4, middle = (high - r.height) / 2 >= room;
  thing.scrollIntoView({ block: edge ? 'center' : 'nearest', inline: r.left < 0 || r.right > wide ? 'center' : 'nearest', behavior: 'instant' });
  if (edge && !middle) scrollBy({ top: thing.getBoundingClientRect().top - Math.max(0, high - room - r.height), behavior: 'instant' });
}
/** While it is open each frame reads where the thing is: the page can move under it, or draw it later. */
function follow(el, w) {
  cancelAnimationFrame(w.frame);
  if (!el.open || !el.isConnected) return;
  const thing = thingOf(w.step), r = thing?.getBoundingClientRect(), now = [r?.x, r?.y, r?.width, r?.height, innerWidth, innerHeight, el.scrollHeight].join();
  if (now !== w.last) { w.last = now; stand(el, w); }
  w.frame = requestAnimationFrame(() => follow(el, w));
}
function turnTo(el, w, step, root) { w.step = step; draw(el, w, root); bring(el, step, w.moved); el.scrollTop = 0; w.last = ''; follow(el, w); }

/** Begin at the first step; in code too, for a person who is here for the first time. False: there is no step to show. */
export function show(el, opener) { return start(el, opener); }
function start(el, opener, was = null, to = null) {
  if (el.open) return true;
  const root = el.getRootNode(), steps = stepsOf(el);
  if (!steps.length) return false;
  const w = { moved: new Map(), nowhere: nowhere(root), place: placeIn(root), home: nowhere(root) ? null : root.activeElement, ...was, step: to ?? steps[0], at: 0, frame: 0, last: '' };
  worlds.set(el, w);
  begin(el, opener ?? (was ? w.home : null));
  if (!isControlled(el)) draw(el, w, root);
  el.showModal();
  turnTo(el, w, w.step, root);
  [named(el, 'forward'), named(el, 'done'), named(el, 'close')].find(one => one && isSeen(one))?.focus({ preventScroll: true });
  return true;
}
const kind = modal(PART, { open: show, tells: true });
/** Leave it, in code. done: the person saw all of it. */
export function hide(el, done = false) { if (el.open && kind.may(el, { open: false, done })) el.close(); }
function go(el, by, root) {
  const w = worlds.get(el);
  if (!w) return;
  renew(el, w);
  const steps = stepsOf(el, w.step), at = steps.indexOf(w.step) + by, step = steps[at], opener = openerOf(el, root);
  if (!step || !send(el, { step: valueOf(step), at: at + 1, all: steps.length })) return;
  // the app can have drawn something in its listener: the steps, all of the tour, or the page, so that the thing of this step is gone and the next one counts
  const now = drawnAgain(el, root), left = now ? stepsOf(now) : [], to = left.length ? fresh(left, step, by > 0 ? at : at - 1) : null;
  if (!to) return;
  if (now === el) { if (el.open) turnTo(el, w, to, root); } else { cancelAnimationFrame(w.frame); now.removeAttribute('open'); start(now, opener, w, to); }
}

define(PART, {
  sync(el, root) {
    // a press beside it is a person who wants to try the thing, and no wish to end it
    give(el, 'closedby', 'closerequest');
    for (const name of ['count', 'steps']) if (named(el, name)) give(named(el, name), 'aria-live', 'polite');
    const w = worlds.get(el);
    if (!el.open || !w) return kind.sync(el, root);
    renew(el, w);
    draw(el, w, root); w.last = '';
  },
  opens: kind.opens,
  gone(el) { cancelAnimationFrame(worlds.get(el)?.frame); },
  on: {
    ...kind.on,
    keydown(e, root) {
      if (e.key === 'Enter' && e.repeat && (held || partOf(e, PART))) return e.preventDefault();
      if (!e.repeat) held = e.key === 'Enter' && !!partOf(e, PART);
      kind.on.keydown(e, root);
    },
    keyup(e) { if (e.key === 'Enter') held = false; },
    click(e, root) {
      const el = partOf(e, PART), button = el && !e.defaultPrevented && e.target.closest('[data-el="back"], [data-el="forward"], [data-el="done"]');
      if (!button) return kind.on.click(e, root);
      if (isOff(button)) return;
      if (button.dataset.el === 'back') go(el, -1, root);
      else if (button.dataset.el === 'forward') go(el, 1, root);
      // quick presses on Next do not run over the end: the last step wants a press of its own
      else if (e.detail < 2) hide(el, true);
    },
    close(e, root) {
      const el = e.target, w = worlds.get(el);
      kind.on.close(e, root);
      if (el.dataset?.part !== PART || el.open || !w) return;
      cancelAnimationFrame(w.frame); worlds.delete(el);
      w.place?.();
      // the page was moved for the steps: back to where the person was, and what has the focus is in view
      for (const [up, [left, top]] of w.moved) if (up.scrollLeft !== left || up.scrollTop !== top) up.scrollTo({ left, top, behavior: 'instant' });
      if (!w.nowhere && !nowhere(root)) root.activeElement.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    },
  },
});
