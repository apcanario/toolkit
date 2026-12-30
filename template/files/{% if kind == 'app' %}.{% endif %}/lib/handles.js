// Handles: a box on a stage, that a person moves, sizes and turns: a picture on a page, a piece of text, or the frame that says what stays of a picture. By hand on the box and its handles, by key, and by number, with a plus and a minus at each.
// The box lies over the work (over() of stage.js) and not in it: it goes along when the work moves or comes nearer, and its handles keep their size. Its place, size and turn stand on it as numbers, in px of the work itself: data-x, data-y, data-wide, data-high, data-turn. The rule: parts/handles.json.
import { all, define, give, named, partOf, send, set, sync } from './core.js';
import { over, show } from './stage.js';
import { between, STILL } from './zoom.js';

const PART = 'handles', NAMES = ['x', 'y', 'wide', 'high', 'turn'], LEAST = 8, STEP = 10, TURN = 5, SHIFT = 15, REST = 300; // px and degrees of one key; SHIFT: the steps of a turn with Shift; REST: ms until the numbers are said
const CURSORS = ['ns-resize', 'nesw-resize', 'ew-resize', 'nwse-resize'], WAYS = ['top', 'top right', 'right', 'bottom right', 'bottom', 'bottom left', 'left', 'top left'];
const lies = new WeakMap(); // box -> { work, view, scale, x, y: the corner of the work in the window, size: of the work, as it was last, wants: the numbers of the app or of a person, gave: what was made of them }
const says = new WeakMap(); // part -> the timer of its words
let held = null; // what a hand has: { box, back }
const boxes = el => all(el, '[data-part="stage"] > [data-el="view"] > [data-el="box"]'), rootOf = box => partOf({ target: box }, PART), stageOf = box => partOf({ target: box }, 'stage');
/** The box whose handles are shown, and whose numbers. */
const onOf = el => { const list = boxes(el); return list.find(b => b.hasAttribute('data-on')) ?? list[0]; };
const tidy = n => Math.round(n * 100) / 100 || 0, rad = turn => turn * Math.PI / 180;
const spun = (x, y, turn) => { const s = Math.sin(rad(turn)), c = Math.cos(rad(turn)); return [x * c - y * s, x * s + y * c]; };

// ---- the numbers, with no page. A box is { x, y, wide, high, turn }: its corner and size as it lies with no turn, and the turn goes round its middle. room: { wide, high, free }, the work; free: the box may go over its edge, with its middle in it
/** How far it reaches from its middle, as it is turned. */
const reach = b => { const s = Math.abs(Math.sin(rad(b.turn))), c = Math.abs(Math.cos(rad(b.turn))); return [(b.wide * c + b.high * s) / 2, (b.wide * s + b.high * c) / 2]; };
/** How much room it has to the left, right, top and bottom. Under 0 it is out. */
const left = (b, room) => { const [x, y] = room.free ? [0, 0] : reach(b), cx = b.x + b.wide / 2, cy = b.y + b.high / 2; return [cx - x, room.wide - cx - x, cy - y, room.high - cy - y]; };
const fits = (b, room) => left(b, room).every(n => n > -.02);
/** The nearest place in the room. */
function inside(b, room) {
  const [a, c, d, e] = left(b, room), by = (low, high) => low + high < 0 ? (high - low) / 2 : low < 0 ? -low : high < 0 ? high : 0;
  return { ...b, x: b.x + by(a, c), y: b.y + by(d, e) };
}
/** From a box that fits to one that may not: as far on this way as there is room. */
function until(from, to, room) {
  const was = left(from, room), goes = left(to, room), part = Math.min(1, ...goes.map((n, i) => n < -.005 ? Math.max(0, was[i]) / (Math.max(0, was[i]) - n) : 1));
  return Object.fromEntries(NAMES.map(n => [n, from[n] + (to[n] - from[n]) * part]));
}
/** A side or a corner is pulled: across and down, as the box lies. What is on the other side stays where it is. */
function pulled(from, way, across, down, keep, least, room) {
  const sides = [way.includes('right') - way.includes('left'), way.includes('bottom') - way.includes('top')];
  const grow = (b, [sx, sy], wide, high) => { const [x, y] = spun(sx * (wide - b.wide) / 2, sy * (high - b.high) / 2, b.turn); return until(b, { ...b, wide, high, x: b.x + b.wide / 2 + x - wide / 2, y: b.y + b.high / 2 + y - high / 2 }, room); };
  const { wide, high } = from, to = (old, by) => Math.max(Math.min(least, old), Math.round(old + by));
  if (keep) {
    const [dx, dy] = [sides[0] * across, sides[1] * down], by = sides[0] && sides[1] ? (dx * wide + dy * high) / (wide * wide + high * high) : sides[0] ? dx / wide : dy / high;
    const w = Math.max(to(wide, wide * by), wide * Math.min(1, least / Math.min(wide, high)));
    return grow(from, sides, w, high * w / wide);
  }
  const one = sides[0] ? grow(from, [sides[0], 0], to(wide, sides[0] * across), high) : from;
  return sides[1] ? grow(one, [0, sides[1]], one.wide, to(high, sides[1] * down)) : one;
}
/** Turned round its middle. At the edge it goes in, and where there is no room for it so, it stays as it was. */
function turned(b, turn, room) { const to = inside({ ...b, turn: (turn % 360 + 360) % 360 }, room); return fits(to, room) ? to : b; }
/** Any box, made to fit: smaller when it is larger than the room. */
function fitted(b, room) {
  const [x, y] = reach(b), by = room.free ? 1 : Math.min(1, room.wide / 2 / x, room.high / 2 / y);
  return inside({ ...b, wide: b.wide * by, high: b.high * by, turn: (b.turn % 360 + 360) % 360 }, room);
}

