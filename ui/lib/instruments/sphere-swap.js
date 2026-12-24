// Two data spheres in one place: one is large, the other is a small ball in a corner. A tap on the small one changes the two: they pass each other, and the names of the one that comes are there at the end.
// Both are the part `sphere` with nothing taken away: each keeps its turn, its nearness and its choice. This file has the way, its pace, and the button that says where it goes.
//   import { fill, wear, to } from './instruments/sphere-swap.js'; import { mount } from './core.js'; mount(document);
//   fill(part, [garden, kitchen]);      the data of each, as fill() of sphere.js takes it
//   part.addEventListener('partchange', e => { if (e.detail.phase === 'swap') … });      to(part, 'kitchen'): the app itself, with no event
import { all, define, named, partOf, send, set, write } from '../core.js';
import { fill as fillOne, place, radius, wear as wearOne } from './sphere.js';
import { still } from './frames.js';

const PART = 'sphere-swap', LONG = 1800, STALL = 100; // ms: the whole way; the longest step of one picture, so that a page that stood still does not jump
const PHONE = 600, SMALL = 26, WIDE = 46, EDGE = 12, LABEL = 24; // px: a box narrower than this has the first radius; the way to the edge; the line of the name under the ball
const ways = new WeakMap(); // part -> { at: the one that is large or on its way to be, p: 0 the first is large, 1 the second, room, raf, last }
const ease = t => t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const balls = part => all(part, '[data-part="sphere"]').slice(0, 2), nameOf = ball => ball.getAttribute('aria-label') ?? '', valueOf = (ball, i) => ball.dataset.value ?? String(i);

/** Where all of it is, asked one time for each size. The two ways are bent to two sides, so that in the middle the balls stand beside each other. */
function measure(part) {
  const box = part.getBoundingClientRect(), two = balls(part), stages = two.map(b => named(b, 'stage')?.getBoundingClientRect());
  if (two.length < 2 || !stages.every(s => s?.width && s.height)) return null;
  const r = box.width < PHONE ? SMALL : WIDE, size = Math.max(44, 2 * r + 8), X = box.width - EDGE - size / 2, Y = Math.min(...stages.map(s => s.bottom)) - box.top - LABEL - 4 - size / 2;
  part.style.setProperty('--swap-x', `${X}px`); part.style.setProperty('--swap-y', `${Y}px`); part.style.setProperty('--swap-size', `${size}px`);
  return stages.map((s, i) => {
    const w = s.width, h = s.height, x = X - (s.left - box.left + w / 2), y = Y - (s.top - box.top + h / 2), half = (radius(w, h) + r) / 2 + 4, tall = h > w * 0.9;
    // the middle of the way: along the longer side one ball goes on the side of the corner, the other one on the far side
    const long = tall ? h : w, near = clamp((tall ? y : x) / 2 + half, 0, long / 2 - half + 4), goal = i ? Math.max(near - 2 * half, half - 4 - long / 2) : near, wide = clamp((tall ? x : y) / 2, 0, Math.max(0, (tall ? w : h) / 2 - half));
    const bend = tall ? [wide - x / 2, goal - y / 2] : [goal - x / 2, wide - y / 2];
    return { x, y, r, bend, w, h, big: radius(w, h), keep: { x: X - size / 2 - 4 - (s.left - box.left), y: Y - size / 2 - 4 - (s.top - box.top), wide: size + 8, tall: size + LABEL + 8 } };
  });
}
function draw(part, way) {
  const { room, p } = way, on = p !== way.at, first = ease(p); // how far the first one is on its way to the corner
  balls(part).forEach((ball, i) => {
    const q = i ? 1 - first : first, { x, y, r, bend, w, h, big, keep } = room[i], s = Math.sin(Math.PI * q), own = big + (r - big) * q + 2, inside = (v, side) => { const free = Math.max(0, side / 2 - own); return clamp(v, -free, free); };
    // on the whole way the ball is inside the stage
    place(ball, { q, r, keep, moving: on, x: inside(x * q + bend[0] * s, w), y: inside(y * q + bend[1] * s, h) });
    ball.toggleAttribute('data-over', i ? p < 0.5 : p >= 0.5);
    // the ball in the corner is a picture on a button: nothing in it can be touched or read
    ball.toggleAttribute('inert', on || i !== way.at);
  });
  part.toggleAttribute('data-moving', on);
  set(part, 'data-laid', '');
}
function tick(part, now) {
  const way = ways.get(part);
  way.raf = 0;
  if (!part.isConnected || !way.room) return void (way.last = 0);
  const gone = way.last ? Math.min(STALL, now - way.last) : 0;
  way.last = now;
  way.p = still(part) ? way.at : clamp(way.p + (way.at ? 1 : -1) * gone / LONG, 0, 1);
  draw(part, way);
  if (way.p !== way.at) way.raf = requestAnimationFrame(t => tick(part, t));
  else { way.last = 0; write(named(part, 'said'), nameOf(balls(part)[way.at])); }
}
/** The name of the other one, on the button. */
function label(part) {
  const way = ways.get(part), button = named(part, 'swap'), other = balls(part)[1 - way.at];
  if (!button || !other) return;
  set(button, 'aria-label', (part.dataset.text ?? 'Go to {name}').replace('{name}', nameOf(other)));
  write(named(part, 'to'), nameOf(other));
}
/** This one gets large, by its data-value or its place (0, 1). Also in the middle of a way: then the two turn round where they are. No event. */
export function to(part, value) {
  const way = ways.get(part), two = balls(part), at = two.findIndex((b, i) => valueOf(b, i) === String(value));
  if (!way || at < 0) throw new Error(way ? `sphere-swap: no sphere ${value}` : 'sphere-swap: mount() comes first');
  if (at === way.at) return;
  // the focus does not stay in what gets small
  const root = part.getRootNode(), held = two[way.at].contains(root.activeElement);
  way.at = at;
  set(part, 'data-at', valueOf(two[at], at));
  label(part);
  if (held) named(part, 'swap')?.focus({ preventScroll: true });
  if (still(part) || !way.room) { way.p = at; cancelAnimationFrame(way.raf); way.raf = 0; if (way.room) { draw(part, way); write(named(part, 'said'), nameOf(two[at])); } } else way.raf ||= requestAnimationFrame(t => tick(part, t));
}
/** Which one is large, or on its way to be: its data-value, or its place. */
export const large = part => { const { at } = ways.get(part); return valueOf(balls(part)[at], at); };
/** The data of the two, in their order: what fill() of sphere.js takes. */
export function fill(part, worlds) { balls(part).forEach((ball, i) => { if (worlds[i]) fillOne(ball, worlds[i]); }); }
/** The drawing of a look, on both. Gives back off(). */
export function wear(part, look) { const off = balls(part).map(ball => wearOne(ball, look)); return () => { for (const one of off) one(); }; }

// the stage too: a row of groups that comes later makes it lower
const sizes = new ResizeObserver(list => { for (const part of new Set(list.map(({ target }) => target.closest(`[data-part="${PART}"]`)))) { const way = ways.get(part); if (!way) continue; way.room = measure(part) ?? way.room; if (way.room) draw(part, way); } });
define(PART, {
  sync(part) {
    const two = balls(part);
    if (two.length < 2) return;
    if (!ways.has(part)) {
      const at = Math.max(0, two.findIndex((b, i) => valueOf(b, i) === part.dataset.at));
      ways.set(part, { at, p: at, room: null, raf: 0, last: 0 });
      two[1 - at].inert = true;
      for (const el of [part, ...two.map(b => named(b, 'stage'))]) if (el) sizes.observe(el);
    }
    label(part);
  },
  on: {
    click(e) {
      const part = partOf(e, PART), button = part && e.target.closest('[data-el="swap"]'), way = ways.get(part);
      if (!button || !way || button.disabled) return;
      const other = 1 - way.at, value = valueOf(balls(part)[other], other);
      if (send(part, { phase: 'swap', to: value, by: e.detail ? 'hand' : 'key' })) to(part, value);
    },
  },
});