// ---- the box in the page
/** Place, size and turn of a box, as numbers. */
export const boxOf = box => /** @type {any} */ (Object.fromEntries(NAMES.map(n => [n, Number(box.dataset[n]) || 0])));
const roomOf = box => { const { work } = lies.get(box); return { wide: work.offsetWidth, high: work.offsetHeight, free: box.hasAttribute('data-free') }; };
const leastOf = box => Number(box.dataset.least) || LEAST, keeps = box => box.hasAttribute('data-keep');
function write(box, to) { for (const n of NAMES) set(box, `data-${n}`, tidy(to[n]) % 360 || n !== 'turn' ? tidy(to[n]) : 0); }
const same = (a, b) => !!b && NAMES.every(n => tidy(a[n]) === tidy(b[n]));
/** The app puts a box there, with one number or with all five. It stays in the work, and no event comes. While nobody sees it the numbers wait, and are made to fit when it is seen. */
export function put(box, to = {}) {
  write(box, { ...boxOf(box), ...to });
  const at = lies.get(box);
  if (!at) return;
  at.size = ''; at.gave = null; lay(box); fill(rootOf(box));
  if (!at.size) requestAnimationFrame(() => { if (!at.size) lay(box); }); // hidden and shown again before a picture came: then no observer says that it is there
}

/** On the work as it lies now. While it glides the box goes along, in each frame, whatever the way of the theme is. */
function lay(box) {
  const at = lies.get(box), { work, view } = at, thing = work.firstElementChild;
  if (!thing || !box.isConnected || !work.offsetWidth || !work.offsetHeight) return; // on its way, or not seen: nothing can be said of the numbers
  const v = view.getBoundingClientRect(), r = thing.getBoundingClientRect(), size = `${work.offsetWidth} ${work.offsetHeight}`;
  Object.assign(at, { x: r.x, y: r.y, scale: r.width / work.offsetWidth });
  if (at.size !== size) { // the first time, or another work: with no size it is all of it
    at.size = size;
    const { offsetWidth: wide, offsetHeight: high } = work, now = boxOf(box);
    // what was made smaller for a work that was small for a moment, as a picture that failed, is made from the first numbers again
    if (!same(now, at.gave)) at.wants = { ...now, wide: now.wide || wide - now.x, high: now.high || high - now.y };
    write(box, fitted(at.wants, roomOf(box)));
    at.gave = boxOf(box);
    fill(rootOf(box));
  }
  const b = boxOf(box), wide = b.wide * at.scale, high = b.high * at.scale, x = r.x - v.x + b.x * at.scale, y = r.y - v.y + b.y * at.scale;
  // the box itself is not turned: a turn would hold its handles between it and the next box. What is in it is turned, each round the middle of the box, so the handles can lie over all boxes and the picture keeps its place in their order
  Object.assign(box.style, { width: `${wide}px`, height: `${high}px`, left: `${x}px`, top: `${y}px` });
  box.style.setProperty('--handles-turn', `${b.turn}deg`);
  const own = box.querySelector(':scope > [data-el="thing"]');
  if (own) { const [dx, dy] = spun(-wide / 2, -high / 2, b.turn); Object.assign(own.style, { width: `${b.wide}px`, height: `${b.high}px`, scale: String(at.scale), translate: `${wide / 2 + dx}px ${high / 2 + dy}px`, rotate: `${b.turn}deg` }); }
  box.style.setProperty('--handles-far', `${Math.ceil(r.width + r.height + v.width + v.height)}px`); // the veil of a crop frame reaches over all of the work
  set(box, 'data-laid', '');
  if (box.hasAttribute('data-on')) round(box, b, view, x + wide / 2, y + high / 2, wide, high);
  if (!at.waits && [work, thing].some(e => e.hasAttribute('data-glides') && e.getAnimations().length)) { at.waits = true; requestAnimationFrame(() => { at.waits = false; lay(box); }); }
}
/** Where the handles are. Round a small box they stand further out (handles.css), and here they are moved so that they stay in the place; the one that turns it goes to the side that has room. */
function round(box, b, view, x, y, wide, high) {
  const around = named(box, 'grips'), turner = around && named(around, 'turn'), hit = edgeOf(box) * 2;
  if (!hit) return;
  const W = view.clientWidth, H = view.clientHeight, far = [Math.max(wide, 2 * hit) / 2, Math.max(high, 2 * hit) / 2];
  const [ex, ey] = reach({ wide: 2 * far[0] + hit, high: 2 * far[1] + hit, turn: b.turn }), into = (n, e, most) => 2 * e > most ? 0 : between(e, n, most - e) - n;
  const [sx, sy] = spun(into(x, ex, W), into(y, ey, H), -b.turn), by = [between(-(far[0] - wide / 2), sx, far[0] - wide / 2), between(-(far[1] - high / 2), sy, far[1] - high / 2)];
  around.style.translate = spun(...by, b.turn).map(n => `${n}px`).join(' ');
  for (const one of all(around, '[data-way]')) one.style.cursor = CURSORS[(WAYS.indexOf(one.dataset.way) + Math.round(b.turn / 45)) % 4];
  if (!turner || held?.box === box) return; // in the hand it stays on its side
  const sides = { top: [0, -far[1] - hit], bottom: [0, far[1] + hit], right: [far[0] + hit, 0], left: [-far[0] - hit, 0] };
  set(turner, 'data-side', Object.keys(sides).find(side => { const [dx, dy] = spun(sides[side][0] + by[0], sides[side][1] + by[1], b.turn); return x + dx >= hit / 2 && x + dx <= W - hit / 2 && y + dy >= hit / 2 && y + dy <= H - hit / 2; }) ?? 'in');
}
/** Half a handle: so much stays free round the work. */
const edgeOf = box => { const one = box.querySelector(':scope > [data-el="grips"] > *'); return one ? Math.min(one.offsetWidth, one.offsetHeight) / 2 : 0; };

// ---- the numbers in their fields
const filled = new WeakMap(); // input -> the number that the library wrote last. What a person types stays until it is another one
function fill(el, anew = false) {
  const box = el && onOf(el);
  if (!box || !lies.get(box)?.size || !lies.get(box).work.offsetWidth) return;
  const b = boxOf(box), room = roomOf(box), least = Math.min(leastOf(box), b.wide, b.high), straight = !b.turn && !room.free, by = keeps(box) ? b.wide / b.high : 0;
  const most = { x: room.wide - b.wide, y: room.high - b.high, wide: by ? Math.min(room.wide - b.x, (room.high - b.y) * by) : room.wide - b.x, high: by ? Math.min(room.high - b.y, (room.wide - b.x) / by) : room.high - b.y };
  for (const input of all(el, '[data-number]')) {
    const name = input.dataset.number, value = String(b[name]);
    if (straight && name in most) { set(input, 'min', name === 'x' || name === 'y' ? 0 : least); set(input, 'max', tidy(most[name])); } else for (const n of ['min', 'max']) input.removeAttribute(n);
    if (filled.get(input) !== value || anew) { filled.set(input, value); if (input.value !== value) input.value = value; sync(input.closest('[data-part="field"]') ?? input.parentElement); }
  }
}
/** A person changed it: the app hears of it, and can say no; a screen reader hears the numbers when they rest. */
function changed(box, from) {
  const el = rootOf(box), to = boxOf(box);
  if (!same(from, to) && !send(el, { box, ...to, from })) { write(box, from); lay(box); fill(el, true); return; }
  const told = named(el, 'told');
  if (!told) return;
  clearTimeout(says.get(el));
  says.set(el, setTimeout(() => { const now = boxOf(box); told.textContent = (told.dataset.text ?? '').replace(/\{(\w+)\}/g, (_, n) => n === 'name' ? box.getAttribute('aria-label') ?? '' : now[n] ?? ''); }, REST));
}
function go(box, to) { if (!box.isConnected) return; write(box, to); lay(box); fill(rootOf(box)); }
function choose(box) {
  const el = rootOf(box);
  if (box.hasAttribute('data-on')) return;
  for (const one of boxes(el)) one.toggleAttribute('data-on', one === box);
  for (const one of boxes(el)) if (lies.has(one)) lay(one);
  fill(el);
}

/** A hand comes down on the box or on a handle. It gets it when there is a way to go; else the hand is the stage's, and one finger scrolls the page. */
function takes(box, e) {
  const grip = box.contains(e.target) && e.target.closest('[data-way], [data-el="turn"]');
  // the handles of the one that is on lie over all boxes. A press beside them is for the box that one sees there, the last one in the markup
  if (!grip) { const under = e.target.closest('[data-el="box"]') && box.getRootNode().elementsFromPoint(e.clientX, e.clientY); if (!under || e.target.closest('[data-way], [data-el="turn"]') || boxes(rootOf(box)).findLast(b => under.some(u => b.contains(u))) !== box) return null; }
  const at = lies.get(box), from = boxOf(box), room = roomOf(box), way = grip ? grip.dataset.way : undefined;
  choose(box); box.focus(/** @type {any} */ ({ preventScroll: true, focusVisible: false })); // the mark of the focus is for who goes by key
  if (!grip) { const [a, b, c, d] = left(from, room); if (a + b < 1 && c + d < 1) return null; }
  const start = [e.clientX, e.clientY], { scale, view } = at, middle = [at.x + (from.x + from.wide / 2) * scale, at.y + (from.y + from.high / 2) * scale], angle = e => Math.atan2(e.clientY - middle[1], e.clientX - middle[0]) * 180 / Math.PI, first = angle(e);
  let moved = false, off = false;
  view.style.cursor = getComputedStyle(e.target).cursor; // the place has the mouse until it goes up
  const done = () => { if (off) return; off = true; view.style.cursor = ''; box.removeAttribute('data-held'); held = null; lay(box); }, back = () => { if (off) return; go(box, from); done(); };
  held = { box, back };
  return {
    to(e) {
      const x = e.clientX - start[0], y = e.clientY - start[1];
      if (off || !moved && Math.hypot(x, y) < (e.pointerType === 'mouse' ? 3 : STILL)) return;
      moved = true; set(box, 'data-held', '');
      if (way) { const [across, down] = spun(x / scale, y / scale, -from.turn); go(box, pulled(from, way, across, down, keeps(box) !== e.shiftKey, leastOf(box), room)); }
      else if (grip) { const to = from.turn + angle(e) - first, step = e.shiftKey ? SHIFT : 1; go(box, turned(from, Math.round(to / step) * step, room)); }
      else go(box, inside({ ...from, x: Math.round(from.x + x / scale), y: Math.round(from.y + y / scale) }, room));
    },
    end() { if (!off) { done(); if (moved && box.isConnected) changed(box, from); } return true; }, // two taps on a box are for the box, and do not come nearer
    back,
  };
}

const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
/** Each box that is there now, also one that came later or came back, and one of them is on. */
function bring(el) {
  const list = boxes(el), told = named(el, 'told'), on = onOf(el);
  if (told) give(told, 'role', 'status');
  for (const box of list) if (box.hasAttribute('data-on') !== (box === on)) box.toggleAttribute('data-on', box === on);
  for (const box of list) {
    give(box, 'role', 'group'); give(box, 'tabindex', '0');
    if (lies.has(box)) { lies.get(box).size = ''; lay(box); } // the app may have written its numbers
    over(stageOf(box), box, { edge: () => edgeOf(box), lays(work, view) { if (!lies.has(box)) lies.set(box, { size: '', waits: false }); Object.assign(lies.get(box), { work, view }); lay(box); }, takes: e => takes(box, e) }); // a box that it knows stays as it is
  }
  fill(el);
}
define(PART, {
  sync: bring,
  opens(root) { for (const el of [...root.matches?.(`[data-part="${PART}"]`) ? [root] : [], ...all(root, `[data-part="${PART}"]`)]) if (el.hasAttribute('data-controlled')) bring(el); }, // the app writes the numbers there, and the box must lie at them all the same
  on: {
    focusin(e) { const box = e.target.closest?.('[data-el="box"]'); if (!box || !lies.has(box) || held) return; choose(box); if (e.target === box && box.matches(':focus-visible')) show(stageOf(box), named(box, 'grips') ?? box); },
    // the focus is on the box already, and stays there
    mousedown(e) { const box = e.target.closest?.('[data-el="view"]')?.querySelector(':scope > [data-el="box"]'); if (box && held) e.preventDefault(); },
    keydown(e) {
      const box = e.target;
      if (e.key === 'Escape' && held) { e.preventDefault(); held.back(); return; }
      if (!lies.has(box) || held || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const from = boxOf(box), room = roomOf(box), arrow = ARROWS[e.key], turn = e.key.toLowerCase() === 'r' && (e.shiftKey ? -TURN : TURN);
      if (!arrow && !turn) return;
      e.preventDefault();
      const [x, y] = arrow ?? [0, 0];
      go(box, turn ? turned(from, from.turn + turn, room) : e.shiftKey ? pulled(from, x ? 'right' : 'bottom', x * STEP, y * STEP, keeps(box), leastOf(box), room) : inside({ ...from, x: from.x + x * STEP, y: from.y + y * STEP }, room));
      show(stageOf(box), named(box, 'grips') ?? box);
      changed(box, from);
    },
    change(e) {
      const input = e.target.closest?.('[data-number]'), el = input && partOf(e, PART), box = el && onOf(el);
      if (!box || !lies.has(box)) return;
      const from = boxOf(box), room = roomOf(box), name = input.dataset.number, n = Number(input.value), least = leastOf(box);
      if (input.value !== '' && Number.isFinite(n)) {
        const to = { ...from, [name]: name === 'wide' || name === 'high' ? Math.max(n, Math.min(least, from[name])) : n };
        if (keeps(box)) { if (name === 'wide') to.high = from.high * to.wide / from.wide; if (name === 'high') to.wide = from.wide * to.high / from.high; }
        go(box, name === 'turn' ? turned(from, n, room) : name === 'x' || name === 'y' ? inside(to, room) : until(from, to, room));
        changed(box, from);
      }
      fill(el, true);
    },
  },
});
